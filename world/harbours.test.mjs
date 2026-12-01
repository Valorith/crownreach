import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {createWorld,createCoast,found,chart,openMoorings,routes,setOrders,shiftMooring,tick,PERIOD} from './engine.mjs'
import {openSea} from './store.mjs'
import {DatabaseSync} from 'node:sqlite'
import {createHash} from 'node:crypto'

function fill(w){
  while(w.kingdoms.includes(null))found(w,'Crown '+w.kingdoms.indexOf(null))
}
function sail(w,seat,to,effort=2){
  setOrders(w,seat,{tide:w.tide,policy:'shelter',order:{to,effort}})
}
test('full and abandoned capitals admit new charters on both existing charts without transferring owned land',()=>{
  for(const build of [createWorld,createCoast]){
    const w=build(0);fill(w)
    for(let i=0;i<35;i++)tick(w)
    const old=structuredClone(w), port=openMoorings(w)[0], s=found(w,'Late',port.home)
    assert.deepEqual(w.owners,old.owners)
    assert.deepEqual(w.kingdoms.slice(0,-1),old.kingdoms)
    assert.equal(chart(w,s).me.home,port.home)
    assert.equal(w.kingdoms[s].stores,4);assert.equal(w.kingdoms[s].seals,0)
    const choice=routes(w,s).find(r=>r.viaQuay && r.holding===null)
    assert(choice);sail(w,s,choice.to);tick(w)
    assert.equal(w.owners[choice.to],s)
    assert.deepEqual(chart(w,s).me.supplied,[choice.to])
    assert(routes(w,s).some(r=>!r.viaQuay))
    assert.throws(()=>shiftMooring(w,s,8,w.tide))
  }
})
test('an early free merchant preserves capital and estate berths, can trade, and can lawfully move home',()=>{
  const w=createCoast(0,true),before=structuredClone(w.owners)
  const fresh=chart(w,-1).entrance
  assert.equal(fresh.capital,0);assert.ok(fresh.ports.length)
  assert.throws(()=>found(w,'Invalid quay',60,'merchant'))
  assert.throws(()=>found(w,'Unissued',undefined,'admiral'))
  const m=found(w,'Packet keeper',0,'merchant')
  assert.equal(w.kingdoms[m].stores,4);assert.deepEqual(w.owners,before)
  assert.deepEqual(chart(w,m).me.supplied,[])
  assert.ok(!routes(w,m).some(r=>r.to===36))
  const swap=chart(w,m).moorings.find(p=>p.home!==0)
  shiftMooring(w,m,swap.home,w.tide)
  assert.equal(chart(w,m).me.home,swap.home);assert.equal(w.kingdoms[m].stores,3)
  assert.ok(chart(w,m).relief.quotes.length)
  assert.equal(found(w,'First Crown',undefined,'crown'),0)
  assert.equal(w.owners[36],0);assert.equal(w.owners[0],0)
  fill(w)
  assert.equal(chart(w,-1).entrance.capital,null)
  assert.throws(()=>found(w,'Late Crown',undefined,'crown'))
  assert.throws(()=>found(createWorld(0),'Early free',0,'merchant'))
})
test('a public quay launches one eligible book per tide; later profiles cannot overtake a previously filed landing',()=>{
  const w=createCoast(0);fill(w)
  const entries=Array.from({length:43},(_,i)=>found(w,'Ship '+i,0))
  const targets=[9,35,24]
  entries.forEach((s,i)=>sail(w,s,targets[i]??9))
  sail(w,entries[2],24)
  assert.equal(chart(w,entries[2]).queue,3)
  const other=found(w,'Other coast',8),otherTarget=routes(w,other).find(r=>r.holding===null).to
  sail(w,other,otherTarget)
  const start=w.tide
  const sailed=[]
  for(let i=0;i<3;i++){
    tick(w)
    const out=entries.filter(s=>w.kingdoms[s].portNotice?.tide===w.tide&&w.kingdoms[s].portNotice.result==='sailed')
    assert.equal(out.length,1);sailed.push(out[0])
  }
  assert.deepEqual(sailed,entries.slice(0,3))
  assert.equal(w.owners[otherTarget],other)
  assert.equal(w.owners[24],entries[2])
  for(const stale of entries.slice(3)){
    assert.equal(w.kingdoms[stale].portNotice.result,'replot')
    assert.equal(w.kingdoms[stale].stores,6);assert.equal(w.kingdoms[stale].seals,0)
  }
  assert.equal(chart(w,-1).queue,null)
  assert.equal(chart(w,entries[0]).kingdoms[entries[1]].order,undefined)
  console.log('Hearth quay: first three paid landing books departed on tides',start+1,start+2,start+3,'despite 40 later filers. A second port sailed independently.')
})
test('an enclosed newcomer can change coast or compete lawfully after protection expires',()=>{
  const w=createCoast(0);fill(w)
  // Controlled saturated coastline: every landing beside Hearth belongs to its resident.
  for(const id of [9,24,35,36])w.owners[id]=0
  const s=found(w,'Incoming',0)
  assert.deepEqual(routes(w,s),[])
  const away=structuredClone(w)
  shiftMooring(away,s,8,away.tide)
  assert.equal(away.kingdoms[s].stores,3)
  assert.throws(()=>shiftMooring(away,s,4,away.tide))
  assert.equal(away.kingdoms[s].founded,w.kingdoms[s].founded)
  assert(routes(away,s).some(r=>r.holding===null))
  tick(w);tick(w)
  assert(routes(w,s).some(r=>r.to===24&&r.holding===0&&r.viaQuay))
  sail(w,s,24,3);tick(w)
  assert.equal(w.owners[24],s);assert.equal(w.owners[0],0)
})
test('identity retries and cold restart preserve one charter and an accurate forty-tide private return log',()=>{
  const dir=mkdtempSync(path.join(os.tmpdir(),'crownreach-return-')),file=path.join(dir,'port.sqlite')
  let time=1,store=openSea(file,()=>time,createCoast)
  try{
    const key=store.issueGuest()
    const first=store.found(key,'Hearth household')
    for(let i=0;i<24;i++)assert.equal(store.found(key,'Hearth household').chart.me.seat,first.chart.me.seat)
    assert.throws(()=>store.found(key,'Another name'))
    assert.equal(store.read(key).kingdoms.filter(Boolean).length,3)
    const fileVoyage=(to,tide)=>store.order(key,{tide,policy:'watch',order:{to,effort:2}})
    fileVoyage(52,4);time+=PERIOD;store.advance()
    fileVoyage(58,5);time+=PERIOD;store.advance()
    const left=store.read(key,true)
    assert(left.me.supplied.includes(58))
    for(let i=0;i<3;i++)store.found(store.issueGuest(),'Other '+i)
    const visitor=store.issueGuest(),later=store.found(visitor,'Later harbour',8)
    assert.equal(later.chart.me.mooring,8)
    store.close();store=openSea(file,()=>time,createCoast)
    time+=40*PERIOD;assert.equal(store.advance().ticks,24);assert.equal(store.advance().ticks,16)
    const back=store.read(key,true), report=back.homecoming
    assert.equal(back.me.name,left.me.name);assert.equal(back.me.founded,left.me.founded)
    assert.equal(report.elapsed,40);assert.equal(report.since,6)
    assert.deepEqual(report.lost.sort((a,b)=>a-b),[52,58]);assert.equal(back.owners[0],0)
    assert.equal(report.seals,back.me.seals-left.me.seals);assert(report.seals>0)
    assert.equal(back.nextMoves.length,2)
    for(const action of back.nextMoves){
      assert.equal(action.kind,'sail')
      const route=back.routes.find(r=>r.to===action.tile)
      assert(route && route.fee+action.effort<=back.me.stores)
    }
    assert.deepEqual(store.found(key,'Hearth household').chart.homecoming,report)
    assert.deepEqual(store.read(key,true).homecoming,report)
    assert.equal(store.read(null).homecoming,undefined)
    assert.deepEqual(store.read(visitor).homecoming.lost,[])
    assert.throws(()=>store.acknowledge(key,45))
    assert.equal(store.acknowledge(key,46).homecoming,null)
    assert.equal(store.read(key).homecoming,null)
    assert.equal(store.read(visitor).homecoming.elapsed,40)
    console.log('Forty tides away: losses',report.lost,'service earned',report.seals,'two legal actions',back.nextMoves.map(a=>a.tile))
  }finally{store.close();rmSync(dir,{recursive:true,force:true})}
})

test('switching shore cancels the ticket, keeps founding age and joins behind already booked work',()=>{
  const w=createCoast(0);fill(w)
  const first=found(w,'Early eastern ship',8), mover=found(w,'Shifting ship',0)
  const target=routes(w,first).find(r=>r.holding===null).to
  sail(w,first,target);sail(w,mover,24)
  const homeAge=w.kingdoms[mover].founded, original=w.kingdoms[mover].stores
  shiftMooring(w,mover,8,w.tide)
  assert.equal(w.kingdoms[mover].order,null);assert.equal(w.kingdoms[mover].ticket,undefined)
  assert.equal(w.kingdoms[mover].founded,homeAge);assert.equal(w.kingdoms[mover].stores,original-1)
  sail(w,mover,target)
  assert.equal(chart(w,mover).queue,2)
  tick(w);tick(w)
  assert.equal(w.owners[target],first);assert.equal(w.kingdoms[mover].portNotice.result,'replot')
})

test('an existing saved late-game charter and legacy bearer acquire a checkpoint without fabricated away events',()=>{
  const dir=mkdtempSync(path.join(os.tmpdir(),'crownreach-legacy-harbour-')),file=path.join(dir,'old.sqlite')
  const old=createCoast(0),seat=found(old,'Original house'),key='c'.repeat(64)
  for(let i=0;i<7;i++)tick(old)
  const db=new DatabaseSync(file)
  db.exec('CREATE TABLE sea (id INTEGER PRIMARY KEY,state TEXT NOT NULL); CREATE TABLE charters (digest TEXT PRIMARY KEY, seat INTEGER UNIQUE NOT NULL)')
  db.prepare('INSERT INTO sea VALUES(1,?)').run(JSON.stringify(old))
  db.prepare('INSERT INTO charters VALUES(?,?)').run(createHash('sha256').update(key).digest('hex'),seat)
  db.close()
  let time=old.due-1;const store=openSea(file,()=>time)
  try{
    assert(store.knownIdentity(key));assert(!store.knownIdentity('f'.repeat(64)))
    const original=store.read(key,true)
    assert.equal(original.me.name,'Original house')
    assert.equal(original.me.seals,old.kingdoms[seat].seals)
    assert.equal(original.homecoming,null)
    time+=PERIOD*8;store.advance()
    assert.equal(store.read(key,true).homecoming.since,old.tide)
  }finally{store.close();rmSync(dir,{recursive:true,force:true})}
})

test('an overflow charter can defend or lose its first productive holding under sustained coalition pressure',()=>{
  const w=createCoast(0),local=found(w,'Resident')
  fill(w)
  for(let i=0;i<6;i++){if(i<2)sail(w,local,i===0?52:58);tick(w)}
  const s=found(w,'Alder Survey',0);sail(w,s,35);tick(w)
  for(const policy of ['harvest','watch']){
    const g=structuredClone(w)
    setOrders(g,s,{tide:g.tide,policy,watchAt:35,order:null})
    let kept=0,raids=0
    for(let n=0;n<18;n++){
      tick(g)
      kept+=Number(g.owners[35]===s)
      raids+=g.journal.at(-1).events.filter(e=>e.kind==='raid' && e.defender===s).length
    }
    assert.equal(g.kingdoms[s].name,'Alder Survey');assert.equal(g.owners[0],local)
    if(policy==='watch'){assert.equal(kept,18);assert(raids>=10)}
    else{assert(kept<5);assert(raids>0);assert(openMoorings(g).length>1)}
    console.log('Alder free charter:',policy,'held',kept,'of 18 tides against',raids,'raids')
  }
})

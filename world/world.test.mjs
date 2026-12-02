import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { createWorld, found, forecast, homes, routes, chart, setOrders, tick, PERIOD } from './engine.mjs'
import { openSea } from './store.mjs'
import { needsReturnReport } from './homecoming.mjs'
import {greatSites as tiles, greatGraph as graph} from '../public/great-chart.js'

function play(world,seat,order,policy='watch') {
  setOrders(world,seat,{tide:world.tide,order,policy})
}
function expand(world,seat, allies = []) {
  const me=chart(world,seat).me
  const picks=routes(world,seat).filter(r=>r.fee+3<=me.stores && !allies.includes(r.holding))
  picks.sort((a,b)=>Number(b.holding!==null)-Number(a.holding!==null) || Number(tiles[b.to].estate)-Number(tiles[a.to].estate) || a.to-b.to)
  play(world,seat,picks[0]?{to:picks[0].to,effort:3}:null,forecast(world.tide+1).region===seat?'shelter':'harvest')
  return Number(picks[0]?.holding != null)
}

test('sixty unseen tides leave a funded late charter, a protected opening and working NPC treasuries',()=>{
  const w=createWorld(0), totals=[0,0,0]
  for(let i=0;i<60;i++) {
    tick(w)
    for(const [n,s] of [1,3,5].entries()) if(w.journal.at(-1).events.some(e=>e.kind==='claim'&&e.seat===s)) totals[n]++
  }
  assert(totals.every(turns=>turns>3))
  for(const k of w.kingdoms.filter(Boolean)) {assert(k.stores>0 && k.stores<=12);assert.equal(w.owners[homes[k.seat]],k.seat)}
  const seat=found(w,'Late harbour'), me=chart(w,seat).me
  assert.equal(me.stores,6);assert.equal(me.supplied.length,2)
  const picks=routes(w,seat);assert(picks.length>=1);assert(picks.every(p=>p.holding===null))
  const target=picks[0].to
  play(w,seat,{to:target,effort:2},'shelter')
  tick(w);assert.equal(w.owners[target],seat)
  console.log('NPC-only/60',totals,'claim tides; late founder choices',picks.length)
})

test('an active two-kingdom bloc, an absentee and a late arrival retain contestable frontiers',()=>{
  const w=createWorld(0),a=found(w,'League west'),b=found(w,'League east')
  const absent=3
  // Fixed absentee control uses the same realm and standing policy without AI book changes.
  w.kingdoms[absent].npc=false
  const foundingEstate=chart(w,absent).me.estate
  let raids=0
  for(let i=0;i<42;i++){raids+=expand(w,a,[b])+expand(w,b,[a]);tick(w)}
  const late=found(w,'Second fleet')
  const opening=routes(w,late)
  assert(opening.some(r=>r.holding===null && r.fee+2<=6))
  for(let i=0;i<18;i++){raids+=expand(w,a,[b])+expand(w,b,[a]);expand(w,late);tick(w)}
  const holdings=w.kingdoms.map(k=>w.owners.filter(owner=>owner===k.seat).length)
  assert.equal(w.owners[homes[absent]],absent)
  assert.equal(w.owners[foundingEstate],absent)
  assert.equal(w.kingdoms[absent].policy,'watch')
  assert(holdings[late]>=3)
  assert(holdings[a]+holdings[b]<60)
  assert(w.kingdoms.every(k=>k.stores>=0&&k.stores<=12))
  console.log('Mixed/60 holdings by berth',holdings,'late first-tide options',opening.length,'bloc attacks on occupied holdings',raids)
})

test('a regional surge can be seen ahead; shelter rescues a marginal landing and an estate harvest',()=>{
  const w=createWorld(0),s=found(w,'Storm pilots')
  const coast=routes(w,s).find(r=>tiles[r.to].kind===3 && tiles[r.to].isle===0)
  assert(coast);assert.equal(chart(w,s).forecast[0].region,0)
  const sheltered=structuredClone(w)
  play(w,s,{to:coast.to,effort:1},'harvest')
  play(sheltered,s,{to:coast.to,effort:1},'shelter')
  tick(w);tick(sheltered)
  assert.equal(w.owners[coast.to],null);assert.equal(sheltered.owners[coast.to],s)
  assert.equal(sheltered.kingdoms[s].stores,w.kingdoms[s].stores+1)
  assert.equal(w.owners[homes[s]],s);assert.equal(sheltered.kingdoms[s].seals,1)
})

test('a dominant rich kingdom pays for its footprint and gets warning before a remote lease lapses',()=>{
  const w=createWorld(0),s=found(w,'Crown Divide')
  const reserve=new Set([...homes,...w.kingdoms.filter(Boolean).map(k=>chart(w,k.seat).me.estate)])
  for(const tile of tiles.filter(t=>t.isle===s)) if(!reserve.has(tile.id)) w.owners[tile.id]=s
  w.kingdoms[s].stores=12
  const start=w.owners.filter(p=>p===s).length
  let warns=0,lapses=0
  for(let n=0;n<24;n++){
    const prior=w.kingdoms[s].arrears
    tick(w)
    for(const e of w.journal.at(-1).events.filter(e=>e.seat===s)){
      if(e.kind==='arrears')warns++
      if(e.kind==='lapsed'){assert.equal(e.tile,prior);lapses++}
    }
  }
  assert(lapses>0 && warns>=lapses);assert.equal(w.owners[homes[s]],s)
  assert.equal(w.owners[chart(w,s).me.estate],s);assert(w.kingdoms[s].seals>0)
  console.log('Dominant/24',start,'to',w.owners.filter(p=>p===s).length,'holdings;',lapses,'forewarned lapses')
})

test('two equal allied arrivals cannot combine force; capture respite blocks immediate retakes',()=>{
  const w=createWorld(0),a=found(w,'First'),b=found(w,'Second');w.tide=8
  // Two supplied corridors to Hearth's eastern reach, using the published chart's edges.
  const target=tiles[24]
  for (const [seat,path] of [[a,[0]],[b,[8,48,56,70,52,35]]]) {
    assert.equal(path[0],homes[seat])
    for (let i=0;i<path.length;i++){
      w.owners[path[i]]=seat
      assert(graph[path[i]].includes(path[i+1] ?? target.id))
    }
  }
  w.owners[target.id]=null
  // Each kingdom must buy its own expedition from the capped treasury.
  for(const k of [a,b])w.kingdoms[k].stores=12
  for(const k of [a,b])play(w,k,{to:target.id,effort:2},'shelter')
  tick(w);assert.equal(w.owners[target.id],null)
  w.kingdoms[a].stores=12;play(w,a,{to:target.id,effort:2},'shelter');tick(w)
  assert.equal(w.owners[target.id],a);assert(!routes(w,b).some(r=>r.to===target.id))
})

test('durable clock without a visitor, overlapping writers, private orders, stale books and cold rejoin',()=>{
  const dir=mkdtempSync(path.join(tmpdir(),'crownreach-world-test-')),file=path.join(dir,'sea.sqlite')
  let now=1,one=openSea(file,()=>now),two=openSea(file,()=>now)
  try{
    const a=one.found(null,'Wind'),b=two.found(null,'Rain')
    const order={to:a.chart.routes[0].to,effort:2}
    one.order(a.token,{tide:0,policy:'shelter',order})
    assert.deepEqual(two.read(a.token).me.order,order)
    assert.equal(two.read(b.token).kingdoms[a.chart.me.seat].order,undefined)
    assert.equal(two.read(b.token).kingdoms[a.chart.me.seat].stores,undefined)
    assert.throws(()=>two.order(undefined,{tide:0,order:null,policy:'watch'}))
    assert.throws(()=>one.found(a.token,'Duplicate'))
    one.close();one=openSea(file,()=>now);now=PERIOD
    assert.equal(one.advance().ticks,1);assert.equal(two.advance().ticks,0)
    assert.throws(()=>one.order(a.token,{tide:0,policy:'watch',order}))
    assert.equal(two.read(a.token).owners[order.to],a.chart.me.seat)
    assert.equal(two.read(a.token).me.order,null);assert.equal(two.read(a.token).me.policy,'shelter')
    now=PERIOD*52
    assert.equal(one.advance().ticks,24);assert.equal(two.advance().ticks,24);assert.equal(one.advance().ticks,3)
    assert.deepEqual(two.history(),Array.from({length:52},(_,i)=>i+1))
  }finally{one.close();two.close();rmSync(dir,{recursive:true,force:true})}
})

test('one missed tide preserves a personal loss or supply cut until acknowledged',()=>{
  const prior={tide:18,holdings:[0,1],linked:[0,1]}
  const view={tide:19,owners:[2,2,null],me:{seat:2,supplied:[0,1]}}
  assert.equal(needsReturnReport(view,prior),false)
  assert.equal(needsReturnReport({...view,owners:[2,2,4]},prior),false)
  assert.equal(needsReturnReport({...view,owners:[2,4,null]},prior),true)
  assert.equal(needsReturnReport({...view,me:{seat:2,supplied:[0]}},prior),true)
  assert.equal(needsReturnReport({...view,tide:20},prior),true)
  assert.equal(needsReturnReport(view,{...prior,tide:19}),false)
})

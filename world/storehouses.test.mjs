import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {openAtlas} from './regional-trade.mjs'
import {createReliefCoast,createCoast,found,chart,setOrders,tick,PERIOD,routes} from './engine.mjs'
import {defenderBook} from './coast-trials.mjs'
import {openSea} from './store.mjs'
const sail=(w,id,order,policy='harvest')=>setOrders(w,id,{tide:w.tide,policy,order})
const build=(w,s,tile,policy='harvest')=>sail(w,s,{type:'build',tile},policy)
const to=(w,n)=>{while(w.tide<n)tick(w)}
function border(){
  const w=createCoast(0,true)
  for(let i=0;i<4;i++)found(w,'Founder '+i)
  const s=found(w,'Alder Parish',0)
  sail(w,s,{to:35,effort:2});sail(w,0,null,'watch');to(w,6)
  return {w,s}
}
test('one-holding parish protects a larger neighbour and adds an actual market lot; royal grain takes priority',()=>{
  const {w,s}=border(),idle=structuredClone(w),royal=structuredClone(w),both=structuredClone(w)
  build(w,s,35);build(royal,0,0,'watch')
  build(both,s,35);build(both,0,0,'watch')
  assert.equal(w.storehouses,undefined)
  assert.equal(chart(w,0).kingdoms[s].order,undefined)
  for(const copy of [w,idle,royal,both])to(copy,8)
  const events=copy=>copy.journal.at(-1).events.filter(e=>e.kind==='grain-issued')
  assert.deepEqual(events(w),[{kind:'grain-issued',keeper:s,seat:0,tile:36,houseTile:35,foreign:true}])
  assert.equal(w.relief.stock[36],2);assert.equal(idle.relief.stock[36],1)
  assert.equal(w.kingdoms[s].seals,idle.kingdoms[s].seals+1)
  assert.equal(w.owners.filter(x=>x===s).length,1)
  assert.equal(w.owners.filter(x=>x===0).length,2)
  assert.equal(events(royal)[0].foreign,false);assert.equal(royal.storehouses[0].stock,0)
  assert.deepEqual(events(both),events(royal));assert.equal(both.storehouses[35].stock,1)
  assert.ok(!('stock' in chart(w,0).houses.sites[0]))
  assert.equal(chart(w,-1).journal.at(-1).events.some(e=>e.kind==='grain-issued'),false)
  assert.equal(chart(w,0).journal.at(-1).events.some(e=>e.kind==='grain-issued'),true)
  to(w,9);assert.equal(w.storehouses[35].stock,1)
  assert.equal(w.journal.at(-1).events.filter(e=>e.kind==='grain-bought'&&e.keeper===s).length,1)
})
test('a real blockade isolates Pearl Roads, cancels late construction, then leaves a refittable shell on capture',()=>{
  const w=createCoast(0,true),s=found(w,'Tern')
  for(let i=0;i<2;i++){setOrders(w,s,defenderBook(w,s,i,'direct'));tick(w)}
  const late=structuredClone(w),control=structuredClone(w)
  build(w,s,58,'watch')
  tick(w);tick(late);tick(control)
  assert.equal(w.storehouses[58].stock,1)
  build(late,s,58,'watch')
  tick(w);tick(late);tick(control)
  assert.equal(chart(w,s).houses.sites.find(h=>h.tile===58).linked,false)
  assert.equal(w.storehouses[58].stock,1)
  assert.equal(late.kingdoms[s].buildNotice.built,false);assert.equal(late.kingdoms[s].stores,control.kingdoms[s].stores)
  assert.ok(!late.storehouses);assert.equal(w.owners[58],s)
  // Hold both attacking captains stationary for a tide to isolate the effect of reopening the ferry.
  const waiting=structuredClone(w),repairing=structuredClone(w)
  for(const branch of [waiting,repairing])for(const k of branch.kingdoms)if(k)k.npc=false
  sail(repairing,s,{to:35,effort:3},'watch');tick(waiting);tick(repairing)
  assert.equal(waiting.storehouses[58].stock,1);assert.equal(repairing.storehouses[58].stock,2)
  assert.equal(waiting.owners[58],s);assert.equal(repairing.owners[58],s)
  assert.equal(chart(repairing,s).houses.sites[0].linked,true)
  assert.equal(waiting.journal.at(-1).events.some(e=>e.kind==='grain-bought'),false)
  tick(w);assert.equal(w.owners[58],3);assert.equal(w.storehouses[58].keeper,null)
  assert.equal(w.storehouses[58].stock,0)
  assert.equal(chart(w,3).houses.quotes.find(q=>q.tile===58).cost,3)
  assert.ok(!routes(w,3).some(q=>q.to===0))
})
test('only linked titled sites can build; replacing the one crew forfeits stock and preserves reusable walls',()=>{
  const {w,s}=border()
  assert.throws(()=>build(w,s,0));assert.throws(()=>build(w,s,106));assert.throws(()=>build(w,s,'35'))
  assert.throws(()=>sail(w,s,{type:'build',tile:35,stock:99}))
  build(w,0,0,'watch');tick(w)
  const treasury=w.kingdoms[0].stores
  build(w,0,36,'watch');tick(w)
  assert.equal(w.storehouses[0].keeper,null);assert.equal(w.storehouses[0].stock,0)
  assert.equal(w.storehouses[36].keeper,0);assert.equal(chart(w,0).houses.quotes.find(q=>q.tile===0).cost,3)
  assert.ok(treasury>=5)
  assert.equal(Object.values(w.storehouses).filter(h=>h.keeper===0).length,1)
  assert.throws(()=>build(w,0,36))
  const old=createCoast(0),captain=found(old,'Legacy')
  assert.equal(chart(old,captain).houses,null);assert.throws(()=>build(old,captain,0))
})
test('opening on a replenishment tide costs the quoted five stores and includes exactly one barrel',()=>{
  const w=createCoast(0,true),s=found(w,'Charter of Tern')
  tick(w)
  assert.equal(w.tide,5)
  build(w,s,0,'watch');tick(w)
  assert.equal(w.kingdoms[s].buildNotice.cost,5)
  assert.equal(w.storehouses[0].stock,1)
  assert.equal(w.journal.at(-1).events.some(e=>e.kind==='grain-bought' && e.keeper===s),false)
})
test('an offline charter builds, serves its neighbour and restocks once after a cold restart with private return receipts',()=>{
  const dir=mkdtempSync(join(tmpdir(),'cr-granary-')),file=join(dir,'world.sqlite');let time=0,sea
  try{
    sea=openSea(file,()=>time,t=>createCoast(t,true))
    let recipient
    for(let i=0;i<4;i++){const key=sea.issueGuest();sea.found(key,'Founder '+i);if(i===0)recipient=key}
    const keeper=sea.issueGuest(),foreign=sea.issueGuest()
    sea.found(keeper,'Alder Parish',0)
    sea.order(keeper,{tide:4,policy:'harvest',order:{to:35,effort:2}})
    sea.order(recipient,{tide:4,policy:'watch',order:null})
    time+=2*PERIOD
    const before=sea.read(keeper)
    assert.equal(before.houses.sites.length,0)
    const filed=sea.order(keeper,{tide:6,policy:'harvest',order:{type:'build',tile:35}})
    sea.close();sea=null
    time+=3*PERIOD
    sea=openSea(file,()=>time)
    const v=sea.read(keeper,true);assert.equal(v.me.seat,filed.me.seat)
    assert.equal(v.homecoming.grain.change.tide,7);assert.equal(v.homecoming.grain.grant.tide,8)
    assert.equal(v.homecoming.grain.purchases,1);assert.equal(v.houses.sites[0].stock,1)
    const beneficiary=sea.read(recipient,true)
    assert.equal(beneficiary.homecoming.grain.grant.seat,0);assert.equal(beneficiary.homecoming.grain.purchases,0)
    assert.equal(sea.read(foreign).houses.sites[0].stock,undefined)
    assert.deepEqual(sea.read(keeper).homecoming,v.homecoming);assert.equal(sea.advance().ticks,0)
    assert.deepEqual(sea.history(),Array.from({length:9},(_,i)=>i+1))
  }finally{sea?.close();rmSync(dir,{recursive:true,force:true})}
})

test('same opening: taking a third title or provisioning the Tern harvest leaves another captain a foothold',()=>{
  const start=createReliefCoast(0)
  openAtlas(start)
  const keeper=found(start,'Alder Crown'),packet=found(start,'Bend Packet',0,'merchant')
  const estate=chart(start,keeper).me.estate
  assert.equal(estate,36)
  for(const developing of [false,true]){
    const w=structuredClone(start)
    sail(w,keeper,developing?{type:'build',tile:estate}:{to:9,effort:2})
    sail(w,packet,{to:35,effort:1})
    assert.equal(chart(w,packet).kingdoms[keeper].order,undefined)
    assert.deepEqual(chart(w,packet).houses.sites,[])
    tick(w)
    assert.equal(w.owners.filter(s=>s===keeper).length,developing?2:3)
    assert.equal(w.kingdoms[keeper].stores,developing?5:8)
    assert.equal(w.owners[35],packet)
    const restored=JSON.parse(JSON.stringify(w))
    to(w,8);to(restored,8)
    assert.deepEqual(JSON.parse(JSON.stringify(w)),restored)
    assert.equal(w.relief.stock[estate],developing?2:1)
    assert.equal(w.kingdoms[keeper].stores,12)
    assert.equal(chart(w,packet).routes.length,5)
    if(developing){
      assert.equal(chart(w,keeper).houses.sites[0].stock,1)
      assert.equal(chart(w,packet).houses.sites[0].stock,undefined)
      assert.equal(chart(w,packet).journal.at(-1).events.some(e=>e.kind==='grain-issued'),false)
    }
    to(w,10)
    assert.equal(w.relief.stock[estate],2)
  }
})

test('a single survey crew can stay protected or supply a late neighbour across the same storm',()=>{
  const w=createReliefCoast(0);openAtlas(w);const owner=found(w,'Hearth')
  sail(w,owner,{to:24,effort:1});tick(w)
  const late=found(w,'Bend',0,'merchant')
  assert.deepEqual(chart(w,owner).houses.quotes.map(q=>q.tile).sort((a,b)=>a-b),[0,24,36])
  const results=[]
  for(const tile of [0,24]){
    const branch=structuredClone(w),before=chart(branch,late)
    build(branch,owner,tile)
    assert.deepEqual(chart(branch,late),before);assert.equal(branch.storehouses,undefined)
    sail(branch,late,{to:35,effort:1})
    const cold=JSON.parse(JSON.stringify(branch))
    for(const run of [branch,cold]){
      tick(run);assert.equal(run.kingdoms[owner].buildNotice.cost,5)
      assert.throws(()=>build(run,owner,tile))
      tick(run);sail(run,late,{to:36,effort:3},'shelter');tick(run)
      sail(run,late,null);to(run,15)
    }
    assert.deepEqual(branch,cold)
    const own=chart(branch,owner),visitor=chart(branch,late),house=own.houses.sites[0]
    assert.equal(own.owners[36],late);assert.equal(own.houses.sites.length,1)
    assert.equal(house.stock,tile?0:1);assert.equal(visitor.houses.sites[0].stock,undefined)
    assert.ok(visitor.houses.quotes.some(q=>q.tile===36))
    const service=own.journal.at(-1).events.filter(e=>e.kind==='grain-issued'&&e.houseTile===tile)
    assert.equal(service.length,tile?1:0);if(tile)assert.equal(service[0].seat,late)
    results.push(own.me.seals)
  }
  assert.equal(results[1],results[0]+1)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { createCoast,createWorld,found,routes,setOrders,tick,chart,PERIOD } from './engine.mjs'
import { trial,measures,defenderBook } from './coast-trials.mjs'

test('two funded charter companies stage and raid a late founder on repeated tides',()=>{
  const world=createCoast(0)
  assert.equal(world.tide,4)
  assert.equal(world.due,PERIOD)
  assert.equal(world.owners[59],3)
  assert.equal(world.owners[70],4)
  const passive=trial({style:'absent'})
  assert(passive.every(s=>s.capital && s.estate))
  assert(passive.some(s=>s.harbour && !s.linked && !s.main))
  assert(passive.some(s=>!s.harbour && s.raids.some(r=>r.tile===58&&r.defender===0)))
  assert.deepEqual(measures(passive).attackers,[3,4])
  assert.equal(measures(passive).harbourSupplied,2)
})

test('paired comeback, time away, guard opportunity cost and loss of both relief routes',()=>{
  for (const offset of [0,3,7]){
    const baseline=measures(trial({revision:1,style:'direct',offset}))
    const direct=measures(trial({style:'direct',offset}))
    const relief=trial({style:'relief',offset}),m=measures(relief)
    assert.deepEqual(direct.harbourSupplied,baseline.harbourSupplied)
    assert(m.harbourSupplied>direct.harbourSupplied && m.firstRelief!==null)
    assert.deepEqual(m.attackers,[3,4])
    assert(relief.slice(2,6).every(s=>s.actions.every(e=>e.seat!==0)))
    assert(relief.some(s=>s.linked&&!s.main&&s.relief))
    assert(relief.every(s=>s.capital))
    console.log('Arrival offset',offset,'out of 22 tides: direct/relief supplies',direct.harbourSupplied,m.harbourSupplied,'relief raids',m.raids,'estate retained',m.estateHeld)
  }
  const prepared=trial()
  assert(prepared.some(s=>s.watch===58 && s.linked && !s.estate))
  assert(prepared.slice(12).some(s=>s.harbour && !s.linked && !s.main && !s.relief))
  assert(prepared.slice(12).some(s=>!s.harbour && s.raids.some(r=>r.tile===58)))
})

test('coastal warnings use public reach and expiry, keep orders private, and distinguish sole and redundant links',()=>{
  const w=createCoast(0), s=found(w,'Tern')
  for(let age=0;age<2;age++){
    setOrders(w,s,defenderBook(w,s,age,'relief'));tick(w)
  }
  const exposed=chart(w,s)
  const choke=exposed.contacts.find(c=>c.tile===52)
  assert(choke.cut.includes(58))
  assert(choke.approaches.some(a=>a.seat===4&&a.earliest===8))
  assert.equal(exposed.contacts.find(c=>c.tile===58).approaches[0].earliest,9)
  w.kingdoms[4].order={to:52,effort:3}
  w.kingdoms[4].stores=1
  assert.deepEqual(chart(w,s),exposed)
  const spy=chart(w,-1)
  assert.deepEqual(spy.contacts,[])
  assert.equal(spy.watchPost,null)
  assert.equal(spy.kingdoms[s].watchAt,undefined)
  setOrders(w,s,{tide:w.tide,policy:'shelter',order:{to:35,effort:2}})
  tick(w)
  assert(!chart(w,s).contacts.find(c=>c.tile===52).cut.includes(58))
  assert.equal(chart(createWorld(0),-1).ferry,null)
  const old=structuredClone(w);old.coast.revision=1
  assert.equal(chart(old,s).watchPost,null);assert.equal(chart(old,s).ferry,null)
})

test('settlement, empty profiles and attempted transfers cannot move stores or take protected holdings',()=>{
  const w=createCoast(0),a=found(w,'First'),b=found(w,'Second')
  assert.equal(w.kingdoms[a].stores,6)
  assert.equal(w.kingdoms[b].stores,6)
  const order={to:52,effort:2}
  const before=structuredClone(w)
  for (const change of [
    {aid:{to:b,stores:6},order:null},{order:{...order,type:'transfer',recipient:b}},
    {order:{...order,effort:-2}},{order:{to:60,effort:3}},
    {order:null,watchAt:59},{order:null,watchAt:0}
  ])assert.throws(()=>setOrders(w,a,{tide:w.tide,policy:'watch',...change}))
  assert.deepEqual(w,before)
  setOrders(w,a,{tide:w.tide,policy:'watch',order})
  setOrders(w,a,{tide:w.tide,policy:'watch',order})
  tick(w)
  assert.equal(w.owners[52],a)
  assert.equal(w.journal.at(-1).events.filter(e=>e.tile===52&&e.kind==='claim').length,1)
  assert(!routes(w,b).some(r=>r.holding===a))
  const aStores=w.kingdoms[a].stores
  found(w,'Third');found(w,'Fourth')
  const newcomer=found(w,'Fifth')
  assert.equal(w.kingdoms[newcomer].stores,4)
  assert(!w.owners.includes(newcomer))
  assert.equal(w.kingdoms[a].stores,aStores)
})

test('two allied houses pay independently to raid the same isolated late harbour; staggering succeeds',()=>{
  const w=createCoast(0),seat=found(w,'Tern')
  for(let age=0;age<4;age++){
    if(age<2)setOrders(w,seat,defenderBook(w,seat,age,'absent'))
    tick(w)
  }
  // Replace their policy drivers with two coordinated human books from the same position.
  for(const p of [3,4])w.kingdoms[p].npc=false
  const stagger=structuredClone(w), wait=structuredClone(w)
  for(const c of [w,stagger]){
    for(const p of [3,4]){
      const effort=c===stagger && p===4 ? 2 : 3
      setOrders(c,p,{tide:c.tide,policy:'shelter',order:{to:58,effort}})
    }
    tick(c)
    const attacks=c.journal.at(-1).events.filter(e=>e.kind==='raid'&&e.tile===58)
    assert.deepEqual(attacks.map(e=>e.seat),[3,4])
  }
  tick(wait)
  assert.equal(w.owners[58],seat)
  assert.equal(stagger.owners[58],3)
  assert(w.kingdoms[3].stores<wait.kingdoms[3].stores)
  assert(w.kingdoms[4].stores<wait.kingdoms[4].stores)
  assert.equal(w.kingdoms[seat].stores,wait.kingdoms[seat].stores)
  assert(!routes(stagger,4).some(r=>r.to===58))
})

test('an alternate founder can concede a holding, but cannot deliver its starting treasury or cheaper settlement',()=>{
  const common=createCoast(0), donor=found(common,'New charter'), recipient=4
  for(const p of [3,4])common.kingdoms[p].npc=false
  const direct=structuredClone(common), gift=structuredClone(common)
  const file=(w,p,effort)=>setOrders(w,p,{tide:w.tide,policy:'shelter',order:{to:52,effort}})
  const independent=routes(direct,recipient).find(r=>r.to===52).fee+1
  file(direct,recipient,1);tick(direct)
  file(gift,donor,1);tick(gift)
  assert.equal(direct.owners[52],recipient);assert.equal(gift.owners[52],donor)
  while(gift.tide<7){
    assert(!routes(gift,recipient).some(r=>r.to===52))
    tick(gift);tick(direct)
  }
  const conceded=routes(gift,recipient).find(r=>r.to===52).fee+3
  assert(conceded>independent)
  file(gift,recipient,3);tick(gift);tick(direct)
  assert.equal(gift.owners[52],recipient)
  assert(gift.kingdoms[recipient].stores<direct.kingdoms[recipient].stores)
  console.log('Consensual territorial handoff: neutral landing',independent,'stores; opposed title',conceded,'stores; acquired three tides later.')
})

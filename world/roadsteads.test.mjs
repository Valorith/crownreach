import test from 'node:test'
import assert from 'node:assert/strict'
import {createCoast,createReliefCoast,found,routes,chart,setOrders,tick} from './engine.mjs'
import {roadsteadOffer,warrant} from './roadsteads.mjs'
import {blockade,encounter} from './roadstead-trial.mjs'

const file=(w,s,order)=>setOrders(w,s,{tide:w.tide,policy:'shelter',order})
const articles=q=>({type:'articles',sponsor:q.sponsor,service:q.service})
function reliefPair(){
  const w=createReliefCoast(0)
  const seats=['Tern','Swift'].map(n=>found(w,n,0,'merchant'))
  for(const seat of seats){
    const q=chart(w,seat).relief.quotes.find(q=>q.from===108 && q.course==='outside')
    file(w,seat,{type:'packet',call:q.call,from:q.from,course:q.course})
  }
  while(w.tide<7)tick(w)
  const winner=seats.find(s=>roadsteadOffer(w,w.kingdoms[s]))
  return {w,winner,other:seats.find(s=>s!==winner),q:roadsteadOffer(w,w.kingdoms[winner])}
}

test('same blockade, independent relief carrier or two carriers serving different kingdoms',()=>{
  const {w,incumbent}=blockade()
  assert.equal(w.tide,17)
  for(const tile of [9,24,35,36])assert.equal(w.owners[tile],incumbent)
  for(const paired of [false,true]){
    const old=encounter({legacy:true,paired}),current=encounter({paired}),passed=encounter({articles:false,paired})
    assert.deepEqual(old.neutral,paired?[0,0]:[0]);assert.deepEqual(current.neutral,old.neutral)
    assert.equal(old.deliveries,paired?2:1);assert.equal(current.deliveries,old.deliveries)
    assert.deepEqual(old.actions,[]);assert.deepEqual(passed.actions,[])
    assert.deepEqual(current.linked,paired?[[22,23],[22,23]]:[[22,23]])
    const accepted=current.samples.flatMap(s=>s.events.filter(e=>e.kind==='articles'))
    assert.deepEqual(accepted.map(e=>[e.fee,e.until]),current.seats.map(()=>[2,24]))
    for(const [i,s] of current.seats.entries())assert.equal(current.samples.at(-1).owners[i],s)
  }
})

test('a supplied incumbent watch defeats both affordable maximal attacks; the other challenger still enters',()=>{
  const r=encounter({paired:true,prepared:true})
  assert.deepEqual(r.neutral,[0,0]);assert.equal(r.deliveries,2)
  assert.deepEqual(r.actions.filter(a=>a[2]===68).map(a=>a[0]),[22,23])
  const last=r.unaffordable.find(x=>x.tide===24 && x.tile===68)
  assert.ok(last.stores<last.cost)
  for(const tide of [22,23]){
    const events=r.samples.find(x=>x.tide===tide).events
    assert.ok(events.some(e=>e.kind==='raid' && e.seat===r.seats[0] && e.defender===r.ally && e.tile===68))
    assert.ok(events.some(e=>e.kind==='held' && e.tile===68))
  }
  assert.deepEqual(r.samples.at(-1).owners,[r.ally,r.seats[1]])
})

test('only the delivering charter can file; terms ignore score, cost one order and two stores, and survive replay',()=>{
  const {w,winner,other,q}=reliefPair()
  assert.equal(q.tile,68);assert.equal(roadsteadOffer(w,w.kingdoms[other]),null)
  assert.throws(()=>file(w,other,articles(q)))
  assert.throws(()=>file(w,winner,{...articles(q),sponsor:4}))
  const wealthy=structuredClone(w)
  wealthy.kingdoms[winner].seals+=1000
  assert.deepEqual(roadsteadOffer(wealthy,wealthy.kingdoms[winner]),q)
  w.kingdoms[winner].stores=5
  const waiting=structuredClone(w),spectator=chart(w,other)
  for(let i=0;i<2;i++)file(w,winner,articles(q))
  assert.deepEqual(chart(w,other),spectator)
  file(waiting,winner,null);tick(waiting);tick(w)
  assert.equal(w.kingdoms[winner].stores,waiting.kingdoms[winner].stores-2)
  assert.equal(w.journal.at(-1).events.filter(e=>e.kind==='articles').length,1)
  assert.equal(chart(w,other).diplomacy.public[0].seat,winner)
  assert.ok(!routes(w,other).some(r=>r.station===65))
  assert.equal(routes(w,winner).find(r=>r.to===68).fee,2)
  const restarted=JSON.parse(JSON.stringify(w))
  for(let i=0;i<5;i++){assert.throws(()=>file(w,winner,articles(q)));tick(w);tick(restarted)}
  assert.deepEqual(restarted,w)
  assert.equal(warrant(w,w.kingdoms[winner]),null)
})

test('loss of station cancels unsigned articles without charging and suspends signed passage',()=>{
  const {w,winner,q}=reliefPair()
  w.kingdoms[winner].stores=5
  const occupied=structuredClone(w)
  occupied.owners[q.tile]=q.sponsor
  assert.equal(roadsteadOffer(occupied,occupied.kingdoms[winner]),null)
  const signed=structuredClone(w)
  file(signed,winner,articles(q));tick(signed)
  signed.owners[q.port]=null
  assert.equal(warrant(signed,signed.kingdoms[winner]).open,false)
  assert.ok(!routes(signed,winner).some(r=>r.to===q.tile))
  signed.owners[q.port]=q.sponsor
  assert.ok(routes(signed,winner).some(r=>r.to===q.tile))
  signed.owners[q.tile]=q.sponsor
  assert.ok(!routes(signed,winner).some(r=>r.to===q.tile))
  signed.owners[q.tile]=winner
  assert.ok(!routes(signed,q.sponsor).some(r=>r.to===q.tile))
  file(w,winner,articles(q));w.owners[q.port]=null
  const passed=structuredClone(w);file(passed,winner,null)
  tick(w);tick(passed)
  assert.equal(w.kingdoms[winner].articlesNotice.accepted,false)
  assert.equal(w.kingdoms[winner].stores,passed.kingdoms[winner].stores)
})

test('unsigned offers expire and legacy relief worlds keep their original rule version',()=>{
  const {w,winner,q}=reliefPair()
  for(let i=0;i<3;i++)tick(w)
  assert.equal(roadsteadOffer(w,w.kingdoms[winner]),null);assert.throws(()=>file(w,winner,articles(q)))
  const old=JSON.parse(JSON.stringify(createCoast(0,true))),s=found(old,'Legacy',0,'merchant')
  assert.equal(old.coast.revision,2);assert.equal(chart(old,s).diplomacy,undefined)
  assert.throws(()=>file(old,s,articles(q)))
})

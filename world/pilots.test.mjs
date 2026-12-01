import test from 'node:test'
import assert from 'node:assert/strict'
import {createCoast,found,chart,setOrders,tick} from './engine.mjs'
import {pilotage} from './relief.mjs'
const file=(w,id,order)=>setOrders(w,id,{tide:w.tide,policy:'harvest',order})
const packet=q=>({type:'packet',from:q.from,course:q.course,call:q.call})
const to=(w,t)=>{while(w.tide<t)tick(w)}
function guild(){
  const w=createCoast(0,true)
  for(let i=0;i<4;i++)found(w,'Founder '+i)
  const a=found(w,'Guild',0),b=found(w,'Courier',0)
  const first=chart(w,a).relief.quotes[0]
  file(w,a,packet(first));to(w,28)
  assert.equal(w.kingdoms[a].stores,12);assert.equal(w.kingdoms[a].reliefStanding,2)
  return {w,a,b}
}
test('a full landless warehouse can finance another charter through the receding swell',()=>{
  const {w,a,b}=guild(),control=structuredClone(w)
  const q=chart(w,b).relief.quotes.find(q=>q.from===65 && q.port===108 && q.course==='outside')
  const p=chart(w,a).relief.pilotOffers.find(p=>p.leg==='Alder crossing' && p.tide===32)
  assert.ok(q);assert.ok(p);assert.equal(q.arrival,34)
  for(const s of [w,control])file(s,b,packet(q))
  assert.throws(()=>file(w,b,p),/bonded/)
  file(w,a,p)
  assert.equal(chart(w,b).relief.pilots.length,0)
  assert.ok(!('order' in chart(w,b).kingdoms[a]))
  tick(w);tick(control)
  assert.equal(w.kingdoms[a].stores,8)
  assert.equal(w.kingdoms[a].seals,control.kingdoms[a].seals)
  assert.deepEqual(w.relief.pilots,[{seat:a,leg:'Alder crossing',tide:32}])
  assert.equal(chart(w,b).relief.cargo.arrival,33)
  assert.equal(chart(control,b).relief.cargo.arrival,34)
  to(w,33);to(control,33)
  assert.equal(w.kingdoms[b].packetReceipt.result,'delivered')
  assert.equal(w.kingdoms[b].pilotPass.tide,32)
  assert.ok(control.kingdoms[b].cargo)
  to(w,34);to(control,34)
  assert.deepEqual(w.relief.pilots,[]);assert.equal(control.kingdoms[b].packetReceipt.result,'delivered')
  assert.equal(w.owners.includes(a),false);assert.equal(w.owners.includes(b),false)
})
test('simultaneous sponsors cannot stack or refresh the same pilot window, and a flagged surge stays closed',()=>{
  const {w,a,b}=guild(),p=chart(w,a).relief.pilotOffers[0]
  // Two licensed applicants with equal stores isolate the capacity tie.
  Object.assign(w.kingdoms[b],{reliefStanding:2,stores:12})
  for(const id of [a,b])file(w,id,p)
  tick(w)
  assert.equal(w.relief.pilots.length,1)
  assert.deepEqual([a,b].map(i=>w.kingdoms[i].stores).sort((x,y)=>x-y),[8,12])
  assert.throws(()=>file(w,a,p))
  assert.equal(chart(w,b).relief.pilotOffers.some(q=>q.tide===p.tide&&q.leg===p.leg),false)
  // Tide 22 is the Outer Sound surge; tide 23 is its residual swell.
  const sheltered=pilotage(52,65,'outside',22,[{leg:'Outer Sound',tide:22},{leg:'Outer Sound',tide:23}])
  assert.equal(sheltered.arrival,23)
  delete w.relief.pilots
  assert.deepEqual(chart(w,a).relief.pilotOffers,[]);assert.throws(()=>file(w,a,p))
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {campaign,equalGuilds,siege} from './campaign.mjs'
import {createCoast,chart,found,setOrders,tick} from './engine.mjs'

test('calendar and registered coasts preserve distinct freight arbitration across equal qualified filers',()=>{
  for(const offset of [0,7,19]){
    const calendar=equalGuilds(offset,true),registered=equalGuilds(offset)
    assert.ok(Math.max(...calendar.worst)>=10)
    assert.ok(Math.max(...registered.worst)<=3)
    assert.ok(registered.delivered.every(n=>n>=8))
    assert.deepEqual(registered.stations,[65,108])
  }
  const crowded=equalGuilds(0,false,6).delivered
  assert.ok(crowded.every(n=>n>0))
  assert.equal(crowded.reduce((n,x)=>n+x,0),equalGuilds(0,true,6).delivered.reduce((n,x)=>n+x,0))
  const blockade=campaign({offset:7,blockade:true}),quiet=campaign({offset:7,blockade:false})
  assert.ok(blockade.raids>quiet.raids && blockade.maxBloc<20)
  assert.ok(blockade.affordableFrontier>0 && blockade.roles.late.paths.length>0)
  const direct=siege(19,'direct'),ferry=siege(19,'relief')
  assert.ok(ferry.viaFerryOnly>0 && ferry.recovered>0 && ferry.longest<direct.longest)
})

function pair(){
  const w=createCoast(0,true)
  for(let i=0;i<4;i++)found(w,'Resident '+i)
  return {w,peers:[found(w,'North Packet',0),found(w,'South Packet',0)]}
}
function request(w,seat,call,from,course='outside'){
  setOrders(w,seat,{tide:w.tide,policy:'harvest',order:{type:'packet',call,from,course}})
}
test('only completed shared service turns the register, and berth priority survives serialization',()=>{
  const {w,peers}=pair(),call='4.3',from=65
  for(const seat of peers)request(w,seat,call,from)
  assert.deepEqual(chart(w,-1).relief.berths,{})
  tick(w)
  const winner=peers.find(s=>w.kingdoms[s].cargo)
  assert.ok(winner!==undefined)
  for(const seat of [-1,...peers]){
    const pub=chart(w,seat).relief
    assert.ok(!('contested' in pub.calls.find(c=>c.id===call)))
    assert.deepEqual(pub.berths,{})
  }
  const resumed=JSON.parse(JSON.stringify(w))
  // On a course change to the same issuer, the winning charter still has to deliver.
  request(resumed,winner,call,from,'sheltered')
  while(resumed.tide<8)tick(resumed)
  assert.deepEqual(resumed.relief.berths[108],{seat:winner,tide:8})
  const solo=pair();request(solo.w,solo.peers[0],call,from)
  while(solo.w.tide<8)tick(solo.w)
  assert.deepEqual(solo.w.relief.berths,{})
  const old=pair();delete old.w.relief.berths
  for(const s of old.peers)request(old.w,s,call,from)
  while(old.w.tide<9)tick(old.w)
  assert.ok(!('berths' in chart(old.w,old.peers[0]).relief))
})
test('diverting to another issuer does not advance either quay for the abandoned contest',()=>{
  const {w,peers}=pair()
  for(const s of [3,4])w.kingdoms[s].npc=false
  tick(w);tick(w)
  for(const s of peers)request(w,s,'3.2',36)
  tick(w);tick(w)
  const s=peers.find(id=>w.kingdoms[id].cargo)
  const reroute=chart(w,s).relief.quotes.find(q=>q.call==='4.3')
  assert.ok(reroute)
  request(w,s,reroute.call,reroute.from,reroute.course)
  while(w.tide<reroute.arrival)tick(w)
  assert.equal(w.kingdoms[s].lastDelivery.sponsor,4)
  assert.deepEqual(w.relief.berths,{})
})

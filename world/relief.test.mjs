import test from 'node:test'
import assert from 'node:assert/strict'
import {chartShipment} from './shipment-chart.js'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createCoast,chart,found,tick,setOrders,PERIOD} from './engine.mjs'
import {greatGraph} from '../public/great-chart.js'
import {stretches,provision,movePackets} from './relief.mjs'
import {openSea} from './store.mjs'

function full(){
  const w=createCoast(0,true)
  for(let i=0;i<4;i++)found(w,'Founder '+i)
  return {w,s:found(w,'Packet guild',0)}
}
function proceed(w,t){while(w.tide<t)tick(w)}
const command=q=>({type:'packet',call:q.call,from:q.from,course:q.course})
function file(w,s,q){setOrders(w,s,{tide:w.tide,policy:w.kingdoms[s].policy,order:command(q)})}
const routes=(w,s,from,port)=>chart(w,s).relief.quotes.filter(q=>q.from===from&&q.port===port)

test('the same funded shipment reverses its best course under forecast swell; both ETAs settle',()=>{
  for(const leg of stretches)for(let i=1;i<leg.points.length;i++)assert.ok(greatGraph[leg.points[i-1]].includes(leg.points[i]),leg.name)
  for(const [start,arrivals] of [[4,[7,8]],[28,[34,32]]]){
    const {w,s}=full();proceed(w,start)
    const pair=routes(w,s,65,108)
    assert.deepEqual(pair.map(q=>q.arrival),arrivals)
    for(const q of pair){
      const copy=structuredClone(w);file(copy,s,q)
      assert.equal(chartShipment(chart(copy,s)),null)
      tick(copy);const trip=chartShipment(chart(copy,s))
      assert.deepEqual([trip.at,trip.end,trip.arrival],[65,108,q.arrival])
      assert.equal(chartShipment(chart(copy,-1)),null)
      proceed(copy,q.arrival)
      assert.equal(copy.kingdoms[s].packetReceipt?.result,'delivered')
      assert.equal(copy.kingdoms[s].packetReceipt.tide,q.arrival)
      assert.equal(copy.owners.includes(s),false)
    }
  }
})
test('sealed bids compete for a funded call; losing applicant has no charge and rival cannot see the book',()=>{
  const {w,s}=full(),other=found(w,'Second charter',0),q=routes(w,s,65,108)[0]
  const control=structuredClone(w)
  for(const id of [s,other])file(w,id,q)
  assert.equal(chart(w,-1).relief.calls.find(c=>c.id===q.call).booked,false)
  assert.ok(!('order' in chart(w,other).kingdoms[s]))
  assert.throws(()=>file(w,s,{...q,from:108}))
  tick(w);tick(control)
  const winner=[s,other].find(id=>w.kingdoms[id].cargo),loser=winner===s?other:s
  assert.ok(winner!=null)
  assert.equal(w.kingdoms[loser].packetReceipt.result,'unfilled')
  assert.equal(w.kingdoms[loser].stores,control.kingdoms[loser].stores)
  assert.equal(w.kingdoms[winner].cargo.call,q.call)
  assert.deepEqual(chart(w,loser).relief.cargo,null)
  assert.ok(!('carrier' in chart(w,-1).relief.calls.find(c=>c.id===q.call)))
})
test('a single physical lot can change issuer at a waypoint once; two contracts cannot spend the same last lot',()=>{
  const {w,s}=full(),other=found(w,'Rival charter',0)
  // Hold both company order books still to isolate competition for the sole Spice Gardens lot.
  w.kingdoms[3].npc=false;w.kingdoms[4].npc=false
  proceed(w,6)
  assert.equal(w.relief.stock[36],1)
  file(w,s,routes(w,s,36,65)[0]);file(w,other,routes(w,other,36,108)[0])
  tick(w)
  const carrier=[s,other].find(id=>w.kingdoms[id].cargo),k=w.kingdoms[carrier]
  assert.equal(w.relief.stock[36],0);assert.equal([s,other].filter(id=>w.kingdoms[id].cargo).length,1)
  const old=k.cargo.call
  tick(w);assert.equal(k.cargo.at,52)
  const q=chart(w,carrier).relief.quotes.find(q=>q.call!==old && q.course==='sheltered')
  assert.ok(q);file(w,carrier,q);tick(w)
  assert.equal(k.cargo.call,q.call);assert.equal(k.cargo.diverted,true)
  assert.equal(w.relief.calls.find(c=>c.id===old).carrier,null)
  assert.deepEqual(chart(w,carrier).relief.quotes,[])
  proceed(w,q.arrival)
  assert.equal(k.packetReceipt.tile,q.port);assert.equal(k.reliefStanding,2)
})
test('an NPC funds actual storm loss and uses provisions once; recent repeated services pay diminishing seals',()=>{
  const w=createCoast(0,true),r=w.relief,k=w.kingdoms[3]
  assert.equal(r.lastLoss[3],2)
  assert.equal(r.calls.find(c=>c.sponsor===3).issued,2)
  const initial=k.stores;r.calls=[];r.reserve[3]=0
  assert.equal(provision(w,k,[65],[65],10,[]),0);assert.deepEqual(r.calls,[])
  provision(w,k,[65],[],10,[]);assert.equal(k.stores,initial-3)
  provision(w,k,[65],[],11,[]);assert.equal(k.stores,initial-3)
  const carrier=w.kingdoms[4]
  for(const [i,seals] of [[0,2],[1,1],[2,0],[15,2]]){
    // Independent paid final-leg settlements exercise the rolling ledger even at shorter intervals than ordinary storms.
    const tide=20+i
    carrier.stores=11;k.stores=5
    const call={id:'3.'+tide,sponsor:3,port:65,carrier:4,issued:tide-2,expires:tide+6}
    r.calls=[call];carrier.cargo={loaded:tide-2,at:59,origin:108,call:call.id,course:'sheltered'}
    const events=[];movePackets(w,[carrier],tide,events)
    assert.equal(carrier.packetReceipt.standing,seals)
    assert.equal(carrier.packetReceipt.credited,1);assert.equal(carrier.packetReceipt.returned,2);assert.equal(k.stores,7)
    assert.equal(events.filter(e=>e.kind==='relief').length,1)
    assert.equal(provision(w,k,[65],[],tide+1,events),1)
    assert.equal(r.reserve[3],0)
    assert.equal(provision(w,k,[65],[],tide+2,events),0)
  }
})
test('no funded commission from a disconnected or sheltered depot, a saturated harvest or an empty treasury; stale unbooked pay returns once',()=>{
  const w=createCoast(0,true),k=w.kingdoms[3],r=w.relief
  r.calls=[];k.stores=2
  provision(w,k,[65],[],20,[]);assert.deepEqual(r.calls,[])
  k.stores=8
  for(const [productive,working] of [[[],[]],[[65],[65]],[[1,2,3,65],[1,2,3]]]){
    provision(w,k,productive,working,20,[]);assert.deepEqual(r.calls,[])
  }
  provision(w,k,[65],[],20,[])
  assert.equal(k.stores,5);assert.equal(r.calls.length,1)
  movePackets(w,[],28,[]);assert.equal(k.stores,8);assert.equal(r.calls.length,0)
  movePackets(w,[],28,[]);assert.equal(k.stores,8)
})
test('absent carrier recovers one receipt through a cold SQLite restart; NPCs also sail their own packets',()=>{
  const dir=mkdtempSync(join(tmpdir(),'cr-relief-')),db=join(dir,'sea.sqlite');let time=0,sea
  try{
    sea=openSea(db,()=>time,t=>createCoast(t,true))
    for(let n=0;n<4;n++)sea.found(sea.issueGuest(),'Founder '+n)
    const id=sea.issueGuest(),v=sea.found(id,'Cooperative',0).chart
    const q=v.relief.quotes.find(q=>q.from===65 && q.port===108 && q.course==='outside')
    sea.order(id,{policy:v.me.policy,tide:v.tide,order:command(q)})
    time+=PERIOD;assert.equal(sea.advance().ticks,1);assert.equal(sea.read(id).relief.cargo.at,65)
    sea.close();sea=null
    time+=4*PERIOD
    sea=openSea(db,()=>time)
    const after=sea.read(id);assert.equal(after.tide,9)
    assert.equal(after.relief.receipt.tide,7);assert.equal(after.relief.receipt.credited,3)
    assert.equal(after.relief.standing,2);assert.equal(after.me.supplied.length,0);assert.equal(after.me.stores,12)
    assert.equal(sea.advance().ticks,0);assert.deepEqual(sea.read(id).relief.receipt,after.relief.receipt)
    assert.deepEqual(sea.history(),Array.from({length:9},(_,i)=>i+1))
    assert.equal(after.journal.flatMap(e=>e.events).filter(e=>e.kind==='relief'&&e.seat===after.me.seat).length,1)
    const fresh=createCoast(0,true);proceed(fresh,9)
    for(const id of [3,4])assert.equal(fresh.kingdoms[id].packetReceipt.result,'delivered')
    assert.equal(chart(createCoast(0),null).relief,null)
  }finally{sea?.close();rmSync(dir,{recursive:true,force:true})}
})

test('a persistent peaceful guild and six affiliated applicants can settle each real pledge only once in 72 more tides',()=>{
  for(const size of [1,6]){
    const {w,s}=full(),guild=[s]
    for(let i=1;i<size;i++)guild.push(found(w,'House '+i,0))
    const settled=new Set(),posted=new Set(w.relief.calls.map(c=>c.id))
    let credited=0,seals=0,crowded=0,returned=0
    const from=w.tide
    for(let round=0;round<72;round++){
      const previous=new Map(w.relief.calls.map(c=>[c.sponsor,c.id]))
      for(const id of guild){
        if(w.kingdoms[id].cargo)continue
        const offers=chart(w,id).relief.quotes
        offers.sort((a,b)=>a.arrival-b.arrival||b.standing-a.standing)
        if(offers.length)file(w,id,offers[0])
      }
      tick(w)
      for(const e of w.journal.at(-1).events){
        if(e.kind==='commission')posted.add(e.seat+'.'+w.tide)
        if(e.kind!=='relief')continue
        const receipt=w.kingdoms[e.seat].packetReceipt
        assert.equal(receipt.credited+receipt.returned,3)
        const id=previous.get(e.sponsor)
        assert.ok(posted.has(id));assert.ok(!settled.has(id));settled.add(id)
        if(guild.includes(e.seat)){
          credited+=w.kingdoms[e.seat].packetReceipt.credited
          returned+=w.kingdoms[e.seat].packetReceipt.returned
          seals+=e.standing
        }
      }
      crowded+=guild.filter(id=>w.kingdoms[id].packetReceipt?.tide===w.tide&&w.kingdoms[id].packetReceipt.result==='unfilled').length
      assert.ok(Object.values(w.relief.stock).every(lots=>lots>=0&&lots<=2))
      assert.ok(w.relief.calls.length<=2)
      for(const c of w.relief.calls)assert.ok(w.kingdoms[c.sponsor].stores<=9)
    }
    assert.ok(settled.size>5 && settled.size<=posted.size)
    assert.ok(guild.every(id=>!w.owners.includes(id) && w.kingdoms[id].stores<=12))
    assert.ok(seals>2 && returned>0 && credited<=3*settled.size)
    if(size===6)assert.ok(crowded>0)
    console.log('Peaceful guild from tide',from,'for 72 tides, applicants',size,'posted',posted.size,'delivered by all',settled.size,'credited stores',credited,'returned to issuers',returned,'guild seals',seals,'unfilled guild bids',crowded)
  }
})

test('a loaded company packet can spend one diversion to beat the Alder swell',()=>{
  const w=createCoast(0,true),entrant=found(w,'Reed',0,'merchant')
  proceed(w,28)
  const seat=3,k=w.kingdoms[seat],bid=routes(w,seat,65,108).find(q=>q.course==='outside')
  assert.ok(k.npc&&bid.wait>0)
  assert.ok(routes(w,entrant,65,108).some(q=>q.call===bid.call))
  // Isolate the transport phase: exercise each legal company order explicitly.
  // The ordinary NPC chooser does not issue an underway diversion.
  function advance(w,tide){
    const events=[]
    movePackets(w,[w.kingdoms[seat]],tide,events)
    w.tide=tide
    return events
  }
  file(w,seat,bid);advance(w,29)
  const loaded=structuredClone(k.cargo),stock=w.relief.stock[65]
  assert.equal(loaded.loaded,29)
  for(const diverted of [false,true]){
    const branch=structuredClone(w),carrier=branch.kingdoms[seat]
    assert.deepEqual(carrier.cargo,loaded)
    if(diverted)file(branch,seat,chart(branch,seat).relief.quotes.find(q=>q.call===loaded.call&&q.course==='sheltered'))
    let deliveries=0
    for(let tide=30;tide<=34;tide++){
      deliveries+=advance(branch,tide).filter(e=>e.kind==='relief'&&e.seat===seat).length
      if(tide===30&&diverted){
        assert.equal(carrier.cargo.diverted,true)
        assert.deepEqual(chart(branch,seat).relief.quotes,[])
      }
      if(tide<=32&&!diverted)assert.equal(carrier.packetReceipt.result,'swell')
    }
    assert.equal(deliveries,1);assert.equal(carrier.lastDelivery.tide,diverted?32:34)
    assert.equal(branch.relief.stock[65],stock);assert.equal(carrier.cargo,null)
  }
})

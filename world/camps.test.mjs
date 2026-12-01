import assert from 'node:assert/strict'
import test from 'node:test'
import {greatGraph as graph} from '../public/great-chart.js'
import {occupation} from './camp-trial.mjs'
import {chart,setOrders,tick} from './engine.mjs'
import {pilotage,provision,validatePacket,movePackets} from './relief.mjs'

const deliveries=(r,s)=>r.events.filter(e=>e.kind==='relief' && r.carriers.includes(e.seat) && (s==null || e.seat===s))
const file=(w,s,order,policy='shelter')=>setOrders(w,s,{tide:w.tide,policy,order})
const packet=q=>({type:'packet',call:q.call,from:q.from,course:q.course})

test('original 78-tide occupation versus funded displaced calls, first job and coastal title',()=>{
  const old=occupation({revision:4}),fresh=occupation({}),s=fresh.carriers[0]
  for(const r of [old,fresh]){
    assert.equal(r.samples.length,78)
    assert.ok(r.samples.every(x=>x.ports[0]===1 && x.ports[1]===5))
  }
  assert.deepEqual(old.jobs,[])
  assert.equal(old.samples.filter(t=>t.calls.length).at(-1).tide,22)
  assert.deepEqual([fresh.jobs[0].tide,fresh.samples.find(x=>x.loaded.includes(s)).tide,deliveries(fresh,s)[0].tide],[25,26,29])
  assert.deepEqual(fresh.events.filter(e=>e.kind==='claim' && e.seat===s).map(e=>[e.tide,e.tile]),[[31,80],[38,62]])
  assert.deepEqual(fresh.samples.find(x=>x.tide===31).supplied[0],[80])
  assert.ok(fresh.w.kingdoms[s].reliefStanding>=2)
  assert.equal(deliveries(fresh,s).length,10)
})
test('held-out arrivals and the same financed Meridian crate in rough weather',()=>{
  for(const [arrival,issuer,course,delay,job,delivered,land] of [
    [31,3,'outside',1,31,36,38],[49,4,'sheltered',1,54,62,64],
    [72,3,'sheltered',0,81,86,88],[84,4,'outside',2,91,95,97],
    [30,3,'outside',0,30,36,38],[30,3,'sheltered',0,30,35,37]]){
    const r=occupation({arrival,issuer,course,delay,until:land})
    assert.equal(r.jobs[0].tide,job)
    assert.equal(r.jobs[0].arrival,deliveries(r)[0].tide)
    assert.equal(deliveries(r)[0].tide,delivered)
    assert.equal(r.samples.find(x=>x.supplied[0]?.length).tide,land)
    if(arrival===30)assert.equal(r.jobs[0].wait,Number(course==='outside'))
    const plan=pilotage(36,r.jobs[0].port,course,job+2)
    for(const l of plan.legs){
      assert.ok(l.points.every(id=>id!==65 && id!==108))
      for(let i=1;i<l.points.length;i++)assert.ok(graph[l.points[i-1]].includes(l.points[i]))
    }
  }
})
test('occupier taking the Slate landing disrupts a slow convoy; fast convoy beats identical orders',()=>{
  for(const mode of ['sheltered','outside','divert','competing diversion']){
    const course=mode==='outside'?'outside':'sheltered'
    const {w,carriers:[s]}=occupation({until:25,play:false})
    const q=chart(w,s).relief.quotes.find(q=>q.camp && q.port===81 && q.course===course)
    const guard=5,events=[],receipts=[]
    for(let i=0;i<2;i++)file(w,s,packet(q))
    while(w.tide<36){
      if(mode.includes('diver') && w.tide===33){
        const replacement=chart(w,s).relief.quotes.find(q=>q.port===61 && !q.barred)
        file(w,s,packet(replacement))
        if(mode==='competing diversion'){
          const loading=chart(w,6).relief.quotes.find(q=>q.call===replacement.call && q.from===36)
          file(w,6,packet(loading))
        }
      }
      const v=chart(w,guard)
      const r=[94,81].map(to=>v.routes.find(r=>r.to===to)).find(r=>r && v.me.stores>=r.fee+(r.holding==null?1:3))
      file(w,guard,r?{to:r.to,effort:r.holding==null?1:3}:null,r?'shelter':'harvest')
      tick(w)
      const receipt=w.kingdoms[s].packetReceipt
      if(receipt?.tide===w.tide)receipts.push(receipt)
      events.push(...w.journal.at(-1).events.map(e=>({...e,tide:w.tide})))
    }
    assert.ok(events.some(e=>e.kind==='claim' && e.seat===guard && e.tile===81 && e.tide===31))
    assert.equal(events.filter(e=>e.kind==='relief' && e.seat===s).length,Number(['outside','divert'].includes(mode)))
    if(mode==='sheltered' || mode==='competing diversion'){
      assert.deepEqual(receipts.slice(-2).map(x=>[x.result,x.tide,x.tile]),[['camp held',33,70],['cargo landed',34,70]])
      if(mode==='competing diversion')assert.equal(w.kingdoms[6].cargo.call,'3.30')
      assert.equal(w.kingdoms[s].reliefStanding??0,0)
      assert.ok(!w.kingdoms[s].cargo && !w.relief.calls.some(c=>c.id===q.call))
    }else{
      assert.equal(w.kingdoms[s].lastDelivery.credited,3)
      assert.equal(w.kingdoms[s].lastDelivery.tide,mode==='divert'?35:29)
      assert.equal(w.kingdoms[s].lastDelivery.tile,mode==='divert'?61:81)
    }
  }
})
test('continuously refiling keeps precedence over newly founded rivals; accounts still multiply market share',()=>{
  for(const [churn,expected] of [[false,[10,11,8,9,10,11]],[true,[9,10,11,12,8,9]]]){
    const r=occupation({ring:3,churn,issuer:4,land:false})
    assert.deepEqual(deliveries(r).map(e=>e.seat),expected)
    assert.ok(r.jobs.some(q=>q.seat===8 && q.tide===25))
    assert.ok(deliveries(r,8).length>=1)
  }
  const switched=occupation({ring:3,churn:true,issuer:4,land:false,independentMaySwitch:true})
  assert.deepEqual(deliveries(switched,8).map(e=>e.tide),[35,50,64,72,86])
})
test('unbooked escrow returns once; an in-flight save pays the same one delivery after reopening',()=>{
  const {w,carriers:[s]}=occupation({until:25,play:false})
  const q=chart(w,s).relief.quotes.find(q=>q.port===81 && q.course==='outside')
  const idle=structuredClone(w),offer=idle.relief.calls.find(c=>c.id===q.call)
  idle.kingdoms[4].stores=5
  for(let attempt=0;attempt<2;attempt++)movePackets(idle,[],offer.expires,[])
  assert.equal(idle.kingdoms[4].stores,8)
  assert.ok(!idle.relief.calls.some(c=>c.id===offer.id))
  file(w,s,packet(q));file(w,s,packet(q))
  while(w.tide<28)tick(w)
  const restored=JSON.parse(JSON.stringify(w))
  for(const sea of [w,restored]){
    assert.ok(sea.kingdoms[s].cargo)
    tick(sea);tick(sea)
    assert.equal(sea.kingdoms[s].lastDelivery.credited,3)
    assert.equal(sea.journal.flatMap(j=>j.events).filter(e=>e.kind==='relief' && e.seat===s).length,1)
    assert.equal(sea.relief.calls.filter(c=>c.id===q.call).length,0)
  }
  assert.deepEqual(w,restored)
})
test('a refunded camp pledge and that same issuer’s carrier payment settle independently of processing order',()=>{
  const {w,carriers:[s]}=occupation({until:25,play:false})
  const slate=w.relief.calls.find(c=>c.port===81),pearl=w.kingdoms[3]
  w.relief.reserve[3]=0;pearl.stores=6
  provision(w,pearl,[],[],30,[])
  const meridian=w.relief.calls.find(c=>c.port===61)
  assert.equal(pearl.stores,3)
  slate.carrier=s;meridian.carrier=4
  w.owners[81]=5
  w.kingdoms[s].cargo={origin:36,at:70,call:slate.id,course:'outside',loaded:26,heldAtCamp:32}
  w.kingdoms[4].stores=8
  w.kingdoms[4].cargo={origin:36,at:66,call:meridian.id,course:'outside',loaded:28}
  for(const order of [[s,4],[4,s]]){
    const a=structuredClone(w)
    movePackets(a,order.map(n=>a.kingdoms[n]),33,[])
    assert.equal(a.kingdoms[4].lastDelivery.credited,1)
    assert.equal(a.kingdoms[4].stores,12)
    assert.equal(a.kingdoms[3].stores,5)
    assert.equal(a.kingdoms[s].packetReceipt.result,'cargo landed')
    assert.equal(a.relief.calls.length,0)
  }
})
test('camp needs title, treasury and depleted reserve; only finite Spice Gardens cargo is eligible',()=>{
  const {w,carriers:[s]}=occupation({until:24,play:false})
  for(const reason of ['underfunded','camp lost','reserve','funded']){
    const a=structuredClone(w),k=a.kingdoms[4],events=[]
    a.relief.calls=[];a.relief.reserve[4]=Number(reason==='reserve')
    k.stores=reason==='underfunded'?2:6
    if(reason==='camp lost')a.owners[81]=5
    const before=k.stores
    provision(a,k,[],[],25,events)
    assert.equal(a.relief.calls.length,Number(reason==='funded'))
    assert.equal(before-k.stores,reason==='funded'?3:0)
    if(reason==='reserve')assert.equal(a.relief.reserve[4],0)
    if(reason==='funded'){
      provision(a,k,[],[],25,events)
      assert.equal(a.relief.calls.length,1)
      const cmd={type:'packet',call:a.relief.calls[0].id,course:'outside',from:65}
      assert.throws(()=>validatePacket(a,a.kingdoms[s],cmd))
      a.relief.stock[36]=0
      assert.throws(()=>validatePacket(a,a.kingdoms[s],{...cmd,from:36}))
    }
  }
})

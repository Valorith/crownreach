import test from 'node:test'
import {checkpoint,homecoming,needsReturnReport} from './homecoming.mjs'
import {chartShipment} from './shipment-chart.js'
import assert from 'node:assert/strict'
import {createReliefCoast,createCoast,found,chart,tick,setOrders,shiftMooring} from './engine.mjs'
import {defenderBook} from './coast-trials.mjs'
import {ferryClosed,freshetView} from './freshet.mjs'
import {encounter,blockade} from './roadstead-trial.mjs'

const file=(w,s,order)=>setOrders(w,s,{tide:w.tide,policy:'harvest',order})
const tender={type:'timber',crest:15}
function campaign(policy){
  const w=createReliefCoast(0)
  tick(w)
  const crown=found(w,'Cairn Watch'),barge=found(w,'Wren Barge',0,'merchant'),rows=[]
  while(w.tide<21){
    const tide=w.tide,b=defenderBook(w,crown,tide-5,'relief'),v=chart(w,crown)
    if(policy==='overland' && tide>=12){
      const road=v.routes.find(r=>r.to===52 && r.fee+3<=v.me.stores)
      if(road)b.order={to:52,effort:3}
    }
    if(policy==='pooled' && tide===12)b.order=tender
    setOrders(w,crown,b)
    if(policy==='merchant' && [12,13].includes(tide) || policy==='pooled' && tide===12)file(w,barge,tender)
    tick(w)
    const after=chart(w,crown)
    assert.equal(w.owners[0],crown)
    assert.equal(w.owners.includes(barge),false)
    rows[w.tide]={held:w.owners[58]===crown,supply:after.me.supplied.includes(58),road:w.owners[52]===crown}
  }
  return {w,rows}
}
test('same small crown: wait, retake Cairn Roads, a merchant funds both loads, or pool two tenders',()=>{
  const wait=campaign('wait'),land=campaign('overland'),merchant=campaign('merchant'),pooled=campaign('pooled')
  assert.ok(wait.rows[13].supply && wait.rows[14].held && !wait.rows[14].supply)
  assert.equal(wait.rows[18].held,false);assert.equal(wait.rows[21].held,true)
  assert.ok(land.rows[14].road && land.rows[14].supply && land.rows[15].supply)
  for(const r of [merchant,pooled]){
    assert.equal(r.w.ferryWorks.opens,16)
    assert.ok(!r.rows[14].supply && r.rows[15].supply && !r.rows[15].road)
    for(let t=15;t<=21;t++)assert.ok(r.rows[t].held)
  }
  assert.equal(pooled.rows[13].held,false) // the crown gave up its opening sortie
})
test('one finite repair per crest; oversubscription, private orders, and unattended recovery',()=>{
  const w=createReliefCoast(0),seats=['Wren','Tern','Gull'].map(n=>found(w,n,0,'merchant'))
  while(w.tide<12)tick(w)
  const observer=structuredClone(chart(w,seats[2]))
  for(const s of seats.slice(0,2)){file(w,s,tender);file(w,s,tender)}
  assert.deepEqual(chart(w,seats[2]),observer)
  file(w,seats[2],tender)
  for(const s of seats)w.kingdoms[s].stores=4
  const control=structuredClone(w)
  for(const s of seats)file(control,s,null)
  tick(w);tick(control)
  const accepted=seats.filter(s=>w.kingdoms[s].ferryReceipt.accepted)
  assert.equal(accepted.length,2)
  for(const s of seats){
    assert.equal(w.kingdoms[s].stores,control.kingdoms[s].stores-(accepted.includes(s)?2:0))
    assert.equal(w.kingdoms[s].seals,control.kingdoms[s].seals)
    assert.throws(()=>file(w,s,tender))
  }
  assert.deepEqual(w.relief.stock,control.relief.stock)
  let floods=0,reopened=0
  for(let t=14;t<=93;t++){
    tick(w)
    const events=w.journal.at(-1).events
    floods+=events.filter(e=>e.kind==='ferry-flood').length
    reopened+=events.filter(e=>e.kind==='ferry-open').length
    if(t===51 || t===87){
      assert.equal(freshetView(w).loads,0)
      assert.equal(freshetView(w).opens,t+5)
      assert.throws(()=>file(w,seats[0],tender))
    }
    if([20,56,92].includes(t))assert.equal(ferryClosed(w,t),false)
  }
  assert.equal(floods,3);assert.equal(reopened,3)
})
test('a single late load cannot move the reopening date or carry into the next flood',()=>{
  const w=createReliefCoast(0),s=found(w,'Barge',0,'merchant')
  while(w.tide<17)tick(w)
  file(w,s,tender);tick(w)
  assert.deepEqual(w.ferryWorks,{crest:15,loads:1,opens:20})
  assert.equal(chart(w,null).ferryOpening,undefined)
  assert.throws(()=>file(w,s,tender))
  while(w.tide<48)tick(w)
  assert.deepEqual([freshetView(w).crest,freshetView(w).loads,freshetView(w).opens],[51,0,56])
})
test('a funded crate can wait safely, use the outside course, or sail the rebuilt inside passage',()=>{
  for(const [repaired,course] of [[false,'sheltered'],[false,'outside'],[true,'sheltered']]){
    const w=createReliefCoast(0),s=found(w,'Crown'),m=found(w,'Dispatch',0,'merchant')
    while(w.tide<16){
      if(repaired && [12,13].includes(w.tide))file(w,s,tender)
      tick(w)
    }
    const q=chart(w,m).relief.quotes.find(q=>q.from===36 && q.port===65 && q.course===course)
    assert.ok(q)
    const delayed=!repaired && course==='sheltered'
    assert.equal(q.legs.some(l=>l.washout),delayed)
    file(w,m,{type:'packet',course,call:q.call,from:q.from})
    const events=[],holds=[],warnings=[]
    while(w.tide<23){
      tick(w)
      const k=w.kingdoms[m]
      const trip=chartShipment(chart(w,m))
      if(trip?.warning?.works)warnings.push(trip.warning.site)
      if(k.packetReceipt?.result==='washout' && k.packetReceipt.tide===w.tide){holds.push(w.tide);assert.ok(k.cargo)}
      events.push(...w.journal.at(-1).events.filter(e=>e.kind==='relief' && e.seat===m))
    }
    assert.deepEqual([...new Set(warnings)],delayed?[58]:[])
    assert.deepEqual(holds,delayed?[19]:[])
    assert.equal(w.kingdoms[m].lastDelivery.tide,q.arrival)
    assert.equal(q.arrival,delayed?21:course==='sheltered'?20:19)
    assert.equal(events.length,1);assert.equal(w.kingdoms[m].lastDelivery.credited,3)
  }
})
test('both supplied watches can defeat concurrent article holders after the flood',()=>{
  const r=encounter({paired:true,prepared:true,bothStations:true})
  assert.equal(r.deliveries,2);assert.deepEqual(r.neutral,[0,0]);assert.deepEqual(r.linked,[[],[]])
  assert.deepEqual(r.samples.at(-1).owners,[r.ally,r.east])
  for(const tile of [68,107]){
    assert.deepEqual(r.actions.filter(a=>a[2]===tile).map(a=>a[0]),[22,23])
    for(const tide of [22,23])assert.ok(r.samples.find(x=>x.tide===tide).events.some(e=>e.kind==='held' && e.tile===tile))
    assert.ok(r.unaffordable.some(x=>x.tide===24 && x.tile===tile && x.stores===3 && x.cost===6))
  }
})
test('occupying both issuing quays can choke relief across two further crests; relocation still opens land',()=>{
  const {w,seats,ally,east}=blockade({paired:true,prepared:true,bothStations:true})
  w.coast.revision=4 // Preserve the exact pre-camp occupation baseline.
  let unavailable=0,lastCommission
  while(w.tide<95){
    for(const [s,port] of [[ally,65],[east,108]]){
      const v=chart(w,s),route=v.routes.find(r=>r.to===port),holds=v.me.supplied.includes(port)
      setOrders(w,s,{tide:w.tide,policy:holds?'watch':'shelter',...(holds?{watchAt:port}:{}),
        order:route && route.fee+3<=v.me.stores?{to:port,effort:3}:null})
    }
    if(w.tide===51){
      const s=seats[0],port=chart(w,s).moorings.find(p=>p.open>0)
      shiftMooring(w,s,port.home,w.tide)
      const r=chart(w,s).routes.find(r=>r.holding===null)
      setOrders(w,s,{tide:w.tide,policy:'shelter',order:{to:r.to,effort:1}})
    }
    tick(w)
    const v=chart(w,seats[1])
    if(v.diplomacy.stations.every(p=>!p.open))unavailable++
    if(v.relief.calls.length)lastCommission=w.tide
    if(w.tide===52)assert.ok(chart(w,seats[0]).me.supplied.length>0)
  }
  assert.equal(unavailable,78);assert.equal(lastCommission,22)
  assert.deepEqual([w.owners[65],w.owners[108]],[ally,east])
  assert.equal(ferryClosed(w,92),false)
})
test('persisted revision 2 and 3 relief saves keep their ferry and freight calendar',()=>{
  for(const revision of [2,3]){
    const old=createCoast(0,true);old.coast.revision=revision
    const w=JSON.parse(JSON.stringify(old));const seat=found(w,'Prior realm')
    while(w.tide<21){
      assert.equal(freshetView(w),null);assert.equal(ferryClosed(w,w.tide),false)
      assert.throws(()=>file(w,seat,tender));tick(w)
      assert.ok(!w.journal.at(-1).events.some(e=>e.kind.startsWith('ferry-')))
    }
    assert.equal(w.ferryWorks,undefined);assert.equal(w.coast.revision,revision)
  }
})

test('a private load and an early public reopening are separate, dated outcomes across a cold return',()=>{
  const w=createReliefCoast(0),seats=['Alder','Flax','Elm'].map(n=>found(w,n,0,'merchant'))
  while(w.tide<12)tick(w)
  const marks=seats.map(s=>checkpoint(chart(w,s)))
  for(const s of seats)file(w,s,tender)
  assert.equal(chart(w,null).ferryOpening,undefined)
  tick(w)
  for(const [i,s] of seats.entries()){
    const v=chart(w,s),back=homecoming(v,marks[i],w.journal)
    assert.equal(needsReturnReport(v,marks[i]),v.me.ferryReceipt.accepted)
    assert.equal(back.ferryService,v.me.ferryReceipt.accepted?13:undefined)
    assert.equal(v.ferryOpening,undefined)
    assert.ok(v.kingdoms.every(k=>!k||!('ferryReceipt' in k)))
  }
  while(w.tide<22)tick(w)
  const cold=JSON.parse(JSON.stringify(w))
  assert.deepEqual(chart(cold,null).ferryOpening,{crest:15,tide:16,early:4})
  const volunteer=seats.find(s=>cold.kingdoms[s].ferryReceipt.accepted)
  const v=chart(cold,volunteer)
  assert.equal(homecoming(v,marks[seats.indexOf(volunteer)],cold.journal).ferryService,13)
  assert.equal(homecoming(v,checkpoint(v),cold.journal).ferryService,undefined)
  while(cold.tide<51)tick(cold)
  assert.equal(chart(cold,null).ferryOpening,undefined)
  assert.equal(chart(cold,volunteer).me.ferryReceipt.tide,13)
})

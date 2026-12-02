import test from 'node:test'
import assert from 'node:assert/strict'
import {chartShipment} from './shipment-chart.js'
import {createReliefCoast,found,chart,tick,setOrders} from './engine.mjs'
import {openJungleRoads,openWinterRoads} from './regional-trade.mjs'
import {settleJungle} from './jungle-economy.mjs'
import {rainward,highWater} from './jungle-catalog.js'
import {whiteReach} from './winter-catalog.js'
import {ochre} from './regional-catalog.js'
import {greatSites} from '../public/great-chart.js'
const setup=()=>{const w=createReliefCoast(0),a=found(w,'Reed',undefined,'merchant'),b=found(w,'Spindle',undefined,'merchant');openWinterRoads(w);return {w,a,b}}
const file=(w,s,order)=>setOrders(w,s,{tide:w.tide,policy:w.kingdoms[s].policy,order})
const loom=(site='loom',pattern='quick')=>({type:'braid',region:'rainward',site,pattern})
const ship=course=>({type:'braid-ship',region:'rainward',course})
const at=(w,s)=>chart(w,s).interregions
const until=(w,t)=>{while(w.tide<t)tick(w)}
test('a four-region migration preserves pending, afloat and private three-region history',()=>{
  const {w,a,b}=setup();file(w,a,{type:'winter-run',region:'white',source:'frost',course:'runners'});tick(w)
  file(w,b,{type:'regional-load',region:'ochre',source:'rose',course:'barge'});const old=structuredClone(w)
  assert.ok(openJungleRoads(w));assert.equal(openJungleRoads(w),false)
  const copy=structuredClone(w);delete copy.interregions.jungle;assert.deepEqual(copy,old)
  until(old,10);until(w,10);assert.deepEqual(w.interregions.traders,old.interregions.traders)
  assert.deepEqual(w.interregions.winter,old.interregions.winter);assert.deepEqual(w.interregions.markets,old.interregions.markets)
})
test('commission, wait or launch in high water; a delivered hawser enables one twin lift',()=>{
  const {w,a,b}=setup();openJungleRoads(w);const privateBefore=chart(w,b)
  file(w,a,loom());assert.deepEqual(chart(w,b),privateBefore);tick(w)
  assert.equal(at(w,a).own.braid.ready,6);assert.throws(()=>file(w,b,ship('chute')),/braid/)
  file(w,a,ship('chute'));tick(w);assert.equal(at(w,a).own.cargo.at,'loom')
  const trip=chartShipment(chart(w,a));assert.deepEqual([trip.end,trip.arrival,trip.warning],['winch',7,null]);assert.equal(chartShipment(chart(w,b)),null)
  const cold=JSON.parse(JSON.stringify(w));until(w,12);until(cold,12);assert.deepEqual(w,cold)
  assert.equal(at(w,a).own.credit,2);assert.equal(at(w,a).jungle.rack,1)
  const ordinary=structuredClone(w)
  file(ordinary,b,{type:'timber',crest:15});file(w,b,{type:'timber',crest:15,rig:true});tick(ordinary);tick(w)
  assert.equal(w.ferryWorks.loads,2);assert.equal(w.ferryWorks.opens,16);assert.equal(ordinary.ferryWorks.opens,20)
  assert.equal(at(w,a).jungle.used,1);assert.equal(at(w,a).jungle.rack,0)
  assert.equal(w.kingdoms[b].stores+1,ordinary.kingdoms[b].stores)
  until(w,16);assert.equal(at(w,a).jungle.used,1);assert.equal(at(w,a).own.credit,2)
})
test('paired lay consumes two actual bundles; low water requires the outer channel; privacy survives shipment',()=>{
  const {w,a,b}=setup();openJungleRoads(w);until(w,8);file(w,a,loom('plait','double'));tick(w)
  assert.equal(at(w,a).own.braid.coils,2);assert.equal(at(w,a).own.braid.ready,11)
  assert.throws(()=>file(w,a,ship('meander')),/braid/);tick(w)
  assert.equal(at(w,a).jungle.chute,false);assert.throws(()=>file(w,a,ship('chute')),/water/)
  file(w,a,ship('meander'));tick(w);assert.equal(at(w,a).jungle.space,0);assert.equal(at(w,b).own.cargo,null)
  tick(w);assert.equal(at(w,a).own.cargo.at,'bend');tick(w)
  assert.equal(at(w,a).jungle.rack,2);assert.equal(at(w,a).own.credit,4)
})
test('a contested loom charges one buyer; abandoned coils free the landing and restore capped fibre',()=>{
  const {w,a,b}=setup();openJungleRoads(w);file(w,a,loom());file(w,b,loom());tick(w)
  const winner=[a,b].find(s=>at(w,s).own.braid),loser=winner===a?b:a
  assert.equal(at(w,loser).own.reedReceipt.result,'missed');assert.equal(at(w,a).jungle.fiber.loom,1)
  until(w,13);assert.equal(at(w,winner).own.braid,undefined);assert.equal(at(w,winner).own.credit,0)
  assert.equal(at(w,a).jungle.fiber.loom,3);file(w,loser,loom('loom','double'))
})
test('simultaneous twin tenders cannot spend the same coil twice, and ordinary timber remains independent',()=>{
  const {w,a,b}=setup();openJungleRoads(w);file(w,a,loom());tick(w);file(w,a,ship('chute'));until(w,12)
  for(const s of [a,b])file(w,s,{type:'timber',crest:15,rig:true})
  tick(w);assert.equal(w.ferryWorks.loads,2);assert.equal(at(w,a).jungle.used,1)
  assert.equal([a,b].filter(s=>w.kingdoms[s].ferryReceipt.accepted).length,1)
  const old=setup();until(old.w,12);assert.throws(()=>file(old.w,old.a,{type:'timber',crest:15,rig:true}),/hawser/)
  file(old.w,old.a,{type:'timber',crest:15});file(old.w,old.b,{type:'timber',crest:15})
  tick(old.w);assert.equal(old.w.ferryWorks.opens,16)
})
test('the navigable cut and outer channel stay clear of every legacy landmass and pass the physical float gauge',()=>{
  const cells=r=>r.rows.flatMap(row=>Array.from(row.shape,(_,i)=>[row.col+i,row.row].join()))
  const old=new Set([...greatSites.map(s=>[s.col,s.row].join()),...cells(ochre),...cells(whiteReach)])
  const trees=cells(rainward);assert.equal(new Set(trees).size,trees.length);for(const xy of trees)assert.ok(!old.has(xy))
  const dry=new Set([...old,...trees])
  for(const way of Object.values(rainward.courses))for(const leg of way.via)for(const xy of leg)assert.ok(!dry.has(xy.join()),xy.join())
  const g=rainward.nodes.sill;assert.deepEqual(rainward.courses.chute.via[0][0],[g.col,g.row])
  assert.equal(rainward.courses.meander.via.flat().some(([x,y])=>x===g.col&&y===g.row),false)
  assert.equal(Array.from({length:8},(_,t)=>Number(highWater(t))).reduce((a,b)=>a+b),3)
})

test('a twin tender falls back to the ordinary price after a prior single lift and preserves the hawser',()=>{
  const {w,a,b}=setup();openJungleRoads(w);file(w,a,loom());tick(w);file(w,a,ship('chute'));until(w,12)
  const control=structuredClone(w)
  const applicants=[a,b],first=applicants[13%2],second=applicants[1-13%2]
  for(const trial of [w,control])file(trial,first,{type:'timber',crest:15})
  file(w,second,{type:'timber',crest:15,rig:true});file(control,second,{type:'timber',crest:15})
  tick(w);tick(control)
  assert.deepEqual(w.ferryWorks,control.ferryWorks);assert.equal(w.ferryWorks.loads,2)
  assert.equal(w.kingdoms[second].stores,control.kingdoms[second].stores);assert.equal(at(w,a).jungle.rack,1)
})

test('a dry portage can supply the twin lift one tide ahead of the reed ferries',()=>{
  const {w,a,b}=setup();openJungleRoads(w);until(w,8)
  file(w,a,loom());until(w,12)
  const ferry=structuredClone(w),privateBook=chart(w,b);file(w,a,ship('carry'));assert.deepEqual(chart(w,b),privateBook)
  file(ferry,a,ship('meander'))
  // Isolate the shipping charge from the ordinary home income on this tide.
  const charge=structuredClone(w),stores=charge.kingdoms[a].stores
  settleJungle(charge,[charge.kingdoms[a]],13);assert.equal(charge.kingdoms[a].stores,stores-1)
  tick(w);assert.equal(at(w,a).own.cargo.at,'sill')
  const cold=JSON.parse(JSON.stringify(w));until(cold,14);until(w,14);assert.deepEqual(cold,w)
  until(ferry,14);assert.equal(at(ferry,a).own.cargo.at,'bend')
  assert.equal(at(w,a).own.credit,2);assert.equal(at(ferry,a).own.credit,0)
  const lift={type:'timber',crest:15,rig:true};file(w,b,lift);assert.throws(()=>file(ferry,b,lift),/hawser/)
  tick(w);tick(ferry);file(ferry,b,lift);tick(ferry)
  assert.deepEqual([w.ferryWorks.opens,ferry.ferryWorks.opens],[16,17])
  until(w,18);until(ferry,18)
  for(const table of [w,ferry])assert.deepEqual([at(table,a).own.credit,at(table,a).jungle.rack,at(table,a).jungle.used],[2,0,1])
})
test('the footpath takes a single Crownleaf coil and one store on a dry boarding tide',()=>{
  for(const [site,pattern] of [['loom','quick'],['loom','double'],['plait','quick']]){
    const {w,a}=setup();openJungleRoads(w);until(w,8);file(w,a,loom(site,pattern));until(w,11)
    if(site!=='loom'||pattern==='double'){assert.throws(()=>file(w,a,ship('carry')),/sailing water/);file(w,a,ship('meander'));continue}
    const empty=structuredClone(w);empty.kingdoms[a].stores=0
    assert.throws(()=>file(empty,a,ship('carry')),/sailing water/);file(empty,a,ship('meander'))
    file(w,a,ship('carry'));file(w,a,null);until(w,13)
    assert.equal(highWater(w.tide),false);assert.equal(at(w,a).jungle.chute,true)
    assert.throws(()=>file(w,a,ship('carry')),/sailing water/)
    file(w,a,ship('chute'));until(w,15)
    assert.deepEqual([at(w,a).own.reedReceipt.tide,at(w,a).own.credit],[15,2])
  }
})

test('one open rack place accepts one carrier and charges only the loaded crew',()=>{
  const {w,a,b}=setup();openJungleRoads(w);until(w,6);file(w,a,loom());until(w,8)
  file(w,b,loom());until(w,12);w.interregions.jungle.rack=1
  for(const s of [a,b])file(w,s,ship('carry'))
  const balances=[a,b].map(s=>w.kingdoms[s].stores)
  settleJungle(w,[w.kingdoms[a],w.kingdoms[b]],13)
  const loaded=[a,b].filter(s=>at(w,s).own.cargo);assert.equal(loaded.length,1)
  for(const [i,s] of [a,b].entries()){
    const won=s===loaded[0]
    assert.equal(w.kingdoms[s].stores,balances[i]-(won?1:0))
    assert.equal(!!at(w,s).own.braid,!won)
  }
})

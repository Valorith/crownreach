import test from 'node:test'
import assert from 'node:assert/strict'
import {coilParcel} from './loom-manifest.js'
import {cordOutlets} from './cord-outlets.js'
import {chartShipment} from './shipment-chart.js'
import {createReliefCoast,found,chart,tick,setOrders} from './engine.mjs'
import {openAtlas,openJungleRoads,openWinterRoads} from './regional-trade.mjs'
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

test('one jungle headrope can become either an Alder lift or a salted Marsh catch with the same tide and crew',()=>{
  const {w,a,b}=setup();openAtlas(w)
  file(w,a,loom());tick(w)
  file(w,b,{type:'regional-load',region:'ochre',source:'rose',course:'barge'})
  const alder=structuredClone(w),idle=structuredClone(w)
  const before=chart(w,b);file(w,a,ship('seine'));assert.deepEqual(chart(w,b),before)
  file(alder,a,ship('chute'))
  for(const trial of [w,alder,idle])tick(trial)
  assert.equal(at(w,a).regions[0].till,at(alder,a).regions[0].till-1)
  assert.equal(at(w,a).jungle.space,2);assert.equal(at(w,b).jungle.seine,'booked')
  assert.deepEqual([chartShipment(chart(w,a)).end,chartShipment(chart(w,a)).arrival],['loft',8])
  assert.equal(at(w,b).own.cargo.region,'ochre')
  const cold=JSON.parse(JSON.stringify(w))
  for(const trial of [w,cold,alder,idle])until(trial,8)
  assert.deepEqual(w,cold)
  assert.equal(at(w,a).own.credit,1);assert.equal(at(w,a).own.reedReceipt.amount,1);assert.equal(at(w,a).winter.nets,1);assert.equal(at(w,a).fishery.stamp,null)
  assert.deepEqual([at(alder,a).own.credit,at(alder,a).jungle.rack],[2,1])
  for(const trial of [w,cold,alder,idle])until(trial,10)
  assert.deepEqual(cold,w)
  assert.deepEqual([w.interregions.winter.extraCatch,alder.interregions.winter.extraCatch,idle.interregions.winter.extraCatch],[1,0,0])
  assert.deepEqual([at(w,a).fishery.stamp.kind,at(w,b).fishery.stamp.kind],['nets','salt'])
  assert.equal(at(w,a).jungle.worked,10);assert.equal(at(w,a).own.credit,1)
  assert.equal(at(w,a).jungle.seine,'open');assert.equal(w.interregions.winter.catchFund,2)
  assert.equal(at(alder,a).jungle.rack,1);assert.equal(at(w,a).jungle.rack,0)
  assert.equal(at(alder,a).jungle.worked,null)
})

test('one paid frame rotates access; a losing loom keeps its coil and may take the ferry outlet',()=>{
  const {w,a,b}=setup();openAtlas(w)
  file(w,a,loom());file(w,b,loom('plait'));tick(w)
  for(const seat of [a,b])file(w,seat,ship('seine'))
  const till=at(w,a).regions[0].till;tick(w)
  const lead=[a,b].find(s=>at(w,s).own.cargo),next=lead===a?b:a
  assert.equal(at(w,lead).own.cargo.course,'seine');assert.ok(at(w,next).own.braid)
  assert.equal(at(w,next).own.reedReceipt.result,'missed');assert.equal(at(w,next).regions[0].till,till-1)
  assert.throws(()=>file(w,next,ship('seine')));const ferry=structuredClone(w)
  file(ferry,next,ship('chute'));until(ferry,8);assert.equal(at(ferry,next).jungle.rack,1)
  until(w,10);file(w,next,ship('seine'));until(w,13)
  assert.equal(at(w,next).own.reedReceipt.result,'delivered');assert.equal(at(w,next).own.credit,1)
  assert.equal(at(w,lead).own.credit,1)
  until(w,160)
  assert.ok(w.interregions.fishery.seineWorked>10);assert.equal(at(w,a).jungle.seine,'open')
  assert.equal(w.interregions.fishery.nets.length,w.interregions.winter.nets)
  assert.equal(at(w,lead).own.credit+at(w,next).own.credit,2)
})

test('the loft rejects oversized, unfunded and legacy seine orders without changing a saved filing',()=>{
  const {w,a}=setup();openAtlas(w)
  file(w,a,loom('loom','double'));until(w,6);assert.throws(()=>file(w,a,ship('seine')))
  file(w,a,ship('chute'));const saved=structuredClone(w)
  w.interregions.fishery.version=2
  assert.equal(at(w,a).jungle.seine,undefined);assert.throws(()=>file(w,a,ship('seine')))
  assert.deepEqual(w.kingdoms[a].order,saved.kingdoms[a].order)
  const {w:poor,a:crew}=setup();openAtlas(poor);file(poor,crew,loom());tick(poor)
  const trader=poor.interregions.traders[crew]
  trader.credit=8
  assert.throws(()=>file(poor,crew,ship('seine')))
  trader.credit=7
  file(poor,crew,ship('seine'))
  file(poor,crew,null)
  trader.credit=0
  poor.interregions.markets.ochre.till=1
  assert.equal(at(poor,crew).jungle.seine,'unfunded');assert.throws(()=>file(poor,crew,ship('seine')))
  file(poor,crew,ship('chute'));tick(poor);assert.equal(at(poor,crew).own.cargo.course,'chute')
})

test('an intentional salt delivery advances a real seine catch in lean seasons, while local salt eventually clears the frame',()=>{
  for(const [start,served,unserved] of [[7,13,31],[24,31,31],[58,67,70]]){
    const {w,a,b}=setup();openAtlas(w);until(w,start)
    file(w,a,loom());tick(w);file(w,a,ship('seine'))
    const localOnly=structuredClone(w)
    while(w.tide<unserved){
      const trader=w.interregions.traders[b]
      if(w.tide%3===0&&!trader?.cargo&&trader?.receipt?.result!=='sold')
        file(w,b,{type:'regional-load',region:'ochre',source:'rose',course:'ridge'})
      tick(w);tick(localOnly)
    }
    assert.equal(w.interregions.fishery.seineWorked,served)
    assert.equal(localOnly.interregions.fishery.seineWorked,unserved)
    assert.equal(w.interregions.traders[a].credit,1)
    assert.equal(localOnly.interregions.traders[a].credit,1)
  }
})

test('a consecutive reed seine gives a waiting pitch net the next salted catch',()=>{
  const {w,a,b}=setup();openAtlas(w)
  file(w,a,loom());tick(w);file(w,a,ship('seine'));until(w,10)
  assert.equal(w.interregions.fishery.seineWorked,10)
  file(w,b,loom('plait'));tick(w);file(w,b,ship('seine'));until(w,14)
  const fishery=w.interregions.fishery
  assert.equal(fishery.reedNet,1);assert.equal(fishery.nets[1],b)
  const firstTarred=fishery.nets[0]
  file(w,a,{type:'regional-load',region:'ochre',source:'rose',course:'barge'})
  until(w,19)
  assert.equal(fishery.stamps[firstTarred].kind,'nets')
  assert.equal(fishery.reedNet,0);assert.equal(fishery.seineWorked,10)
  until(w,95);assert.ok(fishery.seineWorked>19)
})
test('the raincord survey quotes real outlets, follows boarding water and keeps an unfiled alternative private',()=>{
  const {w,a,b}=setup();openAtlas(w)
  file(w,a,loom());file(w,b,loom('plait','double'))
  assert.equal(cordOutlets(chart(w,a)),null)
  tick(w)
  const first=cordOutlets(chart(w,a)),paired=cordOutlets(chart(w,b))
  assert.equal(first.source,'loom')
  assert.deepEqual([first.ends.winch.course,first.ends.winch.arrival,first.ends.loft.arrival],['chute',7,8])
  assert.equal(paired.ends.loft.reason,'On loom until T7')
  assert.equal(cordOutlets(chart(w,-1)),null)
  file(w,a,ship('seine'))
  assert.deepEqual(cordOutlets(chart(w,b)),paired)
  tick(w)
  assert.equal(cordOutlets(chart(w,a)),null)
  assert.equal(cordOutlets(chart(w,b)).ends.loft.reason,'Single coil only')
  assert.throws(()=>file(w,b,ship('seine')),/finished braid/)
  until(w,8)
  const dry=cordOutlets(chart(w,b))
  assert.deepEqual([dry.ends.winch.course,dry.ends.winch.pay,dry.ends.winch.arrival],['meander',4,11])
  file(w,b,ship(dry.ends.winch.course));until(w,11)
  assert.equal(at(w,b).own.reedReceipt.tide,dry.ends.winch.arrival)
  assert.equal(at(w,b).own.credit,dry.ends.winch.pay)
})

test('a legacy commission has one outlet and appears only at its own loom or current carrier',()=>{
  const {w,a,b}=setup();openJungleRoads(w);file(w,a,loom());tick(w)
  const view=chart(w,a),old=JSON.stringify(w)
  assert.equal(coilParcel(view,'plait'),null)
  assert.equal(coilParcel(chart(w,b),'loom'),null)
  assert.equal(coilParcel(chart(w,-1),'loom'),null)
  const item=coilParcel(view,'loom')
  assert.deepEqual([item.label,item.icon,item.count,item.stock],['Crownleaf hawser','coil',1,view.interregions.jungle.fiber.loom])
  assert.deepEqual(Object.keys(item.ends),['winch'])
  assert.equal(cordOutlets(view),null)
  assert.equal(JSON.stringify(w),old)
  view.interregions.itemEdition={items:{raincord:{label:'Crown cord',icon:'linen'}}}
  assert.equal(coilParcel(view,'loom').label,'Crown cord');assert.equal(coilParcel(view,'loom').icon,'linen')
  file(w,a,ship('meander'));assert.equal(coilParcel(chart(w,a),'loom').ends,undefined)
  tick(w);assert.equal(coilParcel(chart(w,a),'loom').line,'In your hold');tick(w)
  const restored=JSON.parse(JSON.stringify(w))
  assert.equal(coilParcel(chart(restored,a),'loom'),null)
  const moving=coilParcel(chart(restored,a),'bend')
  assert.equal(moving.count,1);assert.equal(moving.stock,undefined);assert.match(moving.note,/Alder Rope Stage · T8/)
  tick(restored);assert.equal(coilParcel(chart(restored,a),'winch'),null)
  assert.equal(at(restored,a).jungle.rack,1);assert.equal(at(restored,a).own.credit,2)
})

const fit=plan=>({type:'sedge-fit',region:'rainward',plan})
test('one settled Sedge plot trades a flood-window head start for a later collection window',()=>{
  const w=createReliefCoast(0),keeper=found(w,'Sedge Keepers',undefined,'merchant')
  openAtlas(w)
  const cases={}
  for(const plan of ['wheel','loft','idle']){
    const branch=structuredClone(w)
    if(plan!=='idle')file(branch,keeper,fit(plan))
    tick(branch)
    const publicYard=at(branch,keeper).jungle
    assert.equal(publicYard.sedgeFit,plan==='idle'?null:plan)
    assert.equal(publicYard.fiber.plait,plan==='idle'?3:2)
    until(branch,6)
    const late=found(branch,'Willow Packet',undefined,'merchant')
    file(branch,late,loom('plait','double'));tick(branch)
    const j=at(branch,late).own.braid
    assert.deepEqual([j.coils,j.ready,j.expires],plan==='wheel'?[2,8,14]:plan==='loft'?[2,9,19]:[2,9,15])
    const away=structuredClone(branch)
    until(away,15)
    if(plan==='loft'){
      file(away,late,ship('chute'));until(away,17)
      assert.equal(at(away,late).own.credit,4)
    }else{
      assert.throws(()=>file(away,late,ship('chute')),/finished braid/)
      tick(away);assert.equal(at(away,late).own.braid,undefined)
    }
    if(plan==='wheel')file(branch,late,ship('chute'))
    else{
      assert.throws(()=>file(branch,late,ship('chute')),/finished braid/)
      tick(branch);file(branch,late,ship('meander'))
    }
    const cold=JSON.parse(JSON.stringify(branch))
    until(cold,12);until(branch,12);assert.deepEqual(cold,branch)
    assert.equal(at(branch,late).own.credit,4)
    assert.equal(at(branch,late).own.reedReceipt.tide,plan==='wheel'?9:11)
    cases[plan]=publicYard
  }
  assert.equal(cases.wheel.rack,cases.loft.rack)
})
test('Sedge fits are sealed, single purchase, and leave older Rainward worlds and quoted jobs intact',()=>{
  const {w,a,b}=setup();openAtlas(w)
  const old=structuredClone(w);delete old.interregions.jungle.sedgeFit
  openAtlas(old);assert.equal(at(old,a).jungle.sedgeFit,undefined)
  assert.throws(()=>file(old,a,fit('loft')),/open plot/)
  const observer=chart(w,b),control=structuredClone(w)
  file(w,a,fit('wheel'));assert.deepEqual(chart(w,b),observer)
  file(w,b,fit('loft'));tick(w);tick(control)
  const winner=[a,b].find(s=>at(w,s).own.reedReceipt.result==='fitted'),loser=winner===a?b:a
  assert.equal(w.kingdoms[winner].stores,control.kingdoms[winner].stores-2)
  assert.equal(w.kingdoms[loser].stores,control.kingdoms[loser].stores)
  assert.equal(at(w,loser).own.reedReceipt.result,'missed')
  assert.throws(()=>file(w,loser,fit('loft')),/open plot/)
  const parallel=structuredClone(control)
  file(parallel,a,fit('wheel'));file(parallel,b,loom('plait','double'));tick(parallel)
  assert.equal(at(parallel,b).own.braid.ready,8,'A simultaneous build cannot change the filed quote')
  assert.equal(at(parallel,a).jungle.sedgeFit,'wheel')
})

test('Heather finances one surplus Sedge line for the warned ferry, leaving another captain a paid crossing',()=>{
  const w=createReliefCoast(0),builder=found(w,'Slip Keeper',undefined,'merchant')
  openAtlas(w);file(w,builder,fit('wheel'));until(w,13)
  const legacy=structuredClone(w);delete legacy.interregions.jungle.leagueService
  const quiet=structuredClone(w);quiet.ferryWorks={crest:15,loads:2,opens:16}
  const scarce=structuredClone(w);scarce.interregions.jungle.fiber.plait=1
  const stocked=structuredClone(w);stocked.interregions.jungle.rack=1
  for(const other of [legacy,quiet,scarce,stocked]){
    tick(other);assert.equal(at(other,4).own.braid??null,null)
    assert.equal(at(other,4).own.credit,2)
  }
  until(legacy,20);assert.equal(legacy.ferryWorks?.loads??0,0)
  assert.equal(at(legacy,builder).jungle.rack,0);assert.equal(chart(legacy,builder).freshet.opens,20)
  const localBast=w.interregions.jungle.fiber.plait
  tick(w);assert.equal(at(w,4).own.braid.site,'plait');assert.equal(at(w,4).jungle.fiber.plait,localBast-1)
  assert.equal(at(w,builder).jungle.packet,undefined,'the public pennant waits for real cargo')
  const late=found(w,'Last Reed',undefined,'merchant'),other=chart(w,builder)
  file(w,late,loom());assert.deepEqual(chart(w,builder),other)
  tick(w);assert.deepEqual(at(w,late).jungle.packet,{source:'plait',course:'chute',at:'plait',step:0,eta:16})
  assert.equal(at(w,late).jungle.space,1);assert.equal(at(w,late).jungle.rack,0)
  const solo=structuredClone(w);file(w,late,ship('chute'))
  const restored=JSON.parse(JSON.stringify(w));until(restored,16);tick(w);assert.deepEqual(restored,w)
  assert.equal(at(w,4).own.credit,4);assert.equal(at(w,late).jungle.rack,1)
  assert.equal(at(w,late).jungle.packet.delivered,16)
  file(w,builder,{type:'timber',crest:15,rig:true});tick(w)
  assert.deepEqual([at(w,late).own.credit,at(w,late).jungle.rack,w.ferryWorks.opens],[2,1,18])
  assert.equal(at(w,builder).own.reedReceipt.result,'fitted')
  until(solo,16);file(solo,builder,{type:'timber',crest:15,rig:true});until(solo,50)
  assert.equal(at(solo,builder).jungle.packet.course,'meander')
  assert.equal(at(solo,builder).jungle.packet.eta,52)
  tick(solo);assert.equal(at(solo,builder).jungle.packet.at,'bend')
  const cold=JSON.parse(JSON.stringify(solo));tick(cold);tick(solo);assert.deepEqual(cold,solo)
  assert.deepEqual([at(solo,4).own.credit,at(solo,builder).jungle.rack,at(solo,builder).jungle.packet.delivered],[7,1,52])
})

test('either captain can reserve two Alder bays in transit and either can use the landed goods',()=>{
  for(const first of [true,false]){
    const {w,a,b}=setup();openAtlas(w)
    const holder=first?a:b,other=first?b:a
    file(w,holder,loom('loom','double'));until(w,6);file(w,holder,ship('meander'))
    assert.equal(at(w,other).jungle.space,2,'a sealed order occupies no bay')
    tick(w)
    assert.deepEqual([at(w,other).jungle.rack,at(w,other).jungle.space],[0,0])
    assert.equal(at(w,holder).own.cargo.coils,2)
    until(w,8);assert.equal(at(w,holder).own.cargo.at,'bend')
    until(w,9);assert.equal(at(w,holder).own.cargo,null)
    const quiet=structuredClone(w);until(quiet,24)
    assert.equal(at(quiet,other).jungle.rack,2,'unused public stock can block further Alder sales')
    until(w,13);file(w,other,{type:'timber',crest:15,rig:true});tick(w)
    assert.deepEqual([at(w,other).jungle.rack,at(w,other).jungle.space],[1,1])
    assert.equal(at(w,holder).own.credit,4)
  }
})

test('the shell limestone stair serves Sedge only at deep ebb in a new atlas',()=>{
  const w=createReliefCoast(0),a=found(w,'Shell pilot',0,'merchant');openAtlas(w)
  const old=structuredClone(w);delete old.interregions.jungle.shellStair
  const clean=structuredClone(old);openAtlas(old);assert.deepEqual(old,clean)
  for(const [start,table] of [[8,w],[16,structuredClone(w)],[8,old]]){
    until(table,start);file(table,a,loom('plait'));tick(table)
    const active=Boolean(table.interregions.jungle.shellStair)
    if(!active){assert.throws(()=>file(table,a,ship('carry')));file(table,a,ship('meander'));continue}
    const dry=structuredClone(table),empty=structuredClone(table);empty.kingdoms[a].stores=0
    assert.throws(()=>file(empty,a,ship('carry')));file(empty,a,ship('meander'))
    const single=structuredClone(table),detour=structuredClone(table)
    for(const [copy,course] of [[single,'carry'],[detour,'meander']]){
      copy.kingdoms[a].stores=1;file(copy,a,ship(course));tick(copy)
    }
    assert.equal(single.kingdoms[a].stores+1,detour.kingdoms[a].stores)
    file(dry,a,ship('carry'));until(dry,start+3)
    assert.deepEqual([at(dry,a).own.credit,at(dry,a).own.reedReceipt.tide],[2,start+3])
    until(table,start+3);assert.throws(()=>file(table,a,ship('carry')))
    file(table,a,ship('meander'))
  }
})

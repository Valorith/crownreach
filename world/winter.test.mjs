import assert from 'node:assert/strict'
import {chartShipment} from './shipment-chart.js'
import test from 'node:test'
import {createReliefCoast,chart,found,setOrders,tick} from './engine.mjs'
import {openRegionalRoads,openWinterRoads,openAtlas} from './regional-trade.mjs'
import {whiteReach as cfg,hardIce,iceRoadState} from './winter-catalog.js'
import {ochre} from './regional-catalog.js'
import {greatSites} from '../public/great-chart.js'

const foundMerchant=(w,name)=>found(w,name,undefined,'merchant')
const create=()=>{const w=createReliefCoast(0),a=foundMerchant(w,'Larch'),b=foundMerchant(w,'Drift');openRegionalRoads(w);return {w,a,b}}
const file=(w,s,order)=>setOrders(w,s,{tide:w.tide,policy:w.kingdoms[s].policy,order})
const winter=(course,source='frost')=>({type:'winter-run',region:'white',source,course})
const salt={type:'regional-load',region:'ochre',source:'rose',course:'barge'}
const at=(w,s)=>chart(w,s).interregions
const until=(w,t)=>{while(w.tide<t)tick(w)}

test('opening the north preserves the old Ochre order, in-flight cargo, claims, account and clock',()=>{
  const {w,a,b}=create();file(w,a,salt);tick(w);file(w,b,{...salt,source:'fennec'})
  const old=structuredClone(w)
  assert.equal(openWinterRoads(w),true);assert.equal(openWinterRoads(w),false)
  const copy=structuredClone(w);delete copy.interregions.winter;assert.deepEqual(copy,old)
  for(let i=0;i<6;i++){tick(w);tick(old)}
  assert.deepEqual(w.interregions.traders,old.interregions.traders)
  assert.deepEqual(w.interregions.markets,old.interregions.markets)
})
test('the same keg takes either the faster firm crossing or the quicker lee boat in breakup',()=>{
  for(const start of [4,8,13])for(const course of ['runners','cutter']){
    const {w,a,b}=create();openWinterRoads(w);until(w,start)
    const quotes=at(w,a).winter.courses,prior=at(w,b)
    assert.equal(quotes.runners.tide<quotes.cutter.tide,start!==8)
    file(w,a,winter(course,course==='runners'?'frost':'drift'));assert.deepEqual(at(w,b),prior)
    until(w,start+1);assert.throws(()=>file(w,a,salt),/capacity/)
    const trip=chartShipment(chart(w,a))
    assert.equal(chartShipment(chart(w,b)),null)
    assert.deepEqual([trip.end,trip.arrival],['loft',quotes[course].tide])
    assert.equal(trip.warning?.site,quotes[course].held?'gate':undefined)
    const cold=JSON.parse(JSON.stringify(w))
    until(w,quotes[course].tide);until(cold,quotes[course].tide)
    assert.deepEqual(cold,w);assert.equal(at(w,a).own.credit,cfg.courses[course].fee)
    assert.equal(at(w,a).own.winterReceipt.tide,quotes[course].tide)
    assert.equal(at(w,a).winter.pitch,1);tick(w);assert.equal(at(w,a).own.credit,cfg.courses[course].fee)
  }
})
test('the last firm crossing depends on when a loaded sled reaches the gate',()=>{
  for(const [start,runners,cutter,held] of [[6,9,10,0],[7,15,11,5],[8,15,12,4],[9,15,13,3],[12,15,16,0]]){
    const {w,a}=create();openWinterRoads(w);until(w,start)
    const m=at(w,a).winter
    assert.equal(iceRoadState(m),start>=9?'broken':start===6?'firm':'last-ice')
    assert.deepEqual([m.courses.runners.tide,m.courses.cutter.tide,m.courses.runners.held],[runners,cutter,held])
    for(const [course,due] of Object.entries({runners,cutter})){
      const sailing=structuredClone(w);file(sailing,a,winter(course))
      let waits=0
      while(sailing.tide<due){
        tick(sailing)
        const own=at(sailing,a).own
        if(own.winterReceipt.result==='held'){waits++;assert.equal(own.cargo.at,'frost')}
        if(sailing.tide<due)assert.equal(own.credit,0)
      }
      const delivered=at(sailing,a).own
      assert.equal(waits,course==='runners'?held:0)
      assert.deepEqual([delivered.winterReceipt.result,delivered.winterReceipt.tide,delivered.credit],['delivered',due,cfg.courses[course].fee])
    }
  }
})
test('pitch is worked into two nets and an extra smoked catch consumes real Galehaven salt',()=>{
  const {w,a,b}=create();openWinterRoads(w)
  file(w,a,winter('runners'));file(w,b,salt);const control=structuredClone(w);file(control,a,null)
  until(w,8);until(control,8)
  assert.equal(at(w,a).winter.nets,2);assert.equal(at(w,a).winter.made,2)
  until(w,10);until(control,10)
  assert.equal(at(w,a).winter.extraCatch,1);assert.equal(at(w,a).winter.nets,1)
  assert.equal(w.interregions.markets.ochre.cured,control.interregions.markets.ochre.cured+1)
  assert.equal(w.interregions.markets.ochre.stock+1,control.interregions.markets.ochre.stock)
})
test('the works reserves only two berths, freezes terms and leaves the losing charter uncharged',()=>{
  const {w,a,b}=create(),c=foundMerchant(w,'Third');openWinterRoads(w)
  for(const [s,source] of [[a,'frost'],[b,'drift'],[c,'frost']])file(w,s,winter('cutter',source))
  const control=structuredClone(w);file(control,c,null);tick(w);tick(control)
  const loaded=[a,b,c].filter(s=>at(w,s).own?.cargo);assert.equal(loaded.length,2)
  assert.equal(at(w,a).winter.berths,0);assert.equal(w.interregions.winter.purse,4)
  const missed=[a,b,c].find(s=>!loaded.includes(s));assert.equal(at(w,missed).own.winterReceipt.result,'missed')
  assert.equal(w.kingdoms[missed].stores,control.kingdoms[missed].stores)
  assert.throws(()=>file(w,missed,winter('runners')),/berth/)
  until(w,24);assert.equal(loaded.reduce((n,s)=>n+at(w,s).own.credit,0),2)
})
test('the north occupies a distinct footprint and its sheltered water course never crosses land between harbours',()=>{
  const keys=rows=>rows.flatMap(r=>Array.from(r.shape,(_,i)=>[r.col+i,r.row].join()))
  const old=new Set([...greatSites.map(t=>[t.col,t.row].join()),...keys(ochre.rows)])
  const n=keys(cfg.rows);assert.equal(n.length,26);assert.equal(new Set(n).size,n.length);for(const xy of n)assert.ok(!old.has(xy))
  for(const path of [...cfg.courses.cutter.via.slice(1),cfg.courses.pans.via[2]])for(const cell of path)assert.ok(!old.has(cell.join())&&!n.includes(cell.join()))
  for(const cell of cfg.courses.pans.via[3])assert.ok(keys(ochre.rows).includes(cell.join()),'The inland keg travels on desert ground')
  for(let t=0;t<9;t++)assert.equal(hardIce(t),t>=5)
})

test('an unfunded late charter can crew the cutter while the private ice sled needs a provision',()=>{
  const {w,a}=create();openWinterRoads(w);w.kingdoms[a].stores=0
  assert.throws(()=>file(w,a,winter('runners')),/provisions/)
  file(w,a,winter('cutter','drift'));until(w,8)
  assert.equal(at(w,a).own.winterReceipt.amount,1);assert.equal(at(w,a).winter.pitch,1)
})


test('worked fish fund the next open pitch berths equally and only once',()=>{
  const {w,a,b}=create();openWinterRoads(w)
  const legacy=structuredClone(w);delete legacy.interregions.winter.catchFund
  for(const x of [w,legacy]){file(x,a,winter('runners'));file(x,b,salt);until(x,10)}
  const m=w.interregions.winter,old=legacy.interregions.winter
  assert.equal(m.extraCatch,1);assert.equal(old.extraCatch,1)
  assert.equal(m.catchFund,2);assert.equal(at(w,a).winter.catchShare,1)
  assert.equal(at(legacy,a).winter.catchShare,0);assert.equal(old.catchFund,undefined)
  const late=foundMerchant(w,'New crew')
  assert.equal(at(w,late).winter.catchShare,at(w,a).winter.catchShare)
  const outsider=chart(w,b).interregions
  file(w,a,winter('cutter','frost'));file(w,late,winter('cutter','drift'))
  assert.deepEqual(chart(w,b).interregions,outsider)
  tick(w)
  assert.equal(m.catchFund,0)
  for(const seat of [a,late])assert.equal(at(w,seat).own.cargo.catchShare,1)
  const cold=JSON.parse(JSON.stringify(w));until(w,14);until(cold,14)
  assert.deepEqual(cold,w)
  assert.equal(at(w,a).own.winterReceipt.amount,2);assert.equal(at(w,late).own.credit,2)
  until(w,18);assert.equal(at(w,late).own.credit,2)
  assert.equal(at(w,a).own.credit,4)
  file(legacy,a,winter('cutter'));until(legacy,14)
  assert.equal(at(legacy,a).own.winterReceipt.amount,1)
})

test('idle holdings, bare nets and spare purse cannot generate a catch share',()=>{
  const {w,a}=create();openWinterRoads(w)
  until(w,55)
  assert.equal(w.interregions.winter.extraCatch,0)
  assert.equal(w.interregions.winter.catchFund,0);assert.equal(at(w,a).winter.catchShare,0)
  file(w,a,winter('runners'));until(w,110)
  // Even without a salt importer, slow shore salt can work the two actual nets.
  assert.equal(w.interregions.winter.extraCatch,2);assert.equal(w.interregions.winter.catchFund,4)
  until(w,160);assert.equal(w.interregions.winter.catchFund,4);assert.equal(w.interregions.winter.extraCatch,2)
})


test('the coastal landlord cannot take the last yard keg ahead of the next carrier in rotation',()=>{
  const {w,a,b}=create();openWinterRoads(w)
  file(w,a,winter('runners'));file(w,b,salt);until(w,10)
  const late=foundMerchant(w,'Last skiff')
  w.owners[cfg.nodes.loft.tile]=a // Stress an incumbent who already controls the destination.
  assert.equal(w.interregions.winter.last,a)
  assert.equal(at(w,late).winter.stock.frost,1)
  for(const seat of [a,late])file(w,seat,winter('cutter','frost'))
  tick(w)
  assert.equal(at(w,a).own.winterReceipt.result,'missed')
  assert.equal(at(w,late).own.cargo.source,'frost')
  assert.equal(w.interregions.winter.catchFund,1)
  file(w,a,winter('cutter','drift'));tick(w)
  assert.equal(at(w,a).own.cargo.source,'drift')
  assert.equal(w.interregions.winter.catchFund,0)
  until(w,15)
  assert.equal(at(w,a).own.winterReceipt.amount,2)
  assert.equal(at(w,late).own.winterReceipt.amount,2)
})

test('the same keg can dress nets or seal one Fennec lift; only worked brine produces public salt',()=>{
  const {w,a,b}=create();openWinterRoads(w)
  const baseline=structuredClone(w)
  const hidden=at(w,b);file(w,a,winter('pans'));assert.deepEqual(at(w,b),hidden)
  file(baseline,a,winter('cutter'))
  tick(w);tick(baseline)
  assert.equal(at(w,a).own.cargo.course,'pans')
  assert.equal(at(w,a).winter.berths,2,'The desert berth never reserves a Marsh net berth')
  assert.equal(at(w,a).regions[0].till,at(baseline,a).regions[0].till-2)
  assert.throws(()=>file(w,b,winter('pans','drift')))
  const settled=w.tide+4
  until(w,settled);until(baseline,settled)
  assert.equal(at(w,a).own.winterReceipt.at,'fennec');assert.equal(at(w,a).own.credit,2)
  assert.equal(at(baseline,a).own.winterReceipt.at,'loft');assert.equal(at(baseline,a).own.credit,1)
  until(w,settled+8)
  assert.equal(at(w,b).winter.panLift.lots,0,'A full public rack keeps its charge')
  const m=w.interregions.markets.ochre,late=foundMerchant(w,'Late salt carter')
  // The regular Fennec harvest is at T mod 5 = 2. Tide 24 is dusty, 25 clear.
  until(w,23);file(w,late,{...salt,source:'fennec'})
  tick(w);assert.equal(m.supply.fennec,1);assert.ok(at(w,a).winter.panLift.primed)
  const cold=JSON.parse(JSON.stringify(w));tick(w);tick(cold);assert.deepEqual(w,cold)
  assert.equal(m.supply.fennec,2);assert.equal(at(w,a).winter.panLift.worked,25)
  until(w,28);assert.equal(at(w,a).winter.panLift.lots,1);assert.equal(at(w,a).own.credit,2)
})
test('one financed pan consignment wins; unserved buyers and earlier world editions keep the ordinary trade',()=>{
  const {w,a,b}=create();openWinterRoads(w)
  const prior=structuredClone(w);delete prior.interregions.winter.panLift
  file(prior,b,winter('cutter'));assert.equal(openWinterRoads(prior),false)
  assert.equal(at(prior,a).winter.courses.pans,undefined);assert.throws(()=>file(prior,a,winter('pans')))
  until(prior,10);assert.equal(at(prior,b).own.winterReceipt.at,'loft')
  const rebound=structuredClone(w);rebound.itemEdition={items:{custom:{trade:{pattern:'ochre-cure',supplier:'fennec'}}}}
  assert.throws(()=>file(rebound,a,winter('pans')));assert.equal(at(rebound,b).winter.panLift,undefined)
  w.interregions.markets.ochre.till=3
  assert.throws(()=>file(w,a,winter('pans')));file(w,a,winter('cutter'))
  w.interregions.markets.ochre.till=4
  file(w,a,winter('pans'));file(w,b,winter('pans','drift'))
  const copy=structuredClone(w);tick(w);tick(copy);assert.deepEqual(w,copy)
  const loads=[a,b].filter(seat=>at(w,seat).own.cargo?.course==='pans')
  assert.equal(loads.length,1);assert.equal(at(w,a).regions[0].till,2)
  assert.equal(Object.values(at(w,a).winter.stock).reduce((n,x)=>n+x,0),1)
  until(w,w.tide+4);assert.equal(at(w,a).winter.panLift.landings,1)
  assert.equal([a,b].reduce((n,s)=>n+at(w,s).own.credit,0),2)
})

test('one additional salt lot changes a later two-captain loading race at the same tide',()=>{
  for(const course of ['cutter','pans']){
    const {w,a,b}=create();openWinterRoads(w);file(w,a,winter(course))
    until(w,8);file(w,b,{...salt,source:'fennec'});until(w,10)
    const entrants=['West cart','East cart'].map(name=>foundMerchant(w,name))
    for(const seat of entrants)file(w,seat,{...salt,source:'fennec',course:'ridge'})
    tick(w)
    const carrying=entrants.filter(seat=>at(w,seat).own.cargo?.source==='fennec')
    assert.equal(carrying.length,course==='pans'?2:1)
    assert.equal(w.interregions.markets.ochre.supply.fennec,0)
    until(w,14)
    if(course==='pans')assert.ok(carrying.some(seat=>at(w,seat).own.receipt?.result==='waiting'),'Extra supply can reach a buyer with a depleted till')
    until(w,24)
    for(const seat of carrying)assert.equal(at(w,seat).own.receipt?.result,'sold')
  }
})

const transfer={type:'winter-transfer',region:'white'}
test('an icebound captain can trade one reserved credit for an earlier arrival of the same pitch',()=>{
  const {w,a,b}=create();openWinterRoads(w);until(w,7)
  w.interregions.winter.catchFund=4
  file(w,a,winter('runners'));tick(w)
  const held=structuredClone(w),reserved=at(w,a).own.cargo,terms=reserved.catchShare??0
  assert.equal(terms,2)
  const rival=chart(w,b),old=structuredClone(w);delete old.interregions.winter.leeTransfer
  assert.throws(()=>file(old,a,transfer),/loaded sled/)
  assert.throws(()=>file(w,b,transfer),/loaded sled/)
  assert.throws(()=>file(w,a,{...transfer,fee:4}),/loaded sled/)
  file(w,a,transfer);assert.deepEqual(chart(w,b),rival)
  file(w,a,null);assert.deepEqual(w,held)
  file(w,a,transfer);const replay=JSON.parse(JSON.stringify(w))
  for(const state of [w,replay,held,old])tick(state)
  const lee=at(w,a),stay=at(held,a)
  assert.deepEqual([lee.own.cargo.at,stay.own.cargo.at],['steps','frost'])
  assert.deepEqual(lee.winter.stock,stay.winter.stock);assert.equal(lee.winter.berths,stay.winter.berths)
  assert.equal(lee.winter.purse,stay.winter.purse+1)
  assert.equal(lee.own.cargo.catchShare,terms);assert.equal(w.kingdoms[a].stores,held.kingdoms[a].stores)
  assert.throws(()=>file(w,a,transfer),/loaded sled/)
  until(w,11);until(held,11);assert.equal(at(w,a).own.credit,1+terms);assert.equal(at(held,a).own.credit,0)
  until(w,12);until(held,12)
  assert.equal(at(w,a).winter.made-at(held,a).winter.made,2)
  assert.throws(()=>file(held,a,transfer),/loaded sled/,'The cutter now ties the sled, so no lower-paying transfer is offered')
  until(w,16);until(replay,16);until(held,16);until(old,16)
  assert.deepEqual(w,replay)
  assert.deepEqual(at(old,a).own,at(held,a).own)
  assert.deepEqual([at(w,a).own.winterReceipt.tide,at(held,a).own.winterReceipt.tide],[11,15])
  assert.equal(at(held,a).own.credit,2+terms)
})
test('firm ice keeps the fast sled and a new captain with zero stores can crew the cutter directly',()=>{
  const {w,a,b}=create();openWinterRoads(w)
  w.kingdoms[b].stores=0
  assert.throws(()=>file(w,b,winter('runners')),/provisions/)
  file(w,b,winter('cutter','drift'));file(w,a,winter('runners'));tick(w)
  assert.throws(()=>file(w,a,transfer),/loaded sled/)
  until(w,7);assert.equal(at(w,a).own.credit,2);assert.equal(at(w,b).own.credit,0)
  until(w,8);assert.equal(at(w,b).own.credit,1)
})

test('a paid inland lining can supply one public pack shed while the coastal packet makes nets',()=>{
  const initial=createReliefCoast(0);openAtlas(initial)
  const carrier=foundMerchant(initial,'Northern Carrier')
  for(const course of ['pans','cutter']){
    const w=structuredClone(initial)
    file(w,carrier,winter(course));until(w,8)
    const builder=foundMerchant(w,'Late Carter')
    file(w,builder,{type:'well-build',region:'ochre',plan:'shed'});until(w,9)
    const m=w.interregions.markets.ochre,lift=w.interregions.winter.panLift
    assert.equal(m.wellWorks.held,false)
    assert.equal(at(w,carrier).own.winterReceipt.amount,course==='pans'?2:1)
    const old=structuredClone(w);delete old.interregions.winter.panLift.wellCart
    openAtlas(old);assert.equal(old.interregions.winter.panLift.wellCart,undefined)
    tick(w);tick(old)
    assert.equal(m.supply.fennec,2)
    assert.equal(lift.cartDue,course==='pans'?11:undefined)
    assert.equal(old.interregions.winter.panLift.cartDue,undefined)
    assert.equal(old.interregions.winter.panLift.primed,course==='pans')
    // Two matched states start with a vacant Rose rack after the ordinary T10 harvest.
    m.supply.rose=old.interregions.markets.ochre.supply.rose=0
    const restore=JSON.parse(JSON.stringify(w))
    until(w,12);until(restore,12);until(old,12)
    assert.deepEqual(w,restore)
    assert.equal(lift.lots,course==='pans'?1:0)
    assert.equal(lift.cartDue,undefined)
    assert.equal(m.supply.rose,course==='pans'?1:0)
    assert.equal(old.interregions.markets.ochre.supply.rose,0)
    if(course==='pans'){
      assert.equal(lift.received,11);assert.equal(m.wellWorks.released,12)
      file(w,builder,winter('pans'));until(w,17)
      assert.equal(at(w,builder).own.winterReceipt.amount,2)
    }
  }
})

test('Fennec uses its rack first, reserves a single cart slot across harvest, and waits for clear weather and space',()=>{
  const w=createReliefCoast(0);openAtlas(w)
  const carrier=foundMerchant(w,'North')
  file(w,carrier,winter('pans'));until(w,9)
  for(const [tide,stock,held,expected] of [[10,1,true,'fennec'],[10,2,true,null],[10,2,null,null],[11,2,false,'well'],[12,2,false,null],[14,2,false,null]]){
    const trial=structuredClone(w),m=trial.interregions.markets.ochre,lift=trial.interregions.winter.panLift
    trial.tide=tide-1;m.supply.fennec=stock;m.supply.rose=2
    m.wellWorks=held===null?null:{plan:'shed',held,built:8}
    tick(trial);assert.equal(lift.outlet,expected??undefined);assert.equal(lift.lots,expected?1:0)
    assert.equal(lift.primed,!expected)
    if(expected==='well'){
      assert.equal(lift.cartDue,12);assert.equal(m.wellWorks.held,false)
      tick(trial);assert.equal(lift.received,12);assert.equal(lift.cartDue,undefined)
      until(trial,16);assert.equal(lift.lots,1);assert.equal(m.wellWorks.held,true)
      assert.equal(at(trial,carrier).own.credit,2)
    }
  }
})

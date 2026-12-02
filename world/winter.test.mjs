import assert from 'node:assert/strict'
import {chartShipment} from './shipment-chart.js'
import test from 'node:test'
import {createReliefCoast,chart,found,setOrders,tick} from './engine.mjs'
import {openRegionalRoads,openWinterRoads} from './regional-trade.mjs'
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
  for(const path of cfg.courses.cutter.via.slice(1))for(const cell of path)assert.ok(!old.has(cell.join())&&!n.includes(cell.join()))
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

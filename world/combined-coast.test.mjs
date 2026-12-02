import assert from 'node:assert/strict'
import test from 'node:test'
import {chart,tick} from './engine.mjs'
import {fisheryBook} from './fishery.mjs'
import {liquidLimit} from './relief.mjs'
import {pilotTables,reserveTables,runCoast} from './combined-coast.mjs'

test('a paid League crew spends a tide drawing its balance before it can compete for the next passage',()=>{
  let w
  const revised=runCoast(pilotTables[1],{replay:true,onFirstDraw:checkpoint=>{w=checkpoint}})
  const prior=runCoast(pilotTables[1],{legacy:true})
  assert.equal(prior.maxCeiling,26);assert.equal(revised.maxCeiling,1)
  assert.ok(revised.leagueDepartures>prior.leagueDepartures)
  const budget=w.interregions.traders[4].credit,old=structuredClone(w)
  old.interregions.fishery.version=3
  const forecast=chart(w,4),fallback={tide:w.tide,policy:'shelter',order:null}
  const choose=world=>fisheryBook(world,world.kingdoms[4],fallback,chart(world,4).routes)
  assert.equal(choose(old),fallback)
  assert.deepEqual(choose(w).order,{type:'trade-draw',region:'ochre'})
  for(const withLimit of [
    x=>{x.kingdoms[4].stores=liquidLimit(x,4)},
    x=>{x.kingdoms[4].stores=liquidLimit(x,4)-1;x.interregions.traders[4].credit=8},
    x=>{x.interregions.winter.stock={frost:0,drift:0}},
    x=>{x.interregions.winter.purse=0}
  ]){
    const constrained=structuredClone(w);withLimit(constrained)
    assert.equal(choose(constrained),fallback)
  }
  tick(w);tick(old)
  const transferred=w.interregions.traders[4].receipt
  assert.deepEqual(transferred,{result:'drawn',tide:68,amount:5})
  assert.equal(w.interregions.traders[4].credit,budget-transferred.amount)
  assert.equal(chart(w,-1).interregions.fishery.companyRun,undefined)
  assert.equal(w.interregions.winter.purse,forecast.interregions.winter.purse)
  tick(w);tick(old)
  assert.equal(chart(w,-1).interregions.fishery.companyRun.source,'drift')
  assert.equal(chart(old,-1).interregions.fishery.companyRun,undefined)
  assert.equal(w.interregions.winter.stock.drift,old.interregions.winter.stock.drift-1)
  assert.equal(w.interregions.winter.purse,old.interregions.winter.purse-1)
})

test('reserved coasts keep both late entrances viable across four storm cycles',()=>{
  for(const config of reserveTables){
    const revised=runCoast(config,{replay:true}),prior=runCoast(config,{legacy:true})
    assert.equal(revised.storms,4);assert.ok(revised.freightHolds&&revised.raids)
    assert.ok(revised.profiles[2].firstLand<=4&&revised.profiles[2].firstPay<=4)
    assert.ok(revised.profiles[0].land>=6&&revised.profiles[1].relief>0)
    if(prior.ceilingWithRoom){
      assert.ok(revised.maxCeiling<prior.maxCeiling)
      assert.ok(revised.reedCatches>0&&revised.leagueDepartures>prior.leagueDepartures)
    }else assert.deepEqual(revised,prior)
  }
})

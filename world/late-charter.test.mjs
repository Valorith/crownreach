import assert from 'node:assert/strict'
import test from 'node:test'
import {createReliefCoast,chart,found,setOrders,tick} from './engine.mjs'
import {openAtlas} from './regional-trade.mjs'
import {openings,plan} from './freight-study-policy.mjs'
import {cutOffFareNote,landingTerms} from './foothold.js'
import {bankSupply,supplyCaption} from './supply-line.js'
import {greatGraph,greatSites} from '../public/great-chart.js'

const marsh=28, heather=41
const freight=(view,career)=>plan(view,career,openings(view))
const file=(world,seat,order)=>setOrders(world,seat,{tide:world.tide,policy:'harvest',order})

function establish(){
  const world=createReliefCoast(0)
  openAtlas(world)
  const incumbent=found(world,'Salt factor',4,'merchant')
  while(world.tide<20){
    file(world,incumbent,freight(chart(world,incumbent),'salt'))
    tick(world)
  }
  const late=found(world,'Late charter',4,'merchant')
  return {world,incumbent,late}
}

function land(view,saveForReturn){
  const {me}=view
  const held=view.owners.filter(owner=>owner===me.seat).length
  if(saveForReturn&&held>me.supplied.length&&me.supplied.length){
    // Back at the alternate quay. Bank the fare for the lost junction.
    const route=view.routes.find(r=>r.to===marsh)
    return route&&me.stores>=route.fee+3?{to:marsh,effort:3}:null
  }
  if(me.supplied.length>=3)return null
  // Prefer a cheap neutral parcel. Break ties by tile ID for repeatability.
  const route=view.routes.filter(r=>r.holding==null&&landingTerms(r,me.stores).viable)
    .sort((a,b)=>a.fee-b.fee||a.to-b.to)[0]
  return route?{to:route.to,effort:landingTerms(route,me.stores).crew}:null
}

function rehearse(start,choose,observe){
  const {incumbent,late}=start
  const world=structuredClone(start.world),rows={}
  for(let tide=20;tide<32;tide++){
    const visitor=chart(world,late),factor=chart(world,incumbent)
    const rival=tide===23?{to:marsh,effort:3}:freight(factor,'salt')
    const order=choose(visitor)
    file(world,incumbent,rival)
    file(world,late,order)
    assert.equal(chart(world,incumbent).kingdoms[late].order,undefined)
    tick(world)
    const after=chart(world,late)
    observe?.(after,chart(world,incumbent))
    rows[after.tide]=structuredClone({me:after.me,held:after.owners.filter(owner=>owner===late).length,
      freight:after.interregions.own,arrears:after.journal.at(-1).events.filter(e=>e.kind==='lapsed'&&e.seat===late),
      note:cutOffFareNote(after),order,rival})
  }
  return rows
}

test('a T20 merchant can trade around the salt factor or pay to restore the Marsh approach',()=>{
  const start=establish()
  assert.equal(start.world.kingdoms.filter(k=>k?.npc).length,2)
  const trader=rehearse(start,v=>freight(v,'pitch'))
  const holder=rehearse(start,v=>land(v,true),(view,rival)=>{
    if(![24,27,28].includes(view.tide))return
    for(const parcel of [5,15]){
      const trace=bankSupply(view,parcel,greatGraph)
      assert.equal(bankSupply(rival,parcel,greatGraph),null)
      if(view.tide===28){
        assert.ok(view.me.supplied.includes(parcel))
        assert.equal(trace,null)
      }else{
        assert.equal(trace.root,marsh)
        if(view.tide===24){
          assert.equal(trace.crossings[0].cost,null)
          assert.doesNotMatch(supplyCaption(trace,parcel,greatSites),/would relink/)
        }else{
          assert.equal(trace.crossings.length,1)
          assert.equal(trace.crossings[0].cost,6)
          assert.match(supplyCaption(trace,parcel,greatSites),/Taking K3 would relink these 2 holdings/)
        }
      }
    }
  })
  for(let tide=21;tide<=32;tide++)assert.deepEqual(holder[tide].rival,trader[tide].rival)

  assert.equal(trader[22].freight.winterReceipt.result,'held')
  for(const [tide,at,amount] of [[24,'loft',4],[29,'fennec',2]]){
    const receipt=trader[tide].freight.winterReceipt
    assert.deepEqual([receipt.result,receipt.tide,receipt.at,receipt.amount],['delivered',tide,at,amount])
  }
  assert.deepEqual([trader[32].held,trader[32].freight.credit,trader[32].freight.cargo.at],[0,4,'slip'])
  assert.equal(trader[32].note,'')
  assert.deepEqual(holder[23].me.supplied,[marsh,15,5])
  assert.deepEqual([holder[24].held,holder[24].me.supplied,holder[24].note],[2,[],' 2 holdings cut off · no upkeep due.'])
  assert.deepEqual(holder[25].me.supplied,[heather])
  assert.equal(holder[27].note,' 2 holdings cut off · fare includes 1 upkeep.')
  assert.equal(holder[27].me.stores,6)
  assert.deepEqual(holder[28].order,{to:marsh,effort:3})
  assert.deepEqual([holder[28].me.stores,holder[28].me.burden,holder[28].me.supplied.length],[0,2,4])
  assert.equal(holder[29].arrears[0].tile,5)
  assert.deepEqual([holder[32].held,holder[32].me.supplied.length,holder[32].me.stores,holder[32].me.burden,holder[32].me.seals],[3,3,3,1,0])

  // Counterfactual after the same loss: buying another cheap parcel consumes the reconnection budget.
  const stretch=rehearse(start,v=>land(v,false))
  assert.deepEqual([stretch[32].held,stretch[32].me.supplied.length,stretch[32].me.stores,stretch[32].me.burden],[4,2,1,2])
})

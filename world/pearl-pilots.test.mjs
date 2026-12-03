import test from 'node:test'
import assert from 'node:assert/strict'
import {chart,createReliefCoast,found,setOrders,tick} from './engine.mjs'
import {openAtlas} from './regional-trade.mjs'

const company=3,light=65,weald=59
function sail(w,seat,to,effort){
  setOrders(w,seat,{tide:w.tide,policy:'shelter',order:{to,effort}})
}
function playTo(w,end){while(w.tide<end)tick(w)}
function approach(){
  const w=createReliefCoast(0);openAtlas(w)
  const early=found(w,'Sunport Sounder',4,'merchant')
  for(const to of [28,43,68]){sail(w,early,to,1);tick(w)}
  playTo(w,10)
  return {w,early}
}
const owns=(w,id)=>chart(w,company).me.supplied.includes(id)
const raids=w=>w.journal.at(-1).events.filter(e=>e.seat===company&&e.tile===light&&e.kind==='raid').length

test('the Pearl Company has one ordinary, affordable bid to reconnect Ochre Weald',()=>{
  const {w,early}=approach(),quiet=structuredClone(w),legacy=structuredClone(w)
  delete legacy.coast.pearlPilotage
  for(const branch of [w,legacy]){sail(branch,early,light,3);tick(branch);assert.equal(owns(branch,weald),false)}
  sail(quiet,early,56,1);playTo(quiet,14)
  assert.ok(chart(quiet,early).me.supplied.includes(56));assert.equal(quiet.coast.lightSignal,undefined);assert.ok(owns(quiet,weald))
  assert.deepEqual(chart(quiet,company).me.supplied,[60,65,59])
  playTo(legacy,30);assert.equal(legacy.coast.lightSignal,undefined);assert.equal(owns(legacy,weald),false)
  assert.ok(owns(legacy,61))
  playTo(w,13);assert.ok(owns(w,61));assert.equal(w.coast.lightSignal,undefined)
  const view=chart(w,company),r=view.routes.find(r=>r.to===light)
  assert.equal(r.fee+3,5)
  const scarce=structuredClone(w);scarce.kingdoms[company].stores=4
  assert.throws(()=>sail(scarce,company,light,3));tick(scarce);assert.equal(raids(scarce),0)
  const posted=structuredClone(w)
  setOrders(posted,early,{tide:13,policy:'watch',watchAt:light,order:null})
  assert.deepEqual(chart(posted,company),view)
  for(const [coast,success] of [[w,true],[posted,false]]){
    const replay=JSON.parse(JSON.stringify(coast));tick(replay);tick(coast);assert.deepEqual(replay,coast)
    assert.equal(raids(coast),1)
    const holder=success?company:early
    assert.equal(coast.owners[light],holder);assert.equal(owns(coast,weald),success)
    assert.deepEqual(chart(coast,null).coast.lightSignal,{tide:14,holder})
    assert.equal(coast.kingdoms[company].stores,success?11:9)
    assert.equal(chart(coast,null).kingdoms[company].stores,undefined)
    const late=found(coast,'Late Finch',0,'merchant')
    sail(coast,late,35,1);tick(coast);sail(coast,late,24,1);tick(coast)
    setOrders(coast,late,{tide:16,policy:'watch',watchAt:35,order:null})
    // Dropping the defense does not invite serial attacks within the same occupation.
    setOrders(coast,early,{tide:16,policy:'harvest',order:null})
    while(coast.tide<30){tick(coast);assert.equal(raids(coast),0)}
    assert.deepEqual(chart(coast,late).me.supplied,[24,35])
    assert.equal(owns(coast,weald),success)
  }
})

test('a changed title removes the old signal and the next occupying captain faces a fresh bid',()=>{
  const {w,early}=approach()
  sail(w,early,light,3);playTo(w,16)
  assert.deepEqual(w.coast.lightSignal,{tide:14,holder:company})
  sail(w,early,light,3);tick(w)
  assert.equal(w.owners[light],early);assert.equal(chart(w,null).coast.lightSignal,undefined)
  playTo(w,19);assert.equal(owns(w,weald),false)
  tick(w);assert.deepEqual(w.coast.lightSignal,{tide:20,holder:company})
  assert.ok(owns(w,weald))
})

test('a funded Pearl tender buys one title or releases its purse; the starter quay stays accessible',()=>{
  const {w,early}=approach(),old=structuredClone(w)
  delete old.coast.pilotTreaty
  for(const g of [w,old]){sail(g,early,light,3);tick(g)}
  assert.equal(old.coast.pilotOffer,undefined)
  assert.deepEqual(w.coast.pilotOffer,{seller:early,due:12,stores:4})
  assert.equal(old.kingdoms[company].stores-w.kingdoms[company].stores,4)
  const late=found(w,'Finch at the landing',0,'merchant')
  const order={type:'pilot-deed',due:12}
  const file=(g,s,o)=>setOrders(g,s,{tide:g.tide,policy:'harvest',order:o})
  assert.throws(()=>file(old,early,order))
  assert.throws(()=>file(w,late,order))
  assert.throws(()=>file(w,early,{...order,due:13}))
  assert.throws(()=>file(w,early,{...order,stores:8}))
  const full=structuredClone(w);full.kingdoms[early].stores=12
  assert.throws(()=>file(full,early,order))
  const control=chart(w,late)
  const counts=[]
  for(const response of ['sell','watch','harvest']){
    const g=structuredClone(w)
    if(response==='watch')setOrders(g,early,{tide:11,standing:true,policy:'watch',watchAt:light})
    else file(g,early,response==='sell'?order:null)
    assert.deepEqual(chart(g,late),control)
    const restored=JSON.parse(JSON.stringify(g))
    tick(g);tick(restored);assert.deepEqual(restored,g)
    assert.equal(g.coast.pilotOffer,undefined)
    assert.equal(g.owners[light],response==='sell'?company:early)
    counts.push(g.kingdoms[early].stores)
    assert.equal(g.journal.at(-1).events.filter(e=>e.kind==='pilot-sale').length,Number(response==='sell'))
    assert.ok(!g.journal.at(-1).events.some(e=>e.kind==='raid'&&e.seat===company))
    playTo(g,14)
    const holds=response==='watch'
    assert.equal(owns(g,weald),!holds)
    assert.equal(g.owners[light],holds?early:company)
    sail(g,late,35,1);tick(g);sail(g,late,24,1);tick(g)
    setOrders(g,late,{tide:16,standing:true,policy:'watch',watchAt:35})
    if(response==='sell'){
      sail(g,early,light,3);tick(g)
      assert.equal(g.owners[light],early)
      assert.equal(g.coast.pilotOffer,undefined)
      assert.throws(()=>file(g,early,order))
    }
    playTo(g,30)
    assert.deepEqual(chart(g,late).me.supplied,[24,35])
  }
  assert.deepEqual(counts,[6,2,3])
})

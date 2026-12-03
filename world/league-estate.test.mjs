import test from 'node:test'
import assert from 'node:assert/strict'
import {chart,setOrders,tick} from './engine.mjs'
import {forecastBook} from './league-estate-trial.mjs'
import {npcTakeover} from './supply-line.js'

const heather=4,field=36,bank=35
const issues=w=>w.journal.at(-1).events.filter(e=>e.kind==='grain-issued')
const protects=(w,seat,guard)=>setOrders(w,seat,{tide:w.tide,policy:guard?'watch':'harvest',...(guard?{watchAt:bank}:{}),order:null})

test('Heather weighs a public shortage on a threatened loading tide against its normal paid landing',()=>{
  const {w,seat}=forecastBook(),old=forecastBook({legacy:true}).w
  assert.deepEqual({...w,coast:old.coast},old)
  for(const g of [w,old]){
    assert.equal(g.kingdoms[heather].stores,9)
    assert.equal(g.owners[field],heather)
    assert.equal(g.relief.stock[field],1)
    assert.equal(chart(g,heather).houses.quotes.find(q=>q.tile===field).cost,5)
    protects(g,seat,true)
  }
  const replay=JSON.parse(JSON.stringify(w))
  for(const g of [old,w,replay])tick(g)
  assert.deepEqual(w,replay)
  assert.equal(old.kingdoms[heather].stores,2)
  assert.equal(old.relief.stock[field],1)
  assert.equal(old.storehouses,undefined)
  assert.ok(old.journal.at(-1).events.some(e=>e.kind==='raid'&&e.seat===heather&&e.tile===bank))
  assert.equal(w.relief.stock[field],2)
  assert.equal(w.kingdoms[heather].stores,6)
  assert.equal(w.kingdoms[heather].buildNotice.cost,5)
  assert.deepEqual(issues(w),[{kind:'grain-issued',keeper:heather,seat:heather,tile:field,houseTile:field,foreign:false}])
  assert.ok(!w.journal.at(-1).events.some(e=>e.kind==='raid'&&e.seat===heather))
  const other=chart(w,seat)
  assert.equal(other.owners[bank],seat);assert.equal(other.routes.length,5)
  assert.equal(other.houses.sites.find(h=>h.tile===field).stock,undefined)
  assert.ok(!other.journal.at(-1).events.some(e=>e.kind==='grain-issued'))
  for(const g of [w,old,replay]){tick(g);tick(g)}
  assert.deepEqual(w,replay)
  assert.equal(w.kingdoms[seat].reliefStanding,2)
  assert.equal(w.storehouses[field].stock,1)
  assert.equal(old.relief.stock[field],2)
})
test('a full rack, a clear loading tide or an insufficient purse leaves the crew available',()=>{
  const full=forecastBook({load:false}).w
  const clear=forecastBook({bookAt:26,land:false}).w
  const poor=forecastBook().w
  poor.kingdoms[heather].stores=5
  assert.equal(full.relief.stock[field],2)
  assert.equal(clear.tide,27);assert.equal(clear.relief.stock[field],1)
  assert.equal(clear.kingdoms[heather].stores,9)
  for(const g of [full,clear,poor]){tick(g);assert.equal(g.storehouses,undefined)}
  assert.equal(clear.relief.stock[field],2)
  assert.ok(full.journal.at(-1).events.some(e=>e.kind==='raid'&&e.seat===heather&&e.tile===bank))
})
test('a sealed change of watch cannot change the League decision and still changes the late landing outcome',()=>{
  const {w,seat}=forecastBook(),unwatched=structuredClone(w)
  for(const [g,watch] of [[w,true],[unwatched,false]]){
    protects(g,seat,watch)
    assert.equal(chart(g,heather).kingdoms[seat].policy,undefined)
    assert.equal(chart(g,seat).houses.sites.length,0)
    tick(g)
    assert.equal(g.storehouses[field].keeper,heather)
  }
  assert.equal(w.owners[bank],seat)
  assert.equal(unwatched.owners[bank],3)
  assert.deepEqual(issues(w),issues(unwatched))
})

test('a recent public transfer survives a return but a repelled landing produces no takeover report',()=>{
  const {w,seat}=forecastBook(),guarded=structuredClone(w)
  protects(guarded,seat,true)
  tick(guarded)
  assert.equal(npcTakeover(chart(guarded,seat),bank),'')
  const read=viewer=>npcTakeover(chart(w,viewer),bank)
  assert.equal(read(seat),'')
  while(w.tide<26){
    tick(w)
    for(const viewer of [0,seat]){
      assert.equal(read(viewer),w.tide<26?'Took control from Rook Wharf · T22':'')
    }
  }
  assert.equal(w.owners[bank],3)
})

test('an unseen legal counterlanding can capture the worksite before the charter settles',()=>{
  const {w,seat}=forecastBook()
  const challenger=chart(w,seat)
  const target=challenger.routes.find(r=>r.to===field)
  assert.equal(target.fee+3,5)
  setOrders(w,seat,{tide:w.tide,policy:'shelter',order:{to:field,effort:3}})
  assert.equal(chart(w,heather).kingdoms[seat].order,undefined)
  tick(w)
  assert.equal(w.owners[field],seat);assert.equal(w.owners[bank],3)
  assert.deepEqual(w.kingdoms[heather].buildNotice,{tide:22,tile:field,built:false})
  assert.equal(w.storehouses,undefined)
  assert.equal(w.kingdoms[heather].stores,9)
  assert.deepEqual(issues(w),[])
})

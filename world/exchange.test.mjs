import test from 'node:test'
import assert from 'node:assert/strict'
import {chart,found,setOrders,tick} from './engine.mjs'
import {movePackets} from './relief.mjs'
import {occupation} from './camp-trial.mjs'
import {exchangeHarbour,registerRun} from './exchange-trial.mjs'

const file=(w,s,order,policy='shelter')=>setOrders(w,s,{tide:w.tide,policy,order})
const book=(q,sealed=false)=>({type:'packet',call:q.call,course:q.course,from:q.from,...(sealed?{warrant:true}:{})})
const quote=(w,s,port,course='outside')=>chart(w,s).relief.quotes.find(q=>q.port===port && q.course===course)
const until=(w,tide)=>{while(w.tide<tide)tick(w)}
function earned(){
  const {w,carriers:[s]}=occupation({until:25,revision:6,play:false})
  const first=quote(w,s,81)
  assert.throws(()=>file(w,s,book(first,true)))
  file(w,s,book(first));until(w,30)
  assert.deepEqual(w.kingdoms[s].exchange,{completed:1,stamp:null})
  const second=quote(w,s,61,'sheltered')
  assert.throws(()=>file(w,s,book(second,true)))
  file(w,s,book(second));until(w,39)
  assert.deepEqual(w.kingdoms[s].exchange,{completed:2,stamp:3})
  return {w,s}
}

test('a real two-delivery licence, private filing, single charge and no stamp from a sealed delivery',()=>{
  const {w,s}=earned(),other=found(w,'First sailing',0,'merchant'),q=quote(w,s,81)
  assert.ok(q.warrantAvailable);assert.ok(!quote(w,other,81).warrantAvailable)
  assert.throws(()=>file(w,other,book(q,true)))
  assert.throws(()=>file(w,s,{...book(q),warrant:'yes'}))
  const poor=structuredClone(w);poor.kingdoms[s].stores=1
  assert.throws(()=>file(poor,s,book(q,true)))
  const observer=chart(w,other)
  for(let i=0;i<2;i++)file(w,s,book(q,true))
  assert.deepEqual(chart(w,other),observer)
  file(w,other,book(q))
  const dock=structuredClone(w),before=dock.kingdoms[s].stores,stock=dock.relief.stock[36]
  movePackets(dock,dock.kingdoms.filter(Boolean),40,[])
  assert.equal(dock.kingdoms[s].stores,before-2);assert.equal(dock.relief.stock[36],stock-1)
  assert.equal(dock.kingdoms[other].stores,w.kingdoms[other].stores)
  tick(w)
  assert.equal(w.kingdoms[s].cargo.sealed,true);assert.equal(w.kingdoms[other].packetReceipt.result,'unfilled')
  assert.deepEqual(chart(w,s).relief.quotes,[])
  assert.equal(chart(w,s).relief.exchange.next[4],'ordinary')
  assert.equal(w.kingdoms[s].exchange.stamp,null)
  const restart=JSON.parse(JSON.stringify(w))
  for(const sea of [w,restart]){
    assert.throws(()=>file(sea,s,{...book(q),from:36,course:'sheltered'}))
    until(sea,43)
    assert.equal(sea.kingdoms[s].lastDelivery.tide,43)
    assert.deepEqual(sea.kingdoms[s].exchange,{completed:2,stamp:null})
    assert.equal(sea.journal.flatMap(t=>t.events).filter(e=>e.kind==='relief' && e.seat===s && e.sealed).length,1)
  }
  assert.deepEqual(w,restart)
})

test('ordinary berth beats an eligible veteran on its turn; losing or cancelling preserves the stamp',()=>{
  const {w,s}=earned(),q=quote(w,s,81),newcomer=found(w,'Gull',0,'merchant')
  // Isolate the other half of the rotation with a last sealed award.
  w.relief.exchangeTurns[4]='warrant'
  file(w,s,book(q,true));file(w,s,null)
  assert.equal(w.kingdoms[s].exchange.stamp,3)
  file(w,s,book(q,true));file(w,newcomer,book(q))
  tick(w)
  assert.equal(w.kingdoms[newcomer].cargo.call,q.call)
  assert.equal(w.kingdoms[s].exchange.stamp,3)
  assert.equal(chart(w,s).relief.exchange.next[4],'warrant')
  assert.equal(w.kingdoms[newcomer].exchange,undefined)
  until(w,43)
  assert.deepEqual(w.kingdoms[newcomer].exchange,{completed:1,stamp:null})
})

test('taking Slate breaks a sealed pack-road delivery; an ordinary carrier can salvage the same crate',()=>{
  const initial=earned()
  for(const sealed of [false,true]){
    const w=structuredClone(initial.w),s=initial.s,receipts=[]
    file(w,s,book(quote(w,s,81,'sheltered'),sealed))
    while(w.tide<48){
      const guard=chart(w,5)
      const r=[94,81].map(to=>guard.routes.find(r=>r.to===to))
        .find(r=>r && guard.me.stores>=r.fee+(r.holding==null?1:3))
      file(w,5,r?{to:r.to,effort:r.holding==null?1:3}:null,r?'shelter':'harvest')
      if(w.tide===45){
        assert.equal(w.owners[81],5)
        const replacement=chart(w,s).relief.quotes.find(q=>q.port===61)
        if(sealed)assert.equal(replacement,undefined)
        else file(w,s,book(replacement))
      }
      tick(w)
      const receipt=w.kingdoms[s].packetReceipt
      if(receipt.tide===w.tide)receipts.push(receipt.result)
    }
    const k=w.kingdoms[s]
    assert.equal(k.cargo,null)
    if(sealed){
      assert.deepEqual(receipts.slice(-2),['camp held','cargo landed'])
      assert.equal(k.lastDelivery.tide,35)
      assert.equal(k.exchange.stamp,null)
    }else{
      assert.equal(k.lastDelivery.tile,61)
      assert.equal(k.lastDelivery.tide,46)
      assert.equal(k.exchange.stamp,3)
    }
  }
})

test('all early Slate-only and dual-port outcomes replay on the original charter-churn fixture',()=>{
  const rows=[]
  for(const [revision,sw,exchange] of [[5,false,false],[6,false,false],[6,true,false],[6,true,true]]){
    const r=occupation({revision,ring:3,churn:true,issuer:4,land:false,independentMaySwitch:sw,exchangeAtSlate:exchange})
    const own=r.events.filter(e=>e.kind==='relief'&&e.seat===r.carriers[0])
    rows.push([own.filter(e=>e.tile===81).map(e=>e.tide),own.filter(e=>e.tile===61).length])
  }
  assert.deepEqual(rows,[[[79],0],[[79],0],[[],5],[[57,79],5]])
})

test('held-out mature coasts retain ordinary access and expose the cost of competing exchange fleets',()=>{
  for(const [age,training,lag,course,start,single,dual,earnedSlate] of [
    [161,'sheltered',1,'outside',161,[4,76],7,3],
    [228,'outside',2,'sheltered',232,[9,89],7,2],
    [307,'sheltered',0,undefined,307,[4,74],8,3]]){
    const h=exchangeHarbour(age,6,training,lag)
    assert.equal(h.w.tide,start)
    for(const returning of [true,false]){
      const regular=registerRun(h,{returning,course})
      assert.deepEqual(regular.own.map(e=>e.tide-start),single)
    }
    const open=registerRun(h,{returning:true,policy:'switch',course}),special=registerRun(h,{returning:true,policy:'warrant',course})
    assert.equal(open.own.filter(e=>e.tile===81).length,1)
    assert.equal(special.own.filter(e=>e.tile===81&&e.sealed).length,earnedSlate)
    assert.equal(special.own.filter(e=>e.tile===61).length,dual)
    const active=registerRun(h,{returning:true,policy:'warrant',course,rivalExchange:true})
    assert.equal(active.own.filter(e=>e.tile===61).length,1)
    assert.equal(active.own.filter(e=>e.tile===81).length,2)
    const untrained=registerRun(h,{policy:'slate',course,rivalExchange:true})
    assert.equal(untrained.own.length,2)
  }
})

test('revision 5 voyages, filings and charters never acquire exchange state',()=>{
  const {w,carriers:[s]}=occupation({revision:5,until:25,play:false})
  const q=quote(w,s,81)
  assert.throws(()=>file(w,s,book(q,true)))
  file(w,s,book(q));until(w,30)
  file(w,s,book(quote(w,s,61,'sheltered')));until(w,39)
  const restored=JSON.parse(JSON.stringify(w))
  assert.equal(chart(restored,s).relief.exchange,undefined)
  assert.equal(restored.kingdoms[s].exchange,undefined)
  assert.equal(restored.relief.exchangeTurns,undefined)
  assert.throws(()=>file(restored,s,book(quote(restored,s,81),true)))
})

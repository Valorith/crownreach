import assert from 'node:assert/strict'
import test from 'node:test'
import {chart,setOrders,tick} from './engine.mjs'
import {pilotTables} from './combined-coast.mjs'
import {study,freshTables} from './pilot-credit-study.mjs'

test('a residual swell can shorten a scheduled passage, but the first charter has yet to earn a bond',()=>{
  const sample=study(pilotTables[0])
  const quote=sample.returning.examples.find(x=>x.at===22)
  assert.ok(quote)
  assert.deepEqual([quote.leg,quote.window,quote.paid,quote.free],['Outer Sound',23,23,24])
  assert.equal(quote.bonded,false)
  assert.equal(sample.returning.creditOnly,0)
})

test('a stocked alternate depot beats the retainer quote and saving preserves funds on a sealed job',()=>{
  let compared=false,settled=false
  study(freshTables[0],({world,view,role,quote})=>{
    if(role!=='carrier')return
    if(view.tide===33){
      // A quote on an open call is not a guarantee of winning that call.
      assert.equal(quote.call,'3.30')
      assert.equal(quote.chosen,39)
      assert.equal(quote.raw.eta,38)
      assert.equal(view.relief.quotes.find(q=>q.call===quote.call&&q.from===108&&q.course==='outside').arrival,36)
      assert.equal(quote.free,36)
      assert.equal(quote.best,null)
      compared=true
    }
    if(view.tide!==46)return
    const run=book=>{
      const w=structuredClone(world),seat=view.me.seat
      const offer=view.relief.pilotOffers.find(p=>p.leg==='Outer Sound'&&p.tide===52)
      assert.ok(offer)
      const file=order=>setOrders(w,seat,{policy:'harvest',tide:w.tide,order})
      file(book?offer:null)
      tick(w)
      const midway=chart(w,seat)
      assert.equal(midway.relief.pilots.length,Number(book))
      file(book?{type:'trade-draw',region:'ochre'}:null)
      tick(w)
      const end=chart(w,seat)
      return {stores:end.me.stores,credit:end.interregions.own.credit,delivery:end.relief.delivery.tide,
        standing:end.relief.delivery.standing}
    }
    const save=run(false),purchase=run(true)
    assert.deepEqual(save,{stores:12,credit:8,delivery:48,standing:2})
    assert.deepEqual(purchase,{...save,credit:7})
    settled=true
  })
  assert.ok(compared&&settled)
})

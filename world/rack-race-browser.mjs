import assert from 'node:assert/strict'
import {copyFile} from 'node:fs/promises'
import path from 'node:path'
import {chart,setOrders,tick} from './engine.mjs'
import {bookingTerms} from './booking-terms.js'
import {DatabaseSync} from 'node:sqlite'

// Counterfactual on a closed disposable copy. Rainward normally fixes the course
// on boarding. Keep the loaded coil, reservation, origin, weather and all orders.
function outerChannel(file){
  const db=new DatabaseSync(file)
  try{
    const world=JSON.parse(db.prepare('SELECT state FROM sea WHERE id=1').get().state)
    const carrier=world.interregions.traders[4].cargo
    assert.equal(world.tide,15);assert.equal(world.kingdoms[4].npc,true)
    assert.deepEqual([carrier.region,carrier.at,carrier.step,carrier.course,carrier.coils],['rainward','plait',0,'chute',1])
    carrier.course='meander'
    db.prepare('UPDATE sea SET state=? WHERE id=1').run(JSON.stringify(world))
  }finally{db.close()}
}

// Evaluate immediate acceptance on copies, with the same incumbent order and seat priority.
// The browser path deliberately waits for the cutoff while a live quotation is open.
function immediateSales(file,seat){
  const db=new DatabaseSync(file,{readOnly:true})
  let saved
  try{saved=JSON.parse(db.prepare('SELECT state FROM sea WHERE id=1').get().state)}finally{db.close()}
  const results={}
  for(const course of ['chute','meander','seine','carry']){
    const w=structuredClone(saved),order={type:'braid-ship',region:'rainward',course}
    const quote=bookingTerms(chart(w,seat),order)
    if(!quote?.available)continue
    setOrders(w,seat,{tide:w.tide,policy:w.kingdoms[seat].policy,order})
    while(w.tide<19)tick(w)
    const own=chart(w,seat).interregions.own
    results[course]={result:own.reedReceipt.result,tide:own.reedReceipt.tide,credit:own.credit}
  }
  return results
}

export async function rackRace({temp,base,out,found,open,close,yard,until,state,restart,switchCourse,setTime,time}){
  async function loom(i){
    const desk=await yard(i),button=desk.getByRole('button',{name:'Visit Crownleaf Loomhouse'})
    if(i)await button.tap();else await button.press('Enter')
    return desk
  }
  async function book(desk,i){
    const use=b=>i?b.tap():b.press('Enter')
    await use(desk.locator('.reed-file'));await use(desk.locator('.booking-confirm'))
    await desk.getByRole('button',{name:'Withdraw order'}).waitFor()
  }
  await until(12);await book(await loom(0),0)
  await until(14);await found(1);await book(await loom(1),1)
  await until(15)
  const observing=await state(1)
  assert.deepEqual(observing.interregions.jungle.packet,{source:'plait',course:'chute',at:'plait',step:0,eta:16})
  await book(await loom(0),0)
  assert.equal((await state(0)).me.order.course,'chute')
  assert.deepEqual(await state(1),observing)
  const savedTime=time();await close()
  for(const diverted of [false,true]){
    const branch=diverted?'outer':'chute',file=path.join(temp,branch+'.sqlite')
    await copyFile(base,file);await restart(file,savedTime)
    await open(0);let phone=await open(1),desk=await loom(1)
    const old=await state(1);assert.deepEqual(old,observing)
    const own=()=>state(1).then(v=>v.interregions.own)
    // A real quote is visible while one bay is free and the incumbent's filing is sealed.
    await desk.locator('.reed-file').tap()
    const seal=desk.locator('.booking-confirm')
    await seal.waitFor();assert.match(await desk.locator('.regional-booking').innerText(),/1 coil · 1 rack space/)
    assert.match(await desk.locator('.regional-booking').innerText(),/T17/)
    const offered={type:'braid-ship',region:'rainward',course:'chute'}
    if(diverted)await switchCourse(outerChannel)
    assert.deepEqual(bookingTerms(await state(1),offered),bookingTerms(old,offered))
    const immediate=immediateSales(file,old.me.seat)
    console.log(branch,'if sealed before cutoff:',JSON.stringify(immediate))
    assert.deepEqual(immediate,{
      chute:{result:'missed',tide:16,credit:0},
      meander:{result:'missed',tide:16,credit:0},
      seine:{result:'delivered',tide:18,credit:1}
    })
    setTime(old.due)
    await seal.tap();await desk.locator('.booking-change').getByText('Terms changed. Review the route again.').waitFor()
    assert.ok(await seal.isDisabled());assert.equal((await state(1)).me.order,null)
    await desk.locator('.booking-back').tap()
    const v=await state(1),j=v.interregions.jungle
    assert.equal(v.tide,16);assert.equal(j.space,0)
    assert.deepEqual([j.packet.at,j.rack],diverted?['bend',0]:['winch',1])
    assert.equal((await state(0)).interregions.own.cargo.coils,1)
    await desk.getByRole('button',{name:'Visit Alder Rope Stage'}).tap()
    assert.equal(await desk.locator('[data-bay=stock]').count(),j.rack)
    assert.equal(await desk.locator('[data-bay=due]').count(),2-j.rack)
    await phone.screenshot({path:path.join(out,branch+'-rack-t16.png')})
    await desk.getByRole('button',{name:'Visit Crownleaf Loomhouse'}).tap()
    await desk.locator('.parcel-inspect').tap()
    assert.ok(await desk.locator('[data-outlet=winch]').isDisabled())
    await desk.locator('[data-outlet=loft]').tap()
    assert.match(await desk.locator('.regional-booking').innerText(),/T19/)
    await seal.tap();await desk.getByRole('button',{name:'Withdraw order'}).waitFor()
    const filed=await state(1)
    assert.deepEqual(filed.me.order,{type:'braid-ship',region:'rainward',course:'seine'})
    if(diverted){
      const stamp=time();await close();await restart(file,stamp);await open(0);phone=await open(1)
      assert.deepEqual((await state(1)).me.order,filed.me.order)
      assert.deepEqual((await state(1)).interregions.jungle.packet,j.packet)
    }
    await until(17);const underway=await own()
    assert.equal(underway.cargo.course,'seine');assert.equal(underway.credit,0)
    assert.deepEqual([(await state(1)).interregions.jungle.rack,(await state(1)).interregions.jungle.space],[2,0])
    if(!await phone.locator('#deck-jungle').isVisible())await phone.locator('#region-index').tap()
    await phone.locator('#deck-jungle').tap()
    desk=phone.locator('#jungle-slip')
    await desk.getByRole('button',{name:'Visit Crownleaf Loomhouse'}).tap()
    await desk.locator('[data-parcel=aboard] .parcel-inspect').waitFor()
    await desk.locator('.parcel-inspect').tap();await desk.getByText(/Net frame reserved/).waitFor()
    if(diverted)await phone.screenshot({path:path.join(out,'late-cargo-t17.png')})
    const rack=desk.getByRole('button',{name:'Inspect Alder repair rack · 0 free'})
    const hit=await rack.boundingBox();assert.ok(hit&&hit.height>=44&&hit.x>=0&&hit.x+hit.width<=390)
    if(diverted)await rack.tap();else await rack.press('Enter')
    await phone.locator('#deck-name').getByText('Alder Rope Stage').waitFor()
    assert.equal(await desk.locator('[data-bay=due]').count(),0)
    // The non-owner can use either public coil; the carrier can also keep the profitable net trip.
    assert.ok(await desk.getByRole('button',{name:/Rig twin lift/}).isEnabled())
    const incumbent=await yard(0);await incumbent.getByRole('button',{name:'Visit Alder Rope Stage'}).press('Enter')
    await incumbent.getByRole('button',{name:/Rig twin lift/}).press('Enter')
    await incumbent.locator('.booking-confirm').press('Enter')
    await incumbent.getByRole('button',{name:'Withdraw order'}).waitFor()
    await until(19)
    const late=await state(1),receipt=late.interregions.own.reedReceipt,market=late.interregions.jungle
    assert.deepEqual([receipt.result,receipt.tide,receipt.amount,late.interregions.own.credit],['delivered',19,1,1])
    assert.deepEqual([market.rack,market.space,market.used],[1,1,1])
    assert.equal((await state(0)).interregions.own.credit,2)
    await phone.locator('#deck-refresh').tap()
    assert.deepEqual((await own()).reedReceipt,receipt)
    console.log(branch,'T15 quote +2 T17; T16 public/inbound',j.rack,2-j.rack,'; renewed Marsh +1 T19; T19 public/free',market.rack,market.space)
    await close()
  }
}

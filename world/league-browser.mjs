import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import path from 'node:path'
import {recordViewport} from './viewport-recording.mjs'

export async function leaguePassage({open,close,reach,view,restart}){
  const out=path.resolve('outputs','heather-league');await mkdir(out,{recursive:true})
  const enter=async(p,name)=>{
    await p.locator('#deck-found').click();await p.locator('#deck-charter-name').fill(name)
    await p.locator('#deck-merchant').check();await p.locator('#deck-founder button[type=submit]').press('Enter')
    await p.locator('#deck-name').getByText('Harbour bearings').waitFor()
  }
  const winter=async p=>{await p.locator('#region-index').press('Enter');await p.locator('#deck-winter').press('Enter')}
  let desk=await open(1);await enter(desk,'North Ketch');await reach(1,5);await winter(desk)
  await desk.getByRole('button',{name:'Visit Amber Strand'}).press('Enter')
  let ticket=desk.locator('#winter-slip')
  await ticket.getByRole('button',{name:/Lee cutter/}).press('Enter')
  await ticket.locator('.winter-file').press('Enter');await ticket.locator('.booking-confirm').press('Enter')
  await ticket.getByRole('button',{name:'Withdraw pitch run'}).waitFor()
  let v=await reach(1,6)
  assert.equal(v.interregions.own.winterReceipt.result,'missed')
  assert.equal(v.interregions.own.credit,0);assert.equal(v.interregions.own.cargo,null)
  assert.deepEqual(v.interregions.fishery.companyRun,{source:'drift',course:'cutter',at:'drift',step:0,eta:9})
  await ticket.getByRole('button',{name:'Visit Cairnwick Station'}).getByText('Cairnwick · 1 keg').waitFor()
  await ticket.getByRole('button',{name:'Visit Cairnwick Station'}).press('Enter')
  await ticket.getByRole('button',{name:/Ice runners/}).press('Enter')
  await ticket.locator('.winter-file').press('Enter');await ticket.locator('.booking-confirm').press('Enter')
  await ticket.getByRole('button',{name:'Withdraw pitch run'}).waitFor()
  await close(1);await restart();desk=await open(1)
  assert.equal((await view(1)).me.order.course,'runners')
  v=await reach(1,7);assert.equal(v.interregions.own.cargo.source,'frost')
  let phone=await open(0);await enter(phone,'Late Pennon');await winter(phone)
  const flag=p=>p.locator('#winter-slip .league-pennon')
  await flag(phone).tap();await phone.locator('#deck-name').getByText('Warden Steps').waitFor()
  await phone.locator('#coast-canvas[data-league-at=steps][data-league-mode=cutter]').waitFor()
  await flag(phone).getByText('Pitch to net loft · T9').waitFor()
  await phone.screenshot({path:path.join(out,'warden-steps-phone.png')})
  await phone.locator('#coast-canvas').evaluate(canvas=>canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  const ledger=phone.locator('#winter-ledger')
  await ledger.getByRole('button',{name:/Heather League/}).press('Enter')
  await ledger.locator('h3').getByText('Warden Steps').waitFor()
  await ledger.locator('.league-pennon').getByText('Pitch to net loft · T9').waitFor()
  await close(0);phone=await open(0)
  await winter(desk);await flag(desk).press('Enter')
  await desk.emulateMedia({reducedMotion:'no-preference'})
  const finish=process.argv.includes('--film')?await recordViewport(desk.context(),desk,path.join(out,'heather-cutter.webm')):null
  try{
    if(finish)await desk.waitForTimeout(750)
    await reach(1,8);await flag(desk).press('Enter')
    await desk.locator('#deck-name').getByText('Bell Skerry').waitFor();await desk.waitForTimeout(1400)
  }finally{if(finish)await finish()}
  await desk.screenshot({path:path.join(out,'bell-skerry.png')})
  await reach(0,8)
  const untouched=await view(1)
  await phone.locator('#region-index').tap();await phone.locator('#deck-march').tap()
  const salt=phone.locator('#march-slip')
  await salt.getByRole('button',{name:'Visit Rose Steps'}).tap()
  await salt.getByRole('button',{name:/Ridge road/}).tap()
  await salt.locator('.march-file').tap();await salt.getByText('Withdraw order').waitFor()
  assert.deepEqual(await view(1),untouched)
  const receipt=await reach(1,9);assert.equal(receipt.interregions.own.winterReceipt.amount,2)
  assert.equal(receipt.interregions.own.winterReceipt.tide,9)
  assert.deepEqual(receipt.interregions.fishery.companyRun,{source:'drift',course:'cutter',at:'loft',delivered:9})
  assert.equal(receipt.interregions.winter.pitch,2)
  assert.deepEqual(await view(1),receipt,'Repeated reads of the delivery tide must not settle another keg')
  await reach(0,11);const sale=(await view(0)).interregions.own.receipt
  assert.equal(sale.result,'sold');assert.equal(sale.tide,11)
  const settled=await view(1),late=await view(0)
  await close(0);await close(1);await restart();await open(1);await open(0)
  assert.deepEqual(await view(1),settled);assert.deepEqual(await view(0),late)
  console.log('Missed Amber at T6, Cairnwick sled delivered +2 at T9. Heather cutter delivered at T9. Late captain sold ridge salt at T11 for '+sale.amount+'. Both private views equal after same-cutoff cold restart.')
}

import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {crowdedStart} from '../crowded-freight.mjs'

export function busyCoast(){
  return crowdedStart({phase:27,lead:42,seed:6823},'pitch').w
}
export async function playLateEntry({pages,read,reach,act,captures}){
  const p=pages[1],yard=p.locator('#winter-slip'),bearings=p.locator('#footing-choices')
  await act(1,p.locator('#deck-found'))
  await p.locator('#deck-charter-name').fill('New sounder')
  await p.locator('#deck-merchant').check()
  await act(1,p.locator('#deck-founder button[type=submit]'))
  await bearings.locator('button').first().waitFor()
  const entry=await read(1),winter=entry.interregions.winter
  assert.equal(entry.tide,73);assert.equal(winter.berths,0);assert.equal(winter.panLift.offer,'open')
  assert.equal(await bearings.getByRole('button',{name:/Crew the pitch cutter/}).count(),0)
  const job=bearings.getByRole('button',{name:/Carry pitch to Fennec/})
  assert.equal(await job.count(),1,'An open inland pitch berth is missing from the newcomer’s bearings.')
  if(captures){
    await mkdir('outputs/crowded-freight',{recursive:true})
    await job.scrollIntoViewIfNeeded()
    await p.screenshot({path:'outputs/crowded-freight/late-bearings.png'})
  }
  await act(1,job)
  assert.equal(await yard.locator('.winter-courses').getByRole('button',{name:/Fennec Pans/}).getAttribute('aria-pressed'),'true')
  assert.equal((await read(1)).me.order,null)
  await act(1,yard.locator('.winter-file'))
  assert.match(await yard.locator('.regional-booking').innerText(),/Fennec.*T78/)
  if(captures)await p.screenshot({path:'outputs/crowded-freight/late-pitch-offer.png'})
  const rival=await read(0)
  await act(1,yard.locator('.booking-confirm'))
  await yard.getByRole('button',{name:'Withdraw pitch run'}).waitFor()
  assert.deepEqual(await read(0),rival)
  await reach(74)
  const cargo=(await read(1)).interregions.own.cargo
  assert.equal(cargo.course,'pans')
  await p.reload();await p.locator('.bridge-ready').waitFor()
  assert.deepEqual((await read(1)).interregions.own.cargo,cargo)
  await reach(78)
  const own=(await read(1)).interregions.own
  assert.equal(own.credit,2);assert.equal(own.winterReceipt.at,'fennec');assert.equal(own.winterReceipt.tide,78)
  console.log('T73 loft full. Phone entrant booked inland pitch, reloaded at T74 and received 2 credits at Fennec T78.')
}

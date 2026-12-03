import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {crowdedStart} from '../crowded-freight.mjs'

export function busyCoast(style='pitch'){
  return crowdedStart({phase:27,lead:42,seed:6823},style).w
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

// A second, later entry uses the rope-led history, where every first cash receipt was 14 tides out.
export async function playReliefEntry({pages,read,reach,act,captures}){
  const p=pages[1],bearings=p.locator('#footing-choices'),nav=p.locator('#deck-nav'),action=p.locator('#deck-action')
  await act(1,p.locator('#deck-found'));await p.locator('#deck-charter-name').fill('Reed sounder')
  await p.locator('#deck-merchant').check();await act(1,p.locator('#deck-founder button[type=submit]'))
  const lookout=bearings.getByRole('button',{name:/Inspect relief quays/})
  await act(1,lookout)
  const entry=await read(1)
  assert.equal(entry.tide,73);assert.equal(entry.relief.quotes.length,0)
  assert.match(await p.locator('#packet-freight-route').innerText(),/forecast T74.*no sailing/)
  assert.equal(await action.isVisible(),false)
  await reach(75)
  assert.equal((await read(1)).me.order,null)
  await p.getByRole('button',{name:'Inspect Reed Yards'}).press('Enter')
  assert.match(await p.locator('#packet-freight-terms').innerText(),/1 store to load.*ETA T78.*3 stores.*2 standing.*0 credits/)
  if(captures){
    await mkdir('outputs/crowded-freight',{recursive:true})
    await p.screenshot({path:'outputs/crowded-freight/relief-terms.png'})
  }
  const peer=await read(0)
  await act(1,action);await action.getByText('Withdraw sailing').waitFor()
  assert.deepEqual((await read(1)).me.order,{type:'packet',from:65,call:'4.75',course:'outside'})
  assert.deepEqual(await read(0),peer)
  await reach(76)
  const cargo=(await read(1)).me.cargo
  assert.equal(cargo.origin,65)
  await p.reload();await p.locator('.bridge-ready').waitFor()
  await act(1,nav);await act(1,bearings.getByRole('button',{name:/Follow relief packet/}))
  assert.deepEqual((await read(1)).me.cargo,cargo)
  await reach(78)
  const delivered=await read(1),r=delivered.me.lastDelivery
  assert.equal(r.tile,108);assert.equal(r.credited,3);assert.equal(r.standing,2)
  assert.equal(delivered.interregions.own.credit,0)
  await p.locator('#deck-packet-receipt').getByText('+3 stores').waitFor()
  assert.ok(await p.locator('#packet-freight-terms').isVisible())
  assert.match(await p.locator('#packet-freight-terms').innerText(),/0 trade credits.*bonded storage/)
  if(captures)await p.screenshot({path:'outputs/crowded-freight/relief-received.png'})
  await act(1,nav);await act(1,bearings.getByRole('button',{name:/Scout a landing/}))
  await act(1,action)
  await action.getByText(/Withdraw/).waitFor()
  const landing=(await read(1)).me.order
  assert.ok(landing.to!=null)
  const [other,landed]=await reach(79)
  assert.equal(landed.owners[landing.to],landed.me.seat)
  assert.equal(other.owners[landing.to],landed.me.seat)
  assert.deepEqual(landed.me.lastDelivery,r)
  console.log('390px: no berth T73, inspected funded T75 sailing, reopened loaded T76. T78: '+r.credited+' stores, '+r.standing+' standing, 0 credits, purse '+delivered.me.stores+'. Filed landing on tile '+landing.to+'; publicly held T79.')
}

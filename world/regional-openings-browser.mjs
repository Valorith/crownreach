import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import path from 'node:path'

export async function regionalStarts({open,close,reach,view,restart}){
  const out=path.resolve('outputs','regional-openings')
  await mkdir(out,{recursive:true})
  const before=process.argv.includes('--before')
  async function found(i,label){
    const p=await open(i),use=b=>i?b.press('Enter'):b.tap()
    await p.locator('#strategic-atlas .atlas-region:visible').first().waitFor()
    assert.equal(await p.locator('#strategic-atlas .atlas-region:visible').count(),4)
    await use(p.locator('#deck-found'));await p.locator('#deck-charter-name').fill(label)
    await p.locator('#deck-merchant').check();await use(p.locator('#deck-founder button[type=submit]'))
    await p.locator('#footing-choices button').first().waitFor()
    return p
  }
  let p=await found(0,'Willow Hands')
  const bearings=p.locator('#footing-choices')
  console.log('Opening bearings:',await bearings.innerText())
  await p.waitForTimeout(350)
  await p.screenshot({path:path.join(out,(before?'before':'after')+'-t4.png')})
  const rope=bearings.getByRole('button',{name:/Work the loom/})
  if(before){
    assert.equal(await rope.count(),0)
    await p.locator('#region-index').tap();await p.locator('#deck-jungle').tap()
  }else{
    const hit=await rope.boundingBox();assert.ok(hit&&hit.height>=44&&hit.x>=0&&hit.x+hit.width<=390)
    await rope.tap()
  }
  const j=p.locator('#jungle-slip')
  await j.getByRole('button',{name:/^Commission/}).tap();await j.locator('.booking-confirm').tap()
  await j.getByRole('button',{name:'Withdraw order'}).waitFor()
  assert.equal((await view(0)).me.order.type,'braid')
  await reach(0,6);await p.locator('#deck-nav').tap()
  await p.getByRole('button',{name:/Visit your loom/}).tap()
  await j.getByRole('button',{name:/Reed ferries/}).tap()
  await j.getByRole('button',{name:/^Dispatch/}).tap();await j.locator('.booking-confirm').tap()
  await j.getByRole('button',{name:'Withdraw order'}).waitFor()
  const at7=await reach(0,7);assert.equal(at7.interregions.own.cargo.region,'rainward')
  let north=await found(1,'Blue Ice')
  const wealdBefore=await view(0)
  if(before){await north.locator('#region-index').press('Enter');await north.locator('#deck-winter').press('Enter')}
  else await north.getByRole('button',{name:/Crew the pitch cutter/}).press('Enter')
  const w=north.locator('#winter-slip')
  if(before)await w.getByRole('button',{name:/^Lee cutter/}).press('Enter')
  else{
    assert.equal(await north.locator('#deck-name').evaluate(el=>el===document.activeElement),true)
    assert.equal(await w.getByRole('button',{name:/^Lee cutter/}).getAttribute('aria-pressed'),'true')
    assert.equal((await view(1)).me.order,null,'Reviewing a worksite cannot file its order')
  }
  await w.locator('.winter-file').press('Enter');await w.locator('.booking-confirm').press('Enter')
  await w.getByRole('button',{name:'Withdraw pitch run'}).waitFor()
  assert.deepEqual(await view(0),wealdBefore)
  const filed=await view(1);assert.equal(filed.me.order.course,'cutter')
  await close(0);await close(1);await restart()
  north=await open(1);assert.deepEqual((await view(1)).me.order,filed.me.order)
  const at11=await reach(1,11);p=await open(0)
  const willow=await view(0)
  for(const [r,t] of [[willow.interregions.own.reedReceipt,9],[at11.interregions.own.winterReceipt,11]]){
    assert.equal(r.result,'delivered');assert.equal(r.tide,t)
  }
  assert.equal(at11.interregions.own.reedReceipt??null,null)
  assert.equal(willow.interregions.own.winterReceipt??null,null)
  await p.locator('#deck-nav').tap()
  console.log('T11 return:',await p.locator('#footing-choices').innerText())
  assert.equal(willow.interregions.own.credit,2);assert.equal(at11.interregions.own.credit,1)
  console.log('First payouts: Willow 2 at T9; Blue Ice 1 at T11.')
  if(before)return
  const loom=p.locator('#jungle-slip')
  await p.getByRole('button',{name:/Work the loom/}).tap()
  await loom.getByRole('button',{name:/^Commission/}).tap()
  await loom.locator('.booking-confirm').tap()
  await loom.getByRole('button',{name:'Withdraw order'}).waitFor()
  await north.locator('#deck-nav').press('Enter')
  await north.getByRole('button',{name:/Crew the pitch cutter/}).press('Enter')
  const ticket=north.locator('#winter-slip')
  await ticket.locator('.winter-file').press('Enter');await ticket.locator('.booking-confirm').press('Enter')
  await ticket.getByRole('button',{name:'Withdraw pitch run'}).waitFor()
  await reach(0,13);await p.locator('#deck-nav').tap()
  await p.getByRole('button',{name:/Visit your loom/}).tap()
  await loom.getByRole('button',{name:/Reed ferries/}).tap()
  await loom.getByRole('button',{name:/^Dispatch/}).tap()
  await loom.locator('.booking-confirm').tap()
  await loom.getByRole('button',{name:'Withdraw order'}).waitFor()
  const repeat=await reach(0,16),other=await view(1)
  assert.equal(repeat.interregions.own.reedReceipt.tide,16)
  assert.equal(other.interregions.own.winterReceipt.tide,15)
  console.log('Second settlements: Willow',repeat.interregions.own.credit,'credits after T16; Blue Ice',other.interregions.own.credit,'after T15.')
  assert.equal(repeat.interregions.own.credit,4);assert.equal(other.interregions.own.credit,2)
}

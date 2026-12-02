import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import path from 'node:path'
import {recordViewport} from './viewport-recording.mjs'

export async function crestChoice({open,sessions,state,tide,errors}){
  const film=process.argv.includes('--film'),out=path.resolve('outputs','alder-crest')
  if(film)await mkdir(out,{recursive:true})
  const pages=[]
  for(const [i,name] of ['Crownleaf Cordage','Ochre Lighter'].entries()){
    const p=await open(i);pages.push(p)
    await p.locator('#deck-found').press('Enter');await p.locator('#deck-charter-name').fill(name)
    await p.locator('#deck-merchant').check();await p.locator('#deck-founder button[type=submit]').press('Enter')
    await p.locator('#deck-name').getByText('Harbour bearings').waitFor()
  }
  const [p,q]=pages,stage=p.locator('#jungle-slip'),ticket=p.locator('#crest-offers')
  await p.locator('#region-index').press('Enter');await p.locator('#deck-jungle').press('Enter')
  await tide(0,6);await stage.getByRole('button',{name:'Commission · 1 store'}).press('Enter');await stage.locator('.booking-confirm').press('Enter')
  await stage.getByRole('button',{name:'Withdraw order'}).waitFor()
  await tide(0,8)
  await stage.getByRole('button',{name:/Reed ferries/}).press('Enter')
  await stage.getByRole('button',{name:/Dispatch · 1 hawser/}).press('Enter');await stage.locator('.booking-confirm').press('Enter')
  await stage.getByRole('button',{name:'Withdraw order'}).waitFor()
  const before=await tide(0,12)
  assert.equal(before.interregions.own.reedReceipt.result,'delivered')
  assert.equal(before.interregions.own.credit,2);assert.equal(before.interregions.jungle.rack,1)
  for(const page of pages)await page.locator('#deck-flood').press('Enter')
  await ticket.getByText(/With repairs T16 · unassisted T20/).waitFor()
  const phone=q.locator('#crest-offers')
  await phone.getByText(/Supply and relief packets for all captains/).waitFor()
  assert.match(await phone.innerText(),/Load 2 stores/);assert.match(await ticket.innerText(),/Load 2 cr/)
  assert.ok(await q.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches&&document.documentElement.scrollWidth<=innerWidth))
  const size=await phone.getByRole('button',{name:/Rose salt/}).boundingBox();assert.ok(size.height>=44&&size.x>=0&&size.x+size.width<=390)
  if(film)await q.screenshot({path:path.join(out,'ferry-choice-phone.png')})
  await q.locator('#coast-canvas').evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  const ledger=q.locator('#crest-ledger')
  await ledger.waitFor();assert.equal(await phone.isVisible(),false)
  await ledger.getByRole('button',{name:/Rose salt/}).tap()
  const pan=q.locator('#march-ledger')
  await pan.getByRole('button',{name:/Well & barge/}).tap()

  const initial=await tide(0,14),buyer=await state(1),market=buyer.interregions.regions[0]
  const eta=market.courses.barge.tide
  await q.locator('#refresh').tap();await q.locator('#clock').getByText(/^Tide 14/).waitFor()
  const filed=pan.locator('.march-file')
  assert.equal((await state(1)).me.order,null)
  await pan.getByRole('button',{name:/Well & barge/}).tap()
  await pan.getByRole('button',{name:/Confirm.*2 stores if loaded/}).tap()
  await filed.getByText('Withdraw order').waitFor()
  assert.equal((await state(1)).me.order.type,'regional-load')
  assert.deepEqual((await state(0)).interregions,initial.interregions)
  assert.equal((await state(0)).me.order,null)
  let stop
  try{
    if(film)stop=await recordViewport(sessions[0],p,path.join(out,'salt-or-hawser.webm'),{everyNthFrame:3,frameLimit:425})
    await p.waitForTimeout(750)
    await ticket.getByRole('button',{name:/Ferry hawser/}).press('Enter')
    await stage.getByRole('button',{name:'Rig twin lift · 3 stores'}).press('Enter')
    assert.equal((await state(0)).me.order,null)
    await stage.locator('.booking-confirm').press('Enter')
    await stage.getByRole('button',{name:'Withdraw order'}).waitFor()
    assert.equal((await state(0)).me.order.rig,true)
    assert.equal((await state(1)).me.order.type,'regional-load')
    assert.deepEqual((await state(1)).interregions,buyer.interregions)
    await p.locator('#deck-flood').press('Enter')
    await ticket.getByText(/With repairs T16/).waitFor()
    const flood=await tide(0,15)
    assert.deepEqual([flood.freshet.opens,flood.freshet.loads,flood.interregions.jungle.used,flood.interregions.jungle.rack],[16,2,1,0])
    assert.equal(flood.interregions.own.credit,2)
    await ticket.getByText(/Lift complete · opens T16/).waitFor()
    const openView=await tide(0,16)
    assert.ok(openView.journal.at(-1).events.some(e=>e.kind==='ferry-open'))
    await ticket.getByText(/Crossing open ·/).waitFor()
    if(film)await p.waitForTimeout(500)
  }finally{if(stop)await stop()}
  await tide(0,eta)
  const paid=await state(1),receipt=paid.interregions.own.receipt,issuer=await state(0)
  assert.deepEqual([receipt.result,receipt.course,receipt.tide],['sold','barge',eta])
  assert.equal(paid.interregions.own.credit,receipt.amount);assert.ok(receipt.amount>0)
  assert.equal(issuer.interregions.own.credit,2);assert.equal(issuer.interregions.jungle.used,1)
  assert.deepEqual(errors,[])
  console.log('T14 salt bid '+market.price+' cr, load '+market.loadCost+' stores; barge sold T'+eta+' for '+receipt.amount+' cr. One Crownleaf coil paid 2 cr on delivery, three-store public lift paid zero, opened T16 against unassisted T20. Independent private orders, 390px reduced motion, keyboard and no-WebGL ledger passed.')
}

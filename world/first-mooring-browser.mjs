import assert from 'node:assert/strict'
import path from 'node:path'
import {mkdir} from 'node:fs/promises'

export async function firstMooring({open,close,reach,view,restart}){
  const out=path.resolve('outputs','first-mooring');await mkdir(out,{recursive:true})
  const enter=async(p,name)=>{
    await p.locator('#strategic-atlas .atlas-region:visible').first().waitFor()
    assert.equal(await p.locator('#strategic-atlas .atlas-region:visible').count(),4)
    await p.getByRole('button',{name:'Choose a charter',exact:true}).press('Enter')
    await p.locator('#deck-charter-name').fill(name);await p.locator('#deck-merchant').check()
  }
  const sign=async p=>{
    await p.locator('#deck-founder button[type=submit]').press('Enter')
    await p.locator('#deck-name').getByText('Harbour bearings').waitFor()
  }
  let desk=await open(1);await enter(desk,'Moorland Company')
  await desk.locator('#moor-found-open').press('Enter')
  const firstPort=await desk.locator('#deck-name').innerText()
  await desk.locator('#moor-next').press('Enter')
  assert.notEqual(await desk.locator('#deck-name').innerText(),firstPort)
  await desk.locator('#moor-prev').press('Enter')
  assert.equal(await desk.locator('#deck-name').innerText(),firstPort)
  await desk.locator('#deck-close').press('Enter')
  assert.equal(await desk.locator('#moor-found-open').evaluate(b=>b===document.activeElement),true)
  await sign(desk)
  for(const t of [5,6]){
    await desk.locator('#deck-nav').press('Enter')
    await desk.getByRole('button',{name:/Scout a landing/}).press('Enter')
    await desk.locator('#deck-action').press('Enter');await desk.locator('#deck-action').getByText('Withdraw order').waitFor()
    await reach(1,t)
  }
  const incumbent=await view(1);assert.deepEqual(incumbent.me.supplied,[24,35])
  let phone=await open(0);await enter(phone,'Blue Tern')
  let pane=phone.locator('#deck-context')
  const cycle=async(p,target)=>{
    for(let i=0;i<6;i++){
      if(await p.locator('#deck-name').innerText()===target)return
      await p.locator('#moor-next').tap()
    }
    throw Error('Missing survey port: '+target)
  }
  await phone.locator('#moor-found-open').tap()
  await pane.locator('#deck-name').getByText('Sunport').waitFor()
  await cycle(phone,'Hearth Quay')
  await pane.locator('#deck-detail').getByText(/0 open landings.*2 held.*file challenge T8 for T9/).waitFor()
  await phone.locator('#coast-canvas[data-mooring="0"]').waitFor()
  for(const el of await phone.locator('#moor-dial button').all()){
    const b=await el.boundingBox();assert.ok(b&&b.height>=44&&b.width>=44&&b.x>=0&&b.x+b.width<=390)
  }
  await phone.screenshot({path:path.join(out,'first-port-phone.png')})
  await phone.locator('#deck-close').tap()
  assert.equal(await phone.locator('#deck-charter-name').inputValue(),'Blue Tern')
  assert.match(await phone.locator('#moor-found-open').innerText(),/Sunport/)
  assert.deepEqual(await view(1),incumbent)
  await phone.locator('#moor-found-open').tap();await cycle(phone,'Briar Quay')
  await phone.locator('#moor-use').tap()
  await phone.locator('#moor-found-open').getByText(/Briar Quay/).waitFor()
  await sign(phone)
  assert.equal((await view(0)).me.mooring,20)
  // Confirm the actual finger target, not just a visible label under another button.
  let log=phone.locator('#deck-ledger')
  assert.equal(await log.evaluate(b=>{const r=b.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===b}),true)
  const freight=async()=>{
    await phone.locator('#deck-nav').tap()
    await phone.locator('#footing-choices').getByRole('button',{name:/Carry rose salt/}).tap()
    await phone.locator('#march-slip').getByRole('button',{name:/Well & barge/}).tap()
    await phone.locator('#march-slip .march-file').tap()
    await phone.locator('#march-slip .march-file').getByText('Withdraw order').waitFor()
  }
  await freight()
  const underway=await reach(0,7);assert.equal(underway.interregions.own.cargo.course,'barge')
  await close(0);await close(1);await restart();desk=await open(1);await reach(1,10)
  phone=await open(0);pane=phone.locator('#deck-context');log=phone.locator('#deck-ledger');const returned=await view(0)
  assert.equal(returned.me.seat,underway.me.seat);assert.equal(returned.me.mooring,20)
  assert.equal(returned.interregions.own.receipt.result,'sold');assert.equal(returned.interregions.own.receipt.tide,10)
  await phone.locator('#deck-name').getByText('Galehaven Smokehouse').waitFor()
  assert.equal(await phone.locator('#moor-dial').isVisible(),false)
  assert.equal(await phone.locator('#deck-founder').isVisible(),false)
  await phone.setViewportSize({width:1100,height:740});await phone.waitForTimeout(250)
  await phone.screenshot({path:path.join(out,'first-sale-return.png')})
  await phone.setViewportSize({width:390,height:844})
  await freight();const queued=await view(0)
  await phone.locator('#deck-nav').tap();await phone.locator('#moor-open').tap()
  await cycle(phone,'Hearth Quay');await pane.locator('#deck-detail').getByText(/withdraws your filed order/).waitFor()
  await phone.locator('#deck-close').tap();assert.deepEqual(await view(0),queued)
  await phone.locator('#moor-open').tap();await cycle(phone,'Hearth Quay')
  await phone.locator('#moor-use').getByText('Move · 1 store').tap()
  await pane.locator('#deck-name').getByText('Harbour bearings').waitFor()
  const moved=await view(0);assert.equal(moved.me.mooring,0);assert.equal(moved.me.order,null)
  assert.equal(moved.me.stores,queued.me.stores-1);assert.equal(moved.interregions.own.credit,returned.interregions.own.credit)
  await phone.locator('#footing-choices').getByRole('button',{name:/Challenge Alder Weald/}).tap()
  await phone.locator('#deck-action').tap();await phone.locator('#deck-action').getByText('Withdraw order').waitFor()
  const landed=await reach(0,11);assert.ok(landed.me.supplied.includes(35))
  await phone.locator('#deck-detail').getByText(/Supplied.*Taken T11/).waitFor()
  await log.tap();await phone.locator('#back-bridge').press('Enter')
  await phone.locator('#coast-canvas').evaluate(canvas=>{
    const extension=canvas.getContext('webgl2').getExtension('WEBGL_lose_context')
    if(!extension)throw Error('Cannot exercise the WebGL fallback in this browser')
    extension.loseContext()
  })
  await phone.locator('#voyage').waitFor({state:'hidden'})
  await phone.locator('#realm #title').getByText('Blue Tern').waitFor()
  await phone.locator('#refresh').press('Enter')
  assert.equal((await view(0)).owners[35],landed.me.seat)
  console.log('Fresh keyboard captain took two Alder holdings. Fresh touch captain scouted occupied Hearth Quay, chose Briar Quay, sold salt at T10 for '+returned.interregions.own.receipt.amount+' credits, then moved for one store and took supplied Alder Weald at T11. Cold return, cancellation, touch logbook and WebGL-loss ledger passed.')
}

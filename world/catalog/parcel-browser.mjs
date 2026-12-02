import assert from 'node:assert/strict'
import path from 'node:path'

export async function parcelRehearsal({pages,out,open,stop,url,timeAt}){
  const state=async p=>await (await p.context().request.get(url()+'/state')).json()
  const desk=p=>p.locator('#jungle-slip')
  const region=async p=>{
    if(!await p.locator('#deck-jungle').isVisible())await p.locator('#region-index').click()
    await p.locator('#deck-jungle').click()
  }
  const stage=p=>desk(p).locator('.parcel-inspect')
  const seal=p=>desk(p).locator('.booking-confirm')
  async function advance(){
    const before=await state(pages[0]);timeAt(before.due+1)
    for(const p of pages){
      if(await p.locator('#deck-refresh').isVisible()){
        await p.locator('#deck-refresh').press('Enter');await p.locator('#deck-age').getByText('Tide '+(before.tide+1),{exact:true}).waitFor()
      }else{
        await p.locator('#refresh').press('Enter');await p.locator('#clock').getByText(new RegExp('^Tide '+(before.tide+1)+' ')).waitFor()
      }
    }
  }
  for(const [i,p] of pages.entries()){
    await p.setViewportSize({width:390,height:844});await p.goto(url());await p.locator('.bridge-ready').waitFor()
    await p.locator('#deck-found').tap();await p.locator('#deck-charter-name').fill(i?'Sedge Hand':'Crownleaf Hand')
    await p.locator('#deck-merchant').check();await p.locator('#deck-founder button[type=submit]').tap()
    await p.locator('#footing-choices button').first().waitFor();await region(p)
    if(i)await desk(p).getByRole('button',{name:'Visit Sedge House'}).tap()
    assert.equal(await stage(p).isVisible(),false)
    await desk(p).locator('.reed-file').press('Enter');await seal(p).press('Enter')
    await desk(p).getByText('Withdraw order',{exact:true}).waitFor()
  }
  await advance()
  for(const p of pages){
    await stage(p).press('Enter')
    const outlets=desk(p).locator('.parcel-outlets')
    assert.equal(await outlets.getByRole('button').count(),2)
    await outlets.locator('[data-outlet=loft]').tap();await seal(p).waitFor()
    assert.equal(await desk(p).locator('.jungle-choices [data-key=seine]').getAttribute('aria-pressed'),'true')
    assert.equal((await state(p)).me.order,null)
    await p.keyboard.press('Escape')
    assert.equal(await outlets.locator('[data-outlet=loft]').evaluate(b=>b===document.activeElement),true,await p.evaluate(()=>[document.activeElement.outerHTML.slice(0,180),document.querySelector('#jungle-slip').outerHTML.slice(0,180)].join(' / ')))
    await p.keyboard.press('Escape')
    assert.equal((await state(p)).interregions.own.braid.coils,1)
    await stage(p).tap();await outlets.locator('[data-outlet=loft]').tap();await seal(p).tap()
    await desk(p).getByText('Withdraw order',{exact:true}).waitFor()
    assert.equal((await state(p)).interregions.own.cargo,null)
  }
  await advance()
  const states=await Promise.all(pages.map(state))
  const winner=states.findIndex(v=>v.interregions.own.cargo?.course==='seine')
  assert.ok(winner>=0);const ship=pages[winner],work=pages[1-winner]
  const lost=states[1-winner].interregions.own
  assert.equal(lost.reedReceipt.result,'missed');assert.equal(lost.cargo,null);assert.equal(lost.braid.coils,1)
  assert.equal(states[winner].interregions.own.braid,undefined)
  await stage(work).tap()
  const tray=desk(work).locator('.parcel-tray')
  await tray.getByText('Net boat underway').waitFor();assert.ok(await tray.locator('[data-outlet=loft]').isDisabled())
  await tray.getByText(/Workshop stock/).waitFor()
  for(const b of await tray.locator('button').all()){
    const rect=await b.boundingBox();assert.ok(rect&&rect.height>=44&&rect.x>=0&&rect.x+rect.width<=390&&rect.y+rect.height<=844,JSON.stringify(rect))
  }
  await work.screenshot({path:path.join(out,'workshop-outlets.png')})
  await tray.locator('[data-outlet=winch]').press('Enter');await seal(work).press('Enter')
  await desk(work).getByText('Withdraw order',{exact:true}).waitFor()
  await advance()
  for(const p of pages)await p.goto('about:blank')
  await stop();await open('first')
  for(const p of pages){await p.goto(url());await p.locator('.bridge-ready').waitFor();await region(p)}
  await stage(ship).tap()
  await desk(ship).locator('.parcel-tray').getByText(/Marsh Net Loft · T8/).waitFor()
  assert.equal(await desk(ship).locator('.parcel-outlets button:visible').count(),0)
  await ship.screenshot({path:path.join(out,'net-boat-manifest.png')})
  await ship.locator('#coast-canvas').evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  const log=ship.locator('#jungle-ledger')
  await log.getByRole('button',{name:'Visit Kingfisher Bend'}).press('Enter')
  await log.locator('.parcel-inspect').press('Enter')
  await log.locator('.parcel-tray').getByText(/Marsh Net Loft · T8/).waitFor()
  assert.equal((await state(ship)).interregions.own.cargo.at,'bend')
  assert.equal((await state(work)).interregions.own.cargo.course,'chute')
  await advance()
  for(const [p,pay] of [[ship,1],[work,2]]){
    const own=(await state(p)).interregions.own
    assert.equal(own.credit,pay);assert.equal(own.cargo,null);assert.equal(own.braid,undefined)
    assert.equal(own.reedReceipt.result,'delivered')
  }
  const v=await state(work);assert.equal(v.interregions.jungle.rack,1)
  console.log('Two coils tendered to the single Marsh frame. One boat loaded on T6; the other commission stayed at its loom and switched to Alder. Both recovered at T7; T8 paid one and two credits respectively, one Alder rack occupied.',out)
}

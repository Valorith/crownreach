import assert from 'node:assert/strict'
import path from 'node:path'
import {openCatalog} from './store.mjs'
import {markIds,marks} from '../item-marks.js'

// Recreate the previous pitch definition in an isolated register before the first coast is pinned.
export async function seedEarlierRegister(directory){
  const db=openCatalog(path.join(directory,'register.sqlite'))
  try{
    const item={...db.snapshot().items.pitch,icon:'keg'}
    db.change({action:'draft',id:item.id,revision:1,item});db.change({action:'activate',id:item.id,revision:2})
  }finally{db.close()}
}
export async function markRehearsal({admin,player,normal,out,open,stop,url,timeAt}){
  const read=async()=>(await (await normal.request.get(url()+'/state')).json())
  async function region(button){if(!await player.locator(button).isVisible())await player.locator('#region-index').click();await player.locator(button).click()}
  async function reopen(name){await player.goto('about:blank');await stop();await open(name);await player.goto(url());await player.locator('.bridge-ready').waitFor()}
  async function advance(){
    const v=await read();timeAt(v.due+1);await player.locator('#deck-refresh').click()
    await player.locator('#deck-age').getByText('Tide '+(v.tide+1),{exact:true}).waitFor();return read()
  }
  await admin.locator('#search').fill('pitch');await admin.locator('#shelf button').click()
  assert.equal(await admin.locator('#mark-name').innerText(),'Storage keg')
  await admin.locator('#mark-picker summary').press('Enter')
  const buttons=admin.locator('#icons button')
  assert.equal(await buttons.count(),markIds.length)
  for(const key of markIds){
    const b=admin.getByRole('button',{name:'Use '+marks[key].name+' mark',exact:true})
    assert.ok(await b.isVisible());const hit=await b.boundingBox(),icon=await b.locator('svg').boundingBox()
    assert.ok(hit.height>=44&&hit.width>=44&&icon.width>=24&&icon.width<=32)
  }
  await admin.getByRole('button',{name:'Use Rimepine pitch mark',exact:true}).press('Enter')
  await admin.locator('#label').fill('Kiln-drawn pitch');await admin.locator('#save').click()
  await admin.getByText('Draft saved.',{exact:true}).waitFor();await admin.locator('#activate').click();await admin.locator('#confirm').click()
  await admin.getByText('Activated for newly created fixture worlds.').waitFor()
  await admin.locator('#mark-picker summary').press('Enter')
  await admin.locator('#icons').locator('..').screenshot({path:path.join(out,'makers-marks.png')})
  await admin.setViewportSize({width:390,height:844})
  const edge=admin.getByRole('button',{name:'Use Canvas hall mark',exact:true})
  await edge.focus();assert.ok(await edge.evaluate(b=>b===document.activeElement&&b.getBoundingClientRect().right<=innerWidth))
  assert.equal(await admin.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
  assert.equal((await read()).interregions.itemEdition.items.pitch.icon,'keg')
  await reopen('second');await player.locator('#deck-found').click();await player.locator('#deck-charter-name').fill('Pitch Carver')
  await player.locator('#deck-merchant').check();await player.locator('#deck-founder button[type=submit]').click()
  await player.locator('#footing-choices button').first().waitFor();await region('#deck-winter')
  const desk=player.locator('#winter-slip'),stock=desk.locator('.winter-terms'),cargo=desk.locator('.winter-status')
  await stock.getByText(/Kiln-drawn pitch × [12]/).waitFor()
  const mark=await stock.locator('[data-mark=resin]').innerHTML()
  await desk.locator('.winter-courses').getByRole('button',{name:/Lee cutter/}).click()
  await desk.locator('.winter-file').press('Enter');await desk.locator('.booking-confirm').press('Enter');await desk.getByText('Withdraw pitch run',{exact:true}).waitFor()
  let v=await advance();assert.equal(v.interregions.own.cargo?.good,'pitch')
  await cargo.getByText(/Kiln-drawn pitch.*1 aboard/).waitFor()
  await reopen('second');await region('#deck-winter');await cargo.getByText(/1 aboard/).waitFor()
  assert.equal(await cargo.locator('svg').innerHTML(),mark)
  for(let i=0;i<5&&v.interregions.own.cargo;i++)v=await advance()
  assert.equal(v.interregions.own.winterReceipt.result,'delivered')
  assert.equal(v.interregions.own.winterReceipt.amount,1);assert.equal(v.tide,8)
  await desk.getByRole('button',{name:'Visit Marsh Net Loft'}).click()
  await player.locator('#berth-slip .berth-key').press('Enter')
  const row=player.locator('#berth-slip .loft-terms small')
  const pitchIcon=row.locator('[data-mark=resin]')
  await pitchIcon.waitFor();assert.equal((await pitchIcon.boundingBox()).width,24)
  assert.deepEqual(await row.locator('[data-mark]').evaluateAll(nodes=>nodes.map(n=>n.dataset.mark)),['resin','net','fish'])
  await player.screenshot({path:path.join(out,'pitch-and-net-loft.png')})
  await player.setViewportSize({width:390,height:844});await region('#deck-jungle')
  await player.locator('#jungle-slip .supply-count [data-mark=bast]').waitFor()
  await player.locator('#jungle-slip .item-plate [data-mark=coil]').waitFor()
  assert.equal(await player.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
  await player.screenshot({path:path.join(out,'crownleaf-loom-phone.png')})
  await player.locator('#coast-canvas').evaluate(canvas=>canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  await player.locator('#jungle-ledger .supply-count [data-mark=bast]').waitFor()
  await reopen('first');assert.equal((await read()).interregions.itemEdition.items.pitch.icon,'keg')
  console.log(JSON.stringify({marks:markIds.length,groups:new Set(Object.values(marks).map(m=>m.group)).size,receipt:v.interregions.own.winterReceipt,images:out}))
}

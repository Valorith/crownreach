import assert from 'node:assert/strict'
import path from 'node:path'

export async function freightRehearsal({admin,player,normal,out,open,stop,url,timeAt,approve}){
  const desk=player.locator('#march-slip')
  const read=async()=>(await(await normal.request.get(url()+'/state')).json())
  async function enter(name){
    await player.goto(url());await player.locator('.bridge-ready').waitFor()
    await player.locator('#deck-found').click();await player.locator('#deck-charter-name').fill(name)
    await player.locator('#deck-merchant').check();await player.locator('#deck-founder button[type=submit]').click()
    await player.waitForFunction(()=>!document.querySelector('#deck-founder')?.getClientRects().length)
  }
  async function stall(){
    if(!await player.locator('#deck-march').isVisible())await player.locator('#region-index').click()
    await player.locator('#deck-march').click();await desk.waitFor()
  }
  async function book(){
    await desk.getByRole('button',{name:/Well & barge/}).click()
    await desk.getByText('2 stores on loading',{exact:true}).waitFor()
    await desk.locator('.march-file').click();await desk.getByRole('button',{name:'Withdraw order'}).waitFor()
    return (await read()).me.order
  }
  async function reopen(name){
    await player.goto('about:blank');await stop();await open(name)
  }
  async function tide(){
    timeAt((await read()).due+1);await player.locator('#deck-refresh').click()
    return read()
  }
  await enter('Original Pan');await stall()
  const oldOrder=await book()
  assert.equal(oldOrder.good,undefined)
  await admin.getByRole('button',{name:/New definition/}).click()
  await admin.locator('#key').fill('juniper-cure');await admin.locator('#label').fill('Juniper cure')
  await admin.locator('#mark-picker summary').press('Enter')
  await admin.getByRole('button',{name:'Use Juniper cure mark',exact:true}).click()
  await admin.locator('#pattern').selectOption('ochre-cure')
  await admin.locator('#supplier').selectOption('rose');await admin.locator('#outlet').selectOption('market')
  await admin.locator('#bid-limit').fill('4');await admin.locator('#save').click()
  await admin.getByText('Draft saved.',{exact:true}).waitFor()
  assert.equal((await normal.request.get(url()+'/catalog/items')).status(),403)
  assert.equal((await read()).interregions.itemEdition.items['juniper-cure'],undefined)
  await admin.locator('#activate').click();await admin.locator('#confirm').click()
  await admin.getByText('Activated for newly created fixture worlds.').waitFor()
  await admin.locator('#models canvas[data-triangles]').waitFor()
  await admin.screenshot({fullPage:true,path:path.join(out,'juniper-contract.png')})
  assert.deepEqual((await read()).me.order,oldOrder)
  await reopen('second');await enter('Juniper Carrier');await stall()
  const docket=desk.locator('.salt-docket')
  await docket.locator('span').getByText('Juniper cure',{exact:false}).first().waitFor()
  assert.equal(await docket.getAttribute('data-item-id'),'juniper-cure')
  const mark=await docket.locator('svg').first().innerHTML()
  await docket.getByText(/Bid now.*4/).waitFor()
  await desk.getByRole('button',{name:'Visit Fennec Pans'}).click()
  await docket.getByText(/Bid now.*5/).waitFor();assert.equal(await docket.getAttribute('data-item-id'),'salt')
  await desk.getByRole('button',{name:'Visit Rose Steps'}).click()
  await desk.getByRole('button',{name:/Well & barge/}).click()
  await desk.getByText('2 stores on loading',{exact:true}).waitFor()
  await player.screenshot({path:path.join(out,'juniper-booking.png')})
  await desk.locator('.march-file').press('Enter')
  await desk.getByRole('button',{name:'Withdraw order'}).waitFor()
  let state=await read();assert.equal(state.me.order.good,'juniper-cure')
  state=await tide();assert.equal(state.interregions.own.cargo.good,'juniper-cure')
  const manifest=desk.locator('.catalog-manifest[data-item-id="juniper-cure"]')
  await manifest.getByText(/Juniper cure.*1 load aboard/).waitFor()
  assert.equal(await manifest.locator('svg').innerHTML(),mark)
  state=await tide();assert.equal(state.interregions.own.cargo.at,'well')
  state=await tide();assert.equal(state.interregions.own.cargo.at,'slip')
  const saved=state.interregions.own
  await reopen('second');await player.goto(url());await player.locator('.bridge-ready').waitFor();await stall()
  assert.deepEqual((await read()).interregions.own,saved);await manifest.waitFor()
  await player.screenshot({path:path.join(out,'juniper-in-transit.png')})
  await admin.goto(url()+'/catalog/access');await admin.getByRole('button',{name:'Request access'}).click()
  const code=(await admin.getByText(/At the terminal/).textContent()).match(/[a-f0-9]{8}$/)[0]
  assert.ok(approve(code));await admin.getByRole('link',{name:/Open register/}).click()
  await admin.locator('#search').fill('juniper-cure');await admin.locator('#shelf button').click()
  await admin.getByRole('button',{name:'Retire',exact:true}).click();await admin.locator('#confirm').click()
  await admin.getByText('Retired from future fixture worlds. ID retained.').waitFor()
  state=await tide()
  const sale=state.interregions.own.receipt
  assert.equal(sale.result,'sold');assert.equal(sale.good,'juniper-cure');assert.equal(sale.amount,4)
  assert.equal(state.interregions.own.credit,4);assert.equal(state.tide,8)
  await desk.locator('.march-moving').getByText(/Juniper cure sold for 4/).waitFor()
  await desk.getByRole('button',{name:'Visit paid landing'}).click()
  await player.locator('#deck-name').getByText(/Galehaven/).waitFor()
  await desk.locator('.march-moving').getByText(/Juniper cure sold for 4/).waitFor()
  await player.screenshot({path:path.join(out,'juniper-sale.png')})
  assert.deepEqual((await read()).interregions.own,state.interregions.own)
  const cured=state.interregions.regions[0].cured
  state=await tide();assert.equal(state.interregions.own.credit,4);assert.equal(state.interregions.regions[0].cured,cured+1)
  await reopen('first');const original=await read()
  assert.equal(original.me.name,'Original Pan');assert.equal(original.interregions.own.receipt.good,'salt')
  assert.equal(original.interregions.own.receipt.amount,5)
  await reopen('third');assert.equal((await read()).interregions.itemEdition.items['juniper-cure'],undefined)
  console.log(JSON.stringify({sale,savedAt:saved.cargo.at,originalPaid:original.interregions.own.receipt.amount,images:out}))
}

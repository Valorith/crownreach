import assert from 'node:assert/strict'
import path from 'node:path'

export async function worksRehearsal({admin,player,normal,out,open,stop,url,timeAt,approve,period=30000}){
  const name='Sailmakers’ Hall',id='sailmakers-hall'
  const read=async()=>(await(await normal.request.get(url()+'/state')).json())
  const works=player.locator('#estate-rack'),desk=player.locator('#march-slip')
  async function authorise(){
    await admin.goto(url()+'/catalog/access');await admin.getByRole('button',{name:'Request access'}).click()
    const code=(await admin.getByText(/At the terminal/).textContent()).match(/[a-f0-9]{8}$/)[0]
    assert.ok(approve(code));await admin.getByRole('link',{name:/Open register/}).click()
  }
  async function reopen(coast){
    await player.goto('about:blank');await admin.goto('about:blank');await stop();await open(coast)
  }
  async function chart(){await player.goto(url());await player.locator('.bridge-ready').waitFor()}
  async function march(){
    if(!await player.locator('#deck-march').isVisible())await player.locator('#region-index').click()
    await player.locator('#deck-march').click();await desk.waitFor()
  }
  async function parcel(){
    await march();await desk.getByRole('button',{name:'Visit Galehaven Smokehouse'}).click()
    await desk.getByRole('button',{name:'Visit Amber Dye Gardens'}).click()
    await player.locator('#deck-name').getByText('Amber Dye Gardens',{exact:true}).waitFor()
  }
  async function captureStage(filename){
    await player.locator('#deck-close').press('Enter')
    await player.locator('#deck-plus').click();await player.locator('#deck-plus').click()
    await player.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
    await player.screenshot({path:path.join(out,filename)})
  }
  async function reach(tide){
    const v=await read();assert.ok(tide>v.tide)
    timeAt(v.due+period*(tide-v.tide-1)+1);await player.locator('#deck-refresh').click()
    await player.locator('#deck-age').getByText('Tide '+tide,{exact:true}).waitFor()
    const result=await read();assert.equal(result.tide,tide);return result
  }
  async function book(pan){
    await march();await desk.getByRole('button',{name:'Visit '+pan}).click()
    await desk.getByRole('button',{name:/Well & barge/}).click();await desk.locator('.march-file').click()
    await desk.getByRole('button',{name:'Withdraw order'}).waitFor()
  }
  await admin.locator('#search').fill('reedbank-rack');await admin.locator('#shelf button').press('Enter')
  await admin.locator('#models canvas[data-parcel="48"][data-triangles]').nth(1).waitFor()
  assert.match(await admin.locator('#models').innerText(),/Roofed salt loft/)
  await admin.getByRole('button',{name:/New definition/}).click();await admin.locator('#key').fill(id)
  await admin.locator('#label').fill(name);await admin.locator('#kind').selectOption('structure')
  await admin.setViewportSize({width:390,height:844})
  await admin.locator('#mark-picker summary').press('Enter')
  await admin.getByRole('button',{name:'Use Market stall mark',exact:true}).tap()
  assert.ok(await admin.locator('#mark-picker summary').evaluate(b=>b===document.activeElement))
  await admin.locator('#built').selectOption('sail-rack');await admin.locator('#upgrade').selectOption('sail-rack')
  await admin.getByText('Choose a different model for the upgrade, or select Single stage.').waitFor()
  assert.ok(await admin.locator('#save').isDisabled()&&await admin.locator('#activate').isDisabled())
  await admin.locator('#save').scrollIntoViewIfNeeded()
  await admin.screenshot({path:path.join(out,'duplicate-stage-390.png')})
  const register=async()=>(await(await admin.request.get(url()+'/catalog/items')).json())
  const unchanged=await register()
  const invalid={id,type:'structure',label:name,icon:'awning',footprint:1,stages:['sail-rack','sail-rack']}
  const denied=await admin.request.post(url()+'/catalog/items',{headers:{Origin:url()},data:{action:'draft',id,revision:0,item:invalid}})
  assert.ok(!denied.ok());assert.match((await denied.json()).error,/different model for the upgrade/)
  assert.deepEqual(await register(),unchanged)
  await admin.locator('#site').selectOption('reedbank-public-rack')
  await admin.locator('#models canvas[data-triangles][data-parcel="48"]').nth(1).waitFor()
  assert.ok(await admin.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await admin.locator('#save').scrollIntoViewIfNeeded()
  await admin.screenshot({path:path.join(out,'parcel-proof-390.png')})
  await admin.locator('#save').tap()
  await admin.getByText('Draft saved.',{exact:true}).waitFor()
  assert.equal((await read()).interregions.itemEdition.items[id],undefined)
  assert.equal((await normal.request.post(url()+'/catalog/items',{headers:{Origin:url()},data:{action:'activate',id,revision:1}})).status(),403)
  await admin.locator('#activate').click();await admin.locator('#confirm').click()
  await admin.getByText('Activated for newly created fixture worlds.').waitFor()
  await admin.locator('#models canvas[data-triangles]').nth(1).waitFor()
  const triangles=await admin.locator('#models canvas').evaluateAll(cs=>cs.map(c=>Number(c.dataset.triangles)))
  assert.ok(triangles[1]>triangles[0]&&triangles[0]>0)
  await admin.setViewportSize({width:1080,height:860})
  await admin.screenshot({fullPage:true,path:path.join(out,'registered-parcel.png')})
  assert.equal((await read()).interregions.itemEdition.items[id],undefined)
  const clash='rival-sail-yard'
  await admin.locator('#create').press('Enter');await admin.locator('#key').fill(clash)
  await admin.locator('#label').fill('Rival sail yard');await admin.locator('#kind').selectOption('structure')
  await admin.locator('#site').selectOption('reedbank-public-rack')
  await admin.locator('#save').press('Enter');await admin.getByText('Draft saved.',{exact:true}).waitFor()
  await admin.getByText(/Activation blocked by Sailmakers/).waitFor()
  assert.ok(await admin.locator('#activate').isDisabled())
  assert.equal((await register()).items.find(r=>r.id===clash).active,null)
  assert.equal((await normal.request.get(url()+'/catalog/editor.js')).status(),403)
  await reopen('second');await chart()
  await player.locator('#deck-found').click();await player.locator('#deck-charter-name').fill('Linen Wharf')
  await player.locator('#deck-merchant').check();await player.locator('#deck-founder button[type=submit]').click()
  await player.locator('#footing-choices button').first().waitFor()
  await book('Rose Steps');let v=await reach(8)
  assert.equal(v.interregions.own.receipt.amount,5)
  await parcel()
  await works.getByRole('button',{name:/Build drying floor/}).waitFor()
  await works.getByRole('button',{name:'Build '+name,exact:false}).press('Enter')
  await works.getByRole('button',{name:'Withdraw construction'}).waitFor()
  assert.deepEqual((await read()).me.order,{type:'ward-build',region:'ochre',tile:48,structure:id,level:1})
  v=await reach(9);assert.equal(v.interregions.regions[0].wardItem,id)
  assert.equal(v.interregions.own.credit,4);assert.equal(v.interregions.regions[0].capacity,5)
  await works.getByText(/Sail trestles/).waitFor()
  await works.locator('.ward-stage [data-mark=trestles]').waitFor()
  assert.equal(await works.getByRole('button',{name:/Roof/}).isEnabled(),false)
  await captureStage('settled-trestles.png')
  await book('Fennec Pans');v=await reach(13);assert.equal(v.interregions.own.receipt.result,'sold')
  await parcel()
  await works.getByRole('button',{name:'Roof '+name,exact:false}).click()
  await works.getByRole('button',{name:'Withdraw construction'}).waitFor()
  const filed=(await read()).me.order
  assert.equal(filed.structure,id);assert.equal(filed.level,2)
  await authorise();await admin.locator('#search').fill(id);await admin.locator('#shelf button').click()
  await admin.getByRole('button',{name:'Retire',exact:true}).click();await admin.locator('#confirm').click()
  await admin.getByText('Retired from future fixture worlds. ID retained.').waitFor()
  await reopen('second');await chart();assert.deepEqual((await read()).me.order,filed)
  v=await reach(14);await parcel()
  assert.equal(v.interregions.own.wardReceipt.accepted,true);assert.equal(v.interregions.regions[0].uplandRack,2)
  assert.equal(v.interregions.regions[0].capacity,7)
  await works.locator('.ward-stage [data-mark=canvasHall]').waitFor()
  await works.getByText(/Canvas hall/).waitFor();await works.locator('.item-plate').getByText(name).waitFor()
  await captureStage('settled-canvas-hall.png')
  const credit=v.interregions.own.credit
  await reopen('second');v=await read();assert.equal(v.me.name,'Linen Wharf')
  assert.equal(v.interregions.regions[0].wardItem,id);assert.equal(v.interregions.regions[0].uplandRack,2)
  assert.equal(v.interregions.own.credit,credit);assert.equal(v.me.order,null)
  await reopen('third');const future=await read()
  assert.equal(future.interregions.itemEdition.items[id],undefined);assert.ok(future.interregions.itemEdition.items['reedbank-rack'])
  const edition=v.interregions.itemEdition
  console.log(JSON.stringify({tile:48,structure:id,pinned:v.interregions.itemEdition.edition,triangles,capacity:7,credit,images:out}))
  return edition
}

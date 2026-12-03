import assert from 'node:assert/strict'
import path from 'node:path'

export async function millRehearsal({keeper,visitor,open,stop,url,timeAt,out}){
  const read=async page=>(await(await page.context().request.get(url()+'/state')).json())
  const plan=keeper.locator('#estate-granary'),fit=plan.locator('.mill-plan')
  async function found(page,name){
    await page.goto(url());await page.locator('#deck-found').press('Enter')
    await page.locator('#deck-charter-name').fill(name);await page.locator('#deck-merchant').check()
    await page.locator('#deck-founder button[type=submit]').press('Enter')
    await page.locator('#footing-choices button').first().waitFor()
  }
  async function tide(){
    const v=await read(keeper);timeAt(v.due)
    await keeper.locator('#deck-refresh').press('Enter')
    await keeper.locator('#deck-age').getByText('Tide '+(v.tide+1),{exact:true}).waitFor()
  }
  async function estate(){
    await keeper.locator('#deck-nav').press('Enter');await keeper.locator('#granary-survey').press('Enter')
    await plan.locator(':scope > summary').waitFor()
  }
  async function submit(page,button){
    const accepted=page.waitForResponse(r=>new URL(r.url()).pathname==='/orders'&&r.request().method()==='POST')
    await button.press('Enter');assert.equal((await accepted).status(),200)
  }
  const results=[]
  for(const specialize of [false,true]){
    const book=specialize?'mill':'first'
    if(specialize){await stop();await open(book)}
    await keeper.setViewportSize({width:1040,height:720})
    await found(keeper,'Alder Roadkeeper')
    await keeper.locator('#deck-ledger').press('Enter')
    if(await keeper.locator('#works-mode').getAttribute('aria-pressed')==='true')await keeper.locator('#works-mode').press('Enter')
    if(!await keeper.locator('#target').isVisible())await keeper.locator('#packet-mode').click()
    await keeper.locator('#target').selectOption('35');await keeper.locator('#effort').selectOption('1')
    await keeper.locator('#policy').selectOption('harvest');await submit(keeper,keeper.locator('#send'))
    await keeper.locator('#back-bridge').click();await tide();await estate()
    await submit(keeper,plan.getByRole('button',{name:'Build · 5 stores'}));await tide()
    assert.equal((await read(keeper)).houses.sites[0].stock,1)
    await found(visitor,'Late Packet')
    if(specialize){
      await keeper.setViewportSize({width:390,height:844});await estate()
      await fit.locator('summary').tap()
      const confirm=fit.getByRole('button',{name:'Confirm mill refit · 3 stores'})
      const b=await confirm.boundingBox();assert.ok(b.width>=44&&b.height>=44&&b.x>=0&&b.x+b.width<=390)
      assert.equal((await read(keeper)).me.order,null)
      const before=await read(visitor)
      await keeper.locator('#coast-canvas[data-granary-plot="35"]').waitFor()
      await keeper.screenshot({path:path.join(out,'phone-survey.png')})
      await submit(keeper,confirm);assert.deepEqual(await read(visitor),before)
      assert.equal((await read(keeper)).me.order.fitting,'packet-mill')
    }
    for(const p of [keeper,visitor])await p.goto('about:blank')
    await stop();await open(book)
    await keeper.setViewportSize({width:1040,height:720})
    const prior=await read(keeper);timeAt(prior.due)
    for(const p of [keeper,visitor]){await p.goto(url());await p.locator('.bridge-ready').waitFor()}
    const settled=await read(keeper),late=await read(visitor),site=settled.houses.sites[0]
    assert.equal(settled.tide,7);assert.equal(site.mill,specialize?36:undefined)
    assert.equal(late.houses.sites[0].stock,undefined)
    assert.equal(late.houses.sites[0].mill,site.mill)
    assert.equal(settled.relief.stock[36],Number(specialize))
    await estate()
    await keeper.locator('#deck-plus').click();await keeper.locator('#deck-close').click()
    await keeper.waitForTimeout(400)
    await keeper.screenshot({path:path.join(out,specialize?'t7-packet-mill.png':'t7-parish-granary.png')})
    if(specialize){
      const q=late.relief.quotes.find(q=>q.from===36);assert.ok(q)
      await visitor.setViewportSize({width:390,height:844})
      await visitor.locator('#deck-view').press('Enter')
      const places=visitor.getByRole('combobox',{name:'Select a place on the strategic map'})
      await places.selectOption('tile-35')
      const inspect=visitor.locator('#mill-freight')
      await inspect.waitFor()
      assert.equal(await visitor.locator('.paper-mill-road title').textContent(),'Packet mill to Tern Spice Gardens')
      await visitor.screenshot({path:path.join(out,'phone-chart.png')})
      await visitor.locator('#deck-view').press('Enter')
      await inspect.waitFor()
      const rect=await inspect.boundingBox();assert.ok(rect.width>=44&&rect.height>=44&&rect.x>=0&&rect.x+rect.width<=391)
      await inspect.tap()
      await visitor.locator('#packet-instrument').waitFor()
      assert.equal(await visitor.locator('#packet-freight-origin').inputValue(),'36')
      assert.equal((await read(visitor)).me.order,null)
      const keeperBefore=await read(keeper)
      await submit(visitor,visitor.locator('#deck-action'))
      assert.deepEqual(await read(keeper),keeperBefore)
      assert.equal((await read(visitor)).me.order.from,36)
      await tide()
      assert.equal((await read(visitor)).me.cargo.origin,36)
      while((await read(keeper)).tide<q.arrival)await tide()
      const paid=(await read(visitor)).me.lastDelivery
      assert.equal(paid.result,'delivered')
      assert.equal(paid.credited,3)
      assert.equal(paid.tide,q.arrival)
      await keeper.locator('#coast-canvas').evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
      if(!await keeper.locator('#works-site').isVisible())await keeper.locator('#works-mode').press('Enter')
      await keeper.locator('#works-site').selectOption('35')
      await keeper.locator('#works-name').getByText('Packet mill',{exact:true}).waitFor()
      assert.match(await keeper.locator('#works-use').innerText(),/Tern Spice Gardens/)
      results.push({arrival:q.arrival,paid:(await read(visitor)).me.lastDelivery})
    }else{
      await keeper.locator('#coast-canvas').evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
      if(!await keeper.locator('#works-site').isVisible())await keeper.locator('#works-mode').press('Enter')
      await keeper.locator('#works-site').selectOption('35')
      const controls=keeper.locator('#works-desk .mill-plan')
      await controls.locator('summary').press('Enter');await submit(keeper,controls.getByRole('button',{name:'Confirm mill refit · 3 stores'}))
      assert.equal((await read(keeper)).me.order.fitting,'packet-mill')
      await controls.locator('summary').press('Enter');await submit(keeper,controls.getByRole('button',{name:'Withdraw mill refit'}))
      assert.equal((await read(keeper)).me.order,null)
    }
    const modelTriangles=await keeper.evaluate(async ({site,tide})=>{
      const {estateGranary}=await import('/coast-mesh.js')
      const model=estateGranary(site,site.lastMilled===tide)
      const count=model.geometry.attributes.position.count/3
      model.geometry.dispose();model.material.dispose()
      return count
    },{site,tide:settled.tide})
    results.push({specialize,stores:settled.me.stores,grain:site.stock,rack:settled.relief.stock[36],modelTriangles})
    for(const p of [keeper,visitor])await p.goto('about:blank')
  }
  console.log(JSON.stringify(results))
}

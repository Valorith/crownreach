import assert from 'node:assert/strict'
import path from 'node:path'

export async function playRelief({browser,url,advance,elapse,output,errors}){
  // Actual local identities occupy the four founding crowns. The fifth human begins landless.
  for(let n=0;n<4;n++){
    const c=await browser.newContext()
    try{
      await c.request.get(url+'/state')
      const r=await c.request.post(url+'/found',{headers:{Origin:url},data:{name:'Founding house '+n}})
      assert.equal(r.status(),201)
    }finally{await c.close()}
  }
  const desktop=await browser.newContext({viewport:{width:1440,height:920}})
  let mobile
  try{
    const a=await desktop.newPage();a.on('pageerror',e=>errors.push(e.message))
    await a.goto(url);await a.getByLabel('Kingdom name').fill('The Lantern Guild')
    await a.getByRole('button',{name:'Take a charter'}).click()
    await a.locator('#packet-form:visible').waitFor()
    await a.getByLabel('Commission',{exact:true}).selectOption('4.3')
    await a.getByLabel('Loading quay').selectOption('65')
    const outer=a.getByRole('button',{name:/Outer waters/})
    await outer.focus();await a.keyboard.press('Enter')
    assert.match(await outer.innerText(),/Tide 7/)
    assert.match(await a.getByRole('button',{name:/Inside passage/}).innerText(),/Tide 8/)
    const submit=a.getByRole('button',{name:'File relief sailing'})
    await submit.focus();await a.keyboard.press('Enter')
    await a.getByRole('button',{name:'Sailing filed'}).waitFor()
    await a.reload();await a.getByRole('button',{name:'Sailing filed'}).waitFor()
    await a.screenshot({path:path.join(output,'01-passage-comparison.png')})
    advance(1);await a.locator('#refresh').click()
    await a.getByText(/One crate aboard at Pearl Light/).waitFor()
    const handset=await browser.newContext({storageState:await desktop.storageState(),viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
    try{
      const h=await handset.newPage();h.on('pageerror',e=>errors.push(e.message))
      await h.goto(url)
      await h.getByRole('link',{name:'Open manifest'}).tap()
      await h.getByRole('button',{name:/Inside passage/}).tap()
      const divert=h.getByRole('button',{name:'File diversion'})
      await divert.scrollIntoViewIfNeeded()
      assert.equal(await h.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
      await h.screenshot({path:path.join(output,'05-redirect-phone.png')})
      await divert.tap()
      await h.getByRole('button',{name:'Sailing filed'}).waitFor()
    }finally{await handset.close()}
    advance(1);await a.locator('#refresh').click()
    await a.getByText(/via Lantern coast/).waitFor()
    await a.screenshot({path:path.join(output,'04-packet-at-sea.png')})
    const state=await desktop.storageState()
    await desktop.close()
    elapse(3)
    mobile=await browser.newContext({storageState:state,viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
    const b=await mobile.newPage();b.on('pageerror',e=>errors.push(e.message))
    await b.goto(url);const delivered=b.locator('#packet-receipt')
    await delivered.getByText(/Tide 8.*Heather League.*\+3 stores.*\+2 service seals/).waitFor()
    const snap=await (await mobile.request.get(url+'/state')).json()
    assert.equal(snap.relief.cargo,null);assert.equal(snap.me.supplied.length,0);assert.equal(snap.me.stores,12)
    assert.equal(snap.relief.reserve[4],1)
    assert.equal(await b.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),true)
    await b.screenshot({path:path.join(output,'02-soundings-phone.png')})
    await b.getByRole('link',{name:'Open manifest'}).tap()
    assert.equal(await b.evaluate(()=>document.activeElement.id),'packet-desk')
    await b.screenshot({path:path.join(output,'03-delivery-phone.png')})
    await b.getByRole('button',{name:'Coastal orders'}).tap()
    await b.getByRole('button',{name:'Save tide orders'}).waitFor()
    await b.getByRole('button',{name:'Relief chart'}).tap();await delivered.waitFor()
    await b.reload();assert.match(await delivered.innerText(),/Tide 8.*\+2 service seals/)
    assert.equal((await (await mobile.request.get(url+'/state')).json()).relief.standing,2)
    console.log('Landless charter filed by keyboard; reloaded sealed book; redirected a loaded packet into sheltered water; returned on phone at tide 9 with one tide-8 receipt, 3 stores, 2 seals, bonded capacity 12. Captures:',output)
  }finally{
    await mobile?.close()
    if(browser.contexts().includes(desktop))await desktop.close()
  }
}

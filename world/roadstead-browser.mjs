import assert from 'node:assert/strict'
import path from 'node:path'

export async function playArticles({browser,url,advance,rebootWhileAway,signIn,output,errors}){
  const options={viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'}
  let context,page
  const state=async()=>(await (await context.request.get(url+'/state')).json())
  async function enter(cookies){
    context=await browser.newContext({...options,storageState:cookies})
    page=await context.newPage()
    page.setDefaultTimeout(7000)
    page.on('pageerror',e=>errors.push(e.message))
    if(signIn)await signIn(page,1)
    else await page.goto(url)
  }
  async function clock(tide){
    await page.locator('#refresh').click()
    await page.locator('#clock').getByText(new RegExp('^Tide '+tide+' ')).waitFor()
  }
  try{
    await enter()
    await page.getByText('Free merchant',{exact:true}).tap()
    await page.getByLabel('Kingdom name').fill('Tern Relief')
    await page.getByRole('button',{name:'Take a charter'}).tap()
    await page.locator('#bearing-act').filter({hasText:'Plot a sailing'}).tap()
    assert.match(await page.locator('#packet-terms').innerText(),/Alder Roads.*two stores and one order/)
    await page.locator('#bearing-act').filter({hasText:'File sailing'}).tap()
    await page.locator('#bearing-title').getByText('Filed for tide 5').waitFor()
    advance(3);await clock(7)
    const offer=await state()
    assert.equal(offer.diplomacy.offer.tile,68)
    await page.locator('#roadstead-act').waitFor()
    assert.match(await page.locator('#roadstead-note').innerText(),/2 stores and one tide order.*9.11/)
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    await page.locator('#map').evaluate(el=>el.scrollIntoView({block:'start'}))
    await page.screenshot({path:path.join(output,'pearl-pilotage-phone.png')})
    await page.locator('#roadstead-act').tap()
    await page.locator('#filed').getByText(/articles filed/i).waitFor({state:'attached'})
    await page.reload()
    await page.getByRole('button',{name:'Articles filed'}).waitFor()
    assert.ok(await page.locator('#roadstead-act').isDisabled())
    advance(1);await clock(8)
    await page.locator('#roadstead-act').filter({hasText:'Plot landing'}).tap()
    assert.equal(await page.locator('#target').inputValue(),'68')
    assert.equal(await page.locator('#effort').inputValue(),'2')
    assert.match(await page.locator('#quote').innerText(),/Strength 1 in the forecast surge/)
    assert.equal(await page.evaluate(()=>document.activeElement.id),'send')
    await page.keyboard.press('Enter')
    await page.locator('#filed').getByText(/Alder Roads/).waitFor()
    advance(1);await clock(9)
    const landed=await state()
    assert.equal(landed.owners[68],landed.me.seat)
    assert.ok(landed.me.supplied.includes(68))
    const saved=signIn?undefined:await context.storageState()
    await context.close();context=null
    await rebootWhileAway(3);await enter(saved)
    await clock(12)
    const expired=await state()
    assert.equal(expired.me.name,'Tern Relief')
    assert.equal(expired.owners[68],expired.me.seat)
    assert.ok(!expired.me.supplied.includes(68))
    assert.equal(expired.diplomacy.active,null)
    assert.equal(expired.diplomacy.offer,null)
    console.log('390px Chrome: real relief delivery T7, signed T8, supplied landing T9, cold return T12 held but unsupplied. Capture:',output)
    return expired.tide
  }finally{await context?.close()}
}

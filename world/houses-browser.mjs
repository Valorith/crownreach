import assert from 'node:assert/strict'
import path from 'node:path'

export async function playHouses({browser,url,advance,rebootWhileAway,output,errors}){
  const wide={viewport:{width:1440,height:920}},narrow={viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'}
  let parish,tern
  const pageFor=async ctx=>{const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(url);return p}
  const found=async(p,name)=>{await p.getByLabel('Kingdom name').fill(name);await p.getByRole('button',{name:'Take a charter'}).click();await p.locator('#realm:visible').waitFor()}
  try{
    tern=await browser.newContext(narrow)
    let b=await pageFor(tern);await found(b,'Crown of Tern')
    await b.getByRole('button',{name:'Storehouses'}).tap()
    await b.locator('#works-name').getByText('Crown granary').waitFor()
    assert.match(await b.locator('#works-location').innerText(),/protected capital/)
    for(let i=0;i<3;i++){
      const c=await browser.newContext()
      try{await c.request.get(url+'/state');assert.equal((await c.request.post(url+'/found',{headers:{Origin:url},data:{name:'Resident '+i}})).status(),201)}finally{await c.close()}
    }
    parish=await browser.newContext(wide)
    let a=await pageFor(parish);await found(a,'Alder Parish')
    await a.getByRole('button',{name:'Coastal orders'}).click()
    await a.locator('#target').selectOption('35');await a.locator('#policy').selectOption('harvest');await a.locator('#effort').selectOption('2')
    await a.locator('#send').click();await a.getByText('Orders saved for tide 5.').waitFor()
    advance(2);await a.reload()
    await a.getByRole('button',{name:'Storehouses'}).click()
    await a.locator('#map [data-id="35"]').click()
    await a.locator('#works-name').getByText('Parish granary').waitFor()
    assert.match(await a.locator('#works-price').innerText(),/5 stores/)
    assert.match(await a.locator('#works-range').innerText(),/Tern Spice Gardens/)
    const build=a.getByRole('button',{name:'File building charter'})
    await build.focus();await a.keyboard.press('Enter');await a.getByRole('button',{name:'Charter filed'}).waitFor()
    await a.reload();await a.getByRole('button',{name:'Charter filed'}).waitFor()
    const guest=await tern.request.get(url+'/state');assert.equal((await guest.json()).houses.sites.length,0)
    const ps=await parish.storageState(),ts=await tern.storageState()
    await parish.close();parish=null;await tern.close();tern=null
    await rebootWhileAway(3)
    parish=await browser.newContext({...wide,storageState:ps});tern=await browser.newContext({...narrow,storageState:ts})
    a=await pageFor(parish);b=await pageFor(tern)
    for(const p of [a,b])await p.locator('#home-grain-note').getByText(/T8 .*Alder Weald supplied Tern Spice Gardens for Crown of Tern/).waitFor()
    await a.locator('#home-grain-open').click()
    assert.match(await a.locator('#works-stock').innerText(),/1 \/ 3 barrels/)
    assert.equal(await a.locator('[data-house-mark="35"]').count(),1)
    await a.screenshot({path:path.join(output,'01-alder-parish-granary.png')})
    await b.locator('#home-grain-open').tap()
    assert.match(await b.locator('#works-stock').innerText(),/Operated by Alder Parish/)
    assert.doesNotMatch(await b.locator('#works-stock').innerText(),/barrels/)
    const jump=b.locator('#works-banner a')
    await b.locator('#works-banner').evaluate(el=>el.scrollIntoView({block:'start'}))
    const footprints=await b.locator('.grain-place').evaluateAll(labels=>labels.map(label=>{
      const {top,bottom,left,right}=label.getBoundingClientRect();return {top,bottom,left,right}
    }))
    assert.equal(footprints.length,2)
    const [left,right]=footprints
    assert.ok(left.bottom<=right.top||right.bottom<=left.top||left.right<=right.left||right.right<=left.left)
    await b.screenshot({path:path.join(output,'02-neighbouring-harvest-phone.png')})
    await jump.tap()
    assert.equal(await b.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
    await b.getByRole('button',{name:'Back to chart'}).tap()
    if(!await b.locator('#orders').isVisible())await b.getByRole('button',{name:'Coastal orders'}).tap()
    await b.locator('#target').selectOption('35');await b.locator('#effort').selectOption('3');await b.locator('#send').tap()
    await b.getByText('Orders saved for tide 10.').waitFor();advance(1);await b.reload()
    await b.getByRole('button',{name:'Storehouses'}).tap()
    await b.locator('#works-site').selectOption('35')
    assert.match(await b.locator('#works-price').innerText(),/Refit .* 3 stores/)
    await a.locator('#refresh').click()
    assert.equal((await (await parish.request.get(url+'/state')).json()).houses.sites.find(h=>h.tile===35).keeper,null)
    console.log('Tern inspected the protected capital option. Alder built on a real holding by keyboard. Both profiles closed across a server and SQLite restart; tide 8 funded Tern’s crop. On a 390 px touch screen Tern inspected the parish, captured it on tide 10 and could refit the shell for 3 stores. Captures:',output)
  }finally{await parish?.close();await tern?.close()}
}

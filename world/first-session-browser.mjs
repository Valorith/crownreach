import assert from 'node:assert/strict'
import path from 'node:path'

export async function playFirstSession({browser,url,advance,rebootWhileAway,output,errors,signIn,captureReturn}){
  const profiles=[],pages=[]
  const options=[{viewport:{width:1440,height:920}},{viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'}]
  async function enter(i,storageState){
    profiles[i]=await browser.newContext({...options[i],storageState})
    const p=pages[i]=await profiles[i].newPage()
    p.setDefaultTimeout(6500);p.on('pageerror',e=>errors.push(e.message))
    if(signIn)await signIn(p,i);else await p.goto(url)
    await p.getByRole('heading',{name:'The Pearl Narrows'}).waitFor()
    return p
  }
  const read=async i=>(await (await profiles[i].request.get(url+'/state')).json())
  async function act(p,pattern,phone=false){
    const button=p.locator('#bearing-act').filter({hasText:pattern})
    if(phone)await button.tap()
    else{await button.focus();await p.keyboard.press('Enter')}
  }
  const clock=async(p,tide)=>{
    await p.locator('#refresh').click()
    await p.locator('#clock').getByText(new RegExp('^Tide '+tide+' ')).waitFor()
  }
  try{
    let b=await enter(1)
    const before=await b.locator('#name').boundingBox()
    assert.ok(before.y+before.height<844)
    await b.getByText('Free merchant',{exact:true}).tap()
    const merchantForm=await b.locator('#name').boundingBox()
    assert.ok(merchantForm.y+merchantForm.height<844)
    await b.screenshot({path:path.join(output,'00-choose-your-charter-phone.png')})
    await b.getByLabel('Kingdom name').fill('Lantern Packet')
    await b.getByRole('button',{name:'Take a charter'}).tap()
    await b.locator('#bearing-act:visible').waitFor()
    const prompt=await b.locator('#bearing-act').boundingBox()
    assert.ok(prompt.y>=0 && prompt.y+prompt.height<=844 && prompt.height>=44)
    await act(b,'Plot a sailing',true)
    assert.equal((await read(1)).me.order,null)
    assert.match(await b.locator('#bearing-note').innerText(),/tide 5.*one crate.*tide 7/)
    assert.equal(await b.locator('.bearing-caption').count(),2)
    const cap=await b.locator('.bearing-caption text').first().boundingBox()
    assert.ok(cap.height>=10)
    await b.locator('#bearings').evaluate(el=>el.scrollIntoView({block:'start'}))
    await b.screenshot({path:path.join(output,'01-merchant-first-tide-phone.png')})
    await act(b,'File sailing',true)
    await b.locator('#bearing-title').getByText('Filed for tide 5').waitFor()
    assert.equal(await b.locator('#bearing-icon').evaluate(el=>getComputedStyle(el).animationName),'none')
    const merchant=await read(1)
    assert.equal(merchant.me.seat,6);assert.deepEqual(merchant.me.supplied,[])
    assert.equal(merchant.me.order.type,'packet')
    let a=await enter(0)
    await a.getByLabel('Kingdom name').fill('Cairn Watch')
    await a.getByLabel('Kingdom name').press('Enter')
    await a.locator('#realm:visible').waitFor()
    assert.equal((await read(0)).me.seat,0)
    await a.reload();await a.locator('#orders:visible').waitFor()
    await a.getByRole('button',{name:'Fold note'}).click()
    assert.equal(await a.locator('#orders').isVisible(),true)
    await a.getByRole('button',{name:'Read tide note'}).click()
    await act(a,'Plot a landing');assert.equal((await read(0)).me.order,null)
    assert.equal(await a.locator('#target').inputValue(),'52')
    const merchantBefore=await read(1)
    await act(a,'File landing')
    await a.locator('#bearing-title').getByText('Filed for tide 5').waitFor()
    assert.deepEqual(await read(1),merchantBefore)
    await act(a,'Review order')
    assert.equal(await a.evaluate(()=>document.activeElement.id),'target')
    for(const destination of [35,52]){
      await a.locator('#target').selectOption(String(destination))
      await a.locator('#send').click()
      await a.waitForFunction(id=>document.querySelector('#filed').textContent.includes(id===35?'Alder Weald':'Cairn Roads'),destination)
      assert.equal((await read(0)).me.order.to,destination)
      assert.deepEqual(await read(1),merchantBefore)
    }
    const crownBefore=await read(0)
    const original=merchantBefore.me.order
    const alternative=original.course==='outside'?'sheltered':'outside'
    for(const course of [alternative,original.course]){
      await b.locator('#packet-courses [data-course="'+course+'"]').tap()
      await b.getByRole('button',{name:'File relief sailing'}).tap()
      await b.getByRole('button',{name:'Sailing filed'}).waitFor()
      assert.equal((await read(1)).me.order.course,course)
      assert.deepEqual(await read(0),crownBefore)
    }
    const beforeCutoff=signIn?[]:await Promise.all(profiles.map(c=>c.storageState()))
    for(const c of profiles)await c.close()
    profiles.length=0
    await rebootWhileAway(0)
    a=await enter(0,beforeCutoff[0]);b=await enter(1,beforeCutoff[1])
    await a.locator('#filed').getByText(/Cairn Roads/).waitFor()
    await b.getByRole('button',{name:'Sailing filed'}).waitFor()
    assert.deepEqual((await read(0)).me.order,crownBefore.me.order)
    assert.deepEqual((await read(1)).me.order,original)
    advance(1);await clock(a,5)
    assert.equal((await read(0)).owners[52],0)
    await act(a,'Plot a landing');assert.equal(await a.locator('#target').inputValue(),'58')
    await act(a,'File landing');await a.locator('#bearing-title').getByText('Filed for tide 6').waitFor()
    advance(1);await clock(a,6)
    assert.ok((await read(0)).me.supplied.includes(58))
    const keys=signIn?[]:await Promise.all(profiles.map(c=>c.storageState()))
    for(const c of profiles)await c.close()
    profiles.length=0
    await rebootWhileAway(4)
    a=await enter(0,keys[0]);b=await enter(1,keys[1])
    await a.locator('#bearing-title').getByText(/was lost/).waitFor()
    await b.locator('#bearing-title').getByText(/Delivered to/).waitFor()
    if(captureReturn)await captureReturn(a,b)
    const claimant=await read(0);assert.ok(claimant.homecoming.lost.includes(58))
    assert.equal(claimant.me.policy,'watch')
    assert.ok(claimant.homecoming.battles.some(e=>e.tile===36 && e.winner===claimant.me.seat))
    await act(a,'Plot recovery');assert.equal((await read(0)).me.order,null)
    assert.equal(await a.locator('#target').inputValue(),'35')
    await a.locator('#bearings').evaluate(el=>el.scrollIntoView({block:'start'}))
    await a.screenshot({path:path.join(output,'02-reopen-alder-ferry.png')})
    await act(a,'File landing')
    await a.locator('#bearing-title').getByText('Filed for tide 11').waitFor()
    await b.locator('#bearing-title').getByText(/Delivered to/).waitFor()
    assert.equal((await read(1)).relief.standing,2)
    await act(b,'Plot pilotage',true);await act(b,'Retain pilots',true)
    await b.locator('#bearing-title').getByText('Filed for tide 11').waitFor()
    assert.equal(await b.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
    advance(1);await clock(a,11);await clock(b,11)
    const settled=await read(0),delivered=await read(1)
    assert.equal(settled.owners[35],0);assert.equal(delivered.me.pilotReceipt.accepted,true)
    assert.equal(delivered.relief.delivery.tide,7)
    console.log('Fresh phone name field at',Math.round(before.y),'px. Merchant founded first with zero holdings and four stores. Desktop crown settled Cairn Roads and Pearl Roads by keyboard. Four missed tides and a cold restart: the crown secured the Alder ferry approach and the merchant retained Heather passage pilots on tide 11. Captures:',output)
    return settled.tide
  }finally{for(const c of profiles)await c?.close()}
}

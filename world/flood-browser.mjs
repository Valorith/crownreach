import assert from 'node:assert/strict'
import path from 'node:path'

export async function playFlood({browser,url,advance,rebootWhileAway,signIn,output,errors}){
  const contexts=[],pages=[]
  async function enter(i,storageState){
    const context=contexts[i]=await browser.newContext({storageState,viewport:i?{width:390,height:844}:{width:1366,height:900},hasTouch:Boolean(i),isMobile:Boolean(i),reducedMotion:'reduce'})
    const page=pages[i]=await context.newPage()
    page.setDefaultTimeout(6500)
    page.on('pageerror',e=>errors.push(e.message))
    if(signIn)await signIn(page,i);else await page.goto(url)
  }
  const state=async i=>(await (await contexts[i].request.get(url+'/state')).json())
  async function refresh(i,tide){
    await pages[i].locator('#refresh').click()
    await pages[i].locator('#clock').getByText(new RegExp('^Tide '+tide+' ')).waitFor()
  }
  async function close(){
    for(const c of contexts)await c.close()
    contexts.length=0
  }
  try{
    for(const [i,name] of ['Cairn Watch','Wren Barge'].entries()){
      await enter(i)
      if(i)await pages[i].getByText('Free merchant',{exact:true}).tap()
      await pages[i].getByLabel('Kingdom name').fill(name)
      await pages[i].getByRole('button',{name:'Take a charter'}).click()
      await pages[i].locator('#realm:visible').waitFor()
    }
    advance(8);await refresh(0,12);await refresh(1,12)
    await pages[1].getByRole('heading',{name:/High water.*15/}).waitFor()
    assert.match(await pages[1].locator('#flood-reading').innerText(),/Cross from tide 20.*Cairn Roads/)
    assert.match(await pages[1].locator('#flood-tender').innerText(),/0\/2.*two stores/i)
    const observer=await state(1)
    await pages[0].locator('#file-timber').focus();await pages[0].keyboard.press('Enter')
    await pages[0].getByRole('button',{name:'Timber filed'}).waitFor()
    assert.deepEqual(await state(1),observer)
    await pages[0].reload();await pages[0].getByRole('button',{name:'Timber filed'}).waitFor()
    advance(1);await refresh(1,13)
    await pages[1].locator('#map .packet-gauge').getByText('Flood T15').waitFor()
    assert.match(await pages[1].locator('#flood-tender').innerText(),/1\/2/)
    await pages[1].locator('#flood-works').evaluate(el=>el.scrollIntoView({block:'start'}))
    await pages[1].screenshot({path:path.join(output,'timber-choice-phone.png')})
    await pages[1].locator('#file-timber').tap()
    await pages[1].getByRole('button',{name:'Timber filed'}).waitFor()
    const keys=signIn?[]:await Promise.all(contexts.map(c=>c.storageState()))
    await close();await rebootWhileAway(2)
    for(let i=0;i<2;i++){await enter(i,keys[i]);await refresh(i,15)}
    const v=await state(1)
    assert.equal(v.freshet.loads,2);assert.equal(v.freshet.opens,16)
    assert.deepEqual(v.homecoming.ferry,{kind:'ferry-flood',tide:15})
    assert.equal(v.me.name,'Wren Barge');assert.equal(v.me.ferryReceipt.accepted,true)
    assert.equal(v.owners.includes(v.me.seat),false)
    assert.equal(v.journal.flatMap(j=>j.events.filter(e=>e.kind==='ferry-timber')).length,2)
    assert.equal((await state(0)).me.name,'Cairn Watch')
    await pages[0].locator('#flood-works').evaluate(el=>el.scrollIntoView({block:'start'}))
    await pages[0].screenshot({path:path.join(output,'alder-flood-desktop.png')})
    assert.ok(await pages[1].evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    advance(1);await refresh(1,16)
    await pages[1].getByRole('heading',{name:'Alder Ferry reopened'}).waitFor()
    const after=await state(1)
    assert.equal(after.journal.at(-1).events.filter(e=>e.kind==='ferry-open').length,1)
    const merchant=pages[1]
    await merchant.locator('#packet-call').selectOption('3.16')
    await merchant.locator('#packet-origin').selectOption('36')
    const inside=merchant.locator('#packet-courses [data-course="sheltered"]')
    assert.match(await inside.innerText(),/Tide 20/)
    await inside.tap()
    await merchant.getByRole('button',{name:'File relief sailing'}).tap()
    await merchant.getByRole('button',{name:'Sailing filed'}).waitFor()
    advance(4);await refresh(1,20)
    const delivered=await state(1)
    assert.equal(delivered.me.lastDelivery.tide,20)
    assert.equal(delivered.me.lastDelivery.credited,3)
    assert.equal(delivered.journal.flatMap(t=>t.events.filter(e=>e.kind==='relief' && e.seat===delivered.me.seat)).length,1)
    console.log('Crown and barge shared two timber loads; private tenders, cold restart, reopening T16, actual sheltered delivery T20. Capture:',output)
    return delivered.tide
  }finally{await close()}
}

import assert from 'node:assert/strict'
import path from 'node:path'

export async function playBerths({browser,url,advance,rebootWhileAway,output,errors}){
  const opts=[{viewport:{width:1440,height:920}},{viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'}]
  const profiles=[],pages=[]
  const open=async i=>{
    const p=await profiles[i].newPage()
    p.on('pageerror',e=>errors.push(e.message));await p.goto(url);pages[i]=p
  }
  const read=async i=>(await (await profiles[i].request.get(url+'/state')).json())
  const file=async(i,from)=>{
    const p=pages[i],seal=p.locator('#berth-register [data-quay="108"]')
    if(i===0){await seal.focus();await p.keyboard.press('Enter')}else await seal.tap()
    await p.getByLabel('Loading quay').selectOption(String(from))
    await p.getByRole('button',{name:/Outer waters/}).click()
    const submit=p.getByRole('button',{name:'File relief sailing'})
    if(i===0){await submit.focus();await p.keyboard.press('Enter')}else await submit.tap()
    await p.getByRole('button',{name:'Sailing filed'}).waitFor()
  }
  try{
    for(const [i,name] of ['Tern Packet','Copper Packet'].entries()){
      profiles[i]=await browser.newContext(opts[i]);await open(i)
      const p=pages[i];await p.getByLabel('Kingdom name').fill(name)
      await p.getByRole('button',{name:'Take a charter'}).click()
      await p.locator('#realm:visible').waitFor()
      if(!await p.locator('#packet-form').isVisible())await p.getByRole('button',{name:'Relief chart',exact:true}).click()
      await p.locator('#packet-form:visible').waitFor()
    }
    for(const i of [0,1])await file(i,65)
    const storage=await Promise.all(profiles.map(c=>c.storageState()))
    for(const c of profiles)await c.close()
    profiles.length=0
    await rebootWhileAway(3)
    for(const i of [0,1]){
      profiles[i]=await browser.newContext({...opts[i],storageState:storage[i]});await open(i)
      await pages[i].locator('#berth-register').getByText(/last shared berth/i).waitFor()
    }
    let v=await read(0)
    const last=v.relief.berths[108]
    assert.equal(last.tide,7)
    assert.deepEqual((await read(1)).relief.berths[108],last)
    for(let n=0;n<36&&!v.relief.quotes.some(q=>q.port===108);n++){
      advance(1);v=await read(0)
    }
    const next=v.relief.quotes.find(q=>q.port===108&&q.course==='outside')
    assert.ok(next)
    for(const i of [0,1]){await pages[i].locator('#refresh').click();await pages[i].locator('[data-quay="108"]:enabled').waitFor()}
    for(const i of [0,1]){
      const p=pages[i],seal=p.locator('[data-quay="108"]')
      await seal.click()
      assert.match(await p.locator('#berth-rule').innerText(),i===last.seat?/Other filers have first call/:/wrapping to №1/)
      assert.equal(await p.locator('.packet-destination').count(),1)
      await p.locator('#packet-banner').evaluate(el=>el.scrollIntoView({block:'start'}))
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
      await p.screenshot({path:path.join(output,i?'02-station-register-phone.png':'01-station-register.png')})
      await file(i,next.from)
    }
    advance(1)
    const entries=await Promise.all([read(0),read(1)])
    const loaded=entries.find(v=>v.relief.receipt?.result==='loaded')
    assert.ok(loaded && loaded.me.seat!==last.seat)
    assert.ok(entries.find(v=>v.me.seat===last.seat).relief.receipt.result==='unfilled')
    while((await read(0)).tide<next.arrival)advance(1)
    const end=await read(0)
    assert.deepEqual(end.relief.berths[108],{seat:loaded.me.seat,tide:end.tide})
    console.log('Two Chrome profiles filed together twice for Reed Yards. The first delivered on tide',last.tide,'after cold restart; the other delivered on tide',end.tide,'from the same public docket. Captures:',output)
    return end.tide
  }finally{for(const c of profiles)await c.close()}
}

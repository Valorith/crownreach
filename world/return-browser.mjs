import assert from 'node:assert/strict'
import path from 'node:path'

export async function playReturn({browser,url,advance,elapse,output,errors}){
  let catchups=0
  async function visit(context){
    const page=await context.newPage()
    page.setDefaultTimeout(5000)
    page.on('response',r=>{if(r.url().includes('/state') && r.status()===202)catchups++})
    page.on('pageerror',e=>errors.push(e.message))
    await page.goto(url)
    await page.getByRole('heading',{name:'The Pearl Narrows'}).waitFor()
    return page
  }
  async function found(page,name,port){
    await page.getByLabel('Kingdom name').fill(name)
    if(port!=null)await page.locator('#landfall').selectOption(String(port))
    await page.getByRole('button',{name:'Take a charter'}).click()
    await page.locator('#title').getByText(name).waitFor()
  }
  async function file(page,id,effort,tide){
    await page.locator('#target').selectOption(String(id))
    await page.locator('#effort').selectOption(String(effort))
    await page.locator('#send').click()
    await page.getByText('Orders saved for tide '+tide+'.').waitFor()
  }
  async function refresh(page,tide){
    await page.locator('#refresh').click()
    await page.getByText(new RegExp('^Tide '+tide+' · next')).waitFor()
  }
  const desktop={viewport:{width:1440,height:1024},reducedMotion:'reduce'}
  const home=await browser.newContext(desktop)
  const first=await visit(home)
  await found(first,'Hearth Cartographers')
  const post=(request,route,data)=>request.post(url+route,{headers:{Origin:url,'Content-Type':'application/json'},data})
  const retry=await Promise.all(Array.from({length:8},()=>post(first.request,'/found',{name:'Hearth Cartographers'})))
  assert(retry.every(r=>r.status()===200))
  await file(first,52,2,5);advance(1);await refresh(first,5)
  await file(first,58,2,6);advance(1);await refresh(first,6)
  const identity=await home.storageState()
  await home.close()
  for(const title of ['Sedge House','Amber Sound','Westward','First Pilot']){
    const other=await browser.newContext()
    const request=other.request
    await request.get(url+'/state')
    const grants=await Promise.all(Array.from({length:title==='Sedge House'?8:1},
      ()=>post(request,'/found',{name:title,mooring:0})))
    assert.equal(grants.filter(r=>r.status()===201).length,1)
    assert(grants.every(r=>[200,201].includes(r.status())))
    const seats=await Promise.all(grants.map(async r=>(await r.json()).me.seat))
    assert.equal(new Set(seats).size,1)
    if(title==='First Pilot')assert.equal((await post(request,'/orders',{tide:6,policy:'shelter',order:{to:9,effort:2}})).status(),200)
    await other.close()
  }
  const visitor=await browser.newContext({viewport:{width:470,height:980},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
  const late=await visit(visitor)
  await found(late,'Marsh Survey',0)
  await file(late,24,2,7)
  await late.locator('#return-battle').getByText('Departure queue · 2').waitFor()
  await late.locator('#return-title').scrollIntoViewIfNeeded()
  await late.screenshot({path:path.join(output,'A shared quay - second departure.png'),animations:'disabled'})
  advance(1);await refresh(late,7)
  let state=await (await late.request.get(url+'/state')).json()
  assert.equal(state.queue,1);assert.equal(state.me.order.to,24)
  advance(1);await refresh(late,8)
  state=await (await late.request.get(url+'/state')).json()
  assert.equal(state.owners[24],state.me.seat);assert.equal(state.owners[0],0)
  await visitor.close()
  elapse(38)
  const back=await browser.newContext({...desktop,storageState:identity})
  const captain=await visit(back)
  await captain.locator('#return-title').getByText('While you were away · 40 tides').waitFor()
  assert.match(await captain.locator('#return-summary').innerText(),/Cairn Roads.*Pearl Roads/)
  assert.equal(await captain.locator('.return-pin').count(),2)
  assert.equal(catchups,1)
  await captain.screenshot({path:path.join(output,'Forty tides away - the returning charter.png'),animations:'disabled'})
  const pin=captain.locator('.return-pin').first()
  await pin.focus();await captain.keyboard.press('Enter')
  assert.equal(await captain.locator('#target').inputValue(),'35')
  assert.equal((await (await captain.request.get(url+'/state')).json()).me.order,null)
  await captain.locator('#send').click()
  await captain.getByText('Orders saved for tide 47.').waitFor()
  await captain.reload();await captain.locator('#realm:not([hidden])').waitFor()
  assert.equal(await captain.locator('#return-panel').isHidden(),true)
  advance(1);await refresh(captain,47)
  await file(captain,58,3,48);advance(1);await refresh(captain,48)
  const repaired=await (await captain.request.get(url+'/state')).json()
  assert.equal(repaired.me.name,'Hearth Cartographers')
  assert(repaired.me.supplied.includes(58));assert.equal(repaired.owners[52],4)
  await back.close()
  console.log('Full coast: second quay departure established a real holding. Original charter returned after 40 tides, used the map action, and restored the depot on tide 48.')
}

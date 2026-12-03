import assert from 'node:assert/strict'
import {mkdtemp,mkdir,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {serve} from './server.mjs'

const loft=process.argv.includes('--loft')
const compare=!loft&&process.argv.includes('--compare')
const temp=await mkdtemp(path.join(tmpdir(),'cr-pan-lift-')),out=compare?'outputs/pitch-market':'outputs/fennec-lift'
let host,browser,port=0,now=Date.now(),contexts=[],pages=[],cookies=[]
const errors=[]
async function start(){
  host=await serve({file:path.join(temp,'world.sqlite'),regions:'play',port,now:()=>now})
  port=Number(new URL(host.url).port)
}
async function open(i){
  const ctx=await browser.newContext({storageState:cookies[i],viewport:i?{width:390,height:844}:{width:1120,height:768},hasTouch:Boolean(i),reducedMotion:'reduce'})
  contexts[i]=ctx
  const page=pages[i]=await ctx.newPage()
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  page.setDefaultTimeout(6500)
  await page.goto(host.url);await page.locator('.bridge-ready').waitFor()
  return page
}
async function close(){
  for(const [i,ctx] of contexts.entries()){
    cookies[i]=await ctx.storageState()
    await ctx.close()
  }
  contexts=[];pages=[]
  if(host){await host.close();host=null}
}
async function found(i){
  const page=await open(i)
  await page.locator('#deck-found').click()
  await page.locator('#deck-charter-name').fill(i?'Dune Carters':'North Renderers')
  await page.locator('#deck-merchant').check()
  await page.locator('#deck-founder button[type=submit]').press('Enter')
  await page.locator('#footing-choices button').first().waitFor()
  return page
}
const state=async i=>(await (await contexts[i].request.get(host.url+'/state')).json())
async function advance(){
  const v=await state(0)
  now=v.due
  for(const page of pages.filter(p=>!p.isClosed())){
    await page.locator('#deck-refresh').press('Enter')
    await page.locator('#deck-age').getByText('Tide '+(v.tide+1),{exact:true}).waitFor()
  }
}
async function pan(page){
  const menu=page.locator('#region-index')
  if(await menu.getAttribute('aria-expanded')!=='true')await menu.click()
  await page.locator('#deck-march').click()
  await page.locator('#march-slip').getByRole('button',{name:'Visit Fennec Pans'}).click()
}

async function measure(page,width) {
  await page.setViewportSize({width,height:width===390?844:768})
  await page.waitForTimeout(400)
  const panel=page.locator('#deck-context')
  const size=await panel.boundingBox(), map=await page.locator('#coast-canvas').boundingBox()
  const area=Math.max(0,Math.min(size.x+size.width,map.x+map.width)-Math.max(size.x,map.x))*Math.max(0,Math.min(size.y+size.height,map.y+map.height)-Math.max(size.y,map.y))
  console.log('Visible ticket',width,Math.round(size.width)+'×'+Math.round(size.height),(100*area/(map.width*map.height)).toFixed(1)+'%',(await panel.innerText()).replace(/\s+/g,' '))
  for(const control of await page.locator('#winter-slip .winter-courses button:visible,#winter-slip .winter-file:visible').all()){
    const b=await control.boundingBox()
    assert.ok(b.width>=44&&b.height>=44&&b.x>=0&&b.x+b.width<=width,'Passage or review target outside the chart')
  }
  await page.screenshot({path:path.join(out,'after-'+width+'.png')})
}
try{
  await mkdir(out,{recursive:true});await start()
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
  let p=await found(0);await pan(p);await p.waitForTimeout(450)
  await p.locator('#march-slip .pan-lift').press('Enter')
  await p.locator('#winter-slip').getByRole('button',{name:'Visit Cairnwick Station'}).press('Enter')
  const lanes=p.locator('#winter-slip .winter-courses')
  const course=loft?'cutter':'pans',startT=(await state(0)).tide
  await lanes.getByRole('button',{name:loft?/Lee cutter/:/Fennec Pans/}).press('Enter')
  if(compare){
    await measure(p,1120);await measure(p,390)
    const desk=p.locator('#winter-slip')
    const resin=await desk.locator('.winter-terms [data-mark=resin]').innerHTML()
    await lanes.getByRole('button',{name:/Lee cutter/}).press('Enter')
    await desk.locator('.winter-status').getByText(/Stock 1 keg for net dressing/).waitFor()
    await lanes.getByRole('button',{name:/Fennec Pans/}).press('Enter')
    await desk.locator('.winter-file').press('Enter')
    assert.equal(await desk.locator('.regional-booking [data-mark=resin]').innerHTML(),resin)
    await p.keyboard.press('Escape')
    assert.equal(await desk.locator('.winter-file').evaluate(b=>b===document.activeElement),true)
    assert.equal((await state(0)).me.order,null)
    await p.setViewportSize({width:1120,height:768})
  }
  await p.locator('#winter-slip .winter-file').press('Enter')
  await p.locator('#winter-slip .regional-booking').getByText(loft?/Marsh/:/one extra salt lot/).first().waitFor()
  await p.locator('#winter-slip .booking-confirm').press('Enter')
  await p.locator('#winter-slip .winter-file').getByText('Withdraw pitch run').waitFor()
  await advance()
  assert.equal((await state(0)).interregions.own.cargo?.course,course)
  if(compare){
    await p.locator('#winter-slip .winter-status').getByText(/Rimepine pitch.*1 aboard/).waitFor()
  }
  await advance();const prior=await state(0)
  await close();await start();p=await open(0)
  assert.deepEqual((await state(0)).interregions.own,prior.interregions.own)
  await advance();await advance()
  const late=await found(1);await pan(late)
  assert.equal((await state(1)).interregions.own.cargo,null)
  if(compare){
    await late.locator('#march-slip .pan-lift').tap()
    const yards=late.locator('#winter-slip')
    await yards.locator('.winter-courses').getByRole('button',{name:/Lee cutter/}).tap()
    await yards.locator('.winter-courses').getByRole('button',{name:/Fennec Pans/}).tap()
    await yards.getByText('Packet underway',{exact:true}).waitFor()
    assert.equal(await yards.locator('.winter-file').isDisabled(),true)
    assert.equal((await state(1)).me.order,null)
    await pan(late)
  }
  const salt=late.locator('#march-slip')
  await salt.getByRole('button',{name:/Ridge road/}).tap()
  await salt.getByRole('button',{name:/^Confirm .*if loaded/}).tap()
  await salt.getByRole('button',{name:'Withdraw order'}).waitFor()
  assert.equal((await state(1)).me.order?.source,'fennec')
  await pan(p);await p.locator('#deck-close').click();await p.locator('#deck-plus').click();await p.waitForTimeout(350)
  if(compare)await p.close() // The carrier is away through both delivery and production.
  await advance();const delivered=await state(0),receipt=delivered.interregions.own.winterReceipt
  assert.equal(receipt.course,course);assert.equal(receipt.at,loft?'loft':'fennec')
  if(!loft){
    assert.equal(delivered.interregions.winter.panLift.primed,true)
    assert.deepEqual((await state(1)).interregions.winter.panLift,delivered.interregions.winter.panLift)
  }
  if(!compare){await p.waitForTimeout(350);await p.screenshot({path:path.join(out,loft?'01-unlined.png':'02-lined.png')})}
  await advance();const end=await state(0),lift=end.interregions.winter.panLift
  assert.equal(lift.lots,loft?0:1)
  const carter=await state(1)
  assert.equal(carter.interregions.own.cargo?.source,'fennec')
  console.log(JSON.stringify({startT,course,receipt,lift,stock:end.interregions.regions[0].supply.fennec,lateCargo:carter.interregions.own.cargo}))
  await close();await start();p=await open(0);await open(1)
  assert.deepEqual((await state(0)).interregions.own,end.interregions.own)
  assert.deepEqual((await state(1)).interregions.winter.panLift,lift)
  if(compare){
    console.log('Cold entry',JSON.stringify((await state(0)).homecoming),await p.locator('#deck-name').textContent())
    await p.locator('#deck-name').getByText('Fennec Pans').waitFor()
    const landed=p.locator('#march-slip .pitch-landing')
    await landed.getByText(/Rimepine pitch.*T9/).waitFor();await landed.getByText('+2 credits paid').waitFor()
    assert.match(await landed.innerText(),/Lift raised salt T10.*2 on rack/)
    await p.screenshot({path:path.join(out,'returned.png')});await p.getByRole('button',{name:'Inspect salt rack'}).press('Enter')
    await p.locator('#march-slip .march-courses:visible').waitFor();assert.equal((await state(0)).me.order,null)
  }
  await advance();const sale=(await state(1)).interregions.own.receipt
  assert.equal(sale.result,'sold');assert.equal(sale.source,'fennec');assert.ok(sale.amount>0)
  console.log('Late sale',sale.amount,'credits T'+sale.tide)
  await pan(p);const offer=p.locator('#march-slip .pan-lift');await offer.waitFor()
  const note=await offer.innerText();console.log('Reopened Fennec desk:',note)
  if(!loft)assert.match(await p.locator('#march-slip .pitch-landing summary').innerText(),/Rimepine pitch.*T9/)
  const phone=pages[1]
  await phone.locator('#coast-canvas').evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  await phone.locator('#voyage').waitFor({state:'hidden'})
  const ledger=phone.locator('#march-ledger')
  await ledger.getByRole('button',{name:'Visit Fennec Pans'}).press('Enter')
  assert.equal(await ledger.locator('.pitch-landing').isVisible(),false)
  await ledger.locator('.pan-lift').press('Enter')
  const winter=phone.locator('#winter-ledger')
  assert.equal(await winter.getByRole('button',{name:/Fennec Pans · T/}).getAttribute('aria-pressed'),'true')
  if(!loft)assert.equal(await winter.locator('.winter-file').isDisabled(),true)
  assert.equal((await state(1)).me.order,null)
  assert.equal((await state(0)).me.order,null)
  if(compare){
    // The formerly faster sled misses the firm crossing if the captain delays sealing it by one tide.
    const current=await state(0)
    now=current.due+(15-current.tide-1)*(current.due-now)
    await p.locator('#deck-refresh').press('Enter')
    await p.locator('#deck-age').getByText('Tide 15').waitFor()
    await p.locator('#march-slip .pan-lift').press('Enter')
    const desk=p.locator('#winter-slip')
    await desk.locator('.winter-courses').getByRole('button',{name:/Ice runners/}).press('Enter')
    await desk.locator('.winter-file').press('Enter')
    await desk.locator('.regional-booking').getByText(/Firm crossing/).waitFor()
    const firm=await state(0),before=firm.interregions.winter.courses
    let posts=0;p.on('request',req=>{if(req.method()==='POST'&&new URL(req.url()).pathname==='/orders')posts++})
    now=firm.due
    await desk.locator('.booking-confirm').press('Enter')
    await desk.getByText('Terms changed. Review the route again.').waitFor()
    const after=(await state(0)).interregions.winter.courses
    assert.ok(before.runners.tide<before.cutter.tide&&after.runners.tide>after.cutter.tide)
    assert.equal(posts,0);assert.equal((await state(0)).me.order,null)
    await desk.locator('.booking-back').press('Enter')
    console.log('Changed ice quote',JSON.stringify({before,after,posts}))
    await p.locator('#coast-canvas').evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
    const log=p.locator('#march-ledger')
    await log.getByRole('button',{name:'Visit Fennec Pans'}).press('Enter')
    const slip=log.locator('.pitch-landing')
    await slip.locator('summary').press('Enter')
    await slip.getByText('+2 credits paid').waitFor()
    assert.equal((await state(0)).me.order,null)
  }
  assert.deepEqual(errors,[])
}finally{try{await close()}finally{await browser?.close();await rm(temp,{recursive:true,force:true})}}

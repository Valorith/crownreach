import assert from 'node:assert/strict'
import {mkdtemp,mkdir,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {serve} from './server.mjs'

const loft=process.argv.includes('--loft')
const temp=await mkdtemp(path.join(tmpdir(),'cr-pan-lift-')),out='outputs/fennec-lift'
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
  page.on('pageerror',e=>errors.push(e.message))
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
  for(const page of pages){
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

try{
  await mkdir(out,{recursive:true});await start()
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
  let p=await found(0);await pan(p);await p.waitForTimeout(450)
  await p.locator('#march-slip .pan-lift').press('Enter')
  await p.locator('#winter-slip').getByRole('button',{name:'Visit Cairnwick Station'}).press('Enter')
  const lanes=p.locator('#winter-slip .winter-courses')
  const course=loft?'cutter':'pans',startT=(await state(0)).tide
  await lanes.getByRole('button',{name:loft?/Lee cutter/:/Fennec Pans/}).press('Enter')
  await p.locator('#winter-slip .winter-file').press('Enter')
  await p.locator('#winter-slip .regional-booking').getByText(loft?/Marsh/:/one extra salt lot/).first().waitFor()
  await p.locator('#winter-slip .booking-confirm').press('Enter')
  await p.locator('#winter-slip .winter-file').getByText('Withdraw pitch run').waitFor()
  await advance()
  assert.equal((await state(0)).interregions.own.cargo?.course,course)
  await advance();const prior=await state(0)
  await close();await start();p=await open(0)
  assert.deepEqual((await state(0)).interregions.own,prior.interregions.own)
  await advance();await advance()
  const late=await found(1);await pan(late)
  assert.equal((await state(1)).interregions.own.cargo,null)
  const salt=late.locator('#march-slip')
  await salt.getByRole('button',{name:/Ridge road/}).tap()
  await salt.getByRole('button',{name:/^Confirm .*if loaded/}).tap()
  await salt.getByRole('button',{name:'Withdraw order'}).waitFor()
  assert.equal((await state(1)).me.order?.source,'fennec')
  await pan(p);await p.locator('#deck-close').click();await p.locator('#deck-plus').click();await p.waitForTimeout(350)
  await advance();const delivered=await state(0),receipt=delivered.interregions.own.winterReceipt
  assert.equal(receipt.course,course);assert.equal(receipt.at,loft?'loft':'fennec')
  if(!loft){
    assert.equal(delivered.interregions.winter.panLift.primed,true)
    assert.deepEqual((await state(1)).interregions.winter.panLift,delivered.interregions.winter.panLift)
  }
  await p.waitForTimeout(350);await p.screenshot({path:path.join(out,loft?'01-unlined.png':'02-lined.png')})
  await advance();const end=await state(0),lift=end.interregions.winter.panLift
  assert.equal(lift.lots,loft?0:1)
  const carter=await state(1)
  assert.equal(carter.interregions.own.cargo?.source,'fennec')
  console.log(JSON.stringify({startT,course,receipt,lift,stock:end.interregions.regions[0].supply.fennec,lateCargo:carter.interregions.own.cargo}))
  await close();await start();p=await open(0);await open(1)
  assert.deepEqual((await state(0)).interregions.own,end.interregions.own)
  assert.deepEqual((await state(1)).interregions.winter.panLift,lift)
  await advance();const sale=(await state(1)).interregions.own.receipt
  assert.equal(sale.result,'sold');assert.equal(sale.source,'fennec');assert.ok(sale.amount>0)
  console.log('Late sale',sale.amount,'credits T'+sale.tide)
  await pan(p);const offer=p.locator('#march-slip .pan-lift');await offer.waitFor()
  const note=await offer.innerText();console.log('Reopened Fennec desk:',note)
  if(!loft)assert.match(note,/\+2 paid T9/)
  const phone=pages[1]
  await phone.locator('#coast-canvas').evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  await phone.locator('#voyage').waitFor({state:'hidden'})
  const ledger=phone.locator('#march-ledger')
  await ledger.getByRole('button',{name:'Visit Fennec Pans'}).press('Enter')
  assert.doesNotMatch(await ledger.locator('.pan-lift').innerText(),/paid T9/)
  await ledger.locator('.pan-lift').press('Enter')
  const winter=phone.locator('#winter-ledger')
  assert.equal(await winter.getByRole('button',{name:/Fennec Pans · T/}).getAttribute('aria-pressed'),'true')
  if(!loft)assert.equal(await winter.locator('.winter-file').isDisabled(),true)
  assert.equal((await state(1)).me.order,null)
  assert.equal((await state(0)).me.order,null)
  assert.deepEqual(errors,[])
}finally{try{await close()}finally{await browser?.close();await rm(temp,{recursive:true,force:true})}}

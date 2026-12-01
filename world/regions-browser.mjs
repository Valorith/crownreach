import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {existsSync} from 'node:fs'
import {mkdtemp,mkdir,rm} from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import {serve} from './server.mjs'
import {recordViewport} from './viewport-recording.mjs'
import {localPreview} from './preview/local.mjs'
import {PERIOD} from './engine.mjs'
const factor=process.argv.includes('--factor'),film=process.argv.includes('--film'),worker=process.argv.includes('--worker'),capture=film||process.argv.includes('--capture')
const dir=await mkdtemp(path.join(os.tmpdir(),'crownreach-ochre-')),out=path.resolve(film?'outputs/ochre-voyage':'outputs/ochre-march')
const exe=process.env.CHROME_PATH||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium'].find(existsSync)
let time=Date.UTC(2026,11,1)+1,app,browser,stopFilm
const profile=[],pages=[],saved=[],errors=[]
const start=regions=>worker?localPreview(path.join(dir,'d1'),{fixtureAccounts:true,regions,now:()=>time}):serve({regions,relief:true,port:0,file:path.join(dir,'coast.sqlite'),now:()=>time})
async function open(i,phone=false){
  profile[i]=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1240,height:760},hasTouch:phone,isMobile:phone,reducedMotion:phone?'reduce':'no-preference',storageState:worker?undefined:saved[i]})
  const p=pages[i]=await profile[i].newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await p.goto(app.url)
  if(worker){await p.getByRole('link',{name:'Use a local test account'}).click();await p.getByRole('button',{name:i?'Lantern captain':'Cairn captain'}).click()}
  await p.locator('.bridge-ready').waitFor()
  return p
}
async function close(){for(let i=0;i<profile.length;i++)if(profile[i]){saved[i]=await profile[i].storageState();await profile[i].close();profile[i]=null}}
const state=async i=>(await (await profile[i].request.get(app.url+'/state')).json())
async function step(p,tide){time+=PERIOD;await p.locator('#deck-refresh').click();await p.locator('#deck-age').getByText('Tide '+tide,{exact:true}).waitFor()}
async function image(p,name){if(capture){await p.waitForTimeout(750);await p.screenshot({path:path.join(out,name+'.png')})}}
try{
  if(capture)await mkdir(out,{recursive:true})
  app=await start(false);browser=await chromium.launch({executablePath:exe,headless:true})
  for(const [i,name] of ['Saffron Caravan','Harbour Watch'].entries()){
    const p=await open(i);await p.locator('#deck-found').click();await p.locator('#deck-charter-name').fill(name)
    if(!i)await p.locator('#deck-merchant').check()
    await p.locator('#deck-founder button[type=submit]').click();await p.locator('#deck-place').getByText(name).waitFor()
  }
  await pages[1].locator('#deck-nav').click();await pages[1].locator('#deck-action').getByText(/^Land /).click()
  await pages[1].getByRole('button',{name:'Withdraw order'}).waitFor()
  const old=await Promise.all([state(0),state(1)]);assert.ok(old[1].me.order);assert.equal(old[0].interregions,undefined)
  await close();await app.close();app=await start(true)
  let p=await open(0);await open(1,true)
  for(const i of [0,1]){
    const v=await state(i)
    for(const key of ['owners','kingdoms','journal','me','due','relief'])assert.deepEqual(v[key],old[i][key])
  }
  await p.locator('#deck-march').click()
  await p.locator('#deck-name').getByText('Rose Steps').waitFor()
  await p.getByRole('button',{name:/Ridge road · T10/}).waitFor()
  await p.getByRole('button',{name:/Well & barge · T8/}).focus()
  await p.keyboard.press('Space');await p.locator('#march-slip .march-moving').getByText(/final leg by barge/).waitFor()
  if(film)stopFilm=await recordViewport(profile[0],p,path.join(out,'rose-salt-to-galehaven.webm'),{everyNthFrame:3,frameLimit:340})
  const other=await state(1)
  await p.getByRole('button',{name:'Load rose salt · 2'}).click()
  await p.getByRole('button',{name:'Withdraw order',exact:true}).waitFor()
  assert.deepEqual(await state(1),other)
  assert.equal((await state(0)).me.order.course,'barge')
  await step(p,5);assert.equal((await state(0)).interregions.own.cargo.at,'rose')
  await p.locator('#deck-march').click();await image(p,'rose-steps-loaded')
  await p.locator('#deck-wide').click();await p.locator('#voyage[data-wide=true]').waitFor();await image(p,'shared-world')
  if(film){
    await p.getByRole('button',{name:'Open selected orders'}).click()
    await p.getByRole('button',{name:'Watch Tamarisk Well'}).click();await p.waitForTimeout(620)
  }
  await step(p,6);assert.equal((await state(0)).interregions.own.cargo.at,'well')
  if(film){
    await p.locator('#coast-canvas[data-relay=walking]').waitFor();await p.locator('#coast-canvas[data-relay=settled]').waitFor()
    await p.getByRole('button',{name:'Watch Sirocco Slip'}).click();await p.waitForTimeout(650)
  }
  await step(p,7);assert.equal((await state(0)).interregions.own.cargo.at,'slip')
  if(film){
    await p.locator('#coast-canvas[data-relay=transferring]').waitFor();await p.waitForTimeout(270)
    await p.screenshot({path:path.join(out,'sirocco-transfer.png')})
    await p.locator('#coast-canvas[data-relay=settled]').waitFor()
    await p.getByRole('button',{name:'Watch Galehaven Smokehouse'}).click();await p.waitForTimeout(690)
    await step(p,8);await p.locator('#coast-canvas[data-relay=sailing]').waitFor()
    await p.locator('#coast-canvas[data-relay=unloading]').waitFor();await p.locator('#coast-canvas[data-relay=settled]').waitFor()
    assert.equal((await state(0)).interregions.own.receipt.result,'sold');await p.waitForTimeout(550)
    const finish=stopFilm;stopFilm=null;await finish()
  }
  await close();await app.close();if(!film)time+=PERIOD;app=await start(true)
  p=await open(0,true);await open(1)
  const v=await state(0),r=v.interregions.own.receipt
  assert.equal(r.result,'sold');assert.equal(r.tide,8);assert.equal(r.amount,5);assert.equal(v.interregions.regions[0].price,3)
  assert.equal((await state(1)).interregions.own.receipt,null);assert.equal((await state(1)).owners[old[1].me.order.to],old[1].me.seat)
  await p.locator('#deck-march').tap();await p.getByRole('button',{name:'Visit Galehaven Smokehouse'}).tap()
  await p.locator('#march-slip .march-moving').getByText('Sold for 5 · account 5').waitFor()
  await image(p,'galehaven-receipt-phone')
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await p.waitForTimeout(300) // Allow the requested touch selection to draw once.
  const frames=await p.locator('#coast-canvas').getAttribute('data-draws');await p.waitForTimeout(300)
  assert.equal(await p.locator('#coast-canvas').getAttribute('data-draws'),frames)
  await p.reload();await p.locator('.bridge-ready').waitFor();assert.deepEqual((await state(0)).interregions,v.interregions)
  if(factor){await playFactor(p)}else{
  await p.locator('#deck-march').tap();await p.getByRole('button',{name:'Visit Fennec Pans'}).tap()
  await p.getByRole('button',{name:/Ridge road · T11/}).tap()
  await p.getByRole('button',{name:'Load rose salt · 2'}).tap();await p.locator('#march-slip .march-file').getByText('Withdraw order').waitFor()
  await step(p,9)
  const renewed=await state(0);assert.equal(renewed.interregions.own.credit,3)
  assert.equal(renewed.interregions.own.cargo.source,'fennec');assert.equal(renewed.interregions.regions[0].cured,1)
  const ledger=await profile[0].newPage()
  await ledger.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(name,...args){return name.startsWith('webgl')?null:get.call(this,name,...args)}})
  await ledger.goto(app.url);await ledger.locator('#march-ledger').waitFor();await ledger.getByRole('button',{name:'Visit Fennec Pans'}).click()
  await ledger.locator('#march-ledger .march-moving').getByText('Cargo at Fennec Pans').waitFor();await ledger.close()
  }
  assert.deepEqual(errors,[])
  if(!factor)console.log((worker?'Worker/D1':'SQLite')+' migrated the two existing charters and a pending coastal landing. Private filing T4; loaded T5; well T6; barge T7; '+(film?'filmed the confirmed sling transfer and unloading.':'both closed before sale.')+' Cold T8 return credited 5 once and reduced the public bid from 5 to 3. Fennec loaded on trading credit and Galehaven cured a fish lot at T9.')
}catch(error){
    if(profile[0]&&pages[0])console.error('Current instrument:',await pages[0].locator('#deck-context').innerText(),'Filed:',(await state(0)).me?.order)
    throw error
}finally{if(stopFilm)await stopFilm().catch(()=>{});await close();await browser?.close();await app?.close();await rm(dir,{recursive:true,force:true})}

async function playFactor(p){
  await p.locator('#deck-march').tap();await p.getByRole('button',{name:'Visit Fennec Pans'}).tap()
  const before=await state(1)
  await p.getByRole('button',{name:'Hire factor · 1 credit'}).tap();await p.getByRole('button',{name:'Withdraw order',exact:true}).waitFor()
  assert.deepEqual(await state(1),before)
  await step(p,9);await p.locator('#march-slip small').getByText(/Factor at Fennec Pans/).waitFor()
  await close();await app.close();app=await start(true)
  p=await open(0,true);const other=await open(1)
  assert.equal((await state(0)).interregions.own.factor.until,15)
  assert.equal((await state(1)).interregions.own.factor,undefined)
  async function bid(page){
    await page.locator('#deck-march').click();await page.getByRole('button',{name:'Visit Rose Steps'}).click()
    await page.getByRole('button',{name:'Load rose salt · 2'}).click()
    await page.getByRole('button',{name:'Withdraw order',exact:true}).waitFor()
  }
  await bid(other)
  if(!worker){
    const third=await open(2)
    await third.locator('#deck-found').click();await third.locator('#deck-charter-name').fill('Spare Mast')
    await third.locator('#deck-merchant').check();await third.locator('#deck-founder button[type=submit]').click()
    await third.locator('#deck-place').getByText('Spare Mast').waitFor();await bid(third)
    await profile[2].close();profile[2]=null
  }
  await bid(p);await step(p,10)
  const own=(await state(0)).interregions.own
  assert.equal((await state(1)).interregions.own.cargo.source,'rose')
  if(worker){assert.equal(own.cargo.source,'rose');assert.equal(own.factor.source,'fennec')}
  else{
    await p.locator('#march-slip .march-moving').getByText('Factor loaded at Fennec Pans').waitFor()
    assert.equal(own.credit,2);assert.equal(own.factor,undefined)
  }
  console.log(worker?'D1 retained the paid Fennec agent across workerd and fresh account profiles; an ordinary Rose win left the mandate available.':
    'Three independent browser charters tendered at Rose. Two ordinary bids won; the retained agent bought Fennec surplus for the third after a cold restart.')
}

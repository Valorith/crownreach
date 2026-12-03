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
const rain=process.argv.includes('--jungle')
const north=process.argv.includes('--winter')
const factor=process.argv.includes('--factor'),film=process.argv.includes('--film'),worker=process.argv.includes('--worker'),capture=film||process.argv.includes('--capture')
const dir=await mkdtemp(path.join(os.tmpdir(),'crownreach-ochre-')),out=path.resolve(rain?'outputs/rainward':north?'outputs/white-reach':film?'outputs/ochre-voyage':'outputs/ochre-march')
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
  app=await start(rain?'winter':north);browser=await chromium.launch({executablePath:exe,headless:true})
  for(const [i,name] of ['Saffron Caravan','Harbour Watch'].entries()){
    const p=await open(i);await p.locator('#deck-found').click();await p.locator('#deck-charter-name').fill(name)
    if(!i)await p.locator('#deck-merchant').check()
    await p.locator('#deck-founder button[type=submit]').click();await p.locator('#deck-place').getByText(name).waitFor()
  }
  await pages[1].locator('#deck-nav').click();await pages[1].locator('#deck-action').getByText(/^Land /).click()
  await pages[1].getByRole('button',{name:'Withdraw order'}).waitFor()
  if(rain){await playWeald();assert.deepEqual(errors,[])}else if(north){await playNorth();assert.deepEqual(errors,[])}else{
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
  }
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

async function playNorth(){
  const a=pages[0],btn=(p,name)=>p.getByRole('button',{name,exact:true})
  await a.locator('#deck-march').click()
  await a.getByRole('button',{name:/Well & barge/}).click()
  await a.locator('#march-slip .march-file').click()
  await a.locator('#march-slip .march-file').getByText('Withdraw order').waitFor()
  const old=await Promise.all([state(0),state(1)])
  assert.equal(old[0].me.order.course,'barge');assert.ok(old[1].me.order);assert.equal(old[0].interregions.winter,undefined)
  await close();await app.close();app=await start('winter')
  let salt=await open(0,true),ice=await open(1)
  for(const i of [0,1]){
    const v=await state(i),{winter:opened,...previous}=v.interregions
    assert.ok(opened);assert.deepEqual(previous,old[i].interregions)
    for(const k of ['me','owners','due','kingdoms','journal','relief'])assert.deepEqual(v[k],old[i][k])
  }
  await step(ice,5)
  assert.equal((await state(1)).owners[old[1].me.order.to],old[1].me.seat)
  await ice.locator('#deck-winter').click();await btn(ice,'Ice runners · T8').focus();await ice.keyboard.press('Space')
  const privateBefore=await state(0)
  await ice.locator('#winter-slip .winter-file').click();await ice.locator('.booking-confirm:visible').click();await btn(ice,'Withdraw pitch run').waitFor()
  assert.deepEqual(await state(0),privateBefore);assert.equal((await state(1)).me.order.course,'runners')
  await step(ice,6);await image(ice,'cairnwick-loaded')
  const frameRate=await ice.locator('#coast-canvas').evaluate(async el=>{const before=+el.dataset.draws,start=performance.now();await new Promise(r=>setTimeout(r,1500));return Math.round((+el.dataset.draws-before)*1000/(performance.now()-start))})
  await btn(ice,'Visit Blue Gate').click();await step(ice,7)
  await ice.locator('#coast-canvas[data-winter-travel=sled]').waitFor();await ice.locator('#coast-canvas[data-winter-travel=settled]').waitFor()
  assert.equal((await state(1)).interregions.own.cargo.at,'gate')
  await ice.locator('#deck-wide').click();await ice.locator('#voyage[data-wide=true]').waitFor();await image(ice,'winter-chart')
  await close();await app.close();time+=PERIOD;app=await start('winter')
  salt=await open(0,true);ice=await open(1)
  assert.equal((await state(0)).interregions.own.receipt.amount,5);assert.equal((await state(1)).interregions.own.winterReceipt.amount,2)
  const before=await state(1);await ice.locator('#deck-refresh').click();assert.deepEqual((await state(1)).interregions,before.interregions)
  await salt.locator('#deck-winter').tap();await btn(salt,'Visit Amber Strand').tap()
  await btn(salt,'Lee cutter · T12').tap()
  await salt.locator('#winter-slip .winter-file').tap();await salt.locator('.booking-confirm:visible').tap();await btn(salt,'Withdraw pitch run').waitFor()
  assert.equal((await state(0)).me.order.source,'drift')
  await ice.locator('#deck-march').click();await btn(ice,'Visit Fennec Pans').click()
  await ice.getByRole('button',{name:/Well & barge/}).click();await ice.locator('#march-slip .march-file').click()
  await ice.locator('#march-slip .march-file').getByText('Withdraw order').waitFor()
  for(const tide of [9,10,11,12]){
    if(film&&tide===10){
      await salt.setViewportSize({width:1000,height:613});await salt.emulateMedia({reducedMotion:'no-preference'})
      await btn(salt,'Visit Warden Steps').click();await salt.waitForTimeout(600)
      stopFilm=await recordViewport(profile[0],salt,path.join(out,'white-reach-cutter.webm'),{everyNthFrame:3,frameLimit:260})
      await salt.waitForTimeout(380)
    }
    if(film&&tide===11){await btn(salt,'Visit Bell Skerry').click();await salt.waitForTimeout(480)}
    if(film&&tide===12){await btn(salt,'Visit Marsh Net Loft').click();await salt.waitForTimeout(570)}
    await step(salt,tide);const o=(await state(0)).interregions.own
    if(tide<12)assert.equal(o.cargo.at,['drift','steps','skerry'][tide-9]);else assert.equal(o.winterReceipt.tide,12)
    if(film&&tide>=10){
      await salt.locator('#coast-canvas[data-winter-travel='+ (tide===10?'sled':'cutter')+']').waitFor()
      await salt.locator('#coast-canvas[data-winter-travel=settled]').waitFor()
    }else assert.equal(await salt.locator('#coast-canvas').getAttribute('data-winter-travel'),'settled')
  }
  await step(salt,13)
  if(film){
    await salt.waitForTimeout(900);const finish=stopFilm;stopFilm=null;await finish()
    await salt.emulateMedia({reducedMotion:'reduce'});await salt.setViewportSize({width:390,height:844})
  }
  await salt.locator('#deck-winter').tap();await salt.locator('#deck-name').getByText('Marsh Net Loft').waitFor()
  await salt.locator('#winter-slip .winter-terms').getByText(/1 fishing net · 1 extra smoked catch/).waitFor()
  assert.equal(await salt.locator('#coast-canvas').getAttribute('data-winter-nets'),'1')
  assert.ok(await salt.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await image(salt,'marsh-net-loft-phone')
  const ledger=await profile[0].newPage()
  await ledger.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(type,...args){return type.startsWith('webgl')?null:get.call(this,type,...args)}})
  await ledger.goto(app.url);await ledger.locator('#winter-ledger').waitFor()
  await ledger.locator('#winter-ledger').getByRole('button',{name:'Visit Marsh Net Loft'}).click()
  await ledger.locator('#winter-ledger .winter-terms').getByText(/1 fishing net · 1 extra smoked catch/).waitFor();await ledger.close()
  const collision=await salt.evaluate(()=>document.querySelector('#deck-march').getBoundingClientRect().right>document.querySelector('#deck-winter').getBoundingClientRect().left)
  assert.equal(collision,false)
  const end=await state(0);assert.equal(end.interregions.own.credit,6);assert.equal(end.interregions.winter.extraCatch,1)
  console.log((worker?'Local D1':'SQLite')+' preserved two existing charters and pending orders. Sled T5→T8, both profiles closed before payment; cutter T8→T12 for one credit without provisioning. T13 tarred net + Galehaven salt made one additional catch. Close view '+frameRate+' fps; 390px reduced motion passed.')
}

async function playWeald(){
  const btn=(p,name)=>p.getByRole('button',{name,exact:true})
  const refresh=async(p,t)=>{await p.locator('#deck-refresh').click();await p.locator('#deck-age').getByText('Tide '+t,{exact:true}).waitFor()}
  const first=pages[0];await first.locator('#deck-winter').click();await first.locator('#winter-slip .winter-file').click();await first.locator('.booking-confirm:visible').click()
  await btn(first,'Withdraw pitch run').waitFor()
  const old=await Promise.all([state(0),state(1)]);assert.ok(old[0].me.order&&old[1].me.order)
  await close();await app.close();app=await start('rainward')
  let a=await open(0,true),b=await open(1)
  for(const i of [0,1]){
    const v=await state(i),{jungle,...previous}=v.interregions
    assert.ok(jungle);assert.deepEqual(previous,old[i].interregions)
    for(const k of ['owners','due','me','journal','relief'])assert.deepEqual(v[k],old[i][k])
  }
  await step(b,5);assert.equal((await state(0)).interregions.own.cargo.region,'white')
  assert.equal((await state(1)).owners[old[1].me.order.to],old[1].me.seat)
  await b.locator('#deck-jungle').click();await btn(b,'Paired lay').click()
  await b.locator('#jungle-slip .reed-status').getByText(/2 hawsers ready T8/).waitFor()
  await btn(b,'Hand lay').focus();await b.keyboard.press('Space')
  const control=await state(0);await btn(b,'Commission · 1 store').click();await b.locator('.booking-confirm:visible').click();await btn(b,'Withdraw order').waitFor()
  assert.deepEqual(await state(0),control)
  await step(b,6);await b.locator('#jungle-slip .reed-status').getByText(/On loom until T7/).waitFor()
  await image(b,'crownleaf-loom')
  const fps=await b.locator('#coast-canvas').evaluate(async el=>{const t=performance.now(),draws=+el.dataset.draws;await new Promise(r=>setTimeout(r,1000));return Math.round((+el.dataset.draws-draws)*1000/(performance.now()-t))})
  if(film)stopFilm=await recordViewport(profile[1],b,path.join(out,'heron-sill-voyage.webm'),{everyNthFrame:3,frameLimit:290})
  if(film)await b.waitForTimeout(1050)
  await step(b,7);await b.locator('#coast-canvas[data-loom-state=coiled]').waitFor();await b.locator('#jungle-slip .reed-status').getByText(/Coiled on the landing/).waitFor()
  if(film)await b.waitForTimeout(1000)
  await btn(b,'Flood chute · T9').click();await btn(b,'Dispatch · 1 hawser').click();await b.locator('.booking-confirm:visible').click();await btn(b,'Withdraw order').waitFor()
  await step(b,8);assert.equal((await state(1)).interregions.own.cargo.course,'chute')
  if(film){await b.waitForTimeout(720);await btn(b,'Visit The Heron Sill').click();await b.waitForTimeout(700)}
  await refresh(a,8);await a.locator('#deck-jungle').tap();await btn(a,'Visit Sedge House').tap();await btn(a,'Commission · 1 store').tap();await a.locator('.booking-confirm:visible').tap()
  await btn(a,'Withdraw order').waitFor();await step(b,9)
  await b.locator('#coast-canvas[data-jungle-travel=canoe][data-sill=shoal]').waitFor()
  await b.locator('#coast-canvas[data-jungle-travel=settled][data-sill=shoal]').waitFor();await b.locator('#deck-jungle').click()
  await b.locator('#jungle-slip [data-bay=stock]').waitFor()
  if(film){await b.waitForTimeout(1250);const finish=stopFilm;stopFilm=null;await finish()}
  assert.equal((await state(1)).interregions.own.credit,2)
  await refresh(a,9);await a.locator('#deck-jungle').tap()
  assert.ok(await a.getByRole('button',{name:/Chute opens T/}).isDisabled());await btn(a,/^Reed ferries.*(?:T12|tide 12)/).tap()
  await btn(a,'Dispatch · 1 hawser').tap();await a.locator('.booking-confirm:visible').tap();await btn(a,'Withdraw order').waitFor()
  const other=await state(1);assert.equal(other.interregions.own.braid,undefined)
  await close();await app.close();time+=PERIOD;app=await start('rainward')
  a=await open(0,true);b=await open(1)
  await a.locator('#deck-jungle').tap();assert.equal((await state(0)).interregions.own.cargo.course,'meander')
  await step(a,11);assert.equal((await state(0)).interregions.own.cargo.at,'bend')
  assert.equal(await a.locator('#coast-canvas').getAttribute('data-jungle-travel'),'settled')
  await step(a,12);await a.locator('#deck-jungle').tap();await a.locator('#jungle-slip [data-bay=stock]').nth(1).waitFor()
  assert.equal((await state(0)).interregions.own.credit,4)
  const opponent=await state(1)
  await btn(a,'Rig twin lift · 3 stores').tap();await a.locator('.booking-confirm:visible').tap();await btn(a,'Withdraw order').waitFor();assert.deepEqual(await state(1),opponent)
  await step(a,13);await a.locator('#jungle-slip .reed-status').getByText('Both timber loads raised · ferry opens T16').waitFor()
  assert.equal((await state(0)).freshet.loads,2);assert.equal((await state(0)).interregions.jungle.used,1)
  await image(a,'alder-twin-lift-phone')
  assert.ok(await a.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  const reg=await a.locator('.deck-regions button:visible').evaluateAll(bs=>bs.map(b=>b.getBoundingClientRect().right))
  assert.equal(reg.length,3);assert.ok(Math.max(...reg)<340)
  await refresh(b,13);await b.locator('#deck-jungle').click();await b.locator('#deck-wide').click();await b.locator('#voyage[data-wide=true]').waitFor()
  for(let t=14;t<=16;t++)await step(a,t)
  const v=await state(0);assert.equal(v.freshet.opens,16);assert.equal(v.freshet.closed,false);assert.equal(v.interregions.jungle.rack,1)
  const ledger=await profile[0].newPage()
  await ledger.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type.startsWith('webgl')?null:get.call(this,type,...args)}})
  await ledger.goto(app.url);await ledger.locator('#jungle-ledger').waitFor()
  await ledger.locator('#jungle-ledger').getByRole('button',{name:'Visit Alder Rope Stage'}).click()
  await ledger.locator('#jungle-ledger .reed-terms').getByText(/1 used at the ferry/).waitFor();await ledger.close()
  console.log((worker?'Local D1':'SQLite')+' kept the two old orders. T6 loom, T7 coil, T8 high-water dispatch, T9 Alder. Sedge commission reopened with its low-water dispatch at T10; cargo reached the bend T11 and Alder T12. T13 one hawser raised both timber loads for the T16 reopening. Private filing, 390px touch, reduced motion, keyboard and fallback ledger passed. Loom sample '+fps+' fps.')
}

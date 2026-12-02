// Runs only against the packaged public Worker on loopback, with a new device save.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {mkdir,mkdtemp,rm} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {Miniflare} from 'miniflare'
import {recordViewport} from '../world/viewport-recording.mjs'

const before=process.argv.includes('--before'),label=before?'before':'after'
const mobile=process.argv.includes('--phone'),ledger=process.argv.includes('--ledger'),film=process.argv.includes('--film')
const away=process.argv.includes('--away'),counter=process.argv.includes('--counter'),repriced=process.argv.includes('--requote')
const landscape=process.argv.includes('--landscape'),missedCutoff=process.argv.includes('--missed-cutoff')
const temp=await mkdtemp(path.join(os.tmpdir(),'crownreach-follow-salt-'))
const out=path.resolve('outputs',counter?'salt-counter':'first-voyage')
const executablePath=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p=>p&&existsSync(p))
const worker=new Miniflare({host:'127.0.0.1',port:0,cf:false,modules:true,scriptPath:'dist/server/index.js',
  compatibilityDate:'2026-06-01',d1Databases:['DB'],outboundService:()=>{throw Error('Unexpected outbound request')}})
const start=Date.UTC(2024,4,10),origin=(await worker.ready).origin,errors=[],writes=[]
let ctx,page,stop
const use=b=>mobile?b.tap():b.press('Enter')
const desk=()=>page.locator(ledger?'#march-ledger':'#march-slip')
async function open(tide){
  ctx=await chromium.launchPersistentContext(path.join(temp,'device'),{executablePath,headless:true,
    viewport:landscape?{width:740,height:360}:mobile?{width:390,height:844}:{width:1000,height:660},hasTouch:mobile,reducedMotion:mobile||ledger?'reduce':'no-preference',
    args:ledger?['--disable-webgl']:[]})
  await ctx.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort())
  if(mobile&&!ledger)await ctx.addInitScript(()=>{
    // Count actual GL submissions without waking the renderer.
    const gl=WebGL2RenderingContext.prototype
    window.relayDraws=0
    for(const key of ['drawArrays','drawElements']){
      const draw=gl[key]
      gl[key]=function(...args){window.relayDraws++;return draw.apply(this,args)}
    }
  })
  page=ctx.pages()[0];page.setDefaultTimeout(12000)
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.method()!=='GET')writes.push(r.method())})
  await page.clock.setFixedTime(start+(tide-4)*60000)
  await page.goto(origin);await page.getByRole('link',{name:'Four-region solo practice'}).click()
  await page.locator(ledger?'#march-ledger':'.bridge-ready').waitFor()
}
async function advance(tide){
  await page.clock.setFixedTime(start+(tide-4)*60000)
  await use(page.locator(ledger?'#refresh':'#deck-refresh'))
  await page.waitForFunction(t=>document.body.innerText.includes('Tide '+t),tide)
}
async function saved(){
 return page.evaluate(()=>new Promise((resolve,reject)=>{
   const open=indexedDB.open('crownreach-solo-soundings')
   open.onerror=()=>reject(open.error)
   open.onsuccess=()=>{const db=open.result,r=db.transaction('voyages').objectStore('voyages').get('coast')
     r.onsuccess=()=>{db.close();const s=r.result;resolve({tide:s.world.tide,own:s.world.interregions.traders[s.seat],seat:s.seat,order:s.world.kingdoms[s.seat]?.order})}}
 }))
}
async function playCounter(){
  const barge=desk().getByRole('button',{name:/^Well & barge/}),ridge=desk().getByRole('button',{name:/^Ridge road/})
  const format=landscape?'landscape':mobile?'phone':'desktop'
  if(film)stop=await recordViewport(ctx,page,path.join(out,'rose-stall-to-paid-quay.webm'),{everyNthFrame:2,frameLimit:300})
  if(film){await use(ridge);await page.waitForTimeout(850)}
  await use(barge);await page.waitForTimeout(650)
  const box=await page.locator(ledger?'#march-ledger':'#deck-context').boundingBox()
  console.log('Selected barge',label,format,JSON.stringify(box))
  if(!ledger)await page.screenshot({path:path.join(out,label+'-'+format+'.png')})
  if(before)return
  assert.equal((await saved()).order,null)
  const back=desk().getByRole('button',{name:'Discard salt quote'}),pay=desk().locator('.march-file')
  for(const el of [ridge,barge,pay,back]){
    const size=await el.boundingBox()
    assert.ok(size.width>=44&&size.height>=44)
  }
  assert.ok(await pay.evaluate(el=>{
    const s=getComputedStyle(el)
    return s.backgroundColor.startsWith('rgb(')&&s.opacity==='1'
  }),'Visible commit has an opaque background')
  await use(back)
  assert.equal((await saved()).order,null)
  assert.ok(await barge.evaluate(el=>el===document.activeElement))
  await use(ridge);if(film)await page.waitForTimeout(750)
  await use(barge)
  if(repriced||missedCutoff){
    const stock=desk().locator('.salt-docket span').first()
    assert.match(await stock.innerText(),/1 load/)
    if(missedCutoff){
      await page.clock.setFixedTime(start+60000)
      await use(pay)
    }else await advance(5)
    await desk().getByText('Quote changed',{exact:true}).waitFor()
    assert.match(await stock.innerText(),/2 loads/)
    assert.equal((await saved()).order,null)
    await use(barge)
  }
  const initial=repriced||missedCutoff?5:4
  if(film)await page.waitForTimeout(850)
  assert.match(await pay.getAttribute('aria-label'),/Confirm.*2 stores/)
  await use(pay);await desk().getByText('Withdraw order').waitFor()
  assert.equal((await saved()).order.course,'barge')
  await use(desk().getByRole('button',{name:/Follow salt relay/}))
  for(let t=initial+1;t<=initial+3;t++){await advance(t);await page.waitForTimeout(film?1100:100)}
  if(film){await advance(initial+4);await page.waitForTimeout(1250);await stop();stop=null}
  await ctx.close();ctx=null;await open(initial+4)
  const sale=await saved();assert.equal(sale.own.receipt.result,'sold')
  assert.equal(sale.own.receipt.tide,initial+4);assert.ok(sale.own.receipt.amount>0)
  assert.equal(sale.own.credit,sale.own.receipt.amount)
  if(!film){
    const receipt=ledger?page.locator('#return-summary'):page.locator('#deck-detail')
    await receipt.getByText(new RegExp('Salt sold.*'+sale.own.credit+' credits')).waitFor()
  }
  if(!film){
    const market=page.locator('#return-market')
    if(!ledger&&await market.isVisible())await use(market)
    await use(desk().getByRole('button',{name:'Visit Rose Steps'}))
    await use(desk().getByRole('button',{name:/^Well & barge/}))
    assert.match(await desk().locator('.march-file').getAttribute('aria-label'),/Confirm.*2 credits/)
    await use(desk().getByRole('button',{name:'Discard salt quote'}))
    assert.equal((await saved()).own.credit,sale.own.credit)
  }
  assert.deepEqual(errors,[]);assert.deepEqual(writes,[])
  console.log('Cold sale T'+sale.own.receipt.tide+' paid '+sale.own.credit+'; no shared writes.')
}
async function playRelay(){
  await use(desk().getByRole('button',{name:/^Well & barge/}));await use(desk().locator('.march-file'))
  await desk().getByText('Withdraw order').waitFor()
  if(film)stop=await recordViewport(ctx,page,path.join(out,label+'-rose-to-galehaven.webm'),{everyNthFrame:2,frameLimit:450})
  if(!before)await use(desk().getByRole('button',{name:/Follow salt relay/}))
  for(const [tide,site] of [[5,'rose'],[6,'well'],[7,'slip'],[8,'market']]){
    if(away&&tide===8){await ctx.close();ctx=null;await open(8)}
    else await advance(tide)
    const s=await saved();assert.equal(s.tide,tide)
    if(tide<8)assert.equal(s.own.cargo.at,site)
    else{assert.equal(s.own.receipt.result,'sold');assert.equal(s.own.receipt.amount,5);assert.equal(s.own.credit,5)}
    await page.waitForTimeout(mobile||ledger?250:tide>=7?3000:1700)
    const name=await page.locator(ledger?'#march-ledger h3':'#deck-name').textContent()
    console.log('T'+tide,site,name)
    if(!before)assert.equal(name,['Rose Steps','Tamarisk Well','Sirocco Slip','Galehaven Smokehouse'][tide-5])
    if(mobile&&!ledger&&tide===5){
      await use(page.locator('#deck-wide'));await page.locator('#voyage[data-wide=true]').waitFor()
      await page.locator('#strategic-atlas .relay-mark:visible').waitFor()
    }
    if(mobile&&!ledger&&tide===6){
      assert.equal(await page.locator('#voyage').getAttribute('data-wide'),'true')
      await use(page.locator('#deck-wide'));await page.locator('#voyage[data-wide=false]').waitFor()
    }
    if(!ledger&&tide===8&&!away)await page.screenshot({path:path.join(out,label+(mobile?'-phone':'-desktop')+'-sale.png')})
  }
  if(stop){await stop();stop=null}
  const paid=await saved()
  if(mobile&&!ledger&&!before){
    const draws=await page.evaluate(()=>window.relayDraws);assert.ok(draws>0)
    await page.waitForTimeout(700);assert.equal(await page.evaluate(()=>window.relayDraws),draws)
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    console.log('Reduced-motion idle: 0 GL submissions in 700 ms.')
  }
  if(!before&&!away){
    await use(desk().getByRole('button',{name:'Leave relay'}))
    assert.equal(await page.evaluate(()=>document.activeElement?.tagName),ledger?'H3':'H2')
    assert.deepEqual(await saved(),paid)
  }
  await ctx.close();ctx=null;await open(8)
  assert.deepEqual(await saved(),paid)
  if(!ledger){
    if(!await desk().isVisible()){
      await use(page.locator('#region-index'));await use(page.locator('#deck-march'))
    }
    await page.locator('#deck-name').getByText('Galehaven Smokehouse').waitFor()
  }
  if(!ledger||!before)await desk().getByText(/Sold for 5/).waitFor()
  assert.deepEqual(errors,[]);assert.deepEqual(writes,[])
  console.log('One paid barge, five credits, same saved state after reopening.',label,{mobile,ledger})
}
try{
  await mkdir(out,{recursive:true});await open(4)
  if(ledger){
    await page.locator('#name').fill('Lantern Relay')
    await page.locator('#merchant-path').press('Space');await use(page.locator('#found button'))
  }else{
    await use(page.locator('#deck-found'));await page.locator('#deck-charter-name').fill('Lantern Relay')
    await page.locator('#deck-merchant').check();await use(page.locator('#deck-founder button[type=submit]'))
    await use(page.locator('#footing-choices').getByRole('button',{name:/Carry rose salt/}))
  }
  if(counter)await playCounter()
  else await playRelay()
}finally{
  try{await ctx?.close()}finally{try{await worker.dispose()}finally{await rm(temp,{recursive:true,force:true,maxRetries:3})}}
}

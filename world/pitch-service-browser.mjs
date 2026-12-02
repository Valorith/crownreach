import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {serve} from './server.mjs'
import {createReliefCoast,found,setOrders,tick} from './engine.mjs'
import {openAtlas} from './regional-trade.mjs'
import {recordViewport} from './viewport-recording.mjs'

function fishingGround(time){
  const w=createReliefCoast(time)
  openAtlas(w)
  if(process.argv.includes('--before'))delete w.interregions.winter.catchFund // Archived pre-share ledger shape.
  const book=(name,order)=>{
    const seat=found(w,name,undefined,'merchant')
    setOrders(w,seat,{tide:w.tide,policy:'harvest',order})
  }
  book('Tarhands',{type:'winter-run',region:'white',source:'frost',course:'runners'})
  book('Rose Yard',{type:'regional-load',region:'ochre',source:'rose',course:'barge'})
  while(w.tide<10)tick(w)
  return w
}
let time=Date.now(),browser,stop
const baseline=process.argv.includes('--before'),runners=process.argv.includes('--runners'),phone=process.argv.includes('--phone'),out=path.resolve('outputs','pitch-service')
const host=await serve({file:':memory:',regions:'play',port:0,initial:fishingGround,now:()=>time})
try{
  await mkdir(out,{recursive:true})
  const chrome=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium'].find(s=>s&&existsSync(s))
  browser=await chromium.launch({executablePath:chrome,headless:true})
  const context=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1000,height:700},hasTouch:phone,reducedMotion:phone?'reduce':'no-preference'}),p=await context.newPage(),errors=[]
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(9000)
  await p.goto(host.url);await p.locator('#deck-found').click();await p.locator('#deck-charter-name').fill('Bell Trades')
  await p.locator('#deck-merchant').check();await p.locator('#deck-founder button[type=submit]').press('Enter')
  await p.locator('#region-index').click();await p.locator('#deck-winter').click()
  await p.getByRole('button',{name:'Visit Cairnwick Station'}).press('Enter')
  const read=async()=>(await p.request.get(host.url+'/state')).json(),initial=await read()
  assert.equal(initial.interregions.winter.extraCatch,1)
  await p.waitForTimeout(700)
  if(!phone)await p.screenshot({path:path.join(out,baseline?'before.png':'after.png')})
  const canvas=p.locator('#coast-canvas')
  if(!baseline)assert.equal(await canvas.getAttribute('data-pitch-dispatch'),'cutter')
  if(!baseline&&process.argv.includes('--film'))stop=await recordViewport(context,p,path.join(out,'fishery-dispatch.webm'))
  const lanes=p.locator('#winter-slip .winter-courses')
  async function advance(){
    const current=await read();time=current.due
    await p.locator('#deck-refresh').press('Enter')
    await p.locator('#deck-age').getByText('Tide '+(current.tide+1),{exact:true}).waitFor()
    await p.waitForTimeout(550)
  }
  if(runners){
    await p.waitForTimeout(800);await advance();await advance()
    assert.equal(await canvas.getAttribute('data-pitch-dispatch'),'runners')
  }
  const button=lanes.getByRole('button',{name:runners?/Ice runners/:/Lee cutter/})
  if(phone)await button.tap();else await button.press('Enter')
  await p.waitForTimeout(750)
  await p.locator('#winter-slip .winter-file').press('Enter');await p.locator('#winter-slip .booking-confirm').press('Enter')
  await p.locator('#winter-slip .winter-file').getByText('Withdraw pitch run').waitFor()
  for(let i=0;i<(runners?3:4);i++)await advance()
  const end=await read(),receipt=end.interregions.own.winterReceipt
  assert.equal(receipt.course,runners?'runners':'cutter');assert.equal(receipt.tide,runners?15:14)
  assert.equal(receipt.amount,(runners?2:1)+(initial.interregions.winter.catchShare??0))
  if(phone){
    assert.ok(await p.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches))
    await canvas.evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
    const ledger=p.locator('#winter-ledger')
    await ledger.getByRole('button',{name:'Visit Amber Strand'}).tap()
    await ledger.getByRole('button',{name:/Lee cutter · T/}).tap()
    assert.match(await ledger.getByRole('button',{name:/Lee cutter · T/}).getAttribute('aria-description'),new RegExp('pays '+(1+end.interregions.winter.catchShare)+' credit'))
    await ledger.locator('.winter-status').getByText('Dress 2 nets · salt needed for catch',{exact:true}).waitFor()
  }
  assert.deepEqual(errors,[])
  console.log(JSON.stringify({quoted:initial.interregions.winter.catchShare??0,receipt,net:end.interregions.own.credit}))
}finally{try{if(stop)await stop()}finally{if(browser)await browser.close();await host.close()}}

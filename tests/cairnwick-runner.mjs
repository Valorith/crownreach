import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'
import {openCaptainMap} from './fixtures/captain-map.mjs'
import {recordViewport} from '../world/viewport-recording.mjs'
import {PERIOD} from '../world/engine.mjs'

const baseline=process.argv.includes('--baseline'),out='outputs/cairnwick-runner'
const game=await openPackagedGame(),errors=[]
let browser
try{
  const cookie=await game.captain('North')
  async function request(url,body){
    const res=await game.dispatch(url,{method:body?'POST':'GET',headers:{cookie,origin:playOrigin,'content-type':'application/json'},body:body&&JSON.stringify(body)})
    assert.ok(res.ok,await res.clone().text());return res.json()
  }
  async function tide(n){
    const v=await request('/state')
    await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-(n-v.tide-1)*PERIOD-100).run()
    const result=await request('/state');assert.equal(result.tide,n);return result
  }
  await request('/found',{name:'North Pilot',mooring:0,path:'merchant'});await tide(7)
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe'})
  const p=await openCaptainMap(browser,()=>game,cookie,false,errors),c=p.locator('#coast-canvas')
  await p.locator('#region-index').press('Enter');await p.locator('#deck-winter').press('Enter')
  await p.locator('#winter-slip .winter-courses').getByRole('button',{name:/Ice runners/}).press('Enter')
  await p.locator('#winter-slip .winter-file').press('Enter');await p.locator('#winter-slip .booking-confirm').press('Enter')
  await p.locator('#winter-slip .winter-file').getByText('Withdraw pitch run').waitFor()
  await p.locator('#deck-close').press('Enter')
  async function refresh(n){
    const result=await tide(n);await p.locator('#deck-refresh').press('Enter')
    await p.locator('#deck-age').getByText('Tide '+n,{exact:true}).waitFor()
    return result.interregions.own
  }
  async function shot(name){
    await p.waitForTimeout(250);await mkdir(out,{recursive:true})
    await p.screenshot({path:out+'/'+(baseline?'before':'after')+'-'+name+'.png'})
  }
  assert.equal((await refresh(8)).winterReceipt.result,'loaded');await shot('loaded')
  await p.emulateMedia({reducedMotion:'no-preference'})
  assert.equal((await refresh(9)).winterReceipt.result,'held')
  if(!baseline){
    await p.locator('#coast-canvas[data-winter-travel=braking]').waitFor()
    await p.locator('#coast-canvas[data-winter-travel=held]').waitFor()
  }
  await p.emulateMedia({reducedMotion:'reduce'});await shot('held')
  if(!baseline)assert.equal(await c.getAttribute('data-winter-travel'),'held')
  const draws=()=>c.evaluate(el=>Number(el.dataset.draws))
  let start=await draws();await p.waitForTimeout(450);assert.equal(await draws()-start,0)
  if(!baseline){
    // Land on the actual visible keg and kiln stack in the fixed 1120 × 760 shot.
    for(const [x,y] of [[496,389],[599,191]]){
      await p.mouse.click(x,y);await p.locator('#deck-name').getByText('Cairnwick Station',{exact:true}).waitFor()
      await p.locator('#deck-close').press('Enter')
    }
    const phone=await openCaptainMap(browser,()=>game,cookie,true,errors)
    await phone.locator('#region-index').tap();await phone.locator('#deck-winter').tap()
    await phone.locator('#deck-close').tap()
    await phone.locator('#coast-canvas[data-winter-travel=held]').waitFor()
    await phone.screenshot({path:out+'/held-390.png'})
    await phone.touchscreen.tap(138,435)
    await phone.locator('#deck-name').getByText('Cairnwick Station',{exact:true}).waitFor()
    await phone.context().close()
  }
  await p.emulateMedia({reducedMotion:'no-preference'});await p.waitForTimeout(500)
  start=await draws();const now=performance.now();await p.waitForTimeout(1200)
  console.log('station frames/sec',((await draws()-start)*1000/(performance.now()-now)).toFixed(1))
  await refresh(13)
  const stop=process.argv.includes('--film')?await recordViewport(p.context(),p,out+'/freeze-departure.webm',{frameLimit:90}):null
  try{
    if(stop)await p.waitForTimeout(600)
    const moved=await refresh(14);assert.equal(moved.cargo.at,'gate')
    await p.locator('#coast-canvas[data-winter-travel=sled]').waitFor()
    await p.locator('#coast-canvas[data-winter-travel=settled]').waitFor()
  }finally{if(stop)await stop()}
  const paid=await refresh(15);assert.equal(paid.winterReceipt.amount,2);assert.equal(paid.cargo,null)
  await p.reload();assert.equal((await request('/state')).interregions.own.credit,2)
  assert.deepEqual(errors,[])
}finally{try{await browser?.close()}finally{await game.close()}}

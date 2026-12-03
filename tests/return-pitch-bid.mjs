import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {PERIOD} from '../world/engine.mjs'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'
import {openCaptainMap,openMapInContext} from './fixtures/captain-map.mjs'

const baseline=process.argv.includes('--baseline'),out='outputs/return-pitch-bid'
const game=await openPackagedGame(),errors=[],cookies=[]
const chrome=process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe'
const writes=[]
const observed={dispatch(path,options){
  if(options.method==='POST')writes.push(path)
  return game.dispatch(path,options)
}}
let browser
try{
  await mkdir(out,{recursive:true})
  async function request(i,path='/state',body){
    const r=await game.dispatch(path,{method:body?'POST':'GET',headers:{cookie:cookies[i],origin:playOrigin,'content-type':'application/json'},body:body&&JSON.stringify(body)})
    assert.ok(r.ok,await r.clone().text());return r.json()
  }
  const revision=()=>game.coast.prepare('SELECT revision FROM preview_sea WHERE id=1').first('revision')
  async function advance(from,to){
    await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-(to-from-1)*PERIOD-100).run()
  }
  browser=await chromium.launch({executablePath:chrome})
  for(const [i,name] of ['West Sounder','East Sounder'].entries()){
    cookies.push(await game.captain(name));await request(i,'/found',{name,path:'merchant',mooring:4})
    const p=await openCaptainMap(browser,()=>game,cookies[i],!!i,errors)
    const act=b=>i?b.tap():b.press('Enter'),swap=p.locator('#deck-view')
    await act(swap);await p.locator('#paper-chart select').selectOption('frost');await act(swap)
    const desk=p.locator('#winter-slip');await act(desk.getByRole('button',{name:/Fennec Pans/}).first())
    await act(desk.locator('.winter-file'));await act(desk.locator('.booking-confirm'))
    await desk.getByRole('button',{name:/Withdraw pitch run/}).waitFor()
    assert.equal((await request(i)).me.order.course,'pans')
    await p.context().close()
  }
  const pending=await openCaptainMap(browser,()=>observed,cookies[0],false,errors)
  await pending.locator('#deck-name').getByText('Cairnwick Station').waitFor()
  assert.match(await pending.locator('#winter-slip .winter-status').innerText(),/filed for T5/i)
  await pending.locator('#winter-slip').getByRole('button',{name:'Withdraw pitch run'}).waitFor()
  await pending.context().close()
  await advance(4,7)
  const states=await Promise.all([request(0),request(1)])
  const lost=states.findIndex(v=>v.interregions.own.winterReceipt?.result==='missed'),won=1-lost
  assert.notEqual(lost,-1)
  const miss=states[lost].interregions.own
  assert.deepEqual([miss.winterReceipt.tide,miss.cargo,miss.credit,states[lost].me.order],[5,null,0,null])
  assert.equal(states[won].interregions.own.cargo.course,'pans')
  const missedRevision=await revision()
  const p=await openCaptainMap(browser,()=>observed,cookies[lost],true,errors)
  const mark=p.locator('#deck-filed'),yard=p.locator('#winter-slip')
  console.log('T7 cold return',await mark.isVisible(),await p.locator('#deck-context').isVisible(),states[lost].homecoming?.since)
  if(!baseline){
    await mark.getByText('Pitch bid missed').waitFor()
    assert.match(await mark.getAttribute('aria-label'),/No charge.*Compare pitch yards/)
    assert.ok((await mark.boundingBox()).height>=44)
    await p.screenshot({path:out+'/return-mark.png'})
    await mark.tap()
  }else{
    await p.locator('#deck-view').tap();await p.locator('#paper-chart select').selectOption('frost');await p.locator('#deck-view').tap()
  }
  const line=await yard.locator('.winter-status').innerText()
  console.log('yard',line)
  if(!baseline)assert.match(line,/T5.*no charge/i)
  assert.equal(await yard.locator('.booking-confirm').isVisible(),false)
  await p.screenshot({path:out+'/'+(baseline?'before':'after')+'.png'})
  if(!baseline){
    await p.locator('#deck-close').tap()
    assert.equal(await mark.isVisible(),false)
  }
  assert.deepEqual(writes,[]);assert.deepEqual((await request(lost)).interregions.own,miss)
  await p.context().close()
  // Reopen on a separate device at real Chrome page zoom. Visiting the yard is read-only.
  if(!baseline){
    const zoom=await chromium.launchPersistentContext('',{executablePath:chrome,viewport:null,args:['--window-size=1280,850'],reducedMotion:'reduce'})
    try{
      const original=await zoom.pages()[0].evaluate(()=>devicePixelRatio)
      const settings=await zoom.newPage()
      await settings.goto('chrome://settings/appearance')
      await settings.locator('#zoomLevel').selectOption({label:'200%'})
      await settings.close()
      const page=await openMapInContext(zoom,()=>observed,cookies[lost],errors)
      assert.ok(await page.evaluate(ratio=>devicePixelRatio>=1.99*ratio&&document.documentElement.scrollWidth<=innerWidth,original))
      const slip=page.getByRole('button',{name:/Pitch bid missed on tide 5/})
      for(let i=0;i<100&&!(await slip.evaluate(b=>document.activeElement===b));i++)await page.keyboard.press('Tab')
      assert.ok(await slip.evaluate(b=>document.activeElement===b))
      await page.keyboard.press('Enter')
      await page.locator('#winter-slip .winter-status').getByText(/T5.*no charge/i).waitFor()
      assert.ok(await page.locator('#deck-name').evaluate(b=>document.activeElement===b))
      console.log('200% keyboard return',await page.evaluate(()=>[innerWidth,innerHeight]))
    }finally{await zoom.close()}
  }
  if(!baseline){
    const paperBrowser=await chromium.launch({executablePath:chrome,args:['--disable-webgl']})
    try{
      const device=await paperBrowser.newContext({viewport:{width:360,height:740},hasTouch:true,reducedMotion:'reduce'})
      const page=await openMapInContext(device,()=>observed,cookies[lost],errors,'#paper-fallback')
      await page.locator('#paper-fallback').tap()
      const slip=page.getByRole('button',{name:/Pitch bid missed on tide 5/})
      await slip.tap()
      const places=page.locator('#paper-chart select')
      assert.equal(await places.inputValue(),'frost')
      assert.match(await page.locator('#winter-slip .winter-status').innerText(),/T5.*no charge/i)
      await page.locator('#winter-slip').getByRole('button',{name:'Visit Amber Strand'}).tap()
      assert.equal(await places.inputValue(),'drift','the chart follows the yard selected from the failed bid')
      assert.ok(await page.locator('#deck-view').isHidden())
      await page.locator('#deck-close').tap()
      assert.ok(await slip.isHidden())
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
      console.log('360 px, WebGL off: inspected missed bid, switched yards, closed without filing')
    }finally{await paperBrowser.close()}
  }
  assert.equal(await revision(),missedRevision)
  await advance(7,11)
  const paid=await request(won),receipt=paid.interregions.own.winterReceipt
  const paidRevision=await revision()
  const w=await openCaptainMap(browser,()=>observed,cookies[won],false,errors)
  assert.deepEqual([receipt.at,receipt.tide,paid.interregions.own.credit,paid.interregions.own.cargo],['fennec',9,2,null])
  console.log('T11 settled',await w.locator('#deck-name').innerText(),await w.locator('#deck-caption').innerText(),await w.locator('#deck-detail').innerText())
  assert.equal(await w.locator('#deck-name').innerText(),'Fennec Pans')
  assert.match(await w.locator('#march-slip .pitch-landing').innerText(),/2 credits paid/i)
  assert.equal(await w.locator('#coast-canvas').getAttribute('data-winter-travel'),'settled')
  assert.equal(await w.locator('#deck-filed').isVisible(),false)
  await w.reload();await w.locator('.bridge-ready').waitFor()
  await w.locator('#march-slip .pitch-landing').waitFor()
  await w.locator('#coast-canvas[data-winter-travel=settled]').waitFor()
  assert.equal(await w.locator('#coast-canvas').getAttribute('data-winter-travel'),'settled')
  assert.deepEqual((await request(won)).interregions.own,paid.interregions.own)
  assert.equal(await revision(),paidRevision)
  assert.deepEqual(writes,[]);assert.deepEqual(errors,[])
  console.log('No return POSTs, duplicate credit or browser errors.')
}finally{try{await browser?.close()}finally{await game.close()}}

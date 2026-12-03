import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {recordViewport} from '../world/viewport-recording.mjs'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'
import {openCaptainMap} from './fixtures/captain-map.mjs'

const out='outputs/fennec-handoff',baseline=process.argv.includes('--baseline'),medium=process.argv.includes('--medium')
const prefix=(baseline?'before':'after')+(medium?'-medium':'-close')
const still=process.argv.includes('--still')
const game=await openPackagedGame(),errors=[]
let browser
try{
  await mkdir(out,{recursive:true})
  const ship=await game.captain('North'),buyer=await game.captain('South')
  async function api(cookie,path,body){
    const res=await game.dispatch(path,{method:body?'POST':'GET',headers:{cookie,origin:playOrigin,'content-type':'application/json'},body:body&&JSON.stringify(body)})
    const v=await res.json();assert.ok(res.ok,v.error);return v
  }
  for(const [i,c] of [ship,buyer].entries())await api(c,'/found',{name:i?'Pan Trader':'Pitch Hauler',path:'merchant',mooring:i?4:0})
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe'})
  const p=await openCaptainMap(browser,()=>game,ship,false,errors),canvas=p.locator('#coast-canvas')
  async function visit(page,site){
    await page.locator('#deck-view').press('Enter');await page.locator('#paper-chart select').selectOption(site)
    await page.locator('#deck-view').press('Enter')
  }
  async function tide(n){
    // Only the disposable fixture deadline is advanced. Stock, receipts and loads settle in the Worker.
    await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-100).run()
    await p.locator('#deck-refresh').press('Enter')
    await p.locator('#deck-age').getByText('Tide '+n,{exact:true}).waitFor()
    return api(ship,'/state')
  }
  await visit(p,'frost')
  const desk=p.locator('#winter-slip')
  await desk.locator('.winter-courses').getByRole('button',{name:/Fennec Pans/}).press('Enter')
  await desk.locator('.winter-file').press('Enter');await desk.locator('.booking-confirm').press('Enter')
  await desk.locator('.winter-file').getByText('Withdraw pitch run').waitFor()
  await p.locator('#deck-close').press('Enter')
  const loaded=await tide(5);assert.equal(loaded.interregions.own.cargo.good,'pitch')
  if(!baseline&&!medium&&!still)await p.screenshot({path:out+'/cairnwick-loaded.png'})
  for(const [t,at] of [[6,'steps'],[7,'skerry'],[8,'slip']])assert.equal((await tide(t)).interregions.own.cargo.at,at)
  await api(buyer,'/orders',{tide:8,policy:'harvest',order:{type:'regional-load',region:'ochre',source:'fennec',course:'ridge'}})
  await visit(p,'fennec');await p.locator('#deck-close').press('Enter')
  if(medium){await p.locator('#deck-minus').press('Enter');await p.locator('#deck-minus').press('Enter')}
  if(process.argv.includes('--detail'))for(let i=0;i<3;i++)await p.locator('#deck-plus').press('Enter')
  if(!still)await p.emulateMedia({reducedMotion:'no-preference'})
  await p.waitForTimeout(500)
  const draws=()=>canvas.evaluate(b=>Number(b.dataset.draws)),start=await draws(),clock=performance.now()
  await p.waitForTimeout(1200);console.log(prefix,'stationary frames/s',((await draws()-start)*1000/(performance.now()-clock)).toFixed(1))
  const film=process.argv.includes('--film')?await recordViewport(p.context(),p,out+'/pitch-to-the-pan.webm',{frameLimit:150}):null
  try{
    if(film)await p.waitForTimeout(400)
    const v=await tide(9)
    assert.deepEqual([v.interregions.own.credit,v.interregions.own.cargo,v.interregions.winter.panLift.primed,v.interregions.winter.panLift.landings],[2,null,true,1])
    if(still){
      assert.equal(await canvas.getAttribute('data-pan-pitch'),'lined')
      assert.equal(await canvas.getAttribute('data-winter-travel'),'settled')
    }else if(!baseline)await p.locator('#coast-canvas[data-winter-travel=unloading-pitch]').waitFor()
    await p.locator('#coast-canvas[data-winter-travel=settled]').waitFor()
    if(film)await p.waitForTimeout(450)
  }finally{if(film)await film()}
  await p.emulateMedia({reducedMotion:'reduce'});await p.waitForTimeout(220)
  if(!still)await p.screenshot({path:out+'/'+(process.argv.includes('--detail')?'detail':prefix)+'-t9.png'})
  const n=await draws();await p.waitForTimeout(450);assert.equal(await draws(),n)
  const other=await api(buyer,'/state')
  assert.equal(other.interregions.winter.panLift.primed,true)
  assert.equal(other.interregions.own.cargo.good,'salt')
  assert.notEqual(other.interregions.own.winterReceipt?.course,'pans')
  const phone=await openCaptainMap(browser,()=>game,buyer,true,errors)
  await visit(phone,'fennec');await phone.locator('#deck-close').tap()
  if(!baseline){
    assert.equal(await phone.locator('#coast-canvas').getAttribute('data-pan-pitch'),'lined')
    assert.equal(await phone.locator('#coast-canvas').getAttribute('data-winter-travel'),'settled')
    if(!medium&&!still)await phone.screenshot({path:out+'/public-lined-390.png'})
  }
  const used=await tide(10);assert.equal(used.interregions.winter.panLift.lots,1);assert.equal(used.interregions.winter.panLift.primed,false)
  assert.equal(used.interregions.own.credit,2)
  if(!baseline)assert.equal(await canvas.getAttribute('data-pan-pitch'),'spent')
  assert.deepEqual(errors,[])
}finally{try{await browser?.close()}finally{await game.close()}}

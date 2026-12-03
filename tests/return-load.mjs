import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {mkdir,mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {openCaptainMap} from './fixtures/captain-map.mjs'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'
import {PERIOD} from '../world/engine.mjs'
import {recordViewport} from '../world/viewport-recording.mjs'

const baseline=process.argv.includes('--baseline')
const storage=await mkdtemp(path.join(tmpdir(),'crownreach-return-load-'))
const output=path.resolve('outputs/return-load',baseline?'before':'after')
const chrome=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium'].find(p=>p&&existsSync(p))
let game,browser
const errors=[],cookies=[]
async function api(i,route,body){
  const res=await game.dispatch(route,{method:body?'POST':'GET',headers:{cookie:cookies[i],origin:playOrigin,'content-type':'application/json'},body:body&&JSON.stringify(body)})
  const result=await res.json();assert.ok(res.ok,route+' '+res.status+' '+JSON.stringify(result.error));return result
}
async function advance(from,to){
  await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-(to-from-1)*PERIOD-150).run()
  assert.equal((await api(0,'/state')).tide,to)
}
async function inspect(phone){
  const writes=[],page=await openCaptainMap(browser,()=>game,cookies[0],phone,errors)
  const use=async locator=>phone?locator.tap():locator.press('Enter')
  try{
    if(!phone)await page.emulateMedia({reducedMotion:'no-preference'})
    page.on('request',r=>{if(!['GET','HEAD'].includes(r.method()))writes.push(new URL(r.url()).pathname)})
    const span=()=>page.evaluate(()=>window.readTripSpan())
    const loc=id=>page.locator('#'+id)
    const heading=loc('deck-name')
    await heading.getByText('Sirocco Slip',{exact:true}).waitFor()
    await use(loc('deck-close'))
    await use(loc('deck-minus'));await use(loc('deck-minus'))
    const chosen=await span()
    const opponent=await api(1,'/state')
    const locator=loc('deck-filed')
    if(baseline){
      assert.equal(await locator.isVisible(),false)
      if(phone)await page.screenshot({path:path.join(output,'orient-phone.png')})
      await use(loc('region-index'));await use(loc('deck-march'))
    }else{
      assert.match(await locator.getAttribute('aria-label'),/Rose Steps.*Galehaven Smokehouse.*Sirocco Slip/)
      if(phone)await page.screenshot({path:path.join(output,'orient-phone.png')})
      await use(locator)
    }
    await heading.getByText('Sirocco Slip',{exact:true}).waitFor()
    const after=await span()
    console.log(phone?'390px':'desktop','chosen span',chosen,'after locating',after)
    if(!baseline){
      assert.equal(after,chosen)
      await page.waitForFunction(()=>window.tripPosition().centerError<.02&&Math.abs(window.tripPosition().span-window.readTripSpan())<.02)
      if(!phone)assert.ok(await heading.evaluate(el=>document.activeElement===el),'Keyboard focus follows the explicit locator')
    }
    await use(loc('deck-view'))
    assert.equal(await page.getByLabel('Select a place on the strategic map').inputValue(),'slip')
    await use(loc('deck-view'))
    assert.equal(await heading.textContent(),'Sirocco Slip')
    assert.equal(await span(),after)
    if(!baseline){
      await use(loc('march-slip').getByRole('button',{name:'Watch Tamarisk Well'}))
      await heading.getByText('Tamarisk Well',{exact:true}).waitFor()
      await use(loc('deck-minus'))
      const yardScale=await span()
      const film=!phone&&process.argv.includes('--film')
      const stop=film?await recordViewport(page.context(),page,path.join(output,'well-to-barge.webm'),{everyNthFrame:1,frameLimit:180}):null
      if(film)await page.waitForTimeout(1400)
      if(phone)await page.screenshot({path:path.join(output,'yard-phone.png')})
      await use(locator)
      await heading.getByText('Sirocco Slip',{exact:true}).waitFor()
      assert.equal(await span(),yardScale)
      if(stop){await page.waitForTimeout(1600);await stop()}
      if(phone)await page.screenshot({path:path.join(output,'located-phone.png')})
    }
    assert.deepEqual(writes,[]);assert.deepEqual(await api(1,'/state'),opponent)
  }finally{await page.context().close()}
}
try{
  await mkdir(output,{recursive:true})
  game=await openPackagedGame({storage})
  for(const [i,name] of ['Salt Carrier','Yard Builder'].entries()){
    cookies.push(await game.captain(name))
    await api(i,'/found',{name,mooring:i?4:0,path:'merchant'})
  }
  await api(0,'/orders',{tide:4,policy:'harvest',order:{type:'regional-load',region:'ochre',source:'rose',course:'barge'}})
  await api(1,'/orders',{tide:4,policy:'harvest',order:{type:'well-build',region:'ochre',plan:'shed'}})
  await advance(4,5)
  await api(1,'/orders',{tide:5,policy:'harvest',order:{type:'well-build',region:'ochre',plan:'derrick'}})
  await advance(5,7)
  await game.close();game=await openPackagedGame({storage,first:false})
  const carrier=await api(0,'/state'),builder=await api(1,'/state')
  assert.equal(carrier.interregions.own.cargo.at,'slip')
  assert.equal(builder.interregions.own.cargo,null)
  assert.equal(builder.interregions.regions[0].wellWorks.fit,'derrick')
  assert.deepEqual(carrier.interregions.regions[0].wellWorks,builder.interregions.regions[0].wellWorks)
  browser=await chromium.launch({executablePath:chrome,headless:true})
  const observer=await openCaptainMap(browser,()=>game,cookies[1],true,errors)
  assert.equal(await observer.getByRole('button',{name:/Locate your.*cargo/}).count(),0)
  await observer.context().close()
  const dispatch=game.dispatch
  game.dispatch=async(route,options)=>{
    const res=await dispatch(route,options)
    if(!route.endsWith('/coast-camera.js'))return res
    const src=await res.text(),marker='  return {resume,update:'
    assert.ok(src.includes(marker))
    return new Response(src.replace(marker,'  window.readTripSpan=()=>targetSpan;window.tripPosition=()=>({span,centerError:Math.hypot(focus.x-caravan.position.x,focus.y-caravan.position.z)});\n'+marker),{headers:{'content-type':'text/javascript'}})
  }
  await inspect(false);await inspect(true);assert.deepEqual(errors,[])
}finally{try{await browser?.close();await game?.close()}finally{await rm(storage,{recursive:true,force:true,maxRetries:3})}}

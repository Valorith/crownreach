import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {openMapInContext} from './fixtures/captain-map.mjs'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'

const chrome=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium'].find(p=>p&&existsSync(p))
const game=await openPackagedGame()
let browser,releaseRead
try{
  browser=await chromium.launch({executablePath:chrome})
  const pages=[],cookies=[],errors=[]
  for(const name of ['Watcher','Joiner']){
    const cookie=await game.captain(name)
    cookies.push(cookie)
    const context=await browser.newContext({viewport:{width:1120,height:760},reducedMotion:'reduce'})
    if(name==='Watcher')await context.addInitScript(()=>{
      // Observe the camera handed to Three's actual draw using its developer-tools hook.
      window.__THREE_DEVTOOLS__=new EventTarget()
      window.__THREE_DEVTOOLS__.addEventListener('observe',({detail:renderer})=>{
        if(!renderer.isWebGLRenderer)return
        const draw=renderer.render
        renderer.render=function(scene,camera){
          const result=draw.call(this,scene,camera)
          if(camera.isOrthographicCamera)window.observedBoardCamera=[...camera.position.toArray(),camera.left,camera.right,camera.top,camera.bottom]
          return result
        }
      })
    })
    const page=await openMapInContext(context,()=>game,cookie,errors)
    pages.push(page)
    await page.locator('#deck-found').press('Enter')
    await page.locator('#deck-charter-name').fill(name)
    await page.locator('#deck-merchant').check()
    await page.locator('#deck-founder button[type=submit]').press('Enter')
    await page.locator('#footing-choices button').first().waitFor()
    if(!await page.locator('#deck-march').isVisible())await page.locator('#region-index').click()
    await page.locator('#deck-march').click()
    await page.getByRole('button',{name:'Visit Tamarisk Well',exact:true}).click()
    await page.locator('#march-slip [data-design="shed"]').click()
  }
  const [watcher,joiner]=pages
  const read=async i=>(await game.dispatch('/state',{headers:{cookie:cookies[i]}})).json()
  const advance=async page=>{
    await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-100).run()
    const response=page.waitForResponse(r=>new URL(r.url()).pathname==='/state')
    await page.locator('#deck-refresh').press('Enter')
    return (await response).json()
  }
  const camera=()=>watcher.evaluate(()=>window.observedBoardCamera)
  const selection=()=>watcher.locator('#deck-name').innerText()
  const before=await read(0),picked=await selection()
  assert.equal(picked,'Tamarisk Well')
  assert.ok(await watcher.locator('#coast-canvas').isVisible())
  await watcher.bringToFront()
  await watcher.mouse.move(820,400)
  await watcher.mouse.wheel(0,180)
  await watcher.waitForTimeout(450)
  const rect=await camera()

  const panel=watcher.locator('#world-contact')
  const writes=[]
  watcher.on('request',r=>{if(r.method()==='POST')writes.push(new URL(r.url()).pathname)})
  // Hold a pre-loss refresh across the disconnect, as on a slow outstanding read.
  const intercepted=Promise.withResolvers(),resume=Promise.withResolvers()
  releaseRead=resume.resolve
  let hold=true,blocked=false,reads=0
  await watcher.route('**/state*',async route=>{
    reads++
    if(hold){
      hold=false
      const saved=await game.dispatch('/state',{headers:{cookie:cookies[0]}})
      const body=await saved.text()
      intercepted.resolve()
      await resume.promise
      return route.fulfill({status:200,contentType:'application/json',body}).catch(()=>{})
    }
    if(blocked)return route.abort('internetdisconnected')
    return route.fallback()
  })
  await watcher.locator('#deck-refresh').press('Enter')
  await watcher.waitForFunction(()=>document.readyState==='complete')
  await Promise.race([intercepted.promise,new Promise((_,reject)=>{
    const timer=setTimeout(()=>reject(Error('The in-flight refresh did not reach the local adapter')),9000)
    timer.unref()
  })])
  blocked=true
  await watcher.context().setOffline(true)
  await panel.waitFor()
  assert.match(await panel.innerText(),new RegExp('Showing tide '+before.tide))
  await watcher.locator('#march-slip').getByRole('button',{name:'Confirm build'}).press('Enter')
  assert.equal((await read(0)).me.order,null)
  assert.deepEqual(writes,[])
  async function confirm(page){
    const [reply]=await Promise.all([
      page.waitForResponse(r=>new URL(r.url()).pathname==='/orders'&&r.request().method()==='POST'),
      page.locator('#march-slip').getByRole('button',{name:'Confirm build'}).press('Enter')
    ])
    assert.equal(reply.status(),200)
  }
  await confirm(joiner)
  assert.equal((await read(1)).me.order.plan,'shed')
  const built=await advance(joiner)
  assert.equal(built.interregions.regions[0].wellWorks.plan,'shed')
  const offlineReads=reads
  blocked=false
  await watcher.context().setOffline(false)
  await watcher.waitForFunction(()=>navigator.onLine)
  resume.resolve()
  await panel.waitFor({state:'hidden',timeout:3500})
  assert.equal(await watcher.locator('#deck-age').innerText(),'Tide '+built.tide)
  assert.equal(reads-offlineReads,1,'Reconnect should perform one new read')
  assert.match(await watcher.locator('#march-slip').innerText(),/No order was sent/)
  await watcher.locator('#march-slip').getByRole('button',{name:'Review choices'}).press('Enter')
  await watcher.locator('#march-slip [data-design="gallery"]').waitFor()
  assert.equal(await selection(),picked)
  const restored=await camera()
  assert.equal(rect?.length,7)
  assert.deepEqual(restored,rect)
  assert.deepEqual(writes,[])
  await watcher.locator('#deck-view').press('Enter')
  assert.equal(await selection(),picked)
  await watcher.locator('#deck-view').press('Enter')
  await watcher.locator('#march-slip [data-design="gallery"]').press('Enter')
  await confirm(watcher)
  assert.deepEqual(writes,['/orders'])
  assert.equal((await read(0)).me.order.plan,'gallery')
  assert.equal((await read(1)).me.order,null)
  const upgraded=await advance(joiner)
  assert.equal(upgraded.interregions.regions[0].wellWorks.fit,'gallery')
  assert.deepEqual((await read(0)).interregions.regions[0].wellWorks,upgraded.interregions.regions[0].wellWorks)
  assert.deepEqual(writes,['/orders'])
  assert.deepEqual(errors,[])
  // Exercise the page visibility guard across two complete 30-second poll periods.
  await watcher.evaluate(()=>{
    Object.defineProperty(document,'hidden',{configurable:true,value:true})
    document.dispatchEvent(new Event('visibilitychange'))
  })
  const hiddenReads=reads
  await watcher.waitForTimeout(61000)
  assert.equal(reads,hiddenReads)
  await watcher.evaluate(()=>{
    delete document.hidden
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await watcher.locator('#deck-age').getByText('Tide '+upgraded.tide,{exact:true}).waitFor()
  assert.equal(reads,hiddenReads+1,'Returning to the foreground should fetch one current view')
  assert.deepEqual(writes,['/orders'])
  console.log('Offline tide',before.tide,'recovered tide',built.tide,'with',rect,'camera position and frustum preserved and the same chart selection. One gallery order, settled at',upgraded.tide,'; zero state polls over 61 s of emulated background visibility.')
}finally{releaseRead?.();try{await browser?.close()}finally{await game.close()}}

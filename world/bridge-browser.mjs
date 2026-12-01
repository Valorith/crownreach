import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {mkdtemp,mkdir,rm} from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {serve} from './server.mjs'
import {PERIOD} from './engine.mjs'

const chrome=process.env.CHROME_PATH||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium'].find(existsSync)
const temp=await mkdtemp(path.join(os.tmpdir(),'crownreach-bridge-'))
const capture=process.argv.includes('--capture'),output=path.resolve('outputs','coast-in-3d'),file=path.join(temp,'sea.sqlite')
let time=Date.UTC(2026,11,1),server,browser,ctx,page
const errors=[]
const start=()=>serve({port:0,relief:true,file,now:()=>time})
const view=async()=>await (await ctx.request.get(server.url+'/state')).json()
async function enter(options={}){
  ctx=await browser.newContext(options)
  page=await ctx.newPage();page.setDefaultTimeout(20000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text())}if(e.text().includes('engraved chart:'))console.log(e.text())})
  await page.addInitScript(()=>{
    window.deckInputs=[]
    for(const event of ['click','pointerup'])document.addEventListener(event,e=>{
      window.deckInputs.push([event,e.target.closest('[id]')?.id??'',Math.round(e.clientX),Math.round(e.clientY)])
      if(window.deckInputs.length>12)window.deckInputs.shift()
    },true)
  })
  await page.goto(server.url)
  await page.locator('.bridge-ready').waitFor()
  await page.waitForFunction(()=>Number(document.querySelector('#coast-canvas').dataset.draws)>0)
}
async function shot(name){if(capture)await page.screenshot({path:path.join(output,name+'.png')})}
async function settle(ms=800){await page.waitForTimeout(ms)}
try{
  await mkdir(output,{recursive:true})
  server=await start();browser=await chromium.launch({executablePath:chrome,headless:true})
  const config={viewport:{width:1240,height:760}}
  await enter(config)
  await page.locator('#deck-found').click()
  await page.locator('#deck-charter-name').fill('Cairn Admiralty')
  await page.locator('#deck-founder button[type=submit]').click()
  await page.locator('#deck-place').getByText('Cairn Admiralty').waitFor()
  await page.locator('#deck-close').click()
  await settle();await shot('harbour-close')
  const performance=await page.evaluate(async()=>{
    const c=document.querySelector('#coast-canvas'),gl=c.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info')
    const initial=Number(c.dataset.draws),begin=window.performance.now()
    await new Promise(ok=>setTimeout(ok,1500))
    return {renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'WebGL2',fps:Math.round(1000*(Number(c.dataset.draws)-initial)/(window.performance.now()-begin)),width:c.width,height:c.height}
  })
  console.log('Close harbour',performance)
  if(process.argv.includes('--measure')){
    const timings=[]
    for(let i=0;i<7;i++){
      const nextPaint=page.evaluate(()=>new Promise(resolve=>{
        document.getElementById('deck-nav').addEventListener('click',()=>{
          const start=window.performance.now();requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(window.performance.now()-start)))
        },{once:true,capture:true})
      }))
      await page.locator('#deck-nav').click();timings.push(Math.round(await nextPaint))
      await page.locator('#deck-close').click()
    }
    console.log('Landing selection to second animation frame (ms)',timings.sort((a,b)=>a-b))
    await page.locator('#deck-ledger').click();await settle(200)
    const stopped=await canvasFrames(page);await settle(500);assert.equal(await canvasFrames(page),stopped)
    await page.locator('#back-bridge').click()
  }
  await page.locator('#deck-wide').click();await page.locator('#voyage[data-wide=true]').waitFor();await settle();await shot('soundings-wide')
  const canvas=page.locator('#coast-canvas');await canvas.focus();await page.keyboard.press('ArrowRight')
  await page.locator('#deck-context').waitFor();await page.keyboard.press('Escape')
  await page.locator('#deck-nav').click();await page.locator('#deck-action').getByText(/^Land /).waitFor()
  await settle(800);await page.locator('#deck-effort button[value="2"]').click()
  if(capture){
    await page.locator('#deck-home').click()
    const stop=await recordViewport(ctx,page,path.join(output,'charted-landing.webm'))
    try{
      await settle(350);await page.locator('#deck-wide').click();await page.locator('#voyage[data-wide=true]').waitFor();await settle(420)
      await page.locator('#deck-nav').click();await settle(850)
      await page.locator('#deck-effort button[value="2"]').click()
      await land();await settle(1100)
    }finally{await stop()}
  }else await land()
  async function land(){
    await page.locator('#deck-action').click();await page.getByRole('button',{name:'Withdraw order',exact:true}).waitFor()
    time+=PERIOD;await page.locator('#deck-refresh').click();await page.locator('#deck-notice').getByText(/secured/).waitFor()
  }
  const v=await view(),claim=v.journal.at(-1).events.find(e=>e.kind==='claim'&&e.seat===v.me.seat)
  assert.ok(claim&&v.owners[claim.tile]===v.me.seat)
  await page.locator('#deck-close').click()
  const step=async n=>{
    time+=n*PERIOD
    await page.locator('#deck-refresh').click()
    await page.locator('#deck-age').getByText('Tide '+(v.tide+Math.round((time-firstLanding)/PERIOD)),{exact:true}).waitFor()
  }
  const firstLanding=time
  await step(10)
  await page.locator('#deck-flood').click()
  await page.locator('#deck-name').getByText('Alder ferry',{exact:true}).waitFor()
  await settle(900);await shot('alder-ferry-washout')
  const stopFerry=capture?await recordViewport(ctx,page,path.join(output,'alder-ferry-repair.webm')):null
  try{
    await page.locator('#deck-wide').click();await page.locator('#voyage[data-wide=true]').waitFor()
    await settle(500);await shot('alder-ferry-strategic')
    assert.equal(await page.locator('#deck-name').innerText(),'Alder ferry')
    await page.locator('#deck-wide').click();await page.locator('#voyage[data-wide=false]').waitFor();await settle(650)
    for(const loads of [1,2]){
      await page.locator('#deck-action').getByText(/Send timber/).click()
      assert.equal((await view()).me.order.type,'timber')
      await step(1);assert.equal((await view()).freshet.loads,loads)
      await page.locator('#deck-detail').getByText(new RegExp(loads+'/2 timber')).waitFor();await settle(330)
    }
    await step(1);await page.locator('#deck-detail').getByText(/Open to traffic/).waitFor()
    assert.equal((await view()).journal.flatMap(j=>j.events).filter(e=>e.kind==='ferry-open' && e.tide===18).length,1)
    await settle(650);await shot('alder-ferry-repaired')
  }finally{if(stopFerry)await stopFerry()}
  const storage=await ctx.storageState();await ctx.close();ctx=null;await server.close();server=await start()
  await enter({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',storageState:storage})
  assert.equal((await view()).me.name,'Cairn Admiralty')
  const touch=await ctx.newCDPSession(page)
  const beforePinch=await page.locator('#coast-canvas').getAttribute('data-draws')
  const contacts=(x,y)=>[{x:195-x,y:370-y,id:1},{x:195+x,y:370+y,id:2}]
  await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:contacts(38,0)})
  await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:contacts(76,8)})
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await page.waitForFunction(n=>document.querySelector('#coast-canvas').dataset.draws!==n,beforePinch)
  await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:190,y:340,id:1}]})
  await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:227,y:360,id:1}]})
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await touch.detach();await settle(500)
  await page.locator('#deck-nav').tap();await settle()
  const still=await canvasFrames(page);await settle(450);assert.equal(await canvasFrames(page),still)
  await page.locator('#deck-close').tap()
  const box=await page.locator('#coast-canvas').boundingBox()
  await page.touchscreen.tap(Math.round(box.width*.52),Math.round(box.height*.42))
  await page.locator('#deck-context').waitFor()
  await page.locator('#deck-nav').tap();await settle(200);await shot('phone-selection')
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await page.locator('#deck-flood').tap();await page.locator('#deck-detail').getByText(/Open to traffic/).waitFor()
  assert.equal((await view()).freshet.loads,2)
  await settle(180);await shot('phone-ferry')
  await page.locator('#deck-close').tap();await page.locator('#deck-home').tap()
  await page.locator('#deck-close').tap();await page.locator('#deck-unit').tap()
  assert.match(await page.locator('#deck-caption').innerText(),/(cutter|company)/i)
  await page.locator('#deck-ledger').tap();await page.locator('#back-bridge').tap()
  assert.equal(await page.evaluate(()=>scrollY),0)
  await ctx.close();ctx=await browser.newContext({viewport:{width:800,height:650},storageState:storage})
  await ctx.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(kind,...args){return kind.startsWith('webgl')?null:original.call(this,kind,...args)}
  })
  page=await ctx.newPage();await page.goto(server.url)
  await page.locator('#voyage').waitFor({state:'hidden'});await page.locator('#title').getByText('Cairn Admiralty').waitFor()
  assert.equal((await view()).freshet.loads,2)
  assert.deepEqual(errors,[])
  console.log('Real landing tile',claim.tile,'on tide',v.tide,'cold return on 390px, touch selection, keyboard and reduced motion passed.')
}catch(error){
  if(page && !page.isClosed()){
    const v=await view();console.error('Local coast on failure',{tide:v.tide,store:v.me?.stores,routes:v.routes.length,
      notice:await page.locator('#deck-notice').textContent(),name:await page.locator('#deck-name').textContent(),
      scroll:await page.evaluate(()=>[scrollY,visualViewport.scale]),inputs:await page.evaluate(()=>window.deckInputs),errors})
  }
  throw error
}finally{await ctx?.close();await browser?.close();await server?.close();await rm(temp,{recursive:true,force:true})}
async function canvasFrames(p){return Number(await p.locator('#coast-canvas').getAttribute('data-draws'))}

// Record the real composed viewport, including controls and canvas. The encoder is
// an existing Playwright helper or an explicitly supplied FFMPEG_PATH.
async function recordViewport(context,p,destination){
  const ffmpeg=process.env.FFMPEG_PATH || [1013,1012,1011].map(v=>path.join(process.env.LOCALAPPDATA??'','ms-playwright','ffmpeg-'+v,'ffmpeg-win64.exe')).find(existsSync)
  if(!ffmpeg)throw Error('Set FFMPEG_PATH to an installed encoder to capture the viewport.')
  const cdp=await context.newCDPSession(p),frames=[]
  cdp.on('Page.screencastFrame',e=>{
    if(frames.length<250)frames.push({t:e.metadata.timestamp,jpeg:Buffer.from(e.data,'base64')})
    cdp.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{})
  })
  await cdp.send('Page.startScreencast',{format:'jpeg',quality:85,maxWidth:1000,maxHeight:660,everyNthFrame:2})
  return async()=>{
    await cdp.send('Page.stopScreencast');await cdp.detach()
    assert.ok(frames.length>5)
    const encoder=spawn(ffmpeg,['-loglevel','error','-y','-f','image2pipe','-c:v','mjpeg','-r','15','-i','pipe:0','-an','-c:v','libvpx','-b:v','2000k',destination],{stdio:['pipe','ignore','inherit'],windowsHide:true})
    const complete=once(encoder,'exit')
    let i=0
    for(let t=frames[0].t;t<=frames.at(-1).t;t+=1/15){
      while(i+1<frames.length&&frames[i+1].t<=t)i++
      if(!encoder.stdin.write(frames[i].jpeg))await once(encoder.stdin,'drain')
    }
    encoder.stdin.end();const [status]=await complete;assert.equal(status,0)
    console.log('Recorded',frames.length,'viewport frames over',(frames.at(-1).t-frames[0].t).toFixed(1),'seconds.')
  }
}

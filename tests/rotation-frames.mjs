import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {mkdir,mkdtemp,rm,writeFile} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {createRequire} from 'node:module'
import {Miniflare} from 'miniflare'
import {nativeGuest} from './intermittent.mjs'
import {recordViewport} from '../world/viewport-recording.mjs'

const {PNG}=createRequire(import.meta.url)('playwright-core/lib/utilsBundle')
const observe=process.argv.includes('--observe'),slow=process.argv.includes('--constrained')
const label=(observe?'before':'after')+(slow?'-constrained':'-normal')
const out=path.resolve('outputs','rotation-recovery'),tmp=await mkdtemp(path.join(os.tmpdir(),'cr-rotation-'))
const chrome=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p=>p&&existsSync(p))
const time=Date.UTC(2024,4,10)
let worker
// Detect the measured #295a5b backing behind the HUD. The gradient shades it slightly.
function flatFrame(data){
  const pic=PNG.sync.read(Buffer.from(data,'base64'))
  let exposed=0,total=0
  for(let y=Math.floor(pic.height*.25);y<pic.height*.69;y+=3)for(let x=Math.floor(pic.width*.05);x<pic.width*.95;x+=3){
    const i=4*(y*pic.width+x)
    if(Math.abs(pic.data[i]-41)<=3&&Math.abs(pic.data[i+1]-90)<=4&&Math.abs(pic.data[i+2]-91)<=4)exposed++
    total++
  }
  return exposed/total>.18
}
try{
  await mkdir(out,{recursive:true})
  worker=new Miniflare({host:'127.0.0.1',port:0,cf:false,modules:true,scriptPath:'dist/server/index.js',compatibilityDate:'2026-06-01',d1Databases:['DB'],outboundService:()=>{throw Error('Unexpected outbound request')}})
  const origin=(await worker.ready).origin
  await nativeGuest(chrome,tmp,async(ctx,p)=>{
    await ctx.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort())
    const errors=[];p.on('pageerror',e=>errors.push(e.message))
    const cdp=await ctx.newCDPSession(p),loc=id=>p.locator('#'+id)
    p.setDefaultTimeout(10000)
    await p.emulateMedia({reducedMotion:'reduce'})
    await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5})
    if(slow)await cdp.send('Emulation.setCPUThrottlingRate',{rate:4})
    const viewport=(w,h)=>cdp.send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:slow?1:2,mobile:true,screenOrientation:{type:w>h?'landscapePrimary':'portraitPrimary',angle:w>h?90:0}})
    const tap=async el=>{
      await el.waitFor();await el.scrollIntoViewIfNeeded()
      const point=await el.evaluate(e=>{const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return {x,y,ok:e.contains(document.elementFromPoint(x,y))}})
      assert.ok(point.ok,await el.textContent())
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:point.x,y:point.y}]})
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    }
    await viewport(375,667);await p.clock.setFixedTime(time);await p.goto(origin)
    await tap(p.getByRole('link',{name:'Four-region solo practice'}))
    await p.locator('.bridge-ready').waitFor();await tap(loc('deck-found'))
    await loc('deck-charter-name').fill('Reed Runner');await loc('deck-merchant').check();await tap(p.locator('#deck-founder button[type=submit]'))
    await tap(loc('footing-choices').getByRole('button',{name:/Carry rose salt/}))
    const desk=loc('march-slip'),barge=desk.getByRole('button',{name:/^Well & barge/})
    await tap(barge);await p.waitForTimeout(400)
    const graphics=await p.evaluate(()=>{
      const c=document.getElementById('coast-canvas'),gl=c.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info')
      const a=window.rotationRun={canvas:c,changes:[],lost:0,restored:0}
      for(const dim of ['width','height']){
        const prop=Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype,dim)
        Object.defineProperty(c,dim,{get(){return prop.get.call(this)},set(v){
          const draws=this.dataset.draws
          prop.set.call(this,v)
          queueMicrotask(()=>a.changes.push({dim,v,yieldedClear:draws===this.dataset.draws}))
        }})
      }
      c.addEventListener('webglcontextlost',()=>a.lost++);c.addEventListener('webglcontextrestored',()=>a.restored++)
      return {browser:navigator.userAgent,renderer:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)}
    })
    let batch=null
    cdp.on('Page.screencastFrame',f=>{
      if(batch&&batch.length<30)batch.push(f.data)
      cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{})
    })
    const transitions=[]
    async function swap(w,h,view){
      await p.evaluate(()=>window.rotationRun.changes.length=0)
      batch=[]
      await cdp.send('Page.startScreencast',{format:'png',maxWidth:420,maxHeight:420,everyNthFrame:1})
      await viewport(w,h)
      await p.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h,[w,h])
      await p.waitForTimeout(550)
      await cdp.send('Page.stopScreencast')
      const frames=batch;batch=null
      const changes=await p.evaluate(()=>window.rotationRun.changes)
      if(slow&&w>h&&view==='close'){
        // Keep the first composed frames, including a portrait frame if Chrome emitted one.
        const tiles=frames.slice(0,6).map(data=>PNG.sync.read(Buffer.from(data,'base64')))
        const sheet=new PNG({width:240*tiles.length,height:240})
        for(const [i,pic] of tiles.entries()){
          const scale=Math.min(240/pic.width,240/pic.height)
          for(let y=0;y<Math.floor(pic.height*scale);y++)for(let x=0;x<Math.floor(pic.width*scale);x++){
            const j=4*(Math.floor(y/scale)*pic.width+Math.floor(x/scale))
            const dest=4*(y*sheet.width+i*240+x)
            pic.data.copy(sheet.data,dest,j,j+4)
          }
        }
        await writeFile(path.join(out,label+'-turn.png'),PNG.sync.write(sheet))
      }
      const flat=frames.filter(flatFrame)
      const r={view,w,h,frames:frames.length,flat:flat.length,writes:changes.length,yielded:changes.filter(x=>x.yieldedClear).length}
      transitions.push(r);assert.ok(r.frames>0&&r.writes>0,JSON.stringify(r))
      assert.equal(await loc('deck-name').textContent(),'Rose Steps')
      assert.equal(await loc('voyage').getAttribute('data-wide'),String(view==='wide'))
    }
    await swap(667,375,'close');await swap(375,667,'close')
    await tap(loc('deck-wide'));await p.locator('#voyage[data-wide=true]').waitFor();await p.waitForTimeout(300)
    await swap(667,375,'wide');await swap(375,667,'wide')
    const cover=await ctx.newPage();await cover.bringToFront();await p.waitForFunction(()=>document.hidden,null,{polling:60})
    const draws=()=>loc('coast-canvas').getAttribute('data-draws')
    const hiddenStart=await draws();await viewport(667,375);await p.waitForTimeout(350);assert.equal(await draws(),hiddenStart)
    await p.bringToFront();await p.waitForFunction(()=>!document.hidden);await cover.close()
    await p.waitForTimeout(500);assert.equal(await loc('voyage').getAttribute('data-wide'),'true')
    await tap(loc('deck-wide'));await p.locator('#voyage[data-wide=false]').waitFor()
    await swap(375,667,'close')
    const idle=await draws();await p.waitForTimeout(750);const idleDraws=Number(await draws())-Number(idle)
    assert.equal(idleDraws,0)
    const survived=await p.evaluate(()=>window.rotationRun.canvas===document.querySelector('#coast-canvas')&&!window.rotationRun.lost)
    assert.ok(survived)
    const filming=process.argv.includes('--film')
    const stopFilm=filming?await recordViewport(ctx,p,path.join(out,'restore-and-sale.webm'),{everyNthFrame:1}):null
    if(filming)await p.waitForTimeout(550)
    await p.evaluate(()=>{
      const gl=window.rotationRun.canvas.getContext('webgl2')
      window.rotationRun.loss=gl.getExtension('WEBGL_lose_context')
      window.rotationRun.loss.loseContext()
    })
    const ledger=loc('march-ledger')
    await ledger.waitFor();if(filming)await ledger.scrollIntoViewIfNeeded()
    if(filming)await p.waitForTimeout(650)
    await tap(ledger.getByRole('button',{name:/^Well & barge/}));await tap(ledger.locator('.march-file'))
    const withdraw=ledger.getByRole('button',{name:'Withdraw order'})
    await withdraw.waitFor();await withdraw.focus()
    assert.ok(await withdraw.evaluate(el=>el===document.activeElement))
    await p.evaluate(()=>{window.rotationRun.ledgerFocus=document.activeElement;window.rotationRun.loss.restoreContext()})
    await p.waitForFunction(()=>window.rotationRun.restored===1)
    const returnMap=loc('back-bridge')
    const recovered=await returnMap.isVisible()
    if(recovered){
      assert.ok(await ledger.isVisible())
      assert.ok(await p.evaluate(()=>document.activeElement===window.rotationRun.ledgerFocus))
      await tap(returnMap);await p.locator('.bridge-ready').waitFor();await desk.getByText('Withdraw order').waitFor()
      await p.waitForTimeout(450)
      assert.equal(await loc('deck-name').textContent(),'Rose Steps')
      const image=await p.screenshot()
      assert.ok(!flatFrame(image),'Restored view must show the map')
    }
    if(recovered){
      const follow=desk.getByRole('button',{name:'Follow salt relay'})
      await tap(follow)
    }
    const refresh=loc(recovered?'deck-refresh':'refresh')
    for(let t=5;t<=8;t++){await p.clock.setFixedTime(time+(t-4)*60000);await tap(refresh);await p.waitForFunction(t=>document.body.innerText.includes('Tide '+t),t);if(filming)await p.waitForTimeout(450)}
    const paid=await p.evaluate(()=>new Promise((resolve,reject)=>{
      const op=indexedDB.open('crownreach-solo-soundings');op.onerror=()=>reject(op.error)
      op.onsuccess=()=>{const db=op.result,q=db.transaction('voyages').objectStore('voyages').get('coast')
        q.onsuccess=()=>{db.close();const {world,seat}=q.result,t=world.interregions.traders[seat];resolve([world.tide,t.credit,t.receipt?.amount])}}
    }))
    assert.deepEqual(paid,[8,5,5])
    if(recovered)await desk.getByText(/Sold for 5/).waitFor()
    if(stopFilm){await p.waitForTimeout(650);await stopFilm()}
    if(recovered){
      await tap(loc('deck-home'));await p.waitForTimeout(400)
      const homeName=await loc('deck-name').textContent()
      await tap(loc('deck-close'))
      // A finger already resting on the map belongs to the old layout.
      const down={x:165,y:305}
      assert.ok(await p.evaluate(({x,y})=>document.elementFromPoint(x,y)===rotationRun.canvas,down))
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[down]})
      await viewport(667,375);await p.waitForTimeout(400)
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      assert.ok(!await loc('deck-context').isVisible(),'A held finger may not pick across rotation')
      const center=await loc('coast-canvas').boundingBox()
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:center.x+center.width/2,y:center.y+center.height*.45}]})
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      await loc('deck-context').waitFor()
      assert.equal(await loc('deck-name').textContent(),homeName)
    }
    assert.deepEqual(errors,[])
    const result={graphics,transitions,idleDraws,recovered,paid}
    await writeFile(path.join(out,label+'.json'),JSON.stringify(result,null,2))
    console.log(JSON.stringify(result))
    if(!observe){assert.ok(recovered);assert.ok(transitions.every(t=>t.yielded===0&&t.flat===0))}
  })
}finally{try{await worker?.dispose()}finally{await rm(tmp,{recursive:true,force:true,maxRetries:5,retryDelay:200})}}

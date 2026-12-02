// Chromium touch emulation on loopback. The background check requires native tab visibility.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {mkdir,mkdtemp,rm} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {Miniflare} from 'miniflare'
import {nativeGuest} from './intermittent.mjs'
import {serve} from '../world/server.mjs'
import {recordViewport} from '../world/viewport-recording.mjs'

const baseline=process.argv.includes('--baseline'),film=process.argv.includes('--film')
const tmp=await mkdtemp(path.join(os.tmpdir(),'crownreach-small-screen-')),out=path.resolve('outputs','small-screen')
const chrome=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(f=>f&&existsSync(f))
const start=Date.UTC(2024,4,10)
let worker,frontier
try{
  await mkdir(out,{recursive:true})
  worker=new Miniflare({host:'127.0.0.1',port:0,cf:false,modules:true,scriptPath:'dist/server/index.js',compatibilityDate:'2026-06-01',
    d1Databases:['DB'],outboundService:()=>{throw Error('Unexpected outbound request')}})
  const publicURL=(await worker.ready).origin
  await nativeGuest(chrome,tmp,async(ctx,p)=>{
    const cdp=await ctx.newCDPSession(p),errors=[];p.setDefaultTimeout(9000)
    p.on('pageerror',err=>errors.push(err.message))
    await ctx.route('**/*',r=>[publicURL,frontier?.url].includes(new URL(r.request().url()).origin)?r.continue():r.abort())
    await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5})
    async function rotate(width,height){
      await cdp.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:2,mobile:true,
        screenOrientation:{type:width>height?'landscapePrimary':'portraitPrimary',angle:width>height?90:0}})
      await p.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h,[width,height],{polling:100})
      await p.waitForTimeout(350)
    }
    const touch=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id,radiusX:5,radiusY:5}))})
    async function tap(x,y){await touch('touchStart',[[x,y]]);await touch('touchEnd',[])}
    async function hit(button,dx=0,dy=0){
      await button.waitFor()
      return button.evaluate((el,[dx,dy])=>{
        const r=el.getBoundingClientRect(),x=r.x+r.width/2+dx,y=r.y+r.height/2+dy
        return {x,y,w:r.width,h:r.height,clear:el.contains(document.elementFromPoint(x,y))}
      },[dx,dy])
    }
    async function press(button,dx=0,dy=0){
      const b=await hit(button,dx,dy)
      assert.ok(b.clear,JSON.stringify({button:await button.textContent(),...b}))
      await tap(b.x,b.y)
    }
    async function view(){return p.evaluate(()=>new Promise((resolve,reject)=>{
      const op=indexedDB.open('crownreach-solo-soundings');op.onerror=()=>reject(op.error)
      op.onsuccess=()=>{const db=op.result,r=db.transaction('voyages').objectStore('voyages').get('coast')
        r.onsuccess=()=>{db.close();const s=r.result;resolve({tide:s.world.tide,order:s.world.kingdoms[s.seat]?.order,trader:s.world.interregions.traders[s.seat]})}}
    }))}
    const loc=id=>p.locator('#'+id),desk=p.locator('#march-slip')
    async function advance(t){await p.clock.setFixedTime(start+(t-4)*60000);await press(loc('deck-refresh'));await age(t)}
    async function age(t){await loc('deck-age').getByText('Tide '+t,{exact:true}).waitFor()}
    await p.clock.setFixedTime(start);await p.goto(publicURL)
    async function saltVoyage(){
      await rotate(320,568)
      const entry=p.getByRole('link',{name:'Four-region solo practice'});await entry.scrollIntoViewIfNeeded();await press(entry)
      await p.locator('.bridge-ready').waitFor();await press(loc('deck-found'))
      await press(loc('deck-charter-name'));await loc('deck-charter-name').fill('Tamarisk Runner')
      await press(loc('deck-founder').getByText('Free merchant',{exact:true}));assert.ok(await loc('deck-merchant').isChecked())
      await press(p.locator('#deck-founder button[type=submit]'))
      await press(loc('footing-choices').getByRole('button',{name:/Carry rose salt/}));await p.waitForTimeout(700)
      const barge=desk.getByRole('button',{name:/^Well & barge/}),book=desk.locator('.march-file')
      await press(barge);await rotate(568,320)
      const before=await hit(book);console.log('Landscape booking',JSON.stringify(before),'focus',await p.evaluate(()=>document.activeElement.textContent?.slice(0,30)))
      // Check immediate input above; capture the settled landscape compositor frame.
      await p.waitForTimeout(700)
      await p.screenshot({path:path.join(out,baseline?'before-booking.png':'landscape-booking.png')})
      if(!before.clear&&baseline)await rotate(320,568)
      if(!baseline){
        assert.ok(before.clear&&before.h>=44&&before.w>=44,'The chosen crossing must be bookable without scrolling the world')
        assert.equal(await barge.evaluate(b=>b===document.activeElement),true)
        for(const dx of [-1,1])for(const dy of [-1,1])assert.ok((await hit(book,dx*(before.w/2-3),dy*(before.h/2-3))).clear,'The whole 44px booking target must be exposed')
        const marginX=before.x-before.w/2-3
        assert.ok(await p.evaluate(([x,y])=>!document.elementFromPoint(x,y)?.closest('button'),[marginX,before.y]))
        await tap(marginX,before.y);assert.equal((await view()).order,null,'A tap beside the ticket must not book cargo')
      }
      let finish
      if(film){
        await rotate(375,667);await p.waitForTimeout(350)
        finish=await recordViewport(ctx,p,path.join(out,'touch-relay.webm'),{everyNthFrame:2,frameLimit:450})
      }
      await press(book);await desk.getByText('Withdraw order').waitFor()
      assert.equal((await view()).order.course,'barge')
      await rotate(375,667);await press(desk.getByRole('button',{name:'Follow salt relay'}))
      await advance(5);await p.waitForTimeout(950);await press(loc('deck-wide'))
      await p.locator('#voyage[data-wide=true]').waitFor();await p.waitForTimeout(600)
      if(!film)await rotate(667,375)
      assert.equal(await loc('voyage').getAttribute('data-wide'),'true')
      await advance(6);await press(loc('deck-wide'));await p.locator('#voyage[data-wide=false]').waitFor()
      await rotate(375,667);await p.waitForTimeout(550)
      const state=await view(),canvas=await loc('coast-canvas').boundingBox()
      const x=canvas.x+85,y=canvas.y+160
      await touch('touchStart',[[x-18,y],[x+18,y]])
      await touch('touchMove',[[x-23,y],[x+23,y]])
      await touch('touchEnd',[])
      assert.deepEqual(await view(),state,'Pinch may not file or replace an order')
      await advance(7)
      if(film)await p.locator('#coast-canvas[data-relay=walking]').waitFor()
      else{
        await p.waitForTimeout(2400)
        await p.clock.setFixedTime(start+240000);await press(loc('deck-refresh'))
        await p.locator('#coast-canvas[data-relay=sailing]').waitFor()
      }
      const cover=await ctx.newPage();await cover.bringToFront()
      await p.waitForFunction(()=>document.hidden,null,{polling:100,timeout:5000});await p.waitForTimeout(1600)
      if(film){
        await p.clock.setFixedTime(start+240000)
        const asleep=await view()
        assert.equal(asleep.tide,7);assert.equal(asleep.trader.cargo.at,'slip')
      }
      await p.bringToFront();await p.waitForFunction(()=>!document.hidden);await cover.close()
      await age(8);await p.locator('#coast-canvas[data-relay=settled]').waitFor();await p.waitForTimeout(450)
      const paid=await view();assert.equal(paid.trader.receipt.amount,5);assert.equal(paid.trader.credit,5)
      assert.equal(await loc('deck-name').textContent(),'Galehaven Smokehouse')
      await desk.getByText(/Sold for 5/).waitFor()
      if(finish)await finish()
      await press(loc('deck-refresh'));assert.deepEqual(await view(),paid)
      console.log(film?'T7 deadline passed in background; paid on return':'Hidden during final sailing animation', 'T8, five credits once')
    }
    if(!process.argv.includes('--frontier'))await saltVoyage()
    await worker.dispose();worker=null
    frontier=await serve({frontier:true,file:path.join(tmp,'frontier.sqlite'),port:0,now:()=>start})
    await rotate(375,667);await p.goto(frontier.url);await p.locator('.bridge-ready').waitFor()
    const mark=loc('strategic-atlas').getByRole('button',{name:'Rillwater Reach'})
    if(!await mark.isVisible())await press(loc('deck-wide'))
    await mark.waitFor();await p.waitForTimeout(550)
    await rotate(667,375);await p.waitForTimeout(700)
    const bb=await hit(mark);console.log('Rillwater entrance',JSON.stringify(bb));assert.ok(bb.w>=44&&bb.h>=44);await press(mark,-bb.w/2+6)
    await loc('deck-name').getByText('Merehaven',{exact:true}).waitFor()
    await rotate(320,568)
    if(!baseline)await p.locator('#voyage[data-wide=false]').waitFor()
    await p.waitForTimeout(450)
    const access=await (await ctx.request.get(frontier.url+'/state')).json();assert.equal(access.me,null)
    await touch('touchStart',[[74,153]]);await touch('touchMove',[[95,149]]);await touch('touchMove',[[121,145]]);await touch('touchEnd',[])
    assert.equal(await loc('deck-name').textContent(),'Merehaven')
    assert.equal((await (await ctx.request.get(frontier.url+'/state')).json()).me,null)
    if(!baseline){
      const mast=await p.locator('.deck-mast b').boundingBox(),clock=await loc('deck-refresh').boundingBox()
      assert.ok(mast.x+mast.width<=clock.x,'The wordmark must clear the tide control')
      await p.screenshot({path:path.join(out,'merehaven-entrance.png')})
    }
    await press(loc('deck-found'));await loc('deck-charter-name').fill('Hook Runner')
    await p.waitForTimeout(750)
    assert.equal(await loc('deck-charter-name').evaluate(el=>el===document.activeElement),true)
    await press(p.locator('#deck-founder button[type=submit]'))
    const footholds=loc('footing-choices')
    await footholds.getByRole('button').first().waitFor()
    const options=await footholds.getByRole('button').allTextContents()
    assert.ok(options.some(s=>/Hook Weir|Dry Sledway|Rillwater Mill/.test(s)),options.join('/'))
    assert.deepEqual(errors,[]);console.log('Rillwater entrance, orientation and pan retained selection; founding opened',options)
  })
}finally{
 try{await frontier?.close()}finally{try{await worker?.dispose()}finally{await rm(tmp,{recursive:true,force:true,maxRetries:5,retryDelay:200})}}
}

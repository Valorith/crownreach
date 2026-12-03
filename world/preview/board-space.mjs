// Measure the ordinary renderer and input handlers. The probe exposes observations only.
import assert from 'node:assert/strict'
import {mkdtemp,mkdir,rm} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import os from 'node:os'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {recordViewport} from '../viewport-recording.mjs'
import {localPreview} from './local.mjs'
const baseline=process.argv.includes('--before'),stage=baseline?'before':'after'
const captures=!process.argv.includes('--check-only')
const dir=await mkdtemp(path.join(os.tmpdir(),'crownreach-board-')),out=path.resolve('outputs/board-space')
let app,browser
try{
  if(captures)await mkdir(out,{recursive:true})
  app=await localPreview(dir,{fixtureAccounts:true,regions:'play',now:()=>Date.UTC(2026,11,1)})
  const executablePath=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium'].find(p=>p&&existsSync(p))
  browser=await chromium.launch({executablePath,headless:true})
  for(const phone of [false,true]){
    const ctx=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1160,height:720},hasTouch:phone,reducedMotion:'reduce'})
    const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message))
    const beforeSource=file=>execFileSync('git',['show','cc4cb9c:world/'+file],{encoding:'utf8',maxBuffer:1024*1024})
    if(baseline)for(const file of ['coast-mesh.js','winter-mesh.js','jungle-mesh.js'])
      await page.route('**/'+file,route=>route.fulfill({contentType:'text/javascript',body:beforeSource(file)}))
    await page.route('**/coast-camera.js',async route=>{
      const response=await route.fetch(),source=baseline?beforeSource('coast-camera.js'):await response.text(),marker='  function local(x,y)'
      assert.ok(source.includes(marker))
      const probe=String.raw`  window.boardMeasure={
        metrics:()=>({calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,span,selection:sel,
          pitch:Math.min(...geography.slice(1).map(p=>Math.hypot(p.x-geography[0].x,p.z-geography[0].z))),crew:crew&&new T.Box3().setFromObject(crew).getSize(new T.Vector3()).toArray(),
          crewTile:crew?.userData.tile,crewOffset:crew&&Math.hypot(crew.position.x-geography[crew.userData.tile].x,crew.position.z-geography[crew.userData.tile].z)}),
        hit:(x,y)=>{if(typeof grab==='function')return grab(x,y).point.toArray();ray.setFromCamera(local(x,y),camera);const hit=ray.intersectObjects([built.ground,...(inland?[inland.mesh]:[]),...(north?[north.mesh]:[]),...(weald?[weald.mesh]:[])],true)[0];return (hit?.point??pointOnSea(x,y)).toArray()},
        screen:arr=>{const p=new T.Vector3(...arr).project(camera),r=canvas.getBoundingClientRect();return [r.left+(p.x+1)*r.width/2,r.top+(1-p.y)*r.height/2]},
        tile:id=>project(id),
        crew:()=>crew.position.clone().add(new T.Vector3(0,.15,0)).toArray(),
        pick:(x,y)=>pick(x,y),
        overviewFit:()=>[...geography,...inland.points,...north.points,...weald.points].every(p=>{const v=new T.Vector3(p.x,p.y,p.z).project(camera);return Math.abs(v.x)<1&&Math.abs(v.y)<1}),
        seamCheck:()=>{const tiles=built.ground.children.flatMap(m=>m.userData.tiles);return {tileCount:new Set(tiles).size,finite:built.ground.children.every(m=>Number.isFinite(m.geometry.boundingSphere.radius))}}
      };`
      await route.fulfill({response,body:source.replace(marker,probe+marker)})
    })
    await page.goto(app.url);await page.getByRole('link',{name:'Use a local test account'}).click()
    await page.getByRole('button',{name:phone?'Lantern captain':'Cairn captain'}).click()
    await page.locator('.bridge-ready').waitFor();await page.locator('#deck-found').click()
    await page.locator('#deck-charter-name').fill(phone?'Eastern Haven':'Westhaven')
    await page.locator('#deck-founder button[type=submit]').click();await page.locator('#deck-place').getByText(phone?'Eastern Haven':'Westhaven').waitFor()
    await page.locator('#deck-home').click();await page.waitForTimeout(250)
    const canvas=page.locator('#coast-canvas'),metrics=()=>page.evaluate(()=>boardMeasure.metrics())
    const estate=(await metrics()).crewTile
    await page.getByRole('button',{name:'Show 2D strategic chart'}).click()
    await page.getByLabel('Select a place on the strategic map').selectOption('tile-'+estate)
    await page.getByRole('button',{name:'Show 3D world'}).click();await page.locator('#deck-close').click()
    await page.waitForTimeout(360)
    const close=await metrics();if(captures)await page.screenshot({path:path.join(out,stage+(phone?'-phone':'-close')+'.png')})
    const [x,y]=await canvas.evaluate(el=>{
      const r=el.getBoundingClientRect()
      for(const dy of [.38,.50,.64,.28,.71])for(const dx of [.68,.32,.45,.55]){
        const x=Math.round(r.left+dx*r.width),y=Math.round(r.top+dy*r.height)
        if([-55,0,55].every(off=>document.elementFromPoint(x+off,y)===el))return [x,y]
      }
      throw Error('No uncovered map gesture area')
    })
    let stop=null
    if(captures&&!baseline&&!phone&&process.argv.includes('--film'))stop=await recordViewport(ctx,page,path.join(out,'estate-navigation.webm'),{everyNthFrame:1,frameLimit:130})
    const hit=await page.evaluate(([x,y])=>boardMeasure.hit(x,y),[x,y])
    if(!phone){await page.mouse.move(x,y);for(const delta of [-52,-79,30,-57]){await page.mouse.wheel(0,delta);await page.waitForTimeout(60)}}
    else {
      const session=await ctx.newCDPSession(page)
      const touch=(type,points)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id}))})
      await touch('touchStart',[[x-30,y],[x+30,y]])
      for(let step=1;step<=5;step++)await touch('touchMove',[[x-30-step*3,y],[x+30+step*3,y]])
      await touch('touchEnd',[]);await session.detach()
    }
    await page.waitForTimeout(450)
    const projected=await page.evaluate(p=>boardMeasure.screen(p),hit),drift=Math.hypot(projected[0]-x,projected[1]-y)
    const zoomed=await metrics()
    let movingMidpoint=null
    if(phone&&!baseline){
      const anchor=await page.evaluate(([x,y])=>boardMeasure.hit(x,y),[x,y])
      const session=await ctx.newCDPSession(page),dispatch=(type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
      const tips=(t)=>[-1,1].map((sign,id)=>({x:x+12*t+sign*(36-7*t),y:y+9*t,id}))
      await dispatch('touchStart',tips(0))
      for(let i=1;i<=6;i++)await dispatch('touchMove',tips(i/6))
      await dispatch('touchEnd',[]);await session.detach();await page.waitForTimeout(160)
      const [u,v]=await page.evaluate(p=>boardMeasure.screen(p),anchor)
      movingMidpoint=Math.hypot(u-x-12,v-y-9)
      assert.ok(movingMidpoint<2,'moving pinch midpoint drift '+movingMidpoint)
    }
    const panStart=await page.evaluate(([x,y])=>boardMeasure.hit(x,y),[x,y])
    const panX=x+36,panY=y+22
    if(phone){
      const session=await ctx.newCDPSession(page)
      const move=(type,points)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y])=>({x,y,id:1}))})
      await move('touchStart',[[x,y]]);for(let n=1;n<=6;n++)await move('touchMove',[[x+6*n,y+22*n/6]])
      await move('touchEnd',[]);await session.detach()
    }else{
      await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(panX,panY,{steps:6});await page.mouse.up()
    }
    await page.waitForTimeout(150)
    const afterPan=await page.evaluate(p=>boardMeasure.screen(p),panStart)
    const panDrift=Math.hypot(afterPan[0]-panX,afterPan[1]-panY)
    assert.equal((await metrics()).selection,close.selection)
    if(!baseline)assert.ok(panDrift<2,'pan drift '+panDrift)
    const intent=await page.evaluate(async()=>{const s=await(await fetch('/state')).json();return s.me.order})
    assert.equal(intent,null)
    const topology=await page.evaluate(async()=>{
      const {geography,corner,perimeter}=await import('/coast-mesh.js'),edges=new Map();let seams=0
      for(const p of geography)for(let j=0;j<6;j++){
        const key=corner(p,j).map(v=>v.toFixed(5)).join(),pt=perimeter(p,j)
        if(edges.has(key)){
          const prev=edges.get(key);if(pt.some((v,i)=>Math.abs(v-prev[i])>1e-7))throw Error('Nonmatching terrain edge')
          seams++
        }else edges.set(key,pt)
      }
      return {seams,...boardMeasure.seamCheck()}
    })
    assert.equal(topology.tileCount,120);assert.ok(topology.seams>200&&topology.finite)

    await page.locator('#deck-wide').click();await page.waitForTimeout(250)
    const wide=await metrics()
    assert.ok(await page.evaluate(()=>boardMeasure.overviewFit()),'frame all four regions')
    if(captures&&!phone)await page.screenshot({path:path.join(out,stage+'-chart.png')})
    let easedDrift=null
    if(!baseline&&!phone){
      // Test drift during the changing isometric angle, as well as at the final scale.
      await page.emulateMedia({reducedMotion:'no-preference'})
      await canvas.press('Home');await page.waitForTimeout(750)
      const anchor=await page.evaluate(([x,y])=>boardMeasure.hit(x,y),[x,y])
      await page.evaluate(({anchor,x,y})=>{
        window.scrollErrors=[];const until=performance.now()+680
        function sample(){
          const [u,v]=boardMeasure.screen(anchor);scrollErrors.push(Math.hypot(u-x,v-y))
          if(performance.now()<until)requestAnimationFrame(sample)
        }
        requestAnimationFrame(sample)
      },{anchor,x,y})
      await page.mouse.move(x,y)
      for(const delta of [56,83,49,-22]){await page.mouse.wheel(0,delta);await page.waitForTimeout(56)}
      await page.waitForTimeout(680)
      easedDrift=await page.evaluate(()=>Math.max(...scrollErrors))
      assert.ok(easedDrift<2,'drift during eased zoom '+easedDrift)
      const anchorBefore=await page.evaluate(p=>boardMeasure.screen(p),anchor)
      await canvas.press('Shift+ArrowRight');await page.waitForTimeout(120)
      const anchorAfter=await page.evaluate(p=>boardMeasure.screen(p),anchor)
      assert.ok(anchorBefore[0]-anchorAfter[0]>50)
      await page.locator('#deck-wide').click();await page.waitForTimeout(650)
    }
    if(stop)await stop()
    console.log(JSON.stringify({stage,phone,close,wide,zoomed:zoomed.span,drift,panDrift,easedDrift,movingMidpoint,topology}))
    assert.deepEqual(errors,[])
    if(!baseline){assert.ok(drift<2,'anchor drift '+drift);assert.ok(zoomed.span<close.span)}
    await ctx.close()
  }
}finally{await browser?.close();await app?.close();await rm(dir,{recursive:true,force:true,maxRetries:4,retryDelay:150})}

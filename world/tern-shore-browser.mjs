import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {existsSync} from 'node:fs'
import {mkdtemp,mkdir,rm,writeFile,readFile} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {localPreview} from './preview/local.mjs'
import {greatSites} from '../public/great-chart.js'

const before=process.argv.includes('--before'),label=before?'before':'after'
const out=path.join('outputs','tern-shore'),tmp=await mkdtemp(path.join(os.tmpdir(),'crownreach-tern-shore-'))
const site=greatSites.find(t=>t.name==='Tern Spice Gardens')
const executablePath=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p=>p&&existsSync(p))
let app,browser
try{
  await mkdir(out,{recursive:true})
  app=await localPreview(tmp,{fixtureAccounts:true,regions:'play',now:()=>Date.UTC(2020,0,1)})
  browser=await chromium.launch({executablePath,headless:true})
  const p=await browser.newPage({viewport:{width:1120,height:760},reducedMotion:'reduce',hasTouch:true})
  const errors=[];p.on('pageerror',e=>errors.push(e.message))
  if(before){
    const source=execFileSync('git',['show','07b5649:world/coast-mesh.js'],{encoding:'utf8'})
    await p.route('**/coast-mesh.js',r=>r.fulfill({contentType:'text/javascript',body:source}))
  }
  await p.route('**/coast-camera.js',async r=>{
    const res=await r.fetch(),s=await res.text(),marker='scene.add(built.ground,built.shallows)'
    assert.ok(s.includes(marker))
    const probe=`
      window.groundReview={
        frame(id){go(id);wake()},point:id=>project(id,.06),selection:()=>({id:sel,rings:selection.children.length}),
        pose:()=>[...camera.position.toArray(),camera.top,camera.bottom],
        sample(){
          const gl=renderer.getContext(),parts=built.ground.children
          const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
          const faces=m=>m.geometry.attributes.position.count/3
          const visible=parts.filter(m=>frustum.intersectsObject(m))
          function draw(){renderer.render(scene,camera);gl.finish()}
          function pixels(){
            draw();const bytes=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
            gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,bytes);return bytes
          }
          const normal=pixels();let all
          try{for(const m of parts)m.frustumCulled=false;all=pixels()}finally{for(const m of parts)m.frustumCulled=true}
          let changed=0;for(let i=0;i<all.length;i+=4)if(normal[i]!==all[i]||normal[i+1]!==all[i+1]||normal[i+2]!==all[i+2])changed++
          draw();const times=[],pixel=new Uint8Array(4)
          for(let n=0;n<7;n++){const start=performance.now();draw();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);times.push(performance.now()-start)}
          return {shallows:faces(built.shallows),total:parts.reduce((n,m)=>n+faces(m),0),visible:visible.reduce((n,m)=>n+faces(m),0),
            chunks:visible.length,omitted:changed,medianMs:times.sort((a,b)=>a-b)[3],calls:renderer.info.render.calls}
        }
      }`
    await r.fulfill({response:res,body:s.replace(marker,marker+';'+probe)})
  })
  await p.goto(app.url);await p.getByRole('link',{name:'Use a local test account'}).click()
  await p.getByRole('button',{name:'Cairn captain'}).click()
  await p.locator('#deck-found').click();await p.locator('#deck-charter-name').fill('Willow Ward')
  await p.locator('#deck-crown').check();await p.locator('#deck-founder button[type=submit]').click()
  await p.locator('#deck-close').click()
  const canvas=p.locator('#coast-canvas'),results={}
  async function pose(kind){
    await p.waitForTimeout(350)
    const metrics=await p.evaluate(()=>({pose:window.groundReview.pose(),...window.groundReview.sample()}))
    results[kind]=metrics
    assert.equal(metrics.omitted,0);await p.screenshot({path:path.join(out,label+'-'+kind+'.png')})
    console.log(label,kind,JSON.stringify(metrics))
  }
  await p.evaluate(id=>window.groundReview.frame(id),site.id)
  await pose('close')
  const clickSite=async(touch)=>{
    const pt=await p.evaluate(id=>window.groundReview.point(id),site.id),box=await canvas.boundingBox()
    if(touch)await p.touchscreen.tap(box.x+pt.x,box.y+pt.y)
    else await p.mouse.click(box.x+pt.x,box.y+pt.y)
    await p.locator('#deck-name').getByText(site.name,{exact:true}).waitFor()
    assert.deepEqual(await p.evaluate(()=>window.groundReview.selection()),{id:site.id,rings:2})
    if(touch)await p.locator('#deck-close').tap();else await canvas.press('Escape')
  }
  await clickSite(false)
  await p.locator('#deck-wide').press('Enter');await p.locator('#voyage[data-wide=true]').waitFor();await pose('wide')
  await p.setViewportSize({width:390,height:844});await p.waitForTimeout(250)
  await p.evaluate(id=>window.groundReview.frame(id),site.id);await p.locator('#voyage[data-wide=false]').waitFor()
  await pose('phone');await clickSite(true)
  await p.locator('#deck-nav').tap();await p.getByRole('button',{name:/Scout a landing/}).tap()
  const plotted=await p.evaluate(()=>window.groundReview.selection());assert.equal(plotted.rings,2)
  await p.locator('#deck-action').tap()
  const v=await (await p.request.get(app.url+'/state')).json()
  assert.equal(v.me.order.to,plotted.id);assert.equal(v.tide,4);assert.ok(v.routes.some(r=>r.to===v.me.order.to));assert.deepEqual(errors,[])
  if(!before){
    const base=JSON.parse(await readFile(path.join(out,'before.json'),'utf8'))
    for(const key of Object.keys(results))assert.deepEqual(results[key].pose,base[key].pose,key+' matched camera')
  }
  await writeFile(path.join(out,label+'.json'),JSON.stringify(results,null,2))
  console.log('Verified selected estate by mouse and touch; legal landing',v.me.order.to,'on tide',v.tide)
}finally{try{await browser?.close();await app?.close()}finally{await rm(tmp,{recursive:true,force:true})}}

import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {mkdir,readFile} from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import {chromium} from 'playwright-core'
import {serve} from './server.mjs'
import {reviewTerrain} from './coast-terrain-probe.mjs'
import {PERIOD} from './engine.mjs'
import {createFrontierCoast} from './engine.mjs'
import {pilotTables,runCoast} from './combined-coast.mjs'

const capture=process.argv.includes('--capture')
const baseline=process.argv.includes('--baseline')
const frontier=process.argv.includes('--frontier')
const terrainBaseline=process.argv.includes('--terrain-baseline')
const check=process.argv.includes('--terrain-check')
const originalMesh=baseline||terrainBaseline?execFileSync('git',['show','f8d5d78:world/coast-mesh.js'],{encoding:'utf8'}):null
const previous=baseline?execFileSync('git',['show','0556b76:world/coast-camera.js'],{encoding:'utf8'}):null
const executablePath=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium'].find(p=>p&&existsSync(p))
assert.ok(executablePath,'Set CHROME_PATH to an installed Chromium browser.')
let world
runCoast(pilotTables[1],{...(frontier?{create:createFrontierCoast,carrierPort:4}:{}),onFirstDraw:w=>{world=w}})
assert.equal(world.tide,67)
const browser=await chromium.launch({executablePath,headless:true})

async function instrument(page){
  // Only the browser running this experiment receives the counters.
  if(baseline||terrainBaseline)await page.route('**/coast-mesh.js',route=>route.fulfill({contentType:'text/javascript',body:originalMesh}))
  if(check){
    // Use today's authored terrain in a single uncullable batch as the reference, including its tile IDs.
    const authored=await readFile(new URL('./coast-mesh.js',import.meta.url),'utf8')
    const chunk="Math.floor(s.col/8)+','+Math.floor(s.row/6)"
    assert.ok(authored.includes(chunk))
    await page.route('**/local-terrain-reference.js',route=>route.fulfill({contentType:'text/javascript',body:authored.replace(chunk,"'whole coast'")}))
  }
  await page.route('**/coast-camera.js',async route=>{
    const response=await route.fetch()
    let src=previous??await response.text()
    const insert=(needle,extra)=>{
      assert.ok(src.includes(needle),needle)
      src=src.replace(needle,needle+extra)
    }
    insert('scene.add(built.ground,built.shallows)',`
      let coastTriangles=0
      built.ground.traverse(obj=>{
        if(obj.isMesh)obj.onBeforeRender=()=>{coastTriangles+=(obj.geometry.index?.count??obj.geometry.attributes.position.count)/3}
      })
      const gl=renderer.getContext(),timer=gl.getExtension('EXT_disjoint_timer_query_webgl2')
      const pending=[]
      let samples=0
      function gpuSample(){
        if(!timer)return null
        const disjoint=gl.getParameter(timer.GPU_DISJOINT_EXT)
        while(pending.length&&(disjoint||gl.getQueryParameter(pending[0].query,gl.QUERY_RESULT_AVAILABLE))){
          const {query,frame}=pending.shift()
          if(!disjoint)frame.gpuMs=gl.getQueryParameter(query,gl.QUERY_RESULT)/1e6
          gl.deleteQuery(query)
        }
        if(disjoint||++samples%4||pending.length>=3)return null
        const query=gl.createQuery()
        gl.beginQuery(timer.TIME_ELAPSED_EXT,query)
        return query
      }
      window.chartTimer=Boolean(timer)
      window.chartFrames=[];window.chartTicks=[]
    `)
    insert('function tick(now){','window.chartTicks.push(now);')
    const target='renderer.render(scene,camera)'
    assert.ok(src.includes(target))
    src=src.replace(target,`coastTriangles=0;const query=gpuSample(),began=performance.now();renderer.render(scene,camera);
      const submitMs=performance.now()-began;if(query)gl.endQuery(timer.TIME_ELAPSED_EXT);
      window.chartFrames.push({at:now,move,movingCrews:Number(Boolean(companyLeg))+Number(Boolean(carrierLeg)),ms:submitMs,
        lanes:lanes.visible?lanes.children.filter(l=>l.visible).length:0,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,coastTriangles});
      if(query)pending.push({query,frame:window.chartFrames.at(-1)});`)
    if(check){
      src=src.replace('coastTriangles=0;const query=gpuSample()', 'window.coastReview?.record();coastTriangles=0;const query=gpuSample()')
      const anchor='  return {update:v=>'
      assert.ok(src.includes(anchor))
      src=src.replace(anchor,`  window.prepareTerrainReview=async()=>{
        const ref=(await import('/local-terrain-reference.js')).buildLand()
        if(ref.ground.children.length!==1)throw Error('Expected a single reference patch')
        ref.ground=ref.ground.children[0];ref.ground.frustumCulled=false
        window.coastReview=(${reviewTerrain.toString()})({T,built,renderer,scene,camera,geography,go,wake},ref)
        const {faces,tiles,patches,extremes}=window.coastReview
        return {faces,tiles,patches,extremes}
      };\n`+anchor)
    }
    await route.fulfill({response,body:src})
  })
}

function distribution(values){
  const a=values.slice().sort((x,y)=>x-y),at=p=>a[Math.max(0,Math.ceil(p*a.length)-1)]
  return a.length?[at(.5),at(.95)].map(n=>Math.round(n*10)/10):[]
}
function report(samples,moving=false){
  let ticks=0,duplicateTicks=0,duplicateDraws=0
  const frames=[],intervals=[]
  for(const sample of samples){
    const phase=sample.frames.filter(f=>!moving||f.move)
    assert.ok(phase.length)
    const timestamps=[...new Set(phase.map(f=>f.at))]
    const callbacks=sample.ticks.filter(t=>t>=timestamps[0]&&t<=timestamps.at(-1))
    ticks+=callbacks.length
    duplicateTicks+=callbacks.length-new Set(callbacks).size
    duplicateDraws+=phase.length-timestamps.length
    frames.push(...phase)
    intervals.push(...timestamps.slice(1).map((t,i)=>t-timestamps[i]))
  }
  return {frames:frames.length,ticks,duplicateTicks,duplicateDraws,intervalMs:distribution(intervals),
    gpuMs:distribution(frames.flatMap(f=>f.gpuMs==null?[]:[f.gpuMs])),gpuSamples:frames.filter(f=>f.gpuMs!=null).length,
    submitMs:distribution(frames.map(v=>v.ms)),calls:distribution(frames.map(v=>v.calls)),
    triangles:distribution(frames.map(v=>v.triangles)),coastTriangles:distribution(frames.map(v=>v.coastTriangles))}
}

async function checkTerrain(page,phone){
  const info=await page.evaluate(()=>window.prepareTerrainReview())
  const samples=[]
  async function inspect(pose,index=null){
    const sample=await page.evaluate(i=>i===null?window.coastReview.inspect():window.coastReview.inspectSweep(i),index)
    assert.equal(sample.omitted,0,pose+': offscreen rejection must preserve framebuffer pixels')
    assert.ok(sample.visible/sample.pixels<0.0002,`${pose}: ${sample.visible} pixels differ by more than eight colour levels`)
    samples.push({pose,...sample})
  }
  await page.waitForTimeout(200)
  if(capture&&!phone){
    const out=path.resolve('outputs','coast-scale')
    await mkdir(out,{recursive:true})
    await page.screenshot({path:path.join(out,'marsh-loft-terrain.png')})
  }
  await inspect('loft')
  const wide=page.locator('#deck-wide')
  if(phone)await wide.tap();else await wide.press('Enter')
  await page.locator('#voyage[data-wide=true]').waitFor();await page.waitForTimeout(200)
  await inspect('overview')
  for(const id of info.extremes){
    await page.evaluate(id=>window.coastReview.centre(id),id)
    await page.waitForTimeout(160);await inspect('outer hex '+id)
  }
  // Use actual native wheel / pointer or multi-touch input at the final edge.
  const {width:w,height:h}=page.viewportSize(),x=Math.round(w*.44),y=Math.round(h*.56)
  await page.emulateMedia({reducedMotion:'no-preference'})
  const before=await page.evaluate(()=>{window.coastReview.beginSweep();return window.coastReview.pose()})
  if(phone){
    const touch=await page.context().newCDPSession(page)
    try{
      const dispatch=(type,points)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:points})
      await dispatch('touchStart',[{x:x-25,y,id:1},{x:x+25,y,id:2}])
      await dispatch('touchMove',[{x:x-58,y:y-5,id:1},{x:x+58,y:y+5,id:2}])
      await dispatch('touchEnd',[])
      await dispatch('touchStart',[{x,y,id:1}])
      for(const dx of [18,50,79,113])await dispatch('touchMove',[{x:x+dx,y:y+dx*.3,id:1}])
      await dispatch('touchEnd',[])
    }finally{await touch.detach()}
  }else{
    await page.mouse.move(x,y);await page.mouse.wheel(0,-260)
    await page.mouse.down();await page.mouse.move(x+170,y-45,{steps:5});await page.mouse.up()
    await page.mouse.wheel(0,140)
  }
  await page.waitForTimeout(240)
  assert.notDeepEqual(await page.evaluate(()=>window.coastReview.pose()),before)
  const steps=await page.evaluate(()=>window.coastReview.endSweep())
  assert.ok(steps>=3,'The gesture traverses distinct camera positions')
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.waitForTimeout(120)
  await inspect('after gesture')
  for(const fraction of [.25,.5,.75])await inspect('gesture '+fraction,Math.floor((steps-1)*fraction))
  const tiles=new Set(samples.flatMap(s=>s.tiles))
  assert.equal(tiles.size,120)
  console.log(JSON.stringify({terrain:phone?'touch':'desktop',...info,poses:samples.map(s=>[s.pose,s.rays,s.omitted,s.visible,s.changed,s.maxChannel]),tiles:tiles.size}))
}

async function measure(phone){
  let time=world.due-1,host,ctx
  try{
    host=await serve({frontier,regions:'play',file:':memory:',port:0,now:()=>time,initial:()=>structuredClone(world)})
    ctx=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1280,height:800},
      deviceScaleFactor:phone?2:1,hasTouch:phone,isMobile:phone,reducedMotion:'no-preference'})
    const page=await ctx.newPage(),errors=[]
    page.setDefaultTimeout(11000);page.on('pageerror',e=>errors.push(e.message))
    await instrument(page)
    await page.goto(host.url);await page.locator('.bridge-ready').waitFor()
    const click=async l=>phone?l.tap():l.press('Enter')
    const byName=name=>page.getByRole('button',{name,exact:true})
    const read=async()=>(await (await ctx.request.get(host.url+'/state')).json())
    const tide=async n=>{
      const v=await read();time=v.due+(n-v.tide-1)*PERIOD
      await click(page.locator('#deck-refresh'));await page.locator('#deck-age').getByText('Tide '+n,{exact:true}).waitFor()
      return read()
    }
    await click(page.locator('#deck-found'));await page.locator('#deck-charter-name').fill('Soundings Courier')
    await page.locator('#deck-merchant').check();await click(page.locator('#deck-founder button[type=submit]'))
    await page.locator('#deck-name').getByText('Harbour bearings').waitFor()
    const at69=await tide(69)
    assert.equal(at69.interregions.fishery.companyRun.at,'drift')
    await click(page.locator('#region-index'));await click(page.locator('#deck-winter'))
    const desk=page.locator('#winter-slip')
    await click(desk.getByRole('button',{name:/^Lee cutter/}));await click(desk.locator('.winter-file'));await click(desk.locator('.booking-confirm'))
    await desk.getByRole('button',{name:'Withdraw pitch run'}).waitFor()
    const at70=await tide(70)
    assert.equal(at70.interregions.own.cargo.source,'frost')
    assert.ok(at70.interregions.fishery.companyRun)
    const begin=()=>page.evaluate(()=>{window.chartFrames.length=0;window.chartTicks.length=0})
    const sample=()=>page.evaluate(()=>({frames:window.chartFrames,ticks:window.chartTicks}))
    const wide=async()=>{
      await click(page.locator('#deck-wide'));await page.locator('#voyage[data-wide=true]').waitFor()
      await page.waitForTimeout(950)
    }
    const map=page.locator('#strategic-atlas')
    const destination=map.getByRole('button',{name:/Inspect Marsh Net Loft/})
    await wide();await destination.waitFor()
    await begin();await page.waitForTimeout(1500);const overview=await sample()
    if(capture&&!check&&!baseline&&!terrainBaseline&&!phone){
      const out=path.resolve('outputs','coast-scale')
      await mkdir(out,{recursive:true});await page.screenshot({path:path.join(out,'two-cutters-overview.png')})
    }
    const moves=[],idles=[]
    for(let i=0;i<3;i++){
      if(i)await wide()
      if(!i){
        const v=await tide(71)
        assert.ok(v.interregions.own.cargo&&v.interregions.fishery.companyRun)
      }
      await begin();await click(destination)
      await page.locator('#voyage[data-wide=false]').waitFor()
      await page.waitForTimeout(1100)
      const transition=await sample()
      assert.ok(transition.frames.filter(f=>f.move).length>2)
      moves.push(transition)
      await begin();await page.waitForTimeout(1400);idles.push(await sample())
    }
    assert.equal(await page.locator('#deck-name').textContent(),'Marsh Net Loft')
    // Release the shipment filter to expose the full authored lane network.
    await wide();await click(byName('Show regions'))
    await map.locator('.atlas-region:visible').first().waitFor()
    await begin();await page.waitForTimeout(1100)
    const network=await sample()
    assert.ok(network.frames.every(f=>f.lanes>=3))
    await begin();await tide(72)
    await page.waitForFunction(()=>window.chartFrames.some(f=>f.lanes>=3&&f.movingCrews>0))
    await click(map.getByRole('button',{name:'Pearl Narrows',exact:true}))
    await page.locator('#voyage[data-wide=false]').waitFor()
    await page.waitForTimeout(1100)
    const approach=await sample()
    assert.ok(approach.frames.some(f=>f.move&&f.movingCrews>0),'A loaded vessel moves as the camera leaves the open lanes')
    assert.equal(await page.locator('#deck-name').textContent(),'Marsh Net Loft')
    await page.emulateMedia({reducedMotion:'reduce'})
    await wide();await click(byName('Track freight'));await click(destination)
    await page.locator('#voyage[data-wide=false]').waitFor();await page.waitForTimeout(350)
    const first=await page.locator('#coast-canvas').getAttribute('data-draws')
    await page.waitForTimeout(450)
    assert.equal(await page.locator('#coast-canvas').getAttribute('data-draws'),first)
    await begin();await page.waitForTimeout(300)
    assert.equal((await sample()).ticks.length,0,'Reduced motion should release the animation callback')
    const delivered=await tide(73)
    assert.equal(delivered.interregions.own.winterReceipt.result,'delivered')
    const phases={overview:report([overview]),movement:report(moves,true),closeIdle:report(idles),openNetwork:report([network]),networkApproach:report([approach],true)}
    const crews=Math.max(...moves[0].frames.map(f=>f.movingCrews))
    assert.equal(crews,2,'The carrier and League crews both move during the first approach')
    if(!baseline)for(const phase of Object.values(phases)){
      assert.equal(phase.duplicateTicks,0,'Each browser refresh has one scene callback')
      assert.equal(phase.duplicateDraws,0,'A scene frame is submitted once')
    }
    assert.deepEqual(errors,[])
    console.log(JSON.stringify({frontier,baseline,terrainBaseline,view:phone?'390x844 touch DPR2':'1280x800 desktop DPR1',
      ...phases,gpuTimer:await page.evaluate(()=>window.chartTimer),openLanes:network.frames[0].lanes,crews,delivery:delivered.interregions.own.winterReceipt.tide}))
    if(check){
      assert.ok(phases.closeIdle.coastTriangles[1]<phases.overview.coastTriangles[0],'The loft view must cull offscreen land')
      await checkTerrain(page,phone)
    }
    assert.deepEqual(errors,[])
  }finally{await ctx?.close();await host?.close()}
}

try{
  const cdp=await browser.newBrowserCDPSession(),{gpu}=await cdp.send('SystemInfo.getInfo')
  console.log(JSON.stringify({browser:browser.version(),cpu:os.cpus()[0].model,os:os.type()+' '+os.release(),renderer:gpu.auxAttributes.glRenderer}))
  await cdp.detach()
  await measure(false);await measure(true)
}finally{await browser.close()}

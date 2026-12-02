import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {mkdir} from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import {chromium} from 'playwright-core'
import {serve} from './server.mjs'
import {PERIOD} from './engine.mjs'
import {pilotTables,runCoast} from './combined-coast.mjs'

const capture=process.argv.includes('--capture')
const baseline=process.argv.includes('--baseline')
const previous=baseline?execFileSync('git',['show','0556b76:world/coast-camera.js'],{encoding:'utf8'}):null
const executablePath=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium'].find(p=>p&&existsSync(p))
assert.ok(executablePath,'Set CHROME_PATH to an installed Chromium browser.')
let world
runCoast(pilotTables[1],{onFirstDraw:w=>{world=w}})
assert.equal(world.tide,67)
const browser=await chromium.launch({executablePath,headless:true})

async function instrument(page){
  // Only the browser running this experiment receives the counters.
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
      window.chartFrames=[];window.chartTicks=[]
    `)
    insert('function tick(now){','window.chartTicks.push(now);')
    const target='renderer.render(scene,camera)'
    assert.ok(src.includes(target))
    src=src.replace(target,`coastTriangles=0;const began=performance.now();renderer.render(scene,camera);
      window.chartFrames.push({at:now,move,movingCrews:Number(Boolean(companyLeg))+Number(Boolean(carrierLeg)),ms:performance.now()-began,
        lanes:lanes.visible?lanes.children.filter(l=>l.visible).length:0,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,coastTriangles});`)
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
    submitMs:distribution(frames.map(v=>v.ms)),calls:distribution(frames.map(v=>v.calls)),
    triangles:distribution(frames.map(v=>v.triangles)),coastTriangles:distribution(frames.map(v=>v.coastTriangles))}
}

async function measure(phone){
  let time=world.due-1,host,ctx
  try{
    host=await serve({regions:'play',file:':memory:',port:0,now:()=>time,initial:()=>structuredClone(world)})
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
    await click(desk.getByRole('button',{name:/^Lee cutter/}));await click(desk.locator('.winter-file'))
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
    if(capture&&!baseline&&!phone){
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
    console.log(JSON.stringify({baseline,view:phone?'390x844 touch DPR2':'1280x800 desktop DPR1',
      ...phases,openLanes:network.frames[0].lanes,crews,delivery:delivered.interregions.own.winterReceipt.tide}))
  }finally{await ctx?.close();await host?.close()}
}

try{
  const cdp=await browser.newBrowserCDPSession(),{gpu}=await cdp.send('SystemInfo.getInfo')
  console.log(JSON.stringify({browser:browser.version(),cpu:os.cpus()[0].model,os:os.type()+' '+os.release(),renderer:gpu.auxAttributes.glRenderer}))
  await cdp.detach()
  await measure(false);await measure(true)
}finally{await browser.close()}

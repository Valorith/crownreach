import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {existsSync} from 'node:fs'
import {mkdtemp,mkdir,rm} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {serve} from './server.mjs'
import {PERIOD} from './engine.mjs'
import {recordViewport} from './viewport-recording.mjs'

const worker=process.argv.includes('--worker')
const baseline=process.argv.includes('--baseline'),profile=process.argv.includes('--profile'),capture=process.argv.includes('--capture')
if(baseline){
  const changed=execFileSync('git',['diff','78d1b6e','--','world/coast-camera.js','world/deck.js','world/chart.html','world/coast-mesh.js','world/deck.css'],{encoding:'utf8'})
  assert.equal(changed,'','Capture the baseline only with the 78d1b6e board assets.')
}
const output=path.resolve('outputs','packet-at-sea',baseline?'before':'after'),temp=await mkdtemp(path.join(os.tmpdir(),'crownreach-packet-deck-'))
const chrome=process.env.CHROME_PATH||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium'].find(existsSync)
let time=Date.UTC(2026,11,1),app,browser,ctx,p
const errors=[],read=async()=>(await (await ctx.request.get(app.url+'/state')).json())
async function open(phone=false,storageState,uncapped=false){
  ctx=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1240,height:760},isMobile:phone,hasTouch:phone,reducedMotion:phone?'reduce':'no-preference',storageState})
  p=await ctx.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.message))
  if(profile&&!phone){
    await p.route('**/coast-camera.js',async route=>{
      const r=await route.fetch();let src=await r.text()
      assert.ok(src.includes('renderer.render(scene,camera)'))
      src=src.replace('renderer.render(scene,camera)',`const begin=performance.now();renderer.render(scene,camera);(window.frameSamples??=[]).push([begin,performance.now()-begin,renderer.info.render.calls,renderer.info.render.triangles])`)
      if(uncapped){assert.ok(src.includes('since>=1000/31'));src=src.replace('since>=1000/31','true')}
      await route.fulfill({response:r,body:src})
    })
  }
  await p.goto(app.url)
  if(worker&&!storageState){
    await p.getByRole('link',{name:'Use a local test account'}).click()
    await p.getByRole('button',{name:'Lantern captain'}).click()
  }
  await p.locator('.bridge-ready').waitFor();await p.waitForFunction(()=>+document.querySelector('#coast-canvas').dataset.draws>0)
}
async function shots(name){if(capture){await p.waitForTimeout(440);await p.screenshot({path:path.join(output,name+'.png')})}}
async function sample(label){
  const measurements=await p.evaluate(async()=>{
    window.frameSamples.length=0;await new Promise(r=>setTimeout(r,1600))
    const f=window.frameSamples,cpu=f.map(x=>x[1]).sort((a,b)=>a-b)
    return {fps:Math.round((f.length-1)*1000/(f.at(-1)[0]-f[0][0])),cpuSubmitP95ms:+cpu[Math.floor(cpu.length*.95)].toFixed(2),drawCalls:f.at(-1)[2],triangles:f.at(-1)[3]}
  });console.log(label,measurements)
}
async function selectCutter(){
  await p.locator('#deck-home').click();await p.locator('#deck-close').click()
  await p.locator('#deck-unit').click()
}
async function season(){
  time+=PERIOD;const age=Number((await p.locator('#deck-age').innerText()).match(/\d+/)[0])+1
  await p.locator('#deck-refresh').click();await p.locator('#deck-age').getByText('Tide '+age,{exact:true}).waitFor()
}
try{
  if(capture)await mkdir(output,{recursive:true})
  app=worker?await (await import('./preview/local.mjs')).localPreview(path.join(temp,'d1'),{fixtureAccounts:true,now:()=>time}):
    await serve({relief:true,port:0,file:path.join(temp,'world.sqlite'),now:()=>time})
  browser=await chromium.launch({executablePath:chrome,headless:true});await open()
  await p.locator('#deck-found').click();await p.locator('#deck-charter-name').fill('Ochre Packet');await p.locator('#deck-merchant').check()
  await p.locator('#deck-founder button[type=submit]').click();await p.locator('#deck-place').getByText('Ochre Packet').waitFor()
  await selectCutter();await shots('cutter-close')
  if(profile){
    await sample('Shipping build');const state=await ctx.storageState();await ctx.close();await open(false,state,true)
    await selectCutter();await p.waitForTimeout(600);await sample('Same scene, frame cap removed in browser only')
  }
  await p.locator('#deck-wide').click();await p.locator('#voyage[data-wide=true]').waitFor();await shots('cutter-wide')
  const saved=await ctx.storageState()
  if(baseline){
    await ctx.close();await open(true,saved);await selectCutter();await shots('cutter-phone')
    console.log('Baseline cutter has action:',await p.locator('#deck-action').innerText())
  }else await playPacket(saved)
  assert.deepEqual(errors,[])
}finally{await ctx?.close();await browser?.close();await app?.close();await rm(temp,{recursive:true,force:true})}

async function playPacket(saved){
  await ctx.close();await open(true,saved);await selectCutter();await shots('cutter-phone')
  const choose=p.getByRole('button',{name:'Deliver to Pearl Light',exact:true})
  await choose.tap()
  await p.getByRole('button',{name:'Choose sheltered course',exact:true}).tap()
  await p.locator('#deck-action').tap();await p.getByRole('button',{name:'Withdraw sailing',exact:true}).waitFor()
  assert.equal((await read()).me.order.course,'sheltered')
  await p.locator('#deck-action').tap();await p.locator('#deck-action').getByText(/File sailing/).waitFor()
  assert.equal((await read()).me.order,null)
  await ctx.close();await open(false,saved);await selectCutter()
  await p.locator('#deck-wide').click();await p.locator('#voyage[data-wide=true]').waitFor()

  // Use a posted berth in the strategic view, then choose and file the course.
  const berth=p.getByRole('button',{name:'Relief berth at Pearl Light',exact:true})
  if(!await berth.isVisible()){
    await p.locator('#deck-close').click();await p.locator('#deck-wide').click();await p.locator('#deck-wide').click()
  }
  await berth.click()
  const outer=p.getByRole('button',{name:'Choose outer waters',exact:true}),inside=p.getByRole('button',{name:'Choose sheltered course',exact:true})
  await inside.focus();await p.keyboard.press('Space')
  assert.equal(await inside.getAttribute('aria-pressed'),'true')
  assert.deepEqual((await read()).me.order,null)
  await outer.click();assert.equal(await outer.getAttribute('aria-pressed'),'true')
  await p.getByRole('button',{name:'Frame sailing route',exact:true}).click()
  await shots('charted-course')
  const film=capture?await recordViewport(ctx,p,path.join(output,'relief-packet.webm')):null
  try{
    await p.locator('#deck-action').getByText(/File sailing/).click()
    await p.getByRole('button',{name:'Withdraw sailing',exact:true}).waitFor()
    let v=await read()
    assert.deepEqual(v.me.order,{type:'packet',from:108,call:'3.2',course:'outside'})
    await p.waitForTimeout(430)
    await season();v=await read()
    assert.equal(v.relief.receipt.result,'loaded');assert.equal(v.relief.cargo.at,108)
    await p.getByRole('button',{name:'Locate cargo'}).click()
    await p.waitForTimeout(770);await shots('loaded-reed')
    await p.getByRole('button',{name:'Frame sailing route'}).click();await p.waitForTimeout(780)
    await season();v=await read()
    assert.equal(v.relief.cargo.at,70);assert.deepEqual(v.relief.track,[108,16,81,70])
    await p.waitForTimeout(1370)
    await p.getByRole('button',{name:'Watch receiving quay'}).click();await p.waitForTimeout(700)
    await season();v=await read()
    assert.equal(v.relief.receipt.credited,3);assert.equal(v.relief.delivery.tile,65)
    await p.getByRole('button',{name:'Delivery received at Pearl Light, 3 stores'}).waitFor()
    await p.waitForTimeout(350)
    // Centre the receiving piece for the close-up without changing the saved order.
    await p.locator('#deck-unit').click()
    await p.locator('#voyage[data-wide=false]').waitFor();await p.waitForTimeout(500);await shots('quayside-receipt')
  }finally{if(film)await film()}
  await ctx.close()
  if(worker)await app.restart()
  else{await app.close();app=await serve({relief:true,port:0,file:path.join(temp,'world.sqlite'),now:()=>time})}
  await open(true,worker?undefined:saved)
  await p.locator('#deck-wide').click();await p.locator('#voyage[data-wide=true]').waitFor()
  await p.getByRole('button',{name:'Delivery received at Pearl Light, 3 stores'}).tap()
  await p.locator('#voyage[data-wide=false]').waitFor()
  const receipt=p.locator('#deck-packet-receipt')
  await receipt.waitFor({state:'visible'})
  assert.deepEqual(await receipt.locator('b').allTextContents(),['+3 stores','+2 seals'])
  await shots('receipt-phone')
  let draws=await p.locator('#coast-canvas').getAttribute('data-draws')
  await p.waitForTimeout(320);assert.equal(await p.locator('#coast-canvas').getAttribute('data-draws'),draws)
  console.log('Two courses from the mobile cutter; sheltered order filed and withdrawn. Outer course filed on desktop, Reed loaded T5, Heather Roads T6, Pearl received three stores T7. Receipt persisted through restart.')
  assert.equal((await read()).journal.flatMap(row=>row.events).filter(e=>e.kind==='relief'&&e.tile===65).length,1)
}

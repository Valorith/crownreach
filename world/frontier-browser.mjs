// Local loopback world with two real sessions. Advance only the test host's time.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {mkdtemp,mkdir,rm} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {serve} from './server.mjs'
import {greatSites,merehaven} from '../public/merehaven-chart.js'
const at=name=>greatSites.find(t=>t.name===name).id
const executablePath=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium'].find(p=>p&&existsSync(p))
const dest='outputs/rillwater',dir=await mkdtemp(path.join(os.tmpdir(),'cr-rillwater-'))
const contexts=[],pages=[],cookies=[],errors=[]
let browser,host,port=0,time=0
async function start(){
  host=await serve({frontier:true,file:path.join(dir,'world.sqlite'),port,now:()=>time})
  port=Number(new URL(host.url).port)
}
async function open(i){
  const ctx=contexts[i]=await browser.newContext({viewport:i?{width:390,height:844}:{width:1280,height:800},
    hasTouch:Boolean(i),reducedMotion:i?'reduce':'no-preference',storageState:cookies[i]})
  const p=pages[i]=await ctx.newPage()
  p.setDefaultTimeout(8000)
  p.on('pageerror',e=>errors.push(e.message))
  // Count only coastal blocks actually submitted for the game's colour pass.
  await p.route('**/coast-camera.js',async route=>{
    const response=await route.fetch(),src=await response.text()
    const build='scene.add(built.ground,built.shallows)',draw='renderer.render(scene,camera)'
    assert.ok(src.includes(build)&&src.includes(draw))
    await route.fulfill({response,body:src.replace(build,build+`
      let coastFaces=0
      built.ground.traverse(m=>{if(m.isMesh)m.onBeforeRender=()=>{coastFaces+=m.geometry.attributes.position.count/3}})
    `).replace(draw,`coastFaces=0;${draw};window.frontierDraw={faces:coastFaces,calls:renderer.info.render.calls}`)})
  })
  await p.goto(host.url);await p.locator('.bridge-ready').waitFor()
}
const act=(i,locator)=>i?locator.tap():locator.press('Enter')
const view=async i=>(await (await contexts[i].request.get(host.url+'/state')).json())
async function found(i,name){
  await open(i)
  const p=pages[i]
  await act(i,p.locator('#deck-found'));await p.locator('#deck-charter-name').fill(name)
  assert.ok(await p.locator('#deck-merchant').isChecked(),'The optional frontier opens at its public mooring by default')
  await act(i,p.locator('#deck-founder button[type=submit]'))
  await p.locator('#footing-choices button').first().waitFor()
  assert.equal((await view(i)).me.mooring,merehaven)
}
async function refresh(i,n){
  const p=pages[i];await act(i,p.locator('#deck-refresh'))
  await p.locator('#deck-age').getByText('Tide '+n,{exact:true}).waitFor()
  assert.equal((await view(i)).tide,n)
}
async function advance(n){
  time=(await view(0)).due
  for(let i=0;i<contexts.length;i++)await refresh(i,n)
}
async function file(i,name,capture=false){
  const p=pages[i];await act(i,p.locator('#deck-nav'))
  const b=p.locator('#footing-choices button').filter({hasText:name})
  await act(i,b)
  assert.equal(await p.locator('#deck-name').textContent(),name)
  if(!i)assert.ok(await p.locator('#deck-name').evaluate(n=>n===document.activeElement))
  if(capture){
    await p.waitForTimeout(650)
    console.log('390 px, Hook Weir',await p.evaluate(()=>window.frontierDraw))
    await p.screenshot({path:path.join(dest,'river-road-phone.png')})
  }
  await act(i,p.locator('#deck-action'))
  await p.locator('#deck-action').getByText('Withdraw order').waitFor()
  assert.equal((await view(i)).me.order.to,at(name))
}
async function disconnect(){
  for(let i=0;i<contexts.length;i++)if(contexts[i]){
    cookies[i]=await contexts[i].storageState();await contexts[i].close();contexts[i]=null
  }
  if(host){await host.close();host=null}
}
try{
  await mkdir(dest,{recursive:true});await start()
  browser=await chromium.launch({executablePath,headless:true})
  await found(0,'Cedar Company')
  await file(0,'High Coppice');await advance(5)
  await found(1,'Willow Company')
  await file(0,'Tor Gate');await file(1,'Hook Weir',true)
  for(let i=0;i<2;i++){
    const chart=await view(i)
    assert.ok(chart.kingdoms.every(k=>!k||!('order' in k)))
  }
  await disconnect();await start();for(let i=0;i<2;i++)await open(i)
  assert.equal((await view(0)).me.order.to,at('Tor Gate'))
  assert.equal((await view(1)).me.order.to,at('Hook Weir'))
  await advance(6)
  await file(0,'Bracken Stair');await file(1,'Willow Causeway');await advance(7)
  await file(0,'Dry Sledway');await file(1,'Rillwater Mill');await advance(8)
  const ridge=await view(0),river=await view(1)
  assert.equal(ridge.owners[at('Rillwater Mill')],river.me.seat)
  assert.deepEqual([ridge.me.supplied.length,river.me.supplied.length],[4,3])
  assert.deepEqual([ridge.me.stores,river.me.stores],[8,10])
  const p=pages[0];await p.locator('#deck-wide').press('Enter')
  await p.locator('#voyage[data-wide=true]').waitFor()
  const mark=p.locator('#strategic-atlas').getByRole('button',{name:'Rillwater Reach'})
  await mark.waitFor();await p.waitForTimeout(1000)
  await p.screenshot({path:path.join(dest,'rillwater-overview.png')})
  await mark.press('Enter')
  await p.locator('#voyage[data-wide=false]').waitFor()
  assert.equal(await p.locator('#deck-name').textContent(),'Merehaven')
  await p.waitForTimeout(1100)
  console.log('1280 px, Merehaven',await p.evaluate(()=>window.frontierDraw))
  await p.screenshot({path:path.join(dest,'merehaven-close.png')})
  await p.getByRole('button',{name:'Compare approaches'}).press('Enter')
  await p.locator('#deck-name').getByText('Harbour bearings').waitFor()
  // Exercise the shipped accessible ledger after the same returning captain loses WebGL.
  const phone=pages[1]
  await phone.locator('#coast-canvas').evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  await phone.locator('#voyage').waitFor({state:'hidden'})
  if(await phone.locator('#packet-mode').getAttribute('aria-pressed')==='true')await phone.locator('#packet-mode').press('Enter')
  if(await phone.locator('#scope').getAttribute('aria-pressed')==='true')await phone.locator('#scope').press('Enter')
  assert.equal(await phone.locator('#map .tile').count(),153)
  assert.equal(await phone.locator('#map').getAttribute('viewBox'),'0 0 1000 840')
  await phone.locator('#map [data-id="'+at('Rillwater Mill')+'"]').click()
  assert.equal(await phone.locator('#tile-name').textContent(),'Rillwater Mill')
  assert.deepEqual(errors,[])
  console.log('Two charter sessions, seven paid landings including two pending across restart; T8 stores 8/10, supplied 4/3. Fifth chart marker navigated to Merehaven. Captures in '+dest)
}finally{
  try{await disconnect()}finally{try{await browser?.close()}finally{await rm(dir,{recursive:true,force:true})}}
}

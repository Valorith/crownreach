import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {existsSync} from 'node:fs'
import {mkdir,mkdtemp,rm} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {serve} from './server.mjs'
import {recordViewport} from './viewport-recording.mjs'

const before=process.argv.includes('--before'),phone=process.argv.includes('--phone'),film=process.argv.includes('--film')
const marsh=process.argv.includes('--marsh')
const reference=new Map()
if(before)for(const file of ['jungle-mesh.js','coast-camera.js','deck.js'])reference.set(file,execFileSync('git',['show','1e42d66:world/'+file],{encoding:'utf8'}))
const dest=path.join('outputs','crownleaf-work',before?'before':'after'),dir=await mkdtemp(path.join(os.tmpdir(),'cr-crownleaf-'))
const executablePath=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium'].find(f=>f&&existsSync(f))
let host,browser,ctx,p,storage,port=0,time=0
const errors=[]
async function open(){
  host=await serve({regions:'play',file:path.join(dir,'world.sqlite'),port,now:()=>time})
  port=Number(new URL(host.url).port)
  ctx=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1280,height:800},hasTouch:phone,reducedMotion:phone?'reduce':'no-preference',storageState:storage})
  p=await ctx.newPage();p.setDefaultTimeout(7000);p.on('pageerror',e=>errors.push(e.message))
  if(before)for(const file of ['jungle-mesh.js','deck.js']){
    await p.route('**/'+file,r=>r.fulfill({contentType:'text/javascript',body:reference.get(file)}))
  }
  await p.route('**/coast-camera.js',async route=>{
    const response=await route.fetch(),src=reference.get('coast-camera.js')??await response.text()
    const draw='renderer.render(scene,camera)'
    assert.ok(src.includes(draw))
    const trace=before?'':`if(loomWork){const s=loomWork.shuttle.getWorldPosition(new T.Vector3()).project(camera);window.loomHit={x:(s.x+1)*w/2,y:(1-s.y)*h/2};window.coils=loomWork.hanks.filter(m=>m.visible).length;window.shuttle??=[];if(window.shuttle.length>250)window.shuttle.shift();window.shuttle.push({tide:view?.tide,x:loomWork.shuttle.position.x})}`
    await route.fulfill({response,body:src.replace(draw,'const submitStart=performance.now();'+draw+`;if(window.workCost)window.workCost.push([now,performance.now()-submitStart]);window.workDraw={calls:renderer.info.render.calls,faces:renderer.info.render.triangles};`+trace)})
  })
  await p.goto(host.url);await p.locator('.bridge-ready').waitFor()
}
async function close(){
  if(ctx){storage=await ctx.storageState();await ctx.close();ctx=null}
  if(host){await host.close();host=null}
}
const read=async()=>(await (await ctx.request.get(host.url+'/state')).json())
const act=b=>phone?b.tap():b.press('Enter')
const button=name=>p.locator('#jungle-slip').getByRole('button',{name,exact:true})
async function tide(n){
  time=(await read()).due;await act(p.locator('#deck-refresh'))
  await p.locator('#deck-age').getByText('Tide '+n,{exact:true}).waitFor()
  return read()
}
async function loom(){
  await act(p.locator('#region-index'));await act(p.locator('#deck-jungle'))
  await p.locator('#jungle-slip').waitFor()
}
async function sample(label){
  await p.evaluate(()=>{window.workCost=[]})
  await p.waitForTimeout(950)
  const frames=await p.evaluate(()=>{const out=window.workCost;window.workCost=null;return out})
  const median=list=>list.length?list.sort((a,b)=>a-b)[Math.floor(list.length/2)].toFixed(2):null
  console.log(label,{frames:frames.length,intervalMs:median(frames.slice(1).map((f,i)=>f[0]-frames[i][0])),submitMs:median(frames.map(f=>f[1]))})
}
async function quiet(){await act(p.locator('#deck-close'));await p.waitForTimeout(phone?200:900)}
try{
  await mkdir(dest,{recursive:true});browser=await chromium.launch({executablePath,headless:true});await open()
  await act(p.locator('#deck-found'));await p.locator('#deck-charter-name').fill('Canopy Spinners')
  await p.locator('#deck-merchant').check();await act(p.locator('#deck-founder button[type=submit]'))
  await p.locator('#footing-choices button').first().waitFor()
  await act(p.locator('#deck-wide'));await p.locator('#voyage[data-wide=true]').waitFor()
  await act(p.locator('#strategic-atlas').getByRole('button',{name:/Rainward Weald/}))
  await p.locator('#voyage[data-wide=false]').waitFor()
  assert.equal(await p.locator('#deck-name').textContent(),'Crownleaf Loomhouse')
  await act(button('Commission · 1 store'));await act(p.locator('#jungle-slip .booking-confirm'));await button('Withdraw order').waitFor()
  assert.equal((await read()).interregions.own?.braid??null,null)
  await quiet()
  assert.equal((await read()).interregions.jungle.fiber.loom,2)
  if(!before)assert.equal(await p.evaluate(()=>window.coils),0)
  let stop
  if(film)stop=await recordViewport(ctx,p,path.join(dest,'from-reed-to-cord.webm'),{everyNthFrame:2,frameLimit:190})
  try{
    const v=await tide(5);assert.equal(v.interregions.own.braid.site,'loom')
    assert.equal(v.interregions.own.braid.ready,6);assert.equal(v.interregions.jungle.fiber.loom,1)
    assert.equal((await (await fetch(host.url+'/state')).json()).interregions.own,null)
    await p.waitForTimeout(1020)
    if(!before){
      const poses=await p.evaluate(()=>[...new Set(window.shuttle.filter(s=>s.tide===5).map(s=>s.x))])
      assert.ok(phone?poses.length===1:poses.length>=3,'Commission changes the working shuttle')
      console.log('Commission poses',poses.length)
    }
    await tide(6);await p.waitForTimeout(850)
    console.log('Ready cord',await p.evaluate(()=>window.workDraw))
    if(!marsh)await p.screenshot({path:path.join(dest,phone?'worksite-phone.png':'worksite-close.png')})
    if(!before)assert.equal(await p.evaluate(()=>window.coils),1)
  }finally{if(stop)await stop()}
  await sample('Close idle')
  if(!before){
    const hit=await p.evaluate(()=>window.loomHit)
    const canvas=p.locator('#coast-canvas')
    if(phone)await canvas.tap({position:hit});else await canvas.click({position:hit})
    assert.equal(await p.locator('#deck-name').textContent(),'Crownleaf Loomhouse')
    await p.locator('#jungle-slip').waitFor()
  }
  const paid=await read();await close();await open()
  assert.deepEqual((await read()).interregions.own.braid,paid.interregions.own.braid)
  assert.equal((await (await fetch(host.url+'/state')).json()).interregions.own,null)
  if(marsh){
    await loom();await act(button(/^Marsh seine/));await act(button('Ship to Marsh · 1 credit'));await act(p.locator('#jungle-slip .booking-confirm'))
    await button('Withdraw order').waitFor()
    const boarded=await tide(7);assert.equal(boarded.interregions.own.cargo.course,'seine')
    const middle=await tide(8);assert.equal(middle.interregions.own.cargo.at,'bend')
    await act(p.locator('#deck-wide'));await p.locator('#voyage[data-wide=true]').waitFor()
    const delivered=await tide(9)
    assert.deepEqual([delivered.interregions.own.reedReceipt.course,delivered.interregions.own.credit,delivered.interregions.jungle.rack],['seine',1,0])
    assert.equal(delivered.interregions.winter.nets,1)
    console.log('T7 Marsh boat, T8 Kingfisher Bend, T9 fishing net and 1 credit.')
  }else{
    await loom();await tide(7);await tide(8)
    await act(button('Visit The Heron Sill'))
    const ticket=p.locator('#jungle-slip .sill-ticket')
    await act(ticket.getByRole('button',{name:/Footpath, earliest arrival/}))
    await act(ticket.getByRole('button',{name:'Send by footpath for 2 credits'}));await act(p.locator('#jungle-slip .booking-confirm'))
    await ticket.getByRole('button',{name:'Withdraw order'}).waitFor()
    await loom();await quiet()
    const loaded=await tide(9)
    assert.equal(loaded.interregions.own.cargo.at,'sill')
    if(!before)await p.waitForFunction(()=>window.coils===0)
    await p.waitForTimeout(phone?180:420)
    if(!phone)await p.screenshot({path:path.join(dest,'porter-road.png')})
    await act(p.locator('#deck-wide'));await p.locator('#voyage[data-wide=true]').waitFor()
    await p.waitForTimeout(phone?180:850)
    console.log('Strategic cargo',await p.evaluate(()=>window.workDraw))
    if(!phone)await p.screenshot({path:path.join(dest,'weald-passage.png')})
    await sample('Wide idle')
    const arrival=await tide(10);assert.equal(arrival.interregions.own.reedReceipt.result,'delivered')
    assert.deepEqual([arrival.interregions.own.credit,arrival.interregions.jungle.rack],[2,1])
  }
  if(phone){
    await p.waitForTimeout(250)
    const draws=await p.locator('#coast-canvas').getAttribute('data-draws')
    await p.waitForTimeout(250)
    assert.equal(await p.locator('#coast-canvas').getAttribute('data-draws'),draws)
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  }
  assert.deepEqual(errors,[])
  console.log('Fresh charter, T5 commission, T6 ready, cold rejoin'+(marsh?'.':', T9 porter, T10 Alder receipt and 2 credits.'))
}finally{try{await close()}finally{try{await browser?.close()}finally{await rm(dir,{recursive:true,force:true})}}}

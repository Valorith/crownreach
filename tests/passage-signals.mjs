import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {mkdtemp,rm} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'
import {openCaptainMap} from './fixtures/captain-map.mjs'

const storage=await mkdtemp(path.join(os.tmpdir(),'crownreach-route-marks-'))
const capture=process.argv.includes('--capture')
const out=capture?await mkdtemp(path.resolve('outputs','passage-signals-')):null
const chrome=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium'].find(f=>f&&existsSync(f))
let game,browser
const pages=[],cookies=[],errors=[]
async function request(i,url,body){
  const res=await game.dispatch(url,{method:body?'POST':'GET',headers:{cookie:cookies[i],origin:playOrigin,'Content-Type':'application/json'},body:body&&JSON.stringify(body)})
  const data=await res.json();assert.ok(res.ok,url+' '+JSON.stringify(data.error));return data
}
const state=i=>request(i,'/state')
async function order(cmd){const v=await state(0);await request(0,'/orders',{tide:v.tide,policy:v.me.policy,order:cmd})}
async function advance(t){
  await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-100).run()
  const views=await Promise.all([state(0),state(1)])
  for(const v of views)assert.equal(v.tide,t)
}
async function chartAt(page,t){
  await page.bringToFront()
  await page.locator('#deck-refresh').press('Enter')
  await page.locator('#deck-age').getByText('Tide '+t,{exact:true}).waitFor()
  const chart=page.locator('#paper-chart')
  if(await chart.isHidden())await page.locator('#deck-view').press('Enter')
  await chart.waitFor();return chart
}
const marks=chart=>chart.locator('.paper-passage').evaluateAll(groups=>Object.fromEntries(groups.map(g=>[g.querySelector('button').dataset.inspect,[g.dataset.state,g.querySelector('button').title]])))
async function moveCamera(p,phone){
  const size=p.viewportSize(),x=Math.round(size.width*.22),y=Math.round(size.height*.39)
  // Compare the surrounding ridge. The point under the cursor can deliberately stay fixed.
  const shot=()=>p.screenshot({clip:{x:Math.floor(size.width*.05),y:Math.floor(size.height*.23),width:Math.floor(size.width*.48),height:Math.floor(size.height*.30)}})
  await p.waitForTimeout(200)
  const before=await shot()
  if(phone){
    const session=await p.context().newCDPSession(p)
    try{
      for(const [type,points] of [['touchStart',[{x,y}]],['touchMove',[{x:x+20,y}]],['touchMove',[{x:x+60,y:y+15}]],['touchEnd',[]]])
        await session.send('Input.dispatchTouchEvent',{type,touchPoints:points})
    }finally{await session.detach()}
  }else{
    await p.mouse.move(x,y);await p.mouse.wheel(0,145);await p.waitForTimeout(220)
    const zoom=await shot();assert.ok(!before.equals(zoom),'wheel changed terrain under the sample')
    await p.mouse.down();await p.mouse.move(x+70,y+28,{steps:6});await p.mouse.up()
    await p.waitForTimeout(220);assert.ok(!zoom.equals(await shot()),'drag changed the sample after zoom')
  }
  await p.waitForTimeout(220)
  assert.ok(!before.equals(await shot()),'terrain moved')
  assert.equal(await p.locator('#deck-name').innerText(),'Red Notch')
}
try{
  game=await openPackagedGame({storage})
  browser=await chromium.launch({executablePath:chrome,headless:true})
  for(const [i,subject] of ['North','South'].entries()){
    cookies[i]=await game.captain(subject)
    await request(i,'/found',{name:i?'Southern Lookout':'North Weaver',path:'merchant',mooring:i?4:0})
    pages[i]=await openCaptainMap(browser,()=>game,cookies[i],Boolean(i),errors)
  }
  const lookout=pages[1],submissions=[0,0]
  pages.forEach((p,i)=>p.on('request',r=>{if(!['GET','HEAD'].includes(r.method()))submissions[i]++}))
  await order({type:'braid',region:'rainward',pattern:'quick',site:'loom'})
  await advance(5)
  const chart=await chartAt(lookout,5),prior=await marks(chart),other=await state(1)
  assert.equal(prior.bend[0],'open')
  await order({type:'braid-ship',region:'rainward',course:'seine'})
  assert.deepEqual(await state(1),other)
  await chartAt(lookout,5);assert.deepEqual(await marks(chart),prior)
  await advance(6)
  if(capture)console.log(out)
  for(const [i,p] of pages.entries()){
    const c=await chartAt(p,6),signals=await marks(c)
    const atlas=(await state(i)).interregions,desert=atlas.regions.find(r=>r.id==='ochre').courses,ice=atlas.winter.courses
    assert.ok(signals.pass[1].includes('Galehaven Smokehouse ETA · ridge T'+desert.ridge.tide+' / barge T'+desert.barge.tide))
    assert.ok(signals.gate[1].includes('Marsh Net Loft ETA · sled T'+ice.runners.tide+' / cutter T'+ice.cutter.tide))
    assert.equal(signals.pass[0],'held');assert.equal(signals.gate[0],'open');assert.equal(signals.bend[0],'closed')
    assert.match(signals.bend[1],/booked/);assert.equal(await c.locator('.paper-cargo').count(),i?0:1)
    if(capture&&!i)await p.screenshot({path:out+'/overview.png'})
    for(const [site,heading] of [['pass','Red Notch'],['gate','Blue Gate'],['bend','Kingfisher Bend']]){
      const button=c.locator('[data-inspect="'+site+'"]')
      await button.scrollIntoViewIfNeeded()
      const box=await button.boundingBox();assert.ok(box.height>=44&&box.width>=44,JSON.stringify(box))
      if(!i&&site==='pass'){
        const before=await c.locator('select').inputValue()
        const x=box.x+box.width/2,y=box.y+box.height/2
        await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+12,y,{steps:4});await p.mouse.up()
        assert.ok(await c.isVisible());assert.equal(await c.locator('select').inputValue(),before)
      }
      if(i)await button.tap()
      else {await button.focus();await p.keyboard.press('Enter')}
      await c.waitFor({state:'hidden'})
      await p.locator('#deck-name').getByText(heading,{exact:true}).waitFor()
      const context=p.locator('#deck-context')
      if(site==='gate'){
        await context.getByRole('button',{name:'Ice runners arrives tide '+ice.runners.tide}).waitFor()
        await context.getByRole('button',{name:'Lee cutter arrives tide '+ice.cutter.tide}).waitFor()
        const forecast=await context.locator('.gate-forecast').innerText()
        assert.ok(forecast.includes('Next sled crosses on schedule.'))
        assert.ok(!forecast.includes('ETA'),'times are already on the two controls')
      }else await context.getByText(signals[site][1],{exact:false}).first().waitFor()
      if(site==='gate'){
        const canvas=p.locator('#coast-canvas')
        await p.waitForTimeout(250)
        const before=await canvas.getAttribute('data-draws')
        await p.waitForTimeout(300)
        assert.equal(await canvas.getAttribute('data-draws'),before,'stationary reduced-motion crossing inspection')
        if(capture)await p.screenshot({path:path.join(out,i?'phone-blue-gate.png':'blue-gate.png')})
      }
      if(site==='pass'){
        if(capture)await p.screenshot({path:out+(i?'/phone-red-notch.png':'/red-notch.png')})
        await moveCamera(p,i)
        await p.locator('#deck-wide').press('Enter')
        const wide=p.locator('#strategic-atlas')
        await wide.waitFor()
        const regions=wide.getByRole('button',{name:'Show regions',exact:true})
        if(await regions.isVisible())await regions.press('Enter')
        const pins=wide.locator('.atlas-passage:visible')
        await pins.first().waitFor();assert.equal(await pins.count(),3)
        for(const pin of await pins.all()){
          const site=await pin.getAttribute('data-site')
          assert.equal(await pin.getAttribute('title'),signals[site][1])
          const hit=await pin.evaluate(b=>{
            const r=b.getBoundingClientRect()
            return r.width>=44&&r.height>=44&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
          })
          assert.ok(hit,'reachable 3D overview mark '+site+' at '+(i?'390 px':'desktop'))
        }
        if(capture)await p.screenshot({path:out+(i?'/phone-overview.png':'/world-overview.png')})
        const back=wide.locator('.atlas-passage[data-site=pass]')
        if(i)await back.tap();else await back.press('Enter')
        await wide.waitFor({state:'hidden'})
        await p.locator('#deck-name').getByText('Red Notch',{exact:true}).waitFor()
      }
      await p.locator('#deck-view').press('Enter')
      assert.equal(await c.locator('select').inputValue(),site)
      assert.deepEqual(await marks(c),signals)
      assert.equal((await state(i)).me.order,null)
    }
    console.log(i?'390 px touch':'Desktop keyboard',JSON.stringify(signals))
  }
  assert.deepEqual(submissions,[0,0])
  await lookout.locator('#paper-chart [data-inspect=rose]').tap()
  const desk=lookout.locator('#march-slip')
  await desk.getByRole('button',{name:/^Ridge road/}).tap()
  const seal=desk.locator('.march-file')
  if(!(await seal.getAttribute('aria-label'))?.startsWith('Confirm'))await seal.tap()
  assert.deepEqual(submissions,[0,0])
  const before=await state(0)
  const [accepted]=await Promise.all([lookout.waitForResponse(r=>new URL(r.url()).pathname==='/orders'&&r.request().method()==='POST'),seal.tap()])
  assert.ok(accepted.ok());assert.deepEqual(submissions,[0,1])
  assert.equal((await state(1)).me.order.course,'ridge')
  assert.deepEqual(await state(0),before)
  assert.deepEqual(errors,[])
}finally{
  await browser?.close();await game?.close()
  await rm(storage,{recursive:true,force:true,maxRetries:4,retryDelay:120})
}

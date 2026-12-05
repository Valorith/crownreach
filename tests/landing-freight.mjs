// A filed order is read back from the exact packaged Worker. Replay only the packet
// resolver on its detached copy. No world clock, deadline or stored world is advanced.
import assert from 'node:assert/strict'
import {mkdirSync,readFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {fixture,captain,origin,migration} from './fixtures/site-world.mjs'
import {nextMoves} from '../world/homecoming.mjs'
import {chart} from '../world/engine.mjs'
import {movePackets} from '../world/relief.mjs'
import {drawBoardingCutter} from '../world/boarding-cutter.js'
import {drawShoalScow,drawQuayBarrow,packetBox} from '../world/landing-pieces.js'
import {readMiniature} from '../world/fieldworks-glb.js'
import {marks} from '../world/item-marks.js'

const folder='art/fieldworks-04/',out='outputs/fieldworks-04'
const models=JSON.parse(readFileSync(folder+'manifest.json')).models
const f=fixture({legacy:false}),issues=[]
let browser
function vertices(make,...args){let n=0;make({tri(){n+=3}},...args);return n}

try{
  mkdirSync(out,{recursive:true});f.migrate();f.sql.exec(migration('0004_harbour_register.sql'))
  Object.assign(f.env,{CROWNREACH_HARBOUR_REGISTER:'enabled',CROWNREACH_DEVELOPER_SUBJECTS:'keeper'})
  const owner=captain(f),other=captain(f),editor=captain(f)
  await owner.login('carrier');await other.login('neighbor');await editor.login('keeper')
  for(const [p,name] of [[owner,'Landing carrier'],[other,'Landing neighbor']]){
    assert.equal((await p.request('/found',{name,path:'merchant',mooring:0})).status,201)
  }
  const list=await (await editor.request('/catalog/miniatures')).json()
  assert.equal(models.length,20);assert.equal(new Set(models.map(m=>m.sha256)).size,20)
  for(const m of models){
    assert.equal(marks[m.id].name,m.name)
    const row=list.find(r=>r.id===m.id);assert.equal(row.collection,'fieldworks-04')
    const bytes=Buffer.from(await (await editor.request(row.original)).arrayBuffer())
    assert.deepEqual(bytes,readFileSync(folder+m.file));assert.equal((await other.request(row.original)).status,403)
    assert.deepEqual(Buffer.from(await (await editor.request(row.thumb)).arrayBuffer()),readFileSync(folder+m.iconFile))
    const g=readMiniature(bytes);assert.equal(g.parts.length,1);assert.equal(g.triangles,m.triangles);assert.ok(Math.abs(g.bounds[0][1])<.0001)
  }
  const live=await(await owner.request('/state')).json(),peer=await(await other.request('/state')).json()
  const q=live.relief.quotes.find(q=>q.from===65&&q.port===108&&q.course==='outside')
  assert.ok(q)
  const cmd={type:'packet',from:q.from,course:q.course,call:q.call}
  assert.equal((await owner.request('/orders',{tide:live.tide,policy:'harvest',order:cmd})).status,200)
  const snapshot=()=>f.sql.prepare('SELECT state FROM crw_sea').get().state
  const sealed=snapshot(),copy=JSON.parse(sealed),k=copy.kingdoms[live.me.seat]
  assert.deepEqual(k.order,cmd)
  const frames=[]
  for(let tide=live.tide+1;tide<=q.arrival;tide++){
    movePackets(copy,copy.kingdoms.filter(Boolean),tide,[])
    const state={...copy,tide},me=chart(state,k.seat),neighbor=chart(state,peer.me.seat)
    assert.equal(neighbor.relief.cargo,null);assert.equal(neighbor.relief.receipt,null)
    for(const view of [me,neighbor])Object.assign(view,{homecoming:null,nextMoves:nextMoves(view,null)})
    frames.push({me,neighbor})
  }
  const first=frames[0].me,last=frames.at(-1).me
  assert.equal(first.relief.cargo.at,65);assert.equal(last.relief.cargo,null)
  assert.equal(last.relief.receipt.result,'delivered');assert.equal(last.relief.receipt.tile,108)
  assert.ok(last.relief.receipt.credited>0);assert.equal(copy.due,JSON.parse(sealed).due)
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-networking','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
  for(const width of [1120,390]){
    const context=await browser.newContext({viewport:{width,height:width===390?844:740},hasTouch:width===390,reducedMotion:'reduce',serviceWorkers:'block'})
    const page=await context.newPage();page.setDefaultTimeout(9000);page.on('pageerror',e=>{issues.push(e.message);console.error(e.message)})
    await page.addInitScript(()=>{
      const gl=WebGL2RenderingContext.prototype;const draw=gl.drawArrays
      window.meshSizes=new Set()
      gl.drawArrays=function(mode,start,n){if(mode===this.TRIANGLES)window.meshSizes.add(n);return draw.call(this,mode,start,n)}
    })
    let projection=first,reader=owner
    await context.route('**/*',async route=>{
      const path=new URL(route.request().url());assert.equal(path.origin,origin);assert.equal(route.request().method(),'GET')
      if(path.pathname==='/state')return route.fulfill({contentType:'application/json',json:projection})
      const res=await reader.request(path.pathname+path.search)
      return route.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:Buffer.from(await res.arrayBuffer())})
    })
    const use=b=>width===390?b.tap():b.press('Enter')
    async function show(record,tile){
      projection=record;await page.goto(origin);await page.locator('.bridge-ready').waitFor()
      await page.locator('#deck-age').getByText('Tide '+record.tide,{exact:true}).waitFor()
      await use(page.locator('#deck-view'))
      await page.getByLabel('Select a place on the strategic map').selectOption('tile-'+tile)
      await use(page.locator('#deck-view'))
      await use(page.locator('#deck-close'))
      await page.waitForFunction(()=>Number(document.querySelector('#coast-canvas').dataset.draws)>0)
    }
    for(const [phase,record,tile] of [['loaded',first,65],['delivered',last,108]]){
      await show(record,tile)
      const geometry=vertices(drawShoalScow,phase==='loaded')
      await page.waitForFunction(n=>window.meshSizes.has(n),geometry)
      assert.ok(!await page.evaluate(n=>window.meshSizes.has(n),vertices(drawBoardingCutter)),
        'An active or just-delivered packet must not also show the idle boarding cutter')
      if(process.argv.includes('--roadstead')&&width===1120&&phase==='loaded'){
        await page.screenshot({path:'outputs/fieldworks-07/relief-loaded.png'})
      }
      if(phase==='delivered'){
        await page.waitForFunction(([barrow,parcel])=>window.meshSizes.has(barrow)&&window.meshSizes.has(parcel),[vertices(drawQuayBarrow,false),vertices(packetBox,0,0,0)])
      }
      if(width===390&&phase==='delivered'){
        const touch=await context.newCDPSession(page)
        await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:180,y:270}]})
        for(let n=1;n<=5;n++)await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:180+9*n,y:270-9*n}]})
        await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await touch.detach()
        await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
      }
      if(width===1120||phase==='delivered')await page.screenshot({path:out+'/'+phase+'-'+width+'.png'})
    }
    const initial=Number(await page.locator('#coast-canvas').getAttribute('data-draws'))
    await page.waitForTimeout(350);assert.equal(Number(await page.locator('#coast-canvas').getAttribute('data-draws')),initial)
    if(width===1120){
      // Visit consecutive resolver frames without reloading so the real arrival plays.
      await page.emulateMedia({reducedMotion:'no-preference'})
      await show(frames.at(-2).me,108)
      projection=last;await page.locator('#deck-refresh').press('Enter')
      await page.locator('#deck-age').getByText('Tide '+last.tide,{exact:true}).waitFor()
      await page.waitForFunction(n=>window.meshSizes.has(n),vertices(drawQuayBarrow,false))
      await page.locator('#deck-unit.delivery-seal').waitFor()
      assert.match(await page.locator('#deck-unit').getAttribute('aria-label'),/Delivery received.*3 stores/)
      await page.emulateMedia({reducedMotion:'reduce'})
    }
    reader=other;await show(frames.at(-1).neighbor,108)
    assert.ok(!await page.evaluate(n=>window.meshSizes.has(n),vertices(drawShoalScow,false)))
    await context.close()
  }
  assert.equal(snapshot(),sealed);assert.deepEqual(issues,[])
  console.log('PASS 20 pairs, ordinary/developer roles, real filed order, detached packet resolver and actual WebGL draws at both widths, separate neighbor, reduced-motion idle, unchanged stored order and deadline.')
  console.log(JSON.stringify({from:65,to:108,tide:first.tide,delivered:last.tide,receipt:last.relief.receipt,route:frames.map(f=>f.me.relief.cargo?.at??108)}))
}finally{await browser?.close();f.close()}

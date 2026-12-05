// Ordinary captains, real packaged Worker and disposable D1. Keep time and deadlines untouched.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {Miniflare} from 'miniflare'
import {issuerFixture} from './fixtures/issuer.mjs'
import {captain,migration,origin} from './fixtures/site-world.mjs'
import {observeBoard} from './fixtures/fleet-portraits.mjs'
import {moveRegionalCargo} from '../world/regional-trade.mjs'
import {chart} from '../world/engine.mjs'

const baseline=process.argv.includes('--baseline')
const output='outputs/fieldworks-11'
const provider=issuerFixture('https://accounts.google.com')
const worker=new Miniflare({host:'127.0.0.1',port:0,cf:false,modules:true,compatibilityDate:'2026-06-01',
  scriptPath:resolve('dist/server/index.js'),d1Databases:{DB:'market-day'},d1Persist:false,
  bindings:{CROWNREACH_ORIGIN:origin,GOOGLE_CLIENT_ID:'crownreach-test',GOOGLE_CLIENT_SECRET:'dummy',
    CROWNREACH_HARBOUR_REGISTER:'enabled',CROWNREACH_DEVELOPER_SUBJECTS:'fixture-maker'},
  outboundService:r=>provider.respond(r)})
const dispatch=req=>worker.dispatchFetch(req.url,{method:req.method,headers:req.headers,body:req.body??undefined,duplex:'half',redirect:'manual'})
const state=async user=>(await user.request('/state')).json()
const privateMedia=p=>p.startsWith('/catalog')||p.endsWith('.glb')
let browser

// Observe the existing render buffer without changing scene, camera, input or picking.
function counterOnScreen(){
  const frame=window.proofScene
  if(!frame)return null
  const {scene,camera,canvas}=frame
  const mesh=scene.children.find(node=>node.visible&&node.userData.roseCounter)
  if(!mesh)return null
  const {firstFace,endFace,lots}=mesh.userData.roseCounter
  const geometry=mesh.geometry,position=geometry.attributes.position,box=canvas.getBoundingClientRect()
  let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity
  let peak=-Infinity,tip
  for(let i=firstFace*3;i<endFace*3;i++){
    const vertex=mesh.position.clone().fromBufferAttribute(position,geometry.index?geometry.index.getX(i):i)
    mesh.localToWorld(vertex)
    const height=vertex.y
    vertex.project(camera)
    const x=box.x+(vertex.x+1)*box.width/2,y=box.y+(1-vertex.y)*box.height/2
    minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y)
    if(height>peak){peak=height;tip={x,y}}
  }
  // Tap the sample on the worktop, clear of open ground between the trestle legs.
  return {x:tip.x,y:tip.y+(maxY-minY)*.04,width:maxX-minX,height:maxY-minY,lots,faces:endFace-firstFace}
}
async function visitRose(page,use){
  if(!await page.locator('#deck-march').isVisible())await use(page.locator('#region-index'))
  await use(page.locator('#deck-march'))
  await page.locator('#deck-name').getByText('Rose Steps',{exact:true}).waitFor()
}
try{
  await worker.ready
  const db=await worker.getD1Database('DB')
  for(const name of ['0003_shared_world.sql','0004_harbour_register.sql']){
    await db.batch(migration(name).split('--> statement-breakpoint').map(sql=>db.prepare(sql.trim())))
  }
  if(!baseline)await mkdir(output,{recursive:true})
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args:['--disable-background-networking','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
  const captains=[]
  for(const [i,width] of [1120,390].entries()){
    const user=captain({dispatch,provider}),phone=width===390,name=phone?'March barge':'March cart'
    const login=await user.login('market-day-'+width)
    const cookie=login.headers.getSetCookie().find(c=>c.startsWith('__Host-crw_session=')).split(';')[0]
    assert.equal((await user.request('/found',{name,path:'merchant',mooring:i?4:0})).status,201)
    captains.push(user)
    const before=await state(user),market=before.interregions.regions.find(r=>r.id==='ochre')
    const bid=market.offers?.rose?.price??market.price
    const course=phone?'barge':'ridge',eta=market.courses[course].tide
    assert.ok(market.supply.rose>0);assert.equal(before.me.order,null)
    const ctx=await browser.newContext({viewport:{width,height:phone?844:740},serviceWorkers:'block',hasTouch:phone,reducedMotion:'reduce'})
    try{
      await ctx.addCookies([{name:'__Host-crw_session',value:cookie.slice(cookie.indexOf('=')+1),url:origin,httpOnly:true,secure:true}])
      await ctx.addInitScript(observeBoard)
      const requests=[],writes=[],errors=[]
      await ctx.route('**/*',async route=>{
        const req=route.request(),url=new URL(req.url())
        if(url.origin!==origin){errors.push('Unexpected origin '+url.origin);return route.abort()}
        requests.push(url.pathname)
        if(req.method()!=='GET')writes.push(url.pathname)
        const res=await dispatch(new Request(req.url(),{method:req.method(),headers:await req.allHeaders(),body:req.postDataBuffer()??undefined}))
        await route.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:Buffer.from(await res.arrayBuffer())})
      })
      const page=await ctx.newPage()
      page.setDefaultTimeout(10000)
      page.on('pageerror',err=>errors.push(err.message))
      const use=loc=>phone?loc.tap():loc.press('Enter')
      await page.goto(origin+'/')
      await page.locator('body.bridge-ready #coast-canvas:visible').waitFor()
      await visitRose(page,use)
      const desk=page.locator('#march-slip'),docket=desk.getByRole('group',{name:'Salt market quote'})
      await docket.waitFor()
      assert.match(await docket.innerText(),new RegExp(market.supply.rose+' load'))
      assert.match(await docket.innerText(),new RegExp('bid[^0-9]*'+bid,'i'))
      let counter=null
      if(!baseline){
        await use(page.locator('#deck-close'))
        for(let j=0;j<(phone?2:4);j++)await use(page.locator('#deck-plus'))
        await page.waitForFunction(()=>window.proofScene?.scene.children.some(n=>n.userData.roseCounter))
        // A real touch zoom may finish painting after the zoom-control activation.
        let previous=null,stable=0
        for(let frame=0;frame<120&&stable<3;frame++){
          await page.evaluate(()=>new Promise(requestAnimationFrame))
          counter=await page.evaluate(counterOnScreen)
          stable=previous&&Math.hypot(counter.x-previous.x,counter.y-previous.y)<.2?stable+1:0
          previous=counter
        }
        assert.equal(stable,3,'Counter settled in the chosen camera')
        assert.equal(counter.lots,market.supply.rose);assert.ok(counter.faces>0)
        assert.ok(counter.width>12&&counter.height>8&&counter.x>0&&counter.x<width,'Counter projected into viewport: '+JSON.stringify(counter))
        assert.equal(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,counter),'coast-canvas')
        if(!phone)await page.screenshot({path:output+'/salt-counter-1120.png'})
        if(phone)await page.touchscreen.tap(counter.x,counter.y)
        else await page.mouse.click(counter.x,counter.y)
        await page.locator('#deck-name').getByText('Rose Steps',{exact:true}).waitFor()
        await docket.waitFor()
      }
      const lane=desk.getByRole('button',{name:phone?/^Well & barge/:/^Ridge road/})
      assert.match(await lane.getAttribute('aria-label'),new RegExp('T'+eta+'\\b'))
      await use(lane)
      const confirm=desk.getByRole('button',{name:/^Confirm.*stores/})
      assert.match(await confirm.getAttribute('aria-label'),new RegExp(market.loadCost+' stores'))
      assert.match(await confirm.getAttribute('aria-description'),/bid can change before sale/i)
      if(phone&&!baseline)await page.screenshot({path:output+'/salt-quote-390.png'})
      assert.deepEqual(writes,[])
      assert.equal((await state(user)).me.order,null)
      const [accepted]=await Promise.all([page.waitForResponse(r=>r.url()===origin+'/orders'&&r.request().method()==='POST'),use(confirm)])
      assert.equal(accepted.status(),200,await accepted.text())
      const filed=await state(user)
      assert.equal(filed.tide,before.tide)
      assert.equal(filed.me.order.type,'regional-load');assert.equal(filed.me.order.source,'rose');assert.equal(filed.me.order.course,course)
      assert.equal(filed.me.stores,before.me.stores)
      assert.equal(filed.interregions.regions.find(r=>r.id==='ochre').supply.rose,market.supply.rose)
      await page.reload()
      await page.locator('body.bridge-ready #coast-canvas:visible').waitFor()
      await visitRose(page,use)
      await desk.getByRole('button',{name:'Withdraw order'}).waitFor()
      await use(page.locator('#deck-view'))
      const index=page.getByLabel('Select a place on the strategic map')
      assert.equal(await index.inputValue(),'rose')
      assert.deepEqual((await state(user)).me.order,filed.me.order)
      await use(page.locator('#deck-view'))
      await desk.getByRole('button',{name:'Withdraw order'}).waitFor()
      if(phone&&!baseline){
        // Detached deterministic replay only. Neither branch is written to D1 or advances a deadline.
        const row=await db.prepare('SELECT state FROM crw_sea WHERE id=1').first()
        const outcomes=[]
        for(const served of [false,true]){
          const copy=JSON.parse(row.state),due=copy.due,crowns=copy.kingdoms.filter(Boolean)
          if(!served)for(const k of crowns)if(k.order?.type==='regional-load')k.order=null
          moveRegionalCargo(copy,crowns,copy.tide+1,k=>k.stores+chart(copy,k.seat).interregions.drawRoom)
          assert.equal(copy.due,due)
          outcomes.push(chart(copy,before.me.seat).interregions.regions.find(r=>r.id==='ochre'))
        }
        const [idle,served]=outcomes
        assert.equal(idle.supply.rose,2);assert.equal(served.supply.rose,0)
        const faces=await page.evaluate(async outcomes=>{
          const {marketLoads}=await import('/world-assets/coast-mesh.js')
          return outcomes.map(outcome=>{
            const mesh=marketLoads(outcome,null,null),tag=mesh.userData.roseCounter
            mesh.geometry.dispose()
            return tag.endFace-tag.firstFace
          })
        },outcomes)
        assert.ok(faces[1]<counter.faces)
        assert.equal(faces[0]-counter.faces,counter.faces-faces[1])
        assert.deepEqual((await db.prepare('SELECT state FROM crw_sea WHERE id=1').first()).state,row.state)
        console.log('Detached equal-step stock replay: two orders loaded vs no orders. Rose samples (0/1/2)',[faces[1],counter.faces,faces[0]],'triangles; both actual D1 orders remain filed.')
      }
      assert.deepEqual(writes,['/orders'])
      assert.deepEqual(requests.filter(privateMedia),[])
      assert.deepEqual(errors,[])
      assert.equal((await user.request('/catalog/miniatures')).status,403)
      const privateModel=baseline?'harbour-pilot':'salt-sample-counter'
      assert.equal((await user.request('/catalog/originals/'+privateModel+'.glb')).status,403)
      console.log(JSON.stringify({width,course,tide:filed.tide,stock:market.supply.rose,bid,loadCost:market.loadCost,arrival:eta,counter,files:writes.length,ordinaryPrivateReads:0}))
    }finally{await ctx.close()}
  }
  const [a,b]=await Promise.all(captains.map(state))
  assert.equal(a.kingdoms[b.me.seat].order,undefined);assert.equal(b.kingdoms[a.me.seat].order,undefined)
  assert.equal(a.me.order.course,'ridge');assert.equal(b.me.order.course,'barge')
  console.log('PASS two private filed orders, shared public Rose stock, no clock or settlement changes.')
}finally{await browser?.close();await worker.dispose()}

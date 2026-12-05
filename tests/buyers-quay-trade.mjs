// File at the actual local Worker. Rehearse the freight resolver independently of wall time,
// then restore its finished snapshot exactly once to disposable D1 and reopen the same store.
import assert from 'node:assert/strict'
import {mkdir,mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {Miniflare} from 'miniflare'
import {issuerFixture} from './fixtures/issuer.mjs'
import {captain,migration,origin} from './fixtures/site-world.mjs'
import {observeBoard} from './fixtures/fleet-portraits.mjs'
import {moveRegionalCargo} from '../world/regional-trade.mjs'

const baseline=process.argv.includes('--baseline'),out='outputs/fieldworks-12'
const civic=process.argv.includes('--civic')
const quarters=process.argv.includes('--quarters'),reedbank=civic||quarters||process.argv.includes('--reedbank')||process.argv.includes('--scene-upgrade')
const dir=await mkdtemp(join(tmpdir(),'crw-quay-replay-')),provider=issuerFixture('https://accounts.google.com')
const options={host:'127.0.0.1',port:0,cf:false,modules:true,compatibilityDate:'2026-06-01',scriptPath:resolve('dist/server/index.js'),
  d1Databases:{DB:'buyer-rehearsal'},d1Persist:dir,bindings:{CROWNREACH_ORIGIN:origin,GOOGLE_CLIENT_ID:'crownreach-test',
    GOOGLE_CLIENT_SECRET:'dummy',CROWNREACH_HARBOUR_REGISTER:'enabled',CROWNREACH_DEVELOPER_SUBJECTS:'fixture-maker'},outboundService:req=>provider.respond(req)}
let worker,db,browser
async function openWorker(){
  await worker?.dispose()
  worker=new Miniflare(options);await worker.ready
  db=await worker.getD1Database('DB')
}
const dispatch=req=>worker.dispatchFetch(req.url,{method:req.method,headers:req.headers,body:req.body??undefined,duplex:'half',redirect:'manual'})
const state=async person=>(await person.user.request('/state')).json()
const snapshot=()=>db.prepare('SELECT revision,state FROM crw_sea WHERE id=1').first()
function replay(sealed,arrivals){
  const copy=JSON.parse(sealed),due=copy.due,crowns=copy.kingdoms.filter(Boolean),trail=[]
  const end=Math.max(...arrivals)
  for(let t=copy.tide+1;t<=end;t++){
    moveRegionalCargo(copy,crowns,t,()=>{throw Error('Unexpected credit withdrawal in freight-only replay')})
    copy.tide=t // The canonical freight resolver takes its settlement tide as an argument.
    trail.push(Object.values(copy.interregions.traders).map(k=>k.receipt?.result))
  }
  assert.equal(copy.due,due)
  return {world:copy,trail}
}
async function withChart(person,width,action,observe=observeBoard){
  const touch=width===390
  const ctx=await browser.newContext({viewport:{width,height:touch?844:740},hasTouch:touch,reducedMotion:'reduce',serviceWorkers:'block'})
  try{
    await ctx.addCookies([{name:'__Host-crw_session',value:person.cookie,url:origin,httpOnly:true,secure:true}])
    await ctx.addInitScript(observe)
    const requests=[],errors=[]
    await ctx.route('**/*',async route=>{
      const req=route.request(),url=new URL(req.url())
      if(url.origin!==origin){errors.push('Unexpected browser origin '+url.origin);return route.abort()}
      requests.push([req.method(),url.pathname])
      const res=await dispatch(new Request(req.url(),{method:req.method(),headers:await req.allHeaders(),body:req.postDataBuffer()??undefined}))
      await route.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:Buffer.from(await res.arrayBuffer())})
    })
    const page=await ctx.newPage();page.setDefaultTimeout(10000)
    page.on('pageerror',err=>errors.push(err.message))
    const use=control=>touch?control.tap():control.press('Enter')
    await page.goto(origin+'/')
    await page.locator('body.bridge-ready #coast-canvas:visible').waitFor()
    await action(page,use)
    assert.deepEqual(errors,[])
    assert.deepEqual(requests.filter(([,path])=>path.startsWith('/catalog')||path.endsWith('.glb')),[])
    return requests.filter(([method])=>method!=='GET').map(([,path])=>path)
  }finally{await ctx.close()}
}
async function locate(page,use,id){
  const toggle=page.locator('#deck-view'),index=page.getByLabel('Select a place on the strategic map')
  await use(toggle);await index.selectOption(id);await use(toggle)
}
function fanOnBoard(){
  const {scene,camera,canvas}=window.proofScene
  const mesh=scene.children.find(node=>node.visible&&node.userData.quayBidFan)
  if(!mesh)return null
  const fan=mesh.userData.quayBidFan,pos=mesh.geometry.attributes.position,box=canvas.getBoundingClientRect()
  let top=-Infinity,tip,minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity
  for(let i=fan.firstFace*3;i<fan.endFace*3;i++){
    const p=mesh.position.clone().fromBufferAttribute(pos,mesh.geometry.index?mesh.geometry.index.getX(i):i)
    mesh.localToWorld(p);const y=p.y;p.project(camera)
    const x=box.x+(p.x+1)*box.width/2,screenY=box.y+(1-p.y)*box.height/2
    minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,screenY);maxY=Math.max(maxY,screenY)
    if(y>top){top=y;tip=[x,screenY]}
  }
  return {bid:fan.bid,faces:fan.endFace-fan.firstFace,x:tip[0],y:tip[1]+(maxY-minY)*.06,width:maxX-minX,height:maxY-minY}
}
async function publicQuay(person,bid,takePicture){
  const writes=await withChart(person,1120,async(page,use)=>{
    await locate(page,use,'market')
    const posted=page.locator('#march-slip .quay-offer')
    assert.match(await posted.innerText(),new RegExp('Bid '+(baseline?'':'now ')+bid+'\\b','i'))
    if(!baseline){
      await use(page.locator('#deck-close'))
      for(let i=0;i<3;i++)await use(page.locator('#deck-plus'))
      await page.waitForFunction(()=>window.proofScene?.scene.children.some(o=>o.userData.quayBidFan))
      let prev,fan,count=0
      for(let i=0;i<100&&count<3;i++){
        await page.evaluate(()=>new Promise(requestAnimationFrame))
        fan=await page.evaluate(fanOnBoard)
        count=prev&&Math.hypot(prev.x-fan.x,prev.y-fan.y)<.2?count+1:0;prev=fan
      }
      assert.equal(count,3);assert.equal(fan.bid,bid);assert.ok(fan.width>12&&fan.faces>0)
      assert.equal(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,fan),'coast-canvas')
      await page.screenshot({path:out+(takePicture?'/quay-bid-1120.png':'/quay-return-1120.png')})
      await page.mouse.click(fan.x,fan.y)
      await posted.waitFor()
      console.log('Public quay bid fan',fan)
    }
    await use(page.locator('#deck-view'))
    assert.equal(await page.getByLabel('Select a place on the strategic map').inputValue(),'market')
    assert.doesNotMatch(await page.locator('#deck-context').innerText(),/Sold for|Salt sold/i)
  })
  assert.deepEqual(writes,[])
}
try{
  await openWorker()
  for(const filename of ['0003_shared_world.sql','0004_harbour_register.sql']){
    await db.batch(migration(filename).split('--> statement-breakpoint').map(sql=>db.prepare(sql.trim())))
  }
  if(!baseline&&!reedbank)await mkdir(out,{recursive:true})
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args:['--disable-background-networking','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
  const people=[]
  for(const [i,name] of ['Quay barge','Ridge freight','Quay reader'].entries()){
    const user=captain({dispatch,provider}),login=await user.login('buyers-quay-'+i)
    const cookie=login.headers.getSetCookie().find(c=>c.startsWith('__Host-crw_session=')).split(';')[0].split('=')[1]
    assert.equal((await user.request('/found',{name,mooring:i?4:0,path:'merchant'})).status,201)
    const person={user,cookie},v=await state(person);person.seat=v.me.seat;people.push(person)
  }
  if(process.argv.includes('--waterworks')){
    const {checkFloat}=await import('./brine-float.mjs')
    await checkFloat({people,withChart,state,locate,snapshot,openWorker,getDB:()=>db,replay})
  }else if(process.argv.includes('--road-train')){
    const {checkRoadTrain}=await import('./road-train.mjs')
    await checkRoadTrain({people,withChart,state,locate,snapshot,openWorker,getDB:()=>db,replay})
  }else if(process.argv.includes('--scene-berth')){
    const {checkBerth}=await import('./scene-berth.mjs')
    await checkBerth({people,withChart,locate,state,snapshot,getDB:()=>db})
  }else if(process.argv.includes('--shoreline')){
    const {checkShoreline}=await import('./shoreline.mjs')
    await checkShoreline({person:people[2],withChart,snapshot})
  }else if(process.argv.includes('--scene-placement')){
    const {checkPlacement}=await import('./scene-placement.mjs')
    await checkPlacement({person:people[2],withChart,snapshot})
  }else if(process.argv.includes('--headwaters')){
    const {checkBastComb}=await import('./plait-bast-comb.mjs')
    await checkBastComb({people,withChart,state,locate,snapshot,openWorker,getDB:()=>db})
  }else if(process.argv.includes('--extraction')){
    const {checkSaltHods}=await import('./fennec-salt-hods.mjs')
    await checkSaltHods({people,withChart,state,locate,snapshot,openWorker,getDB:()=>db,replay})
  }else if(process.argv.includes('--workshop')){
    const {checkWorkshop}=await import('./alder-flaking.mjs')
    await checkWorkshop({people,withChart,state,locate,snapshot,openWorker,getDB:()=>db})
  }else if(process.argv.includes('--articles')){
    const {checkArticles}=await import('./articles-pennant.mjs')
    await checkArticles({people,withChart,state,locate,snapshot,openWorker,getDB:()=>db})
  }else{
  const arrivals=[]
  const preOrders=quarters?await snapshot():null
  const opening=(await state(people[2])).interregions.regions.find(m=>m.id==='ochre').price
  if(!reedbank)await publicQuay(people[2],opening,true)
  for(const [i,course] of ['barge','ridge'].entries()){
    const p=people[i],before=await state(p),m=before.interregions.regions.find(r=>r.id==='ochre')
    const eta=m.courses[course].tide,bid=m.offers?.rose?.price??m.price
    const writes=await withChart(p,i?1120:390,async(page,use)=>{
      await locate(page,use,'rose')
      const desk=page.locator('#march-slip')
      await use(desk.getByRole('button',{name:i?/^Ridge road/:/^Well & barge/}))
      assert.match(await desk.locator('.salt-docket').innerText(),new RegExp('bid[^0-9]*'+bid,'i'))
      const confirm=desk.getByRole('button',{name:/^Confirm.*stores/})
      assert.match(await confirm.getAttribute('aria-description'),new RegExp('expected tide '+eta+'\\b','i'))
      const [accepted]=await Promise.all([page.waitForResponse(r=>r.url()===origin+'/orders'&&r.request().method()==='POST'),use(confirm)])
      assert.equal(accepted.status(),200);assert.equal((await accepted.json()).me.order.course,course)
    })
    assert.deepEqual(writes,['/orders'])
    arrivals.push(eta)
  }
  const stored=await snapshot(),settled=replay(stored.state,arrivals)
  assert.deepEqual(replay(stored.state,arrivals),settled)
  const accounts=settled.world.interregions.traders
  for(const [i,p] of people.slice(0,2).entries()){
    const own=accounts[p.seat],receipt=own.receipt
    assert.equal(receipt.result,'sold');assert.equal(receipt.tide,arrivals[i]);assert.equal(receipt.source,'rose')
    assert.equal(receipt.course,i?'ridge':'barge');assert.equal(own.cargo,null)
    assert.ok(receipt.amount>0);assert.equal(own.credit,receipt.amount)
    assert.equal(settled.world.kingdoms[p.seat].order,null)
  }
  assert.equal(accounts[people[2].seat]?.receipt??null,null)
  if(quarters){
    const {checkCooper}=await import('./reedbank-porch.mjs')
    // Advance two detached copies through exactly the same freight steps. The first
    // retains the ordinary unbooked opening and the other contains both UI filings.
    const at=arrivals[0]
    assert.ok(at<arrivals[1])
    await checkCooper({people,withChart,state,locate,snapshot,openWorker,getDB:()=>db,baseline,
      control:replay(preOrders.state,[at]).world,worked:replay(stored.state,[at]).world})
  }
  // Restore only this sandbox row, once. There is no initiated catch-up, synthetic clock or forced callback.
  const save=await db.prepare('UPDATE crw_sea SET revision=revision+1,state=? WHERE id=1 AND revision=?')
    .bind(JSON.stringify(settled.world),quarters?(await snapshot()).revision:stored.revision).run()
  assert.equal(save.meta.changes,1)
  const restored=await snapshot()
  if(civic){
    const {checkCivicBell}=await import('./civic-bell.mjs')
    await checkCivicBell({people,withChart,state,locate,snapshot,openWorker,getDB:()=>db,replay})
  }else if(reedbank){
    const {checkReedbank}=await import('./reedbank-porch.mjs')
    const sceneQA=process.argv.includes('--scene-upgrade'),oldScene=process.argv.includes('--placement-before')
    const geometry=sceneQA?(await import('./fixtures/porch-clearance.mjs')).inspectPorchClearance:null
    await checkReedbank({people,withChart,state,locate,snapshot,openWorker,getDB:()=>db,baseline,
      inspectGeometry:geometry&&((page)=>geometry(page,oldScene)),
      output:sceneQA?'outputs/scene-placement/'+(oldScene?'before':'after')+'/upgrade':quarters?'outputs/fieldworks-14':'outputs/fieldworks-13'})
  }else{
  let publicBid
  for(let restart=0;restart<2;restart++){
    await openWorker()
    const views=await Promise.all(people.map(state)),[buyer,ridge,reader]=views
    assert.equal(buyer.tide,settled.world.tide)
    const market=reader.interregions.regions.find(m=>m.id==='ochre')
    publicBid=market.offers?.rose?.price??market.price
    for(const [i,v] of views.entries()){
      assert.deepEqual(v.interregions.regions,reader.interregions.regions)
      const own=v.interregions.own
      if(i<2){
        assert.deepEqual(own.receipt,accounts[people[i].seat].receipt)
        assert.equal(own.credit,own.receipt.amount)
        assert.equal(v.homecoming.delivery.sale,own.receipt.amount)
      }else{
        assert.equal(own.receipt,null);assert.equal(own.credit,0)
        assert.equal(v.homecoming?.delivery??null,null)
      }
      for(const peer of people.filter(p=>p.seat!==v.me.seat)){
        const publicCrown=v.kingdoms[peer.seat]
        for(const key of ['receipt','order','credit','cargo'])assert.equal(publicCrown[key],undefined)
      }
    }
    assert.deepEqual(await snapshot(),restored)
    if(restart===0){
      await publicQuay(people[2],publicBid,false)
    }else{
      const writes=await withChart(people[0],390,async(page,use)=>{
        const receipt=buyer.interregions.own.receipt,detail=page.locator('#deck-detail')
        await detail.getByText(new RegExp('Salt sold.*'+receipt.amount+' credits','i')).waitFor()
        assert.match(await page.locator('#deck-caption').innerText(),new RegExp('tide '+receipt.tide+'\\b','i'))
        assert.match(await page.locator('#march-slip .quay-offer').innerText(),new RegExp('Bid '+(baseline?'':'now ')+publicBid+'\\b','i'))
        assert.match(await page.locator('#march-slip .march-moving').innerText(),new RegExp('Sold for '+receipt.amount+'.*account '+buyer.interregions.own.credit,'i'))
        if(!baseline){
          const caption=await page.locator('#deck-caption').evaluate(el=>{
            const close=document.querySelector('#deck-close').getBoundingClientRect()
            const text=document.createRange();text.selectNodeContents(el)
            return {closeX:close.left, ends:[...text.getClientRects()].map(r=>r.right)}
          })
          assert.ok(caption.ends.every(edge=>edge<=caption.closeX),'receipt caption crosses the dismiss target')
          await page.screenshot({path:out+'/paid-slip-390.png'})
        }
        await use(page.locator('#deck-view'))
        assert.equal(await page.getByLabel('Select a place on the strategic map').inputValue(),'market')
        assert.match(await detail.innerText(),new RegExp(receipt.amount+' credits'))
        await use(page.locator('#deck-view'))
        assert.match(await detail.innerText(),new RegExp(receipt.amount+' credits'))
      })
      assert.deepEqual(writes,[])
    }
    assert.deepEqual(await snapshot(),restored)
  }
  console.log(JSON.stringify({expectedArrival:arrivals,finalTide:settled.world.tide,publicBid,sales:people.slice(0,2).map(p=>accounts[p.seat].receipt),coldWorkerRestarts:2}))
  }
  }
}finally{
  try{await browser?.close()}finally{try{await worker?.dispose()}finally{await rm(dir,{recursive:true,force:true,maxRetries:4})}}
}

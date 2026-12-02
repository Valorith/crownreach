import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile} from 'node:fs/promises'
import path from 'node:path'
import {setTimeout as sleep} from 'node:timers/promises'
import {pathToFileURL} from 'node:url'
import {Miniflare} from 'miniflare'
import {chromium} from 'playwright-core'
import {snapshot,restore} from '../world/preview/rehearsal-snapshot.mjs'
import {issuerFixture} from './fixtures/issuer.mjs'
import {fixtureLogin} from './fixtures/google-session.mjs'

const origin='https://packaged-world.invalid', owner='rehearsal-owner'
const gate={'oai-authenticated-user-id':owner}, scope={origin,owner}
const subjects=['north-packet','late-salt']
const state=p=>p.evaluate(async()=>{
  const r=await fetch('/state')
  if(!r.ok)throw Error('State '+r.status)
  return r.json()
})

async function fennec(p){
  const act=button=>p.viewportSize().width===390?button.tap():button.press('Enter')
  if(!await p.locator('#deck-march').isVisible())await act(p.locator('#region-index'))
  await act(p.locator('#deck-march'))
  const desk=p.locator('#march-slip')
  await act(desk.getByRole('button',{name:'Visit Fennec Pans'}))
  return desk
}
async function pitch(p){
  await (await fennec(p)).locator('.pan-lift').press('Enter')
  const desk=p.locator('#winter-slip')
  await desk.getByRole('button',{name:'Visit Cairnwick Station'}).press('Enter')
  await desk.locator('.winter-courses').getByRole('button',{name:/Fennec Pans/}).press('Enter')
  await desk.locator('.winter-file').press('Enter')
  await desk.locator('.booking-confirm').press('Enter')
  await desk.getByRole('button',{name:'Withdraw pitch run'}).waitFor()
}
function forbidCopy(obj,privateRecord){
  if(!obj||typeof obj!=='object')return
  assert.notDeepEqual(obj,privateRecord,'Another captain received the private record')
  for(const value of Object.values(obj))forbidCopy(value,privateRecord)
}

export async function packagedReturn({older,current,historical,candidate,tmp,chrome,found,migrations,out}){
  const script=d=>path.join(d,'server','index.js'), sql=d=>path.join(d,'.openai','drizzle')
  const issuer=issuerFixture(),errors=[],pages=[],contexts=[]
  let mf,db,browser,rendezvous
  const start=(dir,store)=>new Miniflare({host:'127.0.0.1',port:0,cf:false,modules:true,scriptPath:script(dir),
    compatibilityDate:'2026-05-15',d1Databases:['WORLD_DB'],d1Persist:path.join(tmp,store),
    bindings:{PREVIEW_OWNER_ID:owner,PREVIEW_ORIGIN:origin,LOCAL_REGIONAL_ATLAS:'play'},
    outboundService:()=>{throw Error('Outside the local rehearsal')}})
  async function boot(dir,store){
    mf=start(dir,store)
    db=await mf.getD1Database('WORLD_DB')
  }
  async function stop(){
    try{await Promise.all(contexts.splice(0).map(ctx=>ctx.close()));pages.length=0}
    finally{await mf?.dispose();mf=null;db=null}
  }
  const request=(route,headers=gate)=>mf.dispatchFetch(origin+route,{headers,redirect:'manual'})
  const saved=()=>db.prepare('SELECT state,revision FROM preview_sea WHERE id=1').first()
  async function profile(i){
    const cookie=await fixtureLogin(db,issuer,subjects[i],'',origin)
    const ctx=await browser.newContext({viewport:i?{width:390,height:844}:{width:1120,height:768},
      hasTouch:Boolean(i),reducedMotion:'reduce',serviceWorkers:'block'})
    contexts.push(ctx)
    const split=cookie.indexOf('=')
    await ctx.addCookies([{name:cookie.slice(0,split),value:cookie.slice(split+1),url:origin,secure:true,httpOnly:true,sameSite:'Lax'}])
    await ctx.route('**/*',async route=>{
      const req=route.request(),url=new URL(req.url())
      if(url.origin!==origin){errors.push('Unexpected origin');return route.abort()}
      if(rendezvous&&url.pathname==='/state'){
        rendezvous.arrivals.add(i)
        if(rendezvous.arrivals.size===2)rendezvous.ready.resolve()
        await rendezvous.go.promise
      }
      const response=await mf.dispatchFetch(req.url(),{method:req.method(),headers:{...await req.allHeaders(),...gate},
        body:req.postDataBuffer()??undefined,redirect:'manual'})
      await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())})
    })
    const page=await ctx.newPage();pages[i]=page
    page.setDefaultTimeout(12000);page.on('pageerror',error=>errors.push(error.message))
    return {page,cookie}
  }
  async function enter(p){
    await p.goto(origin);await p.locator('.bridge-ready').waitFor()
    await p.locator('#deck-age').getByText(/^Tide /).waitFor()
  }
  try{
    const mod=await import(pathToFileURL(script(current)))
    assert.deepEqual(Object.keys(mod.default),['fetch'],'Revisit the offline scheduling gate if the package changes')
    browser=await chromium.launch({executablePath:chrome,headless:true})
    await boot(older,'historical-d1');await migrations(sql(older),db)
    const first=await profile(0)
    await enter(first.page);await found(first.page,'Rime Packet','merchant')
    await pitch(first.page)
    const filed=await state(first.page),oldSeat=filed.me.seat
    assert.equal(filed.tide,4);assert.equal(filed.me.order.course,'pans')
    const historicalRow=await saved()
    const archive=await snapshot(db,scope)
    await stop()

    await boot(current,'recovered-d1');await migrations(sql(current),db)
    await restore(db,archive,scope)
    assert.deepEqual(await saved(),historicalRow)
    assert.equal((await request('/state',{...gate,cookie:first.cookie})).status,401,'Restoring a charter must not restore old sessions')
    assert.equal((await request('/state')).status,401)
    const a=await profile(0)
    assert.equal((await request('/state',{cookie:a.cookie})).status,403,'The present package still requires the preview perimeter')
    assert.equal((await request('/clock/wake',{...gate,cookie:a.cookie})).status,404)
    await enter(a.page)
    assert.deepEqual((await state(a.page)).me,filed.me)
    const b=await profile(1)
    await enter(b.page)
    const unclaimed=await state(b.page)
    assert.equal(unclaimed.me,null);forbidCopy(unclaimed,filed.me.order)

    // Set only the timing fields on this recovered fixture once. T5 and T6 are
    // due now. All later cutoffs and every economic result come from the package.
    const interval=18000,due=Date.now()-interval-50
    const armed=await db.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?,'$.tideLength',?),revision=revision+1 WHERE id=1 AND json_extract(state,'$.tide')=4").bind(due,interval).run()
    assert.equal(armed.meta.changes,1)
    await b.page.locator('#deck-refresh').tap()
    await b.page.locator('#deck-age').getByText('Tide 6',{exact:true}).waitFor()
    await found(b.page,'Fennec Carters','merchant')
    const observer=await state(a.page)
    assert.equal(observer.interregions.own.cargo.course,'pans')
    const slip=await fennec(b.page)
    await slip.getByRole('button',{name:/^Ridge road/}).tap()
    await slip.getByRole('button',{name:/^Confirm .*if loaded/}).tap()
    await slip.getByRole('button',{name:'Withdraw order'}).waitFor()
    const late=await state(b.page)
    assert.equal(late.tide,6);assert.equal(late.me.order.source,'fennec')
    assert.notEqual(late.me.seat,oldSeat)
    assert.deepEqual(await state(a.page),observer,'The late captain sealed a private order')
    assert.equal(late.interregions.winter.hard,true)
    await stop()

    // No profiles, requests or Worker are alive during the missed cutoffs.
    const target=12
    console.log('Both profiles and the Worker closed at T6. Waiting for six missed cutoffs.')
    await sleep(Math.max(0,due+(target-5)*interval-Date.now()+40))
    await boot(current,'recovered-d1')
    const before=await saved()
    assert.equal(JSON.parse(before.state).tide,6)
    assert.equal(JSON.parse(before.state).kingdoms[late.me.seat].order.source,'fennec')
    const visitors=await Promise.all([profile(0),profile(1)])
    rendezvous={arrivals:new Set(),ready:Promise.withResolvers(),go:Promise.withResolvers()}
    const joining=Promise.all(visitors.map(v=>enter(v.page)))
    let timer
    try{
      await Promise.race([rendezvous.ready.promise,joining.then(()=>{throw Error('No simultaneous state reads')}),
        new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Missing returning profile')),12000)})])
      assert.deepEqual(await saved(),before)
    }finally{clearTimeout(timer);rendezvous.go.resolve();rendezvous=null;await joining}
    const [north,south]=await Promise.all(pages.map(state))
    for(const v of [north,south]){
      assert.equal(v.tide,target);assert.equal(v.me.order,null);assert.ok(v.homecoming?.delivery)
      assert.ok(v.nextMoves.length>0);assert.equal(v.interregions.winter.hard,false)
      assert.equal(v.interregions.own.cargo,null);assert.equal(v.interregions.traders,undefined)
      for(const kingdom of v.kingdoms.filter(Boolean)){
        for(const field of ['order','cargo','stores','receipt','credit'])assert.equal(kingdom[field],undefined)
      }
    }
    assert.deepEqual([north.me.seat,south.me.seat],[oldSeat,late.me.seat])
    assert.deepEqual(north.owners,south.owners)
    assert.deepEqual(north.interregions.winter,south.interregions.winter)
    const pitchReceipt=north.interregions.own.winterReceipt,saltReceipt=south.interregions.own.receipt
    assert.deepEqual([pitchReceipt.tide,pitchReceipt.amount,saltReceipt.tide,saltReceipt.amount],[9,2,10,4])
    assert.equal(pitchReceipt.at,'fennec');assert.equal(pitchReceipt.result,'delivered')
    assert.equal(saltReceipt.source,'fennec');assert.equal(saltReceipt.result,'sold')
    assert.equal(north.homecoming.delivery.site,'fennec');assert.equal(south.homecoming.delivery.site,'market')
    assert.equal(north.interregions.own.credit,pitchReceipt.amount);assert.equal(south.interregions.own.credit,saltReceipt.amount)
    forbidCopy(south,pitchReceipt);forbidCopy(north,saltReceipt)
    assert.equal(north.interregions.winter.panLift.landings,1);assert.equal(north.interregions.winter.panLift.lots,1)
    const settled=await saved()
    assert.deepEqual(await Promise.all(pages.map(state)),[north,south])
    assert.deepEqual(await saved(),settled,'A duplicate return wrote to the settled world')
    const journal=await db.prepare('SELECT tide FROM preview_tides ORDER BY tide').all()
    assert.deepEqual(journal.results.map(r=>r.tide),Array.from({length:target},(_,i)=>i+1))
    const receipt=pages[0].locator('#march-slip .pitch-landing')
    await receipt.getByText('+2 credits paid').waitFor()
    await mkdir(out,{recursive:true})
    await pages[0].screenshot({path:path.join(out,'return-to-fennec.png')})
    await stop()
    await boot(current,'recovered-d1')
    for(const [i,v] of [north,south].entries()){
      const account=await profile(i)
      const reply=await request('/state',{...gate,cookie:account.cookie})
      assert.equal(reply.status,200);assert.deepEqual(await reply.json(),v)
    }
    assert.deepEqual(await saved(),settled)
    await stop()
    await boot(current,'unrelated-d1')
    await db.prepare('CREATE TABLE rooms(id TEXT PRIMARY KEY)').run()
    await db.prepare("INSERT INTO rooms VALUES('synthetic-room')").run()
    const denied=await request('/state',{...gate,cookie:first.cookie})
    assert.equal(denied.status,503)
    assert.deepEqual((await db.prepare('SELECT id FROM rooms').all()).results,[{id:'synthetic-room'}])
    assert.equal((await db.prepare("SELECT COUNT(*) AS n FROM sqlite_schema WHERE name LIKE 'preview_%' OR name='sessions'").first()).n,0)
    assert.deepEqual(errors,[])
    console.log(JSON.stringify({historical,candidate,workerSHA256:createHash('sha256').update(await readFile(script(current))).digest('hex'),
      lateJoin:late.tide,closedFrom:6,returned:target,iceBreakup:late.interregions.winter.changes,pitchReceipt,saltReceipt,
      saltLots:north.interregions.winter.panLift.lots,journal:journal.results.map(r=>r.tide),capture:path.join(out,'return-to-fennec.png')},null,2))
  }finally{rendezvous?.go.resolve();try{await stop()}finally{await browser?.close()}}
}

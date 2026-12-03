// Chrome and workerd see the production URLs. All traffic terminates in-process.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {existsSync} from 'node:fs'
import {mkdtemp,mkdir,readdir,readFile,writeFile,rm} from 'node:fs/promises'
import https from 'node:https'
import {execFileSync} from 'node:child_process'
import {buildRevision} from './build-revision.mjs'
import path from 'node:path'
import {Miniflare} from 'miniflare'
import {chromium} from 'playwright-core'
import {issuerFixture} from './fixtures/issuer.mjs'
import {createReliefCoast,tick,PERIOD} from '../world/engine.mjs'
import {initialize} from '../world/preview/sea.mjs'

const base=path.resolve('.crownreach/unified-release'),script=path.join(base,'dist/server/index.js')
const origin='https://crownreach.test',google='https://accounts.google.com'
const issuer=issuerFixture(google),scratch=await mkdtemp(path.join(base,'../soundings-candidate-'))
const output=path.resolve('outputs/unified-package')
const executablePath=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p=>p&&existsSync(p))
const bindings={CROWNREACH_ORIGIN:origin,GOOGLE_CLIENT_ID:'crownreach-test',GOOGLE_CLIENT_SECRET:'dummy'}
const normal={DB:'legacy-tables',WORLD_DB:'shared-world'}
const errors=[]
let mf,browser,db,world,proxy
async function boot(mapping=normal,entry=script){
  await mf?.dispose()
  mf=new Miniflare({host:'127.0.0.1',port:0,cf:false,modules:true,compatibilityDate:'2026-06-01',scriptPath:entry,
    bindings,d1Databases:mapping,d1Persist:scratch,outboundService:req=>issuer.respond(req)})
  await mf.ready
}
async function migrate(database,folder){
  for(const f of (await readdir(folder)).filter(x=>x.endsWith('.sql')).sort()){
    const sql=await readFile(path.join(folder,f),'utf8')
    await database.batch(sql.split('--> statement-breakpoint').map(s=>database.prepare(s.trim())))
  }
}
async function profile(subject,phone=false,storageState){
  const ctx=await browser.newContext({storageState,viewport:phone?{width:390,height:844}:{width:1160,height:720},hasTouch:phone,reducedMotion:'reduce',serviceWorkers:'block'})
  await ctx.addCookies([{name:'fixture_subject',value:subject,url:google,secure:true}])
  const p=await ctx.newPage();p.setDefaultTimeout(10000)
  p.on('pageerror',e=>errors.push(e.message));return p
}
async function signIn(p){
  await p.goto(origin+'/')
  await p.getByRole('link',{name:'Sign in with Google',exact:true}).first().click()
  await p.locator('.bridge-ready').waitFor()
  assert.equal(p.url(),origin+'/')
}
async function found(p,name){
  await p.locator('#deck-found').click();await p.locator('#deck-charter-name').fill(name)
  await p.locator('#deck-merchant').check();await p.locator('#deck-founder button[type=submit]').click()
  await p.locator('#deck-place').getByText(name).waitFor()
}
const api=(p,url,body)=>p.evaluate(async({url,body})=>{
  const r=await fetch(url,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})
  return {status:r.status,body:await r.json()}
},{url,body})
const seatReference=p=>p.evaluate(()=>localStorage.getItem('cr.seat'))
const save=p=>p.evaluate(()=>new Promise((ok,fail)=>{
  const q=indexedDB.open('crownreach-solo-soundings');q.onerror=()=>fail(q.error)
  q.onsuccess=()=>{const db=q.result,tx=db.transaction('voyages'),r=tx.objectStore('voyages').get('coast')
    tx.oncomplete=()=>{db.close();ok(r.result)}}
}))
async function dbRows(d,table){return (await d.prepare('SELECT * FROM '+table+' ORDER BY 1').all()).results}
try{
  const prior=await buildRevision(path.resolve('.'),scratch,'e406852','prior','public')
  const rollback=path.join(prior,'dist/server/index.js')
  await mkdir(output,{recursive:true});await boot(normal,rollback)
  db=await mf.getD1Database('DB');world=await mf.getD1Database('WORLD_DB')
  await migrate(db,path.join(prior,'dist/.openai/drizzle'));await migrate(world,path.join(base,'world-migrations'))
  const start=createReliefCoast(Date.now());while(start.tide<15)tick(start)

  // Chromium follows native HTTPS redirects and enforces real Secure/HttpOnly cookies.
  // Both exact hostnames resolve only inside this browser process to the loopback fixture.
  const key=path.join(scratch,'tls.key'),cert=path.join(scratch,'tls.crt')
  const config=path.join(scratch,'tls.cnf');await writeFile(config,'[req]\ndistinguished_name=dn\n[dn]\n')
  execFileSync('openssl',['req','-config',config,'-x509','-newkey','rsa:2048','-nodes','-subj','/CN=crownreach.test','-keyout',key,'-out',cert,'-days','1'],{stdio:'ignore'})
  proxy=https.createServer({key:await readFile(key),cert:await readFile(cert)},async(req,out)=>{
    try{
      const url=new URL(req.url,'https://'+req.headers.host)
      if(url.origin===google){
        assert.equal(url.pathname,'/authorize')
        const subject=/fixture_subject=(North|South)/.exec(req.headers.cookie??'')?.[1];assert.ok(subject)
        out.writeHead(303,{Location:issuer.issue(url.searchParams,subject,'Captain '+subject).href});out.end();return
      }
      assert.equal(url.origin,origin)
      const chunks=[];for await(const chunk of req)chunks.push(chunk)
      const res=await mf.dispatchFetch(url.href,{method:req.method,headers:req.headers,body:chunks.length?Buffer.concat(chunks):undefined,redirect:'manual'})
      const headers=Object.fromEntries(res.headers);delete headers['transfer-encoding'];delete headers['content-encoding'];delete headers['content-length']
      if(res.headers.has('set-cookie'))headers['set-cookie']=res.headers.getSetCookie()
      out.writeHead(res.status,headers);out.end(Buffer.from(await res.arrayBuffer()))
    }catch(err){out.writeHead(500);out.end();console.error(err.message)}
  })
  await new Promise(resolve=>proxy.listen(0,'127.0.0.1',resolve))
  const port=proxy.address().port
  browser=await chromium.launch({headless:true,executablePath,args:['--no-proxy-server','--ignore-certificate-errors','--host-resolver-rules=MAP crownreach.test 127.0.0.1:'+port+', MAP accounts.google.com 127.0.0.1:'+port+', MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
  if(process.argv.includes('--register')){
    const {rehearseRegister}=await import('../world/catalog/unified-browser.mjs')
    start.itemEdition=await rehearseRegister(browser,path.join(scratch,'register-rehearsal'))
  }
  start.due=Date.now()+PERIOD;await initialize(world,start)
  const a=await profile('North'),b=await profile('South',true)
  await a.goto(origin+'/soundings/');await a.locator('.bridge-ready').waitFor();await found(a,'Earlier solo');const solo=await save(a)
  await a.goto(origin+'/auth/google');await a.getByRole('link',{name:'Four-region solo practice'}).waitFor()
  const created=await api(a,'/api/create',{name:'Legacy North',chart:'lantern'});assert.equal(created.status,201)
  const code=created.body.state.code
  await a.evaluate(code=>localStorage.setItem('cr.seat',JSON.stringify({code})),code)
  const oldSeat=await seatReference(a)
  assert.equal(JSON.parse(oldSeat).code,code)
  const roomsBefore=await dbRows(db,'rooms')
  await boot();db=await mf.getD1Database('DB');world=await mf.getD1Database('WORLD_DB')
  // Existing sign-in, first ever world read. Recover on the same page using only GET.
  await a.route('**/state*',route=>route.fulfill({status:503,body:'Temporarily unavailable'}))
  await a.goto(origin+'/')
  await a.getByRole('button',{name:'Reconnect'}).waitFor()
  assert.equal(await a.locator('#deck-found').isVisible(),false)
  await a.unroute('**/state*')
  await a.getByRole('button',{name:'Reconnect'}).press('Enter')
  await a.locator('.bridge-ready').waitFor()
  assert.equal(a.url(),origin+'/')
  await b.goto(origin+'/');await b.getByRole('heading',{name:'The Shared Soundings'}).waitFor()
  assert.equal((await api(b,'/state')).status,401)
  await signIn(b)
  await Promise.all([found(a,'Northern pilot'),found(b,'Southern pilot')])
  if(start.itemEdition){
    const state=(await api(b,'/state')).body
    assert.deepEqual(state.interregions.itemEdition,start.itemEdition)
    assert.equal((await api(b,'/catalog/items')).status,404)
    const desk=b.locator('#march-slip')
    if(!await b.locator('#deck-march').isVisible())await b.locator('#region-index').click()
    await b.locator('#deck-march').click()
    await desk.getByRole('button',{name:/Ridge road/}).tap()
    await desk.getByRole('button',{name:/Confirm.*1 store if loaded/}).waitFor()
    const quote=desk.getByRole('group',{name:'Quayside salt market quote'})
    await quote.locator('[data-mark=salt]').waitFor();assert.match(await quote.innerText(),/Quayside salt/)
    await b.screenshot({path:path.resolve('outputs/unified-register/packaged-market.png')})
    assert.equal((await api(b,'/state')).body.me.order,null)
  }
  if(process.argv.includes('--first-watch')){
    const scout=b.getByRole('button',{name:/Scout a landing/})
    await scout.tap()
    const place=await b.locator('#deck-name').innerText()
    assert.equal((await api(b,'/state')).body.me.order,null)
    await b.locator('#deck-action').filter({hasText:/^(Land|Challenge)/}).tap()
    await b.getByRole('button',{name:'Withdraw order',exact:true}).first().waitFor()
    const order=(await api(b,'/state')).body.me.order
    assert.ok(Number.isInteger(order.to))
    await b.reload();await b.locator('.bridge-ready').waitFor()
    await a.reload();await a.locator('.bridge-ready').waitFor()
    assert.equal(await a.locator('#deck-filed').isVisible(),false)
    const review=b.getByRole('button',{name:'Review '+place+' · filed for tide 16'})
    await review.waitFor()
    const box=await review.boundingBox();assert.ok(box.height>=44&&box.x>=0&&box.x+box.width<=390)
    await review.tap();assert.equal(await b.locator('#deck-name').innerText(),place)
    assert.deepEqual((await api(b,'/state')).body.me.order,order)
    await b.locator('#deck-action').filter({hasText:'Withdraw order'}).tap()
    await b.locator('#deck-action').filter({hasText:/^(Land|Challenge)/}).waitFor()
    assert.equal((await api(b,'/state')).body.me.order,null)
    console.log('touch landing',place,'sealed, inspected and withdrawn explicitly')
  }
  const rev=()=>world.prepare('SELECT revision FROM preview_sea WHERE id=1').first('revision')
  const before=await rev()
  for(const p of [a,b]){
    await p.locator('#deck-flood').click();await p.getByRole('button',{name:'Show 2D strategic chart'}).click()
    assert.equal(await p.getByLabel('Select a place on the strategic map').inputValue(),'alder-ferry')
    await p.getByRole('button',{name:'Show 3D world'}).click()
    assert.equal(await p.locator('#deck-name').innerText(),'Alder ferry')
  }
  assert.equal(await rev(),before)
  // Rendezvous at the issued HTTP requests, rather than relying on the click timestamps.
  const waiters=[],barrier=async route=>{
    waiters.push(route)
    if(waiters.length===2)await Promise.all(waiters.map(r=>r.fallback()))
  }
  for(const p of [a,b])await p.route('**/orders',barrier)
  await Promise.all([a,b].map(p=>p.locator('#deck-action').getByText(/Send timber/).click()))
  for(const p of [a,b])await p.locator('#deck-action').getByText('Withdraw timber').waitFor()
  assert.equal(waiters.length,2);assert.equal(await rev(),before+2)
  const mine=(await api(a,'/state')).body,other=(await api(b,'/state')).body
  assert.equal(mine.me.order.type,'timber');assert.equal(other.me.order.type,'timber')
  if(process.argv.includes('--first-watch')){
    const revision=await rev()
    for(const p of [a,b]){
      await p.reload();await p.locator('.bridge-ready').waitFor()
      const review=p.getByRole('button',{name:'Review Timber for Alder ferry · filed for tide 16'})
      await review.waitFor()
      if(p===b){
        await p.screenshot({path:path.join(output,'filed-watch-after.png')})
        await review.tap()
      }else await review.press('Enter')
      await p.locator('#deck-action').getByText('Withdraw timber').waitFor()
      assert.equal(await p.locator('#deck-name').innerText(),'Alder ferry')
      if(p===a)assert.equal(await p.evaluate(()=>document.activeElement.id),'deck-name')
      else assert.ok(await p.locator('#deck-context').evaluate(el=>el.contains(document.activeElement)))
      assert.deepEqual((await api(p,'/state')).body.me.order,mine.me.order)
    }
    assert.equal(await rev(),revision)
  }
  for(const v of [mine,other])assert.ok(v.kingdoms.filter(Boolean).every(k=>!Object.hasOwn(k,'order')))
  await b.getByRole('button',{name:'Show 2D strategic chart'}).tap()
  await b.screenshot({path:path.join(output,'phone-world-chart.png')})
  await a.getByRole('button',{name:'Open logbook'}).click()
  await a.getByRole('button',{name:'Sign out',exact:true}).click()
  await a.getByRole('link',{name:'Sign in with Google'}).waitFor();assert.equal(a.url(),origin+'/')
  assert.equal((await api(a,'/state')).status,401);assert.equal((await api(b,'/state')).body.me.name,'Southern pilot')
  await signIn(a);assert.equal((await api(a,'/state')).body.me.name,'Northern pilot')
  await a.screenshot({path:path.join(output,'returning-world.png')})
  await a.goto(origin+'/tables/');await a.getByRole('link',{name:'Four-region solo practice'}).waitFor()
  assert.equal((await api(a,'/api/state?code='+code)).body.state?.code??(await api(a,'/api/state?code='+code)).body.code,code)
  await a.goto(origin+'/soundings/');await a.locator('.bridge-ready').waitFor()
  assert.equal(await seatReference(a),oldSeat)
  assert.deepEqual(await save(a),solo);assert.deepEqual(await dbRows(db,'rooms'),roomsBefore)
  const cookie=(await a.context().cookies(origin)).find(c=>c.name==='__Host-cr_session')
  const profiles=await Promise.all([a,b].map(p=>p.context().storageState({indexedDB:true})))
  await Promise.all([a,b].map(p=>p.context().close()))
  // Make the fixture's existing deadline two tides overdue with both clients closed.
  const snap=JSON.parse(await world.prepare('SELECT state FROM preview_sea WHERE id=1').first('state'))
  snap.due=Date.now()-PERIOD-2000
  await world.prepare('UPDATE preview_sea SET state=? WHERE id=1').bind(JSON.stringify(snap)).run()
  const visit=()=>mf.dispatchFetch(origin+'/state',{headers:{Cookie:cookie.name+'='+cookie.value}})
  await boot()
  const returned=await Promise.all([visit(),visit()]);for(const res of returned){assert.equal(res.status,200);assert.equal((await res.json()).freshet.opens,17)}
  db=await mf.getD1Database('DB');world=await mf.getD1Database('WORLD_DB')
  const records=await dbRows(world,'preview_tides'),events=records.flatMap(r=>JSON.parse(r.record).events)
  assert.equal(events.filter(e=>e.kind==='ferry-timber').length,2);assert.equal(events.filter(e=>e.kind==='ferry-open'&&e.tide===17).length,1)
  await visit();assert.deepEqual(await dbRows(world,'preview_tides'),records)
  // These captains now return to the same world at the last firm-ice booking tide.
  async function resume(){
    const players=await Promise.all(profiles.map((state,i)=>profile(i?'South':'North',Boolean(i),state)))
    await Promise.all(players.map(async p=>{await p.goto(origin+'/');await p.locator('.bridge-ready').waitFor()}))
    return players
  }
  const [north,south]=await resume(),desk=north.locator('#winter-slip')
  const board=north.locator('#coast-canvas')
  await board.press('ArrowRight')
  assert.ok(await north.locator('#deck-name').isVisible())
  await board.press('Shift+ArrowRight')
  await north.getByRole('button',{name:'Show 2D strategic chart'}).press('Enter')
  await north.locator('[data-inspect=frost]').press('Enter')
  await north.locator('#deck-name').getByText('Cairnwick Station').waitFor()
  const courses=desk.locator('.winter-courses'),winter=(await api(north,'/state')).body.interregions.winter
  assert.ok(winter.courses.runners.held>0)
  assert.ok(winter.courses.cutter.tide<winter.courses.runners.tide)
  await courses.getByRole('button',{name:/Lee cutter/}).press('Enter')
  await desk.locator('.winter-file').press('Enter')
  const rival=(await api(south,'/state')).body
  await desk.locator('.booking-confirm').press('Enter')
  await desk.getByRole('button',{name:'Withdraw pitch run'}).waitFor()
  const filed=(await api(north,'/state')).body.me.order
  assert.equal(filed.course,'cutter');assert.deepEqual((await api(south,'/state')).body,rival)
  await Promise.all([north,south].map(p=>p.context().close()))
  await boot();world=await mf.getD1Database('WORLD_DB')
  const [back,visitor]=await resume()
  assert.deepEqual((await api(back,'/state')).body.me.order,filed)
  assert.deepEqual((await api(visitor,'/state')).body.me.order,rival.me.order)
  await back.locator('#winter-slip').getByRole('button',{name:'Withdraw pitch run'}).waitFor()
  assert.equal(await back.locator('#deck-name').innerText(),'Cairnwick Station')
  await back.locator('#winter-slip .winter-status').getByText('Lee cutter · filed for T18').waitFor()
  await back.getByRole('button',{name:'Show 2D strategic chart'}).press('Enter')
  assert.equal(await back.getByLabel('Select a place on the strategic map').inputValue(),'frost')
  await back.getByRole('button',{name:'Show 3D world'}).press('Enter')
  async function makeDue(tide){
    const due=JSON.parse(await world.prepare('SELECT state FROM preview_sea WHERE id=1').first('state'))
    assert.ok(tide>due.tide)
    due.due=Date.now()-(tide-due.tide-1)*PERIOD-2000
    await world.prepare('UPDATE preview_sea SET state=? WHERE id=1').bind(JSON.stringify(due)).run()
  }
  if(process.argv.includes('--capture'))await back.screenshot({path:path.join(output,'resumed-pitch-booking.png')})
  await makeDue(18);await back.locator('#deck-refresh').press('Enter')
  await back.locator('#deck-age').getByText('Tide 18',{exact:true}).waitFor()
  await makeDue(19);await back.locator('#deck-refresh').press('Enter')
  await back.locator('#deck-age').getByText('Tide 19',{exact:true}).waitFor()
  await back.reload();await back.locator('.bridge-ready').waitFor()
  const cargo=(await api(back,'/state')).body.interregions.own.cargo
  assert.deepEqual([cargo.course,cargo.at],['cutter','steps'])
  await back.locator('#deck-name').getByText('Warden Steps').waitFor()
  await makeDue(winter.courses.cutter.tide)
  const [paid,neighbor]=await Promise.all([back,visitor].map(p=>api(p,'/state')))
  const receipt=paid.body.interregions.own.winterReceipt
  assert.deepEqual([receipt.result,receipt.course,receipt.tide],['delivered','cutter',winter.courses.cutter.tide])
  assert.equal(neighbor.body.interregions.own?.winterReceipt,undefined)
  assert.deepEqual((await api(back,'/state')).body.interregions.own,paid.body.interregions.own)
  await back.locator('#deck-refresh').press('Enter')
  await back.locator('#deck-age').getByText('Tide '+receipt.tide,{exact:true}).waitFor()
  const worldRows=()=>Promise.all(['preview_sea','preview_charters','preview_tides'].map(t=>dbRows(world,t)))
  const worldBefore=await worldRows()
  // Roll back only the Worker. The legacy app has no binding to the world store.
  await boot({DB:normal.DB},rollback)
  await back.goto(origin+'/')
  await back.getByRole('link',{name:'Four-region solo practice'}).waitFor()
  const recovered=await api(back,'/api/state?code='+code)
  assert.equal(recovered.status,200);assert.equal(recovered.body.state?.code??recovered.body.code,code)
  await back.goto(origin+'/soundings/');await back.locator('.bridge-ready').waitFor()
  assert.equal(await seatReference(back),oldSeat)
  assert.deepEqual(await save(back),solo)
  await browser.close();browser=null
  for(const mapping of [{DB:normal.DB},{DB:normal.DB,WORLD_DB:normal.DB},{DB:normal.WORLD_DB,WORLD_DB:normal.DB}]){
    await boot(mapping);assert.equal((await visit()).status,503)
    const home=await mf.dispatchFetch(origin+'/',{headers:{Cookie:cookie.name+'='+cookie.value}})
    assert.equal(home.status,503);assert.match(await home.text(),/<a href="\/">Retry shared world<\/a>/)
  }
  await boot();db=await mf.getD1Database('DB');world=await mf.getD1Database('WORLD_DB')
  assert.deepEqual(await dbRows(db,'rooms'),roomsBefore);assert.deepEqual(await worldRows(),worldBefore)
  for(const path of ['/_local/accounts','/clock/wake','/world-assets/device-session.js'])assert.equal((await mf.dispatchFetch(origin+path)).status,404)
  assert.deepEqual(errors,[]);assert.ok(issuer.stats.pkce>=3&&issuer.stats.jwks>=3)
  console.log(JSON.stringify({worker:createHash('sha256').update(await readFile(script)).digest('hex'),legacyCodeRecovered:true,seatReferencePreserved:true,soloSavePreserved:true,concurrentOrders:2,ferryOpenings:1,unchangedRevisionAcrossViews:before,rejectedBindings:3,rollbackSource:'e406852',winterOrder:filed.course,iceHold:winter.courses.runners.held,paid:receipt,syntheticCallbacks:issuer.stats.pkce,browserErrors:errors.length}))
}finally{await browser?.close();if(proxy){proxy.closeAllConnections();await new Promise(r=>proxy.close(r))}await mf?.dispose();await rm(scratch,{recursive:true,force:true,maxRetries:4,retryDelay:150})}

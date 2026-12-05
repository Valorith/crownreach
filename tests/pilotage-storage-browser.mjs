import assert from 'node:assert/strict'
import {mkdir,mkdtemp,rm,writeFile} from 'node:fs/promises'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import path from 'node:path'
import {Miniflare} from 'miniflare'
import {chromium} from 'playwright-core'
import {issuerFixture} from './fixtures/issuer.mjs'
import {captain,origin,migration} from './fixtures/site-world.mjs'
import {prototypeBundle} from './pilotage-prototype-build.mjs'
import {installPrototypeSchema,operatorStore} from './immutable-media/staging.mjs'
import {mediaKey} from './immutable-media/delivery.mjs'

const commons=process.argv.includes('--commons')
const quarters=process.argv.includes('--quarters')
const hearths=quarters||process.argv.includes('--hearths')
const root=fileURLToPath(new URL('../',import.meta.url)),out=path.join(root,'outputs',commons?'fieldworks-15':quarters?'fieldworks-14':hearths?'fieldworks-13':'fieldworks-05')
await mkdir(out,{recursive:true})
const provider=issuerFixture('https://accounts.google.com')
const {script,entries,edition,readBytes}=await prototypeBundle()
if(commons||hearths)assert.equal(entries.length,668)
const scratch=await mkdtemp(path.join(out,'cold-'))
let mf,browser
const dispatch=req=>mf.dispatchFetch(req.url,{method:req.method,headers:req.headers,body:req.body??undefined,duplex:'half',redirect:'manual'})
async function boot(){
  mf=new Miniflare({host:'127.0.0.1',port:0,cf:false,modules:true,compatibilityDate:'2026-06-01',script,
    d1Databases:{DB:'disposable-pilotage'},r2Buckets:{BUCKET:'disposable-media'},
    d1Persist:path.join(scratch,'d1'),r2Persist:path.join(scratch,'r2'),bindings:{CROWNREACH_ORIGIN:origin,
      CROWNREACH_HARBOUR_REGISTER:'enabled',CROWNREACH_DEVELOPER_SUBJECTS:'pilotage-operator',
      GOOGLE_CLIENT_ID:'crownreach-test',GOOGLE_CLIENT_SECRET:'dummy'},outboundService:req=>provider.respond(req)})
  await mf.ready
  return mf.getD1Database('DB')
}
const model=commons?'towpath-call-bell':quarters?'cooper-yard-lodging':hearths?'ward-street-gallery':'sector-light'
const hero='/catalog/originals/'+model+'.glb'
const thumb='/catalog/miniatures/'+model+'.svg'
const clients=()=>captain({dispatch,provider})
try{
  const db=await boot()
  for(const file of ['0003_shared_world.sql','0004_harbour_register.sql']){
    await db.batch(migration(file).split('--> statement-breakpoint').map(s=>db.prepare(s.trim())))
  }
  await installPrototypeSchema(db)
  const admin=clients(),player=clients(),anonymous=clients()
  const login=await admin.login('pilotage-operator');await player.login('pilotage-captain')
  const cookie=login.headers.getSetCookie().find(v=>v.startsWith('__Host-crw_session=')).split(';')[0]
  assert.equal((await admin.request(hero)).status,503)
  assert.equal((await anonymous.request(hero)).status,401)
  assert.equal((await player.request(hero)).status,403)
  const store=await operatorStore(mf,cookie)
  assert.equal(await store.stage(entries,readBytes),edition)
  assert.equal((await admin.request(hero)).status,503)
  await store.activate(edition,0)
  for(const url of [hero,thumb,...(quarters?['/catalog/originals/ward-street-gallery.glb']:[]),...(hearths?['/catalog/originals/quay-bid-fan.glb']:[]),'/catalog/originals/shoal-scow.glb','/catalog/originals/quay-barrow.glb']){
    assert.deepEqual(Buffer.from(await (await admin.request(url)).arrayBuffer()),readBytes({path:url}))
    assert.equal((await player.request(url)).status,403)
  }
  await mf.dispose();mf=undefined
  await boot()
  assert.equal((await admin.request(hero)).status,200)
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args:['--disable-background-networking','--disable-sync','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
  async function screen(user){
    const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'})
    const reads=[],errors=[]
    await ctx.route('**/*',async route=>{
      const url=new URL(route.request().url());assert.equal(url.origin,origin);assert.equal(route.request().method(),'GET')
      reads.push(url.pathname)
      const r=await user.request(url.pathname+url.search)
      await route.fulfill({status:r.status,headers:Object.fromEntries(r.headers),body:Buffer.from(await r.arrayBuffer())})
    })
    const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message))
    return {page,reads,errors}
  }
  const operator=await screen(admin),ordinary=await screen(player)
  await operator.page.goto(origin+'/catalog')
  await operator.page.locator('#asset-grid figure').first().waitFor()
  assert.equal(await operator.page.locator('#asset-grid figure').count(),24)
  await operator.page.locator('#asset-grid').evaluate(el=>el.scrollIntoView({block:'start'}))
  await operator.page.waitForFunction(()=>[...document.querySelectorAll('#asset-grid img')].some(img=>img.naturalWidth>0))
  const firstThumbs=operator.reads.filter(p=>p.startsWith('/catalog/miniatures/')).length
  assert.ok(firstThumbs>0&&firstThumbs<24)
  await operator.page.getByRole('button',{name:'Show 24 more assets'}).tap()
  assert.equal(await operator.page.locator('#asset-grid figure').count(),48)
  await operator.page.locator('#asset-search').fill(model)
  assert.equal(await operator.page.locator('#asset-grid figure').count(),1)
  await operator.page.locator('#asset-grid img').scrollIntoViewIfNeeded()
  await operator.page.waitForFunction(()=>document.querySelector('#asset-grid img')?.naturalWidth>0)
  await operator.page.locator('#asset-grid a[href^="/?original="]').tap()
  await operator.page.locator('#catalog-proof[data-preview]').waitFor()
  assert.equal(JSON.parse(await operator.page.locator('#catalog-proof').getAttribute('data-preview')).meshes,1)
  await ordinary.page.goto(origin+'/');await ordinary.page.locator('body.bridge-ready').waitFor()
  await ordinary.page.waitForFunction(()=>Number(document.querySelector('#coast-canvas')?.dataset.draws)>0)
  assert.ok(ordinary.reads.includes('/world-assets/landing-pieces.js'))
  assert.ok(ordinary.reads.includes('/world-assets/pilotage-light.js'))
  assert.deepEqual(ordinary.reads.filter(p=>p.startsWith('/catalog')||/\.(glb|png)$/.test(p)),[])
  const bucket=await mf.getR2Bucket('BUCKET')
  const record=entries.find(r=>r.path===thumb)
  await bucket.put(mediaKey(record),new Uint8Array(record.bytes))
  const missing=await admin.request(thumb)
  assert.equal(missing.headers.get('X-Crownreach-Preview'),'unavailable')
  await bucket.delete(mediaKey(entries.find(r=>r.path===hero)))
  assert.equal((await admin.request(hero)).status,503)
  await operator.page.reload()
  await operator.page.locator('body.bridge-ready').waitFor()
  await operator.page.waitForFunction(()=>Number(document.querySelector('#coast-canvas')?.dataset.draws)>0)
  assert.equal(await operator.page.locator('#catalog-proof[data-preview]').count(),0)
  assert.deepEqual([...operator.errors,...ordinary.errors],[])
  await browser.close();browser=undefined
  await mf.dispose();mf=undefined
  const workerPath=path.join(scratch,'worker.mjs')
  await writeFile(workerPath,script)
  const sizing=spawnSync('python',['tests/fieldworks-package-size.py','--base',commons?'8253c66':quarters?'987e622':hearths?'f090712':'d267e4e','--prototype',workerPath],{cwd:root,encoding:'utf8'})
  assert.equal(sizing.status,0,sizing.stderr)
  const measured=JSON.parse(sizing.stdout.slice(sizing.stdout.indexOf('{')))
  const facts={edition,verifiedObjects:entries.length,mediaBytes:entries.reduce((n,r)=>n+r.bytes,0),
    firstPageThumbnails:firstThumbs,ordinaryRequests:ordinary.reads.length,ordinaryCatalogOrMeshRequests:0,...measured}
  await writeFile(path.join(out,'local-prototype-results.json'),JSON.stringify(facts,null,2)+'\n')
  console.log(JSON.stringify(facts,null,2))
}finally{
  await browser?.close();await mf?.dispose()
  await rm(scratch,{recursive:true,force:true})
}

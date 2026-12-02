// Release-only rehearsal. Both commits and all runtime traffic stay on this computer.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {existsSync} from 'node:fs'
import {cp,mkdir,mkdtemp,readFile,readdir,rm} from 'node:fs/promises'
import path from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {Miniflare} from 'miniflare'
import {chromium} from 'playwright-core'
import {catalogRoutes,soloWorks,privateWorks} from './city-release.mjs'
import {packagedReturn} from './packaged-return.mjs'
import {issuerFixture} from './fixtures/issuer.mjs'
import {fixtureLogin} from './fixtures/google-session.mjs'

const root=fileURLToPath(new URL('../',import.meta.url)),git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim()
const resolveCommit=ref=>git('rev-parse','--verify','--end-of-options',ref+'^{commit}')
const candidate=resolveCommit(process.argv[2]??'HEAD'),prior=resolveCommit('ae5efea')
const out=path.join(root,'outputs','release-rehearsal')
await mkdir(path.join(root,'.crownreach'),{recursive:true})
const tmp=await mkdtemp(path.join(root,'.crownreach','local-release-'))
const chrome=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p=>p&&existsSync(p))
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const tables=['rooms','sessions','account_links','login_requests','link_requests']
const denies=['/_local/accounts','/state','/orders','/clock/wake','/soundings/_local/accounts','/soundings/tern-shore-browser.mjs','/local-terrain-reference.js',...catalogRoutes,...catalogRoutes.map(p=>'/soundings'+p)]
let mf,context,privateMf
async function build(rev,name,packaging){
  const dir=path.join(tmp,name),tar=dir+'.tar';await mkdir(dir)
  git('archive','--format=tar','-o',tar,rev,'package.json','package-lock.json','.openai/hosting.json','drizzle','public','worker','world','scripts','engine.mjs','trade.mjs','room.mjs')
  execFileSync('tar',['-xf',tar,'-C',dir]);await rm(tar)
  assert.equal(sha(await readFile(path.join(dir,'package-lock.json'))),sha(await readFile(path.join(root,'package-lock.json'))),'Use the matching local lockfile installation')
  // Keep esbuild's emitted dependency paths identical to the normal release build.
  const vendorFiles=['three/LICENSE','three/build/three.module.min.js','three/build/three.core.min.js']
  for(const dep of ['openid-client','oauth4webapi'])vendorFiles.push(dep+'/package.json',dep+'/build/index.js')
  for(const f of vendorFiles){
    const target=path.join(dir,'node_modules',f)
    await mkdir(path.dirname(target),{recursive:true});await cp(path.join(root,'node_modules',f),target)
  }
  if(packaging!=='private')execFileSync(process.execPath,['scripts/build-sites.mjs'],{cwd:dir,stdio:'pipe'})
  if(packaging!=='public')execFileSync(process.execPath,['world/preview/build.mjs'],{cwd:dir,stdio:'pipe'})
  return dir
}
async function migrations(dir,db){
  for(const file of (await readdir(dir)).filter(f=>f.endsWith('.sql')).sort()){
    const sql=await readFile(path.join(dir,file),'utf8')
    await db.batch(sql.split('--> statement-breakpoint').map(q=>db.prepare(q.trim())))
  }
}
async function packageFiles(base){
  const entries=await readdir(base,{recursive:true,withFileTypes:true})
  return Object.fromEntries(await Promise.all(entries.filter(e=>e.isFile()).map(async e=>{
    const f=path.join(e.parentPath,e.name)
    return [path.relative(base,f).split(path.sep).join('/'),sha(await readFile(f))]
  })))
}
const dist=dir=>path.join(dir,'dist'),script=dir=>path.join(dist(dir),'server','index.js')
const publicOptions=dir=>({host:'127.0.0.1',port:0,cf:false,modules:true,scriptPath:script(dir),compatibilityDate:'2026-06-01',
  d1Databases:['DB'],d1Persist:path.join(tmp,'public-db'),outboundService:()=>{throw Error('Unexpected outbound request')}})
const get=async(dir,url)=>mf.dispatchFetch(new URL(dir,url).href)
async function open(url,profile,width,time){
  context=await chromium.launchPersistentContext(path.join(tmp,profile),{executablePath:chrome,headless:true,
    viewport:{width,height:width===390?844:760},hasTouch:width===390,reducedMotion:'reduce',serviceWorkers:'block'})
  const errors=[],requests=[],remote=[]
  await context.route('**/*',async route=>{
    const u=new URL(route.request().url())
    if(u.origin!==url){remote.push(u.origin);return route.abort()}
    requests.push([route.request().method(),u.pathname]);return route.continue()
  })
  const page=context.pages()[0];page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(e.message))
  await page.clock.setFixedTime(time)
  await page.goto(url);await page.getByRole('link',{name:'Four-region solo practice'}).click()
  await page.locator('.bridge-ready').waitFor();await page.locator('#deck-age').getByText(/^Tide /).waitFor()
  assert.equal(await page.locator('.practice-note').innerText(),'Solo · saved in this browser')
  const auth=await (await context.request.get(url+'/auth/me')).json();assert.equal(auth.eligible,false)
  return {page,async close(){
    assert.deepEqual(errors,[]);assert.deepEqual(remote,[])
    assert.ok(requests.some(([,p])=>p==='/soundings/coast-mesh.js'))
    assert.deepEqual(requests.filter(([m,p])=>m!=='GET'||['/state','/orders','/api/create','/_local/accounts'].includes(p)),[])
    assert.deepEqual(await context.cookies(),[])
    await context.close();context=null
  }}
}
async function save(p){
  return p.evaluate(()=>new Promise((resolve,reject)=>{
    const request=indexedDB.open('crownreach-solo-soundings')
    request.onerror=()=>reject(request.error);request.onsuccess=()=>{
      const db=request.result,tx=db.transaction('voyages'),r=tx.objectStore('voyages').get('coast')
      tx.oncomplete=()=>{db.close();resolve(r.result)};tx.onabort=()=>reject(tx.error)
    }
  }))
}
async function found(p,name,kind){
  await p.locator('#deck-found').click();await p.locator('#deck-charter-name').fill(name)
  await p.locator('#deck-'+kind).check();await p.locator('#deck-founder button[type=submit]').click()
  await p.locator('#footing-choices button').first().waitFor()
}
async function advance(p,t,n){
  await p.clock.setFixedTime(t+60000*n);await p.locator('#deck-refresh').click()
  await p.locator('#deck-age').getByText('Tide '+(4+n),{exact:true}).waitFor()
}
async function privateCheck(dir){
  const base=path.join(dir,'world','preview'),bundle=script(base),origin='https://release-preview.invalid'
  const artifact=await packageFiles(dist(base)),sql=await packageFiles(path.join(base,'drizzle'))
  assert.deepEqual(Object.keys(artifact).sort(),['server/index.js',...Object.keys(sql).map(k=>'.openai/drizzle/'+k)].sort())
  for(const [k,h] of Object.entries(sql))assert.equal(artifact['.openai/drizzle/'+k],h)
  const mod=await import(pathToFileURL(bundle));assert.deepEqual(Object.keys(mod.default),['fetch'])
  const source=await readFile(bundle,'utf8')
  for(const s of ['FIXTURE_TIME','/_local/accounts','sailmakers-hall','juniper-cure','rope-shed','/catalog/items','appgprj_6b0ed47bcd8c8191993ac08da2e25c04'])assert.ok(!source.includes(s),s)
  privateMf=new Miniflare({host:'127.0.0.1',port:0,cf:false,modules:true,scriptPath:bundle,compatibilityDate:'2026-05-15',d1Databases:['WORLD_DB'],
    bindings:{PREVIEW_OWNER_ID:'synthetic-owner',PREVIEW_ORIGIN:origin,LOCAL_REGIONAL_ATLAS:'play'},outboundService:()=>{throw Error('Unexpected outbound request')}})
  const db=await privateMf.getD1Database('WORLD_DB');await migrations(path.join(dist(base),'.openai','drizzle'),db)
  const gate={'oai-authenticated-user-id':'synthetic-owner'}
  const req=(endpoint,headers={},opts={})=>privateMf.dispatchFetch(origin+endpoint,{headers,...opts})
  assert.equal((await req('/')).status,403)
  assert.equal((await req('/state',{'oai-authenticated-user-id':'other-owner'})).status,403)
  assert.equal((await privateMf.dispatchFetch('https://wrong-origin.invalid/state',{headers:gate})).status,403)
  assert.equal((await req('/state',gate)).status,401)
  assert.equal((await req('/auth/google',gate)).status,503)
  const cookie=await fixtureLogin(db,issuerFixture(),'release-smoke','',origin),signed={...gate,cookie}
  assert.equal((await req('/',signed)).status,200)
  assert.equal((await req('/found',{...signed,Origin:'https://wrong-origin.invalid'},{method:'POST',body:'{}'})).status,403)
  const empty=await (await req('/state',signed)).json();assert.equal(empty.me,null);assert.ok(empty.interregions.winter && empty.interregions.jungle)
  for(const p of [...catalogRoutes,'/_local/accounts','/clock/wake','/restore'])assert.equal((await req(p,signed)).status,404,p)
  const jsonHeaders={...signed,Origin:origin,'Content-Type':'application/json'}
  assert.equal((await req('/catalog/items',jsonHeaders,{method:'POST',body:'{}'})).status,404)
  assert.equal((await db.prepare("SELECT count(*) AS n FROM sqlite_master WHERE name IN ('catalog_items','catalog_meta')").first()).n,0)
  const other=await fixtureLogin(db,issuerFixture(),'reedbank-neighbour','',origin)
  await privateWorks({mf:privateMf,db,origin,gate,chrome,cookies:[cookie,other],found,out})
  return artifact['server/index.js']
}

async function salt(page, touch=false){
  const act=button=>touch?button.tap():button.press('Enter')
  await act(page.locator('#footing-choices').getByRole('button',{name:/Carry rose salt/}))
  const slip=page.locator('#march-slip')
  await act(slip.getByRole('button',{name:/^Well & barge/}))
  await act(slip.locator('.march-file'));await slip.getByText('Withdraw order').waitFor()
  const s=await save(page)
  assert.equal(s.world.kingdoms[s.seat].order.course,'barge')
  return s
}
const trader=s=>s.world.interregions.traders[s.seat]
function sold(s){
  const t=trader(s)
  assert.equal(t.receipt.result,'sold');assert.equal(t.receipt.tide,8)
  assert.equal(t.receipt.amount,5);assert.equal(t.credit,5);assert.equal(t.cargo,null)
}
async function changeWorker(dir,origin){
  if(mf){await mf.dispose();mf=null}
  mf=new Miniflare({...publicOptions(dir),port:origin?Number(new URL(origin).port):0})
  const actual=(await mf.ready).origin
  if(origin)assert.equal(actual,origin,'Origin must survive Worker swaps to exercise prior browser saves')
  return actual
}
async function run(){
  if(!chrome)throw Error('Set CHROME_PATH to an installed Chrome or Edge')
  if(process.argv.includes('--shared-return')){
    const historical=resolveCommit('6ebdac9')
    const older=await build(historical,'older-world','private'),current=await build(candidate,'current-world','private')
    const privateDist=dir=>path.join(dir,'world','preview','dist')
    return packagedReturn({older:privateDist(older),current:privateDist(current),historical,candidate,tmp,chrome,found,migrations,
      out:path.join(root,'outputs','packaged-shared-return')})
  }
  await mkdir(out,{recursive:true})
  const oldDir=await build(prior,'prior','public'),dir=await build(candidate,'candidate','both')
  const historical=await packageFiles(dist(oldDir)),files=await packageFiles(dist(dir))
  assert.deepEqual(Object.keys(files).sort(),Object.keys(historical).sort())
  for(const [f,h] of Object.entries(files))if(f!=='server/index.js')assert.equal(h,historical[f],f)
  const manifest=JSON.parse(await readFile(path.join(dist(dir),'.openai','hosting.json'),'utf8'))
  assert.deepEqual(manifest,{d1:'DB',r2:null,project_id:'appgprj_6b0ed47bcd8c8191993ac08da2e25c04'})
  const publicSource=await readFile(script(dir),'utf8')
  for(const field of ['sailmakers-hall','juniper-cure','rope-shed','/catalog/items','CREATE TABLE IF NOT EXISTS catalog_items'])assert.ok(!publicSource.includes(field),field)
  const publicModule=await import(pathToFileURL(script(dir)))
  assert.deepEqual(Object.keys(publicModule.default),['fetch'])
  const origin=await changeWorker(oldDir),time=Date.UTC(2024,4,10)
  const priorDB=await mf.getD1Database('DB');await migrations(path.join(dist(dir),'.openai','drizzle'),priorDB)
  await priorDB.prepare('CREATE TABLE fixture_writes (t TEXT)').run()
  for(const table of tables)for(const event of ['INSERT','UPDATE','DELETE']){
    await priorDB.prepare(`CREATE TRIGGER audit_${event}_${table} AFTER ${event} ON ${table} BEGIN INSERT INTO fixture_writes VALUES ('${table}'); END`).run()
  }
  let v=await open(origin,'returning',1120,time)
  await found(v.page,'Tern Passage','merchant');const before=await salt(v.page)
  await v.close();await changeWorker(dir,origin)
  console.log('Historical save ready; checking candidate',candidate)
  for(const p of denies){
    assert.equal((await get(p,origin)).status,404,p)
    assert.equal((await mf.dispatchFetch(origin+p,{method:'POST'})).status,404,p)
  }
  const denied=await mf.dispatchFetch(origin+'/api/create',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:'{}'})
  assert.ok([401,403].includes(denied.status),'Signed-out table create returned '+denied.status)
  const mesh=await (await get('/soundings/coast-mesh.js',origin)).text()
  assert.ok(mesh.includes('function estateBeds(')&&mesh.includes('function groundWash('))
  v=await open(origin,'returning',1120,time);assert.deepEqual(await save(v.page),before)
  await advance(v.page,time,1);assert.equal(trader(await save(v.page)).cargo.at,'rose')
  await advance(v.page,time,4);const upgraded=await save(v.page);sold(upgraded)
  const raised=await soloWorks(v.page,{save,advance:t=>advance(v.page,time,t-4),out,label:'historical'})
  await v.close()
  v=await open(origin,'fresh-phone',390,time)
  assert.equal(await v.page.locator('#strategic-atlas .atlas-region:visible').count(),4)
  assert.equal((await save(v.page)).seat,-1)
  await found(v.page,'Reed Packet','merchant');await salt(v.page,true)
  await v.page.locator('#march-slip').getByRole('button',{name:/Follow salt relay/}).tap()
  await advance(v.page,time,4);const fresh=await save(v.page);sold(fresh)
  assert.equal(fresh.world.interregions.markets.ochre.riverLots,1)
  await v.page.locator('#march-slip[data-paid-landing=true] .march-moving').getByText(/Sold for 5/).waitFor()
  await v.page.screenshot({path:path.join(out,'phone-first-sale.png')})
  assert.equal(await v.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
  const phoneRoof=await soloWorks(v.page,{save,advance:t=>advance(v.page,time,t-4),out,label:'fresh-phone'})
  await v.close()
  v=await open(origin,'fresh-desktop',1120,time)
  assert.equal((await save(v.page)).seat,-1)
  assert.equal(await v.page.locator('#strategic-atlas .atlas-region:visible').count(),4)
  await found(v.page,'Willow Ward','crown')
  await v.page.locator('#footing-choices').getByRole('button',{name:/Scout a landing/}).press('Enter')
  await v.page.locator('#deck-action').press('Enter');await v.page.locator('#deck-action').getByText('Withdraw order').waitFor()
  const land=await save(v.page),target=land.world.kingdoms[land.seat].order.to
  await advance(v.page,time,1);assert.equal((await save(v.page)).world.owners[target],land.seat)
  await v.page.locator('#deck-home').click()
  await v.page.locator('#coast-canvas').press('Escape')
  await v.page.screenshot({path:path.join(out,'desktop-coast.png')})
  await v.close()
  // A prior-source Worker can reopen the upgraded historical save without paying a second time.
  await changeWorker(oldDir,origin)
  v=await open(origin,'returning',1120,time+600000)
  const restored=await save(v.page);assert.deepEqual(restored.world,raised.world)
  await v.close()
  v=await open(origin,'fresh-phone',390,time+600000)
  assert.deepEqual((await save(v.page)).world,phoneRoof.world)
  await advance(v.page,time,11)
  const later=await save(v.page)
  assert.equal(trader(later).credit,trader(phoneRoof).credit)
  assert.equal(later.world.tide,15);assert.equal(later.world.interregions.markets.ochre.uplandRack,2)
  await v.close()
  const audit=await (await mf.getD1Database('DB')).prepare('SELECT count(*) AS n FROM fixture_writes').first()
  assert.equal(audit.n,0);await mf.dispose();mf=null
  const privateHash=await privateCheck(dir)
  console.log(JSON.stringify({candidate,prior,publicWorker:files['server/index.js'],privateWorker:privateHash,
    historicalWorker:historical['server/index.js'],publicPackageFiles:Object.keys(files).length,sharedWrites:audit.n,
    historicalSale:trader(upgraded).receipt,freshSale:trader(fresh).receipt,land:target,captures:out},null,2))
}
try{await run()}finally{
  try{await context?.close()}finally{
    try{await privateMf?.dispose()}finally{
      try{await mf?.dispose()}finally{await rm(tmp,{recursive:true,force:true,maxRetries:5,retryDelay:200})}
    }
  }
}

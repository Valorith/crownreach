import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {fork} from 'node:child_process'
import {mkdtemp,readFile,writeFile,mkdir,rm} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import {once} from 'node:events'
import {setTimeout as sleep} from 'node:timers/promises'
import os from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {chromium} from 'playwright-core'
import {emulator,localPreview,owner,origin} from './local.mjs'
import {initialize,advanceDue} from './sea.mjs'
import {createReliefCoast} from '../engine.mjs'
import {snapshot,restore} from './rehearsal-snapshot.mjs'

const scope={owner,origin}
const pace=15000
const file=fileURLToPath(import.meta.url)
const getWorld=async db=>JSON.parse((await db.prepare('SELECT state FROM preview_sea WHERE id=1').first()).state)
const count=async(db,table)=>(await db.prepare('SELECT COUNT(*) AS n FROM '+table).first()).n
const chrome=process.env.CHROME_PATH||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium'].find(existsSync)
const launch=()=>chromium.launch({executablePath:chrome,headless:true})

// Only the parent creates the empty temporary database and supplies this process
// its path over IPC. There is no HTTP writer or command-line database argument.
async function operateClock(){
  const [message]=await once(process,'message')
  const runtime=await emulator(message.dir)
  try{
    const db=runtime.db,initial=await getWorld(db),first=initial.due,last=first+3*initial.tideLength
    while(Date.now()<first)await sleep(first-Date.now())
    const departed=await advanceDue(db,first)
    assert.deepEqual(departed,{ticks:1,tide:5,behind:false})
    assert.equal((await getWorld(db)).interregions.traders[message.seat].cargo.source,'rose')
    while(Date.now()<last)await sleep(last-Date.now())
    const callbacks=await Promise.all([advanceDue(db,last),advanceDue(db,last)])
    assert.deepEqual(callbacks.map(r=>r.ticks).sort(),[0,3])
    const w=await getWorld(db),captain=w.interregions.traders[message.seat]
    assert.equal(w.due,last+initial.tideLength);assert.equal(captain.receipt.result,'sold');assert.equal(captain.credit,5)
    process.send({first,last,tide:w.tide,credit:captain.credit})
  }finally{await runtime.mf.dispose();process.disconnect()}
}

async function signIn(browser,url,captain,errors){
  const ctx=await browser.newContext({viewport:{width:1120,height:740},reducedMotion:'reduce'})
  const page=await ctx.newPage();page.setDefaultTimeout(8000);page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url);await page.getByRole('heading',{name:'The charter register'}).waitFor()
  assert.equal((await ctx.request.get(url+'/state')).status(),401)
  await page.getByRole('link',{name:'Use a local test account'}).click()
  await page.getByRole('button',{name:captain+' captain'}).click();await page.locator('.bridge-ready').waitFor()
  return {ctx,page,read:async()=>(await ctx.request.get(url+'/state')).json()}
}

async function rejectionChecks(db,archive){
  await assert.rejects(restore(db,{...archive,document:archive.document+' '},scope),/checksum/)
  await assert.rejects(restore(db,archive,{...scope,owner:'another-owner'}),/scope/)
  const changeWorld=alter=>d=>{
    const row=d.tables.preview_sea[0],world=JSON.parse(row.state)
    alter(world);row.state=JSON.stringify(world)
  }
  for(const alter of [d=>d.tables.preview_tides.pop(),d=>{d.tables.preview_charters[0].seat=4},
    changeWorld(w=>{w.interregions.fishery.version=99}),
    changeWorld(w=>{w.interregions.markets.ochre.riverLots=3})]){
    const payload=JSON.parse(archive.document);alter(payload);const document=JSON.stringify(payload)
    const changed={document,sha256:createHash('sha256').update(document).digest('hex')}
    await assert.rejects(restore(db,changed,scope),/Invalid world snapshot/)
  }
  // Simulate a write failing after the sea and earlier tides have already been inserted.
  await db.prepare("CREATE TRIGGER rehearsal_fault BEFORE INSERT ON preview_tides WHEN NEW.tide=4 BEGIN SELECT RAISE(ABORT,'rehearsal write interrupted'); END").run()
  try{await assert.rejects(restore(db,archive,scope),/rehearsal write interrupted/)}
  finally{await db.prepare('DROP TRIGGER rehearsal_fault').run()}
  for(const table of ['preview_sea','preview_tides','preview_charters','account_links','sessions','login_requests'])assert.equal(await count(db,table),0)
}

async function rehearse(){
  const tmp=await mkdtemp(path.join(os.tmpdir(),'crownreach-port-register-'))
  const source=path.join(tmp,'source'),target=path.join(tmp,'restored'),archivePath=path.join(tmp,'world.json')
  let app,browser,runtime,child
  const errors=[]
  try{
    browser=await launch()
    app=await localPreview(source,{regions:'play',fixtureAccounts:true})
    const address=app.url,port=Number(new URL(address).port),world=createReliefCoast(Date.now())
    world.tideLength=pace;world.due=Date.now()+25000
    await initialize(app.database(),world)
    const first=await signIn(browser,address,'Cairn',errors),p=first.page
    await p.locator('#deck-found').click();await p.locator('#deck-charter-name').fill('Tideglass Mercantile')
    await p.locator('#deck-merchant').check();await p.locator('#deck-founder button[type=submit]').click()
    await p.getByRole('button',{name:/Carry rose salt/}).click();await p.getByRole('button',{name:/Well & barge/}).click()
    await p.locator('#march-slip .march-file').click();await p.locator('#march-slip .march-file').getByText('Withdraw order').waitFor()
    const v=await first.read(),seat=v.me.seat;assert.equal(v.tide,4);assert.equal(v.me.order.source,'rose')
    await browser.close();browser=null
    assert.equal(await count(app.database(),'sessions'),1)
    const archive=await snapshot(app.database(),scope)
    await writeFile(archivePath,JSON.stringify(archive),{flag:'wx'})
    await app.close();app=null
    runtime=await emulator(target)
    const disk=JSON.parse(await readFile(archivePath,'utf8')),db=runtime.db
    await assert.rejects(advanceDue(db,Date.now()+60000),/Invalid clock cutoff/)
    await assert.rejects(advanceDue(db,Date.now()),/world is missing/)
    await rejectionChecks(db,disk)
    const restored=await restore(db,disk,scope)
    assert.equal(restored.due,v.due);assert.equal(restored.tide,4)
    assert.deepEqual((await getWorld(db)).kingdoms[seat].order,v.me.order)
    assert.deepEqual(await snapshot(db,scope),archive);assert.equal(await count(db,'sessions'),0)
    await assert.rejects(restore(db,disk,scope));assert.deepEqual(await snapshot(db,scope),archive)
    await runtime.mf.dispose();runtime=null
    child=fork(file,[],{env:{...process.env,CROWNREACH_PRIVATE_REHEARSAL_CHILD:'1'},stdio:['ignore','inherit','inherit','ipc'],windowsHide:true})
    const exited=once(child,'exit');let receipt
    child.on('message',r=>{receipt=r});child.send({dir:target,seat})
    const [code]=await exited;child=null;assert.equal(code,0);assert.equal(receipt.tide,8)
    // Restore the paid world to another empty database before redelivering both timestamps.
    runtime=await emulator(target)
    const before=await snapshot(runtime.db,scope),returnDb=path.join(tmp,'paid-world')
    await runtime.mf.dispose();runtime=null
    runtime=await emulator(returnDb);await restore(runtime.db,before,scope)
    for(const time of [receipt.first,receipt.last])assert.equal((await advanceDue(runtime.db,time)).ticks,0)
    assert.deepEqual(await snapshot(runtime.db,scope),before)
    const settled=await getWorld(runtime.db)
    assert.equal(settled.interregions.markets.ochre.riverLots,1)
    assert.equal(settled.interregions.markets.ochre.stock,1)
    assert.equal(settled.interregions.traders[seat].receipt.amount,5)
    assert.equal(settled.interregions.traders[seat].cargo,null)
    assert.equal(await count(runtime.db,'preview_tides'),8)
    await runtime.mf.dispose();runtime=null
    app=await localPreview(returnDb,{port,regions:'play',fixtureAccounts:true})
    browser=await launch()
    const returning=await signIn(browser,address,'Cairn',errors)
    await returning.page.locator('#deck-place').getByText('Tideglass Mercantile').waitFor()
    await returning.page.locator('#deck-name').getByText('Galehaven Smokehouse').waitFor()
    await returning.page.locator('#march-slip').getByText(/Sold for 5/).waitFor()
    await returning.page.locator('#deck-caption').getByText('Delivered while away · tide 8').waitFor()
    const back=await returning.read();assert.equal(back.me.seat,seat);assert.equal(back.interregions.own.credit,receipt.credit)
    assert.equal(back.homecoming.since,4)
    if(process.argv.includes('--capture')){
      const dir=path.resolve('outputs','cold-homecoming');await mkdir(dir,{recursive:true})
      await returning.page.screenshot({path:path.join(dir,'galehaven-receipt.png')})
    }
    await returning.ctx.close()
    const other=await signIn(browser,address,'Lantern',errors),stranger=await other.read()
    assert.equal(stranger.me,null);assert.equal(stranger.interregions.own,null);assert.deepEqual(errors,[])
    await other.ctx.close()
    console.log('Browser / → signed local issuer → charter and rose-salt barge. Closed browser and gateway, restored T4 to empty D1. Independent local timer: T5 dispatch, delayed T6–8, simultaneous callback applied 3 + 0 tides. Paid snapshot restored into another empty D1; replay: 0 + 0. T8 one salt lot, one Reedbank cooperage, five credits, eight journal rows. Fresh same-subject login recovered the seat and map receipt; different subject had no charter or private cargo. Seven invalid/occupied restores rejected; interrupted batch rolled back.')
  }finally{
    if(child?.connected){const ended=once(child,'exit');child.kill();await ended}
    await browser?.close();await app?.close();await runtime?.mf.dispose()
    await rm(tmp,{recursive:true,force:true})
  }
}
if(process.send&&process.env.CROWNREACH_PRIVATE_REHEARSAL_CHILD==='1')await operateClock()
else await rehearse()

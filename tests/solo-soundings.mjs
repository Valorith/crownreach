import assert from 'node:assert/strict'
import {mkdtemp,mkdir,rm,readFile,readdir} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {Miniflare} from 'miniflare'
import {chromium} from 'playwright-core'

const chrome=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].filter(Boolean).find(existsSync)
if(!chrome)throw Error('Set CHROME_PATH to an installed Chrome or Edge.')
const live=process.argv.includes('--hosted')
const profile=await mkdtemp(path.join(os.tmpdir(),'crownreach-device-practice-'))
let mf,server,context
const nodeMode=process.argv.includes('--node')
if(nodeMode&&live)throw Error('Choose one runtime.')
const failures=[],writes=[]
let edgeChecks=0
async function open(url){
  context=await chromium.launchPersistentContext(profile,{executablePath:chrome,headless:true,
    viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'})
  const page=context.pages()[0]
  page.on('pageerror',e=>failures.push(e.message))
  page.on('request',request=>{
    if(['GET','HEAD'].includes(request.method()))return
    const pathname=new URL(request.url()).pathname
    if(live && pathname.startsWith('/cdn-cgi/challenge-platform/')){edgeChecks++;return}
    writes.push(request.method()+' '+pathname)
  })
  page.setDefaultTimeout(18000)
  await page.goto(url)
  await page.getByRole('link',{name:'Four-region solo practice'}).click()
  await page.locator('.bridge-ready').waitFor()
  assert.equal(await page.locator('.practice-note').innerText(),'Solo · saved in this browser')
  return page
}
async function state(p){
  return p.evaluate(()=>new Promise((resolve,reject)=>{
    const request=indexedDB.open('crownreach-solo-soundings')
    request.onerror=()=>reject(request.error)
    request.onsuccess=()=>{
      const db=request.result,tx=db.transaction('voyages'),read=tx.objectStore('voyages').get('coast')
      tx.oncomplete=()=>{db.close();const {world,seat}=read.result
        resolve({tide:world.tide,due:world.due,owners:world.owners,me:world.kingdoms[seat],interregions:world.interregions,journal:world.journal})}
      tx.onabort=()=>{db.close();reject(tx.error)}
    }
  }))
}
try{
  let url='https://crownreach.rgagnier06.chatgpt.site'
  if(nodeMode){
    const {host}=await import('../server.mjs')
    server=host({dataDir:path.join(profile,'regular-table-storage'),auth:{mode:'playtest'}})
    await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)})
    url='http://127.0.0.1:'+server.address().port
  }else if(!live){
    mf=new Miniflare({modules:true,scriptPath:'dist/server/index.js',compatibilityDate:'2026-06-01',d1Databases:['DB']})
    const db=await mf.getD1Database('DB')
    for(const file of (await readdir('drizzle')).filter(f=>f.endsWith('.sql')).sort()){
      const sql=await readFile(path.join('drizzle',file),'utf8')
      await db.batch(sql.split('--> statement-breakpoint').map(s=>db.prepare(s.trim())))
    }
    url=(await mf.ready).origin
  }
  let page=await open(url)
  if(!live){
    await page.locator('#strategic-atlas .atlas-region').first().waitFor()
    assert.equal(await page.locator('#strategic-atlas .atlas-region:visible').count(),4)
    assert.equal(await page.getByRole('button',{name:'Choose a charter',exact:true}).isVisible(),true)
  }
  const auth=await (await context.request.get(url+'/auth/me')).json()
  if(nodeMode)assert.equal(auth.mode,'playtest')
  else assert.equal(auth.eligible,false)
  if(live)assert.equal(auth.googleAvailable,true)
  await page.locator('#deck-found').press('Enter')
  await page.locator('#deck-charter-name').fill('Tern Passage')
  await page.locator('#deck-crown').check()
  await page.getByRole('button',{name:'Found charter',exact:true}).click()
  await page.locator('#footing-choices').getByRole('button',{name:/Scout a landing/}).click()
  await page.locator('#deck-action').click()
  await page.locator('#deck-action').getByText('Withdraw order').waitFor()
  const before=await state(page),target=before.me.order.to
  assert.ok(Number.isInteger(target));assert.ok(before.interregions.winter&&before.interregions.jungle)
  assert.equal(before.owners[target],null)
  await context.close();context=null
  page=await open(url)
  const resumed=await state(page)
  assert.equal(resumed.me.name,'Tern Passage')
  if(resumed.tide===before.tide)assert.deepEqual(resumed.me.order,before.me.order)
  await new Promise(r=>setTimeout(r,Math.max(0,before.due-Date.now())+150))
  await page.locator('#deck-refresh').click()
  await page.locator('#deck-age').getByText('Tide '+(before.tide+1),{exact:true}).waitFor()
  const [after,again]=await Promise.all([state(page),state(page)])
  assert.equal(after.tide,before.tide+1);assert.equal(again.tide,after.tide)
  assert.equal(after.owners[target],after.me.seat);assert.equal(after.me.order,null)
  assert.deepEqual(after.journal,again.journal);assert.deepEqual(failures,[]);assert.deepEqual(writes,[])
  if(process.argv.includes('--capture')){
    const output=path.resolve('outputs','site-v6')
    await mkdir(output,{recursive:true})
    await page.screenshot({path:path.join(output,'returned-solo-charter.png')})
  }
  console.log(JSON.stringify({edgeChecks,site:new URL(url).hostname,googleAvailable:auth.googleAvailable,tile:target,from:before.tide,to:after.tide,
    restored:after.me.name,mutatingRequests:writes.length,browserErrors:failures.length}))
}finally{
  if(context)await context.close()
  if(mf)await mf.dispose()
  if(server)await new Promise(r=>server.close(r))
  await rm(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200})
}

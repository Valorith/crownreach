import assert from 'node:assert/strict'
import {mkdtemp,mkdir,rm} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {startLab} from './lab.mjs'
import {freightRehearsal} from './freight-browser.mjs'
const directory=await mkdtemp(path.join(os.tmpdir(),'crownreach-catalog-browser-'))
const raising=process.argv.includes('--raising')
const millYard=process.argv.includes('--mill-yard')
const millStudy=millYard||process.argv.includes('--mill')
const plotStudy=process.argv.includes('--plots')
const parcelStudy=process.argv.includes('--parcel')
const routeStudy=process.argv.includes('--routes')
const markStudy=process.argv.includes('--marks')
const works=process.argv.includes('--works')
const freight=process.argv.includes('--freight')
const out=path.resolve('outputs',millYard?'mill-cartway':millStudy?'parish-packet-mill':raising?'reedbank-raising':plotStudy?'granary-plots':parcelStudy?'loom-parcel':routeStudy?'regional-bookings':markStudy?'workshop-marks':works?'catalog-works':freight?'catalog-freight':'harbour-register')
const executablePath=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium'].find(s=>s&&existsSync(s))
let time=Date.now(),host,browser,port=0
const open=async name=>{host=await startLab({directory,name,port,now:()=>time,tideSeconds:30});port=+new URL(host.url).port}
const stop=async()=>{const previous=host;host=null;if(previous)await previous.close()}
async function rehearse(){
  await mkdir(out,{recursive:true})
  if(markStudy){
    const {seedEarlierRegister}=await import('./marks-browser.mjs');await seedEarlierRegister(directory)
  }
  await open('first')
  browser=await chromium.launch({executablePath,headless:true})
  const owner=await browser.newContext({hasTouch:works||millStudy||raising||routeStudy||parcelStudy||plotStudy,viewport:{width:1080,height:raising?760:860},reducedMotion:raising?'no-preference':'reduce'})
  const normal=await browser.newContext({hasTouch:millStudy||raising||routeStudy||parcelStudy||plotStudy,viewport:{width:1030,height:740},reducedMotion:'reduce'})
  const admin=await owner.newPage(),player=await normal.newPage(),errors=[]
  for(const page of [admin,player]){page.setDefaultTimeout(9500);page.on('pageerror',err=>errors.push(err.message))}
  if(millStudy){
    const {millRehearsal}=await import('./mill-browser.mjs')
    await millRehearsal({keeper:admin,visitor:player,open,stop,url:()=>host.url,timeAt:t=>{time=t},out})
    assert.deepEqual(errors,[]);return
  }
  if(raising){
    const {raisingRehearsal}=await import('./raising-browser.mjs')
    await raisingRehearsal({builder:admin,neighbour:player,out,open,stop,url:()=>host.url,timeAt:t=>{time=t}})
    assert.deepEqual(errors,[]);return
  }
  if(plotStudy){
    const {plotRehearsal}=await import('./plot-browser.mjs')
    await plotRehearsal({pages:[admin,player],out,open,stop,url:()=>host.url,timeAt:t=>{time=t}})
    assert.deepEqual(errors,[]);return
  }
  if(parcelStudy){
    const {parcelRehearsal}=await import('./parcel-browser.mjs')
    await parcelRehearsal({pages:[admin,player],out,open,stop,url:()=>host.url,timeAt:t=>{time=t}})
    assert.deepEqual(errors,[]);return
  }
  if(routeStudy){
    const {routeRehearsal}=await import('./routes-browser.mjs')
    await routeRehearsal({admin,player,out,open,stop,url:()=>host.url,timeAt:t=>{time=t}})
    assert.deepEqual(errors,[]);return
  }
  await admin.goto(host.url+'/catalog/access');await admin.getByRole('button',{name:'Request access'}).click()
  const code=(await admin.getByRole('status').textContent()).match(/[a-f0-9]{8}$/)??(await admin.getByText(/At the terminal/).textContent()).match(/[a-f0-9]{8}$/)
  assert.ok(host.approve(code[0]))
  await admin.getByRole('link',{name:/Open register/}).click()
  if(markStudy){
    const {markRehearsal}=await import('./marks-browser.mjs')
    await markRehearsal({admin,player,normal,out,open,stop,url:()=>host.url,timeAt:t=>{time=t}})
    assert.deepEqual(errors,[]);return
  }
  if(freight||works){
    const verify=works?(await import('./works-browser.mjs')).worksRehearsal:freightRehearsal
    await verify({admin,player,normal,out,open,stop,url:()=>host.url,timeAt:t=>{time=t},approve:code=>host.approve(code)})
    assert.deepEqual(errors,[]);return
  }
  await admin.locator('#label').fill('Sunpan salt')
  await admin.locator('#mark-picker summary').press('Enter')
  await admin.getByRole('button',{name:'Use Salt crystals mark',exact:true}).press('Enter')
  await admin.locator('#cost').fill('3');await admin.getByRole('button',{name:'Save draft'}).click()
  await admin.getByText('Draft saved.',{exact:true}).waitFor()
  assert.equal((await normal.request.get(host.url+'/catalog/items')).status(),403)
  await admin.getByRole('button',{name:'Activate draft'}).click();await admin.getByRole('button',{name:'Confirm activation'}).click()
  await admin.getByText('Activated for newly created fixture worlds.').waitFor()
  assert.equal(await admin.locator('#label').inputValue(),'Sunpan salt')
  await admin.locator('#models canvas[data-triangles]').waitFor()
  await admin.screenshot({fullPage:true,path:path.join(out,'salt-edition.png')})
  for(const id of ['pitch','raincord','granary','reedbank-rack']){
    await admin.locator('#search').fill(id)
    await admin.locator('#shelf button').first().click()
    await admin.waitForFunction(()=>Array.from(document.querySelectorAll('#models canvas')).every(c=>Number(c.dataset.triangles)>0))
  }
  const stages=await admin.locator('#models canvas').evaluateAll(nodes=>nodes.map(c=>Number(c.dataset.triangles)))
  assert.equal(stages.length,2);assert.notEqual(stages[0],stages[1])
  await admin.locator('#search').fill('')
  await admin.screenshot({fullPage:true,path:path.join(out,'reedbank-patterns.png')})
  await admin.getByRole('button',{name:'New definition'}).click();await admin.locator('#key').fill('rope-shed')
  await admin.locator('#label').fill('Rope shed');await admin.locator('#kind').selectOption('structure')
  await admin.locator('#built').selectOption('estate-granary');await admin.locator('#upgrade').selectOption('estate-granary')
  await admin.getByText('Choose a different model for the upgrade, or select Single stage.').waitFor()
  assert.ok(await admin.locator('#save').isDisabled()&&await admin.locator('#activate').isDisabled())
  await admin.locator('#upgrade').selectOption('');await admin.getByRole('button',{name:'Save draft'}).click();await admin.getByText('Draft saved.',{exact:true}).waitFor()
  assert.ok(!(await (await normal.request.get(host.url+'/state')).text()).includes('rope-shed'))
  await admin.getByRole('button',{name:'Activate draft'}).click();await admin.getByRole('button',{name:'Confirm activation'}).click()
  await admin.getByText('Activated for newly created fixture worlds.').waitFor()
  const worldOne=await normal.request.post(host.url+'/found',{headers:{Origin:host.url},data:{name:'First Register',path:'merchant',mooring:0}})
  assert.equal(worldOne.status(),201)
  assert.equal((await (await normal.request.get(host.url+'/state')).json()).interregions.regions[0].loadCost,2)
  await stop();await open('second')
  await player.goto(host.url);await player.locator('.bridge-ready').waitFor()
  await player.locator('#deck-found').click();await player.locator('#deck-charter-name').fill('Sunpan Carrier')
  await player.locator('#deck-merchant').check();await player.locator('#deck-founder button[type=submit]').click()
  async function stall(){
    await player.locator('#region-index').click();await player.locator('#deck-march').click()
    await player.locator('#march-slip').waitFor()
  }
  for(const [id,item] of [['#deck-winter','pitch'],['#deck-jungle','raincord']]){
    await player.locator('#region-index').click();await player.locator(id).click()
    if(item==='pitch')await player.locator('#winter-slip .winter-terms').getByText(/Rimepine pitch/).waitFor()
    else await player.locator('.item-plate[data-item-id="'+item+'"]:visible').first().waitFor()
  }
  await stall()
  const desk=player.locator('#march-slip'),stock=desk.locator('.salt-docket[data-item-id=salt] > span').first()
  assert.deepEqual(await desk.locator('.salt-docket').getAttribute('data-item-id'),'salt',JSON.stringify(await desk.textContent()))
  assert.match(await stock.textContent(),/Sunpan salt/)
  await stock.waitFor()
  const icon=await stock.locator('svg').innerHTML()
  await desk.getByRole('button',{name:/Well & barge/}).click()
  await desk.getByText('3 stores on loading',{exact:true}).waitFor()
  await player.screenshot({path:path.join(out,'sunpan-stall.png')})
  await desk.locator('.march-file').click()
  await desk.getByRole('button',{name:'Withdraw order'}).waitFor()
  const read=async()=>(await(await normal.request.get(host.url+'/state')).json())
  let v=await read();assert.equal(v.me.order.type,'regional-load')
  await player.goto('about:blank');await stop();await open('second');time=v.due+1
  await player.goto(host.url);await player.locator('.bridge-ready').waitFor();await stall()
  const manifest=desk.locator('.catalog-manifest[data-item-id=salt]')
  await manifest.getByText('Sunpan salt · 1 load aboard').waitFor()
  assert.equal(await manifest.locator('svg').innerHTML(),icon)
  await player.screenshot({path:path.join(out,'sunpan-cargo.png')})
  v=await read();assert.equal(v.interregions.own.cargo.good,'salt')
  for(let i=0;i<7&&v.interregions.own.cargo;i++){time=v.due+1;v=await read()}
  assert.equal(v.interregions.own.receipt.result,'sold');assert.equal(v.interregions.own.receipt.good,'salt')
  assert.ok(v.interregions.itemEdition.items['rope-shed'])
  await player.locator('#deck-ledger').click()
  await player.locator('#edition-ledger summary').click()
  await player.locator('#edition-ledger [data-item-id="rope-shed"]').getByText('Rope shed').waitFor()
  assert.equal(await player.getByRole('link',{name:'Edit harbour register'}).count(),0)
  const paid=v.interregions.own.receipt.amount,edition=v.interregions.itemEdition.edition
  await player.goto('about:blank');await stop();await open('first')
  assert.equal((await read()).me.name,'First Register','Switching catalogs must preserve the browser identity on each coast')
  assert.equal((await read()).interregions.regions[0].loadCost,2)
  await admin.goto(host.url+'/catalog/access');await admin.getByRole('button',{name:'Request access'}).click()
  const secondCode=(await admin.getByText(/At the terminal/).textContent()).match(/[a-f0-9]{8}$/)[0]
  assert.ok(host.approve(secondCode));await admin.getByRole('link',{name:/Open register/}).click()
  await admin.locator('#search').fill('rope-shed');await admin.locator('#shelf button').click()
  await admin.getByRole('button',{name:'Retire',exact:true}).click();await admin.getByRole('button',{name:'Confirm retirement'}).click()
  await admin.getByText('Retired from future fixture worlds. ID retained.').waitFor()
  await stop();await open('third');assert.equal((await read()).interregions.itemEdition.items['rope-shed'],undefined)
  await stop();await open('second');assert.equal((await read()).interregions.itemEdition.items['rope-shed'].label,'Rope shed')
  assert.equal((await read()).me.name,'Sunpan Carrier')
  assert.deepEqual(errors,[])
  console.log(JSON.stringify({stableId:'salt',bookedCost:3,edition,paid,reedbankTriangles:stages,images:out}))
}
try{await rehearse()}finally{try{await browser?.close()}finally{try{await stop()}finally{await rm(directory,{recursive:true,force:true})}}}

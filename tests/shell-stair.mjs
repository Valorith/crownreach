import assert from 'node:assert/strict'
import {cp,mkdir,mkdtemp,rm} from 'node:fs/promises'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {snapshot,restore} from '../world/preview/rehearsal-snapshot.mjs'
import {greatSites,greatGraph} from '../public/great-chart.js'
import {rainward} from '../world/jungle-catalog.js'
import os from 'node:os'
import {chromium} from 'playwright-core'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'
import {openCaptainMap} from './fixtures/captain-map.mjs'
import {PERIOD} from '../world/engine.mjs'

const tmp=await mkdtemp(path.join(os.tmpdir(),'crownreach-shell-stair-'))
// Canonical coast and Rainward coordinates, routes and adjacency at e2660fa.
const digest=text=>createHash('sha256').update(text).digest('hex')
assert.equal(digest(JSON.stringify([greatSites,greatGraph,rainward])),'aaf5edc458f521d09d88b416b3ab996d063bb9a5572c7832e6d6d3bdbde83b9a')
const capture=process.argv.includes('--capture'),out='outputs/shell-stair',errors=[]
let game,browser,cookie
async function request(url,body){
  const res=await game.dispatch(url,{method:body?'POST':'GET',headers:{cookie,origin:playOrigin,'content-type':'application/json'},body:body&&JSON.stringify(body)})
  assert.ok(res.ok,await res.clone().text());return res.json()
}
async function tide(target){
  const v=await request('/state')
  assert.ok(target>v.tide)
  const due=Date.now()-(target-v.tide-1)*PERIOD-100
  await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(due).run()
  const result=await request('/state');assert.equal(result.tide,target);return result
}
async function visit(page){
  await page.locator('#deck-view').press('Enter');await page.locator('#paper-chart select').selectOption('plait')
  await page.locator('#deck-view').press('Enter')
  await page.locator('#jungle-slip').waitFor()
}
async function confirm(page){
  const [res]=await Promise.all([page.waitForResponse(r=>new URL(r.url()).pathname==='/orders'&&r.request().method()==='POST'),
    page.locator('#jungle-slip .booking-confirm').press('Enter')])
  assert.ok(res.ok(),await res.text())
}
async function stairPortrait(page,name){
  await page.locator('#deck-close').press('Enter')
  await page.locator('#deck-minus').press('Enter')
  await page.mouse.move(650,240);await page.mouse.down();await page.mouse.move(535,350,{steps:10});await page.mouse.up()
  await snap(page,name)
}
async function snap(page,name){
  if(capture){await page.waitForTimeout(350);await page.screenshot({path:out+'/'+name+'.png'})}
}
try{
  if(capture)await mkdir(out,{recursive:true})
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe'})
  const source=path.join(tmp,'source')
  game=await openPackagedGame({storage:source});cookie=await game.captain('North')
  await request('/found',{name:'Reed Courier',path:'merchant',mooring:0});await tide(7)
  await request('/orders',{tide:7,policy:'watch',order:{type:'sedge-fit',region:'rainward',plan:'loft'}})
  assert.equal((await tide(8)).interregions.jungle.sedgeFit,'loft')
  let page=await openCaptainMap(browser,()=>game,cookie,true,errors)
  await visit(page);await page.locator('#jungle-slip .reed-file').press('Enter');await confirm(page)
  const sealed=await request('/state');assert.equal(sealed.me.order.site,'plait')
  const shared=await tide(9);assert.equal(shared.interregions.own.braid.coils,1)
  await page.context().close();await game.close();game=null
  const branches={}
  for(const course of ['carry','meander']){
    const copy=path.join(tmp,course);await cp(source,copy,{recursive:true})
    game=await openPackagedGame({storage:copy,first:false});assert.deepEqual(await request('/state'),shared)
    page=await openCaptainMap(browser,()=>game,cookie,false,errors);await visit(page)
    const desk=page.locator('#jungle-slip'),board=page.locator('#coast-canvas')
    assert.equal(await board.getAttribute('data-shell-stair'),'awash')
    await desk.locator('[data-key='+course+']').click()
    await desk.locator('.reed-file').press('Enter')
    const quote=await desk.locator('.regional-booking').innerText()
    assert.match(quote,course==='carry'?/Shell Stair.*T11/:/Reed ferries.*T12/)
    assert.match(quote,course==='carry'?/1 store for carrier/:/No stores/)
    await snap(page,course+'-quote-T9');await confirm(page)
    if(course==='carry'&&capture)await stairPortrait(page,'awash-T9')
    await page.context().close();await game.close()
    game=await openPackagedGame({storage:copy,first:false})
    assert.equal((await request('/state')).me.order.course,course)
    const loaded=await tide(10)
    if(course==='carry'){
      const scope={origin:playOrigin,owner:'shared-soundings'},archive=await snapshot(game.coast,scope)
      const destination=await openPackagedGame()
      try{
        const packet=JSON.parse(archive.document),row=packet.tables.preview_sea[0],state=JSON.parse(row.state)
        delete state.interregions.jungle.shellStair
        row.state=JSON.stringify(state)
        const document=JSON.stringify(packet)
        await assert.rejects(restore(destination.coast,{document,sha256:digest(document)},scope),/Shell Stair shipment/)
        assert.equal(await destination.coast.prepare('SELECT id FROM preview_sea').first(),null)
        assert.equal((await restore(destination.coast,archive,scope)).tide,10)
        await assert.rejects(restore(destination.coast,archive,scope))
        assert.equal((await snapshot(destination.coast,scope)).sha256,archive.sha256)
      }finally{await destination.close()}
    }
    branches[course]={stores:loaded.me.stores,aboard:loaded.interregions.own.cargo.at}
    if(course==='carry'){
      page=await openCaptainMap(browser,()=>game,cookie,false,errors);await visit(page)
      assert.equal(await page.locator('#coast-canvas').getAttribute('data-shell-stair'),'dry')
      if(capture)await stairPortrait(page,'exposed-T10');await page.context().close()
    }
    const paid=await tide(course==='carry'?11:12),own=paid.interregions.own
    assert.deepEqual([own.reedReceipt.result,own.reedReceipt.coils,own.credit],['delivered',1,2])
    assert.deepEqual(await request('/state'),paid)
    branches[course].paid=paid.tide
    await game.close();game=null
  }
  console.log('Matched Sedge shipments',branches)
  assert.deepEqual([branches.carry.stores,branches.meander.stores],[6,6],'ordinary income refills the small quay after the porter is paid')
  assert.deepEqual(errors,[])
}finally{try{await browser?.close();await game?.close()}finally{await rm(tmp,{recursive:true,force:true,maxRetries:4,retryDelay:100})}}

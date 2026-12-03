// Run after npm run build:unified. All requests and deadlines belong to disposable local fixtures.
import assert from 'node:assert/strict'
import {mkdtemp,rm} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'
import {openCaptainMap} from './fixtures/captain-map.mjs'

async function competingUpgrade(browser,phone){
  const storage=await mkdtemp(path.join(os.tmpdir(),'crownreach-bay-review-'))
  const pages=[],errors=[],writes=[]
  let game
  async function request(cookie,url,body){
    const res=await game.dispatch(url,{method:body?'POST':'GET',headers:{cookie,origin:playOrigin,'content-type':'application/json'},body:body&&JSON.stringify(body)})
    assert.ok(res.ok,await res.clone().text())
    return res.json()
  }
  async function settle(cookie,tide){
    await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-100).run()
    const v=await request(cookie,'/state')
    assert.equal(v.tide,tide)
    return v
  }
  async function openReview(cookie,narrow,plan){
    const p=await openCaptainMap(browser,()=>game,cookie,narrow,errors)
    pages.push(p)
    const press=b=>narrow?b.tap():b.press('Enter')
    assert.equal(await p.locator('#paper-chart').isVisible(),false)
    if(!await p.locator('#deck-march').isVisible())await press(p.locator('#region-index'))
    await press(p.locator('#deck-march'))
    const desk=p.locator('#march-slip')
    await press(desk.getByRole('button',{name:'Visit Tamarisk Well',exact:true}))
    await press(desk.locator('[data-design="'+plan+'"]'))
    const panel=desk.locator('.regional-booking:visible'),seal=panel.locator('.booking-confirm')
    await seal.waitFor()
    assert.match(await panel.innerText(),/2 stores/)
    if(!narrow){
      // Navigate within the open review by keyboard and leave its seal focused.
      await panel.locator('.booking-back').press('Shift+Tab')
      assert.ok(await seal.evaluate(b=>b===document.activeElement))
    }
    return {p,press,desk,panel,seal}
  }
  try{
    game=await openPackagedGame({storage})
    const builder=await game.captain('Bay builder'),reader=await game.captain('Bay pilot')
    await request(builder,'/found',{name:'Bay Joiners',path:'merchant',mooring:0})
    await request(reader,'/found',{name:'Bay Pilot',path:'merchant',mooring:0})
    await request(builder,'/orders',{tide:4,policy:'harvest',order:{type:'well-build',region:'ochre',plan:'shed'}})
    const works=v=>v.interregions.regions.find(r=>r.id==='ochre').wellWorks
    assert.equal(works(await settle(builder,5)).plan,'shed')
    await game.close();game=null
    game=await openPackagedGame({storage,first:false})
    const before=await request(reader,'/state')
    const a=await openReview(reader,phone,'derrick')
    a.p.on('request',r=>{if(!['GET','HEAD'].includes(r.method()))writes.push(new URL(r.url()).pathname)})
    const b=await openReview(builder,!phone,'gallery')
    const peerWrites=[]
    b.p.on('request',r=>{if(!['GET','HEAD'].includes(r.method()))peerWrites.push(new URL(r.url()).pathname)})
    const filed=b.p.waitForResponse(r=>new URL(r.url()).pathname==='/orders'&&r.request().method()==='POST')
    await b.press(b.seal)
    assert.ok((await filed).ok())
    assert.equal((await request(builder,'/state')).me.order?.plan,'gallery')
    assert.deepEqual(peerWrites,['/orders'])
    assert.deepEqual(await request(reader,'/state'),before)
    assert.equal(works(await settle(builder,6)).fit,'gallery')
    // Leave the first captain's confirm focused. Let the game's ordinary 30s poll
    // deliver the peer's public result, without a stale-confirm click or forced focus.
    await a.p.bringToFront()
    const back=a.panel.locator('.booking-back')
    await a.panel.locator('.booking-change').filter({hasText:'Terms changed'}).waitFor({timeout:35000})
    assert.ok(await a.seal.isDisabled())
    if(!phone)assert.ok(await back.evaluate(button=>button===document.activeElement))
    if(phone)await back.tap();else await a.p.keyboard.press('Escape')
    const destination=a.desk.getByRole('button',{name:/Visit (Rose Steps|Fennec)/})
    const focus=await a.p.evaluate(()=>[document.activeElement.tagName,document.activeElement.textContent?.trim().slice(0,35)])
    console.log(phone?'390px touch':'desktop keyboard','settled gallery; expired derrick; exit focus',focus)
    assert.ok(await destination.evaluate(button=>button===document.activeElement),'exit returns to the remaining public works action')
    await a.press(destination)
    await a.p.locator('#deck-name').getByText('Rose Steps',{exact:true}).waitFor()
    assert.ok(!(await a.panel.isVisible()))
    const road=a.desk.getByRole('button',{name:/^Ridge road/})
    await a.press(road)
    assert.equal(await road.getAttribute('aria-pressed'),'true')
    assert.match(await a.desk.locator('.march-file').getAttribute('aria-label'),/^Confirm/)
    const after=await request(reader,'/state')
    assert.equal(after.me.order,null);assert.equal(works(after).fit,'gallery')
    assert.deepEqual(writes,[]);assert.deepEqual(errors,[])
    await a.p.reload();await a.p.locator('.bridge-ready').waitFor()
    assert.deepEqual(await request(reader,'/state'),after)
    assert.deepEqual(writes,[])
  }finally{
    try{for(const p of pages)await p.context().close()}
    finally{try{await game?.close()}finally{await rm(storage,{recursive:true,force:true,maxRetries:4,retryDelay:100})}}
  }
}

const browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe'})
try{for(const phone of [false,true])await competingUpgrade(browser,phone)}finally{await browser.close()}

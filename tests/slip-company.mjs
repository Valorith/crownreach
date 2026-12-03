// Each branch grows from the same ordinary coast, using only signed player requests.
// Fast-forwarding moves disposable D1 deadlines; the packaged Worker performs settlement.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {mkdir,mkdtemp,rm} from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import {chromium} from 'playwright-core'
import {openCaptainMap} from './fixtures/captain-map.mjs'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'
import {recordViewport} from '../world/viewport-recording.mjs'

const tmp=await mkdtemp(path.join(os.tmpdir(),'crownreach-slip-')),out='outputs/slip-company'
const film=process.argv.includes('--capture'),navigation=process.argv.includes('--navigation'),errors=[]
const chrome=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(f=>f&&existsSync(f))
const market=v=>v.interregions.regions[0]
let browser
async function episode(use,competing=false){
  const storage=path.join(tmp,competing?'race':use),sessions=[],pages=[]
  let game=await openPackagedGame({storage}),stop
  async function request(i,url,body){
    const res=await game.dispatch(url,{method:body?'POST':'GET',headers:{cookie:sessions[i],origin:playOrigin,'content-type':'application/json'},body:body&&JSON.stringify(body)})
    const v=await res.json();assert.ok(res.ok,url+' '+JSON.stringify(v.error));return v
  }
  async function enter(who,name,kind){
    sessions.push(await game.captain(who));return request(sessions.length-1,'/found',{path:kind,mooring:0,name})
  }
  const state=i=>request(i,'/state')
  async function file(i,order){
    const v=await state(i);return request(i,'/orders',{tide:v.tide,policy:v.me.policy,order})
  }
  async function advance(t){
    await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-50).run()
    const vs=await Promise.all([state(0),state(1)]);assert.deepEqual(vs.map(v=>v.tide),[t,t]);return vs
  }
  async function station(i,site){
    const p=pages[i];await p.bringToFront()
    if(await p.locator('#paper-chart').isHidden())await p.locator('#deck-view').press('Enter')
    await p.locator('#paper-chart select').selectOption(site)
    await p.locator('#deck-view').press('Enter')
    await p.locator('#march-slip').waitFor()
    return p.locator('#march-slip')
  }
  async function act(page,fn){
    const [r]=await Promise.all([page.waitForResponse(r=>new URL(r.url()).pathname==='/orders'&&r.request().method()==='POST'),fn()])
    assert.ok(r.ok(),await r.text())
  }
  async function openPages(){
    for(const i of [0,1])pages[i]=await openCaptainMap(browser,()=>game,sessions[i],i===0,errors)
  }
  async function refresh(i,t){
    const p=pages[i];await p.bringToFront();await p.locator('#deck-refresh').press('Enter')
    await p.locator('#deck-age').getByText('Tide '+t,{exact:true}).waitFor()
  }
  const salt={type:'regional-load',region:'ochre',source:'rose',course:'barge'}
  try{
    await enter('North','Willow Steward','crown');await enter('South','Rose Packet','merchant')
    await file(0,{type:'build',tile:36});await file(1,salt)
    let delivered
    for(let t=5;t<=22;t++){
      const [ward,carrier]=await advance(t)
      if(t===8){assert.equal(carrier.interregions.own.receipt.amount,5);assert.equal(ward.houses.sites[0].tile,36)}
      if(t===10){
        await enter('Late','Rainward Line','merchant')
        assert.equal((await state(2)).interregions.fishery.companyRun.course,'cutter')
        await file(2,{type:'braid',site:'loom',region:'rainward',pattern:'quick'})
      }
      if(t===11)await file(2,{type:'braid-ship',region:'rainward',course:'meander'})
      if(t===14){delivered=(await state(2)).interregions.own.reedReceipt;assert.equal(delivered.result,'delivered');assert.ok(delivered.amount>0||delivered.coils>0)}
      if(t===18)await file(1,salt)
    }
    await openPages()
    if(navigation){
      const initial=await state(0)
      await (await import('./fixtures/harbour-tour.mjs')).tourHarbour(pages[0])
      assert.deepEqual(await state(0),initial,'navigation must not change the captain’s orders or state')
    }
    const ship=pages[1],slip=await station(1,'slip'),before=await state(0)
    assert.equal(market(before).towpath.towSignal,undefined)
    await slip.getByText('Towpath blocked. Unaided opening T26.').waitFor()
    assert.equal(await ship.locator('#coast-canvas').getAttribute('data-slip-board'),'barred')
    const rec=film&&use==='sale'
    if(rec){
      await ship.emulateMedia({reducedMotion:'no-preference'})
      stop=await recordViewport(ship.context(),ship,out+'/signal-and-sale.webm',{everyNthFrame:2,frameLimit:175})
      await ship.waitForTimeout(650)
    }
    await act(ship,()=>slip.getByRole('button',{name:'Hoist public tow signal'}).press('Enter'))
    await slip.getByText('Tow signal raised. Timber can still reopen the landing.',{exact:true}).waitFor()
    assert.equal(await ship.locator('#deck-name').textContent(),'Sirocco Slip')
    const publicState=structuredClone(before);market(publicState).towpath.towSignal=true
    assert.deepEqual(await state(0),publicState)
    if(rec)await ship.waitForTimeout(600)
    await refresh(0,22)
    if(navigation)assert.equal(await pages[0].locator('#deck-name').textContent(),'Sirocco Slip')
    const tender=await station(0,'market'),sealed=await state(1)
    await act(pages[0],()=>tender.getByRole('button',{name:use==='sale'?/^Sell .*3/:/^Reopen .*T23/}).tap())
    if(competing)await file(2,{type:'river-timber',region:'ochre',crest:21,use:'sale'})
    assert.deepEqual(await state(1),sealed)
    // No helper needs to stay online to have their order accepted.
    await pages[0].context().close();pages[0]=null
    const [ward,shipper]=await advance(23)
    assert.equal(ward.interregions.own.timberReceipt.accepted,true)
    assert.equal(ward.interregions.own.timberReceipt.use,use)
    if(competing)assert.equal((await state(2)).interregions.own.timberReceipt.accepted,false)
    assert.equal(ward.interregions.own.credit,use==='sale'?3:0)
    await refresh(1,23)
    await station(1,'slip')
    const mark=use==='sale'?'sold':'pass',text=use==='sale'?'Raft sold to the cooper. Barges resume T26.':'Timber laid at Reedbank. All barges can pass.'
    await slip.getByText(text,{exact:true}).waitFor()
    assert.equal(await ship.locator('#coast-canvas').getAttribute('data-slip-board'),mark)
    if(rec){await ship.waitForTimeout(1250);const finish=stop;stop=null;await finish()}
    if(film&&!competing){
      await ship.waitForTimeout(450) // Let the reduced-motion canvas present its settled frame.
      await ship.screenshot({path:out+'/'+use+'-T23.png'})
    }
    await ship.context().close();pages.length=0
    await game.close();game=await openPackagedGame({storage,first:false})
    assert.deepEqual(await state(1),shipper)
    for(let t=24;t<=26;t++)await advance(t)
    const v=await state(1),receipt=v.interregions.own.receipt
    assert.equal(receipt.result,'sold');assert.equal(receipt.tide,use==='sale'?26:23);assert.ok(receipt.amount>0)
    assert.deepEqual(await state(1),v)
    const late=await state(2);assert.equal(market(late).riverLots,2)
    console.log(use,competing?'contested':'single tender',JSON.stringify({steward:ward.interregions.own.credit,merchant:receipt,late:delivered,lateCredits:late.interregions.own.credit}))
    return {stores:late.me.stores,credits:late.interregions.own.credit,coils:delivered.coils}
  }finally{try{if(stop)await stop()}finally{for(const p of pages)await p?.context().close();await game.close()}}
}
try{
  if(film)await mkdir(out,{recursive:true})
  browser=await chromium.launch({executablePath:chrome})
  if(navigation)await episode('repair')
  else{
    await episode('sale')
    const independent=await episode('repair'),contested=await episode('repair',true)
    assert.deepEqual(contested,independent,'A rejected rival tender must not spend the late captain’s stores or credits.')
  }
  assert.deepEqual(errors,[])
}finally{try{await browser?.close()}finally{await rm(tmp,{recursive:true,force:true,maxRetries:4,retryDelay:120})}}

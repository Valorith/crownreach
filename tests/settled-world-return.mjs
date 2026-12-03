import assert from 'node:assert/strict'
import {mkdtemp,rm,mkdir} from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import {chromium} from 'playwright-core'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'
import {openCaptainMap} from './fixtures/captain-map.mjs'
import {forecastBook} from '../world/league-estate-trial.mjs'
import {PERIOD,tick} from '../world/engine.mjs'

const baseline=process.argv.includes('--baseline')
const storage=await mkdtemp(path.join(os.tmpdir(),'crownreach-settlement-return-'))
const cookies=[],orders=[{to:9,effort:1},{to:24,effort:1}],errors=[],posts=[]
let game,browser
async function request(cookie,url='/state',body){
  const res=await game.dispatch(url,{method:body?'POST':'GET',headers:{cookie,origin:playOrigin,'content-type':'application/json'},body:body&&JSON.stringify(body)})
  assert.ok(res.ok,await res.clone().text());return res.json()
}
try{
  game=await openPackagedGame({storage})
  for(const [name,charter] of [['Tern Survey','crown'],['Rook Wharf','merchant']]){
    const cookie=await game.captain(name)
    await request(cookie,'/found',{name,path:charter,...(charter==='merchant'?{mooring:0}:{})})
    cookies.push(cookie)
  }
  const {w}=forecastBook();tick(w)
  w.due=Date.now()+PERIOD
  await game.coast.prepare('UPDATE preview_sea SET state=?,revision=revision+1 WHERE id=1').bind(JSON.stringify(w)).run()
  for(const [i,cookie] of cookies.entries()){
    const peer=cookies[1-i],before=await request(peer)
    await request(cookie,'/orders',{tide:22,policy:'harvest',order:orders[i]})
    assert.deepEqual(await request(peer),before)
  }
  await game.close();game=null
  game=await openPackagedGame({storage,first:false})
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe'})
  for(const [i,cookie] of cookies.entries()){
    const v=await request(cookie)
    assert.deepEqual(v.me.order,orders[i])
    const granary=v.houses.sites.find(h=>h.tile===36)
    assert.equal(v.kingdoms[granary.keeper].name,'Heather League')
    assert.equal(granary.stock,undefined)
    const p=await openCaptainMap(browser,()=>game,cookie,Boolean(i),errors)
    p.on('request',r=>{if(r.method()==='POST')posts.push(r.url())})
    const use=b=>i?b.tap():b.press('Enter')
    assert.equal(await p.locator('#paper-chart').isVisible(),false)
    assert.equal(await p.locator('#deck-stores').innerText(),String(v.me.stores))
    const filed=p.locator('#deck-filed')
    assert.match(await filed.getAttribute('aria-label'),/filed for tide 23/i)
    await use(filed)
    assert.match(await p.locator('#deck-action').innerText(),/Withdraw order/)
    assert.match(await p.locator('#deck-caption').innerText(),i?/C3/:/C2/)
    await use(p.locator('#deck-nav'))
    const options=p.locator('#footing-choices')
    const handover=options.getByRole('button',{name:/Inspect Alder Weald.*Pearl Company took C4 · T22/})
    if(i){
      const out='outputs/settled-world-return';await mkdir(out,{recursive:true})
      await p.screenshot({path:out+'/'+(baseline?'before':'after')+'.png'})
    }
    if(baseline)assert.equal(await handover.count(),0)
    else{
      assert.equal(await handover.count(),1)
      if(!i)assert.ok(await p.locator('#deck-nav').evaluate(b=>b===document.activeElement))
      await use(handover)
      assert.match(await p.locator('#deck-detail').innerText(),/Pearl Company.*Rook Wharf.*T22/)
      await use(p.locator('#deck-view'))
      assert.match(await p.locator('#paper-chart option:checked').textContent(),/C4.*Pearl Company.*Rook Wharf.*T22/)
      await use(p.locator('#deck-view'))
    }
    if(!await p.locator('#deck-march').isVisible())await use(p.locator('#region-index'))
    await use(p.locator('#deck-march'))
    const yard=await p.locator('#march-slip').innerText()
    assert.match(yard,/Red Notch\s+T26 · Dust \+1/)
    assert.match(yard,/Sirocco Slip\s+T26 · By sea/)
    await use(p.locator('#deck-view'))
    const report=await p.locator('#paper-chart [data-inspect=pass]').getAttribute('title')
    assert.match(report,/waits 1 tide for the dust/)
    assert.match(report,/ridge T26 \/ barge T26/)
    console.log(v.me.name,v.me.stores+' stores; own landing pending; '+report)
    assert.deepEqual((await request(cookie)).me.order,orders[i])
    if(i&&!baseline){
      await use(p.locator('#deck-view'))
      await use(p.locator('#deck-nav'))
      await handover.waitFor()
      for(let tide=23;tide<=26;tide++){
        await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-100).run()
        assert.equal((await request(cookie)).tide,tide)
      }
      await use(p.locator('#deck-refresh'))
      await p.locator('#deck-age').getByText('Tide 26',{exact:true}).waitFor()
      assert.equal(await handover.count(),0)
    }
    await p.context().close()
  }
  assert.deepEqual(posts,[]);assert.deepEqual(errors,[])
}finally{try{await browser?.close()}finally{try{await game?.close()}finally{await rm(storage,{recursive:true,force:true,maxRetries:4,retryDelay:150})}}}

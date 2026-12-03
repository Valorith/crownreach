import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {openCaptainMap} from './fixtures/captain-map.mjs'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'
import {forecastBook} from '../world/league-estate-trial.mjs'
import {PERIOD} from '../world/engine.mjs'

const baseline=process.argv.includes('--baseline'),output='outputs/pearl-at-alder'
const game=await openPackagedGame(),cookies=[],errors=[],writes=[]
let browser
async function request(cookie,path='/state',body){
  const response=await game.dispatch(path,{method:body?'POST':'GET',headers:{cookie,origin:playOrigin,'content-type':'application/json'},body:body&&JSON.stringify(body)})
  assert.ok(response.ok,await response.clone().text())
  return response.json()
}
async function visit(i){
  const page=await openCaptainMap(browser,()=>game,cookies[i],Boolean(i),errors)
  page.on('request',r=>{if(r.method()==='POST')writes.push(r.url())})
  const swap=page.locator('#deck-view'),chart=page.locator('#paper-chart')
  const use=button=>i?button.tap():button.press('Enter')
  await use(swap)
  if(i)await chart.locator('[data-place="tile-35"]').tap()
  else{
    const select=chart.locator('select')
    await select.focus();await select.press('Home')
    for(let n=0;n<=35;n++)await select.press('ArrowDown')
  }
  assert.equal(await chart.locator('select').inputValue(),'tile-35')
  const label=await chart.locator('option:checked').textContent()
  await use(swap)
  await page.locator('#deck-name').getByText(/Alder Weald/).waitFor()
  return {page,label,detail:await page.locator('#deck-detail').textContent()}
}
try{
  await mkdir(output,{recursive:true})
  for(const [name,path] of [['Tern Survey','crown'],['Rook Wharf','merchant']]){
    const cookie=await game.captain(name)
    await request(cookie,'/found',{name,path,...(path==='merchant'?{mooring:0}:{})})
    cookies.push(cookie)
  }
  const {w}=forecastBook()
  w.due=Date.now()+PERIOD
  await game.coast.prepare('UPDATE preview_sea SET state=?,revision=revision+1 WHERE id=1').bind(JSON.stringify(w)).run()
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe'})
  for(const i of [0,1]){
    const {page,label}=await visit(i)
    assert.doesNotMatch(label,/Pearl Company/)
    await page.context().close()
  }
  const otherBefore=await request(cookies[1])
  const filed=await request(cookies[0],'/orders',{tide:21,policy:'harvest',order:{to:9,effort:1}})
  assert.equal(filed.me.order.to,9)
  assert.deepEqual(await request(cookies[1]),otherBefore)
  for(const tide of [22,23]){
    await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-100).run()
    const v=await request(cookies[0]);assert.equal(v.tide,tide)
    assert.equal(v.owners[35],3)
    assert.ok(v.journal.find(e=>e.tide===22).events.some(e=>e.kind==='claim'&&e.tile===35&&e.seat===3))
  }
  for(const i of [0,1]){
    const {page,label,detail}=await visit(i)
    for(const text of [label,detail]){
      assert.match(text,/Pearl Company/)
      if(baseline)assert.doesNotMatch(text,/T22/)
      else assert.match(text,/took control from Rook Wharf · T22/i)
    }
    const v=await request(cookies[i])
    for(const k of v.kingdoms.filter(k=>k&&k.seat!==v.me.seat)){
      for(const field of ['stores','order','supplied','watchAt'])assert.ok(!(field in k))
    }
    if(i)await page.screenshot({path:output+'/'+(baseline?'before':'after')+'.png'})
    console.log(i?'Touch':'Keyboard',label,detail)
    await page.context().close()
  }
  assert.deepEqual(errors,[]);assert.deepEqual(writes,[])
}finally{try{await browser?.close()}finally{await game.close()}}

import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'
import {openCaptainMap} from './fixtures/captain-map.mjs'

const baseline=process.argv.includes('--baseline'),capture=process.argv.includes('--capture')
const out='outputs/rainward-receiver',errors=[]
const game=await openPackagedGame()
let browser
try{
  const cookie=await game.captain('North')
  async function request(route,body){
    const r=await game.dispatch(route,{method:body?'POST':'GET',headers:{cookie,origin:playOrigin,'content-type':'application/json'},body:body&&JSON.stringify(body)})
    assert.ok(r.ok,await r.clone().text());return r.json()
  }
  async function settle(){
    await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-100).run()
    return request('/state')
  }
  await request('/found',{name:'Plait Ferry',path:'merchant',mooring:0})
  await request('/orders',{tide:4,policy:'harvest',order:{type:'braid',region:'rainward',pattern:'quick',site:'plait'}})
  await settle()
  await request('/orders',{tide:5,policy:'harvest',order:{type:'braid-ship',region:'rainward',course:'seine'}})
  const aboard=await settle()
  assert.deepEqual([aboard.interregions.own.cargo.at,aboard.interregions.own.cargo.course],['plait','seine'])
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe'})
  for(const phone of [false,true]){
    const page=await openCaptainMap(browser,()=>game,cookie,phone,errors)
    const press=b=>phone?b.tap():b.press('Enter')
    if(!await page.locator('#deck-jungle').isVisible())await press(page.locator('#region-index'))
    await press(page.locator('#deck-jungle'))
    const manifest=page.locator('#jungle-slip .loom-manifest')
    await press(manifest.locator('.parcel-inspect'))
    const button=baseline?manifest.locator('.parcel-rack'):manifest.getByRole('button',{name:'Visit Marsh Net Loft, cargo due tide 8'})
    const label=await button.innerText()
    if(phone){
      const rack=await manifest.locator('.parcel-rack').boundingBox()
      assert.ok(rack&&rack.height>=44)
      if(!baseline)assert.ok(rack.height<=48,'the secondary rack label fits one row')
      console.log('Public rack control height',rack.height,'CSS px')
    }
    if(capture&&phone){
      await mkdir(out,{recursive:true})
      await page.screenshot({path:out+'/'+(baseline?'before':'after')+'-390.png'})
    }
    await press(button)
    const title=await page.locator('#deck-name').innerText()
    console.log(phone?'390px touch':'desktop keyboard',label.replaceAll('\n',' '),'->',title)
    assert.equal(title,baseline?'Alder Rope Stage':'Marsh Net Loft')
    if(!baseline&&!phone)assert.ok(await page.locator('#deck-name').evaluate(el=>document.activeElement===el))
    if(!baseline){
      await press(page.locator('#region-index'))
      await press(page.locator('#deck-jungle'))
      if(await manifest.locator('.parcel-inspect').getAttribute('aria-expanded')!=='true')await press(manifest.locator('.parcel-inspect'))
      await press(manifest.getByRole('button',{name:'Inspect Alder repair rack · 2 free'}))
      assert.equal(await page.locator('#deck-name').innerText(),'Alder Rope Stage')
    }
    assert.deepEqual(await request('/state'),aboard)
    await page.context().close()
  }
  await settle();const arrived=await settle()
  assert.deepEqual([arrived.interregions.own.reedReceipt.course,arrived.interregions.own.credit,arrived.interregions.winter.nets],['seine',1,1])
  assert.deepEqual(errors,[])
}finally{try{await browser?.close()}finally{await game.close()}}

import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'
import {openMapInContext} from './fixtures/captain-map.mjs'

const baseline=process.argv.includes('--baseline'),game=await openPackagedGame(),crews=[],errors=[]
let browser
async function read(cookie,path='/state',body){
  const res=await game.dispatch(path,{method:body?'POST':'GET',headers:{cookie,origin:playOrigin,'content-type':'application/json'},body:body&&JSON.stringify(body)})
  assert.ok(res.ok,await res.clone().text());return res.json()
}
async function tide(n){
  await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-100).run()
  const v=await read(crews[0].cookie);assert.equal(v.tide,n)
  return v
}
try{
  for(const [name,source,course] of [['Station crew','frost','runners'],['Strand crew','drift','cutter']]){
    const cookie=await game.captain(name)
    await read(cookie,'/found',{name,path:'merchant'})
    crews.push({cookie,source,course})
  }
  for(let n=5;n<=15;n++)await tide(n)
  const previous=(await read(crews[0].cookie)).interregions.winter
  assert.deepEqual([previous.courses.runners.held,previous.courses.runners.tide,previous.courses.cutter.tide],[0,18,19])
  await tide(16)
  const {interregions:{winter:m}}=await read(crews[0].cookie)
  assert.deepEqual([m.stock.frost,m.stock.drift,m.berths,m.nets],[2,2,2,4])
  const stores=await Promise.all(crews.map(async c=>(await read(c.cookie)).me.stores))
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe'})
  for(const [i,crew] of crews.entries()){
    const phone=i===0,ctx=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1120,height:760},hasTouch:phone,reducedMotion:'reduce'})
    crew.ctx=ctx
    const posts=[],page=await openMapInContext(ctx,()=>game,crew.cookie,errors)
    crew.page=page;crew.posts=posts
    page.on('request',r=>{if(r.method()==='POST')posts.push(new URL(r.url()).pathname)})
    const use=b=>phone?b.tap():b.press('Enter')
    const yard=page.locator('#winter-slip'),lanes=yard.locator('.winter-courses')
    if(!await page.locator('#deck-winter').isVisible())await use(page.locator('#region-index'))
    await use(page.locator('#deck-winter'))
    if(i)await use(yard.getByRole('button',{name:'Visit Amber Strand'}))
    await lanes.waitFor()
    if(!baseline)assert.match(await yard.locator('.winter-status').innerText(),/Stock 1 keg for net dressing · 4 nets on hand/)
    if(phone){
      await mkdir('outputs/blue-gate-supplies',{recursive:true})
      await page.screenshot({path:'outputs/blue-gate-supplies/'+(baseline?'before':'after')+'-390.png'})
    }
    const gate=yard.getByRole('button',{name:'Compare ice road and lee cutter at Blue Gate'})
    await use(gate)
    assert.equal(await page.locator('#coast-canvas').getAttribute('data-ice-road'),'last-ice')
    const compare=yard.locator('.ice-comparison')
    await use(compare.getByRole('button',{name:'Ice runners arrives tide 24'}))
    assert.match(await compare.innerText(),/Wait 5 tides.*cross T23/)
    await use(compare.getByRole('button',{name:'Lee cutter arrives tide 20'}))
    assert.match(await compare.innerText(),/Via Bell Skerry/)
    await use(compare.locator('.gate-yard'))
    await use(lanes.getByRole('button',{name:crew.course==='runners'?/Ice runners/:/Lee cutter/}))
    const neighbor=crews[1-i],privateBefore=(await read(neighbor.cookie)).interregions
    assert.deepEqual(posts,[])
    await use(yard.locator('.winter-file'))
    const slip=yard.locator('.regional-booking')
    await slip.waitFor()
    const terms=await slip.innerText()
    assert.match(terms,phone?/Ice wait \+5/:/Lee passage/)
    assert.match(terms,phone?/1 store/:/no stores/)
    if(!baseline)assert.match(terms,/Stock 1 keg for net dressing · 4 nets on hand/)
    assert.deepEqual(posts,[])
    await use(slip.locator('.booking-confirm'))
    await yard.getByText('Withdraw pitch run',{exact:true}).waitFor()
    assert.deepEqual((await read(neighbor.cookie)).interregions,privateBefore)
  }
  for(let n=17;n<=25;n++){
    const first=await tide(n),second=await read(crews[1].cookie)
    const a=first.interregions.own,b=second.interregions.own,w=first.interregions.winter
    assert.equal(w.nets,4)
    if(n===17){assert.deepEqual([a.cargo?.course,b.cargo?.course],['runners','cutter']);console.log('Stores at booking and loading',stores,[first.me.stores,second.me.stores]);assert.equal(w.berths,0)}
    if(n===18){
      assert.equal(a.winterReceipt.result,'held');assert.equal(b.cargo.at,'steps')
      for(const c of crews){
        await c.page.locator('#deck-refresh').press('Enter')
        await c.page.locator('#deck-age').getByText('Tide 18',{exact:true}).waitFor()
        await c.page.locator('#coast-canvas[data-ice-road=broken]').waitFor()
      }
      await crews[0].page.locator('#coast-canvas[data-winter-travel=held]').waitFor()
    }
    if(n===19)assert.equal(b.cargo.at,'skerry')
    if(n===20){assert.equal(b.winterReceipt.tide,n);assert.equal(w.pitch,1)}
    if(n===23)assert.equal(a.cargo.at,'gate')
    if(n===25){
      assert.deepEqual([a.winterReceipt.tide,a.winterReceipt.amount,b.winterReceipt.tide,b.winterReceipt.amount],[24,2+m.catchShare,20,1+m.catchShare])
      assert.deepEqual([w.pitch,w.nets,w.extraCatch],[2,4,0])
      assert.deepEqual([a.credit,b.credit],[2+m.catchShare,1+m.catchShare])
    }
  }
  const phone=crews[0].page
  await phone.locator('#deck-refresh').tap();await phone.locator('#deck-age').getByText('Tide 25',{exact:true}).waitFor()
  await phone.locator('#deck-view').tap();await phone.locator('#paper-chart select').selectOption('loft')
  await phone.locator('#deck-view').tap()
  await phone.locator('#berth-slip .berth-key').tap()
  const stock=await phone.locator('#berth-slip .loft-terms').innerText()
  assert.match(stock,/2 kegs/);assert.match(stock,/4 nets/);assert.match(stock,/0 extra catches/)
  for(const crew of crews)assert.deepEqual(crew.posts,['/orders'])
  console.log('Cutter paid T20; sled held T18–22 and paid T24. T25 loft: two kegs, four nets, zero extra catches. One filing per captain.')
  assert.deepEqual(errors,[])
}finally{
  for(const crew of crews)await crew.ctx?.close()
  await browser?.close();await game.close()
}

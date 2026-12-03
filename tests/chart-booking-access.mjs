import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'
import {openMapInContext} from './fixtures/captain-map.mjs'

const baseline=process.argv.includes('--baseline'),game=await openPackagedGame(),errors=[]
const chrome=process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe'

async function request(cookie,url,body){
  const res=await game.dispatch(url,{method:body?'POST':'GET',headers:{cookie,origin:playOrigin,'content-type':'application/json'},body:body&&JSON.stringify(body)})
  const data=await res.json();assert.ok(res.ok,data.error);return data
}
async function tabTo(page,target){
  await target.waitFor()
  for(let i=0;i<100;i++){
    if(await target.evaluate(el=>el===document.activeElement))return
    await page.keyboard.press('Tab')
  }
  throw Error('Tab could not reach '+target)
}
async function check(mode,cookie){
  const touch=mode==='touch',paper=mode.startsWith('paper'),narrow=touch||mode==='paper-390',zoom=mode==='zoom'
  const ctx=await chromium.launchPersistentContext('',{executablePath:chrome,viewport:narrow?{width:390,height:844}:null,hasTouch:touch,
    reducedMotion:'reduce',args:['--window-size=1280,850',...(paper?['--disable-webgl']:[])]})
  try{
    const initial=await ctx.pages()[0].evaluate(()=>({width:innerWidth,dpr:devicePixelRatio}))
    if(zoom){
      const settings=await ctx.newPage();await settings.goto('chrome://settings/appearance')
      await settings.locator('#zoomLevel').selectOption({label:'200%'})
      await settings.close()
    }
    const page=await openMapInContext(ctx,()=>game,cookie,errors,paper?'#paper-fallback':'.bridge-ready')
    let filings=0
    page.on('request',req=>{if(req.method()==='POST'&&new URL(req.url()).pathname==='/orders')filings++})
    const display=await page.evaluate(()=>({width:innerWidth,height:innerHeight,dpr:devicePixelRatio,content:document.documentElement.scrollWidth}))
    if(zoom){assert.ok(display.dpr/initial.dpr>1.99);assert.ok(display.width<=initial.width*.51)}
    assert.ok(display.content<=display.width)
    const use=async target=>{if(touch)await target.tap();else{await tabTo(page,target);await page.keyboard.press('Enter')}}
    const chart=page.locator('#paper-chart'),switcher=page.locator('#deck-view'),site=chart.locator('button[data-inspect=frost]')
    const desk=page.locator('#winter-slip'),offer=desk.locator('.winter-file'),seal=desk.locator('.booking-confirm'),heading=page.locator('#deck-name')
    const who=()=>page.evaluate(()=>document.activeElement.id||document.activeElement.dataset.inspect||document.activeElement.tagName)
    await use(page.locator(paper?'#paper-fallback':'#deck-view'))
    await chart.getByRole('button',{name:/Inspect Red Notch.*waits.*dust/i}).waitFor()
    await chart.getByRole('button',{name:/Inspect.*Marsh net boat already booked/i}).waitFor()
    await use(site);await heading.getByText('Cairnwick Station',{exact:true}).waitFor()
    assert.equal(await chart.locator('select').inputValue(),'frost')
    if(!paper)await chart.waitFor({state:'hidden'})
    const entry=await who()
    if(!baseline&&!touch)assert.equal(entry,'deck-name','focus follows landmark inspection')
    await use(offer);await seal.waitFor();assert.ok(await seal.evaluate(b=>b===document.activeElement))
    assert.ok(await seal.evaluate(b=>{const r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}),'confirmation is visible and reachable')
    await page.keyboard.press('Escape');assert.ok(await offer.evaluate(b=>b===document.activeElement))
    assert.equal((await request(cookie,'/state')).me.order,null)
    await use(offer);await use(seal);await offer.getByText('Withdraw pitch run').waitFor()
    assert.equal((await request(cookie,'/state')).me.order.type,'winter-run')
    if(!paper){
      await use(switcher);assert.equal(await chart.locator('select').inputValue(),'frost')
      await offer.getByText('Withdraw pitch run').waitFor()
      await use(switcher);assert.equal(await heading.innerText(),'Cairnwick Station')
    }
    await use(offer);await offer.getByText('Withdraw pitch run').waitFor({state:'hidden'})
    assert.equal((await request(cookie,'/state')).me.order,null)
    await use(page.locator('#deck-close'));await page.locator('#deck-context').waitFor({state:'hidden'})
    const exit=await who()
    assert.equal(filings,2,'only deliberate booking and withdrawal submit')
    console.log(mode,display,'inspect',entry,'close',exit)
    if(!baseline){
      assert.equal(exit,paper?'frost':'coast-canvas')
      if(paper){
        const marker=await site.evaluate(b=>{
          const r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,front=document.elementFromPoint(x,y)
          return {x,y,visible:b.contains(front),front:front?.outerHTML.slice(0,100),scroll:b.closest('.paper-scroll').scrollLeft}
        })
        assert.ok(marker.visible,'restored chart mark '+JSON.stringify(marker))
        const places=chart.locator('select')
        await tabTo(page,places);await page.keyboard.press('End')
        await page.locator('#deck-context').waitFor()
        await use(page.locator('#deck-close'));assert.ok(await places.evaluate(b=>b===document.activeElement),'indexed visits return to the index')
      }
    }
  }finally{await ctx.close()}
}
try{
  const weaver=await game.captain('Weaver'),reader=await game.captain('Reader')
  for(const [i,cookie] of [weaver,reader].entries())await request(cookie,'/found',{path:'merchant',name:i?'Cairn Pilot':'Sedge Pilot',mooring:i?4:0})
  for(const [tide,order] of [[4,{type:'braid',region:'rainward',pattern:'quick',site:'loom'}],[5,{type:'braid-ship',region:'rainward',course:'seine'}]]){
    await request(weaver,'/orders',{tide,policy:'harvest',order})
    await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-100).run()
    assert.equal((await request(reader,'/state')).tide,tide+1)
  }
  for(const mode of ['paper','paper-390','zoom','touch'])await check(mode,reader)
  assert.deepEqual(errors,[])
}finally{await game.close()}

import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {openMapInContext} from './fixtures/captain-map.mjs'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'

const output='outputs/relay-landings/'+(process.argv.includes('--before')?'before':'after')
const game=await openPackagedGame(),errors=[]
let browser
try{
  await mkdir(output,{recursive:true})
  const captains=await Promise.all(['Canebrake','North Quay'].map(name=>game.captain(name)))
  async function request(i,route='/state',body){
    const res=await game.dispatch(route,{method:body?'POST':'GET',headers:{cookie:captains[i],origin:playOrigin,'content-type':'application/json'},body:body&&JSON.stringify(body)})
    assert.ok(res.ok,await res.clone().text());return res.json()
  }
  for(const i of [0,1])await request(i,'/found',{name:i?'North Quay':'Canebrake',path:'merchant',mooring:i?4:0})
  const advance=async()=>{
    await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-100).run()
    return request(0)
  }
  await request(0,'/orders',{tide:4,policy:'harvest',order:{type:'braid',region:'rainward',pattern:'quick',site:'plait'}})
  await advance()
  await request(0,'/orders',{tide:5,policy:'harvest',order:{type:'braid-ship',region:'rainward',course:'seine'}})
  await advance()
  const atBend=await advance()
  assert.equal(atBend.interregions.own.cargo.at,'bend')
  assert.equal((await request(1)).interregions.own.cargo,null)
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe'})
  for(const phone of [false,true]){
    const ctx=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1120,height:760},hasTouch:phone,reducedMotion:'reduce'})
    try{
      await ctx.addInitScript(()=>{
        window.__THREE_DEVTOOLS__=new EventTarget()
        window.__THREE_DEVTOOLS__.addEventListener('observe',({detail:r})=>{
          if(!r.isWebGLRenderer)return
          const draw=r.render
          r.render=function(scene,camera){
            const result=draw.call(this,scene,camera)
            if(camera.isOrthographicCamera)window.viewSample={span:camera.top-camera.bottom,position:camera.position.toArray(),calls:r.info.render.calls,triangles:r.info.render.triangles}
            return result
          }
        })
      })
      const page=await openMapInContext(ctx,()=>game,captains[Number(phone)],errors)
      const act=b=>phone?b.tap():b.press('Enter'),writes=[]
      page.on('request',r=>{if(r.method()==='POST')writes.push(new URL(r.url()).pathname)})
      for(const [site,name] of [['frost','Cairnwick Station'],['bend','Kingfisher Bend']]){
        await act(page.locator('#deck-view'))
        await act(page.locator('#paper-chart [data-inspect="'+site+'"]'))
        await page.locator('#deck-name').getByText(name,{exact:true}).waitFor()
        await act(page.locator('#deck-close'))
        for(const scale of ['normal','wide']){
          if(scale==='wide')await act(page.locator('#deck-wide'))
          await page.waitForTimeout(550)
          const sample=await page.evaluate(()=>window.viewSample)
          assert.ok(sample?.calls>0)
          console.log(phone?'390px':'desktop',site,scale,JSON.stringify(sample))
          if(!phone||site==='bend'&&scale==='normal')await page.screenshot({path:output+'/'+site+'-'+scale+(phone?'-390':'')+'.png'})
          const c=page.locator('#coast-canvas'),frames=await c.getAttribute('data-draws')
          await page.waitForTimeout(250)
          assert.equal(await c.getAttribute('data-draws'),frames)
          if(phone&&site==='bend'&&scale==='normal'){
            await page.touchscreen.tap(195,278)
            await page.locator('#deck-name').getByText(name,{exact:true}).waitFor()
            await act(page.locator('#deck-close'))
          }
        }
        await act(page.locator('#deck-wide'))
      }
      assert.deepEqual(writes,[])
    }finally{await ctx.close()}
  }
  const sold=await advance()
  assert.equal(sold.interregions.own.reedReceipt.course,'seine')
  assert.equal(sold.interregions.own.credit,1)
  assert.deepEqual(errors,[])
}finally{try{await browser?.close()}finally{await game.close()}}

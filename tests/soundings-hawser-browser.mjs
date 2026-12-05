// An actual sealed commission, then a detached replay of the existing braid and freight resolution.
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {fixture,captain,origin,migration} from './fixtures/site-world.mjs'
import {chart,setOrders} from '../world/engine.mjs'
import {settleJungle} from '../world/jungle-economy.mjs'
import {nextMoves} from '../world/homecoming.mjs'
import {drawCordCradle} from '../world/cord-cradle.js'
import {observeBoard} from './fixtures/fleet-portraits.mjs'

const out='outputs/fieldworks-08';mkdirSync(out,{recursive:true})
const f=fixture({legacy:false}),errors=[]
let browser
try{
  f.migrate();f.sql.exec(migration('0004_harbour_register.sql'))
  const owner=captain(f),other=captain(f)
  for(const [capt,name] of [[owner,'Bend carrier'],[other,'Neighbour']]){
    await capt.login(name)
    assert.equal((await capt.request('/found',{name,path:'merchant',mooring:0})).status,201)
  }
  const read=async p=>(await p.request('/state')).json()
  const start=await read(owner),neighbour=await read(other),t=start.tide,seat=start.me.seat
  const commission={type:'braid',region:'rainward',site:'plait',pattern:'quick'}
  assert.equal((await owner.request('/orders',{order:commission,tide:t,policy:'harvest'})).status,200)
  assert.deepEqual((await read(owner)).me.order,commission);assert.equal((await read(other)).me.order,null)
  const saved=()=>f.sql.prepare('SELECT state FROM crw_sea').get().state
  const sealed=saved(),copy=JSON.parse(sealed),crowns=copy.kingdoms.filter(Boolean)
  settleJungle(copy,crowns,t+1)
  setOrders({...copy,tide:t+1},seat,{tide:t+1,policy:'harvest',order:{type:'braid-ship',region:'rainward',course:'seine'}})
  const view=(when,who)=>{
    const v=structuredClone(chart({...copy,tide:when},who))
    return {...v,homecoming:null,nextMoves:nextMoves(v,null)}
  }
  settleJungle(copy,crowns,t+2);settleJungle(copy,crowns,t+3)
  const aboard=view(t+3,seat),peer=view(t+3,neighbour.me.seat)
  assert.deepEqual([aboard.interregions.own.cargo.good,aboard.interregions.own.cargo.at,aboard.interregions.own.cargo.coils],['raincord','bend',1])
  assert.equal(peer.interregions.own.cargo,null)
  settleJungle(copy,crowns,t+4)
  const landed=view(t+4,seat)
  assert.equal(landed.interregions.own.cargo,null)
  assert.equal(landed.interregions.own.reedReceipt.result,'delivered')
  assert.equal(landed.interregions.own.credit,1)
  assert.equal(landed.interregions.winter.nets,aboard.interregions.winter.nets+1)
  const hull=[];drawCordCradle({tri(a,b,c){hull.push(...a,...b,...c)}})
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args:['--disable-background-networking','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
  for(const width of [1120,390]){
    const ctx=await browser.newContext({viewport:{width,height:width===390?844:740},hasTouch:width===390,reducedMotion:'reduce',serviceWorkers:'block'})
    try{
      let projection=aboard
      await ctx.addInitScript(observeBoard)
      await ctx.route('**/*',async route=>{
        const req=route.request(),url=new URL(req.url())
        assert.equal(url.origin,origin);assert.equal(req.method(),'GET');assert.ok(!url.pathname.startsWith('/catalog'))
        if(url.pathname==='/state')return route.fulfill({contentType:'application/json',json:projection})
        const res=await (projection===peer?other:owner).request(url.pathname+url.search)
        return route.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:Buffer.from(await res.arrayBuffer())})
      })
      const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message))
      const act=b=>width===390?b.tap():b.press('Enter')
      for(const frame of [aboard,peer,landed]){
        projection=frame;await page.goto(origin);await page.locator('body.bridge-ready #coast-canvas:visible').waitFor()
        await act(page.locator('#deck-view'))
        await act(page.locator('#paper-chart [data-inspect="bend"]'))
        await page.locator('#deck-name').getByText('Kingfisher Bend',{exact:true}).waitFor()
        await act(page.locator('#deck-close'))
        await page.waitForFunction(()=>window.proofScene?.scene)
        const observed=await page.evaluate(coords=>{
          const {scene,camera}=window.proofScene
          return scene.children.filter(m=>{
            const points=m.geometry?.attributes.position
            return m.userData.paddle&&points?.count*3>=coords.length&&coords.every((n,i)=>Math.abs(n-points.array[i])<1e-5)
          }).map(m=>({at:m.userData.regionNode,triangles:m.geometry.attributes.position.count/3,visible:m.visible,span:camera.top-camera.bottom}))
        },hull)
        if(frame===aboard){
          assert.equal(observed.length,1);assert.equal(observed[0].at,'bend');assert.ok(observed[0].visible)
          await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
          await page.screenshot({path:out+'/hawser-'+width+'.png'})
          console.log(width+'px owner at Kingfisher Bend',observed[0])
        }else assert.equal(observed.length,0)
      }
    }finally{await ctx.close()}
  }
  assert.deepEqual(errors,[]);assert.equal(copy.due,JSON.parse(sealed).due);assert.equal(saved(),sealed)
  console.log('One sealed commission. Detached legal freight dispatch: one coil at bend, one credit on delivery, one additional public net. Reopened owner and observer views correct; zero projection writes.')
}finally{await browser?.close();f.close()}

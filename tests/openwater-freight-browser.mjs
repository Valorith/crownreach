// File a legal voyage in the packaged Worker. Replay its ordinary cargo resolver on a detached copy.
// Sealed storage and every deadline remain unchanged during the visual checks.
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {fixture,captain,origin,migration} from './fixtures/site-world.mjs'
import {chart} from '../world/engine.mjs'
import {nextMoves} from '../world/homecoming.mjs'
import {moveRegionalCargo} from '../world/regional-trade.mjs'
import {drawSaltSling} from '../world/openwater-freight.js'

const out='outputs/fieldworks-06'
mkdirSync(out,{recursive:true})
const f=fixture({legacy:false}),errors=[]
let browser
function vertices(laden){
  let result=0
  drawSaltSling({tri(){result+=3}},laden)
  return result
}
async function checkShortcuts(page,width){
  const measure=()=>page.evaluate(()=>{
    const rect=id=>{
      const r=document.getElementById(id).getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2
      return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,x,y,hit:document.elementFromPoint(x,y)?.closest('button')?.id}
    }
    const cargo=rect('deck-filed'),purse=rect('deck-purse')
    const overlap=Math.max(0,Math.min(cargo.right,purse.right)-Math.max(cargo.left,purse.left))*Math.max(0,Math.min(cargo.bottom,purse.bottom)-Math.max(cargo.top,purse.top))
    return {cargo,purse,overlap}
  })
  const layout=await measure()
  console.log('Shortcut hitboxes',JSON.stringify({width,...layout}))
  assert.equal(layout.overlap,0)
  assert.equal(layout.cargo.hit,'deck-filed');assert.equal(layout.purse.hit,'deck-purse')
  for(const [id,key,title] of [['deck-filed','cargo','Sirocco Slip'],['deck-purse','purse','Harbour bearings']]){
    const modes=width>600?['mouse','keyboard']:['touch']
    for(const mode of modes){
      const rect=(await measure())[key]
      assert.equal(rect.hit,id)
      if(mode==='mouse')await page.mouse.click(rect.x,rect.y)
      else if(mode==='touch')await page.touchscreen.tap(rect.x,rect.y)
      else await page.locator('#'+id).press('Enter')
      await page.getByRole('heading',{name:title,exact:true}).waitFor()
      if(key==='purse')assert.ok(await page.locator('#tile-store').evaluate(el=>el.open))
      const close=page.locator('#deck-close')
      if(mode==='touch')await close.tap()
      else if(mode==='mouse')await close.click()
      else await close.press('Enter')
    }
  }
}
const loadedVerts=vertices(true),emptyVerts=vertices(false)
assert.ok(loadedVerts>emptyVerts)
try{
  f.migrate();f.sql.exec(migration('0004_harbour_register.sql'))
  const owner=captain(f),other=captain(f)
  for(const [p,id] of [[owner,'Ochre carrier'],[other,'Coast neighbor']]){
    await p.login(id)
    assert.equal((await p.request('/found',{name:id,path:'merchant',mooring:0})).status,201)
  }
  const read=async p=>(await p.request('/state')).json()
  const [initial,neighbor]=await Promise.all([read(owner),read(other)])
  const saved=()=>f.sql.prepare('SELECT state FROM crw_sea').get().state
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args:['--disable-background-networking','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
  let sealed,loaded,sold,peer
  for(const width of [1120,390,360]){
    const ctx=await browser.newContext({viewport:{width,height:width<=390?844:740},hasTouch:width<=390,reducedMotion:'reduce',serviceWorkers:'block'})
    try{
      const page=await ctx.newPage(),writes=[]
      page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(e.message))
      await page.addInitScript(vertexCount=>{
        const gl=WebGL2RenderingContext.prototype,draw=gl.drawArrays
        window.meshSizes=new Set()
        gl.drawArrays=function(mode,start,count){
          if(mode===this.TRIANGLES)window.meshSizes.add(count)
          if(mode===this.TRIANGLES&&count===vertexCount&&this.getParameter(this.FRAMEBUFFER_BINDING)===null){
            const program=this.getParameter(this.CURRENT_PROGRAM)
            const matrix=name=>{const at=this.getUniformLocation(program,name);return at&&this.getUniform(program,at)}
            const mv=matrix('modelViewMatrix'),pr=matrix('projectionMatrix')
            if(mv&&pr){
              // Project a point on the actual front sack to locate the rendered craft; dispatch a real tap separately.
              const mul=(m,p)=>[0,1,2,3].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i]*p[3])
              const v=mul(pr,mul(mv,[.216,.245,.008,1])),r=this.canvas.getBoundingClientRect()
              window.saltPick={x:r.x+(v[0]/v[3]+1)*r.width/2,y:r.y+(1-v[1]/v[3])*r.height/2}
            }
          }
          return draw.call(this,mode,start,count)
        }
      },loadedVerts)
      let projection,reader=owner
      await ctx.route('**/*',async route=>{
        const req=route.request(),url=new URL(req.url())
        assert.equal(url.origin,origin)
        if(req.method()==='POST'){
          assert.equal(projection,undefined);assert.equal(url.pathname,'/orders')
          writes.push(url.pathname)
        }else assert.equal(req.method(),'GET')
        if(url.pathname==='/state'&&projection)return route.fulfill({contentType:'application/json',json:projection})
        const res=await reader.request(url.pathname+url.search,req.method()==='POST'?req.postDataJSON():undefined)
        return route.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:Buffer.from(await res.arrayBuffer())})
      })
      const use=b=>width<=390?b.tap():b.press('Enter')
      const open=async()=>{await page.goto(origin);await page.locator('body.bridge-ready #coast-canvas:visible').waitFor()}
      if(width===1120){
        await open()
        await use(page.locator('#deck-view'))
        await page.getByLabel('Select a place on the strategic map').selectOption('rose')
        await use(page.locator('#deck-view'))
        const desk=page.locator('#march-slip')
        await use(desk.getByRole('button',{name:/^Well & barge/}))
        const seal=desk.locator('.march-file')
        if(!(await seal.getAttribute('aria-label'))?.startsWith('Confirm'))await use(seal)
        assert.deepEqual(writes,[])
        assert.equal((await read(owner)).me.order,null)
        const [response]=await Promise.all([page.waitForResponse(r=>new URL(r.url()).pathname==='/orders'&&r.request().method()==='POST'),use(seal)])
        assert.equal(response.status(),200)
        const cmd={type:'regional-load',region:'ochre',source:'rose',course:'barge'}
        assert.deepEqual((await read(owner)).me.order,cmd)
        assert.equal((await read(other)).me.order,null)
        sealed=saved();const copy=JSON.parse(sealed),due=copy.due
        for(const step of [1,2,3,4]){
          const tide=initial.tide+step
          moveRegionalCargo(copy,copy.kingdoms.filter(Boolean),tide,()=>{throw Error('Unexpected trade withdrawal')})
          const frame=structuredClone(chart({...copy,tide},initial.me.seat))
          frame.homecoming=null;frame.nextMoves=nextMoves(frame,null)
          if(step===1)assert.equal(frame.interregions.own.cargo.good,'salt')
          if(step===3){
            assert.equal(frame.interregions.own.cargo.at,'slip');loaded=frame
            peer=structuredClone(chart({...copy,tide},neighbor.me.seat))
            peer.homecoming=null;peer.nextMoves=nextMoves(peer,null)
            assert.equal(peer.interregions.own.cargo,null)
          }
          if(step===4){
            const own=frame.interregions.own
            assert.equal(own.cargo,null);assert.equal(own.receipt.result,'sold')
            assert.equal(own.receipt.course,'barge');assert.equal(own.credit,own.receipt.amount)
            assert.ok(own.receipt.amount>0);sold=frame
          }
        }
        assert.equal(copy.due,due)
      }
      for(const [view,where,count] of [[loaded,'slip',loadedVerts],[sold,'market',emptyVerts],[peer,'slip',null]]){
        projection=view;reader=view===peer?other:owner
        await open();await use(page.locator('#deck-view'))
        await page.getByLabel('Select a place on the strategic map').selectOption(where)
        await use(page.locator('#deck-view'))
        await use(page.locator('#deck-close'))
        await page.waitForFunction(()=>Number(document.querySelector('#coast-canvas')?.dataset.draws)>0)
        if(count)try{await page.waitForFunction(n=>window.meshSizes.has(n),count)}catch(e){console.log({width,where,count,state:view.interregions.own,errors,draws:await page.evaluate(()=>[...window.meshSizes])});throw e}
        else{
          assert.equal(await page.evaluate(n=>window.meshSizes.has(n),loadedVerts),false)
          assert.equal(await page.locator('#deck-filed').isVisible(),false)
        }
        if(view===loaded){
          await checkShortcuts(page,width)
          await use(page.locator('#deck-view'))
          await page.getByLabel('Select a place on the strategic map').selectOption(where)
          await use(page.locator('#deck-view'))
          await use(page.locator('#deck-close'))
        }
        if(!process.argv.includes('--no-capture')&&width===1120&&view===loaded){
          await use(page.locator('#deck-plus'))
          await page.mouse.move(670,420);await page.mouse.down()
          await page.mouse.move(500,525,{steps:8});await page.mouse.up()
          await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
          await page.screenshot({path:out+'/salt-sling-voyage.png'})
        }
        if(view===loaded){
          if(width===390){
            let point=await page.evaluate(()=>window.saltPick)
            for(let i=0;point&&(point.x>width-25||point.x<25||point.y<110||point.y>680)&&i<4;i++){
              await use(page.locator('#deck-minus'))
              await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
              point=await page.evaluate(()=>window.saltPick)
            }
            console.log('390px salt hull projected tap',point)
            assert.ok(point&&point.x>=0&&point.x<width&&point.y>=0&&point.y<844,'The actual afloat cargo must be on screen')
            await page.touchscreen.tap(point.x,point.y)
          }else await use(page.locator('#deck-filed'))
          await page.locator('#deck-name').getByText('Sirocco Slip',{exact:true}).waitFor()
        }
      }
      assert.deepEqual(writes,width===1120?['/orders']:[])
    }finally{await ctx.close()}
  }
  assert.deepEqual(errors,[])
  assert.equal(saved(),sealed)
  console.log(JSON.stringify({booked:initial.tide,slip:loaded.tide,paid:sold.tide,credits:sold.interregions.own.credit,
    loadedTriangles:loadedVerts/3,emptyTriangles:emptyVerts/3,drawsPerCraft:1,widths:[1120,390,360],writes:1,storedReplayWrites:0}))
}finally{await browser?.close();f.close()}

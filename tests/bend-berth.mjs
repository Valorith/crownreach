import {observeRelay} from './fixtures/relay-observer.mjs'
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {openMapInContext} from './fixtures/captain-map.mjs'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'

const before=process.argv.includes('--before'),out='outputs/bend-berth/'+(before?'before':'after')
const capture=!process.argv.includes('--check-only')
if(capture)await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe'})
try{
 for(const phone of [false,true]){
  const game=await openPackagedGame(),contexts=[],errors=[]
  try{
    const cookies=await Promise.all(['Carrier','Witness'].map(s=>game.captain(s)))
    async function request(i,path='/state',body){
      const r=await game.dispatch(path,{method:body?'POST':'GET',headers:{cookie:cookies[i],origin:playOrigin,'content-type':'application/json'},body:body&&JSON.stringify(body)})
      assert.ok(r.ok,await r.clone().text());return r.json()
    }
    async function settle(){
      await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-100).run()
      return request(0)
    }
    for(let i=0;i<2;i++)await request(i,'/found',{name:i?'Witness':'Carrier',path:'merchant',mooring:i?4:0})
    await request(0,'/orders',{tide:4,policy:'harvest',order:{type:'braid',region:'rainward',pattern:'quick',site:'plait'}})
    await settle()
    await request(0,'/orders',{tide:5,policy:'harvest',order:{type:'braid-ship',region:'rainward',course:'seine'}})
    await settle()
    const stop=await settle();assert.equal(stop.interregions.own.cargo.at,'bend')
    for(const i of [1,0]){
      const ctx=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1120,height:760},hasTouch:phone,reducedMotion:'reduce'})
      contexts.push(ctx)
      await ctx.addInitScript(observeRelay)
      const p=await openMapInContext(ctx,()=>game,cookies[i],errors)
      const writes=[];p.on('request',r=>{if(r.method()==='POST')writes.push(new URL(r.url()).pathname)})
      const act=b=>phone?b.tap():b.press('Enter')
      async function inspectRelay(){
        await act(p.locator('#deck-view'))
        // Wait for the paper view to reach the display before switching back to WebGL.
        await p.locator('#coast-canvas').evaluate(el=>new Promise(resolve=>{
          const observer=new IntersectionObserver(([entry])=>{
            if(!entry.isIntersecting){observer.disconnect();resolve()}
          })
          observer.observe(el)
        }))
        await act(p.locator('#paper-chart [data-inspect=bend]'))
        await p.waitForFunction(()=>!document.getElementById('coast-canvas').hidden&&window.drawSpan<12&&window.inspectBoat)
      }
      await inspectRelay()
      await act(p.locator('#deck-close'))
      await p.waitForFunction(()=>window.inspectBoat)
      if(i){
        await p.waitForFunction(()=>window.drawSpan<12)
        assert.equal(await p.evaluate(()=>window.inspectBoat()),null)
        await act(p.locator('#deck-wide'))
        await p.waitForFunction(()=>window.drawSpan>60)
        console.log('witness overview span',phone,await p.evaluate(()=>window.drawSpan))
        assert.equal(await p.evaluate(()=>window.inspectBoat()),null)
        assert.deepEqual(writes,[])
        await ctx.close();contexts.pop()
        continue
      }
      await p.waitForFunction(()=>window.drawSpan<12)
      const rest=await p.evaluate(()=>window.inspectBoat())
      await p.locator('#deck-wide').click()
      await p.waitForFunction(()=>window.drawSpan>60).catch(async e=>{
        console.log('overview',errors,await p.evaluate(()=>({span:drawSpan,focus:document.activeElement?.id,pressed:document.getElementById('deck-wide').getAttribute('aria-pressed'),canvas:document.getElementById('coast-canvas').hidden,ctx:document.getElementById('deck-context').hidden,rect:document.getElementById('coast-canvas').getBoundingClientRect().toJSON(),scroll:scrollY})))
        throw e
      })
      const overview=await p.evaluate(()=>window.inspectBoat())
      assert.equal(overview.node,'bend');assert.deepEqual(overview.point,rest.point)
      assert.ok(overview.x>=0&&overview.x<(phone?390:1120)&&overview.y>=0&&overview.y<(phone?844:760))
      await inspectRelay()
      await act(p.locator('#deck-close'))
      await p.waitForFunction(()=>window.drawSpan<12)
      const closeSpan=await p.evaluate(()=>window.drawSpan)
      const dock=await p.evaluate(()=>window.inspectBoat())
      assert.equal(dock.node,'bend')
      const bank=await p.evaluate(s=>window.inspectBank([s]),dock)
      if(!before)assert.equal(bank,0)
      if(capture)await p.screenshot({path:out+'/docked-'+(phone?'390':'desktop')+'.png'})
      const hit=await p.evaluate(()=>{const b=window.inspectBoat();return {...b,under:document.elementFromPoint(b.x,b.y)?.id}})
      console.log('docked picker',phone,hit.x,hit.y,hit.under)
      assert.equal(hit.under,'coast-canvas')
      if(phone)await p.touchscreen.tap(hit.x,hit.y);else await p.mouse.click(hit.x,hit.y)
      await p.locator('#deck-name').getByText('Kingfisher Bend',{exact:true}).waitFor()
      await act(p.locator('#deck-close'))
      await p.locator('#deck-context').waitFor({state:'hidden'})
      await p.emulateMedia({reducedMotion:'no-preference'})
      await p.reload()
      await p.locator('.bridge-ready').waitFor()
      await inspectRelay()
      await act(p.locator('#deck-close'))
      await p.waitForFunction(span=>window.inspectBoat?.()?.node==='bend'&&Math.abs(window.drawSpan-span)<.02,closeSpan)
      await p.evaluate(z=>{window.track=[];window.dockedZ=z;window.collect=true},dock.point[2])
      await p.waitForFunction(()=>window.track.length>=4)
      await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-100).run()
      const changed=p.waitForResponse(r=>new URL(r.url()).pathname==='/state')
      await act(p.locator('#deck-refresh'))
      const arrived=await (await changed).json();assert.equal(arrived.interregions.own.reedReceipt.course,'seine')
      await p.waitForFunction(()=>window.track.some(s=>s.node==='loft'))
      // Use genuine pointer input on the visible craft after it has left the post.
      if(!before){
        await p.waitForFunction(()=>window.departureImage)
        const moving=await p.evaluate(()=>window.inspectBoat())
        assert.equal(moving?.node,'loft')
        if(phone)await p.touchscreen.tap(moving.x,moving.y);else await p.mouse.click(moving.x,moving.y)
        await p.locator('#deck-name').getByText('Marsh Net Loft',{exact:true}).waitFor()
      }
      await p.waitForFunction(()=>!window.inspectBoat())
      const track=await p.evaluate(()=>window.track.filter(s=>s.node==='loft'))
      const gap=Math.hypot(...track[0].point.map((v,j)=>v-dock.point[j]))
      const center=await p.evaluate(()=>{window.inspectBank([]);return window.bendCenter})
      const near=track.filter(s=>Math.hypot(s.point[0]-center[0],s.point[2]-center[1])<3.5)
      const clipped=await p.evaluate(s=>window.inspectBank(s),near)
      if(!before){assert.ok(gap<.20,JSON.stringify({gap}));assert.ok(near.length>2);assert.equal(clipped,0)}
      if(capture&&!phone){
        const png=await p.evaluate(()=>window.departureImage)
        assert.ok(png);await writeFile(out+'/departing.png',Buffer.from(png.split(',')[1],'base64'))
      }
      console.log({phone,dock:dock.point,screen:[dock.x,dock.y],bank,gap,nearFrames:near.length,clipped,credit:arrived.interregions.own.credit})
      assert.deepEqual(writes,[]);assert.equal(arrived.interregions.own.credit,1);assert.equal((await request(1)).interregions.own.cargo,null)
    }
    assert.deepEqual(errors,[])
  }finally{try{for(const ctx of contexts)await ctx.close()}finally{await game.close()}}
 }
}finally{await browser.close()}

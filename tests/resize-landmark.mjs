// npm run build:unified && node tests/resize-landmark.mjs
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'
import {openMapInContext} from './fixtures/captain-map.mjs'

const probe=`  window.landmarkPose=()=>({w,h,span,limit:wide(),focus:focus.toArray(),selection:marchSelection,
    landmark:marchPin('rose'),fingers:pointer.size,revision:cameraRevision})`
const game=await openPackagedGame(),errors=[],writes=[]
let browser
try{
  const cookie=await game.captain('Navigator')
  const found=await game.dispatch('/found',{method:'POST',headers:{cookie,origin:playOrigin,'content-type':'application/json'},body:JSON.stringify({name:'Coast Navigator',path:'merchant',mooring:0})})
  assert.ok(found.ok)
  const observed={async dispatch(url,options){
    if(options.method!=='GET')writes.push([url,options.method])
    const response=await game.dispatch(url,options)
    if(!url.endsWith('/coast-camera.js'))return response
    const source=await response.text(),marker='  function local(x,y)'
    assert.ok(source.includes(marker))
    return new Response(source.replace(marker,probe+'\n'+marker),{headers:{'content-type':'text/javascript'}})
  }}
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe'})
  for(const touch of [false,true]){
    const start=touch?{width:390,height:844}:{width:1120,height:760}
    const alternate=touch?{width:844,height:390}:{width:695,height:720}
    const ctx=await browser.newContext({viewport:start,hasTouch:touch,reducedMotion:'reduce'})
    try{
      const p=await openMapInContext(ctx,()=>observed,cookie,errors)
      const cdp=await ctx.newCDPSession(p)
      const use=b=>touch?b.tap():b.press('Enter')
      const id=k=>p.locator('#'+k)
      const pose=()=>p.evaluate(()=>window.landmarkPose())
      const paint=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))))
      async function resize(size){
        await p.setViewportSize(size)
        await p.waitForFunction(size=>innerWidth===size.width&&landmarkPose().w===document.getElementById('coast-canvas').clientWidth&&landmarkPose().h===document.getElementById('coast-canvas').clientHeight,size)
        await paint()
        return pose()
      }
      async function clearPixel(){
        return p.evaluate(()=>{
          const c=document.getElementById('coast-canvas'),r=c.getBoundingClientRect()
          for(const y of [.44,.38,.5,.32])for(const x of [.45,.36,.55,.28,.65]){
            const a=Math.round(r.x+r.width*x),b=Math.round(r.y+r.height*y)
            if([0,20,-20].every(d=>document.elementFromPoint(a+d,b)===c))return {x:a,y:b}
          }
          throw Error('No clear board surface')
        })
      }
      const finger=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id}))})
      async function gesture(){
        const {x,y}=await clearPixel(),before=await pose()
        if(touch){
          await finger('touchStart',[[x-12,y],[x+12,y]])
          await finger('touchMove',[[x-16,y],[x+16,y]])
          await finger('touchEnd',[])
        }else{
          await p.mouse.move(x,y);await p.mouse.wheel(0,-80)
        }
        await p.waitForFunction(s=>landmarkPose().span<s-.01,before.span)
        await paint()
      }
      if(!await id('deck-march').isVisible())await use(id('region-index'))
      await use(id('deck-march'));await id('deck-name').getByText('Rose Steps',{exact:true}).waitFor()
      await paint();await gesture()
      const before=await pose()
      const {x,y}=await clearPixel()
      if(touch){await finger('touchStart',[[x,y]]);await finger('touchMove',[[x+16,y+8]])}
      else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+16,y+8,{steps:3})}
      await paint()
      const drag=await pose()
      assert.ok(Math.hypot(drag.focus[0]-before.focus[0],drag.focus[1]-before.focus[1])>.01)
      const turned=await resize(alternate)
      if(touch)await finger('touchEnd',[]);else await p.mouse.up()
      assert.equal(turned.fingers,0);assert.equal(turned.selection,'rose')
      assert.ok(Math.hypot(drag.focus[0]-turned.focus[0],drag.focus[1]-turned.focus[1])<.01)
      assert.ok(Math.abs(drag.span-turned.span)<.01)
      const route=id('march-slip').getByRole('button',{name:/^Ridge road/})
      assert.ok(await route.evaluate(b=>{const r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}))
      await use(route)
      await use(id('deck-view'))
      assert.equal(await p.locator('#paper-chart select').inputValue(),'rose')
      await use(id('deck-view'));await paint()
      const back=await pose()
      assert.deepEqual(back.focus,turned.focus);assert.equal(back.span,turned.span)
      assert.ok(turned.landmark.x>0&&turned.landmark.x<turned.w&&turned.landmark.y>0&&turned.landmark.y<turned.h)
      await use(id('deck-view'))
      await p.setViewportSize(start)
      assert.equal(await p.locator('#paper-chart select').inputValue(),'rose')
      await use(id('deck-view'))
      const restored=await resize(start)
      assert.deepEqual(restored.focus,turned.focus);assert.equal(restored.span,turned.span)
      await use(id('deck-wide'));await paint()
      const whole=await pose()
      await gesture()
      const regional=await pose()
      const changed=await resize(alternate)
      console.log(touch?'touch 390':'desktop 1120',{closeSpan:before.span,rotatedFocusError:Math.hypot(drag.focus[0]-turned.focus[0],drag.focus[1]-turned.focus[1]),overview:whole.limit,beforeResize:regional.span,afterResize:changed.span,newLimit:changed.limit})
      assert.ok(changed.span<=changed.limit+.01,'resize must leave zoom inside the new full-chart limit')
      assert.equal(changed.selection,'rose')
      if(regional.span>changed.limit){
        assert.ok(Math.abs(changed.span-changed.limit)<.01)
        const {x,y}=await clearPixel()
        await finger('touchStart',[[x-17,y],[x+17,y]])
        await finger('touchMove',[[x-12,y],[x+12,y]])
        await finger('touchEnd',[])
        await paint()
        const outward=await pose()
        assert.ok(Math.abs(outward.span-changed.span)<.01,'outward pinch must not zoom in')
        assert.ok(Math.hypot(outward.focus[0]-changed.focus[0],outward.focus[1]-changed.focus[1])<.01,'pan was already inside the landscape bounds')
        await gesture()
        assert.equal((await pose()).selection,'rose')
      }
    }finally{await ctx.close()}
  }
  assert.deepEqual(errors,[]);assert.deepEqual(writes,[])
}finally{try{await browser?.close()}finally{await game.close()}}

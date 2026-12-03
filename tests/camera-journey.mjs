import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'
import {openMapInContext} from './fixtures/captain-map.mjs'
import {recordViewport} from '../world/viewport-recording.mjs'

const baseline=process.argv.includes('--baseline'),film=process.argv.includes('--film')
const previousCamera=baseline?execFileSync('git',['show','e31874e:world/coast-camera.js'],{encoding:'utf8'}):null
const probe=`
  const screen=point=>{
    const p=point.clone().project(camera),r=canvas.getBoundingClientRect()
    return [r.left+(p.x+1)*w/2,r.top+(1-p.y)*h/2]
  }
  const samples=[]
  let pendingWheel
  canvas.addEventListener('wheel',e=>{
    const at=grab(e.clientX,e.clientY)
    pendingWheel={time:performance.now(),span,at,delta:e.deltaY}
  },true)
  new MutationObserver(()=>{
    if(!pendingWheel)return
    const p=pendingWheel,xy=screen(p.at.point)
    samples.push({delta:p.delta,before:p.span,after:span,time:performance.now()-p.time,slip:Math.hypot(xy[0]-p.at.x,xy[1]-p.at.y)})
    pendingWheel=null
  }).observe(canvas,{attributes:true,attributeFilter:['data-draws']})
  function arrivalPixel(){
    if(view?.tide!==8||!caravan?.visible||caravan.userData.regionNode!=='market')return null
    const moving=Boolean(marchTravel?.incomingBoat)
    if(!moving&&!(reduced.matches&&canvas.dataset.relay==='settled'))return null
    const r=canvas.getBoundingClientRect()
    for(const local of [[0,.26,0],[-.28,.48,0],[.25,.22,0]]){
      const xy=screen(caravan.localToWorld(new T.Vector3(...local))).map(Math.round)
      if(xy[0]<r.left+8||xy[0]>r.right-8||xy[1]<r.top+8||xy[1]>r.bottom-8)continue
      if(document.elementFromPoint(...xy)!==canvas)continue
      const hit=hitsAt(...xy)[0]
      if(hit&&caravan.getObjectById(hit.object.id)&&faceTarget(hit)?.region==='market')return {xy,moving,frame:renderer.info.render.frame}
    }
    return null
  }
  function nearbyLand(){
    const port=screen(nodePoint('market'))
    for(let radius=18;radius<=170;radius+=18)for(let i=0;i<12;i++){
      const xy=[port[0]+radius*Math.cos(i*Math.PI/6),port[1]+radius*Math.sin(i*Math.PI/6)].map(Math.round)
      if(document.elementFromPoint(...xy)!==canvas)continue
      const hit=hitsAt(...xy)[0],target=hit&&faceTarget(hit)
      if(hit&&Number.isInteger(target?.id)&&!target.unit&&built.ground.getObjectById(hit.object.id))return {xy,id:target.id}
    }
  }
  let armed=false
  new MutationObserver(()=>{
    if(!armed)return
    const face=arrivalPixel()
    if(face){window.cameraJourney.held=face;armed=false}
  }).observe(canvas,{attributes:true,attributeFilter:['data-draws']})
  window.cameraJourney={nearbyLand,selectedLand:()=>sel,
    arm:()=>{armed=true},release:()=>{window.cameraJourney.held=null;wake()},
    samples,wharf:()=>screen(nodePoint('market')),pose:()=>({span,focus:focus.toArray(),fingers:pointer.size}),
    ground:(x,y)=>grab(x,y).point.toArray(),screen:xyz=>screen(new T.Vector3(...xyz)),
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!caravan)return
    const hit=hitsAt(e.clientX,e.clientY)[0]
    window.cameraJourney.contact={trusted:e.isTrusted,boat:Boolean(hit&&caravan.getObjectById(hit.object.id)),frame:renderer.info.render.frame}
  },true)
`
async function journey(browser,phone,width=390,reduceArrival=false,slow=false){
  const game=await openPackagedGame(),errors=[],writes=[]
  let ctx,stop
  try{
    const cookie=await game.captain('Sounder')
    async function api(url,body){
      const res=await game.dispatch(url,{method:body?'POST':'GET',headers:{cookie,origin:playOrigin,'content-type':'application/json'},body:body&&JSON.stringify(body)})
      assert.ok(res.ok);return res.json()
    }
    await api('/found',{name:'Sounder',mooring:0,path:'merchant'})
    await api('/orders',{tide:4,policy:'harvest',order:{type:'regional-load',region:'ochre',source:'rose',course:'barge'}})
    async function due(){await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-100).run()}
    for(let tide=5;tide<=7;tide++){await due();assert.equal((await api('/state')).tide,tide)}
    assert.equal((await api('/state')).interregions.own.cargo.at,'slip')
    const observed={async dispatch(path,options){
      if(options.method==='POST')writes.push(path)
      const res=await game.dispatch(path,options)
      if(!path.endsWith('/coast-camera.js'))return res
      const current=await res.text(),source=previousCamera?.replaceAll(" from '/"," from '/world-assets/")??current,marker='  function local(x,y)'
      assert.ok(source.includes(marker))
      const tick='raf=0;if(!seen||document.hidden||!active)return'
      assert.ok(source.includes(tick))
      const measured=source.replace(marker,probe+marker).replace(tick,tick+';if(window.cameraJourney.held)return')
      return new Response(measured,{headers:{'content-type':'text/javascript'}})
    }}
    ctx=await browser.newContext({viewport:phone?{width,height:844}:{width:1120,height:760},hasTouch:phone,reducedMotion:'reduce'})
    const throttle=async page=>{
      const session=await ctx.newCDPSession(page)
      await session.send('Emulation.setCPUThrottlingRate',{rate:4})
    }
    const p=await openMapInContext(ctx,()=>observed,cookie,errors,undefined,slow?throttle:undefined)
    const toggle=p.locator('#deck-view'),c=p.locator('#coast-canvas')
    await toggle.press('Enter');await p.locator('#paper-chart select').selectOption('market');await toggle.press('Enter')
    await p.locator('#deck-close').press('Enter')
    await p.waitForTimeout(160)
    const pose=()=>p.evaluate(()=>cameraJourney.pose())
    const ground=(x,y)=>p.evaluate(([a,b])=>cameraJourney.ground(a,b),[x,y])
    const projects=(point)=>p.evaluate(point=>cameraJourney.screen(point),point)
    const box=await c.boundingBox(),x=Math.round(box.x+box.width*.64),y=Math.round(box.y+box.height*.44)
    const point=[x,y],b=[x-62,y+44]
    await p.emulateMedia({reducedMotion:phone?'reduce':'no-preference'})
    if(film&&!phone){
      const dir='outputs/camera-journey';await mkdir(dir,{recursive:true})
      // Burn in the observed pointer input so the direction change is visible in the clip.
      await p.evaluate(()=>{
        const ring=document.createElement('div')
        ring.setAttribute('aria-hidden','true')
        ring.style.cssText='position:fixed;z-index:100;pointer-events:none;transform:translate(-50%,-50%);border:2px solid white;border-radius:50%;width:19px;height:19px;box-shadow:0 0 0 1px #333'
        const label=document.createElement('span')
        label.style.cssText='position:absolute;top:22px;left:-8px;width:max-content;background:#193b37;color:white;padding:3px 6px;font:13px system-ui'
        ring.append(label);document.body.append(ring)
        function show(e,text){ring.style.left=e.clientX+'px';ring.style.top=e.clientY+'px';label.textContent=text}
        const canvas=document.querySelector('#coast-canvas')
        canvas.addEventListener('wheel',e=>show(e,e.deltaY<0?'Zoom in':'Zoom out'))
        canvas.addEventListener('pointermove',e=>{if(e.buttons)show(e,'Drag')})
        canvas.addEventListener('pointerdown',e=>show(e,'Press'))
        canvas.addEventListener('pointerup',e=>show(e,'Release'))
      })
      stop=await recordViewport(ctx,p,dir+'/'+(baseline?'before':'after')+'.webm',{everyNthFrame:1,frameLimit:210})
    }
    let slip=0
    if(!phone){
      await p.mouse.move(...point);await p.mouse.wheel(0,160);await p.waitForTimeout(650)
      const wharf=await p.evaluate(()=>cameraJourney.wharf().map(Math.round))
      console.log('wharf offset from centre',Math.round(Math.hypot(wharf[0]-box.x-box.width/2,wharf[1]-box.y-box.height/2)),'px')
      // One presented frame between deltas, like a burst of high-resolution scroll.
      for(const [i,delta] of [-43,-40,-32,9,14,-12].entries()){
        const n=await p.evaluate(()=>cameraJourney.samples.length)
        await p.mouse.move(...(i>=3?b:wharf));await p.mouse.wheel(0,delta)
        await p.waitForFunction(n=>cameraJourney.samples.length>n,n)
      }
      const rows=(await p.evaluate(()=>cameraJourney.samples)).slice(-6)
      const wrong=rows.filter(r=>Math.sign(r.after-r.before)!==Math.sign(r.delta)).length
      const last=rows.at(-1).after;await p.waitForTimeout(450)
      const drift=Math.abs((await pose()).span-last)/last
      console.log('wheel',{wrong,postInputPercent:100*drift,maxSlip:Math.max(...rows.map(r=>r.slip)),firstPaintMs:rows.map(r=>Math.round(r.time))})
      if(!baseline){assert.equal(wrong,0);assert.ok(drift<.001)}
      assert.ok(rows.every(r=>r.slip<2))
      const anchor=await ground(x,y)
      await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+114,y+33,{steps:9});await p.mouse.up()
      const to=await projects(anchor);slip=Math.hypot(to[0]-x-114,to[1]-y-33)
    }else{
      // Chrome's input benchmark API can lift just one touch contact mid-gesture.
      const handoff=await p.evaluate(async([x,y])=>{
        const canvas=document.querySelector('#coast-canvas'),down=new Map(),moves=[]
        let anchor,peak=0,trusted=true
        function watch(e){
          trusted&&=e.isTrusted
          if(e.type==='pointerup')down.delete(e.pointerId)
          else down.set(e.pointerId,[e.clientX,e.clientY])
          peak=Math.max(peak,down.size)
          if(e.type==='pointerup'&&down.size===1&&cameraJourney.pose().fingers===1)anchor=cameraJourney.ground(...down.values().next().value)
          if(anchor&&e.type==='pointermove'&&down.size===1){
            const pt=cameraJourney.screen(anchor)
            moves.push(Math.hypot(pt[0]-e.clientX,pt[1]-e.clientY))
          }
        }
        for(const event of ['pointerdown','pointermove','pointerup'])canvas.addEventListener(event,watch)
        const pause={name:'pause',duration:55},up={name:'pointerUp'}
        const at=(name,dx,dy)=>({name,x:x+dx,y:y+dy})
        const fingers=[
          [at('pointerDown',0,0),at('pointerMove',16,9),pause,at('pointerMove',29,16),pause,at('pointerMove',42,28),at('pointerMove',54,38),up],
          [pause,pause,at('pointerDown',-45,0),at('pointerMove',-52,-6),up,pause,pause,pause]
        ]
        await new Promise(done=>chrome.gpuBenchmarking.pointerActionSequence(fingers.map((actions,id)=>({source:'touch',id,actions})),done))
        for(const event of ['pointerdown','pointermove','pointerup'])canvas.removeEventListener(event,watch)
        return {moves,peak,trusted}
      },[x,y])
      assert.equal(handoff.peak,2);assert.ok(handoff.trusted&&handoff.moves.length>=2,JSON.stringify(handoff))
      slip=Math.max(...handoff.moves)
    }
    console.log(phone?'touch continuation':'mouse drag',{slip})
    assert.ok(slip<2)
    const end=await pose();await p.waitForTimeout(180);assert.deepEqual(await pose(),end)
    assert.ok(await p.locator('#deck-context').isHidden())
    // The post-pinch viewport can put the destination outside the screen. Frame the
    // quay using the normal zoom control before measuring contact with the incoming hull.
    if(phone)await p.locator('#deck-minus').press('Enter')
    await p.emulateMedia({reducedMotion:reduceArrival?'reduce':'no-preference'})
    await p.evaluate(()=>cameraJourney.arm())
    await due()
    const [reply]=await Promise.all([
      p.waitForResponse(r=>new URL(r.url()).pathname==='/state'),
      p.locator('#deck-refresh').press('Enter')
    ])
    assert.equal((await reply.json()).tide,8)
    // The renderer runs at its normal pace until an actual arrival face is drawn.
    // Hold just that submitted frame across driver input; its coordinates cannot go stale.
    const arrival=await (await p.waitForFunction(()=>cameraJourney.held,null,{timeout:3500,polling:'raf'})).jsonValue()
    assert.equal(arrival.moving,!reduceArrival)
    if(phone)await p.touchscreen.tap(...arrival.xy);else await p.mouse.click(...arrival.xy)
    const contact=await p.evaluate(()=>cameraJourney.contact)
    assert.deepEqual(contact,{trusted:true,boat:true,frame:arrival.frame})
    await p.evaluate(()=>cameraJourney.release())
    await p.locator('#deck-name').getByText('Galehaven Smokehouse',{exact:true}).waitFor()
    await toggle.press('Enter');assert.equal(await p.locator('#paper-chart select').inputValue(),'market')
    await toggle.press('Enter');assert.equal(await p.locator('#deck-name').innerText(),'Galehaven Smokehouse')
    await p.locator('#deck-close').press('Enter')
    const land=await p.evaluate(()=>cameraJourney.nearbyLand())
    assert.ok(land,'Exposed terrain near the receiving port')
    if(phone)await p.touchscreen.tap(...land.xy);else await p.mouse.click(...land.xy)
    assert.equal(await p.evaluate(()=>cameraJourney.selectedLand()),land.id)
    console.log('Arrival contact',{width:phone?width:1120,moving:arrival.moving,hull:arrival.xy,ground:land.id})
    const v=await api('/state');assert.equal(v.interregions.own.receipt.result,'sold')
    assert.deepEqual(writes,[]);assert.deepEqual(errors,[])
  }finally{try{if(stop)await stop()}finally{await ctx?.close();await game.close()}}
}
const browser=await chromium.launch({args:['--enable-gpu-benchmarking'],executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe'})
try{
  if(process.argv.includes('--cold-hulls')){
    for(const width of [360,390])for(const reduced of [false,true])await journey(browser,true,width,reduced,true)
  }else for(const phone of [false,true])await journey(browser,phone)
}finally{await browser.close()}

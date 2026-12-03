import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {cpus} from 'node:os'
import {chromium} from 'playwright-core'
import {openMapInContext} from './fixtures/captain-map.mjs'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'

const chrome=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium'].find(p=>p&&existsSync(p))
const browser=await chromium.launch({executablePath:chrome,headless:true})
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function run(phone){
  const game=await openPackagedGame(),cookies=[],errors=[],writes=[]
  let ctx
  async function api(i,route,body){
    const res=await game.dispatch(route,{method:body?'POST':'GET',headers:{cookie:cookies[i],origin:playOrigin,'content-type':'application/json'},body:body&&JSON.stringify(body)})
    const out=await res.json();assert.ok(res.ok,JSON.stringify(out.error));return out
  }
  const due=()=>game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-100).run()
  async function reach(t){let v=await api(0,'/state');while(v.tide<t){await due();v=await api(0,'/state')}return v}
  const order=(i,tide,o)=>api(i,'/orders',{tide,policy:'harvest',order:o})
  const barge=source=>({type:'regional-load',region:'ochre',source,course:'barge'})
  try{
    for(const [i,name] of ['Pilot','Joiner'].entries()){
      cookies.push(await game.captain(name));await api(i,'/found',{name,path:'merchant',mooring:i?4:0})
      await order(i,4,barge(i?'fennec':'rose'))
    }
    await reach(9)
    for(const level of [1,2]){
      await order(1,8+level,{type:'ward-build',region:'ochre',tile:48,level})
      await reach(9+level)
    }
    await order(0,11,barge('rose'))
    const v=await reach(14)
    assert.equal(v.interregions.regions[0].uplandRack,2)
    assert.equal(v.interregions.own.cargo.at,'slip')
    const observed={async dispatch(url,opts){
      if(opts.method==='POST')writes.push(url)
      const res=await game.dispatch(url,opts)
      if(!url.endsWith('/coast-camera.js'))return res
      let src=await res.text()
      const draw='renderer.render(scene,camera)',overlay='onCamera?.(isWide())',marker='  function local(x,y)'
      assert.ok([draw,overlay,marker].every(t=>src.includes(t)))
      src=src.replaceAll(overlay,'timedOverlay()').replace(draw,'timedDraw()').replace(marker,`
        const profile=window.wardPerf={samples:[],layout:[],enabled:false}
        function timedOverlay(){if(!profile.enabled){onCamera?.(isWide());return}
          const a=performance.now();onCamera?.(isWide());profile.layout.push(performance.now()-a)}
        function timedDraw(){const a=performance.now();renderer.render(scene,camera)
          if(profile.enabled)profile.samples.push([a,performance.now()-a,renderer.info.render.calls,renderer.info.render.triangles,Boolean(marchTravel||liftSalt)])}
      `+marker)
      return new Response(src,{headers:{'content-type':'text/javascript'}})
    }}
    ctx=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1120,height:760},hasTouch:phone,reducedMotion:'reduce'})
    const p=await openMapInContext(ctx,()=>observed,cookies[0],errors)
    const cdp=await ctx.newCDPSession(p);await cdp.send('Performance.enable')
    if(phone)await cdp.send('Emulation.setCPUThrottlingRate',{rate:4})
    await p.locator('#deck-view').press('Enter');await p.locator('#paper-chart select').selectOption('market');await p.locator('#deck-view').press('Enter')
    await p.locator('#deck-close').press('Enter');await pause(200)
    const graphics=await p.locator('#coast-canvas').evaluate(c=>{const gl=c.getContext('webgl2'),e=gl.getExtension('WEBGL_debug_renderer_info');return e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):'WebGL2'})
    await p.emulateMedia({reducedMotion:'no-preference'})
    const metrics=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]))
    async function measure(task){
      const before=await metrics()
      await p.evaluate(()=>{wardPerf.samples=[];wardPerf.layout=[];wardPerf.enabled=true})
      await task()
      const data=await p.evaluate(()=>{wardPerf.enabled=false;return {frames:wardPerf.samples,overlay:wardPerf.layout}})
      const after=await metrics(),frames=data.frames
      assert.ok(frames.length>=5)
      const round=x=>+x.toFixed(2),q=(a,k=.5)=>round([...a].sort((a,b)=>a-b)[Math.floor((a.length-1)*k)])
      return {frames:frames.length,freight:frames.filter(x=>x[4]).length,calls:q(frames.map(x=>x[2])),faces:q(frames.map(x=>x[3])),
        interval:q(frames.slice(1).map((x,i)=>x[0]-frames[i][0])),p90:q(frames.slice(1).map((x,i)=>x[0]-frames[i][0]),.9),
        submit:q(frames.map(x=>x[1])),overlays:data.overlay.length,overlayMs:round(data.overlay.reduce((a,b)=>a+b,0)),
        layouts:after.LayoutCount-before.LayoutCount,layoutMs:round((after.LayoutDuration-before.LayoutDuration)*1000)}
    }
    await due()
    const pan=await measure(async()=>{
      await p.locator('#deck-refresh').press('Enter')
      await p.waitForFunction(()=>document.querySelector('#coast-canvas').dataset.relay==='approaching'||document.querySelector('#deck-age').textContent==='Tide 15')
      const x=phone?190:550,y=phone?460:400
      const touch=(type,at)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:at?[{x:at[0],y:at[1],id:1}]:[]})
      if(phone)await touch('touchStart',[x,y]);else{await p.mouse.move(x,y);await p.mouse.down()}
      for(let i=1;i<=60;i++){
        const dx=Math.round(130*Math.sin(i*Math.PI/40)),dy=Math.round(36*Math.sin(i*Math.PI/30))
        if(phone)await touch('touchMove',[x+dx,y+dy]);else await p.mouse.move(x+dx,y+dy)
        await pause(12)
      }
      if(phone)await touch('touchEnd');else await p.mouse.up()
    })
    assert.ok(pan.freight>0,'Pan overlaps the arriving freight')
    const chart=await measure(async()=>{await p.locator('#deck-wide').press('Enter');await p.locator('#voyage[data-wide=true]').waitFor();await pause(700)})
    assert.deepEqual(writes,[]);assert.deepEqual(errors,[])
    console.log(JSON.stringify({profile:phone?'390px 4x CPU':'1120px desktop',graphics,pan,chart}))
  }finally{try{await ctx?.close()}finally{await game.close()}}
}
try{
  console.log(browser.version(),cpus()[0].model)
  for(let i=0;i<3;i++)for(const phone of [false,true])await run(phone)
}finally{await browser.close()}

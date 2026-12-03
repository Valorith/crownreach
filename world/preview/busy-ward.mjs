import assert from 'node:assert/strict'
import {contactTrials,observedCamera,observeContact} from './moving-contact.mjs'
import {mkdir} from 'node:fs/promises'
import path from 'node:path'
import {execFileSync} from 'node:child_process'

// Observe the real arrival and pointer dispatch. The optional contact study also replays two earned model poses.
const oldYard=process.argv.includes('--yard-before')
const scenic=process.argv.find(arg=>/^--quayside=(before|after)$/.test(arg))?.split('=')[1]
const study=oldYard||process.argv.includes('--yard-study')||Boolean(scenic)
const studyDir=scenic?path.join('outputs','quayside-light',scenic):path.join('outputs','reedbank-workyard',oldYard?'before':'after')
export async function observeWard(page){
  const oldSelection=process.argv.includes('--yard-selection=before')
  if(oldSelection)for(const asset of ['coast-mesh.js','deck.js','regional-instrument.js']){
    await page.route('**/'+asset,r=>r.fulfill({contentType:'text/javascript',body:execFileSync('git',['show','de6503d:world/'+asset],{encoding:'utf8'})}))
  }
  if(scenic==='before')await page.route('**/coast-mesh.js',r=>r.fulfill({contentType:'text/javascript',body:execFileSync('git',['show','54a2b47:world/coast-mesh.js'],{encoding:'utf8'})}))
  if(oldYard)await page.route('**/coast-mesh.js',r=>r.fulfill({contentType:'text/javascript',body:execFileSync('git',['show','21ce0fd:world/coast-mesh.js'],{encoding:'utf8'})}))
  await page.route('**/coast-camera.js',async route=>{
    const response=await route.fetch()
    let source=process.argv.includes('--original-view')?execFileSync('git',['show','7984dff:world/coast-camera.js'],{encoding:'utf8'}):await response.text()
    if(oldSelection)source=execFileSync('git',['show','de6503d:world/coast-camera.js'],{encoding:'utf8'})
    source=observedCamera(source)
    if(process.argv.includes('--dock-trial')){
      const mooring='p.x-=1.98;p.z-=.96';assert.ok(source.includes(mooring))
      source=source.replace(mooring,'p.x-=1.78;p.z-=1.13')
    }
    const insert='  function local(x,y)'
    assert.ok(source.includes(insert))
    source=source.replace(insert,`  window.wardFit=()=>{
      if(!caravan)return null
      let left=Infinity,right=-Infinity
      caravan.traverse(o=>{
        const vertices=o.geometry?.getAttribute('position');if(!vertices)return
        for(let i=0;i<vertices.count;i++){
          const p=new T.Vector3().fromBufferAttribute(vertices,i).applyMatrix4(o.matrixWorld).project(camera)
          const x=(p.x+1)*w/2;left=Math.min(left,x);right=Math.max(right,x)
        }
      })
      const mooring=relayPoint('market',true),jetty=regionalPosition(ochre.nodes.market)
      return {left:Math.round(left),right:Math.round(right),clip:Math.round(100*(Math.max(0,-left)+Math.max(0,right-w))/(right-left)),quayGap:Math.round((jetty.x-1.40-mooring.x)*100)/100}
    }
    canvas.addEventListener('pointerdown',e=>{
      const d=pick(e.clientX,e.clientY)
      window.wardDown={hit:d,xy:[e.clientX,e.clientY],at:performance.now(),hood:window.wardPoint('hood'),scroll:[scrollX,scrollY],surfaces:sceneHits().length,boat:!!caravan&&ray.intersectObject(caravan,true).length>0,sack:!!liftSalt&&ray.intersectObject(liftSalt.sack).length>0,frame:renderer.info.render.frame}
    },true)
    window.wardBudget=()=>({calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,villageFaces:village.geometry.attributes.position.count/3})
    window.wardPoint=(key)=>{
      const farm=geography[48],origin=regionalPosition(ochre.nodes.market)
      const loft=(x,y,z)=>new T.Vector3(farm.x+.035+x,farm.y+.035+y,farm.z-.51+z)
      const quay=(x,y,z)=>new T.Vector3(origin.x+x,y,origin.z+z)
      const samples={canopy:loft(-.82,.51,-.37),neighbor:new T.Vector3(geography[47].x,geography[47].y+.02,geography[47].z),roof:loft(0,.65,.14),floor:loft(0,.15,0),west:loft(-.348,.15,.222),east:loft(.347,.15,.223),
        apron:loft(.335,.03,.23),approach:quay(-.47,.19,-.32),jetty:quay(-1.40,.192,-1.04),
        crossing:quay(-1.20,.46,-.30),bales:paidSalt?.visible&&paidSalt.position.clone().add(new T.Vector3(0,.11,0)),
        hood:caravan&&caravan.localToWorld(new T.Vector3(-.28,.48,0)),bow:caravan&&caravan.localToWorld(new T.Vector3(.43,.16,.12)),boat:caravan&&caravan.position.clone().add(new T.Vector3(0,.21,0)),sack:liftSalt?.sack.position.clone().add(new T.Vector3(0,.10,0))}
      if(key==='field'){
        const roof=samples.roof.project(camera),r=canvas.getBoundingClientRect()
        for(let radius=18;radius<=170;radius+=12)for(let i=0;i<12;i++){
          const x=r.left+(roof.x+1)*w/2+radius*Math.cos(i*Math.PI/6),y=r.top+(1-roof.y)*h/2+radius*Math.sin(i*Math.PI/6)
          if(document.elementFromPoint(x,y)!==canvas)continue
          const hit=hitsAt(x,y)[0]
          if(hit&&built.ground.getObjectById(hit.object.id)&&faceTarget(hit)?.id===48)return {x,y,over:canvas.id,frame:renderer.info.render.frame,at:performance.now()}
        }
      }
      const pt=samples[key];if(!pt)return null
      pt.project(camera);const r=canvas.getBoundingClientRect(),x=(pt.x+1)*r.width/2+r.left,y=(1-pt.y)*r.height/2+r.top
      return {x,y,frame:renderer.info.render.frame,at:performance.now(),over:document.elementFromPoint(x,y)?.closest('button')?.getAttribute('aria-label')??document.elementFromPoint(x,y)?.closest('button')?.textContent??document.elementFromPoint(x,y)?.id,wide:isWide(),phase:canvas.dataset.relay,progress:liftSalt?(performance.now()-liftSalt.start)/780:marchTravel?(performance.now()-marchTravel.start)/marchTravel.duration:null}
    }
`+insert)
    const contact=source.includes('const v=contactTarget(a);')
    const dispatch=contact?'const v=contactTarget(a);':'const v=pick(e.clientX,e.clientY);'
    assert.ok(source.includes(dispatch))
    source=source.replace(dispatch,dispatch+`window.wardTap={hit:v,down:window.wardDown,frame:renderer.info.render.frame,phase:canvas.dataset.relay,onSack:${contact?'!!window.wardDown?.sack':'!!(liftSalt&&ray.intersectObject(liftSalt.sack).length)'},onBoat:${contact?'!!caravan&&!!a.hit&&caravan.getObjectById(a.hit.object.id)!=null':'!!(caravan&&ray.intersectObject(caravan,true).length)'}};`)
    await route.fulfill({response,body:observeContact(source)})
  })
}
export async function busyWard({pages,act,read,region,salt,reach,away,captures,setTime}){
  const out=path.join('outputs','busy-ward',process.argv.includes('--dock-trial')?'staging-trial':process.argv.includes('--original-view')?'original':'current')
  if(captures)await mkdir(out,{recursive:true})
  if(scenic)await mkdir(studyDir,{recursive:true})
  const rows=[],original=process.argv.includes('--original-view'),hulls=[]
  async function yard(i){
    const p=pages[i];await region(i,'march')
    const title=p.locator('#deck-name')
    if(await title.textContent()!=='Galehaven Smokehouse')
      await act(i,p.locator('#march-slip').getByRole('button',{name:/^(Visit|Watch) Galehaven Smokehouse$/}))
    await title.getByText('Galehaven Smokehouse',{exact:true}).waitFor()
  }
  async function leaveChart(i){
    const p=pages[i]
    await p.locator('#coast-canvas').press('Escape')
    await p.waitForTimeout(120)
    if(await p.locator('#voyage').getAttribute('data-wide')==='true'){
      await act(i,p.locator('#deck-wide'));await p.waitForFunction(()=>document.querySelector('#voyage').dataset.wide!=='true')
    }
  }
  async function frame(i,wide=false){
    const p=pages[i];await leaveChart(i)
    await yard(i);await act(i,p.locator('#deck-close'))
    if(wide){await act(i,p.locator('#deck-wide'));await p.locator('#voyage[data-wide=true]').waitFor()}
    await p.waitForTimeout(180)
  }
  async function attempt(i,key,expected,scale){
    const p=pages[i]
    const pt=await p.evaluate(k=>{window.wardTap=null;return window.wardPoint(k)},key)
    let tap=null
    if(pt&&pt.x>=0&&pt.x<p.viewportSize().width&&pt.y>=0&&pt.y<p.viewportSize().height){
      if(i)await p.touchscreen.tap(pt.x,pt.y);else await p.mouse.click(pt.x,pt.y)
      tap=await p.evaluate(()=>window.wardTap)
    }
    const title=await p.locator('#deck-name').textContent()
    const target=tap?.hit?.region??tap?.hit?.id??null
    const row={viewport:i?'390':'1120',scale,key,target,expected,title,ok:target===expected,over:pt?.over,point:pt&&[Math.round(pt.x),Math.round(pt.y)],sampleFrame:pt?.frame,inputMs:tap?.down?.at-pt?.at,...tap}
    rows.push(row);console.log(row.viewport,scale,key,'=>',target,pt?.over,JSON.stringify(row.point),title,tap?.phase,tap?.onBoat);return row
  }
  const hand=process.argv.find(arg=>/^--yard-selection=(before|after)$/.test(arg))
  if(hand){
    const edition=hand.split('=')[1],output=path.join('outputs','reedbank-selection',edition)
    await mkdir(output,{recursive:true})
    for(const [i,p] of pages.entries()){
      await frame(i)
      const earlier=await read(i),writes=[]
      p.on('request',r=>{if(r.method()==='POST')writes.push(new URL(r.url()).pathname)})
      assert.ok((await attempt(i,'roof',48,'structure')).ok)
      const report=async()=>({title:await p.locator('#deck-name').textContent(),caption:await p.locator('#deck-caption').textContent()})
      const roof=await report(),chart=p.locator('#deck-view')
      const roofTitle=edition==='before'?'Amber Dye Gardens':'Reedbank salt loft'
      assert.equal(roof.title,roofTitle)
      await p.screenshot({path:path.join(output,i?'roof-phone.png':'roof-desktop.png')})
      async function roundTrip(place,heading){
        await chart.press('Enter');assert.equal(await p.locator('#paper-chart select').inputValue(),place)
        await chart.press('Enter');assert.equal(await p.locator('#deck-name').textContent(),heading)
      }
      // No close or camera reset between the building and the neighboring quay.
      assert.ok((await attempt(i,'approach','market','road')).ok)
      await roundTrip('market','Galehaven Smokehouse')
      await p.locator('#coast-canvas').press('Escape')
      assert.ok((await attempt(i,'neighbor',47,'ground')).ok)
      const ground=await report()
      await frame(i);assert.ok((await attempt(i,'roof',48,'return')).ok)
      await roundTrip('tile-48',roofTitle)
      assert.ok((await attempt(i,'field',48,'same estate')).ok)
      assert.equal((await report()).title,'Amber Dye Gardens')
      console.log('Roof / quay / ground',i,roof,ground)
      if(i&&process.argv.includes('--film-selection')){
        await frame(i)
        await p.emulateMedia({reducedMotion:'no-preference'})
        const {recordViewport}=await import('../viewport-recording.mjs')
        const finish=await recordViewport(p.context(),p,path.join(output,'inspect-works.webm'),{everyNthFrame:1})
        try{
          await p.waitForTimeout(550)
          assert.ok((await attempt(i,'roof',48,'film')).ok)
          await p.waitForTimeout(1000)
          assert.ok((await attempt(i,'approach','market','film')).ok)
          await p.waitForTimeout(1100)
        }finally{await finish();await p.emulateMedia({reducedMotion:'reduce'})}
      }
      assert.deepEqual(await read(i),earlier);assert.deepEqual(writes,[])
    }
    return
  }
  if(!process.argv.includes('--handoff-only'))for(const [i,p] of pages.entries()){
    await frame(i)
    for(const [key,expected] of [['roof',48],['floor',48],['west',48],['east',48],['apron',48],['neighbor',47],['jetty','market'],['approach','market']]){
      await frame(i);await attempt(i,key,expected,'close')
    }
    if(study&&!oldYard){await frame(i);assert.ok((await attempt(i,'canopy',48,'close')).ok)}
    await frame(i,true)
    if(study){
      await mkdir(studyDir,{recursive:true})
      if(!i)await p.screenshot({path:path.join(studyDir,'district-wide.png')})
      console.log('STRATEGIC',i,await p.evaluate(()=>wardBudget()))
    }
    if(captures&&!original)await p.screenshot({path:path.join(out,i?'chart-phone.png':'chart-wide.png')})
    for(const [key,expected] of [['roof',48],['east',48],['jetty','market']]){
      await frame(i,true);await attempt(i,key,expected,'strategic')
    }
    if(study&&!oldYard){
      await frame(i,true);assert.ok((await attempt(i,'canopy',48,'strategic')).ok)
      await frame(i)
      assert.ok((await attempt(i,'roof',48,'inspect')).ok)
      const prior=await read(i),index=p.getByLabel('Select a place on the strategic map')
      await p.getByRole('button',{name:'Show 2D strategic chart'}).press('Enter')
      assert.equal(await index.inputValue(),'tile-48')
      await p.getByRole('button',{name:'Show 3D world'}).press('Enter')
      const inspectedTitle=scenic==='before'?'Amber Dye Gardens':'Reedbank salt loft'
      await p.locator('#deck-name').getByText(inspectedTitle,{exact:true}).waitFor()
      // A drag of the visible board beside the open building must leave its selection intact.
      const [x,y]=await p.locator('#coast-canvas').evaluate(el=>{
        const r=el.getBoundingClientRect()
        for(const dy of [.42,.63,.30])for(const dx of [.19,.45,.62]){
          const x=r.x+r.width*dx,y=r.y+r.height*dy
          if(document.elementFromPoint(x,y)===el&&document.elementFromPoint(x+40,y+20)===el)return [x,y]
        }
        throw Error('No map space beside the building')
      })
      if(i){
        const cdp=await p.context().newCDPSession(p)
        try{for(const [type,points] of [['touchStart',[[x,y]]],['touchMove',[[x+19,y+8]]],['touchMove',[[x+40,y+20]]],['touchEnd',[]]])
          await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y])=>({x,y,id:1}))})}
        finally{await cdp.detach()}
      }else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+40,y+20,{steps:8});await p.mouse.up()}
      assert.equal(await p.locator('#deck-name').textContent(),inspectedTitle)
      assert.deepEqual(await read(i),prior)
    }
    // The regional directory and site control remain explicit at chart scale.
    await leaveChart(i);await yard(i);await p.getByRole('button',{name:'Visit Amber Dye Gardens'}).filter({visible:true}).first().press('Enter')
    await p.locator('#deck-name').getByText('Amber Dye Gardens',{exact:true}).waitFor()
    assert.match(await p.locator('#estate-rack').innerText(),/Reedbank salt loft/)
    await p.locator('#coast-canvas').press('Escape')
  }
  for(const r of rows){
    if(r.key==='approach'&&(oldYard||original))assert.ok([8,'market'].includes(r.target),'Historical approach could select Galehaven.')
    else if(r.scale==='strategic'&&r.over==='Pearl Narrows')assert.equal(r.title,'Galehaven Smokehouse')
    else assert.ok(r.ok,JSON.stringify(r))
  }
  await salt('Rose Steps',/^Well & barge/,0)
  const [a,b]=await reach(17)
  assert.equal(a.interregions.own.cargo.at,'slip');assert.equal(b.interregions.own.cargo,null)
  // Follow the exact same paid hull on two devices. The other captain previously built the loft.
  const phone=pages[1],base=new URL(phone.url()).origin
  await phone.context().clearCookies();await phone.goto(base)
  await phone.getByRole('link',{name:'Use a local test account'}).click()
  await phone.getByRole('button',{name:'Cairn captain'}).click()
  await phone.locator('.bridge-ready').waitFor()
  assert.equal((await read(1)).me.seat,a.me.seat)
  if(process.argv.includes('--contact-study')){
    const p=pages[0],relay=p.locator('#march-slip .salt-relay'),cargo=structuredClone(a.interregions.own.cargo)
    await yard(0);await relay.press('Enter')
    await p.locator('#march-slip .salt-relay[aria-pressed=true]').waitFor()
    await relay.press('Enter')
    await p.locator('#march-slip .salt-relay[aria-pressed=false]').waitFor()
    await relay.press('Enter')
    const [x,y]=await p.locator('#coast-canvas').evaluate(el=>{
      const r=el.getBoundingClientRect()
      for(const dx of [.23,.5,.77])for(const dy of [.38,.56,.73]){
        const x=r.x+r.width*dx,y=r.y+r.height*dy
        if(document.elementFromPoint(x,y)===el)return [x,y]
      }
      throw Error('No uncovered board for wheel cancellation')
    })
    await p.mouse.move(x,y);await p.mouse.wheel(0,-48)
    await p.locator('#march-slip .salt-relay[aria-pressed=false]').waitFor()
    assert.deepEqual((await read(0)).interregions.own.cargo,cargo)
    console.log('Camera follow cancelled by control and wheel; T17 shipment unchanged.')
  }
  // Advance each captain's browser into the same real unloading event separately.
  for(const [i,p] of pages.entries())await frame(i)
  // Hold the second profile's next poll until its own live pointer trial.
  let unlock;const gate=new Promise(r=>{unlock=r})
  await phone.route('**/state*',async route=>{await gate;await route.continue()})
  setTime(a.due)
  for(const [i,p] of pages.entries()){
    if(i)unlock()
    await p.bringToFront()
    await p.emulateMedia({reducedMotion:'no-preference'})
    await p.evaluate(()=>{const c=document.querySelector('#coast-canvas');window.wardPhases=[c.dataset.relay];new MutationObserver(()=>window.wardPhases.push(c.dataset.relay)).observe(c,{attributes:true,attributeFilter:['data-relay']})})
    const film=scenic&&!i&&process.argv.includes('--film-quay')
      ?await (await import('../viewport-recording.mjs')).recordViewport(p.context(),p,path.join(studyDir,'rose-salt-arrival.webm')):null
    if(scenic)await p.evaluate(()=>{
      const c=document.querySelector('#coast-canvas'),frames=[]
      let previous=0
      function sample(now){
        if(c.dataset.relay!=='sailing'){previous=0;return}
        if(previous)frames.push(now-previous)
        previous=now;requestAnimationFrame(sample)
      }
      new MutationObserver(records=>{
        if(c.dataset.relay==='sailing'&&records.some(r=>r.oldValue!=='sailing'))requestAnimationFrame(sample)
      }).observe(c,{attributes:true,attributeFilter:['data-relay'],attributeOldValue:true})
      window.sailingIntervals=frames
    })
    await p.locator('#deck-refresh').press('Enter')
    // Aim at the visible deck cover once it has entered the viewport. A point
    // above the empty foredeck at the screen edge can already be water on tap-up.
    const movingTarget=scenic||process.argv.includes('--contact-study')?'hood':'boat'
    await p.waitForFunction(({key,inset})=>{
      const q=window.wardPoint(key)
      return q?.phase==='sailing'&&q.progress>.77&&q.over==='coast-canvas'&&q.x>inset&&q.x<innerWidth-inset
    },{key:movingTarget,inset:process.argv.includes('--contact-study')?2:22})
    const sailing=await attempt(i,movingTarget,'market','sailing')
    if(process.argv.includes('--contact-study'))console.log('LIVE CONTACT',i,JSON.stringify(sailing))
    if(!process.argv.includes('--contact-before'))assert.ok(sailing.ok&&sailing.onBoat&&sailing.phase==='sailing',JSON.stringify(sailing))
    await p.locator('#coast-canvas').press('Escape')
    await p.waitForFunction(()=>window.wardPoint('sack')?.phase==='unloading'&&window.wardPoint('sack').progress>=.46).catch(async e=>{
      console.log('UNLOAD',i,await p.evaluate(()=>({age:document.querySelector('#deck-age').textContent,hidden:document.hidden,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,phases:window.wardPhases})),(await read(i)).interregions.own);throw e
    })
    const row=await attempt(i,'sack','market','unloading')
    assert.ok(row.ok&&row.onSack&&row.phase==='unloading',JSON.stringify(row))
    await p.waitForFunction(()=>window.wardPoint('boat')?.phase==='settled')
    if(film)await film()
    await p.emulateMedia({reducedMotion:'reduce'})
    await frame(i)
    if(scenic)console.log('SAIL FRAME MS',i,await p.evaluate(()=>{const f=window.sailingIntervals.sort((a,b)=>a-b);return {samples:f.length,median:f[Math.floor(f.length*.5)],p90:f[Math.floor(f.length*.9)]}}))
    const hull=await p.evaluate(()=>window.wardFit());hulls.push(hull);console.log('HULL',i,JSON.stringify(hull))
    if(!original||i===0)assert.equal(hull.clip,0)
    for(const key of ['boat','bow','bales','crossing']){
      await frame(i);const landed=await attempt(i,key,'market','landing')
      if(!original||!i||key!=='bow')assert.ok(landed.ok,JSON.stringify(landed))
    }
    await contactTrials(p,Boolean(i),false)
    if(study){await frame(i);await p.screenshot({path:path.join(studyDir,i?'paid-phone.png':'paid-desktop.png')});console.log('SETTLED',i,await p.evaluate(()=>wardBudget()))}
    if(captures&&(i||!original)){await frame(i);await p.screenshot({path:path.join(out,i?'paid-quay-phone.png':'paid-quay-desktop.png')})}
  }
  console.log('All selections',rows.filter(r=>r.ok).length,'of',rows.length)
  for(const [i,p] of pages.entries()){
    assert.equal((await read(i)).interregions.own.receipt.result,'sold')
    await p.locator('#coast-canvas').focus();await p.keyboard.press('ArrowLeft')
    await p.locator('#deck-context:visible').waitFor();assert.ok(await p.locator('#deck-name').textContent())
  }
  const reopened=await away(19)
  for(const v of reopened)assert.equal(v.interregions.regions[0].uplandRack,2)
  assert.equal(reopened[0].interregions.own.receipt.result,'sold');assert.ok(reopened[1].interregions.own.wardReceipt.accepted)
  for(const i of [0,1]){await frame(i);assert.ok((await attempt(i,'roof',48,'cold')).ok)}
  console.log('SUMMARY',JSON.stringify({hulls,devices:[0,1].map(i=>{
    const d=rows.filter(r=>r.viewport===(i?'390':'1120'))
    return Object.fromEntries(['close','strategic','sailing','unloading','landing','cold'].map(k=>{
      const group=d.filter(r=>r.scale===k);return [k,[group.filter(r=>r.ok).length,group.length]]
    }))
  })}))
}

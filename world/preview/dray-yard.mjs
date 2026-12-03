import assert from 'node:assert/strict'
import {contactTrials,observedCamera,observeContact} from './moving-contact.mjs'
import {execFileSync} from 'node:child_process'
import {mkdir} from 'node:fs/promises'
import {recordViewport} from '../viewport-recording.mjs'

const before=process.argv.includes('--dray-before')
const dir='outputs/tamarisk-dray/'+(before?'before':'after')
export async function observeDray(p){
  for(const file of ['deck.js','coast-mesh.js','coast-camera.js']){
    if(!before&&file!=='coast-camera.js')continue
    await p.route('**/'+file,async route=>{
      const response=await route.fetch()
      let source=before?execFileSync('git',['show','b975532:world/'+file],{encoding:'utf8'}):await response.text()
      if(file==='coast-camera.js'){
        source=observedCamera(source)
        const anchor='  function local(x,y)'
        assert.ok(source.includes(anchor))
        source=source.replace('renderer.render(scene,camera);lastDraw=now',
          'renderer.render(scene,camera);if(window.drayFrames?.length<160)window.drayFrames.push(now);lastDraw=now')
        source=source.replace(anchor,`  window.wellSample=()=>{
          const well=regionalPosition(ochre.nodes.well)
          const world=(x,y,z)=>new T.Vector3(well.x+x,well.y+y,well.z+z)
          const project=p=>{p.project(camera);return [(p.x+1)*w/2,(1-p.y)*h/2]}
          const cart=${before?"world(.72,.30,.54)":"dray?.localToWorld(new T.Vector3(0,.31,.01))"}
          const roof=world(.51,.53,-.29)
          const pos=cart?project(cart):null,canopy=project(roof)
          return {pos,hit:pos&&pick(...pos),over:pos&&document.elementFromPoint(...pos)?.id,roof:canopy,span,frame:renderer.info.render.frame,calls:renderer.info.render.calls,tris:renderer.info.render.triangles}
        }
`+anchor)
        if(!before)source=source.replace(anchor,`  window.drayEnvelope=()=>{
          if(!dray||!yardLoads)return null
          const well=regionalPosition(ochre.nodes.well),screen=v=>{v.project(camera);return [(1+v.x)*w/2,(1-v.y)*h/2]}
          // The tangent to the wheel ruts defines a screen-space separating axis.
          const a=screen(new T.Vector3(well.x,well.y,well.z+1.03)),b=screen(new T.Vector3(well.x+1,well.y,well.z+.91))
          const slope=(b[1]-a[1])/(b[0]-a[0]),norm=Math.hypot(1,slope)
          let shed=-Infinity,load=Infinity,margin=Infinity
          for(const mesh of [dray,yardLoads]){
            const vertices=mesh.geometry.attributes.position
            for(let i=0;i<vertices.count;i++){
              if(mesh===yardLoads&&mesh.userData.tiles[Math.floor(i/3)]!=='well')continue
              const pt=new T.Vector3().fromBufferAttribute(vertices,i).applyMatrix4(mesh.matrixWorld)
              // Exclude flat ground pads and ruts; include the porch, ramplips, columns and awning.
              if(mesh===yardLoads&&pt.y<well.y+.027)continue
              const [x,y]=screen(pt),edge=(y-x*slope)/norm
              margin=Math.min(margin,x,w-x,y,h-y)
              if(mesh===dray)load=Math.min(load,edge);else shed=Math.max(shed,edge)
            }
          }
          return {gap:load-shed,margin}
        }
`+anchor)
      }
      await route.fulfill({response,body:file==='coast-camera.js'?observeContact(source):source})
    })
  }
}
export async function prepareDray({pages,act,visit}){
  for(const [i,p] of pages.entries()){
    await visit(i,'rose')
    await act(i,p.locator('#march-slip').getByRole('button',{name:'Visit Tamarisk Well',exact:true}))
    await act(i,p.locator('#deck-close'))
  }
  // Desktop witnesses one authoritative cart arrival; phone retains its reduced-motion preference.
  await pages[0].bringToFront();await pages[0].emulateMedia({reducedMotion:'no-preference'})
  await pages[0].evaluate(()=>{
    window.drayTravel=[];const end=performance.now()+6500
    function sample(){const s=window.wellSample();if(s.pos)window.drayTravel.push(s.pos);if(performance.now()<end&&window.drayTravel.length<80)requestAnimationFrame(sample)}
    requestAnimationFrame(sample)
  })
}
export async function drayTide(page,advance){
  let stop
  if(process.argv.includes('--dray-film')){
    await mkdir(dir,{recursive:true})
    stop=await recordViewport(page.context(),page,dir+'/salt-dray.webm',{everyNthFrame:1,frameLimit:160})
  }
  try{await advance();if(stop)await page.waitForTimeout(1150)}
  finally{if(stop)await stop()}
}
export async function inspectDray({pages,act,read,captures}){
  if(captures)await mkdir(dir,{recursive:true})
  for(const [i,p] of pages.entries()){
    await p.bringToFront()
    if(!i){await p.waitForTimeout(1100);await p.emulateMedia({reducedMotion:'reduce'})}
    const state=await read(i)
    assert.equal(state.interregions.winter.panLift.cartDue,11)
    assert.equal(state.interregions.regions[0].wellWorks.plan,'shed')
    const sample=()=>p.evaluate(()=>window.wellSample())
    const point=async(key)=>{const at=(await sample())[key];assert.ok(at);if(i)await p.touchscreen.tap(...at);else await p.mouse.click(...at)}
    const canvas=p.locator('#coast-canvas'),name=p.locator('#deck-name')
    for(const scale of ['close','medium']){
      if(scale==='medium'){
        await p.emulateMedia({reducedMotion:'no-preference'})
        await p.evaluate(()=>{window.drayFrames=[]})
        const center=(await sample()).roof
        await p.mouse.move(...center);await p.mouse.wheel(0,160)
        if(!before){
          const shapes=[]
          for(let step=0;step<5;step++){await p.waitForTimeout(100);shapes.push(await p.evaluate(()=>window.drayEnvelope()))}
          console.log('transition clearance',i,shapes.map(s=>[s.gap.toFixed(1),s.margin.toFixed(1)]))
          assert.ok(shapes.every(s=>s.gap>0&&s.margin>0))
          await p.waitForTimeout(250)
        }else await p.waitForTimeout(750)
        const gaps=await p.evaluate(()=>{const f=window.drayFrames;delete window.drayFrames;return f.slice(1).map((t,i)=>t-f[i]).sort((a,b)=>a-b)})
        assert.ok(gaps.length>2)
        console.log('zoom frames',i,gaps.length+1,'median/p90 ms',gaps[Math.floor(gaps.length*.5)].toFixed(1),gaps[Math.floor(gaps.length*.9)].toFixed(1))
        await p.emulateMedia({reducedMotion:'reduce'})
        await p.waitForTimeout(140)
        const next=(await sample()).roof,drift=Math.hypot(next[0]-center[0],next[1]-center[1])
        console.log('wheel anchor drift',i,drift.toFixed(2))
        assert.ok(drift<3)
      }
      const s=await sample()
      const gap=Math.hypot(s.roof[0]-s.pos[0],s.roof[1]-s.pos[1])
      console.log('DRAY',i,scale,JSON.stringify(s),'center gap',gap.toFixed(1))
      if(captures)await p.screenshot({path:dir+'/'+(i?'phone':'desktop')+'-'+scale+'.png'})
      await point('pos')
      const picked=await p.locator('#deck-context').isVisible()
      console.log('cart input',i,scale,picked?await name.textContent():'miss')
      if(!before||picked)assert.equal(await name.textContent(),before?'Tamarisk Well':'Fennec salt dray')
      if(!before)assert.ok(picked)
      if(!before){
        assert.match(await p.locator('#deck-detail').innerText(),/1 public salt lot.*T11/)
        await p.locator('#deck-view').press('Enter')
        assert.equal(await p.getByLabel('Select a place on the strategic map').inputValue(),'well')
        await p.locator('#deck-view').press('Enter')
        assert.equal(await name.textContent(),'Fennec salt dray')
      }
      if(picked)await act(i,p.locator('#deck-close'))
      await point('roof');await p.locator('#deck-context:visible').waitFor();assert.equal(await name.textContent(),'Tamarisk Well')
      if(!before){
        await p.locator('#deck-action').press('Enter')
        await name.getByText('Fennec salt dray',{exact:true}).waitFor()
        await p.locator('#deck-action').press('Enter')
        assert.equal(await name.textContent(),'Tamarisk Well')
      }
      await act(i,p.locator('#deck-close'))
    }
    await contactTrials(p,Boolean(i),true)
    const box=await canvas.boundingBox(),x=box.width*.42,y=box.height*.37,prior=(await sample()).roof
    await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+35,y+19,{steps:5});await p.mouse.up()
    await p.waitForTimeout(120)
    assert.ok(await p.locator('#deck-context').isHidden())
    const after=(await sample()).roof
    assert.ok(Math.hypot(after[0]-prior[0],after[1]-prior[1])>15)
    const first=await sample();await p.waitForTimeout(350)
    const idle=(await sample()).frame-first.frame
    assert.equal(idle,0);assert.deepEqual(await read(i),state)
    if(!i&&!before){
      const travel=await p.evaluate(()=>{const pts=window.drayTravel;if(!pts.length)return 0;return Math.max(...pts.map(q=>Math.hypot(q[0]-pts[0][0],q[1]-pts[0][1])))})
      console.log('Witnessed dray travel px',travel.toFixed(1));assert.ok(travel>12)
    }
  }
}

import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdir} from 'node:fs/promises'
import path from 'node:path'
import {recordViewport} from './viewport-recording.mjs'

export async function roseVoyage({open,close,reach,view,restart}){
  const before=process.argv.includes('--before'),film=process.argv.includes('--film')
  const out=path.join('outputs','rose-steps',before?'before':'after')
  await mkdir(out,{recursive:true})
  const modules=['coast-camera.js','coast-mesh.js','regional-instrument.js']
  async function inspect(page){
    for(const name of modules){
      if(!before&&name!=='coast-camera.js')continue
      await page.route('**/'+name,async route=>{
        const response=await route.fetch()
        let body=before?execFileSync('git',['show','47668e2:world/'+name],{encoding:'utf8'}):await response.text()
        if(name==='coast-camera.js'){
          const draw='renderer.render(scene,camera)'
          assert.ok(body.includes(draw))
          body=body.replace(draw,'const benchStart=performance.now();'+draw+';window.saltDraw=[renderer.info.render.calls,renderer.info.render.triangles];if(window.sampleSalt)window.sampleSalt.push([now,performance.now()-benchStart]);'+(before?'':"if(roadArm){window.armAngle=roadArm.rotation.z;window.passDust=dustStream.visible;const tip=roadArm.localToWorld(new T.Vector3(.25,0,0)).project(camera);window.saltHit=[(tip.x+1)*w/2,(1-tip.y)*h/2]}"))
        }
        await route.fulfill({response,body})
      })
    }
  }
  const pages=[],own=i=>open(i,{reducedMotion:i?'no-preference':'reduce',beforeNavigation:inspect})
  const act=(i,b)=>i?b.press('Enter'):b.tap()
  const desk=i=>pages[i].locator('#march-slip'),canvas=i=>pages[i].locator('#coast-canvas')
  async function yard(i){const p=pages[i];await act(i,p.locator('#region-index'));await act(i,p.locator('#deck-march'));await desk(i).waitFor()}
  async function sample(i,label){
    const p=pages[i];await p.waitForTimeout(i?850:200)
    await p.evaluate(()=>{window.sampleSalt=[]});await p.waitForTimeout(950)
    const result=await p.evaluate(()=>{
      const samples=window.sampleSalt;window.sampleSalt=null
      const median=a=>a.length?a.sort((x,y)=>x-y)[Math.floor(a.length/2)].toFixed(2):null
      return {scene:window.saltDraw,frames:samples.length,interval:median(samples.slice(1).map((s,j)=>s[0]-samples[j][0])),submit:median(samples.map(s=>s[1]))}
    })
    console.log(label,i?'desktop':'phone',result)
    if(!i)assert.equal(result.frames,0)
  }
  for(const i of [0,1]){
    const p=pages[i]=await own(i)
    await act(i,p.locator('#deck-found'));await p.locator('#deck-charter-name').fill(i?'Copper Saddle':'Well Lantern')
    await p.locator('#deck-merchant').check();await act(i,p.locator('#deck-founder button[type=submit]'))
    await p.locator('#footing-choices button').first().waitFor()
    await act(i,p.locator('#deck-wide'));await p.locator('#voyage[data-wide=true]').waitFor()
    await act(i,p.locator('#strategic-atlas').getByRole('button',{name:'Ochre March',exact:true}))
    await p.locator('#deck-name').getByText('Rose Steps',{exact:true}).waitFor()
    await desk(i).getByRole('button',{name:/Ridge road .*T10/}).waitFor()
    await desk(i).getByRole('button',{name:/Well & barge .*T8/}).waitFor()
    await act(i,p.locator('#deck-close'));await sample(i,'T4 delay')
    if(!before){
      assert.equal(await canvas(i).getAttribute('data-ridge-arm'),'held')
      assert.deepEqual(await p.evaluate(()=>[window.armAngle,window.passDust]),[0,false])
    }
    await p.screenshot({path:path.join(out,i?'booking-arm.png':'booking-phone.png')})
    if(!before){
      const [x,y]=await p.evaluate(()=>window.saltHit)
      if(i)await canvas(i).click({position:{x,y}});else await canvas(i).tap({position:{x,y}})
      await desk(i).waitFor();assert.equal(await p.locator('#deck-name').textContent(),'Rose Steps')
    }else await yard(i)
    const rivalBefore=i?await view(0):null
    await act(i,desk(i).getByRole('button',{name:i?/Ridge road/:/Well & barge/}))
    await act(i,desk(i).locator('.march-file'));await desk(i).getByRole('button',{name:'Withdraw order',exact:true}).waitFor()
    if(i)assert.deepEqual(await view(0),rivalBefore,'Filing at the same pan must keep the earlier captain’s view private')
    await act(i,p.locator('#deck-close'))
  }
  const stop=film?await recordViewport(pages[1].context(),pages[1],path.join(out,'packing-the-ridge-train.webm'),{everyNthFrame:2,frameLimit:120}):null
  try{
    for(const i of [1,0]){
      const v=await reach(i,5);assert.equal(v.interregions.own.cargo.at,'rose')
      if(!before&&i)await pages[i].locator('#coast-canvas[data-relay=packing]').waitFor()
      await pages[i].waitForTimeout(i?1150:180)
      if(!before)assert.equal(await canvas(i).getAttribute('data-relay'),'settled')
    }
  }finally{if(stop)await stop()}
  for(const i of [0,1])await close(i)
  await restart()
  for(const i of [0,1]){
    const p=pages[i]=await own(i);const v=await view(i)
    assert.equal(v.interregions.own.cargo.course,i?'ridge':'barge')
    if(!before)assert.equal(await canvas(i).getAttribute('data-relay'),'settled','Cold reopen must not replay packing')
    await yard(i);await act(i,p.locator('#deck-wide'));await p.locator('#voyage[data-wide=true]').waitFor()
    await sample(i,'T5 shipment chart')
    if(i)await p.screenshot({path:path.join(out,'ridge-chart.png')})
  }
  const stalled=await reach(1,6);assert.equal(stalled.interregions.own.cargo.at,'rose')
  assert.equal(stalled.interregions.own.receipt.result,'held')
  assert.equal((await reach(0,6)).interregions.own.cargo.at,'well')
  const barge=await reach(0,8);assert.equal(barge.interregions.own.receipt.tide,8)
  const forecast=barge.interregions.regions[0].courses
  assert.deepEqual([forecast.ridge.tide,forecast.barge.tide],[11,12])
  const phone=pages[0];await act(0,phone.locator('#deck-wide'));await phone.locator('#voyage[data-wide=false]').waitFor();await yard(0);await act(0,desk(0).getByRole('button',{name:'Visit Rose Steps'}))
  await act(0,phone.locator('#deck-close'));await phone.waitForTimeout(220)
  if(!before){
    assert.equal(await canvas(0).getAttribute('data-ridge-arm'),'clear')
    assert.ok(await phone.evaluate(()=>window.armAngle>1&&window.passDust),'Even with dust at the pass today, a new booking crosses after it clears')
  }
  await phone.screenshot({path:path.join(out,'clear-phone.png')})
  assert.ok(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await yard(0);await act(0,desk(0).getByRole('button',{name:'Visit Rose Steps'}))
  assert.equal(barge.interregions.regions[0].supply.rose,0)
  await act(0,desk(0).getByRole('button',{name:'Visit Fennec Pans'}))
  await act(0,desk(0).getByRole('button',{name:/Ridge road .*T11/}));await act(0,desk(0).locator('.march-file'))
  await desk(0).getByRole('button',{name:'Withdraw order',exact:true}).waitFor()
  const booked=await reach(0,9);assert.equal(booked.interregions.own.cargo.course,'ridge')
  const ridge=await reach(1,10);assert.equal(ridge.interregions.own.receipt.tide,10)
  assert.equal((await reach(0,10)).interregions.own.cargo.at,'pass')
  const clear=await reach(0,11);assert.equal(clear.interregions.own.receipt.tide,11)
  assert.equal(clear.interregions.own.receipt.result,'sold');console.log('Clear ridge sold T11 for',clear.interregions.own.receipt.amount)
  console.log('Sold: barge T8 for',barge.interregions.own.receipt.amount,'and ridge T10 for',ridge.interregions.own.receipt.amount,'. T8 booking forecasts ridge T11, barge T12.')
}

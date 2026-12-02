import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdir} from 'node:fs/promises'
import path from 'node:path'
import {recordViewport} from './viewport-recording.mjs'

export async function wickVoyage({open,close,reach,view,restart}){
  const before=process.argv.includes('--before'),film=process.argv.includes('--film')
  const out=path.join('outputs','cairnwick-lights',before?'before':'after')
  await mkdir(out,{recursive:true})
  const pages=[],use=(i,b)=>i?b.press('Enter'):b.tap()
  async function enter(i,name){
    const p=pages[i]=await open(i,{reducedMotion:i?'no-preference':'reduce',beforeNavigation:async p=>{
      for(const f of ['coast-camera.js','winter-mesh.js','winter-instrument.js']){
        if(!before&&f!=='coast-camera.js')continue
        await p.route('**/'+f,async r=>{
          const response=await r.fetch()
          let body=before?execFileSync('git',['show','8e0e65b:world/'+f],{encoding:'utf8'}):await response.text()
          if(f==='coast-camera.js'){
            const draw='renderer.render(scene,camera)';assert.ok(body.includes(draw))
            body=body.replace(draw,draw+";window.sceneCost=[renderer.info.render.calls,renderer.info.render.triangles];"+(before?'':"if(ice){const mark=ice.userData.road.lens;const pt=mark.localToWorld(new T.Vector3(0,mark.visible?.12:-.29,0)).project(camera);window.lensHit={x:(pt.x+1)*w/2,y:(1-pt.y)*h/2};window.lampVisible=mark.visible}"))
          }
          await r.fulfill({response,body})
        })
      }
    }})
    if(name){
      await use(i,p.locator('#deck-found'));await p.locator('#deck-charter-name').fill(name)
      await p.locator('#deck-merchant').check();await use(i,p.locator('#deck-founder button[type=submit]'))
      await p.locator('#footing-choices button').first().waitFor()
    }
    return p
  }
  const paper=i=>pages[i].locator('#winter-slip'),canvas=i=>pages[i].locator('#coast-canvas')
  const station=async i=>{await use(i,pages[i].locator('#region-index'));await use(i,pages[i].locator('#deck-winter'));await paper(i).waitFor()}
  const gate=async i=>{await use(i,paper(i).getByRole('button',{name:'Compare ice road and lee cutter at Blue Gate'}));await paper(i).locator('.ice-comparison').waitFor()}
  const calm=async i=>{await use(i,pages[i].locator('#deck-close'));await pages[i].waitForTimeout(i?850:150)}
  async function sample(i,name){
    const p=pages[i],el=canvas(i)
    const first=Number(await el.getAttribute('data-draws'))
    await p.waitForTimeout(950)
    const frames=Number(await el.getAttribute('data-draws'))-first
    if(!i)assert.equal(frames,0)
    console.log(name,{frames,scene:await p.evaluate(()=>window.sceneCost)})
    await p.screenshot({path:path.join(out,name+'.png')})
  }
  let p=await enter(1,'Spruce Runner');await reach(1,5);await station(1)
  await use(1,paper(1).getByRole('button',{name:'Visit Amber Strand'}))
  await use(1,paper(1).getByRole('button',{name:/^Lee cutter/}))
  await use(1,paper(1).locator('.winter-file'));await use(1,paper(1).locator('.booking-confirm'));await paper(1).getByRole('button',{name:'Withdraw pitch run'}).waitFor()
  const lost=await reach(1,6);assert.equal(lost.interregions.own.winterReceipt.result,'missed')
  assert.equal(lost.interregions.fishery.companyRun.source,'drift')
  assert.equal(lost.interregions.own.credit,0);assert.equal(lost.interregions.own.cargo,null)
  await use(1,paper(1).getByRole('button',{name:'Visit Cairnwick Station'}));await gate(1)
  assert.deepEqual([lost.interregions.winter.courses.runners.tide,lost.interregions.winter.courses.cutter.tide],[9,10])
  await calm(1);await sample(1,'paired-lights')
  if(!before){
    assert.equal(await p.evaluate(()=>window.lampVisible),true)
    await canvas(1).click({position:await p.evaluate(()=>window.lensHit)})
    await paper(1).locator('.ice-comparison').waitFor()
    await use(1,paper(1).getByRole('button',{name:'Return to Cairnwick Station'}))
  }else await station(1)
  await use(1,paper(1).getByRole('button',{name:/^Ice runners/}))
  await use(1,paper(1).locator('.winter-file'));await use(1,paper(1).locator('.booking-confirm'));await paper(1).getByRole('button',{name:'Withdraw pitch run'}).waitFor()
  await close(1);await restart();p=await enter(1)
  assert.equal((await view(1)).me.order.course,'runners')
  await station(1);await calm(1);await sample(1,'pitchworks')
  const stop=film?await recordViewport(p.context(),p,path.join(out,'pitch-to-runners.webm'),{everyNthFrame:2,frameLimit:180}):null
  try{
    const loaded=await reach(1,7);assert.equal(loaded.interregions.own.cargo.source,'frost')
    if(!before)await p.locator('#coast-canvas[data-winter-travel=loading]').waitFor()
    await p.waitForTimeout(1200)
    assert.equal(await canvas(1).getAttribute('data-winter-travel'),'settled')
  }finally{if(stop)await stop()}
  const phone=await enter(0,'Sounding Lamp');await station(0);await gate(0)
  const v=await view(0)
  assert.deepEqual([v.interregions.winter.hard,v.interregions.winter.courses.runners.tide,v.interregions.winter.courses.cutter.tide],[true,15,11])
  assert.equal(v.interregions.own?.cargo??null,null)
  assert.equal(v.interregions.fishery.companyRun.at,'steps')
  assert.ok(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await calm(0);await sample(0,'last-ice-phone')
  if(!before){
    assert.equal(await phone.evaluate(()=>window.lampVisible),false)
    await canvas(0).tap({position:await phone.evaluate(()=>window.lensHit)})
    await paper(0).locator('.gate-reading').getByText(/One lamp/).waitFor()
    assert.equal(await phone.locator('#deck-name').textContent(),'Blue Gate')
  }
  await close(0);await close(1);await restart();p=await enter(1)
  assert.equal((await view(1)).interregions.own.cargo.at,'frost')
  assert.equal(await canvas(1).getAttribute('data-winter-travel'),'settled')
  await station(1);await use(1,p.locator('#deck-wide'))
  await p.locator('#strategic-atlas[data-tracking=true]').waitFor()
  await p.waitForTimeout(850);console.log('T7 strategic shipment',await p.evaluate(()=>window.sceneCost))
  await use(1,p.locator('#deck-wide'));await p.locator('#voyage[data-wide=false]').waitFor()
  await gate(1);await calm(1)
  const crossing=film?await recordViewport(p.context(),p,path.join(out,'runner-at-blue-gate.webm'),{everyNthFrame:2,frameLimit:240}):null
  try{
    await p.waitForTimeout(240)
    const crossed=await reach(1,8);assert.equal(crossed.interregions.own.cargo.at,'gate')
    await p.locator('#coast-canvas[data-winter-travel=sled]').waitFor()
    await p.waitForTimeout(1480)
    assert.equal(crossed.interregions.fishery.companyRun.at,'skerry')
  }finally{if(crossing)await crossing()}
  const paid=await reach(1,9)
  assert.deepEqual([paid.interregions.own.winterReceipt.amount,paid.interregions.winter.pitch,paid.interregions.fishery.companyRun.delivered],[2,2,9])
  assert.deepEqual(await view(1),paid)
  const returned=await enter(0);await station(0);await gate(0)
  await calm(0);await sample(0,'broken-lead')
  const thaw=await reach(0,13)
  assert.equal(thaw.interregions.winter.hard,false);assert.equal(thaw.interregions.winter.courses.runners.held,0)
  await returned.waitForTimeout(250)
  if(!before)assert.equal(await returned.evaluate(()=>window.lampVisible),true)
  assert.ok(await returned.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  console.log('T6 rival took Amber; Cairnwick booking crossed T8, paid two once T9 alongside the NPC. T7 unbooked captain saw T15 sled vs T11 cutter. T13 open water now, clear at next crossing.')
}

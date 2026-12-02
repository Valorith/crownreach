import assert from 'node:assert/strict'
import path from 'node:path'
import {recordViewport} from '../viewport-recording.mjs'

export async function raisingRehearsal({builder,neighbour,out,open,stop,url,timeAt}){
  const pages=[builder,neighbour],canvas=p=>p.locator('#coast-canvas')
  const read=async p=>(await(await p.request.get(url()+'/state')).json())
  const shot=(p,name)=>p.screenshot({path:path.join(out,name+'.png')})
  async function found(p,name){
    await p.goto(url());await p.locator('.bridge-ready').waitFor()
    await p.locator('#deck-found').click();await p.locator('#deck-charter-name').fill(name)
    await p.locator('#deck-merchant').check();await p.locator('#deck-founder button[type=submit]').click()
    await p.locator('#footing-choices button').first().waitFor()
  }
  async function march(p){
    if(!await p.locator('#deck-march').isVisible())await p.locator('#region-index').click()
    await p.locator('#deck-march').click()
    return p.locator('#march-slip')
  }
  async function parcel(p){
    const desk=await march(p)
    await desk.getByRole('button',{name:'Visit Galehaven Smokehouse'}).click()
    const visit=desk.getByRole('button',{name:'Visit Amber Dye Gardens'})
    if(p===neighbour)await visit.tap();else await visit.press('Enter')
    await p.locator('#deck-name').getByText('Amber Dye Gardens',{exact:true}).waitFor()
  }
  async function book(pan){
    const desk=await march(builder)
    await desk.getByRole('button',{name:'Visit '+pan}).click()
    await desk.getByRole('button',{name:/Well & barge/}).click()
    await desk.locator('.march-file').click();await desk.getByRole('button',{name:'Withdraw order'}).waitFor()
  }
  async function reach(tide){
    const v=await read(builder);timeAt(v.due+30000*(tide-v.tide-1)+1)
    await Promise.all(pages.map(async p=>{
      await p.locator('#deck-refresh').press('Enter')
      await p.locator('#deck-age').getByText('Tide '+tide,{exact:true}).waitFor()
    }))
  }
  const results=[]
  async function settle(level,tide){
    await parcel(builder);await parcel(neighbour)
    const before=await read(neighbour)
    const works=builder.locator('#estate-rack')
    await works.getByRole('button',{name:level===1?/Build drying floor/:/Roof the salt loft/}).press('Enter')
    await builder.locator('canvas[data-ward-survey="true"]').waitFor()
    assert.deepEqual(await read(neighbour),before)
    assert.notEqual(await canvas(neighbour).getAttribute('data-ward-survey'),'true')
    for(const p of pages){
      await p.locator('#deck-close').press('Enter')
      await p.locator('#deck-plus').click()
    }
    await builder.waitForTimeout(650)
    const name=level===1?'floor':'roof'
    await shot(builder,name+'-survey')
    const end=level===2?await recordViewport(builder.context(),builder,path.join(out,'reedbank-roof.webm'),{everyNthFrame:1,frameLimit:100}):null
    // Observe all work-state changes, including brief ones between slower screenshots.
    for(const p of pages)await canvas(p).evaluate(c=>{
      window.wardSamples=[]
      window.wardObserver=new MutationObserver(()=>{
        const state=c.dataset.wardWork
        if(window.wardSamples.at(-1)?.state!==state)window.wardSamples.push({state,frame:+c.dataset.draws,at:performance.now()})
      })
      window.wardObserver.observe(c,{attributes:true,attributeFilter:['data-ward-work']})
    })
    try{
      if(end)await builder.waitForTimeout(460)
      await reach(tide)
      await builder.locator('#deck-refresh').press('Enter')
      await builder.waitForFunction(()=>window.wardSamples.some(x=>x.state==='settled')&&document.querySelector('#coast-canvas').dataset.wardWork==='settled')
      await shot(builder,name+'-settled')
      if(end){await builder.waitForTimeout(380);await shot(neighbour,'phone-roof')}
    }finally{if(end)await end()}
    const [motion,still]=await Promise.all(pages.map(p=>p.evaluate(()=>{window.wardObserver.disconnect();return window.wardSamples})))
    assert.deepEqual(motion.map(s=>s.state),[level===1?'laying':'raising','settled'])
    if(level===1)assert.deepEqual(still.map(x=>x.state),['laying','settled'])
    else assert.ok(still.every(s=>s.state==='settled'))
    const state=await read(builder),other=await read(neighbour),market=state.interregions.regions[0]
    assert.equal(market.uplandRack,level);assert.equal(state.interregions.own.wardReceipt.accepted,true)
    assert.deepEqual(other.interregions.regions[0],market);assert.equal(other.me.order,null)
    await Promise.all(pages.map(p=>p.locator('#deck-refresh').click()))
    assert.deepEqual(await read(builder),state)
    results.push({level,tide,capacity:market.capacity,credit:state.interregions.own.credit,frames:motion.at(-1).frame-motion[0].frame,ms:Math.round(motion.at(-1).at-motion[0].at)})
  }
  await neighbour.setViewportSize({width:390,height:844})
  await neighbour.emulateMedia({reducedMotion:'no-preference'})
  await found(builder,'Reedbank Joiners');await found(neighbour,'Fen Wharf')
  await book('Rose Steps');await reach(8);await settle(1,9)
  await neighbour.emulateMedia({reducedMotion:'reduce'})
  await book('Fennec Pans');await reach(13);await settle(2,14)
  await neighbour.waitForTimeout(180)
  const frames=await canvas(neighbour).getAttribute('data-draws');await neighbour.waitForTimeout(500)
  assert.equal(await canvas(neighbour).getAttribute('data-draws'),frames)
  const settled=await read(builder)
  for(const p of pages)await p.goto('about:blank')
  await stop();await open('first');await builder.goto(url())
  await builder.locator('canvas[data-ward-level="2"][data-ward-work="settled"]').waitFor()
  assert.deepEqual(await read(builder),settled)
  // Force this independent phone profile down the genuine non-WebGL entry.
  await neighbour.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(k,...args){return /webgl/.test(k)?null:get.call(this,k,...args)}
  })
  await neighbour.goto(url())
  const ledger=neighbour.locator('#march-ledger')
  await ledger.getByRole('button',{name:'Visit Galehaven Smokehouse'}).tap()
  await ledger.getByText(/Reedbank salt loft.*7 public racks/).waitFor()
  assert.equal((await read(neighbour)).me.name,'Fen Wharf')
  const geometry=await builder.evaluate(async()=>{
    const {reedbank,wardRig}=await import('/coast-mesh.js')
    const stats={}
    for(const level of [1,2]){
      const mesh=reedbank(2,'clear',null,false,level)
      stats['stage'+level+'PositionBytes']=4*mesh.userData.wardParts.reduce((sum,[a,b])=>sum+b-a,0)
      mesh.geometry.dispose();mesh.material.dispose()
    }
    const rig=wardRig(false);stats.rigTriangles=rig.geometry.getAttribute('position').count/3
    rig.geometry.dispose();rig.material.dispose();return stats
  })
  console.log(JSON.stringify({results,geometry,coldRoof:true,phoneLedger:true,reducedIdleFramesIn500ms:0,out}))
}

import assert from 'node:assert/strict'
import path from 'node:path'

export async function playReedbank({open,close,view,reach,salt,berth,pages,mkdir,output,idle,restart}){
  await mkdir(output,{recursive:true})
  const market=v=>v.interregions.regions.find(region=>region.id==='ochre')
  async function charter(i,name){
    const p=await open(i)
    await p.locator('#deck-found').click();await p.locator('#deck-charter-name').fill(name)
    await p.locator('#deck-merchant').check()
    await p.locator('#deck-founder button[type=submit]').press('Enter')
    await p.locator('#deck-name').getByText('Harbour bearings').waitFor()
  }
  async function visit(i,label,shot){
    const p=pages[i],desk=p.locator('#march-slip')
    if(!await desk.isVisible()){
      if(!await p.locator('#deck-march').isVisible())await p.locator('#region-index').press('Enter')
      await p.locator('#deck-march').press('Enter')
    }
    await desk.getByRole('button',{name:'Visit Galehaven Smokehouse'}).press('Enter')
    await desk.locator('.march-terms').getByText(label,{exact:false}).waitFor()
    await p.locator('#deck-close').press('Enter')
    await p.waitForTimeout(450)
    if(shot){
      await p.screenshot({path:path.join(output,shot+'.png')})
      const draws=async()=>p.locator('#coast-canvas').evaluate(async canvas=>{
        const start=performance.now(),first=Number(canvas.dataset.draws)
        await new Promise(resolve=>setTimeout(resolve,1200))
        return Math.round((Number(canvas.dataset.draws)-first)*1000/(performance.now()-start))
      })
      const resting=await draws()
      await p.emulateMedia({reducedMotion:'no-preference'})
      await p.locator('#deck-refresh').press('Enter')
      const normal=await draws()
      console.log(JSON.stringify({stage:label,reducedRestingDrawsPerSecond:resting,normalDrawsPerSecond:normal}))
      await p.emulateMedia({reducedMotion:'reduce'})
    }
  }
  await charter(1,'Willow Hands')
  if(!idle)await salt(1,true)
  await reach(1,9)
  if(!idle)await berth(1)
  const atTen=await reach(1,10)
  if(!idle){
    assert.equal(atTen.interregions.fishery.berth.seat,atTen.me.seat)
    assert.equal(market(atTen).riverLots,1)
    await visit(1,'Reedbank cooperage')
  }
  await charter(0,'Glasswake')
  if(!idle){
    const before=await view(1)
    await salt(0)
    assert.deepEqual(await view(1),before)
  }
  await close(0);await close(1);await restart()
  await open(1);await open(0)
  if(!idle){
    assert.equal((await view(0)).me.order.type,'regional-load')
    assert.equal((await view(1)).me.order,null)
  }
  const grown=await reach(0,14),rival=await reach(1,14),yard=market(grown)
  assert.deepEqual(yard,market(rival))
  assert.equal(yard.riverLots,idle?0:2);assert.equal(yard.capacity,idle?4:5)
  if(!idle){
    assert.equal(grown.interregions.own.receipt.result,'sold')
    assert.ok(grown.interregions.own.receipt.amount>0)
    assert.equal(grown.interregions.own.receipt.tide,14)
  }
  const title=idle?'Reedbank landing':'Reedbank market'
  await visit(1,title,idle?'landing-t14':'market-t14')
  await visit(0,title)
  const overview=pages[0].locator('#deck-wide')
  await overview.press('Enter');await pages[0].locator('#voyage[data-wide=true]').waitFor()
  const pin=pages[0].getByRole('button',{name:'Pearl Narrows',exact:true})
  assert.equal(await pin.getAttribute('aria-description'),title)
  await pin.press('Enter')
  await pages[0].locator('#march-slip .march-terms').getByText(title,{exact:false}).waitFor()
  const again=await reach(0,14)
  assert.deepEqual(market(again),yard);assert.deepEqual(again.interregions.own,grown.interregions.own)
  await close(0);await close(1);await restart();await open(0);await open(1)
  assert.deepEqual((await view(0)).interregions.own,grown.interregions.own)
  assert.deepEqual(market(await view(1)),yard)
  const restored=pages[0]
  await restored.locator('#coast-canvas').evaluate(canvas=>{
    canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()
  })
  const ledger=restored.locator('#march-ledger')
  await ledger.getByRole('button',{name:'Visit Galehaven Smokehouse'}).press('Enter')
  await ledger.locator('.march-terms').getByText(title,{exact:false}).waitFor()
  console.log(JSON.stringify({tide:14,deliveries:yard.riverLots,racks:yard.capacity,lateSale:grown.interregions.own.receipt?.amount??0,elapsedOnly:idle}))
}

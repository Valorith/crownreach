import assert from 'node:assert/strict'
import path from 'node:path'

export async function playReedbank({open,close,view,reach,salt,berth,pages,mkdir,output,idle,timber,restart}){
  await mkdir(output,{recursive:true})
  const market=v=>v.interregions.regions.find(region=>region.id==='ochre')
  async function charter(i,name){
    const p=await open(i)
    await p.locator('#deck-found').click();await p.locator('#deck-charter-name').fill(name)
    await p.locator('#deck-merchant').check()
    await p.locator('#deck-founder button[type=submit]').press('Enter')
    await p.locator('#deck-name').getByText('Harbour bearings').waitFor()
  }
  async function visit(i,label,shot,keepDesk=false){
    const p=pages[i],desk=p.locator('#march-slip')
    if(!await desk.isVisible()){
      if(!await p.locator('#deck-march').isVisible())await p.locator('#region-index').press('Enter')
      await p.locator('#deck-march').press('Enter')
    }
    await desk.getByRole('button',{name:/^(Visit|Watch) Galehaven Smokehouse$/}).press('Enter')
    await desk.locator('.march-terms').getByText(label,{exact:false}).waitFor()
    if(keepDesk)return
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
  if(process.argv.includes('--high-walk')){
    const response=process.argv.includes('--brace')?'brace':process.argv.includes('--ridge')?'ridge':'wait'
    await reach(1,18);await reach(0,18);await visit(1,title,null,true);await visit(0,title,null,true)
    const quay=pages[0].locator('#march-slip .river-tenders'),ship=pages[1].locator('#march-slip')
    await quay.getByText(/Surge T21/).waitFor()
    await ship.getByRole('button',{name:'Visit Rose Steps'}).press('Enter')
    await ship.getByRole('button',{name:response==='ridge'?/Ridge road/:/Well & barge.*T26/}).press('Enter')
    await ship.locator('.march-file').press('Enter');await ship.getByText('Withdraw order').waitFor()
    const before=await view(1)
    if(response==='brace'){
      const raise=quay.getByRole('button',{name:'Raise towpath · 2 stores'})
      assert.ok((await raise.boundingBox()).height>=44)
      await raise.tap();assert.equal((await view(0)).me.order,null)
      await quay.getByText(/No later timber sale/).waitFor()
      await quay.getByRole('button',{name:'Confirm high walk · 2 stores'}).tap()
      await pages[0].locator('#march-slip').getByText('Withdraw order').waitFor()
      assert.deepEqual(await view(1),before)
    }
    await close(0);await close(1);await restart();await open(0);await open(1)
    assert.equal((await view(0)).me.order?.use,response==='brace'?'brace':undefined)
    assert.equal((await view(1)).me.order?.course,response==='ridge'?'ridge':'barge')
    const prepared=await reach(0,19)
    if(response==='brace')assert.equal(market(prepared).towpath.used,'brace')
    const water=await reach(1,22);await reach(0,22)
    const receipt=water.interregions.own.receipt
    assert.equal(receipt.result,response==='wait'?'held':'sold')
    await visit(1,title,null,true)
    await pages[1].locator('#march-slip .river-tenders small').getByText(response==='brace'?/High water/:/(barges resume|Opens) T26/).waitFor()
    await pages[1].locator('#deck-close').press('Enter');await pages[1].waitForTimeout(500)
    await pages[1].screenshot({path:path.join(output,'high-walk-'+response+'-t22.png')})
    const end=await reach(1,27),payment=end.interregions.own.receipt
    assert.equal(payment.result,'sold');assert.equal(payment.tide,response==='brace'?22:response==='ridge'?21:26)
    assert.equal(market(end).riverLots,2)
    assert.deepEqual((await reach(1,27)).interregions.own,end.interregions.own)
    console.log(JSON.stringify({response,tide22:receipt.result,paid:payment.tide,credits:payment.amount}))
    return
  }
  if(timber){
    await reach(1,18);await visit(1,title,null,true)
    const ship=pages[1].locator('#march-slip')
    await ship.getByText(/Surge T21/).waitFor()
    await ship.getByRole('button',{name:'Visit Rose Steps'}).press('Enter')
    await ship.getByRole('button',{name:/Well & barge.*T26/}).press('Enter')
    await ship.locator('.march-file').press('Enter')
    await ship.getByText('Withdraw order').waitFor()
    const ready=await reach(1,21)
    assert.equal(ready.interregions.own.cargo.at,'slip')
    await reach(0,21)
    const phone=pages[0]
    await phone.locator('#deck-wide').press('Enter')
    const region=phone.getByRole('button',{name:/^Pearl Narrows/})
    const showRegions=phone.getByRole('button',{name:'Show regions'})
    await region.or(showRegions).first().waitFor()
    if(await showRegions.isVisible())await showRegions.press('Enter')
    await region.waitFor()
    assert.match(await region.getAttribute('aria-description'),/towpath out until T26/)
    await region.press('Enter')
    await phone.locator('#march-slip .march-terms').getByText(title,{exact:false}).waitFor()
    const controls=pages[0].locator('#march-slip .river-tenders')
    const choice=controls.getByRole('button',{name:timber==='sale'?/Sell · 3/:/Reopen · T22/})
    const size=await choice.boundingBox();assert.ok(size&&size.width>=44&&size.height>=44)
    if(timber==='sale')await choice.tap();else await choice.press('Enter')
    await pages[0].locator('#march-slip').getByText('Withdraw order').waitFor({timeout:3500}).catch(async error=>{
      throw new Error(error.message+' Filed '+JSON.stringify((await view(0)).me.order)+'; visible ticket '+await pages[0].locator('#march-slip').innerText())
    })
    if(timber==='repair')await pages[0].waitForFunction(()=>document.activeElement?.classList.contains('march-file'))
    assert.deepEqual(await view(1),ready)
    await close(0);await close(1);await restart();await open(0);await open(1)
    assert.equal((await view(0)).me.order.use,timber)
    const after=await reach(0,22),other=await reach(1,22)
    const run=market(after).towpath
    assert.equal(run.used,timber);assert.equal(market(after).riverLots,2)
    assert.equal(after.interregions.own.credit,grown.interregions.own.credit+(timber==='sale'?3:0))
    assert.equal(other.interregions.own.receipt.result,timber==='sale'?'held':'sold')
    await visit(1,title,timber+'-t22')
    await close(0);await close(1);await restart();await open(0);await open(1)
    assert.deepEqual((await view(0)).interregions.own,after.interregions.own)
    assert.deepEqual((await view(1)).interregions.own,other.interregions.own)
    const ledgerPage=pages[0]
    await ledgerPage.locator('#coast-canvas').evaluate(canvas=>canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
    const ledger=ledgerPage.locator('#march-ledger')
    await ledger.getByRole('button',{name:'Visit Galehaven Smokehouse'}).press('Enter')
    await ledger.locator('.river-tenders small').getByText(timber==='sale'?/Timber sold/:/Towpath rebuilt/).waitFor()
    const end=await reach(1,26)
    assert.equal(end.interregions.own.receipt.tide,timber==='sale'?26:22)
    assert.equal(end.interregions.own.receipt.result,'sold')
    console.log(JSON.stringify({timber,haulerCredit:after.interregions.own.credit,opens:run.opens,arrival:end.interregions.own.receipt.tide,saltFare:end.interregions.own.receipt.amount}))
    return
  }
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

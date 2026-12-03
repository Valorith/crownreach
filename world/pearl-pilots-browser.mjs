import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import path from 'node:path'

// This test-only camera instrument supplies framing and a screen point for the physical pick.
// Ownership, orders, balances, inspection and refresh all go through the normal local game.
async function lens(p){
  await p.route('**/coast-camera.js',async route=>{
    const response=await route.fetch(),source=await response.text(),anchor='scene.add(built.ground,built.shallows)'
    assert.ok(source.includes(anchor))
    await route.fulfill({response,body:source.replace(anchor,anchor+';window.pilotLens={frame:id=>{go(id);zoom(.74);wake()},point:id=>project(id,.06)}')})
  })
}
export async function pearlTrial({open,close,view,reach,restart,found,landing}){
  const guarded=process.argv.includes('--hold'),out=path.join('outputs','pearl-pilots')
  const name=guarded?'defended':'relit'
  await mkdir(out,{recursive:true})
  let p=await found(1,'Sunport Sounder','Sunport')
  for(const [i,id] of [28,43,68].entries()){await landing(p,id,1,false,'shelter');await reach(1,5+i)}
  await reach(1,10);await landing(p,65,3,false,'shelter')
  const captured=await reach(1,11)
  assert.equal(captured.owners[65],captured.me.seat)
  if(process.argv.includes('--tender')){
    await found(0,'Late Finch')
    await close(0);await close(1);await restart()
    async function inspect(i){
      const page=await open(i,{beforeNavigation:lens})
      await page.waitForFunction(()=>window.pilotLens)
      await page.evaluate(()=>window.pilotLens.frame(65))
      await page.waitForTimeout(450)
      const pt=await page.evaluate(()=>window.pilotLens.point(65))
      if(i)await page.locator('#coast-canvas').click({position:pt})
      else await page.locator('#coast-canvas').tap({position:pt})
      return page
    }
    const owner=await inspect(1),visitor=await inspect(0)
    const desk=owner.locator('#pilot-tender'),others=visitor.locator('#pilot-tender')
    await desk.getByText(/Pearl offers 4 stores/).waitFor()
    await others.getByText(/Pearl offers 4 stores/).waitFor()
    assert.equal(await others.getByRole('button').count(),0)
    if(guarded){
      await owner.locator('#watch-policy').press('Enter')
      await owner.locator('#watch-policy').getByText('Switch to harvest').waitFor()
    }else{
      await desk.getByRole('button',{name:'Review sale'}).press('Enter')
      assert.equal((await view(1)).me.order,null)
      await owner.screenshot({path:path.join(out,'funded-tender.png')})
      await desk.getByRole('button',{name:'Sell light · 4 stores'}).press('Enter')
      await desk.getByRole('button',{name:'Withdraw deed'}).waitFor()
    }
    assert.equal((await view(0)).kingdoms[captured.me.seat].order,undefined)
    await close(0);await close(1);await restart()
    const returned=await inspect(1)
    assert.equal((await view(1)).me.order?.type,guarded?undefined:'pilot-deed')
    const resolved=await reach(1,12)
    assert.equal(resolved.owners[65],guarded?captured.me.seat:3)
    const after=await reach(1,14)
    assert.equal(after.owners[65],guarded?captured.me.seat:3)
    await returned.locator('#deck-detail').getByText(guarded?/Pearl pilots turned back/:/Pearl bought the light/).waitFor()
    await returned.screenshot({path:path.join(out,guarded?'tender-watch.png':'tender-sale.png')})
    const finch=await open(0)
    assert.deepEqual((await view(0)).coast,after.coast)
    await landing(finch,35,1,true,'shelter');await reach(0,15)
    await landing(finch,24,1,true,'shelter')
    assert.deepEqual((await reach(0,16)).me.supplied,[24,35])
    console.log(JSON.stringify({response:guarded?'watch':'sale',captainStoresT12:resolved.me.stores,holderT14:after.owners[65],lateSuppliedT16:[24,35]}))
    return
  }
  if(guarded){
    await p.locator('#deck-ledger').press('Enter')
    if(!await p.locator('#orders').isVisible())await p.getByRole('button',{name:'Coastal orders'}).press('Enter')
    await p.locator('#policy').selectOption('watch');await p.locator('#watch-at').selectOption('65')
    await p.locator('#target').selectOption('');await p.locator('#send').press('Enter')
    await p.locator('#message').getByText(/Orders saved/).waitFor()
    await p.locator('#back-bridge').press('Enter')
  }
  const v=await reach(1,13)
  assert.equal(v.coast.lightSignal,undefined);assert.equal(v.owners[61],3)
  await close(1);await restart();p=await open(1,{beforeNavigation:lens})
  await reach(1,14)
  assert.deepEqual((await view(1)).coast.lightSignal,{tide:14,holder:guarded?v.me.seat:3})
  await close(1);await restart();p=await open(1,{beforeNavigation:lens})
  await p.waitForFunction(()=>window.pilotLens)
  await p.evaluate(()=>window.pilotLens.frame(65));await p.waitForTimeout(400)
  const point=await p.evaluate(()=>window.pilotLens.point(65))
  await p.locator('#coast-canvas').click({position:point})
  const phrase=guarded?'Pearl pilots turned back':'Pearl pilots relit the station'
  await p.locator('#deck-detail').getByText(new RegExp(phrase)).waitFor()
  await p.screenshot({path:path.join(out,name+'.png')})
  await p.locator('#deck-ledger').press('Enter')
  await p.locator('#map [data-id="65"]').first().press('Enter')
  await p.locator('#tile-reading').getByText(new RegExp(phrase)).waitFor()
  const late=await found(0,'Late Finch')
  assert.deepEqual((await view(0)).coast.lightSignal,(await view(1)).coast.lightSignal)
  await landing(late,35,1,true,'shelter');await reach(0,15)
  await landing(late,24,1,true,'shelter');assert.deepEqual((await reach(0,16)).me.supplied,[24,35])
  console.log(name+' | station public after cold T14 | secondary landing held by Pearl | two supplied titles for T14 entrant by T16')
}

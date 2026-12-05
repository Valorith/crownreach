import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {settleJungle} from '../world/jungle-economy.mjs'
import {publicBastBundles} from '../world/plait-bast-comb.js'
import {stablePiece} from './fixtures/board-piece.mjs'
import {origin} from './fixtures/site-world.mjs'

export async function checkBastComb({people,withChart,state,locate,snapshot,openWorker,getDB}){
  const out='outputs/fieldworks-20'
  await mkdir(out,{recursive:true})
  for(const bad of [undefined,-1,1.5,4,'2'])assert.equal(publicBastBundles(bad),null)
  const [maker,,observer]=people
  const opening=await snapshot(),initial=await state(maker),tide=initial.tide+1
  const settle=row=>{
    const w=JSON.parse(row.state)
    settleJungle(w,w.kingdoms.filter(Boolean),tide)
    w.tide=tide
    return w
  }
  async function restore(w){
    assert.equal(w.due,JSON.parse(opening.state).due)
    const row=await snapshot()
    const changed=await getDB().prepare('UPDATE crw_sea SET revision=revision+1,state=? WHERE id=1 AND revision=?')
      .bind(JSON.stringify(w),row.revision).run()
    assert.equal(changed.meta.changes,1)
  }
  const writes=await withChart(maker,390,async(page,use)=>{
    await locate(page,use,'plait')
    const slip=page.locator('#jungle-slip')
    await use(slip.getByRole('button',{name:/^Commission.*1 store$/}))
    const [ack]=await Promise.all([page.waitForResponse(r=>r.url()===origin+'/orders'&&r.request().method()==='POST'),
      use(slip.locator('.booking-confirm'))])
    assert.equal(ack.status(),200);assert.equal((await ack.json()).me.order.site,'plait')
  })
  assert.deepEqual(writes,['/orders'])
  const saved=await snapshot(),unaware=await state(observer)
  assert.equal(unaware.me.order,null);assert.equal(unaware.kingdoms[maker.seat].order,undefined)
  assert.equal(unaware.interregions.jungle.fiber.plait,2)
  const held=settle(opening),worked=settle(saved)
  assert.deepEqual(worked,settle(saved))
  let camera
  async function locateComb(page,use){
    await locate(page,use,'plait')
    assert.equal(await page.locator('#deck-name').textContent(),'Sedge House')
    await use(page.locator('#deck-close'));await use(page.locator('#deck-plus'))
  }
  async function shot(page,width,stock,label){
    const m=await stablePiece(page,'bastComb')
    assert.equal(m.state,stock)
    const [l,t,r,b]=m.bounds
    assert.ok(l>0&&r<width&&t>0&&b<(width===390?844:740)&&r-l>20,JSON.stringify(m.bounds))
    if(width===1120){if(camera)assert.deepEqual(camera,m.camera);else camera=m.camera}
    await page.screenshot({path:out+'/plait-'+label+'-'+width+'.png'})
    return m
  }
  // Ordinary observer stays on the same 3D scene. Only Plait gathers at T5.
  assert.deepEqual(await withChart(observer,1120,async(page,use)=>{
    await locateComb(page,use)
    assert.equal((await stablePiece(page,'bastComb')).state,2)
    await restore(held)
    const fresh=await state(observer)
    assert.deepEqual(fresh.interregions.jungle.fiber,{loom:initial.interregions.jungle.fiber.loom,plait:3})
    for(const key of ['rack','used','sedgeFit'])assert.equal(fresh.interregions.jungle[key],initial.interregions.jungle[key])
    const [response]=await Promise.all([page.waitForResponse(r=>new URL(r.url()).pathname==='/state'),
      page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')))])
    assert.equal(response.status(),200)
    await page.waitForFunction(()=>window.proofScene.scene.children.some(o=>o.userData.bastComb?.loads===3))
    await shot(page,1120,3,'held')
  }),[])
  await restore(worked);await openWorker()
  const [mine,theirs]=await Promise.all([state(maker),state(observer)])
  assert.equal(mine.me.stores,initial.me.stores-1)
  assert.equal(mine.interregions.own.braid.site,'plait')
  assert.equal(theirs.interregions.own.braid,undefined)
  assert.deepEqual(theirs.interregions.jungle.fiber,mine.interregions.jungle.fiber)
  assert.deepEqual(theirs.interregions.jungle.fiber,{loom:initial.interregions.jungle.fiber.loom,plait:2})
  for(const width of [1120,390]){
    const before=await snapshot()
    assert.deepEqual(await withChart(observer,width,async(page,use)=>{
      await locateComb(page,use)
      const piece=await shot(page,width,2,'worked')
      if(width===390)await page.touchscreen.tap(piece.pick.x,piece.pick.y)
      else await page.mouse.click(piece.pick.x,piece.pick.y)
      await page.locator('#deck-name').getByText('Sedge House',{exact:true}).waitFor()
      await use(page.locator('#deck-view'))
      assert.equal(await page.getByLabel('Select a place on the strategic map').inputValue(),'plait')
    }),[])
    assert.equal((await snapshot()).state,before.state)
  }
  console.log('T5 same loom: 3 gathered bundles vs 2 after a one-store commission. Live observer refreshed from 2 to 3 in place; sealed order and braid stayed private. Cold restart, fixed camera, read-only inspection and 390px taps passed.')
}

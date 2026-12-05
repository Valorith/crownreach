import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {stablePiece} from './fixtures/board-piece.mjs'
import {origin} from './fixtures/site-world.mjs'
import {fennecSaltLots} from '../world/fennec-salt-hods.js'

export async function checkSaltHods({people,withChart,state,locate,snapshot,openWorker,getDB,replay}){
  const out='outputs/fieldworks-19'
  await mkdir(out,{recursive:true})
  const [carrier,,reader]=people
  const first=await snapshot(),start=await state(carrier)
  const publicLots=v=>fennecSaltLots(v.interregions.regions.find(m=>m.id==='ochre'))
  assert.equal(publicLots(start),1)
  assert.equal(fennecSaltLots({supply:{fennec:1},offers:{fennec:{good:'cure'}}}),null)
  assert.equal(fennecSaltLots({supply:{}}),null)
  let pose
  async function inspect(person,width,lots,shot){
    const before=await snapshot()
    const writes=await withChart(person,width,async(page,use)=>{
      await locate(page,use,'fennec')
      assert.equal(await page.locator('#deck-name').textContent(),'Fennec Pans')
      await use(page.locator('#deck-close'))
      await use(page.locator('#deck-plus'))
      const measured=await stablePiece(page,'fennecHods')
      assert.equal(measured.state,lots)
      const [left,top,right,bottom]=measured.bounds
      assert.ok(left>0&&top>0&&right<width&&bottom<(width===390?844:740),JSON.stringify(measured.bounds))
      assert.ok(right-left>17&&bottom-top>9)
      if(shot){
        if(width===1120){if(pose)assert.deepEqual(measured.camera,pose);else pose=measured.camera}
        await page.screenshot({path:out+'/fennec-'+shot+'-'+width+'.png'})
      }
      const {x,y}=measured.pick
      if(width===390)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y)
      assert.equal(await page.locator('#deck-name').textContent(),'Fennec Pans')
      await use(page.locator('#deck-view'))
      assert.equal(await page.getByLabel('Select a place on the strategic map').inputValue(),'fennec')
    })
    assert.deepEqual(writes,[])
    const after=await snapshot()
    assert.equal(after.state,before.state)
    // An ordinary one-tide visit can remember the captain's checkpoint and increment the CAS revision.
    assert.ok(after.revision===before.revision||after.revision===before.revision+1)
  }
  const writes=await withChart(carrier,390,async(page,use)=>{
    await locate(page,use,'fennec')
    const desk=page.locator('#march-slip')
    await use(desk.getByRole('button',{name:/^Well & barge/}))
    const [res]=await Promise.all([page.waitForResponse(r=>r.url()===origin+'/orders'&&r.request().method()==='POST'),
      use(desk.getByRole('button',{name:/^Confirm.*stores/}))])
    assert.equal(res.status(),200)
    const accepted=await res.json()
    assert.equal(accepted.me.order.source,'fennec');assert.equal(accepted.me.order.course,'barge')
  })
  assert.deepEqual(writes,['/orders'])
  const booked=await snapshot()
  const before=await state(reader)
  assert.equal(publicLots(before),1);assert.equal(before.me.order,null)
  assert.equal(before.kingdoms[carrier.seat].order,undefined)
  await inspect(reader,390,1)
  const tide=start.tide+1
  const settle=(row,t)=>replay(row.state,[t]).world
  const worked=settle(booked,tide);assert.deepEqual(worked,settle(booked,tide))
  async function restore(world){
    const row=await snapshot()
    assert.equal(world.due,JSON.parse(first.state).due)
    const changed=await getDB().prepare('UPDATE crw_sea SET revision=revision+1,state=? WHERE id=1 AND revision=?')
      .bind(JSON.stringify(world),row.revision).run()
    assert.equal(changed.meta.changes,1)
    await openWorker()
  }
  for(const [world,lots] of [[settle(first,tide),1],[worked,0]]){
    await restore(world)
    const mine=await state(carrier),publicView=await state(reader)
    assert.equal(mine.tide,tide);assert.equal(publicView.tide,tide)
    assert.equal(publicLots(mine),lots);assert.equal(publicLots(publicView),lots)
    assert.equal(mine.interregions.own.cargo?.source??null,lots?null:'fennec')
    assert.equal(publicView.interregions.own.cargo,null)
    assert.equal(publicView.kingdoms[carrier.seat].cargo,undefined)
    await inspect(reader,1120,lots,lots?'held':'loaded')
    if(!lots)await inspect(carrier,390,0,'loaded')
  }
  const arrival=start.interregions.regions.find(m=>m.id==='ochre').courses.barge.tide
  await restore(settle(booked,arrival))
  const sold=await state(carrier),other=await state(reader),receipt=sold.interregions.own.receipt
  assert.equal(receipt.result,'sold');assert.equal(receipt.source,'fennec')
  assert.ok(receipt.amount>0);assert.equal(sold.interregions.own.credit,receipt.amount)
  assert.equal(other.interregions.own.receipt,null);assert.equal(other.interregions.own.credit,0)
  await openWorker();assert.deepEqual((await state(carrier)).interregions.own,sold.interregions.own)
  console.log('T'+tide+': saved vs loaded = 1 vs 0 public lots. Carrier sold at T'+receipt.tide+' for '+receipt.amount+' credits; observer saw '+publicLots(other)+' replenished lots. Frozen camera, same charter after restart, zero browser POSTs and identical saved world bytes on inspection.')
}

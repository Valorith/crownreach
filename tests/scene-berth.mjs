import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {settleJungle} from '../world/jungle-economy.mjs'
import {observeRelay} from './fixtures/relay-observer.mjs'

// Rehearse the actual cargo at its berth without changing its saved deadline.
export async function checkBerth({people,withChart,locate,state,snapshot,getDB}){
  const [carrier,,witness]=people,out='outputs/scene-placement/berth'
  await mkdir(out,{recursive:true})
  async function step(){
    const row=await snapshot(),copy=JSON.parse(row.state)
    settleJungle(copy,copy.kingdoms.filter(Boolean),copy.tide+1)
    copy.tide++
    const r=await getDB().prepare('UPDATE crw_sea SET revision=revision+1,state=? WHERE id=1 AND revision=?')
      .bind(JSON.stringify(copy),row.revision).run()
    assert.equal(r.meta.changes,1)
  }
  async function file(order){
    const {tide}=await state(carrier)
    assert.equal((await carrier.user.request('/orders',{tide,policy:'harvest',order})).status,200)
  }
  await file({type:'braid',region:'rainward',pattern:'quick',site:'plait'})
  await step()
  await file({type:'braid-ship',region:'rainward',course:'seine'})
  await step();await step()
  assert.equal((await state(carrier)).interregions.own.cargo.at,'bend')
  assert.equal((await state(witness)).interregions.own.cargo,null)
  for(const width of [1120,390]){
    const before=await snapshot()
    const writes=await withChart(carrier,width,async(page,use)=>{
      await locate(page,use,'bend')
      await use(page.locator('#deck-close'))
      await page.waitForFunction(()=>window.drawSpan<9&&window.inspectBoat?.()?.node==='bend')
      const probe=await page.evaluate(()=>{
        const boat=window.inspectBoat()
        return {boat,contacts:window.inspectBank([boat])}
      })
      assert.equal(probe.contacts,0,'Hull footprint overlaps the raised bank')
      const {x,y}=probe.boat
      assert.equal(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,{x,y}),'coast-canvas')
      await page.screenshot({path:out+'/docked-'+width+'.png'})
      if(width===390)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y)
      await page.locator('#deck-name').getByText('Kingfisher Bend',{exact:true}).waitFor()
      console.log('T7 Kingfisher canoe',width,JSON.stringify(probe))
    },observeRelay)
    assert.deepEqual(writes,[])
    assert.equal((await snapshot()).state,before.state)
  }
}

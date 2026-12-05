// node tests/buyers-quay-trade.mjs --workshop (exact packaged local Worker).
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {settleJungle} from '../world/jungle-economy.mjs'
import {settleFerry} from '../world/freshet.mjs'
import {openWinterRoads} from '../world/regional-trade.mjs'
import {stablePiece} from './fixtures/board-piece.mjs'
import {origin} from './fixtures/site-world.mjs'
const out=process.argv.includes('--guilds')?'outputs/fieldworks-18':'outputs/fieldworks-17'
function replay(saved,end){
  const w=JSON.parse(saved.state),due=w.due,crowns=w.kingdoms.filter(Boolean)
  for(let t=w.tide+1;t<=end;t++){
    const events=[]
    settleJungle(w,crowns,t);settleFerry(w,crowns,t,events)
    w.tide=t
    if(events.length)w.journal.push({tide:t,events})
  }
  assert.equal(w.due,due)
  return w
}
export async function checkWorkshop({people,withChart,state,locate,snapshot,openWorker,getDB}){
  await mkdir(out,{recursive:true})
  const [carrier,helper,observer]=people,opening=await snapshot(),due=JSON.parse(opening.state).due
  async function restore(w){
    assert.equal(w.due,due)
    const original=await snapshot()
    const saved=await getDB().prepare('UPDATE crw_sea SET revision=revision+1,state=? WHERE id=1 AND revision=?')
      .bind(JSON.stringify(w),original.revision).run()
    assert.equal(saved.meta.changes,1)
  }
  async function file(person,width,site,control,expected,choose){
    const writes=await withChart(person,width,async(page,use)=>{
      await locate(page,use,site)
      const desk=page.locator('#jungle-slip')
      if(choose)await use(desk.locator('[data-key="'+choose+'"]'))
      await use(desk.getByRole('button',{name:control}))
      const [response]=await Promise.all([
        page.waitForResponse(r=>r.url()===origin+'/orders'&&r.request().method()==='POST'),
        use(desk.locator('.booking-confirm'))])
      assert.equal(response.status(),200);assert.equal((await response.json()).me.order.type,expected)
    })
    assert.deepEqual(writes,['/orders'])
  }
  async function inspect(person,width,stock,inbound,shot){
    const entered=await snapshot()
    const writes=await withChart(person,width,async(page,use)=>{
      await locate(page,use,'winch')
      const terms=page.locator('#jungle-slip [aria-label^="Public repair rack:"]')
      const note=new RegExp(stock+' delivered, '+inbound+' reserved in transit')
      assert.match(await terms.getAttribute('aria-label'),note)
      await use(page.locator('#deck-close'))
      if(shot)await use(page.locator('#deck-plus'))
      const rack=await stablePiece(page,'flakingHorse')
      assert.equal(rack.state,stock)
      if(shot){
        const [l,t,r,b]=rack.bounds
        assert.ok(l>=0&&t>=0&&r<width&&b<=(width===390?844:740),JSON.stringify(rack.bounds))
        assert.ok(r-l>32&&b-t>18)
        if(width===1120){
          if(!camera)camera=rack.camera
          else assert.deepEqual(rack.camera,camera)
        }
        const {x,y}=rack.pick
        assert.equal(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,{x,y}),'coast-canvas')
        await page.screenshot({path:out+'/workshop-'+shot+'-'+width+'.png'})
        if(width===390)await page.touchscreen.tap(x,y)
        else await page.mouse.click(x,y)
        await page.locator('#deck-name').getByText('Alder Rope Stage',{exact:true}).waitFor()
        await use(page.locator('#deck-view'))
        assert.equal(await page.getByLabel('Select a place on the strategic map').inputValue(),'winch')
        assert.match(await terms.getAttribute('aria-label'),note)
        console.log('Flaking horse',JSON.stringify({width,stock,triangles:rack.triangles,bounds:rack.bounds.map(Math.round)}))
      }
    })
    assert.deepEqual(writes,[]);assert.equal((await snapshot()).state,entered.state)
  }
  let camera
  const start=await state(carrier)
  await file(carrier,390,'loom',/^Commission.*1 store$/,'braid')
  const sealedJob=await state(observer)
  assert.equal(sealedJob.interregions.jungle.rack,0)
  assert.equal(sealedJob.kingdoms[carrier.seat].order,undefined)
  await restore(replay(await snapshot(),5))
  const waiting=await snapshot(),job=await state(carrier)
  assert.equal(job.interregions.own.braid.ready,6)
  assert.equal(job.me.stores,start.me.stores-1)
  await file(carrier,1120,'loom',/^Dispatch.*1 hawser$/,'braid-ship','chute')
  const dispatch=await snapshot()
  assert.equal((await state(observer)).interregions.own.braid,undefined)
  await inspect(observer,390,0,0)
  const aboard=replay(dispatch,6)
  await restore(aboard);await openWorker()
  const afloat=await state(carrier),inbound=await state(observer)
  assert.equal(afloat.interregions.own.cargo.course,'chute');assert.equal(afloat.interregions.own.cargo.coils,1)
  assert.equal(inbound.interregions.own.cargo,null);assert.equal(inbound.kingdoms[carrier.seat].cargo,undefined)
  await inspect(observer,390,0,1)
  const held=replay(waiting,7),arrived=replay(await snapshot(),7)
  assert.deepEqual(arrived,replay(dispatch,7));assert.equal(held.tide,arrived.tide)
  for(const [stock,world] of [[0,held],[1,arrived]]){
    await restore(world);await openWorker()
    const [mine,theirs]=await Promise.all([state(carrier),state(observer)])
    assert.equal(mine.interregions.own.credit,2*stock);assert.equal(theirs.interregions.own.credit,0)
    assert.equal(theirs.interregions.own.reedReceipt,undefined)
    assert.equal(mine.interregions.jungle.rack,stock);assert.equal(theirs.interregions.jungle.rack,stock)
    assert.equal(mine.interregions.jungle.delivered,stock);assert.equal(theirs.tide,7)
    if(stock){
      assert.equal(mine.interregions.own.reedReceipt.result,'delivered')
      assert.equal(mine.interregions.own.cargo,null)
    }else assert.equal(mine.interregions.own.braid.site,'loom')
    for(const width of stock?[1120,390]:[1120])await inspect(observer,width,stock,0,stock?'after':'before')
  }
  // The second captain can really spend the public line. The earlier runner
  // keeps their delivery pay, and the rope vanishes from the bench on resolution.
  await restore(replay(await snapshot(),12))
  const prep=await state(helper)
  assert.equal(prep.freshet.rigReady,true)
  await file(helper,390,'winch',/^Rig twin lift/,'timber')
  const saved=await snapshot()
  const worked=replay(saved,13)
  assert.deepEqual(worked,replay(saved,13))
  await restore(worked);await openWorker()
  const [buyer,donor,reader]=await Promise.all(people.map(state))
  assert.equal(buyer.interregions.own.credit,2);assert.equal(donor.me.stores,prep.me.stores-3)
  assert.equal(reader.interregions.jungle.rack,0);assert.equal(reader.interregions.jungle.used,1)
  assert.equal(reader.freshet.loads,2);assert.equal(reader.freshet.opens,16)
  await inspect(observer,390,0,0)
  console.log('T7: kept 1 hawser at source vs 2 credits and one public coil. T13: helper spent 3 stores and used the coil for two loads; T16 public reopening.')
  // Reconstruct the supported three-region edition from the original empty
  // synthetic coast via its own initializer, preserving the three charter seats.
  const legacy=JSON.parse(opening.state)
  delete legacy.interregions
  assert.equal(openWinterRoads(legacy),true)
  await restore(legacy);await openWorker()
  const old=await state(observer)
  // The canonical shared adapter extends the old atlas on read. Existing
  // salt/pitch and captain stores survive; the newly available rope rack is empty.
  assert.deepEqual(old.interregions.winter.stock,legacy.interregions.winter.stock)
  assert.deepEqual(old.interregions.regions[0].supply,legacy.interregions.markets.ochre.supply)
  assert.equal(old.me.stores,legacy.kingdoms[observer.seat].stores)
  assert.equal(old.tide,legacy.tide)
  assert.deepEqual([old.interregions.jungle.rack,old.interregions.jungle.delivered,old.interregions.jungle.used],[0,0,0])
  const preserved=await snapshot()
  const oldReads=await withChart(observer,390,async(page,use)=>{
    await locate(page,use,'rose')
    await page.locator('#deck-name').getByText('Rose Steps',{exact:true}).waitFor()
    assert.equal((await stablePiece(page,'flakingHorse')).state,0)
    await use(page.locator('#deck-view'))
    assert.equal(await page.getByLabel('Select a place on the strategic map').inputValue(),'rose')
  })
  assert.deepEqual(oldReads,[]);assert.equal((await snapshot()).state,preserved.state)
  console.log('Older three-region save reopened at Rose Steps; existing stock and captain stores retained; canonical extension presented an empty repair rack.')
}

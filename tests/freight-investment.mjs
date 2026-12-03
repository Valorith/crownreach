import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {bookingTerms} from '../world/booking-terms.js'

const out='outputs/freight-reinvestment'
export async function compareInvestment(choice,{pages,state,file,station,commit,game,capture,reopen}){
  const [captain]=pages
  async function inspect(page,tide){
    await page.bringToFront()
    await page.locator('#deck-refresh').press('Enter')
    await page.locator('#deck-age').getByText('Tide '+tide,{exact:true}).waitFor()
  }
  await inspect(captain,18)
  const v=await state(0),market=v.interregions.regions[0],desk=captain.locator('#march-slip')
  assert.equal(v.interregions.own.credit,7)
  assert.equal(market.uplandRack,0)
  assert.equal(market.capacity,5)
  const terms=desk.locator('.ward-desk')
  assert.equal(await desk.getAttribute('data-paid-landing'),'true')
  assert.match(await terms.innerText(),/Drying floor.*1 store.*1 credit.*1 order/i)
  const visit=terms.getByRole('button',{name:/Visit Amber Dye Gardens.*public rack/})
  const before=await state(1)
  if(capture&&choice==='build'){await mkdir(out,{recursive:true});await captain.screenshot({path:out+'/offer.png'})}
  if(choice==='build'){
    await visit.press('Enter')
    assert.equal((await state(0)).me.order,null)
    const build=captain.locator('#estate-rack').getByRole('button',{name:/Build drying floor.*1 store.*1 credit/})
    await commit(captain,()=>build.press('Enter'))
    assert.equal((await state(0)).me.order.type,'ward-build')
  }else{
    await ship(18)
  }
  assert.deepEqual(await state(1),before)
  async function ship(t){
    const salt=await station(captain,'Fennec Pans',t)
    await salt.getByRole('button',{name:/^Ridge road/}).press('Enter')
    const book=salt.locator('.march-file')
    if(!(await book.getAttribute('aria-label'))?.startsWith('Confirm'))await book.press('Enter')
    await commit(captain,()=>book.press('Enter'))
  }
  let afterWork,sale,closing
  for(let t=18;t<22;t++){
    const south=await state(1),own=south.interregions.own,j=south.interregions.jungle
    const order=own.braid?{type:'braid-ship',region:'rainward',course:j.seine==='open'?'seine':'meander'}:{type:'braid',region:'rainward',pattern:'quick',site:'loom'}
    if(!own.cargo&&bookingTerms(south,order)?.available)await file(1,south,order)
    await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-100).run()
    const [a,b]=await Promise.all([state(0),state(1)])
    assert.equal(a.tide,t+1)
    const m=a.interregions.regions[0],account=a.interregions.own
    assert.equal(b.interregions.regions[0].capacity,m.capacity)
    if(t===18){
      afterWork={racks:m.capacity,level:m.uplandRack,credit:account.credit,stores:a.me.stores}
      assert.equal(m.uplandRack,Number(choice==='build'))
      assert.equal(m.capacity,choice==='build'?6:5)
      if(choice==='build'){
        assert.equal(account.wardReceipt.accepted,true)
        assert.equal(account.wardReceipt.level,1)
        assert.equal(account.credit,6)
        await inspect(captain,19)
        assert.match(await captain.locator('#estate-rack').innerText(),/Amber drying floor/)
        if(capture)await captain.screenshot({path:out+'/floor.png'})
        await ship(19)
      }else assert.equal(account.cargo.good,'salt')
    }
    if(account.receipt?.result==='sold'&&account.receipt.tide===t+1){
      sale={tide:a.tide,bid:account.receipt.price,paid:account.receipt.amount,credit:account.credit,stores:a.me.stores}
      assert.deepEqual(await state(0),a)
    }
    if(t+1===22)closing={credit:account.credit,stores:a.me.stores,racks:m.capacity}
  }
  assert.ok(sale)
  await reopen()
  const observer=pages[1]
  await inspect(observer,22)
  assert.equal(await observer.locator('#coast-canvas').getAttribute('data-ward-level'),String(afterWork.level))
  const shared=await observer.evaluate(async()=>(await (await fetch('/state')).json()).interregions.regions[0])
  assert.equal(shared.capacity,afterWork.racks)
  console.log('REINVEST',choice,JSON.stringify({afterWork,sale,closing}))
  return {sale,closing}
}

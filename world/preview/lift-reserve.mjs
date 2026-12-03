import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'

export async function liftReserve({pages,read,reach,act,captures,coastal}){
  const dir='outputs/tamarisk-pitch',branch=coastal?'coast':'inland'
  if(captures)await mkdir(dir,{recursive:true})
  async function found(i,name){
    const p=pages[i]
    await act(i,p.locator('#deck-found'));await p.locator('#deck-charter-name').fill(name)
    await p.locator('#deck-merchant').check();await act(i,p.locator('#deck-founder button[type=submit]'))
    await p.locator('#footing-choices button').first().waitFor()
  }
  async function visit(i,landmark){
    const p=pages[i];await act(i,p.locator('#deck-view'))
    await act(i,p.locator('[data-inspect="'+landmark+'"]'))
    await p.locator('#paper-chart').waitFor({state:'hidden'})
  }
  async function confirm(i,button){
    const other=await read(1-i)
    const sealed=pages[i].waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname==='/orders')
    await act(i,button);assert.equal((await sealed).status(),200);assert.deepEqual(await read(1-i),other)
  }
  const [carrier,late]=pages,desk=carrier.locator('#winter-slip'),yard=late.locator('#march-slip')
  await found(0,'Northern Carrier');await visit(0,'frost')
  await act(0,desk.locator('.winter-courses').getByRole('button',{name:coastal?/Lee cutter/:/Fennec Pans/}))
  await act(0,desk.locator('.winter-file'))
  console.log(branch,'terms',await desk.locator('.regional-booking').innerText())
  assert.equal((await read(0)).me.order,null)
  if(!coastal){
    const terms=await desk.locator('.regional-booking').innerText()
    assert.match(terms,/clear.*T10/i);assert.match(terms,/well unbuilt/)
  }
  if(captures)await carrier.screenshot({path:dir+'/'+branch+'-choice.png'})
  await confirm(0,desk.locator('.booking-confirm'));await reach(6)
  const cargo=(await read(0)).interregions.own.cargo
  assert.equal(cargo.course,coastal?'cutter':'pans');assert.equal(cargo.good,'pitch')
  await carrier.reload();await carrier.locator('.bridge-ready').waitFor()
  assert.deepEqual((await read(0)).interregions.own.cargo,cargo)
  await act(0,carrier.locator('#deck-view'))
  await carrier.locator('.paper-cargo').waitFor({state:'visible'})
  assert.equal((await read(1)).interregions.own?.cargo??null,null)
  if(captures)await carrier.screenshot({path:dir+'/'+branch+'-underway.png'})
  await act(0,carrier.locator('#deck-view'))
  await reach(8);await found(1,'Tamarisk Carter');await visit(1,'rose')
  await act(1,yard.getByRole('button',{name:'Visit Tamarisk Well',exact:true}))
  await act(1,yard.getByRole('button',{name:'Pack shed',exact:false}))
  await confirm(1,yard.getByRole('button',{name:/Confirm build/}))
  await reach(9)
  const dray=process.argv.includes('--dray-yard')?await import('./dray-yard.mjs'):null
  const fit=process.argv.find(arg=>/^--fit-dray=(gallery|derrick)$/.test(arg))?.split('=')[1]
  if(fit){
    assert.ok(dray);await visit(1,'rose');await act(1,yard.getByRole('button',{name:'Visit Tamarisk Well',exact:true}))
    await act(1,yard.locator('[data-design="'+fit+'"]'));await confirm(1,yard.locator('.booking-confirm'))
  }
  if(dray)await dray.prepareDray({pages,act,visit})
  if(dray)await dray.drayTide(pages[0],()=>reach(10));else await reach(10)
  if(fit)assert.equal((await read(0)).interregions.regions[0].wellWorks.fit,fit)
  if(dray)await dray.inspectDray({pages,act,read,captures})
  const v=await read(1),m=v.interregions.regions[0],w=v.interregions.winter,paid=(await read(0)).interregions.own.winterReceipt
  assert.equal(paid.course,coastal?'cutter':'pans');assert.equal(m.wellWorks.plan,'shed')
  console.log(branch,'T10',JSON.stringify({paid,supply:m.supply,reserve:m.wellWorks,lift:w.panLift,made:w.made,till:m.till}))
  await visit(1,'rose');await act(1,yard.getByRole('button',{name:'Visit Tamarisk Well',exact:true}))
  await act(1,late.locator('#deck-close'))
  if(captures)await late.screenshot({path:dir+'/'+branch+'-well.png'})
  assert.equal(m.supply.fennec,2);assert.equal(m.wellWorks.held,false)
  assert.equal(w.panLift.cartDue,coastal?undefined:11)
  assert.equal(paid.amount,coastal?1:2);assert.equal(paid.tide,coastal?8:9)
  if(dray&&!process.argv.includes('--dray-before')){
    await visit(1,'rose');await act(1,yard.getByRole('button',{name:'Visit Tamarisk Well',exact:true}))
    await act(1,late.locator('#deck-action'));assert.equal(await late.locator('#deck-name').textContent(),'Fennec salt dray')
  }
  const next=await reach(11),publicMarket=next[0].interregions.regions[0]
  assert.deepEqual(next[1].interregions.regions[0].wellWorks,publicMarket.wellWorks)
  assert.equal(publicMarket.wellWorks.held,!coastal)
  if(dray&&!process.argv.includes('--dray-before')){
    assert.equal(await late.locator('#deck-name').textContent(),'Tamarisk Well')
    assert.equal(await late.evaluate(()=>window.wellSample().pos),null)
  }
  await late.locator('#coast-canvas[data-well-reserve="'+(coastal?'empty':'stored')+'"]').waitFor()
  if(captures)await late.screenshot({path:dir+'/'+branch+'-received.png'})
  await late.reload();await late.locator('.bridge-ready').waitFor()
  assert.deepEqual((await read(1)).interregions.regions[0].wellWorks,publicMarket.wellWorks)
  await reach(12)
  const beforeNext=await read(1)
  console.log(branch,'T12',JSON.stringify(beforeNext.interregions.winter.panLift))
  if(!coastal){
    assert.equal(beforeNext.interregions.winter.panLift.offer,'open')
    await visit(1,'frost');const bid=late.locator('#winter-slip')
    await act(1,bid.locator('.winter-courses').getByRole('button',{name:/Fennec Pans/}))
    await act(1,bid.locator('.winter-file'))
    assert.match(await bid.locator('.regional-booking').innerText(),/T18/)
    await confirm(1,bid.locator('.booking-confirm'))
    await reach(13);assert.equal((await read(1)).interregions.own.cargo?.course,'pans')
    await reach(17);const delivered=(await read(1)).interregions.own.winterReceipt
    assert.equal(delivered.result,'delivered');assert.equal(delivered.amount,2)
    console.log('Late builder completed second funded pitch job',delivered)
  }
}

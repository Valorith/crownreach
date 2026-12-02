import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import path from 'node:path'

import {wellProof} from './tamarisk-work-proof.mjs'

export async function tamarisk({open,close,view,reach,restart}){
  const plan=process.argv.includes('--cistern')?'cistern':process.argv.includes('--shed')?'shed':'idle'
  const name=plan==='cistern'?'Brine cistern':'Pack shed'
  const art=process.argv.includes('--art')
  const out=art?path.join('outputs','tamarisk-work',process.argv.includes('--before')?'before':'after'):path.join('outputs','tamarisk')
  await mkdir(out,{recursive:true})
  const proof=art?wellProof(open,out,plan):null
  const profile=proof?.profile??open
  const use=(i,b)=>i?b.press('Enter'):b.tap()
  async function found(i,label){
    const p=await profile(i);await use(i,p.locator('#deck-found'));await p.locator('#deck-charter-name').fill(label)
    await p.locator('#deck-merchant').check();await use(i,p.locator('#deck-founder button[type=submit]'))
    await p.locator('#footing-choices button').first().waitFor();return p
  }
  async function yard(i,p,id){
    await use(i,p.locator('#region-index'));await use(i,p.locator('#deck-march'))
    const desk=p.locator('#march-slip');await use(i,desk.getByRole('button',{name:'Visit '+id,exact:true}))
    return desk
  }
  async function ship(i,p,site){
    const desk=await yard(i,p,site)
    await use(i,desk.getByRole('button',{name:/Well & barge/}))
    await use(i,desk.locator('.march-file'))
    await desk.getByRole('button',{name:/Withdraw order/}).waitFor()
  }
  let builder=await found(1,'Well Crew')
  const desk=await yard(1,builder,'Tamarisk Well')
  if(plan==='idle'){
    const visitor=await found(0,'Oasis Surveyor'),plot=await yard(0,visitor,'Tamarisk Well')
    const review=plot.getByRole('button',{name:/Pack shed/}),hit=await review.boundingBox()
    assert.ok(hit&&hit.height>=44&&hit.width>=44&&hit.x>=0&&hit.x+hit.width<=390)
    await use(0,review);await plot.getByRole('button',{name:/Confirm build/}).waitFor()
    await use(0,plot.getByRole('button',{name:'Back to route choices'}))
    assert.equal((await view(0)).me.order,null)
    const witness=await view(1)
    await use(0,review);await use(0,plot.getByRole('button',{name:/Confirm build/}))
    await plot.getByRole('button',{name:'Withdraw works order'}).waitFor()
    assert.deepEqual(await view(1),witness)
    await use(0,plot.getByRole('button',{name:'Withdraw works order'}))
    await review.waitFor();assert.equal((await view(0)).me.order,null)
    await close(0)
  }else{
    await use(1,desk.getByRole('button',{name:new RegExp(name)}))
    assert.equal((await view(1)).me.order,null)
    await use(1,desk.getByRole('button',{name:/Confirm build/}))
    await desk.getByRole('button',{name:'Withdraw works order'}).waitFor()
    await close(1);await restart();builder=await profile(1)
    assert.equal((await view(1)).me.order.plan,plan)
  }
  if(proof&&plan!=='idle'){
    const dry=await reach(1,11);assert.equal(dry.interregions.regions[0].wellWorks.held,false)
    await yard(1,builder,'Tamarisk Well');await use(1,builder.locator('#deck-close'))
    await proof.shot(builder,'empty')
    await proof.receive(builder,()=>reach(1,12))
    await proof.shot(builder,'stored')
    await use(1,builder.locator('#deck-wide'));await proof.shot(builder,'chart',plan==='cistern'&&!process.argv.includes('--before'))
    await close(1);await restart();builder=await profile(1);await proof.cold(builder)
  }
  const snapshot=await reach(1,12)
  assert.equal(snapshot.interregions.regions[0].wellWorks?.held??false,plan!=='idle')
  await yard(1,builder,'Tamarisk Well');await use(1,builder.locator('#deck-close'))
  if(!art){await builder.waitForTimeout(900);await builder.screenshot({path:path.join(out,plan+'-T12.png')})}
  if(plan==='idle')return
  const start=plan==='cistern'?12:17,due=plan==='cistern'?14:19,site=plan==='cistern'?'Fennec Pans':'Rose Steps'
  const relief=await found(0,'Second Cart')
  if(plan==='cistern'){
    const well=await yard(0,relief,'Tamarisk Well')
    await well.getByText(/1 lot in reserve/).waitFor()
    if(proof){await proof.shot(relief,'phone');await proof.reduced(relief)}
    else{await relief.waitForTimeout(400);await relief.screenshot({path:path.join(out,'cistern-phone.png')})}
    assert.ok(await relief.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  }
  await reach(1,start);await reach(0,start)
  await ship(1,builder,site);await ship(0,relief,site)
  if(proof){
    await reach(1,due-1)
    await use(1,builder.locator('#march-slip').getByRole('button',{name:'Watch Tamarisk Well'}))
    await use(1,builder.locator('#deck-close'));await builder.waitForTimeout(900)
  }
  const renewed=await reach(1,due),m=renewed.interregions.regions[0]
  assert.equal(m.wellWorks.released,due);assert.equal(m.wellWorks.held,false)
  if(proof)await proof.release(builder)
  await close(0)
  const late=await found(2,'Late Cart');await ship(2,late,site)
  await reach(2,due+1)
  const cargoDesk=late.locator('#march-slip')
  await use(2,cargoDesk.getByRole('button',{name:'Watch Tamarisk Well'}))
  assert.equal(await cargoDesk.locator('.tamarisk-works').isVisible(),false)
  assert.equal(await cargoDesk.locator('.march-chain').isVisible(),true)
  const paid=await reach(2,due+8);assert.equal(paid.interregions.own.receipt.result,'sold')
  console.log(plan,'T12 single reserve; public lot released at',site,'T'+due,'late carrier paid',paid.interregions.own.receipt.amount,'T'+paid.interregions.own.receipt.tide)
}

import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import path from 'node:path'

export async function loomFreight({open,close,reach,view,restart}){
  async function found(i,name){
    const p=await open(i),act=b=>i?b.press('Enter'):b.tap()
    await act(p.locator('#deck-found'));await p.locator('#deck-charter-name').fill(name)
    await p.locator('#deck-merchant').check();await act(p.locator('#deck-founder button[type=submit]'))
    const leads=p.locator('#footing-choices')
    await act(leads.getByRole('button',{name:/Work the loom/}))
    return {p,act,leads,desk:p.locator('#jungle-slip')}
  }
  async function pair({desk,act},yard){
    await act(desk.getByRole('button',{name:'Visit '+yard}));await act(desk.getByRole('button',{name:'Paired lay'}))
    await act(desk.getByRole('button',{name:/^Commission/}));await act(desk.locator('.booking-confirm'))
    await desk.getByRole('button',{name:'Withdraw order'}).waitFor()
  }
  const first=await found(1,'First Braid');await pair(first,'Crownleaf Loomhouse');await reach(1,5)
  const late=await found(0,'Sedge Guest');await pair(late,'Sedge House')
  await reach(1,6);await first.act(first.desk.getByRole('button',{name:/Reed ferries/}))
  await first.act(first.desk.getByRole('button',{name:/^Dispatch/}));await first.act(first.desk.locator('.booking-confirm'))
  await first.desk.getByRole('button',{name:'Withdraw order'}).waitFor()
  const held=await reach(0,7),commission=held.interregions.own.braid
  assert.equal(held.interregions.jungle.space,0);assert.equal(commission.coils,2)
  await late.act(late.p.locator('#deck-nav'))
  const pitch=late.leads.getByRole('button',{name:/Crew the pitch cutter/})
  await late.leads.getByRole('button',{name:/Visit your loom.*2 coils ashore.*Alder rack full.*T14/}).waitFor()
  await pitch.waitFor()
  assert.equal(await late.leads.getByRole('button',{name:/Work the loom/}).count(),0)
  assert.ok(await late.p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  const out=path.join('outputs','loom-freight');await mkdir(out,{recursive:true})
  await late.p.screenshot({path:path.join(out,'waiting-at-sedge.png')})
  const rival=await view(1)
  await late.act(pitch)
  const yard=late.p.locator('#winter-slip')
  await late.act(yard.locator('.winter-file'));assert.equal((await view(0)).me.order,null)
  await late.act(yard.locator('.booking-confirm'));await yard.getByRole('button',{name:'Withdraw pitch run'}).waitFor()
  assert.deepEqual(await view(1),rival)
  await close(0);await close(1);await restart();await open(0);await open(1)
  const back=await view(0);assert.equal(back.me.order.course,'cutter');assert.deepEqual(back.interregions.own.braid,commission)
  const sailing=await reach(0,8);assert.equal(sailing.interregions.own.cargo.good,'pitch')
  assert.deepEqual(sailing.interregions.own.braid,commission)
  const paid=await reach(0,11),incumbent=await view(1)
  assert.equal(incumbent.interregions.own.reedReceipt.coils,2)
  assert.equal(incumbent.interregions.own.credit,4)
  assert.equal(paid.interregions.own.winterReceipt.amount,1)
  assert.deepEqual(paid.interregions.own.braid,commission)
  assert.equal(paid.interregions.own.winterReceipt.result,'delivered')
  console.log('Late Sedge commission ashore until T'+commission.expires+', cutter paid '+paid.interregions.own.winterReceipt.amount+' at T11. Original crew paid '+incumbent.interregions.own.credit+'.')
}

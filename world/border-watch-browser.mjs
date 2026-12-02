import assert from 'node:assert/strict'
import path from 'node:path'
import {mkdir} from 'node:fs/promises'

export async function borderWatch({open,close,restart,view,reach}){
  const out=path.resolve('outputs','alder-watch');await mkdir(out,{recursive:true})
  const hold=process.argv.includes('--hold'),station=hold?'Alder Weald':'Alder Downs'
  const found=async(p,name)=>{
    await p.locator('#deck-found').press('Enter');await p.locator('#deck-charter-name').fill(name)
    await p.locator('#deck-merchant').check();await p.locator('#deck-founder button[type=submit]').press('Enter')
    await p.locator('#deck-name').getByText('Harbour bearings').waitFor()
  }
  const nav=p=>p.locator('#deck-nav').press('Enter')
  const act=p=>p.locator('#deck-action').press('Enter')
  const leads=p=>p.locator('#footing-choices')
  let holder=await open(1);await found(holder,'Alder Ward')
  for(const tide of [5,6]){
    await nav(holder);await leads(holder).getByRole('button',{name:/Scout a landing/}).press('Enter')
    await act(holder);await holder.locator('#deck-action').getByText('Withdraw order').waitFor()
    await reach(1,tide)
  }
  let entrant=await open(0);await found(entrant,'Birch Oar')
  await entrant.locator('#deck-ledger').press('Enter')
  if(!await entrant.locator('#shift-port').isVisible())await entrant.locator('#packet-mode').press('Enter')
  await entrant.locator('#shift-port').selectOption('0');await entrant.locator('#confirm-moor').press('Enter')
  await entrant.waitForFunction(()=>document.querySelector('#shift-port').value!=='0')
  assert.equal((await view(0)).me.mooring,0)
  await entrant.locator('#back-bridge').press('Enter')
  await reach(0,8);await reach(1,8)
  await nav(entrant)
  const offers=leads(entrant);await offers.getByRole('button',{name:/Challenge Alder Downs/}).waitFor()
  await offers.getByRole('button',{name:/Challenge Alder Weald/}).waitFor()
  await nav(holder);await leads(holder).getByRole('button',{name:/Inspect the watch/}).press('Enter')
  const next=holder.locator('#watch-other')
  if((await holder.locator('#deck-name').innerText())!==station)await next.press('Enter')
  assert.equal(await holder.locator('#deck-name').innerText(),station)
  const before=await view(0)
  await holder.locator('#watch-policy').press('Enter')
  await holder.locator('#watch-policy').getByText('Switch to harvest').waitFor()
  assert.deepEqual(await view(0),before)
  assert.equal(await entrant.locator('#coast-canvas').getAttribute('data-watch-tile'),null)
  assert.equal(await holder.locator('#watch-policy').evaluate(b=>document.activeElement===b),true)
  await holder.locator('#coast-canvas[data-watch-tile="'+(hold?35:24)+'"]').waitFor()
  if(!hold){
    await holder.screenshot({path:path.join(out,'downs-watch.png')})
    await nav(holder);await leads(holder).getByRole('button',{name:/Scout a landing/}).press('Enter')
    await act(holder);await holder.locator('#deck-action').getByText('Withdraw order').waitFor()
  }
  const resident=await view(1)
  await offers.getByRole('button',{name:/Challenge Alder Weald/}).tap()
  const choices=entrant.locator('#deck-effort button')
  for(const button of await choices.all()){
    const box=await button.boundingBox();assert.ok(box&&box.width>=44&&box.height>=44&&box.x>=0&&box.x+box.width<=390)
  }
  await entrant.getByRole('button',{name:'Commit one crew'}).tap()
  await entrant.locator('#deck-detail').getByText(/Too few crew/).waitFor()
  await entrant.getByRole('button',{name:'Commit three crew'}).tap()
  if(!hold)await entrant.screenshot({path:path.join(out,'weald-challenge-phone.png')})
  await entrant.locator('#deck-action').tap();await entrant.locator('#deck-action').getByText('Withdraw order').waitFor()
  assert.deepEqual(await view(1),resident)
  await close(0);await close(1);await restart();holder=await open(1);entrant=await open(0)
  const pending=await view(1);assert.equal(pending.watchPost,hold?35:24);assert.deepEqual(pending.me.order,resident.me.order)
  assert.equal((await view(0)).me.order.to,35)
  const win=await reach(0,9),other=await reach(1,9)
  if(hold){
    assert.equal(win.owners[35],other.me.seat);assert.equal(win.me.stores,3)
    assert.ok(win.journal.at(-1).events.some(e=>e.kind==='held'&&e.tile===35))
    console.log('Same tide and five-store bid at Alder Weald: the local watch held. Birch Oar remained landless with three stores.')
    return
  }
  assert.equal(win.owners[35],win.me.seat);assert.equal(other.owners[24],other.me.seat)
  assert.ok(win.me.supplied.includes(35));assert.equal(other.owners[resident.me.order.to],other.me.seat)
  assert.ok(!other.me.supplied.includes(resident.me.order.to),'The inland title should have lost supply through the Weald')
  await nav(entrant);await leads(entrant).getByRole('button',{name:/Inspect (your foothold|the watch)/}).tap()
  await entrant.locator('#deck-detail').getByText(/Supplied.*Taken T9/).waitFor()
  await entrant.screenshot({path:path.join(out,'weald-taken-phone.png')})
  assert.deepEqual(await view(0),win)
  console.log('Alder Ward watched 24, filed a different landing, and retained the post. Birch Oar paid 5, took supplied Alder Weald at T9. Both orders survived cold restart; opposite views stable before settlement.')
}

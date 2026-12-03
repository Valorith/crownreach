import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'

export async function quayReconnect({pages,act,read,yard,close,start,captures}){
  // Return to the real charter after a fresh browser and Worker start.
  const name=(await read(1)).me.name
  await close();await start()
  const p=pages[1],desk=await yard(1),retry=p.getByRole('button',{name:'Reconnect'})
  assert.equal((await read(1)).me.name,name)
  await act(1,desk.getByRole('button',{name:/Compare hauls/}))
  await act(1,desk.locator('.march-courses button').last())
  await act(1,p.locator('#deck-view'))
  const confirm=desk.getByRole('button',{name:/^Confirm .*if loaded/})
  await confirm.waitFor()
  const pending=await read(1),peer=await read(0)
  let posts=0
  p.on('request',r=>{if(new URL(r.url()).pathname==='/orders'&&r.method()==='POST')posts++})
  await p.context().setOffline(true)
  await retry.waitFor()
  await act(1,confirm)
  assert.equal(posts,0)
  await p.context().setOffline(false)
  await retry.waitFor({state:'hidden'})
  assert.equal(await p.locator('#deck-view').getAttribute('aria-pressed'),'true')
  assert.equal(await p.locator('#deck-name').textContent(),'Galehaven Smokehouse')
  assert.equal(await desk.getByRole('button',{name:/^Well & barge/}).getAttribute('aria-pressed'),'true')
  assert.deepEqual(await read(1),pending)
  // Deliver exactly one confirmed POST to the actual server, then drop its reply.
  // Hold later reads so the captain can see why filing again is unsafe.
  let dropReads=false
  await p.route('**/state*',route=>dropReads?route.abort():route.continue())
  await p.route('**/orders',async route=>{
    const response=await route.fetch();assert.equal(response.status(),200)
    dropReads=true;await route.abort()
  })
  await act(1,confirm)
  await p.getByText(/An action may have reached the world/).waitFor()
  assert.equal(posts,1)
  assert.equal(await confirm.isVisible(),false,'An unconfirmed filing must not invite a second confirmation')
  if(captures){
    await mkdir('outputs/world-recovery',{recursive:true})
    await p.screenshot({path:'outputs/world-recovery/unconfirmed-booking-phone.png'})
  }
  await act(1,retry)
  assert.equal(posts,1)
  dropReads=false
  await act(1,retry)
  await desk.getByRole('button',{name:'Withdraw order'}).waitFor()
  assert.equal(posts,1)
  assert.equal((await read(1)).me.order.course,'barge')
  assert.deepEqual(await read(0),peer)
  assert.equal(await p.locator('#deck-view').getAttribute('aria-pressed'),'true')
  assert.equal(await p.locator('#deck-name').textContent(),'Galehaven Smokehouse')
  console.log('Cold returning charter, 390 px touch, selected 2D quay and barge quote retained. Offline confirmation: 0 writes. Lost reply and recovery: 1 POST total, 1 sealed barge order; peer unchanged.')
}

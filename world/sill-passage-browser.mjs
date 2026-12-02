import assert from 'node:assert/strict'
import path from 'node:path'
import {mkdir} from 'node:fs/promises'
import {recordViewport} from './viewport-recording.mjs'

export async function sillPassage({open,sessions,state,tide,errors}){
  const film=process.argv.includes('--film'),out=path.resolve('outputs','heron-portage')
  if(film)await mkdir(out,{recursive:true})
  const captains=[]
  for(const [i,name] of ['Crane Basket','Reed Lantern'].entries()){
    const p=await open(i),use=button=>i?button.tap():button.press('Enter')
    await use(p.locator('#deck-found'));await p.locator('#deck-charter-name').fill(name)
    await p.locator('#deck-merchant').check();await use(p.locator('#deck-founder button[type=submit]'))
    await p.locator('#deck-name').getByText('Harbour bearings').waitFor()
    await use(p.locator('#region-index'));await use(p.locator('#deck-jungle'))
    captains.push({p,use,desk:p.locator('#jungle-slip'),ticket:p.locator('#jungle-slip .sill-ticket')})
  }
  const [a,b]=captains
  for(const [i,t] of [[0,6],[1,8]]){
    const c=captains[i];await tide(i,t)
    await c.use(c.desk.getByRole('button',{name:'Commission · 1 store'}));await c.use(c.desk.locator('.booking-confirm'))
    await c.desk.getByRole('button',{name:'Withdraw order'}).waitFor()
    await c.use(c.desk.getByRole('button',{name:'Visit The Heron Sill'}))
    if(!i)assert.ok(await c.ticket.evaluate(e=>e.contains(document.activeElement)))
  }
  const before=await tide(0,12),other=await state(1)
  const canvas=a.p.locator('#coast-canvas')
  await a.ticket.getByText('Gravel bar · flood T14').waitFor()
  await a.use(a.ticket.getByRole('button',{name:'Footpath, earliest arrival tide 14'}))
  const start=performance.now()
  await a.use(a.ticket.getByRole('button',{name:'Send by footpath for 2 credits'}));await a.use(a.desk.locator('.booking-confirm'))
  await a.ticket.getByRole('button',{name:'Withdraw order'}).waitFor()
  const interaction=Math.round(performance.now()-start)
  const after=await state(1);assert.deepEqual(after.interregions,other.interregions)
  await a.p.waitForTimeout(Math.max(0,before.due-Date.now()-1200))
  let stop,fps
  try{
    if(film)stop=await recordViewport(sessions[0],a.p,path.join(out,'gravel-to-flood.webm'),{everyNthFrame:2,frameLimit:265})
    await a.p.locator('#coast-canvas[data-jungle-travel=porter][data-sill=shoal]').waitFor()
    assert.equal((await state(0)).interregions.own.cargo.at,'sill')
    await tide(1,13)
    await b.use(b.ticket.getByRole('button',{name:'Footpath, collection expires'}))
    await b.ticket.getByText('Footpath floods at boarding',{exact:true}).first().waitFor()
    assert.ok(await b.ticket.locator('.sill-post').isDisabled())
    await b.use(b.ticket.getByRole('button',{name:'Canoe, earliest arrival tide 15'}))
    if(film)await b.p.screenshot({path:path.join(out,'boarding-window-phone.png')})
    await b.use(b.ticket.getByRole('button',{name:'Send by flood canoe for 2 credits'}));await b.use(b.desk.locator('.booking-confirm'))
    await b.ticket.getByRole('button',{name:'Withdraw order'}).waitFor()
    assert.ok(await b.p.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches&&document.documentElement.scrollWidth<=innerWidth))
    await b.p.waitForTimeout(220) // let the filed route draw once
    const quiet=await b.p.locator('#coast-canvas').getAttribute('data-draws');await b.p.waitForTimeout(300)
    assert.equal(await b.p.locator('#coast-canvas').getAttribute('data-draws'),quiet)
    await a.p.locator('#coast-canvas[data-sill=flood]').waitFor({timeout:12000})
    fps=await canvas.evaluate(async el=>{const n=+el.dataset.draws,t=performance.now();await new Promise(r=>setTimeout(r,1100));return Math.round(1000*(+el.dataset.draws-n)/(performance.now()-t))})
    await a.ticket.getByText('Alder received 1 · +2 credits').waitFor()
    await a.use(a.ticket.getByRole('button',{name:'Canoe, earliest arrival tide 16'}))
    const delivered=(await state(0)).interregions.own
    assert.deepEqual([delivered.reedReceipt.course,delivered.reedReceipt.tide,delivered.credit],['carry',14,2])
    if(film)await a.p.waitForTimeout(550)
  }finally{if(stop)await stop()}
  await b.p.locator('#coast-canvas[data-sill=flood]').waitFor()
  await b.p.locator('#coast-canvas').evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  const ledger=b.p.locator('#jungle-ledger')
  await ledger.getByRole('button',{name:'Visit The Heron Sill'}).tap()
  await ledger.getByText('Flooded · gravel returns T17').waitFor()
  await ledger.getByText(/Alder T15/).waitFor()
  await tide(0,15);await ledger.getByText('Alder received 1 · +2 credits').waitFor()
  const db=(await state(1)).interregions
  assert.deepEqual([db.own.reedReceipt.course,db.own.reedReceipt.tide,db.own.credit,db.jungle.rack,db.jungle.delivered],['chute',15,2,2,2])
  await a.p.reload();await a.p.locator('.bridge-ready').waitFor()
  await a.use(a.p.locator('#region-index'));await a.use(a.p.locator('#deck-jungle'))
  assert.equal((await state(0)).freshet.opens,20)
  await a.use(a.desk.getByRole('button',{name:'Rig twin lift · 3 stores'}))
  await a.use(a.desk.locator('.booking-confirm'))
  await a.desk.getByRole('button',{name:'Withdraw order'}).waitFor()
  const lift=await tide(0,16)
  assert.deepEqual([lift.freshet.opens,lift.freshet.loads,lift.interregions.jungle.rack,lift.interregions.jungle.used],[17,2,1,1])
  await tide(0,17);assert.equal((await state(0)).freshet.closed,false)
  const final=(await state(0)).interregions
  assert.deepEqual([final.own.credit,(await state(1)).interregions.own.credit,final.jungle.delivered],[2,2,2])
  assert.deepEqual(errors,[])
  console.log('Crownleaf to Alder: porter T13 / paid T14; flood canoe T14 / paid T15. Two coils delivered, two credits per captain. One hawser raised both timber loads and reopened the ferry T17 instead of T20. Keyboard, 390px reduced motion, context-loss ledger and reload passed. Flood transition',fps,'fps, keyboard filing acknowledged in',interaction,'ms.')
}

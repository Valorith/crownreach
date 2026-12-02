import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import path from 'node:path'
import {recordViewport} from './viewport-recording.mjs'

async function framesPerSecond(canvas,ms=1100){
  return canvas.evaluate(async(el,windowMs)=>{
    const draws=Number(el.dataset.draws),start=performance.now()
    await new Promise(resolve=>setTimeout(resolve,windowMs))
    return Math.round(1000*(Number(el.dataset.draws)-draws)/(performance.now()-start))
  },ms)
}

export async function icePassage({open,sessions,state,tide,errors}){
  const out=path.resolve('outputs','blue-gate'),film=process.argv.includes('--film')
  if(film)await mkdir(out,{recursive:true})
  async function enter(i,name){
    const p=await open(i),use=async el=>i?el.tap():el.press('Enter')
    await use(p.locator('#deck-found'));await p.locator('#deck-charter-name').fill(name)
    await p.locator('#deck-merchant').check();await use(p.locator('#deck-founder button[type=submit]'))
    await p.locator('#deck-name').getByText('Harbour bearings').waitFor()
    await use(p.locator('#region-index'));await use(p.locator('#deck-winter'))
    const compare=p.getByRole('button',{name:'Compare ice road and lee cutter at Blue Gate'})
    if(!i){
      const yard=p.locator('#winter-slip .winter-courses')
      await use(p.getByRole('button',{name:'Visit Amber Strand'}))
      await use(yard.getByRole('button',{name:/Lee cutter/}));await use(compare)
      const selected=p.locator('#winter-slip .gate-routes button').last()
      assert.equal(await selected.getAttribute('aria-pressed'),'true')
      assert.ok(await selected.evaluate(el=>document.activeElement===el))
      await use(p.getByRole('button',{name:'Return to Amber Strand'}))
      assert.equal(await yard.getByRole('button',{name:/Lee cutter/}).getAttribute('aria-pressed'),'true')
      await use(p.getByRole('button',{name:'Visit Cairnwick Station'}))
      await use(yard.getByRole('button',{name:/Ice runners/}))
    }
    await use(compare)
    await p.locator('#deck-name').getByText('Blue Gate').waitFor()
    if(!i)assert.equal(await p.locator('#winter-slip .gate-routes button').first().evaluate(el=>document.activeElement===el),true)
    return p
  }
  const phone=await enter(1,'Birch Runners'),mobile=phone.locator('#winter-slip .ice-comparison')
  await mobile.getByRole('button',{name:'Ice runners arrives tide 7'}).tap()
  await mobile.getByRole('button',{name:'File from Cairnwick Station for 2 credits on delivery'}).tap();await phone.locator('#winter-slip .booking-confirm').tap()
  await mobile.getByRole('button',{name:'Withdraw pitch run'}).waitFor()
  const p=await enter(0,'Lee Lantern'),panel=p.locator('#winter-slip .ice-comparison'),canvas=p.locator('#coast-canvas')
  const quote=async label=>panel.getByRole('button',{name:label}).waitFor()
  await tide(0,6);await quote('Ice runners arrives tide 9');await quote('Lee cutter arrives tide 10')
  assert.equal(await canvas.getAttribute('data-ice-road'),'firm')
  const fps=await framesPerSecond(canvas)
  await tide(0,7);await quote('Ice runners arrives tide 15');await quote('Lee cutter arrives tide 11')
  assert.equal(await canvas.getAttribute('data-ice-road'),'last-ice')
  await mobile.getByText('Net loft received · +2 credits').waitFor()
  assert.equal(await phone.locator('#coast-canvas').getAttribute('data-ice-road'),'last-ice')
  assert.equal(await phone.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),true)
  assert.equal(await framesPerSecond(phone.locator('#coast-canvas'),350),0)
  if(film)await phone.screenshot({path:path.join(out,'last-ice-phone.png')})
  const sled=(await state(1)).interregions.own
  assert.deepEqual([sled.winterReceipt.tide,sled.winterReceipt.amount,sled.credit],[7,2,2])
  await panel.getByText('Last ice · breakup T9').waitFor()
  const before=await tide(0,8)
  await phone.locator('#coast-canvas').evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  const ledger=phone.locator('#winter-ledger')
  await ledger.getByRole('button',{name:'Compare ice road and lee cutter at Blue Gate'}).tap()
  await ledger.getByRole('button',{name:'Lee cutter arrives tide 12'}).waitFor()
  await p.waitForTimeout(Math.max(0,before.due-Date.now()-1700))
  let stop
  try{
    if(film)stop=await recordViewport(sessions[0],p,path.join(out,'breakup-and-cutter.webm'),{everyNthFrame:2,frameLimit:220})
    await p.locator('#coast-canvas[data-ice-road=broken]').waitFor({timeout:7000})
    const breakupFps=await framesPerSecond(canvas)
    await panel.getByText('Broken lead · freezes T14').waitFor()
    await quote('Ice runners arrives tide 15');await quote('Lee cutter arrives tide 13')
    await ledger.getByRole('button',{name:'Ice runners arrives tide 15'}).waitFor()
    await ledger.getByRole('button',{name:'Lee cutter arrives tide 13'}).waitFor()
    const start=performance.now();await panel.getByRole('button',{name:'Lee cutter arrives tide 13'}).press('Enter')
    await panel.getByText('Via Bell Skerry · no ice wait').waitFor()
    console.log('Close crossing',fps,'fps, breakup',breakupFps,'fps; route selection through Chrome',Math.round(performance.now()-start),'ms')
    if(film)await p.waitForTimeout(650)
    await panel.getByRole('button',{name:'File from Cairnwick Station for 1 credit on delivery'}).press('Enter');await p.locator('#winter-slip .booking-confirm').press('Enter')
    await panel.getByRole('button',{name:'Withdraw pitch run'}).waitFor()
    if(film)await p.waitForTimeout(650)
  }finally{if(stop)await stop()}
  for(const [round,at] of [[10,'frost'],[11,'steps'],[12,'skerry']]){
    const v=await tide(0,round);assert.equal(v.interregions.own.cargo.at,at)
    await panel.getByText(/loft T13/).waitFor()
  }
  const v=await tide(0,13),own=v.interregions.own
  assert.equal(own.cargo,null);assert.deepEqual([own.winterReceipt.tide,own.winterReceipt.amount,own.credit],[13,1,1])
  await panel.getByText('Net loft received · +1 credit',{exact:true}).waitFor()
  await p.reload();await p.locator('.bridge-ready').waitFor()
  await p.locator('#deck-name').getByText('Marsh Net Loft').waitFor()
  await p.locator('#winter-slip .winter-status').getByText('Delivered · +1 credit',{exact:true}).waitFor()
  const again=(await state(0)).interregions;assert.deepEqual(again.own,own);assert.equal(again.winter.pitch,v.interregions.winter.pitch)
  await tide(0,14);assert.equal((await state(0)).interregions.own.credit,1);assert.equal((await state(1)).interregions.own.credit,2)
  assert.ok(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  assert.deepEqual(errors,[])
  console.log('Normal CLI: T4 slab broken but forecast a T6 crossing; sled sold once T7. T6 firm → T7 last viable ice missed by new loads → T9 breakup. Same-yard cutter through Warden Steps and Bell Skerry settled once T13. Blank refresh, fallback forecasts, 390px touch and keyboard passed.')
}

import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import path from 'node:path'
import {recordViewport} from './viewport-recording.mjs'

export async function leePassage({open,close,reach,view,restart,fork}){
  const film=process.argv.includes('--film')
  const out=path.join('outputs','lee-transfer')
  await mkdir(out,{recursive:true})
  const act=(i,button)=>i?button.press('Enter'):button.tap()
  async function selectYard(i,p){
    await act(i,p.locator('#region-index'));await act(i,p.locator('#deck-winter'))
    const yard=p.locator('#winter-slip')
    await act(i,yard.getByRole('button',{name:'Visit Cairnwick Station'}))
    return yard
  }
  for(const [i,name] of ['Ice Pilot','Lee Skipper'].entries()){
    const p=await open(i)
    await act(i,p.locator('#deck-found'));await p.locator('#deck-charter-name').fill(name)
    await p.locator('#deck-merchant').check();await act(i,p.locator('#deck-founder button[type=submit]'))
    await p.locator('#footing-choices button').first().waitFor()
  }
  await reach(1,7);await fork(false)
  for(const i of [0,1]){
    if(i)await fork(true)
    const p=await open(i,{reducedMotion:i?'no-preference':'reduce'});await open(1-i)
    const yard=await selectYard(i,p)
    await act(i,yard.getByRole('button',{name:/^Ice runners/}))
    await act(i,yard.locator('.winter-file'));await act(i,yard.locator('.booking-confirm'))
    await yard.getByRole('button',{name:'Withdraw pitch run'}).waitFor()
    const loaded=await reach(i,8)
    assert.equal(loaded.interregions.own.cargo.course,'runners')
    const action=yard.locator('.winter-file')
    await action.getByText(/Lee cutter/i).waitFor()
    await act(i,action)
    const slip=yard.locator('.regional-booking')
    assert.match(await slip.innerText(),/T11/);assert.match(await slip.innerText(),/T15/)
    if(!i){
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
      await p.screenshot({path:path.join(out,'phone-decision.png')})
      await act(i,yard.locator('.booking-back'))
      const ledger=await p.context().newPage()
      try{
        await ledger.addInitScript(()=>{
          const original=HTMLCanvasElement.prototype.getContext
          HTMLCanvasElement.prototype.getContext=function(kind,...args){
            return kind.includes('webgl')?null:original.call(this,kind,...args)
          }
        })
        await ledger.goto(p.url())
        const desk=ledger.locator('#winter-ledger')
        await desk.getByRole('button',{name:'Visit Cairnwick Station'}).press('Enter')
        await desk.getByRole('button',{name:/^Lee cutter · T11/}).press('Enter')
        const confirm=desk.getByRole('button',{name:/Confirm transfer/})
        assert.equal(await confirm.evaluate(b=>b===document.activeElement),true)
        await confirm.press('Escape');assert.equal((await view(i)).me.order,null)
      }finally{await ledger.close()}
    }else{
      const rival=await view(1-i)
      await act(i,yard.locator('.booking-confirm'));await yard.getByRole('button',{name:'Withdraw transfer'}).waitFor()
      assert.deepEqual(await view(1-i),rival)
      await close(i);await close(1-i);await restart()
      const back=await open(i,{reducedMotion:'no-preference'});await open(1-i)
      assert.equal((await view(i)).me.order.type,'winter-transfer')
      await selectYard(i,back);await act(i,back.locator('#deck-close'))
      const stop=film?await recordViewport(back.context(),back,path.join(out,'lee-passage.webm'),{everyNthFrame:1,frameLimit:150}):null
      try{
        const arrived=await reach(i,9)
        assert.equal(arrived.interregions.own.cargo.at,'steps')
        await back.waitForTimeout(1450);await act(i,back.locator('#deck-wide'))
        await back.locator('#strategic-atlas[data-tracking=true]').waitFor()
        await back.waitForTimeout(650);await back.screenshot({path:path.join(out,'lee-chart.png')})
      }finally{if(stop)await stop()}
    }
    const due=i?11:15,paid=await reach(i,due)
    assert.equal(paid.interregions.own.winterReceipt.result,'delivered')
    assert.equal(paid.interregions.own.winterReceipt.tide,due)
    assert.equal(paid.interregions.own.winterReceipt.amount,i?1:2)
    console.log(i?'Lee transshipment':'Keep runners','paid',paid.interregions.own.credit,'at T'+due)
  }
}

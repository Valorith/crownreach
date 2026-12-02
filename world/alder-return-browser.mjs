import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import path from 'node:path'

export async function returnTrial({open,close,view,reach,restart,inspect,ward,late}){
  const kind=process.argv.includes('--opened')?'opened':process.argv.includes('--repelled')?'repelled':'steady'
  const end=kind==='repelled'?12:11,out=path.join('outputs','alder-return')
  await mkdir(out,{recursive:true})
  await ward.locator('#deck-ledger').press('Enter')
  if(!await ward.locator('#orders').isVisible())await ward.getByRole('button',{name:'Coastal orders'}).press('Enter')
  await ward.locator('#policy').selectOption('watch')
  await ward.locator('#watch-at').selectOption('35');await ward.locator('#target').selectOption('')
  await ward.locator('#send').press('Enter');await ward.locator('#message').getByText(/Orders saved/).waitFor()
  await ward.locator('#back-bridge').press('Enter')
  await reach(1,end-2);await reach(0,end-2)
  await late.locator('#deck-ledger').press('Enter')
  await late.locator('#ack-return').press('Enter')
  await late.locator('#ack-return').waitFor({state:'hidden'})
  assert.equal((await view(0)).homecoming,null)
  await close(0)
  if(kind==='opened'){
    await reach(1,end-1);await inspect(ward)
    const slip=ward.locator('#downs-slip')
    await slip.getByRole('button',{name:'Review handback'}).press('Enter')
    await slip.getByRole('button',{name:'Confirm handback'}).press('Enter')
    await slip.getByRole('button',{name:'Withdraw order'}).waitFor()
  }
  await reach(1,end);await close(1);await restart()
  late=await open(0)
  const v=await view(0),a=v.homecoming?.alder
  assert.equal(a?.kind,kind);assert.equal(v.homecoming.since,end-2)
  assert.equal(v.me.order,null)
  const move=late.locator('#standard-move'),label=await late.locator('#standard-place').innerText()
  await move.waitFor()
  const quote=v.routes.find(r=>r.to===a.move.tile).fee+a.move.effort
  assert.ok((await move.innerText()).includes(quote+' stores'))
  await late.screenshot({path:path.join(out,kind+'-close.png')})
  await late.locator('#deck-wide').press('Enter')
  const mark=late.getByRole('button',{name:new RegExp('^Inspect '+label+', ')})
  await mark.waitFor()
  assert.ok(await mark.evaluate(b=>b.getBoundingClientRect().width>=44&&b.getBoundingClientRect().height>=44))
  await late.setViewportSize({width:1100,height:740});await late.waitForTimeout(350)
  await late.screenshot({path:path.join(out,kind+'-chart.png')})
  await mark.press('Enter');await move.waitFor()
  await late.waitForFunction(()=>document.activeElement?.id==='standard-move')
  await late.setViewportSize({width:390,height:844});await late.waitForTimeout(300)
  if(kind==='repelled'){
    await late.addInitScript(()=>{
      const get=HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext=function(type,...args){return /webgl/.test(type)?null:get.call(this,type,...args)}
    })
    await late.reload()
    await late.locator('#return-panel').getByText(new RegExp(label)).waitFor()
    await late.locator('#return-actions [data-return-index="0"]').press('Enter')
    assert.equal(await late.locator('#target').inputValue(),String(a.move.tile))
    assert.equal(await late.locator('#effort').inputValue(),String(a.move.effort))
    assert.ok(await late.locator('#send').evaluate(b=>document.activeElement===b))
    assert.equal((await view(0)).me.order,null)
    await late.locator('#send').press('Enter')
    await late.locator('#filed').getByText(/Filed for tide/).waitFor()
  }else{
    await move.tap();assert.equal((await view(0)).me.order,null)
    await late.locator('#deck-action').tap()
    await late.locator('#deck-action').getByText('Withdraw order').waitFor()
  }
  const sealed=(await view(0)).me.order
  assert.equal(sealed.to,a.move.tile);assert.equal(sealed.effort,a.move.effort)
  await close(0);ward=await open(1);await reach(1,end+1)
  await close(1);await restart();late=await open(0)
  const result=await view(0)
  assert.ok(result.me.supplied.includes(a.move.tile))
  assert.equal(await late.locator('#standard-place').innerText()===label&&await move.isVisible(),false)
  console.log(kind+' | '+label+' | '+quote+' stores | supplied T'+result.tide+' | '+(kind==='repelled'?'graphics-free keyboard':'390 px tap'))
}

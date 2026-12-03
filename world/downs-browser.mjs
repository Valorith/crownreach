import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import path from 'node:path'

export async function downsTrial({open,close,view,reach,restart,salt}){
  const hold=process.argv.includes('--hold'),out=path.join('outputs','alder-gate-trial')
  await mkdir(out,{recursive:true})
  async function found(i,name,home='Hearth Quay'){
    const p=await open(i)
    await p.locator('#deck-found').press('Enter')
    await p.locator('#deck-charter-name').fill(name);await p.locator('#deck-merchant').check()
    await p.locator('#moor-found-open').press('Enter')
    for(let n=0;n<7&&(await p.locator('#deck-name').innerText())!==home;n++)await p.locator('#moor-next').press('Enter')
    assert.equal(await p.locator('#deck-name').innerText(),home)
    await p.locator('#moor-use').press('Enter')
    await p.locator('#deck-founder button[type=submit]').press('Enter')
    await p.locator('#footing-choices button').first().waitFor();return p
  }
  async function ledgerOnly(page){
    await page.addInitScript(()=>{
      const original=HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext=function(type,...args){return /webgl/.test(type)?null:original.call(this,type,...args)}
    })
  }
  async function inspect(p,touch=false){
    const mark=p.getByRole('button',{name:/Inspect Alder Downs, /})
    if(!await mark.isVisible())await p.locator('#deck-wide').press('Enter')
    await mark.waitFor()
    if(touch){
      const r=await mark.boundingBox();assert.ok(r.height>=44&&r.width>=44&&r.x>=0&&r.x+r.width<=390)
      await mark.tap()
    }else await mark.press('Enter')
    await p.locator('#downs-slip').waitFor()
  }
  async function landing(p,to,crew,touch=false,policy){
    const use=b=>touch?b.tap():b.press('Enter')
    await use(p.locator('#deck-ledger'))
    if(!await p.locator('#orders').isVisible())await use(p.getByRole('button',{name:'Coastal orders'}))
    if(policy)await p.locator('#policy').selectOption(policy)
    await p.locator('#target').selectOption(String(to));await p.locator('#effort').selectOption(String(crew))
    await use(p.locator('#send'));await p.locator('#filed').getByText(/Filed for tide/).waitFor()
    await use(p.locator('#back-bridge'))
  }
  if(process.argv.includes('--careers')){
    const {crossingCareers}=await import('./crossing-careers-browser.mjs')
    return crossingCareers({open,close,view,reach,restart,found,landing,salt})
  }
  if(process.argv.includes('--pearl')){
    const {pearlTrial}=await import('./pearl-pilots-browser.mjs')
    return pearlTrial({open,close,view,reach,restart,found,landing})
  }
  let ward=await found(1,'Alder Ward')
  for(const [n,to] of [24,35,52].entries()){
    await landing(ward,to,1);await reach(1,5+n)
  }
  let late=await found(0,'Second Standard')
  if(process.argv.includes('--return')){
    const {returnTrial}=await import('./alder-return-browser.mjs')
    return returnTrial({open,close,view,reach,restart,inspect,ward,late})
  }
  await inspect(ward);await ward.locator('#watch-policy').press('Enter')
  await ward.locator('#watch-policy').getByText('Switch to harvest').waitFor()
  const side=await view(0)
  if(!hold){
    const plot=ward.locator('#downs-slip')
    await plot.getByRole('button',{name:'Review handback'}).press('Enter')
    await plot.getByText(/Save 1 store per tide/).waitFor()
    await ward.screenshot({path:path.join(out,'decision.png')})
    assert.equal((await view(1)).me.order,null)
    await plot.getByRole('button',{name:'Keep holding'}).press('Enter')
    await plot.getByRole('button',{name:'Review handback'}).press('Enter')
    await plot.getByRole('button',{name:'Confirm handback'}).press('Enter')
    const withdraw=plot.getByRole('button',{name:'Withdraw order'})
    await withdraw.waitFor();assert.ok(await withdraw.evaluate(el=>document.activeElement===el))
    assert.deepEqual(await view(0),side)
  }
  await close(1);await close(0);await restart()
  ward=await open(1);late=await open(0)
  assert.equal((await view(1)).me.order?.type,hold?undefined:'open-common')
  const a=await reach(1,8);await reach(0,8)
  assert.equal(a.me.stores,hold?9:10);assert.equal(a.me.burden,hold?1:0)
  await inspect(ward);await ward.locator('#deck-close').press('Enter');await ward.waitForTimeout(450)
  await ward.screenshot({path:path.join(out,hold?'held.png':'common.png')})
  const settled=await view(1),observer=await view(0)
  const board=ward.locator('#coast-canvas'),bounds=await board.boundingBox()
  const x=bounds.x+bounds.width*.59,y=bounds.y+bounds.height*.55
  await ward.mouse.move(x,y);await ward.mouse.wheel(0,-100)
  await ward.mouse.down();await ward.mouse.move(x+43,y+21,{steps:5});await ward.mouse.up()
  assert.ok(await ward.locator('#deck-context').isHidden())
  assert.deepEqual(await view(1),settled);assert.deepEqual(await view(0),observer)
  if(!hold){
    await late.locator('#deck-wide').press('Enter')
    await late.getByRole('button',{name:'Inspect Alder Downs, common landing'}).waitFor()
    await late.screenshot({path:path.join(out,'common-chart-phone.png')})
  }else{await reach(0,9)}
  await inspect(late,true)
  await late.getByRole('button',{name:hold?'Commit three crew':'Commit one crew'}).tap()
  await late.locator('#deck-action').tap();await late.locator('#deck-action').getByText('Withdraw order').waitFor()
  const result=await reach(0,hold?10:9)
  assert.equal(result.owners[24],hold?a.me.seat:result.me.seat)
  if(hold){
    for(const due of [12,15,17]){
      await reach(0,due-1)
      await inspect(late,true)
      const before=await view(0),wardBefore=await view(1)
      const weald=before.routes.find(r=>r.to===35),cost=weald.fee+3
      const bearing=late.locator('#downs-slip').getByRole('button',{name:'Inspect Weald bid · '+cost+' stores'})
      if(due===12){
        await late.screenshot({path:path.join(out,'weald-bearing-phone.png')})
        const log=await late.context().newPage()
        try{
          await ledgerOnly(log);await log.goto(late.url())
          await log.locator('#map [data-id="24"]').first().press('Enter')
          await log.locator('#downs-log').getByRole('button',{name:'Inspect Weald bid · '+cost+' stores'}).press('Enter')
          await log.locator('#tile-name').getByText(/Alder Weald/).waitFor()
          assert.equal(await log.locator('#target').inputValue(),'35')
          assert.equal(await log.locator('#effort').inputValue(),'3')
          assert.ok(await log.locator('#tile-name').evaluate(el=>el===document.activeElement))
          assert.deepEqual(await view(0),before)
        }finally{await log.close()}
      }
      const box=await bearing.boundingBox()
      assert.ok(box&&box.height>=44&&box.x>=0&&box.x+box.width<=390)
      await bearing.tap()
      await late.locator('#deck-name').getByText('Alder Weald',{exact:true}).waitFor()
      assert.deepEqual(await view(0),before)
      const action=late.locator('#deck-action')
      assert.match(await action.innerText(),new RegExp(cost+' stores'))
      await action.tap();await action.getByText('Withdraw order').waitFor()
      assert.deepEqual(await view(1),wardBefore)
      assert.equal((await view(0)).me.order.to,35)
      const contested=await reach(0,due)
      assert.equal(contested.owners[24],a.me.seat)
      assert.equal(contested.owners[35],due===17?result.me.seat:a.me.seat)
      if(due===17)assert.ok(contested.me.supplied.includes(35))
      else assert.ok(contested.journal.at(-1).events.some(e=>e.kind==='raid'&&e.tile===35&&contested.kingdoms[e.seat].npc))
    }
    console.log('Heather contested the Weald at T12 and T15. The entrant took a supplied Weald at T17; the posted Downs stayed held.')
  }else{
    await inspect(late,true)
    const plot=late.locator('#downs-slip')
    await plot.getByRole('button',{name:'Review handback'}).tap()
    await plot.getByText(/Upkeep stays the same/).waitFor()
    const keep=plot.getByRole('button',{name:'Keep holding'}),confirm=plot.getByRole('button',{name:'Confirm handback'})
    for(const b of [keep,confirm])assert.ok(await b.evaluate(el=>{
      const r=el.getBoundingClientRect()
      return r.width>=44&&r.height>=44&&r.left>=0&&r.right<=innerWidth&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===el
    }))
    await keep.tap();assert.equal((await view(0)).me.order,null)
    // Reload in a genuinely graphics-free profile and use the SVG map and ordered log controls.
    await ledgerOnly(late)
    await late.reload();await late.locator('#map').waitFor()
    await late.locator('#map [data-id="24"]').first().press('Enter')
    const form=late.locator('#downs-log')
    await form.getByRole('button',{name:'Review handback'}).press('Enter')
    await form.getByRole('button',{name:'Confirm handback'}).press('Enter')
    await form.getByRole('button',{name:'Withdraw order'}).waitFor()
    assert.deepEqual((await view(0)).me.order,{type:'open-common',tile:24})
    await form.getByRole('button',{name:'Withdraw order'}).press('Enter')
    await form.getByRole('button',{name:'Review handback'}).waitFor()
    assert.equal((await view(0)).me.order,null)
  }
  console.log(hold?'Held at T10':'Landless entrant supplied at T9',a.me.stores,'incumbent stores T8;',result.me.stores,'entrant stores after landing')
}

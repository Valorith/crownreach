import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import path from 'node:path'

export async function quayBids({pages,act,read,reach,away,yard,privateOrder,captures,setTime}){
  const before=process.argv.includes('--before')
  const out=path.join('outputs','quay-bids')
  if(captures)await mkdir(out,{recursive:true})
  await reach(4)
  for(const i of [0,1]){
    const p=pages[i],desk=await yard(i)
    await p.locator('#deck-name').getByText('Galehaven Smokehouse',{exact:true}).waitFor()
    if(before){
      assert.equal(await desk.locator('.march-courses button:visible').count(),0)
      assert.equal(await desk.getByRole('button',{name:/Compare hauls/}).count(),0,'Capture the original interface at 2dfab7b')
      console.log('Before',i,await desk.innerText())
      if(captures)await p.screenshot({path:path.join(out,i?'before-phone.png':'before-desktop.png')})
      continue
    }
    await act(i,desk.getByRole('button',{name:/Compare hauls/}))
    const pan=i?'Fennec Pans':'Rose Steps',route=i?'barge':'ridge'
    await act(i,desk.getByRole('button',{name:new RegExp('^'+pan+',')}))
    const choices=desk.locator('.march-courses button:visible')
    assert.equal(await choices.count(),2)
    console.log('T4',pan,await choices.allTextContents())
    if(i)await act(i,choices.nth(i))
    else{
      // Start at the pan chosen above, then reach the ridge without programmatic focus.
      for(let n=0;n<8&&!await choices.first().evaluate(b=>b===document.activeElement);n++)await p.keyboard.press('Tab')
      assert.ok(await choices.first().evaluate(b=>b===document.activeElement))
      await p.keyboard.press('Enter')
    }
    const confirm=desk.getByRole('button',{name:/^Confirm .*if loaded/})
    await confirm.waitFor()
    assert.equal((await read(i)).me.order,null)
    assert.equal(await p.locator('#deck-name').textContent(),'Galehaven Smokehouse')
    if(captures)await p.screenshot({path:path.join(out,i?'after-phone.png':'after-desktop.png')})
    if(i){
      const rect=await confirm.boundingBox()
      assert.ok(rect.height>=44&&rect.x>=0&&rect.x+rect.width<=390)
      await act(i,p.locator('#deck-view'))
      assert.equal(await p.locator('#deck-view').getAttribute('aria-pressed'),'true')
      await confirm.waitFor()
    }else{
      await act(i,desk.locator('.salt-discard'))
      assert.equal((await read(i)).me.order,null)
      await act(i,choices.first())
    }
    const booked=await privateOrder(i,async()=>{
      if(i)return act(i,confirm)
      for(let n=0;n<6&&!await confirm.evaluate(b=>b===document.activeElement);n++)await p.keyboard.press('Tab')
      assert.ok(await confirm.evaluate(b=>b===document.activeElement))
      await p.keyboard.press('Enter')
    })
    assert.equal(booked.source,i?'fennec':'rose');assert.equal(booked.course,route)
  }
  if(before)return
  const loaded=await reach(5)
  assert.deepEqual(loaded.map(v=>v.interregions.own.cargo.course),['ridge','barge'])
  const interrupted=await reach(6)
  assert.equal(interrupted[0].interregions.own.receipt.result,'held')
  assert.notEqual(interrupted[1].interregions.own.receipt?.result,'held')
  const first=await away(8)
  assert.equal(first[1].interregions.own.receipt.result,'sold')
  assert.ok(first[0].interregions.own.cargo)
  const final=await reach(10)
  const sales=final.map(v=>v.interregions.own.receipt)
  assert.deepEqual(sales.map(r=>[r.result,r.tide]),[['sold',10],['sold',8]])
  // Leave a T10 quote onscreen. Confirmation must reread the authoritative tide.
  const p=pages[0],desk=await yard(0)
  await act(0,desk.getByRole('button',{name:/Compare hauls/}))
  await act(0,desk.locator('.march-courses button').last())
  const confirm=desk.getByRole('button',{name:/^Confirm .*if loaded/})
  assert.ok(await confirm.isEnabled())
  setTime(final[0].due)
  await act(0,confirm)
  await desk.getByText('Quote changed. Review a route before booking.',{exact:true}).waitFor()
  assert.equal((await read(0)).me.order,null)
  await act(0,desk.getByRole('button',{name:'Back to quay'}))
  await desk.getByRole('button',{name:/Compare hauls/}).waitFor()
  console.log('Stale T10 quote rejected on confirmation at T11.')
  console.log('Private sales',sales.map(r=>[r.source,r.tide,r.amount]),'credits',final.map(v=>v.interregions.own.credit))
}

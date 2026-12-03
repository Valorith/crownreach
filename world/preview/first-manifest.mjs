import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'

export async function firstManifest({pages,act,reach,read,privateOrder,captures}){
  const dir='outputs/first-manifest',before=process.argv.includes('--before')
  if(captures)await mkdir(dir,{recursive:true})
  for(const i of [0,1]){
    if(i)await reach(9)
    const p=pages[i],desk=p.locator('#march-slip')
    assert.equal((await read(i)).me,null)
    await act(i,p.locator('#deck-found'))
    await p.locator('#deck-charter-name').fill(i?'Reed Skipper':'Amber Pilot')
    await p.locator('#deck-merchant').check()
    await act(i,p.locator('#deck-founder button[type=submit]'))
    const lead=p.locator('#footing-choices').getByRole('button',{name:/Carry .*salt/i})
    await lead.waitFor()
    console.log('Bearings',i,await p.locator('#footing-choices').innerText())
    await act(i,lead)
    const lane=desk.getByRole('button',{name:i?/^Ridge road/:/^Well & barge/})
    await lane.waitFor()
    console.log('At pan',i,await desk.innerText())
    if(before){
      assert.equal(await desk.locator('.dispatch-ticket:visible').count(),0,'Baseline captures require the original source at 35e4a5e')
    }else{
      const yard=desk.getByRole('button',{name:/^Explore .* yard$/})
      await yard.waitFor();assert.equal(await desk.locator('button:visible').count(),3)
      assert.ok(await desk.locator('.march-file').isHidden())
      assert.equal(await desk.locator('.march-courses [aria-pressed=true]').count(),0)
      assert.match(await desk.locator('.dispatch-ticket').innerText(),/2 stores to load/)
      if(i){
        const box=await yard.boundingBox();assert.ok(box.height>=44&&box.x>=0&&box.x+box.width<=390)
        await act(i,yard)
        await desk.getByRole('button',{name:'Visit Rose Steps'}).waitFor()
        assert.equal((await read(i)).me.order,null)
        await act(i,p.locator('#deck-nav'));await act(i,lead)
      }else{
        for(let n=0;n<20&&!await lane.evaluate(b=>b===document.activeElement);n++)await p.keyboard.press('Tab')
        assert.ok(await lane.evaluate(b=>b===document.activeElement))
      }
    }
    if(captures)await p.screenshot({path:dir+'/'+(before?'before':'after')+(i?'-phone':'-desktop')+'.png'})
    if(i||before)await act(i,lane);else await p.keyboard.press('Enter')
    assert.equal((await read(i)).me.order,null)
    const order=await privateOrder(i,()=>act(i,desk.locator('.march-file')))
    console.log('Filed',i,order,await desk.innerText())
    const depart=(await read(i)).tide+1
    await reach(depart)
    assert.equal((await read(i)).interregions.own.cargo?.course,i?'ridge':'barge')
    let view=await read(i)
    for(let n=0;n<9&&view.interregions.own.cargo;n++){await reach(view.tide+1);view=await read(i)}
    const receipt=view.interregions.own.receipt
    assert.equal(receipt.result,'sold');assert.equal(receipt.tide,i?12:8);assert.ok(receipt.amount>0)
    console.log('Sold',i,receipt.tide,receipt.amount)
  }
}

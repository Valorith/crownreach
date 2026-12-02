import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import path from 'node:path'

export async function landmarkVoyage({open,close,reach,view,restart}){
  const dir=path.resolve('outputs','route-landmarks'),baseline=process.argv.includes('--baseline')
  await mkdir(dir,{recursive:true})
  const selected=(p,text)=>p.locator('#deck-name').getByText(text,{exact:true}).waitFor()
  const wide=async p=>{
    await p.locator('#deck-wide').press('Enter')
    await p.locator('#voyage[data-wide=true]').waitFor();await p.waitForTimeout(250)
  }
  for(const [i,name] of [[1,'Willow Hands'],[0,'Glasswake']]){
    const p=await open(i)
    await p.locator('#deck-found').click();await p.locator('#deck-charter-name').fill(name)
    await p.locator('#deck-merchant').check();await p.locator('#deck-founder button[type=submit]').press('Enter')
    await selected(p,'Harbour bearings')
    for(const [region,place] of [['White Reach','Cairnwick Station'],['Rainward Weald','Crownleaf Loomhouse'],['Pearl Narrows','Galehaven Smokehouse'],['Ochre March','Rose Steps']]){
      await wide(p)
      const pin=p.getByRole('button',{name:region,exact:true})
      if(i)await pin.press('Enter');else await pin.tap()
      await p.locator('#voyage[data-wide=false]').waitFor()
      if(place)await selected(p,place)
    }
    const rivalBefore=i||baseline?null:await view(1)
    const desk=p.locator('#march-slip')
    const source=baseline||i?'Fennec Pans':'Rose Steps'
    await desk.getByRole('button',{name:'Visit '+source}).press('Enter')
    await selected(p,source)
    await desk.getByRole('button',{name:/Well & barge/}).press('Enter')
    await wide(p)
    if(baseline){
      assert.equal(await p.locator('.atlas-approach:visible').count(),0,'Preserve the original phone capture')
      if(!i)await p.screenshot({path:path.join(dir,'original-phone.png')})
      await p.getByRole('button',{name:'Ochre March',exact:true}).press('Enter')
      await selected(p,'Rose Steps')
      console.log('Baseline: selected Fennec Pans, returned to Rose Steps on '+(i?'desktop':'phone'))
      continue
    }
    const map=p.locator('#strategic-atlas'),land=map.getByRole('button',{name:/Inspect Red Notch, Dust hold · T10/}),sea=map.getByRole('button',{name:/Inspect Sirocco Slip, Well & barge · T8/})
    await sea.waitFor();await land.waitFor()
    const buttons=[map.getByRole('button',{name:source,exact:true}),land,sea]
    const boxes=await Promise.all(buttons.map(b=>b.boundingBox()))
    for(const [index,b] of boxes.entries()){
      assert.ok(b&&b.height>=44&&b.x>=0&&b.x+b.width<=(i?1100:390))
      for(const c of boxes.slice(index+1))assert.ok(c.x+c.width<=b.x||b.x+b.width<=c.x||b.y+b.height<=c.y||c.y+c.height<=b.y,'Map controls overlap')
    }
    assert.equal(await sea.getAttribute('aria-pressed'),'true')
    await map.getByRole('button',{name:'Show regions'}).press('Enter')
    const region=map.getByRole('button',{name:'Ochre March',exact:true})
    assert.equal(await region.getAttribute('aria-pressed'),'true')
    await region.press('Enter');await selected(p,source)
    await wide(p)
    if(!await land.isVisible())await map.getByRole('button',{name:'Compare crossings'}).press('Enter')
    if(i){
      await p.screenshot({path:path.join(dir,'crossings-wide.png')});await land.press('Enter')
      await selected(p,'Red Notch')
    }else{
      await p.screenshot({path:path.join(dir,'crossings-phone.png')});await sea.tap()
      await selected(p,'Sirocco Slip')
    }
    await p.locator('#voyage[data-wide=false]').waitFor()
    const book=p.getByRole('button',{name:'Book at '+source})
    await book.waitFor()
    if(i){await p.waitForTimeout(300);await p.screenshot({path:path.join(dir,'red-notch-close.png')})}
    else await p.screenshot({path:path.join(dir,'slip-phone.png')})
    if(i)await book.press('Enter');else await book.tap()
    await selected(p,source)
    assert.equal(await desk.getByRole('button',{name:i?/Ridge road/:/Well & barge/}).getAttribute('aria-pressed'),'true')
    await desk.locator('.march-file').press('Enter');await desk.locator('.march-file').getByText('Withdraw order').waitFor()
    assert.equal((await view(i)).me.order.source,i?'fennec':'rose')
    if(rivalBefore)assert.deepEqual(await view(1),rivalBefore,'Scouting and filing altered the rival’s view')
  }
  if(baseline)return
  await close(0);await close(1);await restart();await open(1);await open(0)
  for(const i of [0,1])assert.equal((await view(i)).me.order.course,i?'ridge':'barge')
  await reach(0,6);await reach(1,6)
  const restored=[]
  for(const i of [0,1]){
    await close(i);const p=restored[i]=await open(i)
    await wide(p)
    const map=p.locator('#strategic-atlas')
    const marker=map.getByRole('button',{name:i?/Inspect Red Notch, Dust/:/Inspect Galehaven Smokehouse, Rose salt/})
    await marker.waitFor();assert.equal(await map.locator('.atlas-approach:visible').count(),0)
    if(!i)assert.equal(await map.getByRole('button',{name:/Inspect Red Notch/}).count(),0)
    if(i)await marker.press('Enter');else await marker.tap()
    await selected(p,i?'Red Notch':'Galehaven Smokehouse')
  }
  const early=await reach(0,8)
  assert.equal(early.interregions.own.receipt.tide,8);assert.equal(early.interregions.own.receipt.result,'sold')
  assert.equal(early.interregions.regions[0].courses.ridge.tide,11)
  assert.equal(early.interregions.regions[0].courses.barge.tide,12)
  await restored[0].locator('#coast-canvas').evaluate(canvas=>canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  const ledger=restored[0].locator('#march-ledger')
  await ledger.getByRole('button',{name:'Visit Fennec Pans'}).press('Enter')
  await ledger.getByRole('button',{name:/Ridge road .*T11/}).waitFor()
  await ledger.getByRole('button',{name:/Well & barge .*T12/}).waitFor()
  const late=await reach(1,10)
  assert.equal(late.interregions.own.receipt.tide,10);assert.equal(late.interregions.own.receipt.result,'sold')
  console.log('Both profiles toured four regions, selected the crossing at wide zoom, returned to the correct supplier and sold after cold restart. Barge T8 / '+early.interregions.own.receipt.amount+' credits. Dust-held ridge T10 / '+late.interregions.own.receipt.amount+' credits. Next T8 quote: ridge T11, barge T12.')
}

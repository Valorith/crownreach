import assert from 'node:assert/strict'
import path from 'node:path'
import {mkdir} from 'node:fs/promises'

export async function skidway({branch,pages,act,read,market,yard,salt,reach,away,privateOrder,captures}){
  const out=path.join('outputs','reedbank-skidway')
  if(captures)await mkdir(out,{recursive:true})
  async function visit(i){
    const p=pages[i],desk=await yard(i)
    await act(i,desk.getByRole('button',{name:'Visit Brass Downs timber yard'}))
    await p.locator('#deck-name').getByText('Brass Downs',{exact:true}).waitFor()
    return p.locator('#timber-berth')
  }
  await reach(18);await salt('Rose Steps',/^Well & barge/,1)
  const [late,freight]=await reach(22)
  assert.equal(freight.interregions.own.receipt.reason,'towpath')
  assert.equal(market(late).riverLots,2);assert.equal(market(late).uplandRack,branch==='unbuilt'?0:2)
  assert.notEqual(late.owners[47],late.me.seat)
  if(branch==='unbuilt'){
    const [helper,carrier]=await away(23),p=pages[0],desk=await yard(0)
    assert.equal(market(helper).capacity,5);assert.equal(carrier.interregions.own.receipt.reason,'towpath')
    assert.equal(await desk.getByRole('button',{name:'Visit Brass Downs timber yard'}).count(),0)
    assert.ok(await desk.getByRole('button',{name:/Reopen .*T24/}).isEnabled())
    await desk.getByRole('button',{name:'Visit Amber Dye Gardens'}).press('Enter')
    await p.locator('#coast-canvas').press('ArrowLeft')
    await p.locator('#deck-name').getByText('Brass Downs',{exact:true}).waitFor()
    assert.equal(await p.locator('#timber-berth').isVisible(),false)
    await p.locator('#deck-close').press('Enter');await p.locator('#deck-plus').press('Enter')
    if(captures){await p.waitForTimeout(200);await p.screenshot({path:path.join(out,'unbuilt-desktop-t23.png')})}
    console.log('T23 two paid shipments, no funded floor, five public racks, no Downs yard; quay repair still available.')
    return
  }
  const offer=await visit(0)
  await offer.getByText('Review timber haul · 1 store').waitFor()
  if(branch!=='wait'){
    await offer.press('Enter')
    const desk=pages[0].locator('#march-slip .river-tenders')
    const cmd=await privateOrder(0,()=>desk.getByRole('button',{name:branch==='sale'?/^Sell .*3/:/^Reopen .*T23/}).press('Enter'))
    assert.equal(cmd.use,branch)
  }
  // Reopening both accounts and the database also runs duplicate tide callbacks.
  const [helper,carrier]=await away(23)
  const work=market(helper).towpath
  assert.equal(work.used,branch==='wait'?null:branch)
  assert.equal(work.opens,branch==='repair'?23:26)
  assert.equal(carrier.interregions.own.receipt.result,branch==='repair'?'sold':'held')
  assert.equal(helper.interregions.own.credit,late.interregions.own.credit+(branch==='sale'?3:0))
  assert.equal(helper.owners[47],late.owners[47])
  const before=await read(0);await pages[0].locator('#deck-refresh').press('Enter');assert.deepEqual(await read(0),before)
  // The neighbour can reopen a held relay directly at its station. Leave its
  // private navigation before comparing the two charts at the public yard.
  for(const i of [0,1]){
    const p=pages[i]
    const desk=await visit(i)
    assert.match(await desk.innerText(),branch==='repair'?/rebuilt/:branch==='sale'?/sold/:/Review timber haul/)
    assert.ok((await desk.boundingBox()).height>=44)
    await act(i,p.locator('#deck-close'));await act(i,p.locator('#deck-plus'))
    await p.waitForTimeout(200)
    if(captures&&(i===0||branch==='repair'))await p.screenshot({path:path.join(out,branch+'-'+(i?'phone':'desktop')+'-t23.png')})
    const canvas=p.locator('#coast-canvas'),start=await canvas.getAttribute('data-draws')
    await p.waitForTimeout(400);assert.equal(await canvas.getAttribute('data-draws'),start)
    // Fixed camera. The desktop probe lands on the head of the shear frame.
    // The phone probe lands on its crossbar at this narrower view.
    if(i)await p.touchscreen.tap(130,307);else await p.mouse.click(504,284)
    await p.locator('#deck-name').getByText('Brass Downs',{exact:true}).waitFor()
    await p.locator('#timber-berth').waitFor()
    if(captures&&!i&&branch==='repair'){
      await act(i,p.locator('#deck-close'));await act(i,p.locator('#deck-minus'));await act(i,p.locator('#deck-minus'))
      await p.waitForTimeout(180);await p.screenshot({path:path.join(out,'three-parcel-bend.png')})
    }
  }
  const geometry=await pages[0].evaluate(async()=>{
    const {reedbank}=await import('/coast-mesh.js')
    const {hasTimberYard}=await import('/regional-catalog.js')
    const sample=(lots,ward,phase,use)=>{
      const mesh=reedbank(lots,phase,use,false,ward)
      const faces=mesh.userData.tiles.filter(id=>id===47).length
      mesh.geometry.dispose();mesh.material.dispose();return faces
    }
    return {single:hasTimberYard(1,1),idle:hasTimberYard(2,0),yard:hasTimberYard(2,1),
      road:sample(2,0,'broken',null),loaded:sample(2,2,'broken',null),empty:sample(2,2,'patched','repair')}
  })
  assert.equal(geometry.single,false);assert.equal(geometry.idle,false);assert.equal(geometry.yard,true)
  assert.ok(geometry.loaded>geometry.empty&&geometry.empty>geometry.road)
  console.log(JSON.stringify({branch,tide:helper.tide,opens:work.opens,lateCredit:helper.interregions.own.credit,carrier:carrier.interregions.own.receipt,geometry}))
}

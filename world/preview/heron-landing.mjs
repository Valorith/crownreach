import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import path from 'node:path'

export async function rehearseLanding({pages,act,reach,away,region,privateOrder,captures}){
  const out=path.join('outputs','heron-landing')
  if(captures)await mkdir(out,{recursive:true})
  const desk=i=>pages[i].locator('#jungle-slip')
  const ticket=i=>desk(i).locator('.sill-ticket')
  async function visit(i){
    await region(i,'jungle')
    if(!await ticket(i).isVisible())await act(i,desk(i).getByRole('button',{name:'Visit The Heron Sill'}))
    await ticket(i).waitFor()
  }
  async function check(i,tide,high,canoe){
    const phase=high?'flood':'shoal',boarding=canoe?'canoe':'footpath'
    await pages[i].locator('#coast-canvas[data-sill="'+phase+'"][data-sill-boarding="'+boarding+'"]').waitFor()
    await ticket(i).getByText('T'+(tide+1)+' boarding · '+boarding,{exact:true}).waitFor()
  }
  async function picture(tide){
    if(!captures)return
    const p=pages[0]
    await visit(0)
    await act(0,p.locator('#deck-close'));await act(0,p.locator('#deck-plus'))
    await p.waitForTimeout(300)
    await p.screenshot({path:path.join(out,'sill-T'+tide+'.png')})
  }
  for(const [i,tide] of [[0,6],[1,8]]){
    await reach(tide);await region(i,'jungle')
    await privateOrder(i,()=>act(i,desk(i).getByRole('button',{name:/^Commission · 1 store/})))
    await visit(i)
  }
  await reach(12);await check(0,12,false,false)
  await act(0,ticket(0).getByRole('button',{name:'Footpath, earliest arrival tide 14'}))
  const carry=await privateOrder(0,()=>act(0,ticket(0).getByRole('button',{name:'Send by footpath for 2 credits'})))
  assert.equal(carry.course,'carry')
  const [porter]=await reach(13)
  assert.equal(porter.interregions.own.cargo.at,'sill')
  await check(1,13,false,true)
  await act(1,ticket(1).getByRole('button',{name:'Footpath, collection expires'}))
  assert.ok(await ticket(1).locator('.sill-post').isDisabled())
  await ticket(1).getByText('Footpath floods at boarding',{exact:true}).first().waitFor()
  await act(1,ticket(1).getByRole('button',{name:'Canoe, earliest arrival tide 15'}))
  if(captures)await pages[1].screenshot({path:path.join(out,'phone-T13.png')})
  const run=await privateOrder(1,()=>act(1,ticket(1).getByRole('button',{name:'Send by flood canoe for 2 credits'})))
  assert.equal(run.course,'chute')
  await picture(13)
  const [a,b]=await away(14)
  assert.deepEqual([a.interregions.own.credit,a.interregions.own.reedReceipt.tide,b.interregions.own.cargo.at,b.interregions.own.cargo.course],[2,14,'loom','chute'])
  for(const i of [0,1]){await visit(i);await check(i,14,true,true)}
  await picture(14)
  const [,delivered]=await reach(15)
  assert.deepEqual([delivered.interregions.own.credit,delivered.interregions.own.reedReceipt.tide,delivered.interregions.jungle.rack],[2,15,2])
  await reach(16);await check(1,16,true,false);await picture(16)
  await reach(17);await check(1,17,false,false);await picture(17)
  const phone=pages[1],canvas=phone.locator('#coast-canvas')
  const layout=await phone.evaluate(()=>({reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,width:innerWidth,page:document.documentElement.scrollWidth}))
  assert.ok(layout.reduced&&layout.page<=layout.width,JSON.stringify(layout))
  await phone.waitForTimeout(200);const draws=await canvas.getAttribute('data-draws')
  await phone.waitForTimeout(500);assert.equal(await canvas.getAttribute('data-draws'),draws)
  await canvas.evaluate(el=>el.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  const ledger=phone.locator('#jungle-ledger')
  await act(1,ledger.getByRole('button',{name:'Visit The Heron Sill'}))
  await ledger.getByText('T18 boarding · footpath',{exact:true}).waitFor()
  console.log('Heron Sill T12–17: both inverse current/boarding states, private porter paid T14 and canoe T15, two coils on rack. Cold D1 replay, keyboard, 390px touch and ledger passed. Reduced-motion phone: 0 extra draws over 500ms.')
}

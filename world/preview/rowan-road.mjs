import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'

export async function observeRoad(page){
  await page.route('**/coast-camera.js',async route=>{
    const response=await route.fetch(),source=await response.text(),needle='  function local(x,y)'
    assert.ok(source.includes(needle))
    const hook=`  window.roadPins=()=>{
      const a=geography[reedbankWard.estate],b=geography[reedbankWard.weighhouse]
      const screen=(p,dx,dy,dz)=>{const v=new T.Vector3(p.x+dx,p.y+dy,p.z+dz).project(camera);return [(1+v.x)*w/2,(1-v.y)*h/2]}
      return {amber:screen(a,.035,.67,-.51),rowan:screen(b,-.36,.69,-.44),plan:Boolean(rowanPegs),built:Boolean(village?.userData.district),span}
    }
`
    await route.fulfill({response,body:source.replace(needle,hook+needle)})
  })
}
export async function roadRun({pages,act,read,reach,away,yard,salt,captures,roof}){
  const dir='outputs/rowan-cart-road',stage=roof?'roof':'floor'
  if(captures)await mkdir(dir,{recursive:true})
  const pack=v=>v.interregions.regions[0],pins=p=>p.evaluate(()=>window.roadPins())
  async function amber(i){
    const slip=await yard(i),p=pages[i]
    await act(i,slip.getByRole('button',{name:'Visit Amber Dye Gardens'}))
    return p.locator('#estate-rack')
  }
  async function survey(i){
    const p=pages[i],rack=await amber(i)
    await act(i,rack.getByRole('button',{name:/Survey Rowan Roads|Visit Rowan weighhouse/}))
    await p.locator('#deck-name').getByText(/Rowan Roads/).waitFor()
    await p.waitForTimeout(120)
    return pins(p)
  }
  const builder=pages[1],prior=await read(1),peer=await read(0)
  assert.equal(prior.tide,13);assert.equal(pack(prior).capacity,6)
  const planned=await survey(1)
  assert.ok(planned.plan&&!planned.built)
  assert.match(await builder.locator('#deck-detail').innerText(),/cart road to Amber/)
  assert.equal((await pins(pages[0])).plan,false)
  assert.deepEqual(await read(1),prior);assert.deepEqual(await read(0),peer)
  if(captures&&roof)await builder.screenshot({path:dir+'/private-survey.png'})
  await act(1,builder.locator('#rowan-scale'))
  const build=builder.locator('#estate-rack').getByRole('button',{name:/Roof the salt loft/})
  assert.match(await build.innerText(),/1 store.*2 credits/)
  if(roof){
    await act(1,build);await builder.getByRole('button',{name:'Withdraw construction'}).waitFor()
    assert.equal((await read(1)).me.order.level,2);assert.equal((await pins(builder)).built,false)
  }
  assert.deepEqual(await read(0),peer)
  const back=await away(14),m=pack(back[1])
  assert.equal(m.uplandRack,roof?2:1);assert.equal(m.capacity,roof?7:6)
  assert.equal(back[1].interregions.own.credit,prior.interregions.own.credit-(roof?2:0))
  for(const [i,p] of pages.entries()){
    const scene=await survey(i);assert.equal(scene.built,roof);assert.equal(scene.plan,!roof)
    await act(i,p.locator('#deck-close'));await p.waitForTimeout(140)
    if(captures)await p.screenshot({path:dir+'/'+stage+'-T14-'+(i?'phone':'desktop')+'.png'})
    if(!roof)continue
    for(const [key,name] of [['amber','Amber Dye Gardens'],['rowan','Rowan Roads']]){
      const q=(await pins(p))[key]
      if(i)await p.touchscreen.tap(...q);else await p.mouse.click(...q)
      await p.locator('#deck-name').getByText(name,{exact:true}).waitFor()
      await survey(i);await act(i,p.locator('#deck-close'))
    }
    const anchor=(await pins(p)).rowan
    await p.mouse.move(...anchor);await p.mouse.wheel(0,120);await p.waitForTimeout(180)
    const after=(await pins(p)).rowan,drift=Math.hypot(after[0]-anchor[0],after[1]-anchor[1])
    assert.ok(drift<3,'roof wheel drift '+drift)
    await p.mouse.down();await p.mouse.move(anchor[0]+31,anchor[1]+18,{steps:4});await p.mouse.up()
    assert.ok(await p.locator('#deck-context').isHidden());assert.deepEqual(await read(i),back[i])
    console.log('Road endpoints selected',i?'touch':'mouse','wheel drift px',drift.toFixed(2))
  }
  await salt('Rose Steps',/^Well & barge/,0)
  const delivery=await reach(18)
  assert.equal(delivery[0].interregions.own.receipt.result,'sold')
  assert.equal(delivery[0].interregions.own.receipt.amount,5)
  assert.deepEqual(pack(delivery[0]).stock,pack(delivery[1]).stock)
  if(roof){
    const p=pages[0];await p.reload();await p.locator('.bridge-ready').waitFor()
    await survey(0)
    assert.equal(await p.locator('#coast-canvas').getAttribute('data-rowan-salt'),'stored')
    assert.equal((await pins(p)).built,true)
  }
  console.log(stage,'T14 racks',m.capacity,'T18 sale',delivery[0].interregions.own.receipt.amount,'T18 stock',pack(delivery[1]).stock)
}

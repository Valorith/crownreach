import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import path from 'node:path'
import {mkdir} from 'node:fs/promises'

export async function regionalSightlines({open,view,reach}){
  const survey=process.argv.includes('--survey'),out=path.join('outputs','notch-crossing',survey?'before':'after')
  await mkdir(out,{recursive:true})
  const i=process.argv.includes('--phone')?0:1
  const size=i?'desktop':'phone'
  const p=await open(i,{beforeNavigation:async page=>{
    for(const file of ['coast-mesh.js','coast-camera.js']){
      if(!survey&&file==='coast-mesh.js')continue
      await page.route('**/'+file,async route=>{
        const res=await route.fetch()
        let src=survey?execFileSync('git',['show','917b1ea:world/'+file],{encoding:'utf8',maxBuffer:4*1024*1024}):await res.text()
        if(file==='coast-camera.js'){
          const needle='  function local(x,y)'
          assert.ok(src.includes(needle))
          src=src.replace(needle,'  window.sceneMeasure=()=>({span,drifted:'+(survey?'dustStream':'passDrifts')+'.visible,forecast:canvas.dataset.ridgeArm,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles});\n'+needle)
        }
        await route.fulfill({response:res,body:src})
      })
    }
  }})
  const act=b=>i?b.press('Enter'):b.tap()
  const wide=async()=>{await act(p.locator('#deck-wide'));await p.locator('#voyage[data-wide=true]').waitFor()}
  async function region(name){
    await wide();const atlas=p.locator('#strategic-atlas'),pin=atlas.getByRole('button',{name,exact:true})
    if(!await pin.isVisible()&&await atlas.getByRole('button',{name:'Show regions'}).isVisible())await act(atlas.getByRole('button',{name:'Show regions'}))
    await act(pin);await p.locator('#voyage[data-wide=false]').waitFor()
  }
  async function picture(label){
    await act(p.locator('#deck-close'));await p.waitForTimeout(110)
    const [w,h]=await p.evaluate(()=>[innerWidth,innerHeight]);await p.mouse.move(w/2,h/2)
    let sample=await p.evaluate(()=>window.sceneMeasure())
    for(let j=0;j<5&&Math.abs(sample.span-5)>.012;j++){
      await p.mouse.wheel(0,Math.round(Math.log(5/sample.span)/.0028))
      await p.waitForTimeout(140);sample=await p.evaluate(()=>window.sceneMeasure())
    }
    assert.ok(Math.abs(sample.span-5)<.02,JSON.stringify(sample))
    await p.screenshot({path:path.join(out,size+'-'+label+'.png')})
    console.log(size,label,sample)
    return sample
  }
  await act(p.locator('#deck-found'));await p.locator('#deck-charter-name').fill('Trail survey '+i)
  await p.locator('#deck-merchant').check();await act(p.locator('#deck-founder button[type=submit]'))
  await p.locator('#footing-choices button').first().waitFor()
  if(i&&survey){
    for(const [name,id] of [['Pearl Narrows','coast'],['White Reach','ice'],['Rainward Weald','rainward'],['Ochre March','ochre']]){
      await region(name);await picture(id)
    }
  }
  for(const tide of (i?[4,6,9]:[6,9])){
    const before=await reach(i,tide)
    await region('Ochre March')
    await act(p.locator('#march-slip').getByRole('button',{name:/Ridge road/}));await wide()
    const pin=p.locator('#strategic-atlas').getByRole('button',{name:/Inspect Red Notch/})
    if(!await pin.isVisible())await act(p.getByRole('button',{name:'Compare crossings'}))
    await act(pin);await p.locator('#deck-name').getByText('Red Notch',{exact:true}).waitFor()
    const sample=await picture('T'+tide)
    const quote=before.interregions.regions[0].courses.ridge
    assert.equal(sample.drifted,tide===6)
    assert.equal(sample.forecast,quote.held?'held':'clear')
    assert.deepEqual([quote.tide,quote.held],({4:[10,3],6:[10,1],9:[12,0]})[tide])
    assert.equal((await view(i)).me.order,null)
    console.log('quote',before.interregions.regions[0].courses.ridge)
  }
  if(!survey){
    await region('Ochre March')
    const stall=p.locator('#march-slip'),course=i?'ridge':'barge'
    const quote=(await view(i)).interregions.regions[0].courses[course]
    await act(stall.getByRole('button',{name:i?/Ridge road/:/Well & barge/}))
    await act(stall.getByRole('button',{name:/^Confirm .*if loaded/}))
    await stall.getByRole('button',{name:'Withdraw order'}).waitFor()
    const loaded=await reach(i,10)
    assert.equal(loaded.interregions.own.cargo.course,course)
    const {receipt}=(await reach(i,quote.tide)).interregions.own
    assert.equal(receipt.course,course)
    assert.equal(receipt.result,'sold')
    assert.equal(receipt.tide,quote.tide)
    assert.ok(receipt.amount>0)
    console.log(size,'arrival',receipt)
  }
}

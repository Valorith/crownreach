import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import path from 'node:path'
import {recordViewport} from './viewport-recording.mjs'

export async function amberStrand({open,reach,view}){
  const before=process.argv.includes('--before'),film=process.argv.includes('--film')
  const out=path.join('outputs','amber-strand',before?'before':'after')
  await mkdir(out,{recursive:true})
  async function captain(i){
    const page=await open(i,{reducedMotion:i?'no-preference':'reduce',beforeNavigation:async p=>{
      for(const file of ['coast-camera.js','winter-mesh.js','deck.css']){
        if(!before&&file!=='coast-camera.js')continue
        await p.route('**/'+file,async route=>{
          const response=await route.fetch()
          let body=before?execFileSync('git',['show','3148867:world/'+file],{encoding:'utf8'}):await response.text()
          if(file==='coast-camera.js'){
            const draw='renderer.render(scene,camera)'
            assert.ok(body.includes(draw))
            body=body.replace(draw,draw+';window.amberScene=[renderer.info.render.calls,renderer.info.render.triangles];if(raftKey==="loading"){window.amberLoads=(window.amberLoads??0)+1;window.amberTransient=window.amberScene}')
          }
          await route.fulfill({response,body})
        })
      }
    }})
    const use=async b=>i?b.press('Enter'):b.tap()
    await use(page.locator('#deck-found'));await page.locator('#deck-charter-name').fill(i?'Amber Rigger':'Grey Gull')
    await page.locator('#deck-merchant').check();await use(page.locator('#deck-founder button[type=submit]'))
    await page.locator('#footing-choices button').first().waitFor()
    await use(page.locator('#region-index'));await use(page.locator('#deck-winter'))
    const yard=page.locator('#winter-slip')
    await use(yard.getByRole('button',{name:'Visit Amber Strand'}));await use(yard.getByRole('button',{name:/^Lee cutter/}))
    return {page,yard,use}
  }
  async function capture(page,name){
    await page.waitForTimeout(900)
    const [calls,triangles]=await page.evaluate(()=>window.amberScene)
    const budget={'phone-quote':[9,37938],strand:[17,56323],'on-runners':[19,56478],chart:[53,126225]}[name]
    if(budget){assert.ok(calls<=budget[0],name+' draw calls '+calls);assert.ok(triangles<=budget[1]*1.025,name+' triangles '+triangles)}
    console.log(name,[calls,triangles])
    await page.screenshot({path:path.join(out,name+'.png')})
  }
  const {page,yard,use}=await captain(1),phone=await captain(0)
  await phone.use(phone.yard.locator('.winter-file'));await phone.yard.locator('.booking-confirm').waitFor()
  assert.equal((await view(0)).me.order,null)
  await capture(phone.page,'phone-quote')
  const confirm=phone.yard.locator('.booking-confirm')
  await confirm.hover()
  const fill=await confirm.evaluate(b=>getComputedStyle(b).backgroundColor)
  console.log('Hovered confirmation background',fill)
  if(before)assert.match(fill,/^rgba\(/);else assert.equal(fill,'rgb(64, 107, 91)')
  await phone.use(phone.yard.locator('.booking-back'))
  await use(yard.locator('.winter-file'));await use(yard.locator('.booking-confirm'))
  await yard.getByRole('button',{name:'Withdraw pitch run'}).waitFor()
  await use(page.locator('#deck-close'));await capture(page,'strand')
  const stop=film?await recordViewport(page.context(),page,path.join(out,'strand-departure.webm'),{everyNthFrame:1,frameLimit:150}):null
  try{
    const loaded=await reach(1,5)
    assert.equal(loaded.interregions.own.cargo.source,'drift')
    assert.equal(loaded.interregions.own.cargo.good,'pitch')
    await capture(page,'on-runners')
    assert.equal(await page.evaluate(()=>Boolean(window.amberLoads)),!before)
    const loading=await page.evaluate(()=>window.amberTransient)
    if(!before){assert.ok(loading[0]<=20);console.log('Handoff',loading)}
    if(stop)await reach(1,6)
  }finally{if(stop){await page.waitForTimeout(1450);await stop()}}
  const transfer=await reach(0,6)
  assert.equal(transfer.tide,6)
  assert.equal((await view(0)).interregions.own.cargo,null)
  const canvas=phone.page.locator('#coast-canvas'),draws=await canvas.getAttribute('data-draws')
  await phone.page.waitForTimeout(550)
  assert.equal(await canvas.getAttribute('data-draws'),draws)
  assert.ok(await phone.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  assert.equal((await reach(1,6)).interregions.own.cargo.at,'steps');await use(page.locator('#deck-wide'))
  await page.locator('#strategic-atlas[data-tracking=true]').waitFor();await capture(page,'chart')
  const paid=await reach(1,8)
  assert.equal(paid.interregions.own.winterReceipt.result,'delivered');assert.equal(paid.interregions.own.credit,1)
  console.log('T4 public quote, T5 Amber keg aboard, T6 Warden Steps, paid once at Marsh T8.',await page.evaluate(()=>window.amberLoads??0),'witnessed loading frames.')
}

import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {openCaptainMap} from './fixtures/captain-map.mjs'
import {openPackagedGame} from './fixtures/playtest-worker.mjs'
import {PERIOD} from '../world/engine.mjs'

const baseline=process.argv.includes('--baseline')
const output=path.resolve('outputs/rose-route-choice',baseline?'before':'after')
const chrome=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium'].find(p=>p&&existsSync(p))
const game=await openPackagedGame(),pages=[],errors=[],writes=[[],[]]
const state=p=>p.evaluate(async()=>await (await fetch('/state')).json())
const use=(i,target)=>i?target.tap():target.press('Enter')
let browser
async function rose(i) {
  const p=pages[i]
  await p.bringToFront()
  if(!await p.locator('#deck-march').isVisible())await use(i,p.locator('#region-index'))
  await use(i,p.locator('#deck-march'))
  return p.locator('#march-slip')
}
async function tide(t){
  const old=(await state(pages[0])).tide
  await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-(t-old-1)*PERIOD-200).run()
  for(const p of pages){await p.bringToFront();await p.locator('#deck-refresh').press('Enter');await p.locator('#deck-age').getByText('Tide '+t,{exact:true}).waitFor()}
}
async function compare(i,t,choice){
  const previews=writes[i].length
  const p=pages[i],other=pages[1-i],before=await state(other),desk=await rose(i)
  const ridge=desk.getByRole('button',{name:/^Ridge road/}),barge=desk.getByRole('button',{name:/^Well & barge/})
  const v=await state(p),lanes=v.interregions.regions[0].courses
  assert.equal(v.tide,t)
  assert.equal(lanes.ridge.held,t===4?3:0)
  for(const [btn,key] of [[ridge,'ridge'],[barge,'barge']]){
    await use(i,btn)
    assert.equal(await btn.getAttribute('aria-pressed'),'true')
    assert.ok((await btn.innerText()).includes('T'+lanes[key].tide))
    if(!baseline){
      const label=await btn.getAttribute('aria-label')
      assert.ok(label.includes(key==='ridge'?'Red Notch':'Sirocco Slip'))
      if(key==='ridge')assert.ok(label.includes(lanes.ridge.held?'Dust delays this crossing':'No dust delay at crossing'))
      const fits=await btn.evaluate(el=>el.scrollWidth<=el.clientWidth&&el.scrollHeight<=el.clientHeight&&el.offsetHeight>=44)
      assert.ok(fits,'Route text fits the touch target')
    }
    assert.equal((await state(p)).me.order,null)
  }
  await use(i,choice==='ridge'?ridge:barge)
  // Allow the normal-motion regional camera to finish travelling for the still.
  if(!i)await p.waitForTimeout(1600)
  await p.screenshot({path:path.join(output,(i?'phone':'desktop')+'-T'+t+'.png')})
  console.log('T'+t,i?'phone':'desktop',await ridge.innerText(),'/',await barge.innerText())
  assert.deepEqual(await state(other),before)
  assert.equal(writes[i].length,previews)
  const commit=desk.locator('.march-file')
  assert.match(await commit.getAttribute('aria-label'),/^Confirm/)
  await use(i,commit)
  await p.waitForFunction(async c=>(await (await fetch('/state')).json()).me.order?.course===c,choice)
  assert.deepEqual(writes[i].slice(previews),['/orders'])
  assert.deepEqual(await state(other),before)
}
try{
  await mkdir(output,{recursive:true});browser=await chromium.launch({executablePath:chrome,headless:true})
  for(const i of [0,1]){
    const p=await openCaptainMap(browser,()=>game,await game.captain('Rose'+i),Boolean(i),errors);pages.push(p)
    if(!i)await p.emulateMedia({reducedMotion:'no-preference'})
    p.on('request',req=>{if(!['GET','HEAD'].includes(req.method()))writes[i].push(new URL(req.url()).pathname)})
    await use(i,p.locator('#deck-found'));await p.locator('#deck-charter-name').fill(i?'Slip Carriers':'Notch Outfit')
    await p.locator('#deck-merchant').check();await use(i,p.locator('#deck-founder button[type=submit]'))
    await p.locator('#footing-choices button').first().waitFor()
  }
  await compare(1,4,'barge');await tide(8)
  assert.equal((await state(pages[1])).interregions.own.receipt?.result,'sold')
  await compare(0,8,'ridge');await tide(11)
  assert.equal((await state(pages[0])).interregions.own.receipt?.result,'sold')
  assert.deepEqual(errors,[]);console.log('Two private bookings and two settled sales.')
}finally{try{await browser?.close()}finally{await game.close()}}

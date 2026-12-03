import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'
import {openCaptainMap} from './fixtures/captain-map.mjs'

const baseline=process.argv.includes('--baseline'),capture=process.argv.includes('--capture')
const out='outputs/reedbank-inspection/'+(baseline?'before':'after')
if(capture)await mkdir(out,{recursive:true})
const chrome=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium'].find(f=>f&&existsSync(f))
const game=await openPackagedGame(),cookies=[],errors=[]
let browser
async function api(i,path,body){
  const r=await game.dispatch(path,{method:body?'POST':'GET',headers:{cookie:cookies[i],origin:playOrigin,'content-type':'application/json'},body:body&&JSON.stringify(body)})
  assert.ok(r.ok,path+' '+r.status);return r.json()
}
async function reach(t){
  let s=await api(0,'/state')
  while(s.tide<t){
    await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-100).run()
    s=await api(0,'/state')
  }
  return s
}
const order=(i,tide,cmd)=>api(i,'/orders',{tide,policy:'harvest',order:cmd})
const barge=source=>({type:'regional-load',region:'ochre',source,course:'barge'})
try{
  for(const [i,name] of ['Joiner','Carrier'].entries()){
    cookies.push(await game.captain(name));await api(i,'/found',{name,path:'merchant',mooring:i?4:0})
    await order(i,4,barge(i?'rose':'fennec'))
  }
  await reach(9)
  for(const level of [1,2]){
    await order(0,8+level,{type:'ward-build',region:'ochre',tile:48,level});await reach(9+level)
  }
  await order(1,11,barge('rose'));const world=await reach(14)
  assert.equal(world.interregions.regions[0].uplandRack,2)
  assert.equal((await api(1,'/state')).interregions.own.cargo.at,'slip')
  browser=await chromium.launch({executablePath:chrome})
  const inspections=[]
  for(const [i,cookie] of cookies.entries()){
    const p=await openCaptainMap(browser,()=>game,cookie,Boolean(i),errors)
    const writes=[];p.on('request',r=>{if(!['GET','HEAD'].includes(r.method()))writes.push(new URL(r.url()).pathname)})
    const use=button=>i?button.tap():button.press('Enter')
    // A full browser reload must recover the public loft and this captain's cargo independently.
    await p.reload();await p.locator('.bridge-ready').waitFor()
    const locator=p.locator('#deck-filed')
    if(i){
      assert.match(await locator.getAttribute('aria-label'),/Rose Steps.*Galehaven Smokehouse.*Sirocco Slip/)
      const slip=p.locator('#deck-name').getByText('Sirocco Slip',{exact:true})
      await slip.waitFor()
      await use(p.locator('#deck-close'))
      await use(locator)
      await slip.waitFor()
    }else{
      assert.equal(await p.getByRole('button',{name:/Locate your.*cargo/}).count(),0)
    }
    const view=p.locator('#deck-view'),index=p.locator('#paper-chart select')
    await use(view);await index.selectOption('tile-48');await use(view)
    await use(p.getByRole('button',{name:'Visit Rowan weighhouse'}))
    await use(view)
    const selected=index.locator('option:checked')
    if(capture)await p.screenshot({path:out+'/'+(i?'phone':'desktop')+'.png'})
    console.log(i?'carrier, touch':'builder, keys','3D road → chart:',await selected.innerText())
    if(baseline){
      assert.equal(await index.inputValue(),'tile-56')
      assert.equal(await index.locator('option').filter({hasText:'Reedbank salt loft'}).count(),0)
    }else{
      assert.equal(await selected.innerText(),'Rowan weighhouse')
      await index.focus()
      await Promise.all([p.waitForResponse(r=>new URL(r.url()).pathname==='/state'),p.locator('#deck-refresh').evaluate(b=>b.click())])
      assert.equal(await selected.innerText(),'Rowan weighhouse')
      assert.equal(await index.evaluate(b=>b===document.activeElement),true)
      if(i){
        const loft=p.locator('#paper-chart [data-place="Reedbank works"]')
        await loft.tap()
      }else await index.press('ArrowUp')
      assert.equal(await selected.innerText(),'Reedbank salt loft')
      await use(view)
      await p.locator('#deck-name').getByText('Reedbank salt loft',{exact:true}).waitFor()
      await use(view)
      assert.equal(await selected.innerText(),'Reedbank salt loft')
      await index.selectOption('tile-48')
      assert.notEqual(await p.locator('#deck-name').innerText(),'Reedbank salt loft')
    }
    inspections.push({p,index,writes})
    if(!baseline){await index.selectOption('Cart road');await index.focus()}
  }
  if(!baseline){
    await reach(15)
    for(const {p,index} of inspections){
      await p.locator('#deck-refresh').evaluate(b=>b.click())
      await p.locator('#deck-age').getByText('Tide 15',{exact:true}).waitFor()
      assert.equal(await index.inputValue(),'Cart road')
      assert.equal(await index.evaluate(b=>b===document.activeElement),true)
    }
  }
  for(const {p,writes} of inspections){assert.deepEqual(writes,[]);await p.context().close()}
  assert.deepEqual(errors,[])
}finally{await browser?.close();await game.close()}

import assert from 'node:assert/strict'
import {mkdtemp} from 'node:fs/promises'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'
import {openCaptainMap} from './fixtures/captain-map.mjs'

const out=await mkdtemp(path.resolve('outputs','fennec-harvest-'))
const game=await openPackagedGame()
const pages=[],cookies=[],writes=[[],[]],errors=[]
let browser
const use=(i,el)=>i?el.tap():el.press('Enter')
async function api(i,route,body){
  const res=await game.dispatch(route,{method:body?'POST':'GET',headers:{cookie:cookies[i],origin:playOrigin,'content-type':'application/json'},body:body&&JSON.stringify(body)})
  assert.ok(res.ok,await res.clone().text());return res.json()
}
async function tide(n){
  await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-100).run()
  for(const [i,p] of pages.entries()){
    await p.bringToFront();await use(i,p.locator('#deck-refresh'))
    await p.locator('#deck-age').getByText('Tide '+n,{exact:true}).waitFor()
  }
}
async function inspect(i){
  const p=pages[i],chart=p.locator('#paper-chart')
  await p.bringToFront()
  if(await chart.isHidden())await use(i,p.locator('#deck-view'))
  await chart.locator('select').selectOption('fennec')
  const label=await chart.locator('select option:checked').innerText()
  const mark=chart.locator('[data-place=fennec]')
  assert.equal(await mark.locator('title').textContent(),label)
  const bales=await mark.locator('path').last().getAttribute('d')
  if(i&&label.includes('Rack empty'))await p.screenshot({path:path.join(out,'empty-chart.png')})
  await use(i,p.locator('#deck-view'))
  await p.locator('#deck-name').getByText('Fennec Pans',{exact:true}).waitFor()
  return {desk:p.locator('#march-slip'),label,bales}
}
try{
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe'})
  for(const [i,name] of ['Salt Carrier','Pan Scout'].entries()){
    cookies.push(await game.captain(name));await api(i,'/found',{name,mooring:i?4:0,path:'merchant'})
    const p=await openCaptainMap(browser,()=>game,cookies[i],Boolean(i),errors);pages.push(p)
    p.on('request',r=>{if(!['GET','HEAD'].includes(r.method()))writes[i].push(new URL(r.url()).pathname)})
  }
  const reader=await api(1,'/state'),start=await api(0,'/state')
  assert.equal(start.interregions.regions[0].supply.fennec,1)
  const {desk}=await inspect(0)
  await use(0,desk.getByRole('button',{name:/^Well & barge/}))
  const seal=desk.locator('.march-file')
  if(!(await seal.getAttribute('aria-label')).startsWith('Confirm'))await use(0,seal)
  assert.deepEqual(writes,[[],[]]);await use(0,seal)
  await pages[0].waitForFunction(async()=>(await (await fetch('/state')).json()).me.order?.source==='fennec')
  assert.deepEqual(await api(1,'/state'),reader)
  const eta=start.interregions.regions[0].courses.barge.tide
  for(let n=start.tide+1;n<=eta;n++){
    await tide(n)
    if(n===5||n===7){
      const carrier=await api(0,'/state'),scout=await api(1,'/state')
      assert.equal(scout.interregions.regions[0].supply.fennec,n===5?0:1)
      assert.equal(carrier.interregions.own.cargo.source,'fennec');assert.equal(scout.interregions.own.cargo,null)
      const {desk:yard,label,bales}=await inspect(1)
      const stock=yard.locator('.salt-docket > span').first()
      assert.equal(label,'Fennec Pans · '+(n===5?'Rack empty · Pan harvest T7':'1 lot ready'))
      assert.equal(Boolean(bales),n===7)
      assert.match(await stock.innerText(),n===5?/Rack empty · Pan harvest T7/:/1 load/)
      assert.ok(await stock.evaluate(s=>s.scrollWidth<=s.clientWidth+1))
      const canvas=pages[1].locator('#coast-canvas')
      await pages[1].waitForTimeout(200)
      const frame=await canvas.getAttribute('data-draws')
      await pages[1].waitForTimeout(300)
      assert.equal(await canvas.getAttribute('data-draws'),frame)
      console.log('T'+n,label)
      assert.equal(await yard.locator('.march-file').isDisabled(),n===5)
      await pages[1].screenshot({path:path.join(out,'pan-T'+n+'.png')})
      if(n===5){
        const p=pages[1],wide=p.locator('#strategic-atlas')
        await use(1,p.locator('#deck-wide'));await wide.waitFor()
        const regions=wide.getByRole('button',{name:'Show regions',exact:true})
        if(await regions.isVisible())await use(1,regions)
        const mark=wide.locator('.atlas-region').filter({hasText:'Ochre March'})
        await use(1,mark);await wide.waitFor({state:'hidden'})
        await p.locator('#deck-name').getByText('Fennec Pans',{exact:true}).waitFor()
        assert.match(await stock.innerText(),/Pan harvest T7/)
      }
      assert.deepEqual(await api(1,'/state'),scout)
    }
  }
  const sale=(await api(0,'/state')).interregions.own
  assert.equal(sale.receipt.result,'sold');assert.ok(sale.receipt.amount>0)
  assert.deepEqual(writes,[['/orders'],[]]);assert.deepEqual(errors,[])
  console.log('Paid',sale.receipt.amount,'credits at T'+eta,out)
}finally{try{await browser?.close()}finally{await game.close()}}

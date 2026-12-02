import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {mkdir,mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {greatSites} from '../public/great-chart.js'
import {serve} from './server.mjs'
import {ternAtEighteen,ternBooking} from './league-estate-trial.mjs'

const initial=ternAtEighteen(),tmp=await mkdtemp(path.join(tmpdir(),'crownreach-league-estate-'))
const file=path.join(tmp,'coast.sqlite'),out=path.join('outputs','league-estate')
let time=initial.due-1000,host,browser
const start=(port=0)=>serve({file,port,regions:'play',now:()=>time,initial:()=>structuredClone(initial)})
try{
  host=await start()
  const executablePath=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(s=>s&&existsSync(s))
  browser=await chromium.launch({executablePath,headless:true})
  const p=await browser.newPage({viewport:{width:1120,height:760},reducedMotion:'reduce',hasTouch:true})
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(8000)
  await p.route('**/coast-camera.js',async r=>{
    const res=await r.fetch(),s=await res.text(),mark='scene.add(built.ground,built.shallows)'
    assert.ok(s.includes(mark))
    await r.fulfill({response:res,body:s.replace(mark,mark+';window.estateLens={frame:id=>{go(id);zoom(.74);wake()},point:id=>project(id,.06)}')})
  })
  const read=async()=>await (await p.request.get(host.url+'/state')).json()
  async function aim(id){
    if(await p.locator('#deck-close').isVisible())await p.locator('#deck-close').click()
    await p.waitForFunction(()=>window.estateLens)
    await p.evaluate(id=>window.estateLens.frame(id),id)
    await p.waitForTimeout(350)
    const pos=await p.evaluate(id=>window.estateLens.point(id),id)
    await p.locator('#coast-canvas').tap({position:pos})
    await p.locator('#deck-name').getByText(greatSites[id].name.split(' · ')[0],{exact:true}).waitFor()
  }
  async function next(){
    const v=await read();time=v.due
    const reply=p.waitForResponse(r=>r.url().startsWith(host.url+'/state'))
    await p.locator('#deck-refresh').click();await reply
    assert.equal((await read()).tide,v.tide+1)
  }
  await p.goto(host.url);await p.locator('#deck-found').click()
  await p.locator('#deck-charter-name').fill('Rook Wharf');await p.locator('#deck-merchant').check()
  await p.locator('#moor-found-open').click()
  const home=greatSites[0].name.split(' · ')[0]
  for(let i=0;i<6 && await p.locator('#deck-name').innerText()!==home;i++)await p.locator('#moor-next').click()
  assert.equal(await p.locator('#deck-name').innerText(),home)
  await p.locator('#moor-use').click()
  await p.locator('#deck-founder button[type=submit]').click();await p.locator('#deck-nav').waitFor()
  await aim(35)
  await p.getByRole('button',{name:'Commit one crew'}).click()
  await p.locator('#deck-action').click();await p.getByRole('button',{name:'Withdraw order'}).waitFor()
  await next();await next()
  const v=await read(),order=ternBooking(v)
  const receipt=await p.request.post(host.url+'/orders',{headers:{Origin:host.url},data:{tide:v.tide,policy:'harvest',order}})
  assert.ok(receipt.ok(),await receipt.text())
  await next();await aim(35)
  await p.getByRole('button',{name:'Post watch here'}).click()
  await p.getByRole('button',{name:'Switch to harvest'}).waitFor()
  const before=await read()
  assert.equal(before.tide,21);assert.equal(before.relief.stock[36],1)
  assert.equal(before.houses.sites.length,0);assert.equal(before.watchPost,35)
  const port=Number(new URL(host.url).port)
  await p.goto('about:blank');await host.close();host=null
  time=before.due;host=await start(port)
  await p.goto(host.url);await p.locator('#deck-nav').waitFor();await aim(36)
  const desk=p.locator('#estate-granary')
  if(!(await desk.evaluate(el=>el.open)))await desk.locator('summary').press('Enter')
  assert.match(await desk.innerText(),/Kept by Heather League\. Opened T22\. Public export rack holds 2 lots\./)
  const after=await read()
  assert.equal(after.owners[35],after.me.seat)
  assert.equal(after.houses.sites[0].stock,undefined)
  assert.ok(!after.journal.at(-1).events.some(e=>e.kind==='grain-issued'))
  await mkdir(out,{recursive:true})
  await p.screenshot({path:path.join(out,'heather-tern-t22.png')})
  await next();await next();assert.equal((await read()).me.reliefStanding,2)
  assert.deepEqual(errors,[])
  console.log('T18 charter, T19 landing, T21 shipping and watch, cold T22 public granary with two lots, T24 paid delivery verified.')
}finally{try{await browser?.close();await host?.close()}finally{await rm(tmp,{recursive:true,force:true})}}

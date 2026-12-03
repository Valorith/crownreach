import assert from 'node:assert/strict'
import {copyFile,mkdtemp,mkdir,rm} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {serve} from './server.mjs'
import {playReedbank} from './reedbank-browser.mjs'

const dir=await mkdtemp(path.join(os.tmpdir(),'lost-harbour-')),output=path.resolve('outputs','lost-harbour')
const chrome=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium'].find(s=>s&&existsSync(s))
const oneTide=process.argv.includes('--one-tide')
let browser,host,time=Date.now()
const contexts=[],pages=[],profiles=[],errors=[]
async function start(port=0){
  host=await serve({regions:'play',port,file:path.join(dir,'sea.sqlite'),now:()=>time})
  browser=await chromium.launch({executablePath:chrome,headless:true})
}
async function open(i,{reducedMotion='reduce',beforeNavigation}={}){
  contexts[i]=await browser.newContext({storageState:profiles[i],viewport:i?{width:1100,height:740}:{width:390,height:844},hasTouch:!i,reducedMotion})
  if(process.argv.includes('--moorings')&&!profiles[i])assert.deepEqual(await contexts[i].storageState(),{cookies:[],origins:[]})
  const page=pages[i]=await contexts[i].newPage();page.setDefaultTimeout(8000)
  page.on('pageerror',e=>errors.push(e.message))
  if(beforeNavigation)await beforeNavigation(page)
  await page.goto(host.url);await page.locator('.bridge-ready').waitFor()
  return page
}
async function close(i){profiles[i]=await contexts[i].storageState();await contexts[i].close();contexts[i]=null}
const view=async i=>(await contexts[i].request.get(host.url+'/state')).json()
async function reach(i,tide){
  const v=await view(i)
  if(v.tide<tide)time=v.due+(tide-v.tide-1)*(6*3600_000)
  await pages[i].locator('#deck-refresh').press('Enter')
  await pages[i].locator('#deck-age').getByText('Tide '+tide,{exact:true}).waitFor()
  return view(i)
}
const click=async(i,l)=>i?l.press('Enter'):l.tap()
async function salt(i,opening=false){
  const p=pages[i]
  await p.locator('#deck-nav').click()
  await click(i,p.getByRole('button',{name:/Carry rose salt/}))
  if(i&&opening){
    await p.getByRole('button',{name:/^Explore .* yard$/}).click()
    await p.getByRole('button',{name:'Visit Fennec Pans'}).click()
  }
  await p.getByRole('button',{name:/Well & barge/}).click()
  await p.locator('#march-slip .march-file').click()
  await p.locator('#march-slip .march-file').getByText('Withdraw order').waitFor()
}
async function berth(i,landing=false){
  const p=pages[i];await p.locator('#deck-nav').click()
  await p.locator('#footing-choices').getByRole('button',{name:/working berth/}).click()
  if(!landing){
    await click(i,p.locator('#berth-slip .berth-order'))
    await p.getByRole('button',{name:'Withdraw application'}).waitFor()
  }else{
    await p.getByRole('button',{name:'Plot Marsh Fell'}).click()
    await p.locator('#deck-effort button[value="'+(i?3:1)+'"]').click();await p.locator('#deck-action').click()
    await p.locator('#deck-action').getByText('Withdraw order').waitFor()
  }
}
async function playLostHarbour(){
  for(const [i,name] of ['Glasswake','Willow Hands'].entries()){
    const p=await open(i);await p.locator('#deck-found').click();await p.locator('#deck-charter-name').fill(name)
    await p.locator('#deck-merchant').check();await p.locator('#deck-founder button[type=submit]').click()
    await p.locator('#deck-name').getByText('Harbour bearings').waitFor();await salt(i,true)
  }
  await reach(0,9);await berth(0);await reach(0,10);await berth(0,true)
  const a=await reach(0,11);assert.equal(a.owners[3],a.me.seat)
  await salt(0);await pages[0].locator('#march-slip .march-file').click()
  await pages[0].locator('#march-slip .march-file').getByText('Review load',{exact:true}).waitFor()
  assert.equal((await view(0)).me.order,null)
  await close(0)
  await reach(1,13);await berth(1);await reach(1,14);await berth(1,true)
  if(oneTide){
    const p=await open(0),mark=p.locator('#return-standard')
    await mark.getByText('Marsh Fell cut off',{exact:true}).waitFor()
    await mark.getByRole('button',{name:'Mark return report read'}).press('Enter')
    await mark.waitFor({state:'hidden'})
    assert.equal((await view(0)).homecoming,null)
    await close(0)
  }
  const rival=await view(1),port=Number(new URL(host.url).port)
  await close(1);await browser.close();browser=null;await host.close();host=null
  await start(port);await open(1)
  assert.deepEqual((await view(1)).me.order,rival.me.order)
  const b=await reach(1,15);assert.equal(b.owners[3],b.me.seat)
  const p=await open(0),back=await view(0)
  assert.deepEqual(back.homecoming.lost,[3]);assert.equal(back.me.seat,a.me.seat)
  assert.equal(back.homecoming.since,oneTide?14:11)
  await p.waitForTimeout(450)
  await mkdir(output,{recursive:true})
  if(process.argv.includes('--before')){
    assert.equal(await p.locator('#return-standard').count(),0,'Preserve the capture taken on the unmodified chart')
    await p.screenshot({path:path.join(output,'before.png')});console.log('Cold return',JSON.stringify({lost:back.homecoming.lost,visibleNotice:await p.locator('#deck-notice').textContent(),panel:await p.locator('#deck-context').isVisible()}))
  }else{
    const mark=p.locator('#return-standard')
    await mark.getByText('Marsh Fell lost',{exact:true}).waitFor()
    assert.equal(await pages[1].locator('#return-standard').isVisible(),false)
    const move=mark.getByRole('button',{name:/Carry rose salt/}),box=await move.boundingBox()
    assert.ok(box&&box.height>=44&&box.x>=0&&box.x+box.width<=390)
    assert.equal(await p.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),true)
    if(oneTide){
      const ledger=await contexts[0].newPage()
      ledger.on('pageerror',e=>errors.push(e.message))
      await ledger.addInitScript(()=>{
        const get=HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext=function(kind,...args){
          return kind.includes('webgl')?null:get.call(this,kind,...args)
        }
      })
      await ledger.goto(host.url)
      await ledger.locator('#return-summary').getByText(/Lost Marsh Fell/).waitFor()
      await ledger.locator('#voyage').waitFor({state:'hidden'})
      assert.match(await ledger.locator('#return-title').textContent(),/1 tide$/)
      await ledger.close()
    }
    const rivalBefore=await view(1)
    if(!oneTide)await p.screenshot({path:path.join(output,'after.png')})
    if(oneTide)await move.press('Enter');else await click(0,move)
    await p.locator('#march-slip').waitFor()
    await p.waitForFunction(()=>document.activeElement.id==='deck-name',null,{timeout:3000})
    await p.getByRole('button',{name:/Well & barge/}).press('Enter')
    const book=p.locator('#march-slip .march-file');await book.press('Enter');await book.getByText('Withdraw order').waitFor()
    const filed=await view(0);assert.equal(filed.me.order.type,'regional-load')
    assert.deepEqual(await view(1),rivalBefore,'A private freight order must not change the rival view')
    const next=await reach(0,16);assert.equal(next.interregions.own.cargo.course,'barge')
    const paid=await reach(0,19);assert.equal(paid.interregions.own.receipt.result,'sold')
    assert.equal(paid.interregions.own.receipt.amount,5)
    console.log('T'+back.homecoming.since+' departure, T15 cold return and lost Marsh Fell; barge sold',paid.interregions.own.receipt.amount,'credits at T'+paid.interregions.own.receipt.tide)
  }
}
try{
  await start()
  const restart=async()=>{
    const port=Number(new URL(host.url).port)
    await browser.close();browser=null;await host.close();host=null;await start(port)
  }
  if(process.argv.includes('--downs')){
    const {downsTrial}=await import('./downs-browser.mjs')
    await downsTrial({open,close,view,reach,restart,salt})
  }else if(process.argv.includes('--regional-openings')){
    const {regionalStarts}=await import('./regional-openings-browser.mjs')
    await regionalStarts({open,close,view,reach,restart})
  }else if(process.argv.includes('--seine')){
    const {netBoat}=await import('./net-boat-browser.mjs')
    await netBoat({open,close,view,reach,restart})
  }else if(process.argv.includes('--moorings')){
    const {firstMooring}=await import('./first-mooring-browser.mjs')
    await firstMooring({open,close,reach,view,restart})
  }else if(process.argv.includes('--watch')){
    const {borderWatch}=await import('./border-watch-browser.mjs')
    await borderWatch({open,close,reach,view,restart})
  }else if(process.argv.includes('--league')){
    const {leaguePassage}=await import('./league-browser.mjs')
    await leaguePassage({open,close,reach,view,restart})
  }else if(process.argv.includes('--tamarisk')){
    const {tamarisk}=await import('./tamarisk-browser.mjs')
    await tamarisk({open,close,reach,view,restart})
  }else if(process.argv.includes('--loom-freight')){
    const {loomFreight}=await import('./loom-freight-browser.mjs')
    await loomFreight({open,close,reach,view,restart})
  }else if(process.argv.includes('--lee-transfer')){
    const {leePassage}=await import('./lee-transfer-browser.mjs')
    let saved
    const fork=async restore=>{
      const port=Number(new URL(host.url).port)
      await close(0);await close(1)
      await browser.close();browser=null;await host.close();host=null
      const live=path.join(dir,'sea.sqlite'),copy=path.join(dir,'fork.sqlite')
      if(restore){await copyFile(copy,live);time=saved.time;profiles.splice(0,2,...structuredClone(saved.profiles))}
      else{await copyFile(live,copy);saved={time,profiles:structuredClone(profiles)}}
      await start(port)
    }
    await leePassage({open,close,reach,view,restart,fork})
  }else if(process.argv.includes('--amber-strand')){
    const {amberStrand}=await import('./amber-strand-browser.mjs')
    await amberStrand({open,reach,view})
  }else if(process.argv.includes('--cairnwick')){
    const {wickVoyage}=await import('./cairnwick-browser.mjs')
    await wickVoyage({open,close,reach,view,restart})
  }else if(process.argv.includes('--rose-steps')){
    const {roseVoyage}=await import('./rose-steps-browser.mjs')
    await roseVoyage({open,close,reach,view,restart})
  }else if(process.argv.includes('--sightlines')){
    const {regionalSightlines}=await import('./regional-sightlines.mjs')
    await regionalSightlines({open,view,reach})
  }else if(process.argv.includes('--landmarks')){
    const {landmarkVoyage}=await import('./route-landmark-browser.mjs')
    await landmarkVoyage({open,close,reach,view,restart})
  }else if(process.argv.includes('--reedbank')){
    await playReedbank({open,close,view,reach,salt,berth,pages,mkdir,output:path.resolve('outputs',process.argv.includes('--towpath')?'towpath':'reedbank'),timber:process.argv.includes('--towpath')?(process.argv.includes('--sell')?'sale':'repair'):null,idle:process.argv.includes('--idle'),
      restart})
  }else await playLostHarbour()
  assert.deepEqual(errors,[])
}finally{try{if(browser)await browser.close()}finally{if(host)await host.close();await rm(dir,{recursive:true,force:true})}}

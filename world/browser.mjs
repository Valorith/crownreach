import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import {existsSync} from 'node:fs'
import {mkdtemp, mkdir, rm} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { serve } from './server.mjs'
import { openSea } from './store.mjs'
import { PERIOD } from './engine.mjs'

const returning=process.argv.includes('--return')
const flood=process.argv.includes('--flood')
const articles=process.argv.includes('--articles')
const atlas=process.argv.includes('--atlas')
const firstSession=process.argv.includes('--first-session')
const berths=process.argv.includes('--berths')
const houses=process.argv.includes('--houses')
const pilots=process.argv.includes('--pilots')
const relief=flood || articles || atlas || firstSession || berths || houses || pilots || process.argv.includes('--relief')
const coast=relief || returning || process.argv.includes('--coast')
const executablePath=process.env.CHROME_PATH||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium'].find(existsSync)
if(!executablePath)throw Error('Set CHROME_PATH to an installed Chromium browser.')
const dir=await mkdtemp(path.join(os.tmpdir(),'crownreach-world-browser-'))
const file=path.join(dir,'world.sqlite')
const output=process.argv.includes('--proof-temp') ? path.join(dir,'captures') : path.resolve('outputs',flood?'ferry-flood':articles?'harbour-articles':atlas?'passage-comparison':firstSession?'first-session':berths?'berth-register':houses ? 'granary-charters' : pilots ? 'harbour-pilots' : relief ? 'storm-relief' : returning ? 'harbour-returns' : coast ? 'pearl-narrows' : 'world-pilot')
await mkdir(output,{recursive:true})
const epoch=Date.UTC(2026,11,1)
let time=epoch+1, app, browser
const errors=[]
try {
  app=await serve({port:0,file,now:()=>time,coast,relief})
  const port=Number(new URL(app.url).port)
  browser=await chromium.launch({executablePath,headless:true})
  if(coast){
    const voyage=flood?(await import('./flood-browser.mjs')).playFlood:articles?(await import('./roadstead-browser.mjs')).playArticles:atlas?(await import('./atlas-browser.mjs')).playAtlas:firstSession?(await import('./first-session-browser.mjs')).playFirstSession:berths?(await import('./berths-browser.mjs')).playBerths:houses ? (await import('./houses-browser.mjs')).playHouses : pilots ? (await import('./pilot-browser.mjs')).playPilots : relief ? (await import('./relief-browser.mjs')).playRelief : returning ? (await import('./return-browser.mjs')).playReturn : (await import('./coast-browser.mjs')).playBlockade
    let clock=openSea(file,()=>time)
    try {
      const advance=n=>{
        time+=n*PERIOD
        assert.equal(clock.advance().ticks,n)
        assert.equal(clock.advance().ticks,0)
      }
      assert.deepEqual(clock.history(),[1,2,3,4])
      const rebootWhileAway=async n=>{
        await app.close();app=null;clock.close();clock=null
        time+=n*PERIOD
        app=await serve({port,file,now:()=>time,coast,relief})
        clock=openSea(file,()=>time)
      }
      const finalTide=await voyage({browser,url:app.url,advance,rebootWhileAway,elapse:n=>{time+=n*PERIOD},output,errors})
      assert.deepEqual(clock.history(),Array.from({length:(flood||articles||atlas||firstSession||berths)?finalTide:houses?10:pilots?34:relief?9:returning?48:12},(_,i)=>i+1))
      assert.deepEqual(errors,[])
    } finally {clock?.close()}
  }else{
    const desktop=await browser.newContext({viewport:{width:1440,height:900}})
    const phone=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
    const a=await desktop.newPage(),b=await phone.newPage()
    for(const page of [a,b]){page.on('pageerror',err=>errors.push(err.message));await page.goto(app.url)}
    for(const [page,name] of [[a,'Kingdom of Tern'],[b,'Amber Sound']]){
      await page.getByLabel('Kingdom name').fill(name)
      await page.getByRole('button',{name:'Take a charter'}).click()
      await page.locator('#realm:not([hidden])').waitFor()
      assert.equal(await page.locator('#title').innerText(),name)
    }
    await a.locator('#refresh').click()
    await a.getByText(/Amber Sound · 2 holdings/).waitFor()
    const tile=await a.locator('#target option').nth(1).getAttribute('value')
    await a.locator('#target').selectOption(tile);await a.locator('#policy').selectOption('shelter')
    await a.locator('#send').focus();await a.keyboard.press('Enter')
    await a.getByText('Orders saved for tide 1.').waitFor()
    await a.reload();await a.locator('#realm:not([hidden])').waitFor()
    assert.equal(await a.locator('#target').inputValue(),tile)
    await b.locator('#refresh').tap()
    assert.equal(await b.locator('#target').inputValue(),'')
    await a.screenshot({path:path.join(output,'persistent-chart.png')})
    await b.locator('#target').scrollIntoViewIfNeeded()
    await b.screenshot({path:path.join(output,'standing-orders-phone.png')})
    await app.close();app=null
    time=epoch+PERIOD+1
    // The due tide runs through the same standalone writer with the HTTP service stopped.
    const clock=openSea(file,()=>time)
    try {assert.equal(clock.advance().ticks,1);assert.equal(clock.advance().ticks,0)} finally {clock.close()}
    app=await serve({port,file,now:()=>time})
    for(const page of [a,b]) {await page.reload();await page.getByText(/^Tide 1 · next/).waitFor()}
    assert.equal(await a.locator('#target').inputValue(),'')
    assert.equal(await a.locator('#policy').inputValue(),'shelter')
    assert.match(await b.locator('#houses').innerText(),/Kingdom of Tern · 3 holdings/)
    assert.equal(await b.locator('#title').innerText(),'Amber Sound')
    assert.deepEqual(errors,[])
    console.log('Two independent kingdoms entered, saved private orders, and returned through a cold HTTP restart after one offline tick. Captures:',output)
  }
} finally {
  if(browser)await browser.close()
  if(app)await app.close()
  await rm(dir,{recursive:true,force:true})
}

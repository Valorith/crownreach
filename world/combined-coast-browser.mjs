import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {serve} from './server.mjs'
import {PERIOD} from './engine.mjs'
import {pilotTables,runCoast} from './combined-coast.mjs'

let checkpoint
runCoast(pilotTables[1],{onFirstDraw:world=>{checkpoint=world}})
assert.equal(checkpoint.tide,67)
const out=path.resolve('outputs','league-accounts')
await mkdir(out,{recursive:true})
const executablePath=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium'].find(p=>p&&existsSync(p))
const browser=await chromium.launch({executablePath,headless:true})
try{
  for(const version of [3,4]){
    let now=checkpoint.due-1,host,context
    try{
      host=await serve({regions:'play',port:0,file:':memory:',now:()=>now,initial:()=>{
        const world=structuredClone(checkpoint);world.interregions.fishery.version=version;return world
      }})
      context=await browser.newContext({viewport:{width:980,height:720},reducedMotion:'reduce'})
      const page=await context.newPage(),errors=[]
      page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(8000)
      await page.goto(host.url);await page.locator('.bridge-ready').waitFor()
      const state=async()=>(await context.request.get(host.url+'/state')).json()
      const tide=async n=>{
        const v=await state();if(v.tide<n)now=v.due+(n-v.tide-1)*PERIOD
        await page.locator('#deck-refresh').press('Enter')
        await page.locator('#deck-age').getByText('Tide '+n,{exact:true}).waitFor()
        return state()
      }
      await page.locator('#deck-found').press('Enter');await page.locator('#deck-charter-name').fill('Sedge Visitor')
      await page.locator('#deck-merchant').check();await page.locator('#deck-founder button[type=submit]').press('Enter')
      await page.locator('#deck-name').getByText('Harbour bearings').waitFor()
      assert.equal((await tide(68)).interregions.fishery.companyRun,undefined)
      const v=await tide(69)
      await page.locator('#region-index').press('Enter');await page.locator('#deck-winter').press('Enter')
      const desk=page.locator('#winter-slip')
      await desk.getByRole('button',{name:'Visit Amber Strand',exact:true}).press('Enter')
      assert.equal(await desk.locator('.league-pennon').isVisible(),version===4)
      assert.equal(v.interregions.winter.berths,version===4?1:2)
      assert.equal(v.interregions.winter.stock.drift,version===4?1:2)
      const run=v.interregions.fishery.companyRun
      if(version===4)assert.deepEqual(run,{source:'drift',at:'drift',course:'cutter',step:0,eta:72})
      else assert.equal(run,undefined)
      assert.equal(v.kingdoms[4].order,undefined);assert.equal(v.kingdoms[4].stores,undefined)
      await page.screenshot({path:path.join(out,version===3?'old-amber.png':'working-amber.png')})
      await desk.getByRole('button',{name:'Visit Cairnwick Station',exact:true}).press('Enter')
      await desk.getByRole('button',{name:/^Lee cutter/}).press('Enter')
      await desk.locator('.winter-file').press('Enter');await desk.locator('.booking-confirm').press('Enter')
      await desk.getByRole('button',{name:'Withdraw pitch run'}).waitFor()
      const loaded=await tide(70)
      assert.equal(loaded.interregions.own.cargo.source,'frost')
      const landed=await tide(73)
      assert.equal(landed.interregions.own.winterReceipt.result,'delivered')
      assert.equal(landed.interregions.own.winterReceipt.tide,73)
      assert.deepEqual(errors,[])
      console.log('Fishery v'+version+' T69: '+v.interregions.winter.stock.drift+' Amber kegs, '+v.interregions.winter.berths+' free berths, League sailing '+Boolean(run)+'. Independent Cairnwick cutter landed T73 for '+landed.interregions.own.winterReceipt.amount+' credits.')
    }finally{try{await context?.close()}finally{await host?.close()}}
  }
}finally{await browser.close()}

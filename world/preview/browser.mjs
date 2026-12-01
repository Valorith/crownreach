import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {existsSync} from 'node:fs'
import {mkdtemp,rm} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {playAtlas} from '../atlas-browser.mjs'
import {playFirstSession} from '../first-session-browser.mjs'
import {PERIOD} from '../engine.mjs'
import {localPreview} from './local.mjs'

const executablePath=process.env.CHROME_PATH||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium'].find(existsSync)
if(!executablePath)throw Error('Set CHROME_PATH to an installed Chromium browser.')
const dir=await mkdtemp(path.join(os.tmpdir(),'soundings-private-browser-'))
let time=Date.UTC(2026,11,1)+1,app,browser
try{
  const wallClock=process.argv.includes('--wall-clock')
  app=await localPreview(path.join(dir,'d1'),wallClock?{}:{now:()=>time})
  browser=await chromium.launch({headless:true,executablePath})
  const errors=[]
  if(wallClock){
    const profile=await browser.newContext(),page=await profile.newPage()
    page.on('pageerror',error=>errors.push(error.message))
    await page.goto(app.url)
    await page.getByLabel('Kingdom name').fill('Clockwater')
    await page.getByRole('button',{name:'Take a charter'}).click()
    await page.locator('#title').getByText('Clockwater').waitFor()
    const saved=await profile.storageState()
    await profile.close()
    await app.restart()
    const returning=await browser.newContext({storageState:saved}),chart=await returning.newPage()
    await chart.goto(app.url);await chart.locator('#title').getByText('Clockwater').waitFor()
    assert.deepEqual(errors,[])
    assert.equal((await app.database().prepare('SELECT COUNT(*) AS n FROM preview_charters WHERE seat IS NOT NULL').first()).n,1)
    await returning.close()
    console.log('Real-clock release Worker: founded Clockwater, closed the profile, restarted workerd, reopened the same charter.')
  }else{
    const advance=n=>{time+=n*PERIOD}
    const scenario=process.argv.includes('--atlas')?playAtlas:playFirstSession
    const tide=await scenario({browser,url:app.url,advance,rebootWhileAway:async n=>{advance(n);await app.restart()},output:dir,errors})
    assert.deepEqual(errors,[])
    const rows=await app.database().prepare('SELECT tide FROM preview_tides ORDER BY tide').all()
    assert.deepEqual(rows.results.map(r=>r.tide),Array.from({length:tide},(_,i)=>i+1))
    console.log('Private-world Worker/D1 browser pass. Two charter profiles and one journal entry for every tide 1–'+tide+'.')
  }
}finally{await browser?.close();await app?.close();await rm(dir,{recursive:true,force:true})}

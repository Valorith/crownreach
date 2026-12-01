import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {existsSync} from 'node:fs'
import {mkdtemp,mkdir,rm} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {playFlood} from '../flood-browser.mjs'
import {playArticles} from '../roadstead-browser.mjs'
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
  app=await localPreview(path.join(dir,'d1'),{fixtureAccounts:true,...(wallClock?{}:{now:()=>time})})
  browser=await chromium.launch({headless:true,executablePath})
  const errors=[]
  const signIn=async(page,i)=>{
    assert.deepEqual(await page.context().cookies(),[])
    await page.goto(app.url)
    await page.getByRole('link',{name:'Use a local test account'}).click()
    await page.getByRole('button',{name:i===0?'Cairn captain':'Lantern captain'}).click()
    await page.locator('#account-charter').waitFor({state:'attached'})
  }
  const captureReturn=async(a,b)=>{
    const output=path.resolve('outputs','account-return')
    if(process.argv.includes('--capture-returns'))await mkdir(output,{recursive:true})
    for(const [page,name,file] of [[a,'Cairn Watch','crown-desktop'],[b,'Lantern Packet','merchant-phone']]){
      assert.match(await page.locator('#account-charter').innerText(),new RegExp(name))
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
      if(process.argv.includes('--capture-returns')){
        await page.locator('header').scrollIntoViewIfNeeded()
        await page.screenshot({path:path.join(output,file+'.png')})
      }
    }
  }
  if(wallClock){
    const profile=await browser.newContext(),page=await profile.newPage()
    page.on('pageerror',error=>errors.push(error.message))
    await signIn(page,0)
    await page.getByLabel('Kingdom name').fill('Clockwater')
    await page.getByRole('button',{name:'Take a charter'}).click()
    await page.locator('#title').getByText('Clockwater').waitFor()
    await profile.close()
    await app.restart()
    const returning=await browser.newContext(),chart=await returning.newPage()
    await signIn(chart,0);await chart.locator('#title').getByText('Clockwater').waitFor()
    await chart.getByRole('button',{name:'Sign out'}).click()
    await chart.getByRole('heading',{name:'The charter register'}).waitFor()
    assert.equal((await returning.request.get(app.url+'/state')).status(),401)
    await signIn(chart,1)
    await chart.getByLabel('Kingdom name').waitFor()
    assert.equal((await (await returning.request.get(app.url+'/state')).json()).me,null)
    await chart.getByRole('button',{name:'Sign out'}).click()
    await chart.getByRole('heading',{name:'The charter register'}).waitFor()
    await signIn(chart,0)
    await chart.locator('#title').getByText('Clockwater').waitFor()
    assert.deepEqual(errors,[])
    assert.equal((await app.database().prepare('SELECT COUNT(*) AS n FROM preview_charters WHERE seat IS NOT NULL').first()).n,1)
    await returning.close()
    console.log('Real-clock release Worker: founded Clockwater, closed the profile, restarted workerd, reopened the same charter.')
  }else if((process.argv.includes('--camp') || process.argv.includes('--exchange'))){
    const {playCamp}=await import('../camp-browser.mjs')
    await playCamp({app,browser,signIn,time,advance:n=>{time+=n*PERIOD},capture:process.argv.includes('--capture-camp') || process.argv.includes('--capture-exchange'),exchange:process.argv.includes('--exchange')})
  }else{
    const advance=n=>{time+=n*PERIOD}
    const scenario=process.argv.includes('--flood')?playFlood:process.argv.includes('--articles')?playArticles:process.argv.includes('--atlas')?playAtlas:playFirstSession
    const tide=await scenario({browser,url:app.url,advance,signIn,captureReturn,rebootWhileAway:async n=>{advance(n);await app.restart()},output:dir,errors})
    assert.deepEqual(errors,[])
    const rows=await app.database().prepare('SELECT tide FROM preview_tides ORDER BY tide').all()
    assert.deepEqual(rows.results.map(r=>r.tide),Array.from({length:tide},(_,i)=>i+1))
    console.log('Private-world Worker/D1 browser pass. One journal entry for every tide 1–'+tide+'.')
  }
}finally{await browser?.close();await app?.close();await rm(dir,{recursive:true,force:true})}

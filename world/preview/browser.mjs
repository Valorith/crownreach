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
  const unified=process.argv.includes('--unified')
  const wallClock=process.argv.includes('--wall-clock')
  app=await localPreview(path.join(dir,'d1'),{fixtureAccounts:true,...(unified?{regions:'play'}:{}),...(wallClock?{}:{now:()=>time})})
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
  }else if(unified||process.argv.includes('--bridge')){
    const profiles=[],pages=[]
    const open=async i=>{
      profiles[i]=await browser.newContext({viewport:i?{width:390,height:844}:{width:1160,height:720},hasTouch:Boolean(i),reducedMotion:'reduce'})
      pages[i]=await profiles[i].newPage();pages[i].on('pageerror',e=>errors.push(e.message))
      await signIn(pages[i],i)
      await pages[i].locator('.bridge-ready').waitFor()
    }
    const read=async i=>(await (await profiles[i].request.get(app.url+'/state')).json())
    try{
      for(const [i,name] of ['Cairn Wharf','Lantern Packet'].entries()){
        await open(i)
        const p=pages[i];await p.locator('#deck-found').click();await p.locator('#deck-charter-name').fill(name)
        if(i)await p.locator('#deck-merchant').check()
        await p.locator('#deck-founder button[type=submit]').click()
        await p.locator('#deck-place').getByText(name).waitFor()
      }
      const v=await read(0);time+=(15-v.tide)*PERIOD
      for(const p of pages){
        await p.locator('#deck-refresh').click();await p.locator('#deck-age').getByText('Tide 15',{exact:true}).waitFor()
        await p.locator('#deck-flood').click()
      }
      const before=await read(1)
      const out=path.resolve('outputs','unified-world')
      if(unified){
        await mkdir(out,{recursive:true})
        for(const [i,p] of pages.entries()){
          assert.equal(new URL(p.url()).pathname,'/')
          assert.equal(await p.locator('#coast-canvas').isVisible(),true)
          assert.equal(await p.locator('#paper-chart').isVisible(),false)
          await p.screenshot({path:path.join(out,i?'phone-3d.png':'desktop-3d.png')})
          const toggle=p.getByRole('button',{name:'Show 2D strategic chart'})
          if(i)await toggle.tap();else await toggle.press('Enter')
          const index=p.getByLabel('Select a place on the strategic map')
          assert.equal(await index.inputValue(),'alder-ferry')
          assert.equal(await index.locator('optgroup').count(),4)
          await index.selectOption('rose')
          await p.locator('#deck-name').getByText('Rose Steps').waitFor()
          await p.getByRole('button',{name:'Show 3D world'}).click()
          await p.locator('#deck-name').getByText('Rose Steps').waitFor()
          await p.getByRole('button',{name:'Show 2D strategic chart'}).click()
          assert.equal(await index.inputValue(),'rose')
          await index.selectOption('alder-ferry')
          await p.locator('#deck-name').getByText('Alder ferry').waitFor()
          assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
          await p.screenshot({path:path.join(out,i?'phone-chart.png':'desktop-chart.png')})
        }
      }
      await pages[0].locator('#deck-action').getByText(/Send timber/).click()
      await pages[0].locator('#deck-action').getByText('Withdraw timber').waitFor()
      assert.deepEqual(await read(1),before)
      if(unified){
        await pages[0].getByRole('button',{name:'Show 3D world'}).press('Enter')
        await pages[0].locator('#deck-action').getByText('Withdraw timber').waitFor()
        assert.equal(await pages[0].locator('#deck-name').innerText(),'Alder ferry')
      }
      await pages[1].locator('#deck-action').getByText(/Send timber/).click()
      await pages[1].locator('#deck-action').getByText('Withdraw timber').waitFor()
      for(const c of profiles)await c.close()
      profiles.length=0
      if(unified){
        const pending=await app.database().prepare('SELECT COUNT(*) AS n FROM preview_tides').first()
        await app.restart()
        for(const i of [0,1]){
          await open(i);await pages[i].locator('#deck-flood').click()
          await pages[i].locator('#deck-action').getByText('Withdraw timber').waitFor()
          await profiles[i].close()
        }
        profiles.length=0
        assert.deepEqual(await app.database().prepare('SELECT COUNT(*) AS n FROM preview_tides').first(),pending)
      }
      time+=2*PERIOD;await app.restart()
      for(const i of [0,1]){
        await open(i);await pages[i].locator('#deck-flood').click()
        await pages[i].locator('#deck-detail').getByText(/Opened T17.*3 tides early.*public crossing/).waitFor()
        const v=await read(i);assert.ok(v.me.ferryReceipt.accepted && v.me.ferryReceipt.tide===16)
        assert.equal(v.freshet.opens,17)
      }
      if(unified){await Promise.all([read(0),read(1)]);await Promise.all([read(1),read(0)])}
      const entries=await app.database().prepare('SELECT record FROM preview_tides WHERE tide IN (16,17) ORDER BY tide').all()
      const events=entries.results.flatMap(row=>JSON.parse(row.record).events)
      assert.equal(events.filter(e=>e.kind==='ferry-timber').length,2)
      assert.equal(events.filter(e=>e.kind==='ferry-open').length,1)
      if(unified){
        const [carrier,neighbour]=pages
        await carrier.getByRole('button',{name:'Show 2D strategic chart'}).press('Enter')
        await carrier.getByLabel('Select a place on the strategic map').selectOption('rose')
        const slip=carrier.locator('#march-slip')
        await slip.getByRole('button',{name:/^Well & barge/}).press('Enter')
        await slip.locator('.march-file').press('Enter')
        await slip.getByText('Withdraw order').waitFor()
        const booked=(await read(0)).me.order
        assert.equal(booked.course,'barge')
        await carrier.getByRole('button',{name:'Show 3D world'}).click()
        assert.deepEqual((await read(0)).me.order,booked)
        time+=PERIOD
        await carrier.locator('#deck-refresh').click()
        await carrier.locator('#deck-age').getByText('Tide 18',{exact:true}).waitFor()
        await carrier.getByRole('button',{name:'Show 2D strategic chart'}).click()
        await carrier.locator('.paper-cargo').waitFor()
        assert.ok(await carrier.locator('.paper-course').getAttribute('points'))
        await neighbour.locator('#deck-refresh').click()
        await neighbour.getByRole('button',{name:'Show 2D strategic chart'}).tap()
        assert.equal(await neighbour.locator('.paper-cargo').count(),0)
        await carrier.screenshot({path:path.join(out,'desktop-freight.png')})
        time+=3*PERIOD
        await carrier.locator('#deck-refresh').click()
        await carrier.locator('#deck-age').getByText('Tide 21',{exact:true}).waitFor()
        const paid=(await read(0)).interregions.own
        assert.equal(paid.receipt.result,'sold');assert.ok(paid.receipt.amount>0)
        await Promise.all([read(0),read(1)])
        assert.deepEqual((await read(0)).interregions.own,paid)
        assert.equal(await carrier.locator('.paper-cargo').count(),0)
        const fallback=await browser.newContext()
        try{
          await fallback.addInitScript(()=>{
            const get=HTMLCanvasElement.prototype.getContext
            HTMLCanvasElement.prototype.getContext=function(type,...rest){
              return type.startsWith('webgl')?null:get.call(this,type,...rest)
            }
          })
          const p=await fallback.newPage();await signIn(p,0)
          await p.getByRole('button',{name:'Open 2D strategic chart'}).press('Enter')
          await p.getByLabel('Select a place on the strategic map').selectOption('rose')
          await p.locator('#deck-name').getByText('Rose Steps').waitFor()
          assert.equal((await(await p.request.get(app.url+'/state')).json()).me.name,'Cairn Wharf')
        }finally{await fallback.close()}
        console.log('Unified root: selected Rose Steps and the ferry in both views; one booked barge was visible to its captain and sold on tide 21; the same charter reopened without WebGL.')
      }
      assert.deepEqual(errors,[])
      console.log('Two fresh 3D charters funded the same ferry on local D1. Pending books private, both profiles closed, cold restart, two loads at T16 and one reopening at T17.')
    }finally{for(const c of profiles)await c.close()}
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

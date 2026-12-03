import assert from 'node:assert/strict'
import {mkdtemp,copyFile,mkdir,rm} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {serve} from './server.mjs'
import {recordViewport} from './viewport-recording.mjs'

const directory=await mkdtemp(path.join(os.tmpdir(),'crownreach-rowan-'))
const film=process.argv.includes('--film')
const surge=process.argv.includes('--shore-surge')
const out=path.resolve('outputs',surge?'shore-surge':film?'rowan-raising':'rowan-weighhouse')
const errors=[],contexts=[],pages=[]
let host,browser,clock=0,port=0,builderCookie,stopFilm
async function start(name){
  host=await serve({regions:'play',file:path.join(directory,name+'.sqlite'),port,now:()=>clock})
  port=Number(new URL(host.url).port)
}
async function close(){
  for(const context of contexts.splice(0))await context.close()
  pages.length=0
  if(host){await host.close();host=null}
}
async function enter(phone=false,cookie){
  const context=await browser.newContext({storageState:cookie,reducedMotion:'reduce',hasTouch:phone,
    viewport:phone?{width:390,height:844}:{width:1120,height:768}})
  contexts.push(context)
  const p=await context.newPage();pages.push(p);p.setDefaultTimeout(8000)
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(host.url);await p.locator('.bridge-ready').waitFor()
  return p
}
const use=(p,button)=>p.viewportSize().width===390?button.tap():button.press('Enter')
const read=async p=>(await(await p.request.get(host.url+'/state')).json())
async function found(p,name){
  await use(p,p.locator('#deck-found'));await p.locator('#deck-charter-name').fill(name)
  await p.locator('#deck-merchant').check();await use(p,p.locator('#deck-founder button[type=submit]'))
  await p.locator('#footing-choices button').first().waitFor()
}
async function tide(t){
  const v=await read(pages[0]);assert.ok(t>v.tide)
  clock=v.due+(t-v.tide-1)*6*3600000
  for(const p of pages){await use(p,p.locator('#deck-refresh'));await p.locator('#deck-age').getByText('Tide '+t,{exact:true}).waitFor()}
}
async function desk(p){
  if(!await p.locator('#deck-march').isVisible())await use(p,p.locator('#region-index'))
  await use(p,p.locator('#deck-march'));return p.locator('#march-slip')
}
async function freight(p,pan){
  const d=await desk(p);await use(p,d.getByRole('button',{name:'Visit '+pan}))
  await use(p,d.getByRole('button',{name:/Well & barge/}));await use(p,d.locator('.march-file'))
  await d.getByRole('button',{name:'Withdraw order'}).waitFor()
}
async function amber(p){
  const d=await desk(p);await use(p,d.getByRole('button',{name:'Visit Galehaven Smokehouse'}))
  await use(p,d.getByRole('button',{name:'Visit Amber Dye Gardens'}))
  return p.locator('#estate-rack')
}
async function raise(p,name){
  const work=await amber(p);await use(p,work.getByRole('button',{name}))
  await work.getByRole('button',{name:'Withdraw construction'}).waitFor()
}
try{
  await mkdir(out,{recursive:true})
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
  await start('floor');const founder=await enter();await found(founder,'Amber Porters')
  await freight(founder,'Rose Steps');await tide(8);await raise(founder,/Build drying floor/);await tide(9)
  await freight(founder,'Fennec Pans');await tide(13)
  const checkpoint=await read(founder),startTime=clock
  builderCookie=await contexts[0].storageState();await close()
  for(const name of (surge?['wait','import','roof']:['wait','roof'])){
    const roof=name==='roof'
    await copyFile(path.join(directory,'floor.sqlite'),path.join(directory,name+'.sqlite'))
    clock=startTime;await start(name);let p=await enter(false,builderCookie)
    assert.deepEqual(await read(p),checkpoint)
    const work=await amber(p)
    const arrival=await enter(true);await found(arrival,'Rowan Cartage')
    const other=await read(arrival)
    if(roof){await use(p,work.getByRole('button',{name:/Roof the salt loft/}));await work.getByRole('button',{name:'Withdraw construction'}).waitFor()}
    assert.deepEqual(await read(arrival),other)
    const guestCookie=await contexts[1].storageState()
    await close();await start(name);p=await enter(false,builderCookie);const guest=await enter(true,guestCookie)
    assert.equal((await read(p)).me.order?.type,roof?'ward-build':undefined)
    if(surge){
      await tide(16)
      const market=async page=>{
        const d=await desk(page)
        const receipt=page.locator('#return-market')
        if(await receipt.isVisible())await use(page,receipt)
        await use(page,d.getByRole('button',{name:'Visit Galehaven Smokehouse'}))
        return d.locator('.march-terms')
      }
      await (await market(guest)).getByText(roof?/Roof shelters shore salt/:/Surge delays uncovered salt/).waitFor()
      if(name==='import')await freight(guest,'Rose Steps')
      await tide(17)
      if(name==='import')assert.equal((await read(guest)).interregions.own.cargo.good,'salt')
      await close();await start(name);p=await enter(false,builderCookie);const back=await enter(true,guestCookie)
      if(name==='wait'){
        await tide(19);await market(p)
        await use(p,p.locator('#march-slip').getByRole('button',{name:'Visit Amber Dye Gardens'}))
        await p.locator('#estate-rack').getByText(/new roof too late for this harvest/).waitFor()
      }
      await tide(20)
      const m=(await read(p)).interregions.regions[0],v=await read(back)
      assert.deepEqual(m,v.interregions.regions[0])
      assert.equal(m.shore.state,roof?'saved':'draining')
      assert.equal(m.stock,name==='wait'?0:1)
      if(name==='import'){assert.equal(v.interregions.own.receipt.result,'sold');assert.equal(v.interregions.own.receipt.amount,5)}
      const card=await market(p)
      await card.getByText(roof?/Roof saved 1 salt load/:/Flooded bed/).waitFor()
      if(name!=='import'){
        await p.locator('#deck-close').press('Enter')
        await p.waitForTimeout(350)
        await p.screenshot({path:path.join(out,name+'-t20.png')})
      }else{
        await market(back)
        await back.locator('#march-slip .march-moving').getByText(/Sold for 5/).waitFor()
        await back.screenshot({path:path.join(out,'merchant-t20.png')})
      }
      await tide(21)
      const m21=(await read(p)).interregions.regions[0]
      console.log({branch:name,stock:m.stock,bid:m.price,lateCredits:v.interregions.own.credit,curedNext:m21.cured-m.cured})
      assert.equal(m21.cured-m.cured,name==='wait'?0:1)
      await close()
      continue
    }
    const canvas=p.locator('#coast-canvas')
    await amber(p);await use(p,p.locator('#deck-close'))
    await amber(guest);await use(guest,guest.locator('#deck-close'))
    assert.equal(await canvas.getAttribute('data-rowan-work'),'unbuilt')
    assert.equal(await guest.locator('#coast-canvas').getAttribute('data-rowan-work'),'unbuilt')
    async function listen(page){
      await page.locator('#coast-canvas').evaluate(c=>{
        const values=()=>[c.dataset.rowanWork,c.dataset.rowanSalt].join('/')
        window.rowanStages=[values()]
        new MutationObserver(()=>{const v=values();if(v!==window.rowanStages.at(-1))window.rowanStages.push(v)})
          .observe(c,{attributes:true,attributeFilter:['data-rowan-work','data-rowan-salt']})
      })
    }
    await listen(p);await listen(guest)
    if(roof){
      await p.emulateMedia({reducedMotion:'no-preference'})
      if(film)stopFilm=await recordViewport(contexts[0],p,path.join(out,'reedbank-growth.webm'),{everyNthFrame:2,frameLimit:260})
      await p.waitForTimeout(350)
    }
    await tide(14)
    if(roof){
      await p.waitForFunction(()=>window.rowanStages.includes('canopy/empty')&&window.rowanStages.at(-1)==='settled/empty')
      assert.deepEqual(await p.evaluate(()=>window.rowanStages),['unbuilt/empty','lane/empty','frame/empty','canopy/empty','settled/empty'])
      assert.deepEqual(await guest.evaluate(()=>window.rowanStages),['unbuilt/empty','settled/empty'])
    }
    const state=await read(p),m=state.interregions.regions[0],late=await read(guest)
    assert.equal(m.capacity,roof?7:6);assert.deepEqual(late.interregions.regions[0],m)
    assert.equal(late.interregions.own.credit,0)
    assert.equal(state.interregions.own.credit,checkpoint.interregions.own.credit-(roof?2:0))
    await p.waitForTimeout(350)
    await p.screenshot({path:path.join(out,name+'-t14.png')})
    const g=await amber(guest)
    await use(guest,g.getByRole('button',{name:roof?'Visit Rowan weighhouse':'Survey Rowan Roads'}))
    await guest.locator('#deck-name').getByText(roof?'Rowan weighhouse':'Rowan Roads',{exact:true}).waitFor()
    const button=guest.locator('#rowan-scale');await button.waitFor()
    const bounds=await button.boundingBox();assert.ok(bounds.height>=44&&bounds.x>=0&&bounds.x+bounds.width<=390)
    await guest.locator('#deck-detail').getByText(roof?/Public weighhouse/:/Surveyed verge/).waitFor()
    if(roof){
      // Tap the teal canopy itself at this fixed 390 x 844 camera after dismissing the slip.
      await guest.locator('#deck-close').tap();await guest.touchscreen.tap(170,428)
      await guest.locator('#deck-name').getByText('Rowan weighhouse',{exact:true}).waitFor()
      await button.tap()
      const sale=guest.locator('#march-slip')
      await sale.getByRole('button',{name:/Well & barge/}).tap();await sale.locator('.march-file').tap()
    }else await freight(guest,'Rose Steps')
    await guest.locator('#march-slip').getByRole('button',{name:'Withdraw order'}).waitFor()
    const to=(await read(guest)).interregions.regions[0].courses.barge.tide
    await tide(to-1);assert.equal(await canvas.getAttribute('data-rowan-salt'),'empty')
    await tide(to);const paid=(await read(guest)).interregions.own
    assert.ok(paid.credit>0);assert.equal(paid.receipt.result,'sold')
    console.log({name,tide:14,capacity:m.capacity,stock:m.stock,founderCredit:state.interregions.own.credit,lateSale:paid.credit,tideSold:paid.receipt.tide})
    if(roof){
      await p.waitForFunction(()=>window.rowanStages.includes('settled/weighing')&&window.rowanStages.at(-1)==='settled/stored')
      assert.equal((await guest.evaluate(()=>window.rowanStages)).includes('settled/weighing'),false)
      await p.locator('#deck-refresh').press('Enter')
      assert.equal((await p.evaluate(()=>window.rowanStages)).filter(s=>s==='settled/weighing').length,1)
      if(stopFilm){await p.waitForTimeout(350);await stopFilm();stopFilm=null}
      await p.locator('#deck-wide').press('Enter')
      const line=p.locator('#strategic-atlas .rowan-district')
      await line.locator('polyline').first().waitFor()
      assert.equal((await line.locator('polyline').first().getAttribute('points')).split(' ').length,3)
      await line.locator('g path').last().waitFor()
      if(film){await p.waitForTimeout(700);await p.screenshot({path:path.join(out,'district-chart.png')})}
      const stocks=(await read(guest)).interregions.regions[0]
      assert.equal(stocks.stock,1)
      const plot=await amber(guest)
      await use(guest,plot.getByRole('button',{name:'Visit Rowan weighhouse'}))
      await guest.locator('#deck-detail').getByText(/1 load on bench/).waitFor()
      await guest.screenshot({path:path.join(out,'rowan-phone.png')})
      await close();await start(name);const returned=await enter(false,builderCookie)
      await returned.locator('canvas[data-rowan-work=settled][data-rowan-salt=stored]').waitFor()
      await listen(returned);await returned.locator('#deck-refresh').press('Enter')
      assert.deepEqual(await returned.evaluate(()=>window.rowanStages),['settled/stored'])
      console.log('Roof: lane, frame, canopy. First salt weighed once. Reduced motion, three-stop chart and cold return passed.')
    }
    await close()
  }
  assert.deepEqual(errors,[]);console.log('Matched SQLite forks and cold returns passed in Chrome '+browser.version())
}finally{try{await close();await browser?.close()}finally{await rm(directory,{recursive:true,force:true})}}

// Exercise the exact local release. Only the anonymous fixture deadlines move outside fetch.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {mkdtemp,mkdir,rm} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {openCaptainMap} from './fixtures/captain-map.mjs'
import {openPackagedGame} from './fixtures/playtest-worker.mjs'
import {PERIOD} from '../world/engine.mjs'

const output=path.resolve('outputs/tamarisk-shed-bay'),scratch=await mkdtemp(path.join(os.tmpdir(),'crownreach-shed-'))
const rigging=process.argv.includes('--rigging')
const comparison=path.resolve('outputs/tamarisk-rigging',process.argv.includes('--baseline')?'before':'after')
const study=process.argv.includes('--plans')
const planShots=study?await mkdtemp(path.resolve('outputs','tamarisk-plans-')):null
const pictures=[]
const capture=process.argv.includes('--capture')
const chrome=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium'].find(p=>p&&existsSync(p))
let browser
async function campaign(fit){
  const storage=path.join(scratch,fit)
  let game=await openPackagedGame({storage})
  const pages=[],errors=[],cookies=[]
  async function open(i){pages[i]=await openCaptainMap(browser,()=>game,cookies[i],Boolean(i),errors)}
  const state=i=>pages[i].evaluate(async()=>await (await fetch('/state')).json())
  const act=(i,l)=>i?l.tap():l.press('Enter')
  async function tide(t){
    const v=await state(0)
    assert.ok(t>v.tide)
    await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-(t-v.tide-1)*PERIOD-100).run()
    for(const p of [...pages].reverse()){await p.bringToFront();await p.locator('#deck-refresh').press('Enter');await p.locator('#deck-age').getByText('Tide '+t,{exact:true}).waitFor()}
  }
  async function found(i){
    const p=pages[i];await act(i,p.locator('#deck-found'));await p.locator('#deck-charter-name').fill(i?'Tamarisk Joiners':'Ice Carrier')
    await p.locator('#deck-merchant').check();await act(i,p.locator('#deck-founder button[type=submit]'))
    await p.locator('#footing-choices button').first().waitFor()
  }
  async function visit(i,id){
    const p=pages[i];await p.bringToFront()
    if(id==='rose'){
      if(!await p.locator('#deck-march').isVisible())await act(i,p.locator('#region-index'))
      await act(i,p.locator('#deck-march'))
      await act(i,p.locator('#march-slip').getByRole('button',{name:'Visit Tamarisk Well',exact:true}))
      await p.locator('#deck-name').getByText('Tamarisk Well',{exact:true}).waitFor()
    }else{
      await act(i,p.locator('#deck-view'));await act(i,p.locator('[data-inspect="'+id+'"]'))
    }
  }
  async function build(key){
    const p=pages[1],panel=p.locator('#march-slip'),other=await state(0)
    await act(1,panel.locator('[data-design="'+key+'"]'))
    assert.equal((await state(1)).me.order,null)
    const terms=panel.locator('.regional-booking');const quote=await terms.innerText();assert.match(quote,/2 stores/)
    if(key!=='shed'){assert.match(quote,/one shed bay/i);assert.match(quote,key==='gallery'?/empty Rose Steps even during dust/:/one lot still on its rack/)}
    await act(1,terms.getByRole('button',{name:'Confirm build'}))
    await p.waitForFunction(async k=>(await (await fetch('/state')).json()).me.order?.plan===k,key)
    assert.deepEqual(await state(0),other)
  }
  async function closeProfiles(){for(const p of pages.splice(0))await p.context().close()}
  try{
    for(const s of ['North','South'])cookies.push(await game.captain(s))
    await open(0);await open(1);await found(0)
    assert.equal((await state(0)).tide,4)
    await visit(0,'frost')
    const bid=pages[0].locator('#winter-slip')
    await act(0,bid.locator('.winter-courses').getByRole('button',{name:/Fennec Pans/}))
    await act(0,bid.locator('.winter-file'));await act(0,bid.locator('.booking-confirm'))
    await pages[0].waitForFunction(async()=>(await (await fetch('/state')).json()).me.order?.course==='pans')
    await tide(6);await found(1);await visit(1,'rose');await build('shed')
    await tide(7);await visit(1,'rose')
    if(study&&fit!=='basic'){
      const page=pages[1],desk=page.locator('.tamarisk-works:visible'),start=await state(1),spectator=await state(0),writes=[]
      const track=r=>{if(!['GET','HEAD'].includes(r.method()))writes.push(r.method())}
      page.on('request',track)
      try{
        const option=desk.locator('[data-design="'+fit+'"]')
        const bounds=await option.boundingBox()
        assert.ok(bounds&&bounds.height>=44&&bounds.x>=0&&bounds.x+bounds.width<=390)
        await page.screenshot({path:path.join(planShots,fit+'-choices.png')})
        if(fit==='gallery')await option.press('Enter');else await option.tap()
        const review=desk.locator('.regional-booking:visible')
        await review.getByRole('button',{name:/Confirm build/}).waitFor()
        assert.match(await review.innerText(),fit==='gallery'?/empty Rose Steps even during dust/:/one lot still on its rack/)
        assert.equal(await option.locator('svg').getAttribute('data-plan'),fit)
        assert.equal(await review.locator('.booking-head svg').getAttribute('data-plan'),fit)
        assert.match(await review.locator('.booking-head b').innerText(),/^Plan/)
        const drawCount=()=>page.locator('#coast-canvas').evaluate(c=>Number(c.dataset.draws))
        const initial=await drawCount();await page.waitForTimeout(300)
        console.log(fit,'frames while reviewing at rest for 300 ms',await drawCount()-initial)
        await page.screenshot({path:path.join(planShots,fit+'-review.png')})
        if(fit==='gallery')await page.keyboard.press('Escape');else await review.locator('.booking-back').tap()
        assert.ok(await option.evaluate(b=>b===document.activeElement))
        assert.deepEqual(await state(1),start);assert.deepEqual(await state(0),spectator);assert.deepEqual(writes,[])
      }finally{page.off('request',track)}
    }
    if(fit!=='basic')await build(fit)
    await closeProfiles();await game.close();game=await openPackagedGame({storage,first:false})
    await open(0);await open(1)
    assert.equal((await state(1)).me.order?.plan??'basic',fit)
    assert.equal((await state(0)).interregions.regions[0].wellWorks.fit,undefined)
    await tide(9);await visit(0,'rose');await act(0,pages[0].locator('#deck-close'))
    await pages[0].bringToFront();await pages[0].emulateMedia({reducedMotion:'no-preference'})
    await tide(10)
    const [a,b]=await Promise.all([state(0),state(1)]),works=a.interregions.regions[0].wellWorks
    assert.deepEqual(b.interregions.regions[0].wellWorks,works);assert.equal(works.fit??'basic',fit)
    assert.equal(a.interregions.own.winterReceipt.amount,2);assert.equal(a.interregions.winter.panLift.cartDue,11,JSON.stringify({works,pan:a.interregions.winter.panLift,supply:a.interregions.regions[0].supply,receipt:a.interregions.own.winterReceipt}))
    await pages[0].waitForTimeout(1050);await pages[0].emulateMedia({reducedMotion:'reduce'})
    await pages[0].bringToFront();await visit(0,'rose');await pages[0].locator('#deck-name').getByText('Tamarisk Well',{exact:true}).waitFor()
    await pages[0].waitForTimeout(350);await act(0,pages[0].locator('#deck-close'))
    await pages[0].waitForTimeout(160)
    if(study)await pages[0].screenshot({path:path.join(planShots,fit+'-settled.png')})
    if(capture)pictures.push(await pages[0].screenshot({clip:{x:315,y:78,width:635,height:463}}))
    if(rigging){
      const writes=[]
      const watch=req=>{if(!['GET','HEAD'].includes(req.method()))writes.push(req.method()+' '+new URL(req.url()).pathname)}
      for(const page of pages)page.on('request',watch)
      try{
        for(const i of [0,1]){
          const page=pages[i]
          if(i){await visit(i,'rose');await act(i,page.locator('#deck-close'))}
          await page.bringToFront()
          assert.equal(await page.locator('#deck-name').isVisible(),false)
          assert.equal((await state(i)).interregions.regions[0].wellWorks.fit??'basic',fit)
          await page.screenshot({path:path.join(comparison,fit+(i?'-phone':'-desktop')+'.png')})
          if(i){
            // Actual exposed pulley or awning face in the fixed 390 px well view.
            await page.touchscreen.tap(fit==='derrick'?281:250,291)
            await page.locator('#deck-name').getByText('Tamarisk Well',{exact:true}).waitFor()
            await act(i,page.locator('#deck-close'))
          }
        }
      }finally{for(const page of pages)page.off('request',watch)}
      assert.deepEqual(writes,[])
    }
    // Fixed camera, on the visible salt load in the normal close view.
    await pages[0].mouse.click(481,425)
    await pages[0].locator('#deck-name').getByText('Fennec salt dray',{exact:true}).waitFor()
    await visit(1,'rose');await act(1,pages[1].locator('#deck-action'))
    assert.equal(await pages[1].locator('#deck-name').textContent(),'Fennec salt dray')
    await act(1,pages[1].locator('#deck-view'))
    assert.equal(await pages[1].getByLabel('Select a place on the strategic map').inputValue(),'well')
    await act(1,pages[1].locator('#deck-view'));assert.equal(await pages[1].locator('#deck-name').textContent(),'Fennec salt dray')
    await tide(11);assert.equal((await state(0)).interregions.regions[0].wellWorks.held,true)
    // Two paid loads leave an empty Rose rack before T14 dust. One clear-weather
    // booking at T17 instead leaves a single lot before T19.
    const dust=fit!=='derrick'
    await tide(dust?12:17)
    for(const i of dust?[0,1]:[0]){
      const accepted=await pages[i].evaluate(async course=>{
        const v=await (await fetch('/state')).json()
        const res=await fetch('/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({tide:v.tide,policy:v.me.policy,order:{type:'regional-load',region:'ochre',source:'rose',course}})})
        return res.status
      },i?'barge':'ridge')
      assert.equal(accepted,200)
    }
    await tide(dust?14:19)
    const routed=(await state(0)).interregions.regions[0]
    assert.equal(routed.supply.rose,fit==='basic'?0:dust?1:2)
    assert.equal(routed.wellWorks.held,fit==='basic')
    console.log(fit,'Rose public lots',routed.supply.rose,'T'+(dust?14:19))
    const final=await state(1);assert.deepEqual(await state(1),final);assert.deepEqual(errors,[])
    console.log(fit,JSON.stringify(works),'T10 pitch paid; T11 public reserve received; pending order and both captains recovered.')
  }finally{try{await closeProfiles()}finally{await game.close()}}
}
try{
  if(rigging)await mkdir(comparison,{recursive:true})
  if(capture)await mkdir(output,{recursive:true})
  browser=await chromium.launch({executablePath:chrome,headless:true})
  for(const fit of (rigging?['basic','derrick']:['basic','gallery','derrick']))await campaign(fit)
  if(study)console.log(planShots)
  if(capture){
    const page=await browser.newPage({viewport:{width:1536,height:466},deviceScaleFactor:1})
    const captions=[['Pack shed','One reserve. Dispatch to an empty rack in clear weather.'],
      ['Storm gallery','Covered passage. Dispatch to an empty rack through dust.'],
      ['Loading derrick','Fast handling. Top up a half-full rack in clear weather.']]
    const cards=captions.map(([title,caption],i)=>'<section><img src="data:image/png;base64,'+pictures[i].toString('base64')+'"><h2>'+title+'</h2><p>'+caption+'</p></section>')
    await page.setContent('<style>*{box-sizing:border-box}body{margin:0;background:#eee4cc;color:#302e23;font:16px Georgia}header{height:40px;padding:9px 20px;background:#244541;color:#fff3d5;letter-spacing:.04em}main{display:flex;gap:4px}section{flex:1;min-width:0}img{width:100%;display:block}h2{margin:8px 14px 2px;font-size:22px}p{margin:0 14px;font:15px system-ui}</style><header>Tamarisk Well &nbsp;·&nbsp; Tide 10 &nbsp;·&nbsp; The Fennec salt cart</header><main>'+cards.join('')+'</main>')
    await page.screenshot({path:path.join(output,'tamarisk-progression.png')});await page.close()
  }
}finally{await browser?.close();await rm(scratch,{recursive:true,force:true,maxRetries:4,retryDelay:100})}

import assert from 'node:assert/strict'
import {readFileSync,mkdirSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {fixture,captain,origin} from './fixtures/site-world.mjs'
const outputRoot=process.env.CROWNREACH_TEST_OUTPUT??'outputs'
const out=outputRoot+'/harbour-register-03'
mkdirSync(out,{recursive:true})
const f=fixture({legacy:false})
let browser
const errors=[]
try{
  f.migrate();f.sql.exec(readFileSync('dist/.openai/drizzle/0004_harbour_register.sql','utf8'))
  Object.assign(f.env,{CROWNREACH_HARBOUR_REGISTER:'enabled',CROWNREACH_DEVELOPER_SUBJECTS:'steward'})
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-networking','--disable-sync','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
  async function profile(subject,width){
    const browserSession=captain(f),login=await browserSession.login(subject)
    const raw=login.headers.getSetCookie().find(c=>c.startsWith('__Host-crw_session=')).split(';')[0]
    const ctx=await browser.newContext({viewport:{width,height:844},hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'})
    await ctx.addCookies([{name:'__Host-crw_session',value:raw.slice(raw.indexOf('=')+1),url:origin+'/',httpOnly:true,secure:true,sameSite:'Lax'}])
    await ctx.route('**/*',async route=>{
      const req=route.request();if(new URL(req.url()).origin!==origin)throw Error('External request')
      const response=await f.dispatch(new Request(req.url(),{method:req.method(),headers:await req.allHeaders(),...(req.method()==='POST'?{body:req.postDataBuffer()}: {})}))
      await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())})
    })
    const page=await ctx.newPage();page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(e.message))
    return page
  }
  const admin=await profile('steward',1180),player=await profile('sailor',390)
  await admin.goto(origin+'/catalog');await admin.locator('#asset-grid figure').first().waitFor()
  assert.equal(await admin.locator('#asset-grid figure').count(),24)
  const total=384
  for(let shown=24;shown<total;shown+=24){
    const more=Math.min(24,total-shown)
    await admin.getByRole('button',{name:'Show '+more+' more assets',exact:true}).click()
    assert.equal(await admin.locator('#asset-grid figure').count(),shown+more)
  }
  const silhouettes=await admin.evaluate(async()=>{
    const {markIds,markSvg}=await import('/world-assets/item-marks.js'),counts=[]
    for(const size of [24,32]){
      const images=new Set()
      for(const id of markIds){
        const svg=markSvg(id).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '),img=new Image()
        img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await img.decode()
        const c=document.createElement('canvas');c.width=c.height=size;c.getContext('2d').drawImage(img,0,0,size,size)
        images.add(c.toDataURL())
      }
      counts.push(images.size)
    }
    return counts
  });assert.deepEqual(silhouettes,[446,446])
  const curated=await admin.evaluate(async()=>await (await fetch('/catalog/miniatures')).json())
  await admin.locator('#asset-filter').selectOption('unit')
  assert.equal(await admin.locator('#asset-grid figure').count(),Math.min(24,curated.filter(item=>item.kind==='unit').length))
  await admin.locator('#asset-search').fill('ice surveyor');assert.equal(await admin.locator('#asset-grid figure').count(),1)
  await admin.locator('#asset-filter').selectOption('');await admin.locator('#asset-search').fill('')
  await admin.locator('#art-cabinet').scrollIntoViewIfNeeded();await admin.locator('#art-cabinet').screenshot({path:out+'/cabinet.png'})
  await admin.locator('#import-tools summary').click()
  const sample=await admin.locator('#sample-icon').getAttribute('href')
  const upload=async(name)=>{
    await admin.locator('#asset-key').fill('brine-stamp')
    await admin.locator('#asset-file').setInputFiles({name:'brine.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...JSON.parse(decodeURIComponent(sample.split(',')[1])),name}))})
    admin.once('dialog',d=>d.accept())
    await Promise.all([admin.waitForEvent('domcontentloaded'),admin.locator('#asset-import').click()])
    await admin.locator('#asset-grid figure').first().waitFor()
  }
  await upload('Brine tally')
  await admin.locator('#mark-picker summary').press('Enter');await admin.locator('#mark-filter').fill('brine')
  await admin.getByRole('button',{name:'Use Brine tally mark',exact:true}).press('Enter')
  await admin.locator('#label').fill('Stamped rose salt');await admin.locator('#cost').fill('3')
  await admin.locator('#save').click();await admin.getByText('Draft saved.',{exact:true}).waitFor()
  await admin.locator('#activate').click();await admin.locator('#confirm').click();await admin.locator('#message').getByText(/Activated/).waitFor()
  await admin.setViewportSize({width:390,height:844});await admin.locator('#mark-picker summary').press('Enter');await admin.locator('#mark-filter').fill('brine')
  assert.equal(await admin.locator('#icons button:visible').count(),1)
  assert.equal(await admin.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
  await admin.locator('#mark-picker').screenshot({path:out+'/selected-mark.png'})
  assert.equal((await player.goto(origin+'/catalog')).status(),403)
  await player.goto(origin+'/');await player.locator('body.bridge-ready').waitFor()
  const button=name=>player.getByRole('button',{name,exact:true})
  await button('Choose a charter').tap();await player.getByRole('textbox',{name:'Charter name',exact:true}).fill('Brine carrier')
  await player.getByRole('radio',{name:'Free merchant',exact:true}).tap();await button('Found charter').tap()
  if(!await player.locator('#deck-march').isVisible())await player.locator('#region-index').tap()
  await player.locator('#deck-march').tap()
  const target=player.locator('svg[data-mark="custom-brine-stamp-v1"]:visible').first()
  await target.waitFor();assert.ok(await target.boundingBox());await player.screenshot({path:out+'/market-390.png'})
  const state=()=>player.evaluate(async()=>await(await fetch('/state')).json())
  const pinned=(await state()).interregions.itemEdition
  assert.equal(pinned.items.salt.label,'Stamped rose salt');assert.equal(pinned.items.salt.loadCost,3)
  await admin.locator('#import-tools summary').click();await upload('New brine tally')
  await admin.getByRole('button',{name:'Manage New brine tally'}).click();admin.once('dialog',d=>d.accept())
  await Promise.all([admin.waitForEvent('domcontentloaded'),admin.locator('#asset-retire').click()])
  await admin.locator('#art-cabinet').getByText('Retired',{exact:true}).waitFor()
  await player.reload();await player.locator('body.bridge-ready').waitFor()
  assert.deepEqual((await state()).interregions.itemEdition,pinned)
  await admin.locator('#import-tools summary').click();await admin.locator('#asset-key').fill('quay-study')
  await admin.locator('#asset-file').setInputFiles('art/fieldworks-02/models/quay-ward.glb')
  assert.equal(await admin.locator('#asset-proof canvas').getAttribute('data-triangles'),'1376')
  admin.once('dialog',d=>d.accept());await Promise.all([admin.waitForEvent('domcontentloaded'),admin.locator('#asset-import').click()])
  const link=admin.getByRole('link',{name:'Preview on board'});await link.waitFor()
  const href=await link.getAttribute('href'),hash=new URL(href,origin).searchParams.get('specimen')
  assert.equal((await player.evaluate(async h=>(await fetch('/catalog/mesh/'+h)).status,hash)),403)
  const before=f.sql.prepare('SELECT state FROM crw_sea').get().state
  await admin.setViewportSize({width:1180,height:844});await link.click();await admin.locator('#catalog-proof[data-preview]').waitFor()
  const placement=JSON.parse(await admin.locator('#catalog-proof').getAttribute('data-preview'))
  assert.equal(placement.parcel,35);assert.equal(placement.meshes,1);assert.equal(placement.scale,1)
  assert.equal(f.sql.prepare('SELECT state FROM crw_sea').get().state,before)
  await admin.screenshot({path:out+'/board-specimen.png'})
  const idle=await admin.evaluate(async()=>{
    const canvas=document.getElementById('coast-canvas');await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
    const start=Number(canvas.dataset.draws);await new Promise(r=>setTimeout(r,600));return Number(canvas.dataset.draws)-start
  })
  assert.equal(idle,0);console.log('Quay ward: 1376 triangles, one mesh, original scale 1; reduced-motion preview idle frames over 600 ms: '+idle)
  await admin.locator('#catalog-proof').click();await admin.locator('#art-cabinet').waitFor()
  mkdirSync(outputRoot+'/fieldworks-03',{recursive:true})
  for(const width of [1180,390]){
    await admin.setViewportSize({width,height:844})
    await admin.locator('#asset-search').fill('Commerce')
    assert.equal(await admin.locator('#asset-grid figure').count(),Math.min(24,curated.filter(item=>item.primaryPack==='commerce-markets').length))
    const show=admin.getByRole('link',{name:'Preview Beam scales on board'})
    await show.focus()
    if(width===390)await admin.locator('#art-cabinet').screenshot({path:outputRoot+'/fieldworks-03/editor-390.png'})
    const loads=[]
    const track=req=>{if(req.url().includes('/catalog/originals/'))loads.push(new URL(req.url()).pathname)}
    admin.on('request',track)
    if(width===390)await show.tap();else await show.press('Enter')
    await admin.locator('#catalog-proof[data-preview]').waitFor()
    const model=JSON.parse(await admin.locator('#catalog-proof').getAttribute('data-preview'))
    assert.equal(model.meshes,1);assert.equal(model.scale,1);assert.equal(model.parcel,35)
    assert.deepEqual(loads,['/catalog/originals/beam-scales.glb'])
    assert.equal(await admin.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
    if(width===1180)await admin.screenshot({path:outputRoot+'/fieldworks-03/board-desktop.png'})
    admin.off('request',track)
    await admin.locator('#catalog-proof').click();await admin.locator('#art-cabinet').waitFor()
  }
  assert.equal(f.sql.prepare('SELECT state FROM crw_sea').get().state,before)
  mkdirSync(outputRoot+'/fieldworks-04',{recursive:true})
  await admin.locator('#asset-search').fill('Overland Logistics')
  assert.equal(await admin.locator('#asset-grid figure').count(),4)
  await admin.locator('#art-cabinet').screenshot({path:outputRoot+'/fieldworks-04/editor-390.png'})
  await admin.getByRole('link',{name:'Preview Two-wheel quay barrow on board'}).tap()
  await admin.locator('#catalog-proof[data-preview]').waitFor()
  assert.equal(JSON.parse(await admin.locator('#catalog-proof').getAttribute('data-preview')).meshes,1)
  assert.equal(f.sql.prepare('SELECT state FROM crw_sea').get().state,before)
  assert.equal(await player.evaluate(async()=>(await fetch('/catalog/originals/reed-coracle.glb')).status),403)
  assert.deepEqual(errors,[])
  console.log('PASS verified Google fixture sessions, desktop asset gallery, 390px keyboard icon search, import, draft and publish, player market renders pinned custom art, replace/retire/reload, zero browser errors.')
}finally{await browser?.close();f.close()}

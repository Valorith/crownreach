import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {fixture,captain,origin} from './fixtures/site-world.mjs'

// Only the sizing test substitutes rows. The editor, shelf, roles and player root are the packaged build.
const fixtureRows=80
const icon=readFileSync('art/fieldworks-04/icons/shoal-scow.svg')
const f=fixture({legacy:false})
let browser
try{
  f.migrate()
  f.sql.exec(readFileSync('dist/.openai/drizzle/0004_harbour_register.sql','utf8'))
  Object.assign(f.env,{CROWNREACH_HARBOUR_REGISTER:'enabled',CROWNREACH_DEVELOPER_SUBJECTS:'art-steward'})
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-networking','--disable-sync','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
  async function profile(subject,sizing=false){
    const user=captain(f)
    await user.login(subject)
    const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'})
    const requests=[],errors=[]
    await ctx.route('**/*',async route=>{
      const url=new URL(route.request().url())
      assert.equal(url.origin,origin)
      assert.equal(route.request().method(),'GET')
      requests.push(url.pathname)
      if(sizing&&url.pathname.startsWith('/catalog/size-fixture/')){
        await route.fulfill({contentType:'image/svg+xml',body:icon});return
      }
      const response=await user.request(url.pathname+url.search)
      if(sizing&&url.pathname==='/catalog/miniatures'){
        assert.equal(response.status,200)
        const real=await response.json()
        assert.equal(real.length,142)
        const samples=Array.from({length:fixtureRows},(_,index)=>{
          const id='sample-'+String(index).padStart(3,'0')
          return {...real[0],id,name:'Fleet sizing '+id,category:'Sizing fixture',thumb:'/catalog/size-fixture/'+id+'.svg'}
        })
        await route.fulfill({json:samples});return
      }
      await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())})
    })
    const page=await ctx.newPage()
    page.on('pageerror',e=>errors.push(e.message))
    return {page,requests,errors,user}
  }
  const admin=await profile('art-steward',true)
  const {page}=admin
  await page.addInitScript(()=>{
    window.observedThumbnails=[]
    const property=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src')
    Object.defineProperty(HTMLImageElement.prototype,'src',{...property,set(value){
      if(String(value).includes('/size-fixture/')){
        const r=this.getBoundingClientRect()
        window.observedThumbnails.push({value,visible:this.isConnected&&r.bottom>=0&&r.top<=innerHeight&&r.width>0&&r.height>0})
      }
      return property.set.call(this,value)
    }})
  })
  await page.goto(origin+'/catalog')
  const cards=page.locator('#asset-grid figure')
  await cards.first().waitFor()
  assert.equal(await cards.count(),24)
  await page.locator('#asset-grid').evaluate(grid=>grid.scrollIntoView({block:'start'}))
  await page.waitForFunction(()=>[...document.querySelectorAll('#asset-grid img')].some(i=>i.naturalWidth>0))
  const firstScreen=await page.evaluate(()=>window.observedThumbnails.length)
  assert.ok(firstScreen>0&&firstScreen<24)
  const first=await cards.first().elementHandle()
  for(const [more,total] of [[24,48],[24,72],[8,80]]){
    await page.getByRole('button',{name:'Show '+more+' more assets',exact:true}).tap()
    assert.equal(await cards.count(),total)
    assert.ok(await first.evaluate(el=>el===document.querySelector('#asset-grid figure')))
  }
  const last=cards.last().locator('img')
  await last.scrollIntoViewIfNeeded()
  await page.waitForFunction(()=>document.querySelector('#asset-grid figure:last-child img')?.naturalWidth>0)
  const seen=await page.evaluate(()=>window.observedThumbnails)
  assert.deepEqual(seen.filter(item=>!item.visible),[])
  assert.equal(new Set(seen.map(x=>x.value)).size,seen.length)
  assert.ok(seen.length<fixtureRows)
  await page.locator('#asset-search').fill('sample-079')
  assert.equal(await cards.count(),1)
  const player=await profile('art-player')
  assert.equal((await player.user.request('/catalog')).status,403)
  await player.page.goto(origin+'/')
  await player.page.locator('body.bridge-ready').waitFor()
  await player.page.waitForFunction(()=>Number(document.querySelector('#coast-canvas')?.dataset.draws)>0)
  assert.ok(player.requests.some(path=>path.endsWith('/landing-pieces.js')))
  assert.deepEqual(player.requests.filter(path=>path.startsWith('/catalog')||path.endsWith('.glb')||path.endsWith('.png')),[])
  assert.deepEqual([...admin.errors,...player.errors],[])
  console.log(JSON.stringify({syntheticCategory:fixtureRows,realCatalogPairs:142,viewport:'390x844',firstPageCards:24,firstScreenThumbnails:firstScreen,pagedTotals:[24,48,72,80],thumbnailsAcrossJumps:seen.length,offscreenSourceAssignments:0,playerRootRequests:player.requests.length,playerCatalogOrBinaryMediaRequests:0,playerSvg:player.requests.filter(path=>path.endsWith('.svg'))},null,2))
}finally{await browser?.close();f.close()}

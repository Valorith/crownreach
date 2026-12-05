// The exact packaged Worker runs behind a browser route with synthetic identities and disposable D1.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {fixture,captain,origin} from './fixtures/site-world.mjs'
import {checkWildlifeParcel} from './fixtures/wildlife-parcel.mjs'
import {observeBoard,boardPortrait} from './fixtures/fleet-portraits.mjs'
import {drawBoardingCutter} from '../world/boarding-cutter.js'
import {readMiniature} from '../world/fieldworks-glb.js'

const habitats=process.argv.includes('--habitats')
const wildlife=habitats||process.argv.includes('--wildlife')
const reliefs=process.argv.includes('--reliefs')
const landforms=reliefs||process.argv.includes('--landforms')
const expeditions=process.argv.includes('--expeditions')
const frontiers=expeditions||process.argv.includes('--frontiers')
const headworks=process.argv.includes('--headworks')
const waterworks=headworks||process.argv.includes('--waterworks')
const waybills=process.argv.includes('--waybills')
const overland=waybills||process.argv.includes('--road-train')
const husbandry=process.argv.includes('--husbandry')
const farmstead=process.argv.includes('--farmstead')
const soundings=process.argv.includes('--soundings')
const roadstead=process.argv.includes('--roadstead')
const headwaters=process.argv.includes('--headwaters')
const extraction=headwaters||process.argv.includes('--extraction')
const guilds=process.argv.includes('--guilds')
const workshops=guilds||process.argv.includes('--workshops')
const assembly=process.argv.includes('--assembly')
const commons=assembly||process.argv.includes('--commons')
const quarters=process.argv.includes('--quarters')
const hearths=quarters||process.argv.includes('--hearths')
const buyersQuay=process.argv.includes('--buyers-quay')
const marketDay=process.argv.includes('--market-day')
const commercePack=buyersQuay||marketDay
const recovery=process.argv.includes('--recovery')
const traditions=process.argv.includes('--traditions')
const castleyard=process.argv.includes('--castleyard')
const completeShelf=castleyard||traditions||recovery||habitats
const weather=recovery||process.argv.includes('--weather')
const festivals=traditions||process.argv.includes('--festivals')
const watchyard=castleyard||process.argv.includes('--watchyard')
const parcelSpecimens=watchyard||festivals||weather||wildlife
const specimenCategory=watchyard?'land-military':festivals?'culture-faith-festivals':weather?'weather-recovery':'flora-wildlife'
const landPack=parcelSpecimens||landforms||frontiers||waterworks||overland||extraction||workshops||commons||hearths||commercePack||husbandry||farmstead
const openwater=parcelSpecimens||landforms||frontiers||waterworks||overland||extraction||workshops||commons||hearths||commercePack||husbandry||farmstead||soundings||roadstead||process.argv.includes('--openwater')
const pack=castleyard?'fieldworks-36':watchyard?'fieldworks-35':traditions?'fieldworks-34':festivals?'fieldworks-33':recovery?'fieldworks-32':weather?'fieldworks-31':habitats?'fieldworks-30':wildlife?'fieldworks-29':reliefs?'fieldworks-28':landforms?'fieldworks-27':expeditions?'fieldworks-26':frontiers?'fieldworks-25':headworks?'fieldworks-24':waterworks?'fieldworks-23':waybills?'fieldworks-22':overland?'fieldworks-21':headwaters?'fieldworks-20':extraction?'fieldworks-19':guilds?'fieldworks-18':workshops?'fieldworks-17':assembly?'fieldworks-16':commons?'fieldworks-15':quarters?'fieldworks-14':hearths?'fieldworks-13':buyersQuay?'fieldworks-12':marketDay?'fieldworks-11':husbandry?'fieldworks-10':farmstead?'fieldworks-09':soundings?'fieldworks-08':roadstead?'fieldworks-07':openwater?'fieldworks-06':'fieldworks-05',out=(process.env.CROWNREACH_TEST_OUTPUT??'outputs')+'/'+pack
const {models}=JSON.parse(readFileSync('art/'+pack+'/manifest.json'))
const hero=models.find(model=>model.id===(castleyard?'whale-tail-belfry':watchyard?'shell-crown-turret':traditions?'shoal-roundabout':festivals?'harbour-lyre':recovery?'quayside-bailing-wheel':weather?'double-cone-hoist':habitats?'spearbill-heron':wildlife?'cliff-puffin':reliefs?'twins-tombolo':landforms?'kingshollow-saddle':expeditions?'coast-mapping-wheel':frontiers?'harbour-diopter':headworks?'balance-beam-footbridge':waterworks?'forked-brine-float':waybills?'dune-sail-trike':overland?'salt-litter-cart':headwaters?'plait-bast-comb':extraction?'fennec-salt-hods':guilds?'kickwheel-potter':workshops?'alder-flaking-horse':assembly?'articles-pennant':commons?'towpath-call-bell':quarters?'cooper-yard-lodging':hearths?'ward-street-gallery':buyersQuay?'quay-bid-fan':marketDay?'salt-sample-counter':husbandry?'grist-hopper':farmstead?'winnowing-team':soundings?'three-crowns-line':roadstead?'boarding-cutter':openwater?'astrolabe-command-barge':'sector-light'))
assert.equal(models.length,castleyard?26:completeShelf?30:parcelSpecimens?20:reliefs?30:landforms?20:expeditions?30:frontiers?20:headworks?28:waterworks?20:waybills?26:overland?20:headwaters?30:extraction?20:guilds?28:workshops?22:assembly?30:commons?20:quarters?28:hearths?22:buyersQuay?26:marketDay?20:husbandry?27:farmstead?19:soundings?26:roadstead?20:openwater?24:22)
assert.ok(hero)
mkdirSync(out,{recursive:true})

const f=fixture({legacy:false})
let browser
try{
  f.migrate()
  f.sql.exec(readFileSync('dist/.openai/drizzle/0004_harbour_register.sql','utf8'))
  Object.assign(f.env,{CROWNREACH_HARBOUR_REGISTER:'enabled',CROWNREACH_DEVELOPER_SUBJECTS:'pilot-maker'})
  const maker=captain(f),viewer=captain(f)
  await maker.login('pilot-maker')
  await viewer.login('pilot-viewer')
  assert.equal((await viewer.request('/found',{name:'Channel pilot',path:'merchant',mooring:0})).status,201)
  const list=await (await maker.request('/catalog/miniatures')).json()
  const actual=list.filter(model=>model.collection===pack)
  assert.deepEqual(actual.map(m=>m.id).sort(),models.map(m=>m.id).sort())
  const civic=list.filter(model=>model.primaryPack==='civic-services-governance')
  if(commons){
    assert.equal(civic.length,50)
    for(const old of JSON.parse(readFileSync('art/fieldworks-15/manifest.json')).models){
      const row=civic.find(model=>model.id===old.id)
      assert.equal(row.sha256,old.sha256)
      assert.equal(row.iconSha256,old.iconSha256)
    }
  }
  const housing=list.filter(model=>model.primaryPack==='towns-housing')
  if(hearths){
    assert.equal(housing.length,50)
    const oldHousing=JSON.parse(readFileSync('art/fieldworks-13/manifest.json')).models
    for(const row of oldHousing){
      const retained=housing.find(item=>item.id===row.id)
      assert.equal(retained.sha256,row.sha256);assert.equal(retained.iconSha256,row.iconSha256)
    }
  }
  const farming=list.filter(model=>model.primaryPack==='farming-husbandry')
  const commerce=list.filter(model=>model.primaryPack==='commerce-markets')
  if(commercePack){
    assert.equal(commerce.length,50)
    assert.equal(new Set(commerce.map(m=>m.sha256)).size,50)
    const baseline=JSON.parse(readFileSync('art/fieldworks-12/baseline.json'))
    for(const pair of baseline.pairs){
      const before=commerce.find(row=>row.id===pair.id)
      assert.equal(before.sha256,pair.model);assert.equal(before.iconSha256,pair.icon)
    }
  }
  if(husbandry){
    assert.equal(farming.length,50)
    assert.equal(new Set(farming.map(model=>model.icon)).size,50)
    assert.equal(new Set(farming.map(model=>model.sha256)).size,50)
  }
  const geometry=new Set()
  const crafts=list.filter(model=>model.primaryPack==='crafting-industry')
  if(guilds){
    assert.equal(crafts.length,50)
    assert.equal(new Set(crafts.map(m=>m.iconSha256)).size,50)
    const unsigned=captain(f),protectedHero=actual.find(m=>m.id===hero.id)
    for(const url of ['/catalog','/catalog/miniatures',protectedHero.original,protectedHero.thumb]){
      assert.equal((await unsigned.request(url)).status,401)
    }
    const old=JSON.parse(readFileSync('art/fieldworks-17/manifest.json')).models
    for(const m of old){
      const kept=crafts.find(item=>item.id===m.id)
      assert.equal(kept.sha256,m.sha256);assert.equal(kept.iconSha256,m.iconSha256)
    }
  }
  const woods=list.filter(m=>m.primaryPack==='mining-quarrying-forestry')
  if(headwaters)assert.equal(woods.length,50)
  const logistics=list.filter(m=>m.primaryPack==='overland-logistics')
  if(waybills){
    const prior=[]
    for(const [source,count] of [['fieldworks-04',4],['fieldworks-21',20]]){
      const retained=JSON.parse(readFileSync('art/'+source+'/manifest.json')).models.filter(m=>m.primaryPack==='overland-logistics')
      assert.equal(retained.length,count)
      prior.push(...retained)
    }
    assert.equal(logistics.length,50)
    const expected=[...prior,...models]
    assert.deepEqual(logistics.map(m=>m.id).sort(),expected.map(m=>m.id).sort())
    for(const m of expected){
      const row=logistics.find(item=>item.id===m.id)
      assert.equal(row.sha256,m.sha256)
      assert.equal(row.iconSha256,m.iconSha256)
    }
    const unsigned=captain(f)
    const pick=actual.find(m=>m.id===hero.id)
    for(const path of ['/catalog','/catalog/miniatures',pick.original,pick.thumb])assert.equal((await unsigned.request(path)).status,401)
  }
  const engineering=list.filter(m=>m.primaryPack==='civil-waterworks')
  if(headworks){
    const previous=['04','23'].flatMap(n=>JSON.parse(readFileSync('art/fieldworks-'+n+'/manifest.json')).models.filter(m=>m.primaryPack==='civil-waterworks'))
    assert.equal(previous.length,22);assert.equal(engineering.length,50)
    for(const m of [...previous,...models]){
      const kept=engineering.find(k=>k.id===m.id)
      assert.equal(kept.sha256,m.sha256);assert.equal(kept.iconSha256,m.iconSha256)
    }
  }
  const frontierShelf=list.filter(m=>m.primaryPack==='exploration-diplomacy-frontiers')
  if(expeditions){
    assert.equal(frontierShelf.length,50)
    const opening=JSON.parse(readFileSync('art/fieldworks-25/manifest.json')).models
    for(const m of [...opening,...models]){
      const row=frontierShelf.find(r=>r.id===m.id)
      assert.equal(row.sha256,m.sha256)
      assert.equal(row.iconSha256,m.iconSha256)
    }
  }
  const terrainShelf=list.filter(m=>m.primaryPack==='terrain-landmarks')
  if(reliefs)assert.equal(terrainShelf.length,50)
  const parcelShelf=list.filter(m=>m.primaryPack===specimenCategory)
  if(completeShelf){
    assert.equal(parcelShelf.length,50)
    const historic=JSON.parse(readFileSync('art/'+(castleyard?'fieldworks-35':traditions?'fieldworks-33':recovery?'fieldworks-31':'fieldworks-29')+'/manifest.json')).models
    if(castleyard)historic.push(...JSON.parse(readFileSync('art/fieldworks-03/manifest.json')).models.filter(m=>m.primaryPack===specimenCategory))
    for(const m of historic){
      const retained=parcelShelf.find(row=>row.id===m.id)
      assert.equal(retained.sha256,m.sha256)
      assert.equal(retained.iconSha256,m.iconSha256)
    }
  }
  const checkedModels=completeShelf?parcelShelf:reliefs?terrainShelf:expeditions?frontierShelf:headworks?engineering:waybills?logistics:headwaters?woods:guilds?crafts:assembly?civic:quarters?housing:models
  for(const m of checkedModels){
    assert.equal(m.primaryPack,parcelSpecimens?specimenCategory:landforms?'terrain-landmarks':frontiers?'exploration-diplomacy-frontiers':waterworks?'civil-waterworks':overland?'overland-logistics':extraction?'mining-quarrying-forestry':workshops?'crafting-industry':commons?'civic-services-governance':hearths?'towns-housing':commercePack?'commerce-markets':(farmstead||husbandry)?'farming-husbandry':'naval-harbors')
    const record=list.find(row=>row.id===m.id)
    for(const [url,type,digest] of [[record.original,'model/gltf-binary',m.sha256],[record.thumb,'image/svg+xml',m.iconSha256]]){
      const res=await maker.request(url)
      assert.equal(res.status,200)
      assert.equal(res.headers.get('Content-Type').split(';')[0],type)
      const bytes=new Uint8Array(await res.arrayBuffer())
      assert.equal(createHash('sha256').update(bytes).digest('hex'),digest)
      assert.equal((await viewer.request(url)).status,403)
      if(url===record.original){
        const mesh=readMiniature(bytes)
        assert.equal(mesh.triangles,m.triangles)
        assert.equal(mesh.parts.length,1)
        geometry.add(createHash('sha256').update(Buffer.from(mesh.parts[0].position.buffer)).digest('hex'))
        assert.ok(Math.abs(mesh.bounds[0][1])<.0001)
      }
    }
  }
  assert.equal(geometry.size,checkedModels.length,'Every mesh has different positions before paint')
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args:['--disable-background-networking','--disable-sync','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
  async function session(user,width){
    const ctx=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block',hasTouch:width===390,reducedMotion:'reduce'})
    const requests=[],errors=[]
    await ctx.route('**/*',async route=>{
      const url=new URL(route.request().url())
      assert.equal(url.origin,origin)
      assert.equal(route.request().method(),'GET')
      requests.push(url.pathname)
      const res=await user.request(url.pathname+url.search)
      await route.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:Buffer.from(await res.arrayBuffer())})
    })
    if(soundings||parcelSpecimens)await ctx.addInitScript(observeBoard)
    const page=await ctx.newPage()
    page.on('pageerror',e=>errors.push(e.message))
    return {ctx,page,requests,errors}
  }
  const player=await session(viewer,390)
  await player.page.goto(origin+'/')
  await player.page.waitForFunction(()=>Number(document.querySelector('#coast-canvas')?.dataset.draws)>0)
  assert.deepEqual(player.requests.filter(path=>path.startsWith('/catalog')||path.endsWith('.glb')),[])
  assert.ok(player.requests.includes('/world-assets/landing-pieces.js'))
  if(guilds)assert.ok(player.requests.includes('/world-assets/alder-flaking-horse.js'))
  assert.equal((await viewer.request('/catalog')).status,403)
  if(roadstead){
    const own=await (await viewer.request('/state')).json()
    const berth=own.me.mooring??own.me.home
    assert.ok(own.relief && !own.relief.cargo)
    const before=f.sql.prepare('SELECT state FROM crw_sea').get().state
    let vertices=0
    drawBoardingCutter({tri(){vertices+=3}})
    await player.page.addInitScript(count=>{
      const gl=WebGL2RenderingContext.prototype,original=gl.drawArrays
      gl.drawArrays=function(mode,start,n){
        if(n===count&&mode===this.TRIANGLES&&this.getParameter(this.FRAMEBUFFER_BINDING)===null)window.boardingDrawn=true
        return original.call(this,mode,start,n)
      }
    },vertices)
    for(const width of [390,1120]){
      await player.page.setViewportSize({width,height:width===390?844:740})
      await player.page.reload()
      await player.page.locator('.bridge-ready').waitFor()
      await player.page.waitForFunction(()=>Number(document.querySelector('#coast-canvas')?.dataset.draws)>0)
      const use=async locator=>width===390?locator.tap():locator.press('Enter')
      const toggle=player.page.locator('#deck-view')
      await use(toggle)
      await player.page.getByLabel('Select a place on the strategic map').selectOption('tile-'+berth)
      await use(toggle)
      await use(player.page.locator('#deck-close'))
      const pin=player.page.getByRole('button',{name:'Inspect harbour cutter',exact:true})
      // On a narrow close view, the mooring can be just beyond the harbour itself.
      for(let step=0;step<4&&!await pin.isVisible();step++){
        await use(player.page.locator('#deck-minus'))
        await player.page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
      }
      await pin.waitFor({timeout:5000});await use(pin)
      await player.page.waitForFunction(()=>window.boardingDrawn===true)
      assert.equal(await player.page.locator('#deck-caption').textContent(),'Packet charter')
      assert.equal(await player.page.locator('#deck-name').textContent(),'Relief sailings')
      const sheltered=player.page.getByRole('button',{name:'Choose sheltered course'})
      await use(sheltered)
      assert.equal(await sheltered.getAttribute('aria-pressed'),'true')
      if(width===1120)await player.page.screenshot({path:out+'/moored-cutter.png'})
    }
    assert.equal(f.sql.prepare('SELECT state FROM crw_sea').get().state,before)
    console.log('Boarding cutter: actual idle hull selected at berth '+berth+', '+vertices/3+' triangles, 390px touch and desktop keyboard, zero writes.')
  }
  await player.page.setViewportSize({width:1120,height:740})
  await player.page.locator('#deck-view').press('Enter')
  const map=player.page.getByLabel('Select a place on the strategic map')
  await map.selectOption('tile-8')
  assert.match(await map.locator('option:checked').textContent(),/Galehaven/)
  await player.page.locator('#deck-view').press('Enter')
  if(parcelSpecimens||landforms||expeditions)assert.match(await player.page.locator('#deck-name').innerText(),/Galehaven/)
  await player.page.locator('#deck-close').press('Enter')
  await player.page.waitForFunction(()=>Number(document.querySelector('#coast-canvas')?.dataset.draws)>0)
  await player.page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
  assert.ok(player.requests.includes('/world-assets/pilotage-light.js'))
  assert.ok(!player.requests.some(path=>path.startsWith('/catalog/')))
  if(!openwater)await player.page.screenshot({path:out+'/gameplay-1120.png'})
  assert.deepEqual(player.errors,[])
  await player.ctx.close()
  const snapshot=()=>f.sql.prepare('SELECT state FROM crw_sea').all()
  const before=snapshot()
  for(const width of [1180,390]){
    const {ctx,page,requests,errors}=await session(maker,width)
    await page.goto(origin+'/catalog')
    await page.locator('#art-cabinet').waitFor()
    if(openwater){
      await page.locator('#mark-picker summary').press('Enter')
      await page.locator('#mark-filter').fill(hero.name)
      const choice=page.getByRole('button',{name:'Use '+hero.name+' mark',exact:true})
      if(width===390)await choice.tap()
      else await choice.press('Enter')
      assert.equal(await page.locator('#mark-name').textContent(),hero.name)
      assert.ok(await page.locator('#mark-picker summary').evaluate(el=>el===document.activeElement))
      await page.reload()
      await page.locator('#art-cabinet').waitFor()
      assert.notEqual(await page.locator('#mark-name').textContent(),hero.name)
    }
    const search=page.locator('#asset-search')
    const portraits=[]
    const fleetFilter=page.locator('#asset-filter')
    if(waybills||guilds){
      // Each expansion is deliberate. The final two rows stay off the page
      // until requested, including their private thumbnail fetches.
      await fleetFilter.selectOption(waybills?'pack-overland-logistics':'pack-crafting-industry')
      assert.equal(await page.locator('#asset-grid figure').count(),24)
      const grid=page.locator('#asset-grid')
      await grid.locator('figure').first().scrollIntoViewIfNeeded()
      await page.waitForFunction(()=>document.querySelector('#asset-grid img')?.naturalWidth>0)
      if(width===390){
        const offscreen=await grid.locator('img:not([src])').count()
        assert.ok(offscreen>0&&offscreen<24,'The first page should request only visible thumbnails')
        console.log('390px '+(waybills?'logistics':'workshop')+' first page: '+(24-offscreen)+' thumbnails requested, '+offscreen+' deferred')
      }
      const more=n=>page.getByRole('button',{name:'Show '+n+' more assets',exact:true})
      for(const [next,shown] of [[24,48],[2,50]]){
        const control=more(next)
        if(width===390)await control.tap();else await control.press('Enter')
        assert.equal(await page.locator('#asset-grid figure').count(),shown)
      }
      const ids=await page.locator('#asset-grid a[aria-label^="Preview"]').evaluateAll(links=>links.map(a=>new URL(a.href).searchParams.get('original')))
      assert.deepEqual(ids.sort(),(waybills?logistics:crafts).map(m=>m.id).sort())
      await fleetFilter.selectOption('')
    }
    const fleetIds=new Set()
    for(const [fleet,count] of Object.entries({combat:26,fishing:20,transport:26,utility:12,harbor:26})){
      await fleetFilter.selectOption('fleet-'+fleet)
      if(count>24)await page.getByRole('button',{name:'Show '+(count-24)+' more assets',exact:true}).click()
      const routes=await page.getByRole('link',{name:/^Preview .* on board$/}).evaluateAll(links=>links.map(link=>new URL(link.href).searchParams.get('original')))
      assert.equal(routes.length,count)
      for(const id of routes){assert.ok(id&&!fleetIds.has(id),fleet+' / '+id);fleetIds.add(id)}
    }
    await fleetFilter.selectOption('')
    await search.fill(soundings?'ship of the line':hero.name)
    assert.equal(await page.locator('#asset-grid figure').count(),1)
    await page.locator('#art-cabinet').evaluate(c=>c.scrollIntoView({block:'start'}))
    await page.waitForFunction(()=>document.querySelector('#asset-grid img')?.naturalWidth>0)
    if((parcelSpecimens||landforms||frontiers||waterworks||waybills) && width===1180){
      await fleetFilter.selectOption(parcelSpecimens?'pack-'+specimenCategory:landforms?'pack-terrain-landmarks':frontiers?'pack-exploration-diplomacy-frontiers':waterworks?'pack-civil-waterworks':'pack-overland-logistics')
      await search.fill(pack)
      await page.waitForFunction(()=>[...document.querySelectorAll('#asset-grid img')].slice(0,4).every(img=>img.naturalWidth>0))
      await page.screenshot({path:out+'/editor-desktop.png'})
    }
    if(width===390){
      await search.fill('')
      if(parcelSpecimens){
        await fleetFilter.selectOption('pack-'+specimenCategory)
        if(completeShelf){
          await page.getByRole('button',{name:'Show 24 more assets',exact:true}).tap()
          await page.getByRole('button',{name:'Show 2 more assets',exact:true}).tap()
          assert.equal(await page.locator('#asset-grid figure').count(),50)
        }
        await search.fill(pack)
        if(completeShelf)await page.getByRole('button',{name:'Show '+(models.length-24)+' more assets',exact:true}).tap()
        assert.equal(await page.locator('#asset-grid figure').count(),models.length)
      }else if(landforms){
        await fleetFilter.selectOption('pack-terrain-landmarks')
        for(let shown=24;shown<terrainShelf.length;shown+=24){
          const n=Math.min(24,terrainShelf.length-shown)
          await page.getByRole('button',{name:'Show '+n+' more assets',exact:true}).tap()
        }
        assert.equal(await page.locator('#asset-grid figure').count(),terrainShelf.length)
        await search.fill(pack)
        if(reliefs)await page.getByRole('button',{name:'Show 6 more assets',exact:true}).tap()
        assert.equal(await page.locator('#asset-grid figure').count(),models.length)
      }else if(frontiers){
        await fleetFilter.selectOption('pack-exploration-diplomacy-frontiers')
        for(let shown=24;shown<frontierShelf.length;shown+=24){
          const next=Math.min(24,frontierShelf.length-shown)
          await page.getByRole('button',{name:'Show '+next+' more assets',exact:true}).tap()
        }
        assert.equal(await page.locator('#asset-grid figure').count(),frontierShelf.length)
        await search.fill(pack)
        if(models.length>24)await page.getByRole('button',{name:'Show '+(models.length-24)+' more assets',exact:true}).tap()
        assert.equal(await page.locator('#asset-grid figure').count(),models.length)
      }else if(waterworks){
        await fleetFilter.selectOption('pack-civil-waterworks')
        for(let shown=24;shown<engineering.length;shown+=24){
          const n=Math.min(24,engineering.length-shown)
          await page.getByRole('button',{name:'Show '+n+' more assets',exact:true}).tap()
        }
        assert.equal(await page.locator('#asset-grid figure').count(),engineering.length)
        await search.fill(pack)
        if(headworks)await page.getByRole('button',{name:'Show 4 more assets',exact:true}).tap()
        assert.equal(await page.locator('#asset-grid figure').count(),models.length)
      }else if(overland||workshops||extraction){
        await fleetFilter.selectOption(overland?'pack-overland-logistics':extraction?'pack-mining-quarrying-forestry':'pack-crafting-industry')
        if(overland&&!waybills){
          const linked=await page.locator('#asset-grid a[aria-label^="Preview"]').evaluateAll(links=>links.map(link=>new URL(link.href).searchParams.get('original')))
          const prior=['quay-barrow','hamper-yoke','runner-sledge','parcel-sling']
          assert.deepEqual(linked.sort(),[...models.map(row=>row.id),...prior].sort())
        }
        await search.fill(pack)
        if(models.length>24)await page.getByRole('button',{name:'Show '+(models.length-24)+' more assets',exact:true}).tap()
        assert.equal(await page.locator('#asset-grid figure').count(),models.length)
        const paths=await page.locator('#asset-grid a[aria-label^="Preview"]').evaluateAll(links=>links.map(link=>new URL(link.href).searchParams.get('original')))
        assert.deepEqual(paths.sort(),models.map(row=>row.id).sort())
      }else if(commons){
        await fleetFilter.selectOption('pack-civic-services-governance')
        for(const count of [24,2])await page.getByRole('button',{name:'Show '+count+' more assets',exact:true}).tap()
        const paths=await page.locator('#asset-grid a[aria-label^="Preview"]').evaluateAll(links=>links.map(link=>new URL(link.href).searchParams.get('original')))
        assert.deepEqual(paths.sort(),civic.map(row=>row.id).sort())
        await search.fill(pack)
      }else if(hearths){
        await fleetFilter.selectOption('pack-towns-housing')
        for(const count of [24,2])await page.getByRole('button',{name:'Show '+count+' more assets',exact:true}).tap()
        const paths=await page.locator('#asset-grid a[aria-label^="Preview"]').evaluateAll(links=>links.map(link=>new URL(link.href).searchParams.get('original')))
        assert.deepEqual(paths.sort(),housing.map(row=>row.id).sort())
        await search.fill(pack)
      }else if(commercePack){
        await fleetFilter.selectOption('pack-commerce-markets')
        assert.equal(await page.locator('#asset-grid figure').count(),24)
        await page.getByRole('button',{name:'Show 24 more assets',exact:true}).tap()
        await page.getByRole('button',{name:'Show 2 more assets',exact:true}).tap()
        const listed=await page.locator('#asset-grid a[aria-label^="Preview"]').evaluateAll(links=>links.map(link=>new URL(link.href).searchParams.get('original')))
        assert.deepEqual(listed.sort(),commerce.map(m=>m.id).sort())
        await search.fill(pack)
        if(models.length>24)await page.getByRole('button',{name:'Show '+(models.length-24)+' more assets',exact:true}).tap()
        assert.equal(await page.locator('#asset-grid figure').count(),models.length)
      }else if(husbandry){
        await fleetFilter.selectOption('pack-farming-husbandry')
        assert.equal(await page.locator('#asset-grid figure').count(),24)
        await page.getByRole('button',{name:'Show 24 more assets',exact:true}).tap()
        await page.getByRole('button',{name:'Show 2 more assets',exact:true}).tap()
        const listed=await page.locator('#asset-grid a[aria-label^="Preview"]').evaluateAll(links=>links.map(link=>new URL(link.href).searchParams.get('original')))
        assert.deepEqual(listed.sort(),farming.map(model=>model.id).sort())
        await search.fill('fieldworks-10')
        assert.equal(await page.locator('#asset-grid figure').count(),24)
        await page.getByRole('button',{name:'Show 3 more assets',exact:true}).tap()
        assert.equal(await page.locator('#asset-grid figure').count(),27)
      }else if(farmstead){
        await search.fill('farmstead')
        await fleetFilter.selectOption('animal')
        assert.equal(await page.locator('#asset-grid figure').count(),3)
        await fleetFilter.selectOption('')
        await search.fill('farmstead')
        assert.equal(await page.locator('#asset-grid figure').count(),models.length)
      }else{
        await fleetFilter.selectOption(roadstead?'fleet-utility':'fleet-transport')
        assert.equal(await page.locator('#asset-grid figure').count(),roadstead?12:24)
        if(soundings){
          await search.fill('Soundings')
          assert.equal(await page.locator('#asset-grid figure').count(),10)
        }
      }
      await page.locator('#art-cabinet').evaluate(c=>c.scrollIntoView({block:'start'}))
      await page.waitForFunction(()=>[...document.querySelectorAll('#asset-grid img')].slice(0,4).every(img=>img.naturalWidth>0))
      await page.screenshot({path:out+'/editor-390.png'})
      const sizes=await page.evaluate(async ids=>{
        const {markSvg,markIds}=await import('/world-assets/item-marks.js')
        const output=[]
        for(const size of [24,32]){
          const fingerprints=new Set(), masks=new Set()
          let leastInk=size*size
          for(const id of ids){
            if(!markIds.includes(id))throw Error('Unregistered mark '+id)
            const svg=markSvg(id).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ')
            const img=new Image()
            img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
            await img.decode()
            const c=document.createElement('canvas')
            c.width=c.height=size
            const graphics=c.getContext('2d')
            graphics.drawImage(img,0,0,size,size)
            const rgba=graphics.getImageData(0,0,size,size).data
            const ink=rgba.filter((component,index)=>index%4===3&&component>128).length
            if(ink<size*size*.08)throw Error('Sparse mark '+id)
            leastInk=Math.min(ink,leastInk)
            let mask=''
            for(let i=3;i<rgba.length;i+=4)mask+=rgba[i]>128?'1':'0'
            masks.add(mask)
            fingerprints.add(c.toDataURL())
          }
          output.push({size,unique:fingerprints.size,shapeMasks:masks.size,leastInk})
        }
        return output
      },(completeShelf?parcelShelf:reliefs?terrainShelf:expeditions?frontierShelf:headworks?engineering:waybills?logistics:headwaters?woods:guilds?crafts:assembly?civic:hearths?housing:commercePack?commerce:husbandry?farming:models).map(m=>m.icon))
      const expectedMarks=completeShelf?50:reliefs?50:expeditions?50:headworks?50:waybills?50:headwaters?50:guilds?50:assembly?50:hearths?50:commercePack?50:husbandry?50:models.length
      assert.deepEqual(sizes.map(sample=>sample.unique),[expectedMarks,expectedMarks])
      if(openwater){
        assert.ok(sizes.every(sample=>sample.shapeMasks===expectedMarks),'Check for duplicate mark silhouettes')
        console.log('Icon raster results',JSON.stringify(sizes))
        if(parcelSpecimens||landforms||frontiers||waterworks||overland||extraction||workshops||commons||buyersQuay||hearths){
          const sheet=await page.evaluate(async ({rows,title})=>{
            const {markSvg}=await import('/world-assets/item-marks.js')
            const canvas=document.createElement('canvas');canvas.width=1100;canvas.height=86+60*Math.ceil(rows.length/5)
            const g=canvas.getContext('2d')
            g.fillStyle='#f0ebdd';g.fillRect(0,0,canvas.width,canvas.height)
            g.fillStyle='#24443f';g.font='27px Georgia';g.fillText('Crownreach  /  '+title,22,36)
            g.font='14px system-ui';g.fillText(rows.length+' original marks at inventory size, 24 and 32 pixels',22,61)
            for(const [i,m] of rows.entries()){
              const x=22+(i%5)*214,y=80+Math.floor(i/5)*60
              const image=new Image()
              image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(markSvg(m.icon).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '))
              await image.decode()
              g.drawImage(image,x,y+8,24,24);g.drawImage(image,x+34,y,32,32)
              g.font='14px Georgia';g.fillText(m.name,x,y+49)
            }
            return canvas.toDataURL('image/png').split(',')[1]
          },{rows:(completeShelf?parcelShelf:reliefs?terrainShelf:expeditions?frontierShelf:headworks?engineering:waybills?logistics:(parcelSpecimens||landforms||frontiers||waterworks||overland)?models:headwaters?woods:extraction?models:guilds?crafts:workshops?models:assembly?civic:commons?models:hearths?housing:commerce).map(({name,icon})=>({name,icon})).sort((a,b)=>a.name.localeCompare(b.name)),title:watchyard?'Land military and fortifications':festivals?'Culture, faith and festivals':weather?'Weather, disasters and recovery':wildlife?'Flora and wildlife':landforms?'Terrain and landmarks':frontiers?'Exploration, diplomacy and frontiers':waterworks?'Civil engineering and waterworks':overland?'Overland transport and logistics':extraction?'Mining, quarrying and forestry':workshops?'Crafting and industry':commons?'Civic services and governance':hearths?'Towns and Housing':'Commerce and Markets'})
          writeFileSync(out+(castleyard?'/castleyard-marks.png':watchyard?'/watchyard-marks.png':festivals?'/festival-marks.png':weather?'/weather-marks.png':wildlife?'/wildlife-marks.png':landforms?'/landform-marks.png':frontiers?'/frontier-marks.png':waterworks?'/waterworks-marks.png':overland?'/logistics-marks.png':extraction?'/extraction-marks.png':workshops?'/workshop-marks.png':commons?'/civic-marks.png':hearths?'/housing-marks.png':'/commerce-marks.png'),Buffer.from(sheet,'base64'))
        }
      }
    }
    await fleetFilter.selectOption('')
    await search.fill(soundings?'ship of the line':hero.name)
    const show=page.getByRole('link',{name:'Preview '+hero.name+' on board',exact:true})
    if(width===390)await show.tap()
    else await show.press('Enter')
    const annotation=page.locator('#catalog-proof[data-preview]')
    await annotation.waitFor()
    const mesh=JSON.parse(await annotation.getAttribute('data-preview'))
    assert.equal(mesh.meshes,1)
    assert.equal(mesh.scale,1)
    assert.equal(mesh.parcel,openwater&&!landPack?8:35)
    assert.equal(mesh.afloat,openwater&&!landPack)
    assert.ok(page.url().endsWith('?original='+hero.id))
    assert.deepEqual(requests.filter(path=>path.startsWith('/catalog/originals/')),['/catalog/originals/'+hero.id+'.glb'])
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    if(soundings&&width===1180)portraits.push(await boardPortrait(page,hero,out))
    if(width===1180)await page.screenshot({path:out+'/board-desktop.png'})
    if((parcelSpecimens||frontiers||waybills||waterworks)&&width===390)await page.screenshot({path:out+'/board-390.png'})
    if(parcelSpecimens)await checkWildlifeParcel(page,hero,width)
    if(watchyard){
      await page.locator('#deck-close').press('Enter')
      const neighbor=await page.evaluate(async()=>{
        const {geography,hexRadius}=await import('/world-assets/coast-mesh.js')
        const {Vector3,Raycaster}=await import('/world-assets/three.module.min.js')
        const {camera,canvas,scene}=window.proofScene
        const rect=canvas.getBoundingClientRect(),ray=new Raycaster()
        const parcel=Number(JSON.parse(document.querySelector('#catalog-proof').dataset.preview).parcel)
        const center=geography[parcel]
        for(const [id,p] of geography.entries()){
          const distance=Math.hypot(center.x-p.x,center.z-p.z)
          if(id===parcel||distance>hexRadius*1.8)continue
          for(const offset of [-.23,0,.23]){
            const point=new Vector3(p.x+offset,p.y,p.z+.2).project(camera)
            const x=rect.left+(point.x+1)*rect.width/2,y=rect.top+(1-point.y)*rect.height/2
            if(document.elementFromPoint(x,y)!==canvas)continue
            ray.setFromCamera(point,camera)
            const hits=ray.intersectObjects(scene.children,true)
            const first=hits.find(h=>h.object.isMesh&&h.object.visible&&h.object.material?.depthWrite)
            if(first?.object.userData.tiles?.[first.faceIndex]===id)return {id,x,y}
          }
        }
      })
      assert.ok(neighbor,'A neighboring ground tile must be visible beside the '+hero.name)
      if(width===390)await page.touchscreen.tap(neighbor.x,neighbor.y)
      else await page.mouse.click(neighbor.x,neighbor.y)
      await page.locator('#deck-view').press('Enter')
      assert.equal(await page.getByLabel('Select a place on the strategic map').inputValue(),'tile-'+neighbor.id)
      await page.locator('#deck-view').press('Enter')
      console.log('Selected adjacent parcel',width,neighbor.id)
    }
    await annotation.click()
    await page.locator('#art-cabinet').waitFor()
    const samples=castleyard?['sandstone-lion-seat','moth-wing-awning','aurora-pennon-arch']:watchyard?['sunstep-yard-gate','sling-cot-bay','owl-gate-finial']:traditions?['shadow-disc-theatre','stilt-dancer','midnight-lantern-house']:festivals?['split-sun-door','vine-swing-portal','ice-light-window']:recovery?['clay-drip-tree','flood-loft-ladder','snowblind-refuge-porch']:weather?['sirocco-veil-bench','raft-seed-vault','snow-crust-roller']:habitats?['scimitar-oryx','stiltroot-mangrove','ice-edge-walrus']:wildlife?['dune-jerboa','rainbell-pitchers','tundra-muskox']:reliefs?['star-dune','travertine-ladder','dark-nunatak']:landforms?['wind-table','karst-needles','windlip-cornice']:expeditions?['dune-gradient-frame','rain-story-screen','winter-treaty-pair']:frontiers?['window-cairn','river-knot-chart','polar-sky-fan']:headworks?['dew-mesh-trap','twin-float-boardwalk','raised-thaw-tank']:waterworks?['tide-flap-outfall','canopy-rainhead','snowmelt-butterfly']:waybills?['quay-barrow','salt-litter-cart','yoked-marsh-buffalo','wagon-axle-jack','blizzard-handline-guide']:overland?['gorge-transfer-chair','jar-train-camel','stove-cabin-sleigh']:headwaters?['mica-fan-cut','peat-bank','stone-splitter']:extraction?['pollard-stool','frost-vein-adit','rattan-gatherer']:guilds?['alder-flaking-horse','treadle-spinning-wheel','organ-pipe-voicing-chest']:workshops?['snowshoe-lacer','papermakers-deckle-vat']:assembly?['charter-handpress','borough-poll-booth']:commons?['reed-slate-school','water-share-clepsydra']:quarters?['sledwright-through-house','cliff-pocket-village']:hearths?['snowbridge-tenements','floodstep-stilt-home','ward-doorstone']:buyersQuay?['crescent-bid-steps','egg-candling-lamp']:marketDay?['fish-auction-caller','ice-fish-slab']:husbandry?['fell-ram','goblet-vine']:farmstead?['threshing-ring','grain-sidecart','crag-goat']:soundings?(width===390?['wren-sloop','cord-cradle-canoe']:['needle-bow-frigate','wren-sloop','stockfish-rack-smack','cord-cradle-canoe']):roadstead?(width===390?['leadline-surveyor']:['baldachin-muster-ark','ribbonweed-rake','high-quay-stair-ferry']):openwater?(width===390?['salt-sling-lighter']:['fanwing-coastguard','reed-fishwheel','salt-sling-lighter']):width===390?['awning-ferry']:['tideward-escort','lift-net-catamaran','awning-ferry','paddle-tug','channel-buoy']
    for(const id of samples){
      const model=checkedModels.find(m=>m.id===id)
      if(!landPack)await fleetFilter.selectOption('fleet-'+model.subfleet)
      const hullClass=soundings&&({'wren-sloop':'sloop','needle-bow-frigate':'frigate'})[id]
      await search.fill(hullClass||model.name)
      const preview=page.getByRole('link',{name:'Preview '+model.name+' on board',exact:true})
      if(width===390)await preview.tap()
      else await preview.press('Enter')
      await annotation.waitFor()
      const specimen=JSON.parse(await annotation.getAttribute('data-preview'))
      assert.equal(specimen.meshes,1)
      const afloat=model.kind==='vehicle'&&model.primaryPack==='naval-harbors'
      assert.equal(specimen.afloat,afloat)
      assert.equal(specimen.parcel,afloat?8:35)
      if(watchyard||festivals||weather||(habitats&&id==='stiltroot-mangrove')){
        // The specimen loads before its camera finishes approaching the parcel.
        // Establish the close bound using normal controls, then compare actual spans.
        const activate = id => width===390 ? page.locator(id).tap() : page.locator(id).press('Enter')
        for(let step=0;step<4;step++)await activate('#deck-plus')
        await page.waitForFunction(()=>Math.abs(window.proofScene.camera.top-1.6)<.005)
        await activate('#deck-minus')
        await activate('#deck-minus')
        await activate('#deck-minus')
        await page.waitForFunction(()=>Math.abs(window.proofScene.camera.top-1.6*1.42**3)<.01)
        await page.screenshot({path:out+'/district-'+((watchyard||festivals||weather)?id+'-':'')+width+'.png'})
        await checkWildlifeParcel(page,model,width)
      }
      if(soundings&&width===1180&&['needle-bow-frigate','wren-sloop'].includes(id))portraits.push(await boardPortrait(page,model,out))
      if(afloat)assert.ok(Math.abs(specimen.position[1])<.03)
      assert.ok(page.url().endsWith('?original='+id))
      if(width===1180&&id===(openwater?'salt-sling-lighter':'awning-ferry'))await page.screenshot({path:out+'/ship-preview.png'})
      await annotation.click()
      await page.locator('#art-cabinet').waitFor()
    }
    assert.deepEqual(requests.filter(path=>path.startsWith('/catalog/originals/')),[hero.id,...samples].map(id=>'/catalog/originals/'+id+'.glb'))
    if(portraits.length){assert.equal(portraits.length,3);console.log('Matched board poses',portraits);assert.ok(portraits.every(p=>Math.abs(p.span-portraits[0].span)<.0001))}
    assert.deepEqual(errors,[])
    await ctx.close()
  }
  assert.deepEqual(snapshot(),before)
  console.log('PASS '+checkedModels.length+' protected GLBs and SVGs matched digests. All models passed the board loader. All icons rasterized distinctly at 24 and 32 px. All five filters showed the expected records. Selected specimens opened on the correct parcels through desktop keyboard and narrow touch. Ordinary 3D loaded public freight geometry and zero catalog GLBs. No inspection writes.')
}finally{await browser?.close();f.close()}

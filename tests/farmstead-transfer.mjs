// Synthetic parish and existing market call. Use the actual fitting, allocation and packet resolvers.
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {fixture,captain,origin} from './fixtures/site-world.mjs'
import {observeBoard} from './fixtures/fleet-portraits.mjs'
import {build,distribute} from '../world/storehouses.mjs'
import {movePackets} from '../world/relief.mjs'
import {drawHarvestDray} from '../world/harvest-dray.js'

const f=fixture({legacy:false}),out=process.argv.includes('--husbandry')?'outputs/fieldworks-10':'outputs/fieldworks-09'
mkdirSync(out,{recursive:true})
let browser
try{
  f.migrate()
  const keeper=captain(f),carrier=captain(f)
  const view=async user=>(await user.request('/state')).json()
  const stored=()=>JSON.parse(f.sql.prepare('SELECT state FROM crw_sea').get().state)
  const stage=w=>f.sql.prepare('UPDATE crw_sea SET state=?, revision=revision+1').run(JSON.stringify(w))
  for(const [user,name] of [[keeper,'Croft Keeper'],[carrier,'Croft Carrier']]){
    await user.login(name)
    assert.equal((await user.request('/found',{name,path:'merchant',mooring:0})).status,201)
  }
  const owner=(await view(keeper)).me.seat,late=(await view(carrier)).me.seat
  const world=stored(),deadline=world.due,field=35,depot=36
  world.owners[field]=owner
  world.storehouses={[field]:{keeper:owner,tile:field,kind:'parish',stock:1,commissioned:world.tide}}
  stage(world)
  const fitting={type:'build',tile:field,fitting:'packet-mill'}
  const submit=async(user,tide,order)=>assert.equal((await user.request('/orders',{tide,order,policy:'harvest'})).status,200)
  await submit(keeper,world.tide,fitting)
  assert.equal((await view(carrier)).houses.sites[0].stock,undefined)
  assert.equal((await view(carrier)).houses.sites[0].mill,undefined)
  const beforeFitting=stored()
  const copy=stored(),crown=copy.kingdoms[owner],t=copy.tide+1,events=[],link=new Set((await view(keeper)).me.supplied)
  assert.ok(link.has(field))
  build(copy,crown,crown.order,crown.mooring,link,t,events)
  assert.equal(crown.buildNotice.cost,3)
  crown.order=null
  const unserved=structuredClone(copy)
  distribute(copy,new Map([[owner,{link}]]),t,events)
  assert.equal(copy.relief.stock[depot],1)
  assert.equal(copy.storehouses[field].stock,0)
  assert.equal(copy.storehouses[field].lastMilled,t)
  assert.ok(events.some(e=>e.kind==='packet-grist'&&e.depot===depot))
  unserved.relief.calls=[]
  distribute(unserved,new Map([[owner,{link}]]),t,[])
  assert.equal(unserved.relief.stock[depot],0)
  assert.equal(unserved.storehouses[field].stock,1)
  copy.tide=t;unserved.tide=t
  const count=loaded=>{let n=0;drawHarvestDray(()=>n++,loaded);return n}
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args:['--disable-background-networking','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
  for(const [width,user] of [[1120,keeper],[390,carrier]]){
    const ctx=await browser.newContext({viewport:{width,height:width===390?844:740},hasTouch:width===390,reducedMotion:'reduce',serviceWorkers:'block'})
    try{
      await ctx.addInitScript(observeBoard)
      const errors=[],requests=[]
      await ctx.route('**/*',async route=>{
        const url=new URL(route.request().url());assert.equal(url.origin,origin);assert.equal(route.request().method(),'GET')
        requests.push(url.pathname)
        const res=await user.request(url.pathname+url.search)
        await route.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:Buffer.from(await res.arrayBuffer())})
      })
      const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message))
      const act=loc=>width===390?loc.tap():loc.press('Enter')
      const samples=[]
      for(const state of (process.argv.includes('--husbandry')?[beforeFitting,unserved,copy]:[unserved,copy])){
        stage(state)
        const local=await view(user)
        assert.equal(local.houses.sites[0].stock,user===keeper?state.storehouses[field].stock:undefined)
        await page.goto(origin+'/')
        await page.locator('body.bridge-ready #coast-canvas:visible').waitFor()
        await act(page.locator('#deck-view'))
        await page.getByLabel('Select a place on the strategic map').selectOption('tile-35')
        await act(page.locator('#deck-view'))
        await page.locator('#mill-freight').waitFor({state:state===copy?'visible':'hidden'})
        await act(page.locator('#deck-close'))
        await act(page.locator('#deck-plus'))
        if(width>390)await act(page.locator('#deck-plus'))
        await page.waitForFunction(()=>window.proofScene?.scene.children.some(o=>o.userData.unit==='Granary'&&o.userData.tile===35))
        const info=await page.evaluate(()=>{
          const mesh=window.proofScene.scene.children.find(o=>o.userData.unit==='Granary'&&o.userData.tile===35)
          return {triangles:mesh.geometry.attributes.position.count/3,visible:mesh.visible}
        })
        assert.ok(info.visible);samples.push(info.triangles)
        const phase=state===beforeFitting?'parish-':state===copy?'mill-transfer-':'mill-idle-'
        await page.screenshot({path:out+'/'+phase+width+'.png'})
      }
      // The keeper also sees their one private stock measure in the unserved comparison.
      if(user===carrier)assert.equal(samples.at(-1)-samples.at(-2),count(true)-count(false))
      if(samples.length===3)assert.ok(samples[1]>samples[0],'Commissioned mill fitting must appear only after resolution')
      assert.deepEqual(errors,[]);assert.deepEqual(requests.filter(p=>p.startsWith('/catalog')||p.endsWith('.glb')),[])
      console.log(width,'px granary triangles in tested phase order:',samples)
    }finally{await ctx.close()}
  }
  const q=(await view(carrier)).relief.quotes.find(q=>q.from===depot&&!q.barred)
  assert.ok(q)
  await submit(carrier,t,{type:'packet',from:q.from,course:q.course,call:q.call})
  const booked=stored()
  assert.equal((await view(keeper)).kingdoms[late].order,undefined)
  const crowns=booked.kingdoms.filter(Boolean)
  for(let step=t+1;step<=q.arrival;step++){
    movePackets(booked,crowns,step,[])
    if(step===t+1)assert.equal(booked.kingdoms[late].cargo.origin,depot)
  }
  const receipt=booked.kingdoms[late].lastDelivery
  assert.equal(receipt.result,'delivered');assert.equal(receipt.tide,q.arrival)
  assert.ok(receipt.credited>0);assert.equal(booked.due,deadline)
  console.log('Storehouse to depot to destination:',{t,arrival:q.arrival,credited:receipt.credited,standing:receipt.standing,cartTriangles:[count(false),count(true)]})
}finally{await browser?.close();f.close()}

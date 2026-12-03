import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {mkdtemp,mkdir,rm} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {snapshot,restore} from './rehearsal-snapshot.mjs'
import {localPreview,emulator,owner,origin} from './local.mjs'
import {advanceDue,initialize} from './sea.mjs'
import {PERIOD} from '../engine.mjs'
import {observeWard,busyWard} from './busy-ward.mjs'

const temp=await mkdtemp(path.join(os.tmpdir(),'crownreach-canonical-campaign-')),dir=path.join(temp,'d1')
const captures=process.argv.includes('--capture'),out=path.join('outputs','canonical-campaign')
const executablePath=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium'].find(p=>p&&existsSync(p))
const signaling=process.argv.includes('--signal')
const careers=process.argv.includes('--careers')
const contexts=[],pages=[],errors=[]
let app,browser,port=0,time=Date.UTC(2020,0,1)
async function start(measure,storage=dir){
  app=await localPreview(storage,{port,fixtureAccounts:true,regions:'play',now:()=>time})
  if(process.argv.includes('--crowded-freight')){
    const {busyCoast}=await import('./crowded-freight.mjs')
    const busy=busyCoast(process.argv.includes('--relief-entry')?'rope':'pitch');busy.due=time+PERIOD
    await initialize(app.database(),busy)
  }
  port=Number(new URL(app.url).port)
  browser=await chromium.launch({executablePath,headless:true})
  for(const [i,account] of ['Cairn','Lantern'].entries()){
    const ctx=contexts[i]=await browser.newContext({viewport:i?{width:390,height:844}:{width:1120,height:760},hasTouch:Boolean(i),reducedMotion:'reduce'})
    const p=pages[i]=await ctx.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.message))
    if(process.argv.some(x=>x.startsWith('--rowan-road=')))await (await import('./rowan-road.mjs')).observeRoad(p)
    if(process.argv.includes('--dray-yard'))await (await import('./dray-yard.mjs')).observeDray(p)
    if(process.argv.includes('--busy-ward'))await observeWard(p)
    assert.equal((await ctx.request.get(app.url+'/state')).status(),401)
    await p.goto(app.url);await p.getByRole('link',{name:'Use a local test account'}).click()
    const began=performance.now(),reads=[]
    let registerMs
    if(measure)p.on('response',res=>{
      const path=new URL(res.url()).pathname
      if(path==='/'&&res.status()===200)registerMs=Math.round(performance.now()-began)
      if(path==='/state'){
        const ms=Math.round(performance.now()-began)
        reads.push(res.json().then(body=>({status:res.status(),tide:body.tide,ms})))
      }
    })
    await p.getByRole('button',{name:account+' captain'}).click()
    await p.locator('.bridge-ready').waitFor()
    if(measure){
      await p.locator('#deck-age').getByText('Tide '+measure.tide,{exact:true}).waitFor()
      measure.rows.push({account,registerMs,mapMs:Math.round(performance.now()-began),reads:await Promise.all(reads)})
    }
  }
}
async function close(){
  if(browser){await browser.close();browser=null;pages.length=contexts.length=0}
  if(app){await app.close();app=null}
}
async function read(i){
  const res=await contexts[i].request.get(app.url+'/state')
  assert.equal(res.status(),200);return res.json()
}
const pair=()=>Promise.all([read(0),read(1)])
const market=v=>v.interregions.regions.find(r=>r.id==='ochre')
function common([a,b]){
  assert.equal(a.owners.length,120);assert.equal(b.owners.length,120)
  assert.equal(a.coast.chart,undefined);assert.equal(b.coast.chart,undefined)
  for(const key of ['tide','due','owners','kingdoms','forecast','freshet'])assert.deepEqual(a[key],b[key],key)
  for(const key of ['winter','jungle']){assert.ok(a.interregions[key]);assert.deepEqual(a.interregions[key],b.interregions[key])}
  assert.deepEqual(a.interregions.fishery.companyRun,b.interregions.fishery.companyRun)
  const publicYard=v=>{
    const yard=structuredClone(market(v))
    if(yard.towpath){delete yard.towpath.canRepair;delete yard.towpath.canSell;delete yard.towpath.canBrace}
    return yard
  }
  assert.deepEqual(publicYard(a),publicYard(b))
  for(const k of a.kingdoms.filter(Boolean))for(const key of ['order','stores','cargo'])assert.equal(k[key],undefined)
}
const act=(i,el)=>i?el.tap():el.press('Enter')
async function region(i,id){
  const p=pages[i]
  if(!await p.locator('#deck-'+id).isVisible())await act(i,p.locator('#region-index'))
  await act(i,p.locator('#deck-'+id))
}
async function privateOrder(i,file){
  const other=await read(1-i)
  await file()
  const seal=pages[i].locator('.booking-confirm:visible')
  if(await seal.isVisible())await act(i,seal)
  await pages[i].getByRole('button',{name:/^Withdraw (order|pitch run)$/}).first().waitFor()
  assert.deepEqual(await read(1-i),other,'Filing must not change the other charter’s view')
  return (await read(i)).me.order
}
async function salt(source,course,i=1){
  const p=pages[i];await region(i,'march')
  const desk=p.locator('#march-slip')
  if(await p.locator('#return-market').isVisible())await act(i,p.locator('#return-market'))
  if(await p.locator('#deck-name').textContent()!==source)await act(i,desk.getByRole('button',{name:'Visit '+source}))
  await act(i,desk.getByRole('button',{name:course}))
  return privateOrder(i,()=>act(i,desk.locator('.march-file')))
}
async function reach(tide){
  const v=await read(0)
  if(tide>v.tide)time=v.due+(tide-v.tide-1)*PERIOD
  const views=await pair();common(views);assert.equal(views[0].tide,tide)
  for(const p of pages){await p.locator('#deck-refresh').press('Enter');await p.locator('#deck-age').getByText('Tide '+tide,{exact:true}).waitFor()}
  return views
}
async function away(target){
  const v=await read(0),ticks=target-v.tide
  await close()
  time=v.due+(ticks-1)*PERIOD
  // Fresh workerd and the same disposable D1. No browser, HTTP gateway or public clock route exists here.
  const runtime=await emulator(dir)
  try{
    const db=runtime.db,callbacks=await Promise.all([advanceDue(db,time),advanceDue(db,time)])
    assert.deepEqual(callbacks.map(c=>c.ticks).sort((a,b)=>a-b),[0,ticks])
    const durable=()=>db.prepare('SELECT revision,state FROM preview_sea WHERE id=1').first()
    const settled=await durable()
    assert.deepEqual(await advanceDue(db,time),{ticks:0,tide:target,behind:false})
    assert.deepEqual(await durable(),settled)
    const rows=await db.prepare('SELECT tide FROM preview_tides ORDER BY tide').all()
    assert.deepEqual(rows.results.map(r=>r.tide),Array.from({length:target},(_,j)=>j+1))
    console.log('Both profiles and gateway closed. T'+v.tide+'–'+target+': callback counts',callbacks.map(c=>c.ticks),'replay 0; contiguous D1 journal.')
  }finally{await runtime.mf.dispose()}
  await start();const views=await pair();common(views);return views
}
async function yard(i){
  await region(i,'march')
  const desk=pages[i].locator('#march-slip')
  if(await pages[i].locator('#return-market').isVisible())await act(i,pages[i].locator('#return-market'))
  await act(i,desk.getByRole('button',{name:/^(Visit|Watch) Galehaven Smokehouse$/}))
  return desk
}
async function playCordTrace(){
  const out=path.join('outputs','raincord-chart')
  if(captures)await mkdir(out,{recursive:true})
  const [desktop,phone]=pages
  const chart=i=>pages[i].locator('#strategic-atlas')
  for(const i of [0,1]){
    await region(i,'jungle')
    const slip=pages[i].locator('#jungle-slip')
    if(i)await act(i,slip.getByRole('button',{name:'Visit Sedge House'}))
    await privateOrder(i,()=>act(i,slip.getByRole('button',{name:/^Commission/}).first()))
  }
  await reach(5)
  for(const i of [0,1]){
    await act(i,pages[i].locator('#deck-wide'))
    await act(i,chart(i).getByRole('button',{name:'Trace raincord'}))
    await chart(i).getByRole('button',{name:/Alder Rope Stage.*2 credits, arrival tide 7/}).waitFor()
    await act(i,chart(i).getByRole('button',{name:/Marsh Net Loft.*1 credits?, arrival tide 8/}))
    assert.equal((await read(i)).me.order,null)
  }
  const map=chart(0)
  await desktop.waitForFunction(()=>document.querySelector('.cord-route').getAttribute('points')?.length>25)
  const canvas=desktop.locator('#coast-canvas')
  await desktop.waitForTimeout(350)
  const draws=await canvas.getAttribute('data-draws');assert.ok(draws)
  await desktop.waitForTimeout(450);assert.equal(await canvas.getAttribute('data-draws'),draws)
  if(captures)await desktop.screenshot({path:path.join(out,'crownleaf-to-marsh.png')})
  await map.getByRole('button',{name:/Review raincord at Crownleaf/}).press('Enter')
  const ticket=desktop.locator('#jungle-slip .reed-file')
  await privateOrder(0,()=>ticket.press('Enter'))
  // The second captain still has the original frame quote until the boat actually boards.
  assert.equal((await read(1)).interregions.jungle.seine,'open')
  await close();await start()
  assert.equal((await read(0)).me.order.course,'seine');assert.equal((await read(1)).me.order,null)
  const [,other]=await reach(6)
  assert.equal(other.interregions.jungle.seine,'booked')
  const p=pages[1],m=chart(1)
  await act(1,p.locator('#deck-wide'));await act(1,m.getByRole('button',{name:'Trace raincord'}))
  await m.getByRole('button',{name:/Marsh Net Loft, Net boat underway/}).waitFor()
  const alder=m.getByRole('button',{name:/Alder Rope Stage.*2 credits, arrival tide 8/})
  await act(1,alder)
  const targets=await m.locator('.atlas-outlet:visible,.atlas-cord-source:visible').evaluateAll(bs=>bs.map(b=>b.getBoundingClientRect().toJSON()))
  assert.equal(targets.length,3)
  for(const a of targets){
    assert.ok(a.height>=44&&a.left>=0&&a.right<=390)
    for(const b of targets.filter(x=>x!==a))assert.ok(a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top)
  }
  if(captures)await p.screenshot({path:path.join(out,'sedge-to-alder.png')})
  await p.locator('#coast-canvas').evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  const log=p.locator('#shipment-ledger')
  await log.getByRole('button',{name:/Marsh Net Loft, Net boat underway/}).waitFor()
  await log.getByRole('button',{name:/Review raincord at Sedge/}).press('Enter')
  await privateOrder(1,()=>p.locator('#jungle-ledger .reed-file').press('Enter'))
  assert.equal((await read(1)).me.order.course,'chute')
  const [net,rope]=await away(8)
  assert.equal(net.interregions.own.reedReceipt.course,'seine')
  assert.equal(rope.interregions.own.reedReceipt.course,'chute')
  assert.equal(net.interregions.own.credit,1);assert.equal(rope.interregions.own.credit,2)
  for(const captain of [net,rope]){
    const delivery=captain.interregions.own.reedReceipt
    assert.equal(delivery.result,'delivered');assert.equal(delivery.tide,8)
  }
  assert.equal(net.interregions.jungle.seine,'drying')
  assert.equal(rope.interregions.jungle.rack,1)
  assert.deepEqual(net.interregions.jungle,rope.interregions.jungle)
  assert.deepEqual(errors,[])
  console.log('T5: both outlets open. Marsh selected by keyboard; private filing survived restart. T6: frame booked, Sedge traced the Alder flood chute at 390px and dispatched in the fallback ledger. T8: one net, one hawser; +1 and +2 credits; duplicate callback advanced zero.')
}
async function saltCounterRace(){
  const p=pages[0]
  await region(0,'march')
  const stall=p.locator('#march-slip')
  await stall.getByRole('button',{name:'Visit Fennec Pans'}).press('Enter')
  await stall.getByRole('button',{name:/^Well & barge/}).press('Enter')
  assert.match(await stall.locator('.salt-docket').innerText(),/1 load/)
  assert.equal((await read(0)).me.order,null)
  const visible=await read(0)
  await salt('Fennec Pans',/^Well & barge/)
  assert.deepEqual(await read(0),visible)
  await reach(5)
  await stall.getByText('Quote changed',{exact:true}).waitFor()
  assert.match(await stall.locator('.salt-docket').innerText(),/0 loads/)
  assert.ok(await stall.locator('.march-file').isDisabled())
  assert.equal((await read(0)).me.order,null)
  await salt('Rose Steps',/^Well & barge/,0)
  const views=await away(9)
  for(const [i,v] of views.entries()){
    const r=v.interregions.own.receipt
    assert.equal(r.result,'sold');assert.equal(r.tide,i?8:9);assert.equal(r.source,i?'fennec':'rose')
    assert.equal(v.interregions.own.credit,r.amount)
    await pages[i].locator('#deck-detail').getByText('Salt sold · '+r.amount+' credits',{exact:true}).waitFor()
  }
  console.log('Fennec at T4: one public load. Another captain filed privately. T5: zero stock, old confirmation disabled. Rose alternative settled T9. Sales:',views.map(v=>v.interregions.own.credit))
  assert.deepEqual(errors,[])
}
async function returnPost(){
  const ordinary=await away(5)
  assert.ok(ordinary.every(v=>v.homecoming==null))
  await reach(12)
  await salt('Rose Steps',/^Well & barge/)
  const revisit=process.argv.includes('--open-chart'),short=revisit||process.argv.includes('--one-tide')
  if(short){
    await reach(15)
    const p=pages[1]
    await p.locator('#deck-close').press('Enter')
    await p.locator('#deck-ledger').press('Enter')
    await p.locator('#ack-return').waitFor()
    const [marked]=await Promise.all([
      p.waitForResponse(r=>new URL(r.url()).pathname==='/ack'),
      p.locator('#ack-return').tap()
    ])
    assert.equal(marked.status(),200)
    assert.equal((await marked.json()).homecoming,null)
  }
  const end=short?16:17
  if(revisit){
    time=(await read(1)).due
    await pages[1].locator('#refresh').press('Enter')
    await pages[1].locator('#return-post').waitFor()
  }
  const [crown,merchant]=revisit?await pair():await away(end)
  const p=pages[1],other=pages[0],slip=p.locator('#return-post')
  const calls=merchant.relief.calls.filter(c=>!c.booked&&merchant.relief.quotes.some(q=>q.call===c.id&&!q.barred))
  assert.equal(merchant.interregions.own.receipt.amount,5);assert.equal(merchant.interregions.own.receipt.tide,16)
  assert.equal(calls.length,short?1:2)
  assert.ok(!crown.interregions.own?.receipt)
  await slip.waitFor()
  await p.getByText('Salt sold · 5 credits',{exact:true}).waitFor()
  assert.match(await p.locator('#return-summary').textContent(),/Salt sold for 5 credits on tide 16/)
  assert.ok(!await other.locator('#return-post').isVisible())
  assert.equal(merchant.homecoming.since,short?15:12)
  const options=slip.locator('[data-call]')
  assert.equal(await options.count(),calls.length)
  for(const c of calls)assert.match(await slip.locator('[data-call="'+c.id+'"]').innerText(),new RegExp('T'+c.expires))
  assert.equal(merchant.me.order,null)
  if(captures&&!short){
    const dir=path.join('outputs','return-post');await mkdir(dir,{recursive:true})
    await p.screenshot({path:path.join(dir,'galehaven-return.png')})
  }
  const selected=calls.at(-1)
  let peerBefore=crown
  if(!short){
    const [peer,later]=await reach(20)
    peerBefore=peer
    assert.ok(later.relief.calls.find(c=>c.id===calls[0].id)?.booked)
    await p.waitForFunction(()=>document.querySelectorAll('#return-post [data-call]').length===1)
    assert.equal(await options.first().getAttribute('data-call'),selected.id)
  }
  if(short)await p.locator('#deck-close').press('Enter')
  else await slip.locator('[data-call="'+selected.id+'"]').tap()
  if(!short){
    await p.locator('#packet-instrument').waitFor()
    assert.equal(await p.locator('#packet-instrument button[value="'+selected.port+'"][aria-pressed=true]').count(),1)
  }
  assert.equal((await read(1)).me.order,null)
  assert.equal((await read(1)).homecoming,null)
  assert.deepEqual(await read(0),peerBefore)
  await close();await start()
  assert.ok(!await pages[1].locator('#return-post').isVisible())
  assert.equal((await read(1)).homecoming,null)
  assert.equal((await read(1)).interregions.own.credit,5)
  assert.deepEqual(errors,[])
  console.log('T5 quiet return; T'+end+' own T16 sale, '+calls.length+' available relief berth(s), private acknowledgment through cold D1 reopen.')
}
async function cityWard(stage){
  const unbuilt=process.argv.includes('--skidway=unbuilt')
  const dir=path.join('outputs','reedbank-ward')
  if(captures)await mkdir(dir,{recursive:true})
  async function foundAt(i){
    const p=pages[i];await act(i,p.locator('#deck-found'))
    await p.locator('#deck-charter-name').fill(i?'Willow Hands':'Late Ferry')
    await p.locator('#deck-merchant').check();await act(i,p.locator('#deck-founder button[type=submit]'))
    await p.locator('#footing-choices button').first().waitFor()
  }
  async function captureEstate(label){
    if(!process.argv.includes('--yard-study'))return
    const p=pages[1],desk=await yard(1)
    await desk.getByRole('button',{name:'Visit Amber Dye Gardens'}).tap()
    await p.locator('#deck-name').getByText('Amber Dye Gardens',{exact:true}).waitFor()
    await p.locator('#deck-close').tap();await p.waitForTimeout(200)
    const target=path.join('outputs','reedbank-workyard','stages')
    await mkdir(target,{recursive:true});await p.screenshot({path:path.join(target,label+'.png')})
  }
  async function works(level){
    const p=pages[1],marketDesk=await yard(1)
    await marketDesk.getByRole('button',{name:'Visit Amber Dye Gardens'}).tap()
    await p.locator('#deck-name').getByText('Amber Dye Gardens',{exact:true}).waitFor()
    const btn=p.locator('#estate-rack').getByRole('button',{name:/^(Build drying floor|Roof the salt loft)/})
    assert.ok(await btn.isEnabled());assert.ok((await btn.boundingBox()).height>=44)
    const before=await read(0)
    await btn.tap()
    await p.locator('#estate-rack button').getByText('Withdraw construction').waitFor().catch(async err=>{
      throw new Error(err.message+' / '+JSON.stringify({filed:(await read(1)).me.order,card:await p.locator('#deck-context').innerText(),errors}))
    })
    assert.equal((await read(1)).me.order.level,level);assert.deepEqual(await read(0),before)
  }
  await foundAt(1)
  if(stage)await salt('Rose Steps',/^Well & barge/)
  await reach(8)
  await captureEstate('unbuilt')
  if(stage&&!unbuilt)await works(1)
  await reach(9);await foundAt(0);await captureEstate('drying-floor')
  if(stage===2)await salt('Fennec Pans',/^Well & barge/,0)
  await reach(13)
  if(stage===2){
    assert.equal((await read(0)).interregions.own.receipt.result,'sold')
    const road=process.argv.find(x=>/^--rowan-road=(roof|floor)$/.test(x))
    if(road){
      const {roadRun}=await import('./rowan-road.mjs')
      await roadRun({pages,act,read,reach,away,yard,salt,captures,roof:road.endsWith('=roof')})
      assert.deepEqual(errors,[]);return
    }
    if(!unbuilt)await works(2)
  }
  const views=await away(14)
  await captureEstate('roofed-yard')
  for(const v of views){
    assert.equal(market(v).uplandRack,unbuilt?0:stage)
    assert.equal(market(v).capacity,unbuilt?5:[4,5,7][stage])
    assert.equal(market(v).riverLots,stage)
    assert.equal(v.me.order,null)
  }
  if(stage===2&&!unbuilt)assert.equal(views[1].interregions.own.credit,2)
  const skid=process.argv.find(arg=>/^--skidway=(repair|sale|wait|unbuilt)$/.test(arg))
  if(skid){
    const {skidway}=await import('./skidway-browser.mjs')
    await skidway({branch:skid.split('=')[1],pages,act,read,market,yard,salt,reach,away,privateOrder,captures})
    assert.deepEqual(errors,[]);return
  }
  if(process.argv.includes('--busy-ward')){await busyWard({pages,act,read,region,salt,reach,away,captures,setTime:value=>{time=value}});assert.deepEqual(errors,[]);return}
  const p=pages[0];await yard(0);await p.locator('#deck-close').press('Enter')
  await p.waitForTimeout(550)
  const canvas=p.locator('#coast-canvas'),draws=await canvas.getAttribute('data-draws')
  await p.waitForTimeout(350);assert.equal(await canvas.getAttribute('data-draws'),draws)
  if(captures)await p.screenshot({path:path.join(dir,['01-working-quay','02-amber-floor','03-salt-loft'][stage]+'.png')})
  if(stage===2){
    // Pixel probes are specific to the fixed 1120 × 760 camera above. Hit the built roof, then the old wharf.
    await p.mouse.click(700,374)
    await p.locator('#deck-name').getByText('Amber Dye Gardens',{exact:true}).waitFor()
    assert.match(await p.locator('#estate-rack').innerText(),/Reedbank salt loft/)
    await yard(0);await p.locator('#deck-close').press('Enter')
    await p.waitForTimeout(400);await p.mouse.click(504,226)
    await p.locator('#deck-name').getByText('Galehaven Smokehouse',{exact:true}).waitFor()
    await p.locator('#deck-close').press('Enter')
    const fit=await p.evaluate(async()=>{
      const T=await import('/three.module.min.js')
      const {reedbank,geography,estateGranary,picket,companyMesh,marketLoads}=await import('/coast-mesh.js')
      const tile=48,ground=geography[tile],foot=reedbank(2),city=reedbank(2,'clear',null,false,2)
      const granary=estateGranary({tile,kind:'estate',keeper:0,stock:3}),flag=picket(tile,'#986849')
      const crew=companyMesh('#986849');crew.scale.setScalar(.72);crew.position.set(ground.x-.28,ground.y+.025,ground.z+.20)
      flag.position.set(ground.x+.37,ground.y,ground.z+.14)
      // Compare new faces on the actual estate. A neighbouring civic parcel is not part of the loft footprint.
      const existing=new Set(),box=new T.Box3(),vertex=new T.Vector3()
      let builtTriangles=0
      for(const mesh of [foot,city]){
        const vertices=mesh.geometry.getAttribute('position')
        for(const [face,parcel] of mesh.userData.tiles.entries()){
          if(parcel!==tile)continue
          const key=vertices.array.subarray(face*9,face*9+9).join(',')
          if(mesh===foot){existing.add(key);continue}
          if(existing.has(key))continue
          builtTriangles++
          for(let j=0;j<3;j++)box.expandByPoint(vertex.fromBufferAttribute(vertices,face*3+j).add(mesh.position))
        }
      }
      const gap=model=>new T.Box3().setFromObject(model).min.z-box.max.z
      const stock={supply:{rose:0,fennec:0},stock:1,cured:0,riverLots:2,uplandRack:2}
      const bundle=marketLoads(stock,null)
      const bags=new T.Box3().setFromObject(bundle),inside=box.containsBox(bags)
      const fit={stockOnFloor:inside,granaryGap:gap(granary),flagGap:gap(flag),crewGap:gap(crew),builtTriangles}
      for(const m of [foot,city,granary,flag,crew,bundle]){m.geometry.dispose();m.material.dispose()}
      return fit
    })
    assert.ok(fit.stockOnFloor&&fit.granaryGap>0&&fit.flagGap>0&&fit.crewGap>0,JSON.stringify(fit))
    console.log('Estate mesh bounds:',JSON.stringify(fit))
    const archive=await snapshot(app.database(),{owner,origin})
    const copy=await emulator(path.join(temp,'loft-restore'))
    try{
      await restore(copy.db,archive,{owner,origin})
      const row=await copy.db.prepare('SELECT state FROM preview_sea WHERE id=1').first()
      assert.equal(JSON.parse(row.state).interregions.markets.ochre.uplandRack,2)
    }finally{await copy.mf.dispose()}
    // Back out over the same bend; the full world overview has regional navigation.
    for(let i=0;i<3;i++)await p.locator('#deck-minus').press('Enter')
    await p.waitForTimeout(400)
    if(captures)await p.screenshot({path:path.join(dir,'04-regional-approach.png')})
    await p.locator('#deck-wide').press('Enter')
    await p.locator('#strategic-atlas').waitFor()
    if(captures)await p.screenshot({path:path.join(dir,'05-world-chart.png')})
    await p.locator('#coast-canvas').evaluate(canvas=>canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
    const ledger=p.locator('#march-ledger')
    await ledger.getByRole('button',{name:'Visit Galehaven Smokehouse'}).press('Enter')
    await ledger.locator('.ward-desk').getByText('Reedbank salt loft · 7 public racks',{exact:true}).waitFor()
  }
  console.log('T14 district',stage,'public racks',market(views[0]).capacity,'estate owner',views[0].owners[48],'paid cargoes',market(views[0]).riverLots,'private balances',views.map(v=>v.interregions.own?.credit??0))
  assert.deepEqual(errors,[])
}
async function playCampaign(){
  if(captures)await mkdir(out,{recursive:true})
  await start()
  const ward=process.argv.find(arg=>/^--ward=[012]$/.test(arg))
  if(process.argv.includes('--busy-ward')||process.argv.some(arg=>arg.startsWith('--skidway=')||arg.startsWith('--rowan-road=')))return cityWard(2)
  if(ward)return cityWard(Number(ward.at(-1)))
  if(process.argv.includes('--crowded-freight')){
    const {playLateEntry,playReliefEntry}=await import('./crowded-freight.mjs')
    const run=process.argv.includes('--relief-entry')?playReliefEntry:playLateEntry
    await run({pages,read,reach,act,captures});assert.deepEqual(errors,[]);return
  }
  if(process.argv.includes('--lift-reserve')){
    const {liftReserve}=await import('./lift-reserve.mjs')
    await liftReserve({pages,read,reach,act,captures,coastal:process.argv.includes('--coastal')})
    assert.deepEqual(errors,[])
    return
  }
  if(process.argv.includes('--landmarks')){
    const {explore}=await import('./landmarks.mjs')
    await explore({pages,read,act,captures,before:process.argv.includes('--before')})
    assert.deepEqual(errors,[])
    return
  }
  if(process.argv.includes('--first-manifest')){
    const {firstManifest}=await import('./first-manifest.mjs')
    await firstManifest({pages,act,reach,read,privateOrder,captures})
    assert.deepEqual(errors,[])
    return
  }
  for(const [i,name] of ['Willow Ward','Lantern Packet'].entries()){
    const p=pages[i];await act(i,p.locator('#deck-found'));await p.locator('#deck-charter-name').fill(name)
    await p.locator(i?'#deck-merchant':'#deck-crown').check();await act(i,p.locator('#deck-founder button[type=submit]'))
    await p.locator('#footing-choices button').first().waitFor()
  }
  if(process.argv.includes('--quay-reconnect')){
    const {quayReconnect}=await import('./quay-reconnect.mjs')
    await quayReconnect({pages,act,read,yard,close,start,captures})
    assert.deepEqual(errors,[])
    return
  }
  if(process.argv.includes('--quay-bids')){
    const {quayBids}=await import('./quay-bids.mjs')
    await quayBids({pages,act,read,reach,away,yard,privateOrder,captures,setTime:value=>{time=value}})
    assert.deepEqual(errors,[])
    return
  }
  if(process.argv.includes('--salt-counter'))return saltCounterRace()
  if(process.argv.includes('--return-post'))return returnPost()
  if(process.argv.includes('--heron-landing')){
    const {rehearseLanding}=await import('./heron-landing.mjs')
    await rehearseLanding({pages,act,reach,away,region,privateOrder,captures})
    assert.deepEqual(errors,[])
    return
  }
  if(process.argv.includes('--cord-trace'))return playCordTrace()
  const first=await pair();common(first)
  const seats=first.map(v=>v.me.seat)
  await pages[0].getByRole('button',{name:/Scout a landing/}).press('Enter')
  const land=await privateOrder(0,()=>pages[0].locator('#deck-action').press('Enter'))
  const trade=await salt('Rose Steps',/^Well & barge/)
  await close();await start()
  const pending=await pair();common(pending);assert.deepEqual(pending.map(v=>v.me.order),[land,trade])
  if(careers){
    const [holder,supplier]=await away(9)
    assert.ok(holder.homecoming.gained.includes(land.to)&&holder.me.supplied.includes(land.to))
    assert.equal(supplier.interregions.fishery.stamp?.tide,9)
    assert.ok(supplier.interregions.fishery.canFile)
    const [desktop,phone]=pages
    const watch=desktop.locator('#watch-policy'),apply=phone.locator('#berth-slip .berth-order')
    await desktop.locator('#deck-caption').getByText('Newly supplied since T4',{exact:true}).waitFor()
    await phone.locator('#deck-caption').getByText('Delivered while away · tide 8',{exact:true}).waitFor()
    await phone.getByRole('button',{name:'Visit earned berth'}).tap()
    await phone.locator('#deck-caption').getByText('Your salt cured fish · tide 9',{exact:true}).waitFor()
    assert.equal(holder.interregions.fishery.stamp,null)
    assert.equal(await desktop.getByText(/Your salt cured fish/).count(),0)
    await watch.waitFor();await apply.waitFor()
    if(captures){
      const dir=path.join('outputs','charter-careers');await mkdir(dir,{recursive:true})
      for(const [i,file] of ['supplied-landing','earned-berth'].entries()){
        await pages[i].screenshot({path:path.join(dir,file+'.png')})
      }
    }
    const priorMerchant=await read(1)
    await watch.press('Enter')
    await desktop.getByRole('button',{name:'Switch to harvest'}).first().waitFor()
    assert.deepEqual(await read(1),priorMerchant)
    const priorCrown=await read(0)
    assert.equal(priorCrown.watchPost,land.to)
    await apply.tap();await phone.locator('#berth-slip').getByRole('button',{name:'Withdraw application'}).waitFor()
    assert.equal((await read(1)).me.order.type,'loft-berth')
    assert.deepEqual(await read(0),priorCrown)
    const [guard,tenant]=await away(10)
    assert.equal(guard.watchPost,land.to)
    assert.equal(tenant.interregions.fishery.berth.seat,seats[1])
    assert.deepEqual(tenant.interregions.fishery.berth,guard.interregions.fishery.berth)
    assert.equal(tenant.interregions.own.credit,4)
    assert.ok(tenant.routes.some(r=>r.to===tenant.interregions.fishery.tile))
    assert.deepEqual(errors,[])
    console.log('Crown posted a private watch on tile',land.to,'by keyboard. Merchant tapped the stamp earned at T9; public berth and legal Marsh Fell landing at T10, 5 → 4 credits. Both cold profiles agreed.')
    return
  }
  const [crown,merchant]=await away(8)
  assert.deepEqual([crown.me.seat,merchant.me.seat],seats)
  assert.equal(crown.owners[land.to],seats[0]);assert.ok(crown.me.supplied.includes(land.to))
  assert.equal(merchant.interregions.own.receipt.tide,8);assert.equal(merchant.interregions.own.credit,5)
  assert.equal(market(crown).riverLots,1);assert.equal(crown.interregions.fishery.companyRun.at,'skerry')
  console.log('T8: supplied crown landing',land.to,'rose barge +5, Reedbank cooperage, League cutter at Bell Skerry.')
  await salt('Fennec Pans',/^Ridge road/)
  await region(0,'jungle')
  const loom=pages[0].locator('#jungle-slip')
  await privateOrder(0,()=>loom.getByRole('button',{name:/^Commission/}).first().press('Enter'))
  const [woven]=await reach(10)
  assert.equal(woven.interregions.own.braid.ready,10)
  await region(0,'jungle');await loom.getByRole('button',{name:'Visit The Heron Sill'}).press('Enter')
  const ticket=loom.locator('.sill-ticket')
  await ticket.getByRole('button',{name:/Footpath, earliest arrival/}).press('Enter')
  await privateOrder(0,()=>ticket.getByRole('button',{name:'Send by footpath for 2 credits'}).press('Enter'))
  const [rope,second]=await reach(14)
  assert.equal(rope.interregions.own.reedReceipt.result,'delivered');assert.equal(rope.interregions.jungle.rack,1)
  assert.equal(second.interregions.own.receipt.tide,11);assert.equal(market(second).riverLots,2);assert.equal(market(second).capacity,5)
  await reach(18)
  const stormVoyage=await salt('Rose Steps',/^Well & barge/)
  assert.equal(stormVoyage.course,'barge')
  if(process.argv.includes('--weekend')){
    const [ward,packet]=await reach(19)
    assert.equal(packet.interregions.own.cargo.course,'barge');assert.equal(market(packet).towpath.crest,21)
    await pages[0].locator('#deck-nav').press('Enter')
    await pages[0].getByRole('button',{name:/Scout a landing/}).press('Enter')
    const order=await privateOrder(0,()=>pages[0].locator('#deck-action').press('Enter'))
    const archive=await snapshot(app.database(),{owner,origin})
    await close()
    const {rehearseGapCopies,sameRecoveredCoast}=await import('./weekend-recovery.mjs')
    const gap=await rehearseGapCopies(temp,archive,seats[1])
    const weekendDir=path.join(temp,'weekend-login'),copy=await emulator(weekendDir)
    try{await restore(copy.db,archive,{owner,origin})}finally{await copy.mf.dispose()}
    time=gap.weekend.cutoff
    const weekend={tide:31,rows:[]};await start(weekend,weekendDir)
    for(const row of weekend.rows)assert.deepEqual(row.reads.map(r=>[r.status,r.tide]),[[200,31]])
    await sameRecoveredCoast(app.database(),gap.weekend.expected)
    console.log('Weekend login from synthetic account selection (ms):',JSON.stringify(weekend.rows))
    // Keep one authenticated HTTP client, but close every page so no poll can advance the test.
    await Promise.all(pages.map(p=>p.close()))
    time=gap.cutoff
    const late=await contexts[0].request.post(app.url+'/orders',{headers:{Origin:app.url},data:{tide:31,policy:'harvest',order}})
    assert.equal(late.status(),409);assert.match((await late.json()).error,/settling missed tides/)
    const tail=await advanceDue(app.database(),time)
    assert.deepEqual(tail,{ticks:17,tide:72,behind:false})
    await sameRecoveredCoast(app.database(),gap.expected)
    await close()
    // The original disposable fixture remains at T19. Both accounts now enter it cold.
    const measure={tide:72,rows:[]};await start(measure)
    const [crownBack,merchantBack]=await pair();common([crownBack,merchantBack])
    assert.deepEqual(measure.rows[0].reads.map(r=>[r.status,r.tide]),[[202,43],[202,67],[200,72]])
    assert.deepEqual(measure.rows[1].reads.map(r=>[r.status,r.tide]),[[200,72]])
    assert.equal(crownBack.me.seat,ward.me.seat);assert.equal(crownBack.me.order,null)
    assert.equal(merchantBack.interregions.own.receipt.tide,26)
    assert.equal(crownBack.homecoming.since,19)
    assert.equal(merchantBack.homecoming.recentFrom,41)
    await sameRecoveredCoast(app.database(),gap.expected)
    const stale=await contexts[0].request.post(app.url+'/orders',{headers:{Origin:app.url},data:{tide:19,policy:'harvest',order}})
    assert.equal(stale.status(),409)
    await sameRecoveredCoast(app.database(),gap.expected)
    assert.deepEqual(errors,[])
    console.log('Cold login timings from synthetic account selection (ms):',JSON.stringify(measure.rows))
    console.log('T72 both charts agreed. T19 filing rejected with 409; checkpoint, private balances and D1 history preserved.')
    return
  }
  const [,stalled]=await away(22)
  assert.equal(stalled.interregions.own.receipt.result,'held');assert.equal(stalled.interregions.own.receipt.reason,'towpath')
  assert.equal(market(stalled).towpath.opens,26);assert.equal(market(stalled).towpath.used,null)
  let tenders
  if(signaling){
    const before=await read(0)
    assert.equal(market(before).towpath.towSignal,undefined)
    // The held load and its private receipt alone must not publish a request.
    await region(1,'march')
    const phone=pages[1].locator('#march-slip')
    await phone.getByRole('button',{name:'Hoist public tow signal'}).tap()
    await phone.locator('.river-tenders small').getByText(/Tow signal raised/).waitFor()
    const expected=structuredClone(before);market(expected).towpath.towSignal=true
    assert.deepEqual(await read(0),expected,'The only new information is the voluntary, site-wide signal')
    await snapshot(app.database(),{owner,origin})
    const otherOrder=await read(1)
    assert.deepEqual(otherOrder.me.order,stalled.me.order)
    await close();await start()
    assert.deepEqual(await read(0),expected)
    const p=pages[0]
    await p.locator('#deck-wide').press('Enter')
    const post=p.getByRole('button',{name:'Timber requested',exact:true})
    await post.waitFor();await post.press('Enter')
    tenders=p.locator('#march-slip .river-tenders')
    await tenders.locator('small').getByText(/Tow signal raised/).waitFor()
    if(captures){
      await p.waitForTimeout(250)
      await p.screenshot({path:path.join(out,'reedbank-tow-signal.png')})
    }
  }else tenders=(await yard(0)).locator('.river-tenders')
  const selling=process.argv.includes('--sell')
  const choice=tenders.getByRole('button',{name:selling?/^Sell .*3/:/^Reopen .*T23/})
  const timberOrder=await privateOrder(0,()=>choice.press('Enter'))
  assert.equal(timberOrder.use,selling?'sale':'repair')
  let [helper,carrier]=await away(24)
  assert.deepEqual(helper.interregions.own.timberReceipt,{tide:23,use:timberOrder.use,accepted:true})
  assert.equal(market(carrier).towpath.opens,selling?26:23);assert.equal(market(carrier).riverLots,2)
  assert.equal(market(helper).towpath.towSignal,undefined)
  assert.deepEqual([helper.me.seat,carrier.me.seat],seats)
  const receiptCaption=pages[0].locator('#deck-caption')
  await receiptCaption.getByText((selling?'Your timber sold':'Your timber reopened the towpath')+' · tide 23',{exact:true}).waitFor()
  await pages[0].locator('#deck-name').getByText('Galehaven Smokehouse',{exact:true}).waitFor()
  assert.equal(await pages[1].getByText(/Your timber sold|Your timber reopened/).count(),0)
  assert.equal(helper.interregions.own.credit,rope.interregions.own.credit+(selling?3:0))
  if(selling){
    assert.equal(carrier.interregions.own.receipt.result,'held');assert.equal(carrier.interregions.own.credit,stalled.interregions.own.credit)
    ;[helper,carrier]=await away(26)
  }else{
    await pages[1].locator('#deck-caption').getByText('Delivered while away · tide 23',{exact:true}).waitFor()
    await pages[1].locator('#march-slip .river-tenders small').getByText(/Towpath rebuilt/).waitFor()
    if(captures&&!signaling){
      for(const [i,file] of ['crown-repair','merchant-delivery'].entries()){
        await pages[i].waitForTimeout(160);await pages[i].screenshot({path:path.join(out,file+'.png')})
      }
    }
  }
  const sale=carrier.interregions.own.receipt
  assert.equal(sale.result,'sold');assert.equal(sale.tide,selling?26:23);assert.ok(sale.amount>0)
  assert.equal(carrier.interregions.own.credit,stalled.interregions.own.credit+sale.amount)
  await pages[1].locator('#march-slip .march-moving').getByText(/Sold for/).waitFor()
  const receipts=[helper,carrier].map(v=>v.interregions.own)
  assert.deepEqual((await pair()).map(v=>v.interregions.own),receipts)
  // File the next real orders through the map on return.
  await pages[0].locator('#deck-nav').press('Enter')
  await pages[0].getByRole('button',{name:/Scout a landing/}).press('Enter')
  const nextLand=await privateOrder(0,()=>pages[0].locator('#deck-action').press('Enter'))
  const nextSalt=await salt('Fennec Pans',/^Ridge road/)
  assert.deepEqual((await pair()).map(v=>v.me.order),[nextLand,nextSalt])
  assert.deepEqual(errors,[])
  console.log('T14 market: five racks, Alder: one hawser. T22 storm held the barge. T23 timber',timberOrder.use,'; barge settled T'+sale.tide,'for',sale.amount,'credits. Next private orders: crown landing',nextLand.to,'and merchant',nextSalt.source,nextSalt.course+'.')
}
try{await playCampaign()}finally{try{await close()}finally{await rm(temp,{recursive:true,force:true})}}

// Local loopback world with two real sessions. Advance only the test host's time.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {mkdtemp,mkdir,rm} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {execFileSync} from 'node:child_process'
import {recordViewport} from './viewport-recording.mjs'
import {serve} from './server.mjs'
import {captain,decide} from './frontier-campaign.mjs'
import {greatSites,merehaven} from '../public/merehaven-chart.js'
const at=name=>greatSites.find(t=>t.name===name).id
const executablePath=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium'].find(p=>p&&existsSync(p))
const poolRun=process.argv.includes('--millpool'),poolControl=poolRun&&process.argv.includes('--unbuilt')
const roadbook=poolRun&&process.argv.includes('--roadbook')
const bankLine=process.argv.includes('--bank-line')
const campaign=bankLine||process.argv.includes('--campaign')
const millPass=process.argv.includes('--mill')||process.argv.includes('--mill-before')
const baseline=process.argv.includes('--mill-before'),quiet=process.argv.includes('--reduced')
const reference=new Map()
if(baseline)for(const file of ['coast-camera.js','coast-mesh.js','deck.js','pilot.js'])
  reference.set(file,execFileSync('git',['show','0dd9c57:world/'+file],{encoding:'utf8'}))
const dest=roadbook?'outputs/millpool-roadbook':poolRun?'outputs/millpool':bankLine?'outputs/rillwater-supply':campaign?'outputs/rillwater-campaign':millPass?'outputs/rillwater-work/'+(baseline?'before':'after'):'outputs/rillwater',dir=await mkdtemp(path.join(os.tmpdir(),'cr-rillwater-'))
const contexts=[],pages=[],cookies=[],errors=[]
let browser,host,port=0,time=0
async function start(){
  host=await serve({frontier:true,file:path.join(dir,'world.sqlite'),port,now:()=>time})
  port=Number(new URL(host.url).port)
}
async function open(i){
  const ctx=contexts[i]=await browser.newContext({viewport:i?{width:390,height:844}:{width:1280,height:800},
    hasTouch:Boolean(i),reducedMotion:i?'reduce':'no-preference',storageState:cookies[i]})
  const p=pages[i]=await ctx.newPage()
  p.setDefaultTimeout(8000)
  p.on('pageerror',e=>errors.push(e.message))
  for(const [file,body] of reference)if(file!=='coast-camera.js')
    await p.route('**/'+file,r=>r.fulfill({contentType:'text/javascript',body}))
  // Count only coastal blocks actually submitted for the game's colour pass.
  if(!campaign&&!poolRun)await p.route('**/coast-camera.js',async route=>{
    const response=await route.fetch(),src=reference.get('coast-camera.js')??await response.text()
    const trace=millPass&&!baseline?`
      window.millFrames??=[]
      if(window.millFrames.length>=240)window.millFrames.shift()
      const [wheel,sack,seal]=mill.group.children
      const hub=wheel.getWorldPosition(new T.Vector3()).project(camera)
      window.millHit={x:(hub.x+1)*w/2,y:(1-hub.y)*h/2}
      window.millFrames.push({tide:view?.tide,angle:wheel.rotation.z,paid:sack.visible,stamp:seal.rotation.x})
    `:''
    const build='scene.add(built.ground,built.shallows)',draw='renderer.render(scene,camera)'
    assert.ok(src.includes(build)&&src.includes(draw))
    await route.fulfill({response,body:src.replace(build,build+`
      let coastFaces=0
      built.ground.traverse(m=>{if(m.isMesh)m.onBeforeRender=()=>{coastFaces+=m.geometry.attributes.position.count/3}})
    `).replace(draw,`coastFaces=0;${draw};window.frontierDraw={faces:coastFaces,calls:renderer.info.render.calls};${trace}`)})
  })
  await p.goto(host.url)
  try{await p.locator('.bridge-ready').waitFor()}catch(error){throw Error('Coast failed to open: '+errors.join(', '),{cause:error})}
}
const act=(i,locator)=>i?locator.tap():locator.press('Enter')
const view=async i=>(await (await contexts[i].request.get(host.url+'/state')).json())
async function found(i,name){
  await open(i)
  const p=pages[i]
  await act(i,p.locator('#deck-found'));await p.locator('#deck-charter-name').fill(name)
  assert.ok(await p.locator('#deck-merchant').isChecked(),'The optional frontier opens at its public mooring by default')
  await act(i,p.locator('#deck-founder button[type=submit]'))
  await p.locator('#footing-choices button').first().waitFor()
  assert.equal((await view(i)).me.mooring,merehaven)
}
async function refresh(i,n){
  const p=pages[i];await act(i,p.locator('#deck-refresh'))
  await p.locator('#deck-age').getByText('Tide '+n,{exact:true}).waitFor()
  assert.equal((await view(i)).tide,n)
}
async function advance(n){
  time=(await view(0)).due
  for(let i=0;i<contexts.length;i++)await refresh(i,n)
}
async function file(i,name,capture=false){
  const p=pages[i];await act(i,p.locator('#deck-nav'))
  const b=p.locator('#footing-choices button').filter({hasText:name})
  await act(i,b)
  assert.equal(await p.locator('#deck-name').textContent(),name)
  if(!i)assert.ok(await p.locator('#deck-name').evaluate(n=>n===document.activeElement))
  if(capture&&!millPass){
    await p.waitForTimeout(650)
    console.log('390 px, Hook Weir',await p.evaluate(()=>window.frontierDraw))
    await p.screenshot({path:path.join(dest,'river-road-phone.png')})
  }
  await act(i,p.locator('#deck-action'))
  await p.locator('#deck-action').getByText('Withdraw order').waitFor()
  assert.equal((await view(i)).me.order.to,at(name))
}
async function disconnect(){
  for(let i=0;i<contexts.length;i++)if(contexts[i]){
    cookies[i]=await contexts[i].storageState();await contexts[i].close();contexts[i]=null
  }
  if(host){await host.close();host=null}
}
async function landLedger(phone,bank){
  await phone.locator('#coast-canvas').evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  await phone.locator('#voyage').waitFor({state:'hidden'})
  for(const mode of ['packet-mode','scope']){
    const control=phone.locator('#'+mode)
    if(await control.getAttribute('aria-pressed')==='true')await control.tap()
  }
  await phone.locator('#map [data-id="'+bank+'"]').press('Enter')
}
async function millpoolRun(){
  const west=at('Willow Causeway'),east=at('Bracken Stair'),mill=at('Rillwater Mill')
  await found(0,'Willow Riggers');await file(0,'Hook Weir');await advance(5)
  await found(1,'Bracken Carters');await file(0,'Willow Causeway');await file(1,'High Coppice');await advance(6)
  const p=pages[0],panel=p.locator('#pool-slip')
  await act(0,p.locator('#deck-nav'));await act(0,p.locator('#footing-choices button').filter({hasText:'Millpool ferry'}))
  await panel.getByText(/public crossing to Bracken Stair/).waitFor()
  const before=await view(1)
  if(!poolControl){
    await act(0,panel.getByRole('button',{name:'Rig ferry · 3 stores'}))
    await panel.getByRole('button',{name:'Withdraw ferry crew'}).waitFor()
    assert.deepEqual((await view(0)).me.order,{type:'pool-ferry',bank:west})
    assert.deepEqual(await view(1),before)
  }
  await file(1,'Tor Gate')
  await act(0,p.locator('#deck-close'));await act(0,p.locator('#deck-plus'));await p.waitForTimeout(700)
  if(!poolControl&&!roadbook)await p.screenshot({path:path.join(dest,'01-before.png')})
  let stop
  try{
    if(!poolControl&&process.argv.includes('--film'))stop=await recordViewport(contexts[0],p,path.join(dest,'rigging-the-pool.webm'),{everyNthFrame:2})
    if(stop)await p.waitForTimeout(650)
    await advance(7);await p.waitForTimeout(1100)
    if(!poolControl&&!roadbook)await p.screenshot({path:path.join(dest,'02-running.png')})
  }finally{if(stop)await stop()}
  const paid=await view(0)
  assert.equal(paid.millpool.built,poolControl?null:7)
  for(let i=0;i<2;i++)assert.equal((await view(i)).journal.at(-1).events.some(e=>e.kind==='pool-rigged'),!poolControl)
  await file(0,'Rillwater Mill');await file(1,'Bracken Stair');await advance(8)
  const late=await view(1),route=late.routes.find(r=>r.to===west)
  assert.equal(Boolean(route?.viaPool),!poolControl)
  if(poolControl)await file(1,'Dry Sledway')
  else{
    const phone=pages[1]
    await act(1,phone.locator('#deck-nav'))
    await act(1,phone.locator('#footing-choices button').filter({hasText:'Millpool ferry'}))
    await act(1,phone.locator('#pool-slip').getByRole('button',{name:'Inspect Willow Causeway'}))
    assert.equal((await view(1)).me.order,null)
    await phone.locator('#deck-detail').getByText(/Via Millpool ferry/).waitFor()
    await act(1,phone.locator('#deck-action'))
    await phone.locator('#deck-action').getByText('Withdraw order').waitFor()
  }
  const orders=(await Promise.all([view(0),view(1)])).map(v=>v.me.order)
  await disconnect();await start();for(let i=0;i<2;i++)await open(i)
  const restored=await Promise.all([view(0),view(1)])
  assert.deepEqual(restored.map(v=>v.me.order),orders)
  assert.ok(restored.every(v=>v.millpool.built===(poolControl?null:7)))
  assert.equal(restored[0].kingdoms[restored[1].me.seat].order,undefined)
  await advance(9)
  const storm=await view(1)
  assert.equal(storm.owners[west],(poolControl?restored[0]:restored[1]).me.seat)
  assert.equal(storm.owners[mill],restored[0].me.seat)
  assert.ok(storm.millpool.surge&&!storm.millpool.open)
  if(!poolControl){
    assert.ok(!storm.me.supplied.includes(west))
    const phone=pages[1]
    await act(1,phone.locator('#deck-nav'));await act(1,phone.locator('#footing-choices button').filter({hasText:'Millpool ferry'}))
    await phone.locator('#pool-slip').getByText(/Surge · punt moored for T10/).waitFor()
    await phone.locator('#pool-slip').getByText(/Willow Causeway cut off/).waitFor()
    const survey=phone.locator('#pool-slip').getByRole('button',{name:/Survey Dry Sledway/})
    const quote=await survey.textContent()
    assert.match(quote,/\d+ stores/)
    if(roadbook)await phone.screenshot({path:path.join(dest,'surge-diversion.png')})
    else await phone.screenshot({path:path.join(dest,'03-surge-phone.png')})
    await act(1,survey)
    assert.equal(await phone.locator('#deck-name').textContent(),'Dry Sledway')
    assert.equal((await view(1)).me.order,null)
    const action=phone.locator('#deck-action')
    assert.equal(await action.textContent(),'Land · '+quote.split(' · ').at(-1))
    if(process.argv.includes('--ledger-detour')){
      await landLedger(phone,east)
      await phone.locator('#pool-log').getByRole('button',{name:quote}).press('Enter')
      assert.equal(await phone.locator('#target').inputValue(),String(at('Dry Sledway')))
      assert.match(await phone.locator('#quote').textContent(),/= 4 stores/)
      assert.equal((await view(1)).me.order,null)
      await phone.locator('#send').press('Enter')
      await phone.locator('#message').getByText(/Orders saved/).waitFor()
      await phone.reload();await phone.locator('.bridge-ready').waitFor()
    }else{
      await act(1,action)
      await action.getByText('Withdraw order').waitFor()
    }
    await advance(10)
    const calm=await view(1)
    assert.ok(calm.me.supplied.includes(west)&&calm.owners[at('Dry Sledway')]===calm.me.seat)
    await landLedger(phone,east)
    await phone.locator('#pool-log').getByText(/Cable running for T11/).waitFor()
    assert.match(await phone.locator('#register').textContent(),/Millpool ferry commissioned/)
    await phone.locator('#pool-log').getByRole('button',{name:'Inspect Willow Causeway'}).press('Enter')
    assert.equal(await phone.locator('#tile-name').textContent(),'Willow Causeway')
    assert.equal((await view(1)).me.order,null)
  }
  console.log('T7',poolControl?'unbuilt':'commissioned','builder stores',paid.me.stores,'T8 Willow route',route?.fee??'none','T9 Willow owner',storm.owners[west],'late stores',storm.me.stores,'supply',storm.me.supplied.length)
  assert.deepEqual(errors,[])
}
async function longReturn(){
  const mill=at('Rillwater Mill'),hook=at('Hook Weir'),coppice=at('High Coppice')
  const patrol=process.argv.includes('--patrol')
  await found(0,'Merehaven Toll')
  const first=captain((await view(0)).me.seat,patrol?'patrol':'blockade'),players=[first]
  async function post(i,a){
    const p=pages[i],v=await view(i)
    if(!a.order&&v.me.policy===a.policy&&(a.watchAt==null||v.watchPost===a.watchAt))return
    if(i===1&&a.order?.to===mill){
      await act(i,p.locator('#deck-nav'))
      await act(i,p.locator('#footing-choices button').filter({hasText:'Rillwater Mill'}))
    }
    await act(i,p.locator('#deck-ledger'))
    const packet=p.locator('#packet-mode')
    if(await packet.getAttribute('aria-pressed')==='true')await act(i,packet)
    await p.locator('#policy').selectOption(a.policy)
    if(a.watchAt!=null)await p.locator('#watch-at').selectOption(String(a.watchAt))
    await p.locator('#target').selectOption(a.order?String(a.order.to):'')
    if(a.order)await p.locator('#effort').selectOption(String(a.order.effort))
    const saved=p.waitForResponse(r=>r.url()===host.url+'/orders'&&r.request().method()==='POST')
    await act(i,p.locator('#send'))
    assert.ok((await saved).ok())
    const {me}=await view(i)
    assert.deepEqual(me.order,a.order)
    assert.equal(me.policy,a.policy)
    await act(i,p.locator('#back-bridge'))
  }
  if(bankLine){
    const watch=!process.argv.includes('--unwatched')
    const root=at('Rillwater Bank · H16'),bank=at('Rillwater Bank · H17'),outer=at('Rillwater Bank · G18')
    const land=(to,effort=1)=>to==null?null:{to,effort}
    for(let tide=4;tide<14;tide++){
      const to=[hook,at('Willow Causeway'),mill,coppice][tide-4]
      await post(0,{policy:tide<8?'harvest':'watch',...(tide<8?{}:{watchAt:hook}),order:land(to)})
      if(tide===11)await found(1,'West Bank Charter')
      if(tide>=11)await post(1,{policy:'harvest',order:land([root,bank][tide-11])})
      await advance(tide+1)
    }
    const p=pages[1]
    await p.setViewportSize({width:1120,height:760})
    await p.locator('#deck-nav').click()
    await p.locator('#footing-choices button').filter({hasText:'Inspect the watch'}).click()
    const line=p.locator('#bank-line')
    await line.getByRole('button',{name:'Trace to H17'}).click()
    await line.getByText('H17 depends on H16',{exact:true}).waitFor()
    await p.waitForTimeout(350)
    if(watch)await p.screenshot({path:path.join(dest,'western-cord.png')})
    const before=await view(1)
    await post(0,{policy:'watch',watchAt:hook,order:land(root,3)})
    assert.deepEqual(await view(1),before,'A sealed raid cannot change the defender’s chart')
    await post(1,{policy:'harvest',order:land(outer)})
    await p.setViewportSize({width:390,height:844})
    await line.getByRole('button',{name:'Trace to H16'}).press('Enter')
    const rival=await view(0)
    if(watch){
      await p.locator('#watch-policy').tap()
      await p.getByRole('button',{name:'Switch to harvest'}).first().waitFor()
      assert.equal((await view(1)).watchPost,root)
    }
    assert.deepEqual((await view(1)).me.order,land(outer),'A watch preserves the already filed expedition')
    assert.deepEqual(await view(0),rival,'The inspecting captain’s watch is private')
    await line.getByRole('button',{name:'Trace to H17'}).tap()
    await advance(15)
    const late=await view(1)
    assert.equal(late.me.supplied.includes(bank),watch)
    assert.equal(late.owners[bank],late.me.seat)
    await line.locator('small').getByText(watch?/watch posted/:/cut off/).waitFor()
    await p.waitForTimeout(180)
    await p.screenshot({path:path.join(dest,watch?'watch-held.png':'cord-broken.png')})
    if(!watch){
      await line.getByRole('button',{name:'Survey I17 · 5 stores'}).press('Enter')
      await p.locator('#deck-name').getByText('Hook Weir',{exact:true}).waitFor()
      assert.match(await p.locator('#deck-action').innerText(),/Challenge.*5 stores/)
      assert.equal((await view(1)).me.order,null,'Surveying must not spend or file')
    }
    await disconnect();await start();for(let i=0;i<2;i++)await open(i)
    const phone=pages[1]
    const recovered=await view(1)
    assert.deepEqual(recovered.me,late.me)
    await phone.locator('#coast-canvas').evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
    await phone.locator('#voyage').waitFor({state:'hidden'})
    if(await phone.locator('#packet-mode').getAttribute('aria-pressed')==='true')await phone.locator('#packet-mode').press('Enter')
    if(await phone.locator('#scope').getAttribute('aria-pressed')==='true')await phone.locator('#scope').press('Enter')
    await phone.locator('#map [data-id="'+bank+'"]').press('Enter')
    const log=phone.locator('#bank-log')
    await log.locator('small').getByText(watch?/watch posted/:/cut off/).waitFor()
    assert.equal(await phone.locator('#bank-ink path').count(),2)
    if(watch){
      await log.getByRole('button',{name:'Trace to H16'}).press('Enter')
      await log.getByRole('button',{name:'Switch to harvest'}).press('Enter')
      await log.getByRole('button',{name:'Post watch here'}).waitFor()
    }else{
      await log.getByRole('button',{name:/^Survey /}).press('Enter')
      const target=Number(await phone.locator('#target').inputValue())
      assert.equal(target,hook)
      assert.equal(await phone.locator('#effort').inputValue(),'3')
      assert.ok(recovered.routes.some(r=>r.to===target&&r.fee===2))
    }
    assert.deepEqual(errors,[])
    console.log('T14 same sealed raid and expansion; T15 '+(watch?'H16 held; H17 stayed supplied':'H16 lost; H17 stayed owned but cut off')+'. Two cold profiles, keyboard, mouse, touch and lost-WebGL chart passed.')
    return
  }
  for(let tide=4;tide<(patrol?20:19);tide++){
    if(tide===11){
      const incumbent=await view(0)
      assert.ok([mill,hook,coppice].every(id=>incumbent.owners[id]===first.seat))
      assert.equal(incumbent.watchPost,patrol?hook:mill);assert.equal(incumbent.me.policy,'watch')
      await found(1,'West Bank Charter')
      players.push({...captain((await view(1)).me.seat,'mixed'),guardRoot:patrol})
    }
    const views=await Promise.all(players.map((_,i)=>view(i)))
    const actions=players.map((c,i)=>decide(views[i],c))
    for(const [i,a] of actions.entries())await post(i,a)
    if(tide===13){
      await disconnect();await start();for(let i=0;i<2;i++)await open(i)
      const [inc,late]=await Promise.all([view(0),view(1)])
      assert.equal(late.me.order.to,hook);assert.equal(late.me.order.effort,3)
      assert.equal(inc.kingdoms[late.me.seat].order,undefined)
      assert.equal(inc.watchPost,patrol?hook:mill)
    }
    await advance(tide+1)
    const after=await Promise.all(players.map((_,i)=>view(i)))
    for(const [i,c] of players.entries())if(c.chosen!=null&&after[i].owners[c.chosen]!==c.seat&&!after[i].me.order)c.retry.set(c.chosen,tide+5)
    if(!patrol&&tide===13){
      assert.equal(after[0].owners[mill],first.seat)
      assert.ok(!after[0].me.supplied.includes(mill))
    }
    if(!patrol&&tide===16){
      const late=after[1],p=pages[1]
      assert.equal(late.owners[mill],late.me.seat);assert.equal(late.me.millReceipt.tide,17)
      assert.equal(views[1].forecast[0].region,greatSites[mill].isle)
      await p.locator('#deck-name').getByText('Rillwater Mill',{exact:true}).waitFor()
      await p.locator('#deck-detail').getByText(/Mill grain received/).waitFor()
      await p.screenshot({path:path.join(dest,'tide-17-mill.png')})
    }
    if(!patrol&&tide===17)assert.ok(!after[1].me.supplied.includes(mill))
    if(patrol&&tide===14){
      const late=after[1],bank=at('Rillwater Bank · H16')
      assert.equal(actions[0].order.to,bank);assert.equal(actions[0].order.effort,3)
      assert.equal(late.watchPost,bank)
      assert.ok(late.me.supplied.includes(bank))
      assert.ok(late.journal.at(-1).events.some(e=>e.kind==='held'&&e.tile===bank))
      const p=pages[1]
      await act(1,p.locator('#deck-nav'))
      await act(1,p.locator('#footing-choices button').filter({hasText:'Inspect the watch'}))
      await p.locator('#deck-detail').getByText(/Held T15.*Guard 3/).waitFor()
      await p.screenshot({path:path.join(dest,'tide-15-bank-watch.png')})
    }
    if((!patrol&&tide===18)||(patrol&&tide===19)){
      const [inc,late]=after
      assert.ok([hook,coppice].every(id=>inc.owners[id]===first.seat))
      if(patrol){
        assert.equal(inc.owners[mill],first.seat)
        assert.equal(inc.owners[at('Willow Causeway')],first.seat)
        assert.ok(late.me.supplied.includes(at('Rillwater Bank · H16')))
      }else{
        assert.ok(late.me.supplied.includes(mill))
        assert.equal(late.me.millReceipt.tide,19)
      }
      assert.equal(inc.kingdoms[late.me.seat].millReceipt,undefined)
      await disconnect();await start();for(let i=0;i<2;i++)await open(i)
      const recovered=await view(1)
      assert.deepEqual(recovered.me,late.me);assert.deepEqual((await view(0)).owners,inc.owners)
      if(patrol)console.log('T15 a three-crew raid failed at the late captain’s watched bank. T20 the incumbent retook the causeway and held the mill. Late captain retained two linked western banks across cold restart.')
      else console.log('T11 both mouths and a watched mill. T14 Hook cut; T17 sheltered challenge and private grain. T18 countercut; T19 paid western bank restores mill supply while incumbent controls both mouths. Both charters recovered after cold restart.')
    }
  }
  if(patrol){
    // The defended bank charter can spend a real order on freight while its watch remains ashore.
    const late=await view(1),yard=late.interregions.regions[0],p=pages[1]
    const source=yard.supply.rose?'rose':'fennec'
    const course=yard.courses.ridge.tide<=yard.courses.barge.tide?'ridge':'barge'
    if(!await p.locator('#deck-march').isVisible())await act(1,p.locator('#region-index'))
    await act(1,p.locator('#deck-march'))
    const desk=p.locator('#march-slip')
    await act(1,desk.getByRole('button',{name:'Visit '+(source==='rose'?'Rose Steps':'Fennec Pans')}))
    await act(1,desk.getByRole('button',{name:course==='ridge'?/^Ridge road/:/^Well & barge/}))
    await act(1,desk.locator('.march-file'))
    await desk.getByRole('button',{name:'Withdraw order'}).waitFor()
    const filed=await view(1)
    assert.equal(filed.me.order.course,course);assert.equal(filed.me.policy,'watch')
    assert.equal((await view(0)).kingdoms[filed.me.seat].order,undefined)
    let paid=null
    for(let tide=20;tide<30&&!paid;tide++){
      const a=decide(await view(0),first)
      await post(0,a);await advance(tide+1)
      const inc=await view(0),v=await view(1)
      if(first.chosen!=null&&inc.owners[first.chosen]!==first.seat&&!inc.me.order)first.retry.set(first.chosen,tide+5)
      if(tide===20)assert.equal(v.interregions.own.receipt.result,'loaded')
      if(v.interregions.own.receipt.result==='sold')paid=v
    }
    assert.ok(paid?.interregions.own.receipt.amount>yard.loadCost)
    assert.equal(paid.journal.at(-1).front,greatSites[mill].isle)
    assert.ok(paid.me.supplied.includes(at('Rillwater Bank · H16')))
    console.log('After cold return the guarded charter spent',yard.loadCost,'on',course,'freight and earned',paid.interregions.own.receipt.amount,'at T'+paid.tide+'.')
  }
  assert.deepEqual(errors,[])
}
async function firstRace(){
  await found(0,'Cedar Company')
  await file(0,'High Coppice');await advance(5)
  await found(1,'Willow Company')
  await file(0,'Tor Gate');await file(1,'Hook Weir',true)
  for(let i=0;i<2;i++){
    const chart=await view(i)
    assert.ok(chart.kingdoms.every(k=>!k||!('order' in k)))
  }
  await disconnect();await start();for(let i=0;i<2;i++)await open(i)
  assert.equal((await view(0)).me.order.to,at('Tor Gate'))
  assert.equal((await view(1)).me.order.to,at('Hook Weir'))
  await advance(6)
  await file(0,'Bracken Stair');await file(1,'Willow Causeway');await advance(7)
  await file(0,'Dry Sledway');await file(1,'Rillwater Mill')
  const millPage=pages[1]
  let finishFilm
  if(millPass){
    await millPage.locator('#deck-close').tap()
    if(!quiet){
      await millPage.setViewportSize({width:1280,height:800})
      await millPage.emulateMedia({reducedMotion:'no-preference'})
    }
    await millPage.locator('#deck-plus').tap()
    await millPage.waitForTimeout(650)
    if(process.argv.includes('--film')){
      finishFilm=await recordViewport(contexts[1],millPage,path.join(dest,'first-mill-grain.webm'),{everyNthFrame:1,frameLimit:120})
      await millPage.waitForTimeout(450)
    }
  }
  await advance(8)
  if(millPass){
    await millPage.waitForTimeout(1150)
    if(finishFilm)await finishFilm()
    if(!quiet)await millPage.screenshot({path:path.join(dest,'mill-close.png')})
    if(!baseline){
      const samples=await millPage.evaluate(()=>window.millFrames.filter(f=>f.tide===8&&f.paid))
      const angles=new Set(samples.map(f=>f.angle))
      assert.ok(quiet?angles.size===1:angles.size>=3,'Receipt should turn the on-screen wheel only in the motion view')
      assert.ok(Math.abs(samples.at(-1).stamp)<.0001)
      await refresh(1,8);await millPage.waitForTimeout(170)
      assert.equal(await millPage.evaluate(()=>window.millFrames.at(-1).angle),samples.at(-1).angle)
      console.log('Distinct mill-wheel poses on the credited tide:',angles.size)
      assert.ok(!(await pages[0].evaluate(()=>window.millFrames.some(f=>f.paid))))
    }
    console.log('Mill close',await millPage.evaluate(()=>window.frontierDraw))
    await millPage.setViewportSize({width:390,height:844})
    await millPage.emulateMedia({reducedMotion:'reduce'})
    await millPage.waitForTimeout(300)
    const draws=await millPage.locator('#coast-canvas').getAttribute('data-draws')
    await millPage.waitForTimeout(280)
    assert.equal(await millPage.locator('#coast-canvas').getAttribute('data-draws'),draws)
    await millPage.screenshot({path:path.join(dest,'mill-phone.png')})
    if(!baseline){
      await millPage.locator('#coast-canvas').tap({position:await millPage.evaluate(()=>window.millHit)})
      assert.equal(await millPage.locator('#deck-name').textContent(),'Rillwater Mill')
      assert.match(await millPage.locator('#deck-detail').textContent(),/Mill grain received/)
    }
  }
  const ridge=await view(0),river=await view(1)
  assert.equal(ridge.owners[at('Rillwater Mill')],river.me.seat)
  assert.deepEqual([ridge.me.supplied.length,river.me.supplied.length],[4,3])
  assert.deepEqual([ridge.me.stores,river.me.stores],[8,10])
  const p=pages[0];await p.locator('#deck-wide').press('Enter')
  await p.locator('#voyage[data-wide=true]').waitFor()
  const mark=p.locator('#strategic-atlas').getByRole('button',{name:'Rillwater Reach'})
  await mark.waitFor();await p.waitForTimeout(1000)
  if(!millPass)await p.screenshot({path:path.join(dest,'rillwater-overview.png')})
  await mark.press('Enter')
  await p.locator('#voyage[data-wide=false]').waitFor()
  assert.equal(await p.locator('#deck-name').textContent(),'Merehaven')
  await p.waitForTimeout(1100)
  console.log('1280 px, Merehaven',await p.evaluate(()=>window.frontierDraw))
  if(!millPass)await p.screenshot({path:path.join(dest,'merehaven-close.png')})
  await p.getByRole('button',{name:'Compare approaches'}).press('Enter')
  await p.locator('#deck-name').getByText('Harbour bearings').waitFor()
  if(millPass&&!quiet){
    await p.locator('#deck-close').press('Enter')
    await p.locator('#deck-minus').press('Enter')
    await p.waitForTimeout(950)
    await p.screenshot({path:path.join(dest,'river-fork.png')})
  }
  // Exercise the shipped accessible ledger after the same returning captain loses WebGL.
  const phone=pages[1]
  await phone.locator('#coast-canvas').evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  await phone.locator('#voyage').waitFor({state:'hidden'})
  if(await phone.locator('#packet-mode').getAttribute('aria-pressed')==='true')await phone.locator('#packet-mode').press('Enter')
  if(await phone.locator('#scope').getAttribute('aria-pressed')==='true')await phone.locator('#scope').press('Enter')
  assert.equal(await phone.locator('#map .tile').count(),153)
  assert.equal(await phone.locator('#map').getAttribute('viewBox'),'0 0 1000 840')
  await phone.locator('#map [data-id="'+at('Rillwater Mill')+'"]').click()
  assert.equal(await phone.locator('#tile-name').textContent(),'Rillwater Mill')
  if(millPass&&!baseline)assert.match(await phone.locator('#tile-reading').textContent(),/Mill grain received this tide/)
  if(millPass&&!baseline){
    await disconnect();await start();await open(1)
    const restored=await view(1)
    assert.equal(restored.me.millReceipt.tide,8);assert.equal(restored.me.stores,10)
    await pages[1].waitForFunction(()=>window.millFrames?.some(f=>f.paid))
    assert.ok(await pages[1].evaluate(()=>window.millFrames.filter(f=>f.paid).every(f=>f.angle===Math.PI*1.2)))
  }
  assert.deepEqual(errors,[])
  console.log('Two charter sessions, seven paid landings including two pending across restart; T8 stores 8/10, supplied 4/3. Fifth chart marker navigated to Merehaven. Captures in '+dest)
}
try{
  await mkdir(dest,{recursive:true});await start()
  browser=await chromium.launch({executablePath,headless:true})
  if(poolRun)await millpoolRun()
  else if(campaign)await longReturn()
  else await firstRace()
}finally{
  try{await disconnect()}finally{try{await browser?.close()}finally{await rm(dir,{recursive:true,force:true})}}
}

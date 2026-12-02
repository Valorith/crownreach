import assert from 'node:assert/strict'
import {mkdtemp,mkdir,rm} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {serve} from './server.mjs'
import {execFileSync} from 'node:child_process'
import {recordViewport} from './viewport-recording.mjs'

const before=process.argv.includes('--before'),visual=before||process.argv.includes('--visual')
const reference=new Map()
if(before)for(const file of ['coast-camera.js','coast-mesh.js','jungle-mesh.js'])
  reference.set(file,execFileSync('git',['show','5aa75bc:world/'+file],{encoding:'utf8'}))

const temp=await mkdtemp(path.join(os.tmpdir(),'cr-sedge-yard-'))
const joint=process.argv.includes('--rack-race')
const inventory=process.argv.includes('--inventory')
const packet=inventory||process.argv.includes('--packet'),seine=packet&&process.argv.includes('--seine')
const out=joint?path.join('outputs','alder-rack-race'):inventory?path.join('outputs','rainward-inventory'):packet?path.join('outputs','rainward-packet'):visual?path.join('outputs','sedge-riverbank',before?'before':'after'):path.join('outputs','sedge-house'),errors=[]
let browser
async function voyage(plan){
  let host,port=0,clock=0,file=path.join(temp,plan+'.sqlite')
  const people=[],cookies=[]
  async function start(){
    host=await serve({regions:'play',file,port,now:()=>clock})
    port=Number(new URL(host.url).port)
  }
  async function open(i){
    const context=await browser.newContext({storageState:cookies[i],viewport:i?{width:390,height:844}:{width:1120,height:768},
      hasTouch:Boolean(i),reducedMotion:'reduce'})
    const page=await context.newPage()
    people[i]={page,context};page.setDefaultTimeout(9000);page.on('pageerror',e=>errors.push(e.message))
    if(visual){
      for(const [file,body] of reference)if(file!=='coast-camera.js')
        await page.route('**/'+file,r=>r.fulfill({contentType:'text/javascript',body}))
      await page.route('**/coast-camera.js',async r=>{
        const response=await r.fetch(),src=reference.get('coast-camera.js')??await response.text(),mark='renderer.render(scene,camera)'
        assert.ok(src.includes(mark))
        const probe=`
          window.sedgeCost=[renderer.info.render.calls,renderer.info.render.triangles]
          const rotor=rigging?.userData.rotor
          if(rotor){
            const hit=rotor.localToWorld(new T.Vector3(.31,.10,.035)).project(camera)
            window.sedgeHit={x:(hit.x+1)*w/2,y:(1-hit.y)*h/2}
          }
          if(window.samples?.length<200)window.samples.push([now,performance.now()-submitted,rotor?.rotation.z??0])
        `
        await r.fulfill({response,body:src.replace(mark,'const submitted=performance.now();'+mark+probe)})
      })
    }
    await page.goto(host.url);await page.locator('.bridge-ready').waitFor()
    return page
  }
  async function close(){
    for(const [i,{context}] of people.entries()){cookies[i]=await context.storageState();await context.close()}
    people.length=0
    if(host){await host.close();host=null}
  }
  const act=(i,b)=>i?b.tap():b.press('Enter')
  const state=async i=>(await (await people[i].context.request.get(host.url+'/state')).json())
  async function found(i){
    const p=await open(i)
    await act(i,p.locator('#deck-found'));await p.locator('#deck-charter-name').fill(i?'Willow Packet':'Sedge Guild')
    await p.locator('#deck-merchant').check();await act(i,p.locator('#deck-founder button[type=submit]'))
    await p.locator('#footing-choices button').first().waitFor()
    return p
  }
  async function yard(i){
    const p=people[i].page
    if(!await p.locator('#deck-jungle').isVisible())await act(i,p.locator('#region-index'))
    await act(i,p.locator('#deck-jungle'))
    const desk=p.locator('#jungle-slip')
    await act(i,desk.getByRole('button',{name:'Visit Sedge House'}))
    return desk
  }
  async function until(tide){
    const v=await state(0)
    if(v.tide===tide)return
    clock=v.due+(tide-v.tide-1)*6*60*60*1000
    for(const [i,{page}] of people.entries()){
      await act(i,page.locator('#deck-refresh'))
      await page.locator('#deck-age').getByText('Tide '+tide,{exact:true}).waitFor()
    }
  }
  try{
    await start()
    const p=await found(0),desk=await yard(0)
    if(plan!=='idle'){
      await desk.locator('.sedge-plot summary').press('Enter')
      await desk.getByRole('button',{name:plan==='wheel'?'Twisting wheel':'Drying loft'}).press('Enter')
      await desk.getByText('One permanent plot · Sedge House').waitFor()
      assert.equal((await state(0)).me.order,null)
      await desk.locator('.booking-confirm').press('Enter')
      await desk.getByRole('button',{name:'Withdraw order'}).waitFor()
      assert.equal((await state(0)).interregions.jungle.sedgeFit,null)
    }
    await until(5)
    assert.equal((await state(0)).interregions.jungle.sedgeFit,plan==='idle'?null:plan)
    if(joint){
      const {rackRace}=await import('./rack-race-browser.mjs')
      await rackRace({temp,base:file,out,found,open,close,yard,until,state,
        restart:async(next,at)=>{file=next;clock=at;await start()},
        switchCourse:async(change)=>{await host.close();host=null;change(file);await start()},
        setTime:at=>{clock=at},time:()=>clock})
      return
    }
    if(packet){
      await until(14);const late=await found(1),phone=await yard(1)
      await phone.getByRole('button',{name:'Visit Crownleaf Loomhouse'}).tap()
      if(inventory){
        await phone.locator('.reed-terms [data-mark=bast]').waitFor()
        assert.ok(await late.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches))
      }
      await phone.locator('.reed-file').tap()
      if(inventory){
        assert.match(await phone.locator('.booking-confirm').innerText(),/1 store \+ 1 local bast bundle/)
        await phone.locator('.booking-head [data-mark=coil]').waitFor()
      }
      await phone.locator('.booking-confirm').tap()
      await phone.getByRole('button',{name:'Withdraw order'}).waitFor()
      assert.equal((await state(0)).interregions.own.braid??null,null)
      await until(15)
      const publicLoad=(await state(1)).interregions.jungle.packet
      assert.deepEqual(publicLoad,{source:'plait',course:'chute',at:'plait',step:0,eta:16})
      await phone.locator('.league-pennon').tap()
      await late.locator('#deck-name').getByText('Sedge House').waitFor()
      await late.locator('#coast-canvas[data-league-at=plait][data-league-mode=canoe]').waitFor()
      await late.locator('#deck-close').tap()
      if(!inventory&&!seine)await late.screenshot({path:path.join(out,'t15-league-launch-phone.png')})
      await yard(1);await phone.getByRole('button',{name:'Visit Crownleaf Loomhouse'}).tap()
      await phone.getByRole('button',{name:seine?/^Marsh seine$/:/Flood chute/}).tap()
      await phone.locator('.reed-file').tap();await phone.locator('.booking-confirm').tap()
      await phone.getByRole('button',{name:'Withdraw order'}).waitFor()
      if(inventory){
        await phone.locator('[data-parcel=filed] .parcel-inspect [data-mark=coil]').waitFor()
        assert.equal((await state(1)).interregions.own.cargo,null)
      }
      await close();await start();const keeper=await open(0),returning=await open(1)
      assert.equal((await state(1)).me.order.course,seine?'seine':'chute')
      assert.deepEqual((await state(0)).interregions.jungle.packet,publicLoad)
      const stage=await yard(0);await stage.locator('.league-pennon').press('Enter')
      await keeper.locator('#deck-close').press('Enter');await keeper.emulateMedia({reducedMotion:'no-preference'})
      const stop=process.argv.includes('--film')?await recordViewport(people[0].context,keeper,path.join(out,'heather-repair-packet.webm'),{everyNthFrame:2,frameLimit:150}):null
      try{
        await keeper.waitForTimeout(400);await until(16);await keeper.waitForTimeout(1300)
        await keeper.emulateMedia({reducedMotion:'reduce'});await yard(0)
        await stage.locator('.league-pennon').press('Enter');await keeper.waitForTimeout(400)
      }finally{if(stop)await stop()}
      await keeper.locator('#deck-name').getByText('Alder Rope Stage').waitFor()
      await keeper.locator('#coast-canvas[data-league-at=winch]').waitFor()
      if(!seine)await keeper.screenshot({path:path.join(out,'t16-alder-handoff.png')})
      await stage.getByRole('button',{name:/Rig twin lift/}).press('Enter')
      const seal=stage.locator('.booking-confirm')
      if(inventory){
        assert.equal((await state(0)).me.order,null)
        assert.match(await seal.innerText(),/3 stores \+ 1 public hawser/)
        assert.equal(await stage.locator('.regional-receipt').isVisible(),false)
        if(!await returning.locator('#deck-jungle').isVisible())await returning.locator('#region-index').tap()
        await returning.locator('#deck-jungle').tap()
        const ownDesk=returning.locator('#jungle-slip')
        await ownDesk.getByRole('button',{name:'Visit Crownleaf Loomhouse'}).tap()
        await ownDesk.locator('[data-parcel=aboard] .parcel-inspect [data-mark=coil]').waitFor()
        await ownDesk.getByRole('button',{name:'Visit Alder Rope Stage'}).tap()
        assert.equal(await ownDesk.locator('[data-bay=stock]').count(),1)
        assert.equal(await ownDesk.locator('[data-bay=due]').count(),1)
        await ownDesk.locator('.league-pennon [data-mark=coil]').waitFor()
        await returning.screenshot({path:path.join(out,'t16-public-and-reserved-phone.png')})
        // Confirmation itself discovers the cutoff while its old offer is still on screen.
        clock=(await state(0)).due
        await seal.press('Enter')
        await stage.locator('.booking-change').getByText('Terms changed. Review the route again.').waitFor()
        assert.equal((await state(0)).me.order,null);assert.ok(await seal.isDisabled())
        await stage.locator('.booking-back').press('Enter')
        await stage.getByRole('button',{name:/Rig twin lift/}).press('Enter')
        await keeper.screenshot({path:path.join(out,'t17-lift-quote.png')})
      }
      await seal.press('Enter')
      await stage.getByRole('button',{name:'Withdraw order'}).waitFor()
      if(inventory){
        await until(18);const paid=await state(1),works=await state(0)
        assert.deepEqual([paid.interregions.own.credit,works.interregions.own.credit,works.freshet.opens,works.interregions.jungle.rack],[2,0,19,1])
        const receipt=returning.locator('#jungle-slip .regional-receipt')
        await receipt.locator('summary').getByText('Your sale · +2 cr · T17').waitFor()
        await receipt.locator('summary').tap();await receipt.locator('[data-mark=coil]').waitFor()
        assert.equal(await stage.locator('.regional-receipt').isVisible(),false)
        console.log('T16: one Heather coil landed, one Willow coil reserved. Expired quote filed nothing. T17 private sale +2; renewed lift opened T19, builder +0.')
        return
      }
      if(seine){
        await until(18)
        const fish=await state(1)
        assert.deepEqual([fish.interregions.own.reedReceipt.course,fish.interregions.own.credit,fish.interregions.jungle.rack,fish.freshet.opens],['seine',1,0,18])
        await until(50);await stage.locator('.league-pennon').press('Enter')
        const next=(await state(1)).interregions.jungle.packet
        assert.deepEqual([next.course,next.eta],['meander',52])
        await until(51);await stage.locator('.league-pennon').press('Enter')
        await keeper.locator('#deck-name').getByText('Kingfisher Bend').waitFor()
        await keeper.locator('#deck-close').press('Enter')
        await keeper.screenshot({path:path.join(out,'t51-outer-ferry.png')})
        await close();await start();await open(0);await open(1)
        assert.equal((await state(0)).interregions.jungle.packet.at,'bend')
        await until(52);assert.equal((await state(1)).interregions.jungle.rack,1)
        console.log('Late captain supplied Marsh for 1 credit T18. Low-water Heather packet boarded T50, reached the bend T51 and delivered T52 after cold reopen.')
        return
      }
      await until(17)
      const paid=await state(1)
      assert.deepEqual([paid.interregions.own.credit,paid.interregions.jungle.rack,paid.freshet.opens],[2,1,18])
      assert.equal((await state(0)).interregions.own.credit,0)
      await until(18);assert.equal((await state(1)).freshet.closed,false)
      console.log('Heather delivered one real line T16, late Willow earned two credits T17, keeper reopened Alder T18.')
      return
    }
    await p.locator('#deck-close').press('Enter');await p.locator('#deck-plus').press('Enter')
    await p.waitForTimeout(350)
    await p.screenshot({path:path.join(out,'t05-'+plan+'.png')})
    if(visual&&plan==='wheel'){
      await p.emulateMedia({reducedMotion:'no-preference'});await p.waitForTimeout(300)
      await p.evaluate(()=>{window.samples=[]});await p.waitForTimeout(2200)
      const {cost,samples}=await p.evaluate(()=>({cost:window.sedgeCost,samples:window.samples.splice(0)}))
      const median=xs=>xs.sort((a,b)=>a-b)[Math.floor(xs.length/2)]
      console.log('close draw calls / triangles',cost,'frames',samples.length,'median interval / CPU submit ms',
        median(samples.slice(1).map((s,i)=>s[0]-samples[i][0])),median(samples.map(s=>s[1])))
      await p.emulateMedia({reducedMotion:'reduce'});await p.locator('#deck-wide').press('Enter')
      await p.locator('#voyage[data-wide=true]').waitFor();await p.locator('#strategic-atlas').getByRole('button',{name:/Rainward Weald/}).waitFor()
      await p.screenshot({path:path.join(out,'t05-strategic.png')})
      console.log('strategic draw',await p.evaluate(()=>window.sedgeCost))
      await p.locator('#strategic-atlas').getByRole('button',{name:/Rainward Weald/}).press('Enter')
      await p.locator('#voyage[data-wide=false]').waitFor()
    }
    if(plan==='idle'){
      // A captain without the 3D map can review and cancel either construction.
      await p.locator('#coast-canvas').evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
      const ledger=p.locator('#jungle-ledger')
      await ledger.getByRole('button',{name:'Visit Sedge House'}).press('Enter')
      await ledger.locator('.sedge-plot summary').press('Enter')
      await ledger.getByRole('button',{name:'Drying loft'}).press('Enter')
      await ledger.getByText('Finished coils keep four tides longer for all captains.').waitFor()
      await p.keyboard.press('Escape')
      assert.equal(await ledger.getByRole('button',{name:'Drying loft'}).evaluate(b=>b===document.activeElement),true)
      assert.equal((await state(0)).me.order,null)
      return
    }
    await until(6)
    await found(1);const work=await yard(1)
    await work.getByRole('button',{name:'Paired lay'}).tap()
    await work.locator('.reed-file').tap();await work.locator('.booking-confirm').tap()
    await work.getByRole('button',{name:'Withdraw order'}).waitFor()
    const film=visual&&plan==='wheel',late=people[1].page
    if(film){
      await late.locator('#deck-close').tap();await late.locator('#deck-plus').tap()
      await late.setViewportSize({width:1060,height:730});await late.emulateMedia({reducedMotion:'no-preference'})
      await late.waitForTimeout(500);await late.evaluate(()=>{window.samples=[]})
      const stop=before?null:await recordViewport(people[1].context,late,path.join(out,'two-ply-at-sedge.webm'),{everyNthFrame:1,frameLimit:170})
      try{
        await until(7);await late.waitForTimeout(1150);await until(8);await late.waitForTimeout(1250)
        const poses=await late.evaluate(()=>new Set(window.samples.map(s=>s[2])).size)
        if(!before)assert.ok(poses>=3,'Settled paired lay turns the actual wheel')
        assert.equal((await state(0)).interregions.own.braid??null,null)
        console.log('distinct rotor poses',poses)
      }finally{if(stop)await stop()}
      await late.emulateMedia({reducedMotion:'reduce'});await late.setViewportSize({width:390,height:844});await late.waitForTimeout(300)
      await late.screenshot({path:path.join(out,'t08-willow-phone.png')})
      await late.evaluate(()=>{window.samples=[]});await late.waitForTimeout(750)
      const idle=await late.evaluate(()=>window.samples.length);console.log('reduced 750ms idle draws',idle);assert.equal(idle,0)
      if(!before){
        await late.locator('#coast-canvas').tap({position:await late.evaluate(()=>window.sedgeHit)})
        await late.locator('#jungle-slip').waitFor();assert.equal(await late.locator('#deck-name').textContent(),'Sedge House')
      }
    }else await until(7)
    assert.equal((await state(1)).interregions.own.braid.ready,plan==='wheel'?8:9)
    if(plan==='loft')await until(15)
    await close();await start();await open(0);await open(1)
    const recovered=await state(1)
    assert.equal(recovered.me.name,'Willow Packet')
    assert.equal(recovered.interregions.jungle.sedgeFit,plan)
    const restored=await yard(1)
    await restored.getByRole('button',{name:film?/Reed ferries/i:/Flood chute/}).tap()
    await restored.locator('.reed-file').tap();await restored.locator('.booking-confirm').tap()
    await restored.getByRole('button',{name:'Withdraw order'}).waitFor()
    const arrival=film?11:plan==='wheel'?9:17
    await until(arrival)
    const v=await state(1)
    assert.equal(v.interregions.own.credit,4);assert.equal(v.interregions.own.reedReceipt.tide,arrival)
    assert.equal((await state(0)).interregions.own.credit,0)
    console.log(plan,'late captain arrived T'+arrival,'with',v.interregions.own.credit,'credits')
  }catch(error){
    for(const {page} of people)console.error(await page.locator('#jungle-slip').innerText(),await page.locator('#deck-name').textContent())
    console.error(errors);throw error
  }finally{await close()}
}
try{
  await mkdir(out,{recursive:true})
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
  console.log('Chrome',browser.version())
  for(const plan of packet||joint?['wheel']:['idle','wheel','loft'])await voyage(plan)
  assert.deepEqual(errors,[])
}finally{try{await browser?.close()}finally{await rm(temp,{recursive:true,force:true})}}

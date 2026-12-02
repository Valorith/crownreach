import assert from 'node:assert/strict'
import {mkdtemp,mkdir,rm} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {serve} from './server.mjs'

const temp=await mkdtemp(path.join(os.tmpdir(),'cr-sedge-yard-'))
const out=path.join('outputs','sedge-house'),errors=[]
let browser
async function voyage(plan){
  let host,port=0,clock=0
  const people=[],cookies=[]
  async function start(){
    host=await serve({regions:'play',file:path.join(temp,plan+'.sqlite'),port,now:()=>clock})
    port=Number(new URL(host.url).port)
  }
  async function open(i){
    const context=await browser.newContext({storageState:cookies[i],viewport:i?{width:390,height:844}:{width:1120,height:768},
      hasTouch:Boolean(i),reducedMotion:'reduce'})
    const page=await context.newPage()
    people[i]={page,context};page.setDefaultTimeout(9000);page.on('pageerror',e=>errors.push(e.message))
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
    await p.locator('#deck-close').press('Enter');await p.locator('#deck-plus').press('Enter')
    await p.waitForTimeout(350)
    await p.screenshot({path:path.join(out,'t05-'+plan+'.png')})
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
    await until(7)
    assert.equal((await state(1)).interregions.own.braid.ready,plan==='wheel'?8:9)
    if(plan==='loft')await until(15)
    await close();await start();await open(0);await open(1)
    const recovered=await state(1)
    assert.equal(recovered.me.name,'Willow Packet')
    assert.equal(recovered.interregions.jungle.sedgeFit,plan)
    const restored=await yard(1)
    await restored.getByRole('button',{name:/Flood chute/}).tap()
    await restored.locator('.reed-file').tap();await restored.locator('.booking-confirm').tap()
    await restored.getByRole('button',{name:'Withdraw order'}).waitFor()
    const arrival=plan==='wheel'?9:17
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
  for(const plan of ['idle','wheel','loft'])await voyage(plan)
  assert.deepEqual(errors,[])
}finally{try{await browser?.close()}finally{await rm(temp,{recursive:true,force:true})}}

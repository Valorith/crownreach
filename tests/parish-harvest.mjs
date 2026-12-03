// Match the same landless opening in separate packaged Workers. Only the disposable
// deadlines move. All charters, construction, freight and payments use the normal handler.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {mkdir,mkdtemp,rm} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'
import {openCaptainMap} from './fixtures/captain-map.mjs'

const temp=await mkdtemp(path.join(os.tmpdir(),'crownreach-parish-'))
const output='outputs/parish-harvest',capture=process.argv.includes('--capture')
const chrome=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p=>p&&existsSync(p))
let browser
async function run(branch){
  const storage=path.join(temp,branch),errors=[],sessions=[]
  let game=await openPackagedGame({storage}),page
  async function req(i,url,body){
    const r=await game.dispatch(url,{method:body?'POST':'GET',headers:{cookie:sessions[i],origin:playOrigin,'content-type':'application/json'},body:body&&JSON.stringify(body)})
    const v=await r.json();assert.ok(r.ok,url+' '+JSON.stringify(v.error));return v
  }
  const state=i=>req(i,'/state')
  async function enter(who,name,kind){
    const i=sessions.length;sessions.push(await game.captain(who))
    return req(i,'/found',{name,path:kind,mooring:0})
  }
  async function put(i,order,policy='harvest'){
    await req(i,'/orders',{tide:(await state(i)).tide,policy,order})
  }
  async function tide(t){
    await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-50).run()
    const [a,b]=await Promise.all([state(0),state(1)]);assert.equal(a.tide,t);assert.equal(b.tide,t)
    return b
  }
  async function reopen(){
    await page?.context().close();page=null;await game.close();game=await openPackagedGame({storage,first:false})
  }
  async function inspect(i,phone=false){
    await page?.context().close()
    page=await openCaptainMap(browser,()=>game,sessions[i],phone,errors)
    await page.locator('#deck-view').press('Enter')
    await page.locator('#paper-chart select').selectOption('tile-35')
    await page.locator('#deck-view').press('Enter')
    const desk=page.locator('#estate-granary')
    if(!await desk.evaluate(node=>node.open))await desk.locator(':scope > summary').press('Enter')
    await desk.locator('.grain-state').waitFor()
    return desk
  }
  try{
    const crown=await enter('North','Tern Crown','crown')
    const pilot=await enter('South','Bend Charter','merchant')
    await put(0,null,'watch')
    await put(1,branch==='parish'?{to:35,effort:2}:{type:'regional-load',source:'rose',course:'barge',region:'ochre'})
    await tide(5);await tide(6)
    if(branch==='parish'){
      const desk=await inspect(1)
      const [r]=await Promise.all([page.waitForResponse(x=>new URL(x.url()).pathname==='/orders'&&x.request().method()==='POST'),desk.getByRole('button',{name:/^Build/}).press('Enter')]);assert.ok(r.ok())
      assert.deepEqual((await state(1)).me.order,{type:'build',tile:35});assert.equal((await state(0)).houses.sites.length,0)
    }
    await tide(7)
    if(branch==='parish'&&capture){
      await inspect(1);await page.screenshot({path:output+'/before-service.png'})
    }
    const at8=await tide(8)
    const rack=at8.relief.stock[36]
    console.log(branch,'T8',JSON.stringify({land:at8.me.supplied,credit:at8.interregions.own.credit,stores:at8.me.stores,seals:at8.me.seals,publicRack:rack}))
    const mark={tide:8,tile:36,seat:crown.me.seat}
    if(branch==='parish'){assert.deepEqual(at8.houses.sites[0].lastHelp,mark);assert.equal(rack,2);assert.equal(at8.me.seals,5)}
    else {assert.equal(at8.interregions.own.receipt.amount,5);assert.equal(rack,1)}
    await tide(9)
    const late=await enter('Late','Late Packet','merchant')
    const quote=late.relief.quotes.find(q=>q.from===36)??late.relief.quotes[0]
    assert.ok(quote&&late.routes.length>0);assert.equal(late.houses.sites[0]?.lastHelp,undefined)
    await put(2,{type:'packet',from:quote.from,course:quote.course,call:quote.call})
    const counts=[late.relief.quotes.length,late.routes.length]
    await reopen()
    let paid
    for(let t=10;t<=13;t++){
      await tide(t)
      const own=(await state(2)).me.lastDelivery
      if(own?.result==='delivered')paid=own
    }
    assert.ok(paid);console.log(branch,'T9 late options',counts,'delivery',JSON.stringify(paid))
    if(branch==='parish'){
      const view=await state(1);assert.ok(view.journal.every(e=>e.tide>8))
      assert.deepEqual(view.houses.sites[0].lastHelp,mark)
      assert.deepEqual((await state(0)).houses.sites[0].lastHelp,mark)
      const stranger=await state(2);assert.ok(!('lastHelp' in stranger.houses.sites[0]));assert.ok(!('stock' in stranger.houses.sites[0]))
      const desk=await inspect(1);assert.match(await desk.innerText(),/T8 · Seed grain kept Tern Spice Gardens harvesting/)
      if(capture)await page.screenshot({path:output+'/returned-steward.png'})
      await desk.getByRole('button',{name:'Visit Tern Spice Gardens, the harvest supplied'}).press('Enter')
      await page.locator('#deck-name').getByText('Tern Spice Gardens',{exact:true}).waitFor()
      assert.equal(await page.locator('#deck-name').evaluate(el=>el===document.activeElement),true)
      const shared=await inspect(0,true)
      assert.match(await shared.innerText(),/T8 · Seed grain kept Tern Spice Gardens harvesting/)
      if(capture)await page.screenshot({path:output+'/recipient-phone.png'})
      await shared.getByRole('button',{name:'Visit Tern Spice Gardens, the harvest supplied'}).tap()
      await page.locator('#deck-name').getByText('Tern Spice Gardens',{exact:true}).waitFor()
      assert.equal((await state(0)).me.order,null)
      assert.equal((await state(1)).me.order,null)
      assert.equal(pilot.me.seat,view.me.seat)
    }
    assert.deepEqual(errors,[])
  }finally{try{await page?.context().close()}finally{await game.close()}}
}
try{
  if(capture)await mkdir(output,{recursive:true})
  browser=await chromium.launch({executablePath:chrome})
  await run('freight');await run('parish')
}finally{try{await browser?.close()}finally{await rm(temp,{recursive:true,force:true,maxRetries:4,retryDelay:120})}}

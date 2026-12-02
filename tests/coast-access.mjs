// Browser inputs against the normal, signed-out solo build. The profile and clock are disposable.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {mkdtemp,mkdir,rm} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {Miniflare} from 'miniflare'

const chrome=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(f=>f&&existsSync(f))
const profile=await mkdtemp(path.join(os.tmpdir(),'crownreach-access-')),out='outputs/coast-access'
const worker=new Miniflare({host:'127.0.0.1',cf:false,modules:true,scriptPath:'dist/server/index.js',compatibilityDate:'2026-06-01',d1Databases:['DB'],outboundService:()=>{throw Error('Unexpected external request')}})
const start=Date.UTC(2024,4,10),baseline=process.argv.includes('--observe'),capture=process.argv.includes('--capture')
let ctx,p,cdp,tide=4
const errors=[],writes=[]
const portrait={width:390,height:844},landscape={width:844,height:390}
const [opening,turned]=process.argv.includes('--rotate')?[landscape,portrait]:[portrait,landscape]
async function tabTo(control){
  await control.waitFor()
  for(let i=0;i<220;i++){
    if(await control.evaluate(el=>el===document.activeElement))return
    await p.keyboard.press('Tab')
  }
  throw Error('Keyboard could not reach '+String(control)+' '+await control.evaluate(el=>JSON.stringify({disabled:el.disabled,group:el.parentElement.innerText,active:document.activeElement.id})))
}
async function key(control){await tabTo(control);await p.keyboard.press('Enter')}
const id=k=>p.locator('#'+k)
const button=(root,name)=>root.getByRole('button',{name})
async function open(url,viewport){
  ctx=await chromium.launchPersistentContext(profile,{executablePath:chrome,headless:true,viewport,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'})
  p=ctx.pages()[0];p.setDefaultTimeout(7000)
  p.on('pageerror',e=>errors.push(e.message))
  await ctx.route('**/*',r=>{
    const req=r.request()
    if(new URL(req.url()).origin!==url||req.method()!=='GET'){writes.push(req.method()+' '+req.url());return r.abort()}
    return r.continue()
  })
  cdp=await ctx.newCDPSession(p)
  await p.clock.install({time:new Date(start+(tide-4)*60000+(tide>4?9000:0))})
  await p.goto(url);await tabTo(p.getByRole('link',{name:'Four-region solo practice'}));await p.keyboard.press('Enter')
  await p.locator('.bridge-ready').waitFor()
}
async function saved(){
  return p.evaluate(()=>new Promise((resolve,reject)=>{
    const op=indexedDB.open('crownreach-solo-soundings')
    op.onerror=()=>reject(op.error)
    op.onsuccess=()=>{const db=op.result,tx=db.transaction('voyages'),get=tx.objectStore('voyages').get('coast')
      tx.oncomplete=()=>{db.close();const {world,seat}=get.result;resolve({seat,order:world.kingdoms[seat]?.order,owners:world.owners,stage:world.interregions.markets.ochre.uplandRack??0,lots:world.interregions.markets.ochre.riverLots,receipt:world.interregions.traders[seat]?.receipt,credit:world.interregions.traders[seat]?.credit})}
    }
  }))
}
async function advance(n){
  await p.clock.fastForward((n-tide)*60000);tide=n
  await id('deck-age').getByText('Tide '+n,{exact:true}).waitFor()
}
async function hold(control){
  const b=await control.boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2
  assert.ok(await control.evaluate((el,pt)=>el.contains(document.elementFromPoint(...pt)),[x,y]),'Covered touch target')
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1,radiusX:5,radiusY:5}]})
}
async function release(){await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(180)}
async function shot(file){if(capture)await p.screenshot({path:path.join(out,file+'.png')})}
async function march(){
  if(!await id('deck-march').isVisible())await key(id('region-index'))
  await key(id('deck-march'));return id('march-slip')
}
try{
  if(capture)await mkdir(out,{recursive:true})
  const url=(await worker.ready).origin
  await open(url,opening)
  if(!baseline){
    await key(id('deck-ledger'));assert.ok(await id('logbook-title').evaluate(el=>el===document.activeElement))
    await p.keyboard.press('Shift+Tab');assert.ok(await id('back-bridge').evaluate(el=>el===document.activeElement))
    await p.keyboard.press('Enter')
  }
  await key(id('deck-found'));await tabTo(id('deck-charter-name'));await p.keyboard.type('Willow Survey')
  await tabTo(p.locator('#deck-founder button[type=submit]'));await p.keyboard.press('Enter')
  await key(button(id('footing-choices'),/Carry rose salt/))
  let desk=id('march-slip')
  const barge=()=>button(desk,/^Well & barge/),file=()=>desk.locator('.march-file')
  await key(id('deck-plus'));await p.waitForTimeout(350)
  assert.ok(await id('deck-plus').evaluate(el=>el===document.activeElement))
  await key(barge());await tabTo(file())
  await p.setViewportSize(turned)
  await advance(5)
  await desk.getByText('Quote changed. Review a route before booking.',{exact:true}).waitFor()
  assert.equal((await saved()).order,null)
  await key(barge());await tabTo(file())
  // Keep a finger on the priced confirmation as the map disappears.
  assert.equal((await saved()).order,null,'Reviewing a route must not file it')
  await hold(file())
  await id('coast-canvas').evaluate(el=>el.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  await id('bridge-status').waitFor();await release()
  const lostOrder=(await saved()).order,lossFocus=await p.evaluate(()=>document.activeElement.id||document.activeElement.tagName)
  console.log('Graphics loss with a held booking:',lostOrder,'focus',lossFocus)
  desk=id('march-ledger')
  if(!baseline){assert.equal(lostOrder,null,'Graphics loss must not file a booking');assert.equal(lossFocus,'bridge-status')}
  if(lostOrder)await key(button(desk,'Withdraw order'))
  await key(barge());await key(file());await button(desk,'Withdraw order').waitFor()
  assert.equal((await saved()).order.course,'barge')
  await ctx.close();ctx=null;tide=9;await open(url,opening)
  assert.equal((await saved()).credit,5)
  desk=await march();await key(button(desk,'Visit Fennec Pans'));await key(barge());await key(file())
  await desk.getByText('Withdraw order',{exact:true}).waitFor();assert.equal((await saved()).order.source,'fennec')
  await advance(13)
  const second=await saved();console.log('Second sale',second.lots,second.receipt);assert.equal(second.lots,2)
  desk=await march();await key(button(desk,'Visit Galehaven Smokehouse'));await key(button(desk,'Visit Amber Dye Gardens'))
  const rack=id('estate-rack')
  await key(button(rack,/Build drying floor/))
  const withdraw=button(rack,'Withdraw construction');await withdraw.waitFor()
  await hold(withdraw);await advance(14)
  await button(rack,/Roof the salt loft/).waitFor();await release()
  const afterHold=await saved()
  console.log('Finger held on Withdraw across floor settlement; order after lift:',afterHold.order)
  assert.equal(afterHold.stage,1)
  if(afterHold.order){
    if(!baseline)assert.fail('A retained finger filed the newly offered upgrade')
    await key(button(rack,'Withdraw construction'))
  }
  await key(button(rack,/Roof the salt loft/));await advance(15)
  assert.equal((await saved()).stage,2)
  await rack.getByText(/Reedbank salt loft.*7 public racks/).waitFor()
  if(!baseline){
    const settled=rack.getByRole('status')
    assert.match(await settled.textContent(),/7 public racks.*your work opened/)
    assert.ok(await settled.evaluate(el=>document.activeElement===el),'Roof completion kept the keyboard at the settled parcel')
  }
  await shot('settled-loft-'+(opening===portrait?'portrait':'landscape'))
  await key(id('deck-nav'));await key(button(id('footing-choices'),/Scout a landing/))
  const land=id('deck-action');await land.waitFor();assert.match(await land.innerText(),/Land/)
  assert.equal((await saved()).order,null)
  if(!baseline){
    await tabTo(land);await hold(land)
    await id('coast-canvas').evaluate(el=>el.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
    await id('bridge-status').waitFor();await release()
    assert.equal((await saved()).order,null,'Lifting after a lost chart must not claim land')
    await ctx.close();ctx=null;await open(url,opening)
    await key(id('deck-nav'));await key(button(id('footing-choices'),/Scout a landing/))
  }
  const claim=id('deck-action');await key(claim);await claim.getByText('Withdraw order').waitFor()
  const target=(await saved()).order.to
  await ctx.close();ctx=null;tide=17;await open(url,turned)
  const returned=await saved();assert.equal(returned.owners[target],returned.seat);assert.equal(returned.order,null)
  await key(id('deck-ledger'))
  const focus=()=>p.evaluate(()=>document.activeElement.id||document.activeElement.tagName)
  const entered=await focus();await p.keyboard.press('Tab');const next=await focus()
  console.log('Cold capture, logbook entry and following Tab:',target,entered,next)
  await id('return-summary').getByText(/Gained/).waitFor();await shot('capture-logbook-'+(turned===portrait?'portrait':'landscape'))
  if(!baseline){assert.equal(entered,'return-title');assert.equal(next,'ack-return')}
  assert.equal((await saved()).order,null)
  if(!baseline){
    await id('coast-canvas').evaluate(el=>el.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
    await id('bridge-status').waitFor();desk=id('march-ledger')
    await key(button(desk,'Visit Rose Steps'));await key(barge());await tabTo(file())
    await hold(file());await p.clock.fastForward(60000);tide++
    await desk.getByText('Quote changed. Review a route before booking.',{exact:true}).waitFor();await release()
    assert.equal((await saved()).order,null)
    assert.equal(await desk.getAttribute('data-quoted')??await desk.locator('[data-quoted]').first().getAttribute('data-quoted'),'false')
  }
  assert.deepEqual(errors,[]);assert.deepEqual(writes,[])
}finally{try{await ctx?.close()}finally{try{await worker.dispose()}finally{await rm(profile,{recursive:true,force:true,maxRetries:3})}}}

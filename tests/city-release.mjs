import assert from 'node:assert/strict'
import path from 'node:path'
import {setTimeout as sleep} from 'node:timers/promises'
import {chromium} from 'playwright-core'

export const catalogRoutes=['/catalog','/catalog/access','/catalog/items','/catalog/edition.js','/catalog/request']
const use=(p,b)=>p.viewportSize().width===390?b.tap():b.press('Enter')
async function march(p){
  if(!await p.locator('#deck-march').isVisible())await use(p,p.locator('#region-index'))
  await use(p,p.locator('#deck-march'))
  return p.locator('#march-slip')
}
async function orderSalt(p,pan){
  const desk=await march(p)
  await use(p,desk.getByRole('button',{name:'Visit '+pan}))
  await use(p,desk.getByRole('button',{name:/^Well & barge/}))
  await use(p,desk.locator('.march-file'))
  await desk.getByRole('button',{name:'Withdraw order'}).waitFor()
}
async function parcel(p){
  const desk=await march(p)
  await use(p,desk.getByRole('button',{name:'Visit Galehaven Smokehouse'}))
  await use(p,desk.getByRole('button',{name:'Visit Amber Dye Gardens'}))
  return p.locator('#estate-rack')
}
async function file(p,level){
  const rack=await parcel(p)
  await use(p,rack.getByRole('button',{name:level===1?/Build drying floor/:/Roof the salt loft/}))
  await rack.getByRole('button',{name:'Withdraw construction'}).waitFor()
}
function noLab(value){
  const data=JSON.stringify(value)
  for(const token of ['"itemEdition"','"draft"','sailmakers-hall','juniper-cure','rope-shed'])assert.ok(!data.includes(token),token)
}
export async function soloWorks(p,{save,advance,out,label}){
  const starting=await save(p);noLab(starting)
  const seat=starting.seat,initial=starting.world.interregions.traders[seat]
  assert.equal(initial.credit,5);assert.equal(starting.world.tide,8)
  await file(p,1);await advance(9)
  let s=await save(p)
  assert.equal(s.world.interregions.markets.ochre.uplandRack,1)
  assert.equal(s.world.interregions.traders[seat].credit,4)
  await p.locator('#estate-rack .ward-stage [data-mark=dryingFloor]').waitFor()
  await orderSalt(p,'Fennec Pans');await advance(13)
  s=await save(p)
  assert.equal(s.world.interregions.traders[seat].receipt.result,'sold')
  const balance=s.world.interregions.traders[seat].credit
  await file(p,2);await advance(14)
  const final=await save(p);noLab(final)
  assert.equal(final.world.interregions.markets.ochre.uplandRack,2)
  assert.equal(final.world.interregions.traders[seat].credit,balance-2)
  await p.locator('#estate-rack').getByText(/Reedbank salt loft.*7 public racks/).waitFor()
  await p.locator('#estate-rack .ward-stage [data-mark=saltLoft]').waitFor()
  await use(p,p.locator('#deck-close'));await use(p,p.locator('#deck-plus'))
  await p.screenshot({path:path.join(out,label+'-solo-loft.png')})
  assert.equal(await p.locator('#edition-ledger').count(),0)
  return final
}

// A browser transport for the private HTTPS origin. Only the emulated Sites owner
// header is added. Browser cookies, Origin, request bodies and Worker replies pass through.
export async function privateWorks({mf,db,origin,gate,chrome,cookies,found,out}){
  const browser=await chromium.launch({executablePath:chrome,headless:true})
  const errors=[],pages=[]
  let rendezvous=null
  try{
    for(const [i,cookie] of cookies.entries()){
      const ctx=await browser.newContext({viewport:i?{width:390,height:844}:{width:1080,height:760},hasTouch:Boolean(i),reducedMotion:'reduce',serviceWorkers:'block'})
      const split=cookie.indexOf('=')
      await ctx.addCookies([{name:cookie.slice(0,split),value:cookie.slice(split+1),url:origin,secure:true,httpOnly:true,sameSite:'Lax'}])
      await ctx.route('**/*',async route=>{
        const req=route.request()
        if(new URL(req.url()).origin!==origin){errors.push('Unexpected origin');return route.abort()}
        const headers={...await req.allHeaders(),...gate}
        if(rendezvous&&new URL(req.url()).pathname==='/state'){
          rendezvous.visitors.add(i)
          if(rendezvous.visitors.size===2)rendezvous.arrived.resolve()
          await rendezvous.release.promise
        }
        const reply=await mf.dispatchFetch(req.url(),{method:req.method(),headers,body:req.postDataBuffer()??undefined,redirect:'manual'})
        await route.fulfill({status:reply.status,headers:Object.fromEntries(reply.headers),body:Buffer.from(await reply.arrayBuffer())})
      })
      const p=await ctx.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message));pages.push(p)
      await p.goto(origin);await p.locator('.bridge-ready').waitFor()
      await found(p,i?'Bend Wharf':'Fen Salthouse','merchant')
    }
    const [a,b]=pages
    const read=p=>p.evaluate(async()=>{const r=await fetch('/state');if(!r.ok)throw Error('State '+r.status);return r.json()})
    const both=()=>Promise.all(pages.map(read))
    const interval=12000
    // Arm only the two timing fields of this disposable row once. All following
    // deadlines, orders, competition, stock and D1 journal writes are the release Worker's.
    const due=Date.now()+interval
    const armed=await db.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?,'$.tideLength',?),revision=revision+1 WHERE id=1 AND json_extract(state,'$.tide')=4").bind(due,interval).run()
    assert.equal(armed.meta.changes,1)
    await Promise.all([orderSalt(a,'Rose Steps'),orderSalt(b,'Fennec Pans')])
    const filed=await both()
    assert.notEqual(filed[0].me.seat,filed[1].me.seat)
    assert.deepEqual(filed.map(v=>v.me.order.source),['rose','fennec'])
    async function reach(tide){
      const remaining=due+(tide-5)*interval-Date.now()
      assert.ok(remaining>-interval,'Missed fixture window at T'+tide)
      // Hold both real browser reads at the transport boundary. Inspect the still
      // unresolved tide, then release both against the same due Worker and D1 row.
      if(tide>=9)rendezvous={visitors:new Set(),arrived:Promise.withResolvers(),release:Promise.withResolvers()}
      await sleep(Math.max(0,remaining+15))
      const reading=both()
      if(rendezvous){
        let timer
        try{
          await Promise.race([rendezvous.arrived.promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Missing simultaneous charter read')),8000)})])
          const before=await db.prepare("SELECT json_extract(state,'$.tide') AS tide FROM preview_sea WHERE id=1").first()
          assert.equal(before.tide,tide-1)
        }finally{clearTimeout(timer);rendezvous.release.resolve();rendezvous=null}
      }
      const views=await reading
      for(const v of views){assert.equal(v.tide,tide);noLab(v)}
      await Promise.all(pages.map(async p=>{
        await use(p,p.locator('#deck-refresh'))
        await p.locator('#deck-age').getByText('Tide '+tide,{exact:true}).waitFor()
      }))
      return views
    }
    const first=await reach(8)
    assert.deepEqual(first.map(v=>v.interregions.own.receipt.result).sort(),['sold','waiting'])
    const paid=await reach(9)
    for(const v of paid){assert.equal(v.interregions.own.receipt.result,'sold');assert.ok(v.interregions.own.credit>1)}
    const total=views=>views.reduce((n,v)=>n+v.interregions.own.credit,0)
    const unavailable=await a.evaluate(async v=>{
      const response=await fetch('/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
        tide:v.tide,policy:v.me.policy,order:{type:'ward-build',region:'ochre',tile:48,level:1,structure:'sailmakers-hall'}
      })})
      return {status:response.status,body:await response.json()}
    },paid[0])
    assert.equal(unavailable.status,409);assert.match(unavailable.body.error,/public rack/)
    assert.equal((await read(a)).me.order,null)
    await file(a,1)
    assert.equal((await read(b)).me.order,null)
    assert.equal((await read(b)).interregions.regions[0].uplandRack,0)
    await file(b,1)
    const floor=await reach(10)
    assert.deepEqual(floor.map(v=>v.interregions.own.wardReceipt.accepted).sort(),[false,true])
    assert.equal(total(floor),total(paid)-1)
    const other=floor.findIndex(v=>!v.interregions.own.wardReceipt.accepted)
    await file(pages[other],2)
    const roof=await reach(11)
    assert.equal(total(roof),total(floor)-2)
    assert.deepEqual(roof[0].interregions.regions[0],roof[1].interregions.regions[0])
    assert.equal(roof[0].interregions.regions[0].capacity,7)
    assert.equal(roof[0].interregions.regions[0].uplandRack,2)
    assert.deepEqual((await both()).map(v=>v.interregions),roof.map(v=>v.interregions))
    const rows=await db.prepare('SELECT tide FROM preview_tides WHERE tide BETWEEN 5 AND 11 ORDER BY tide').all()
    assert.deepEqual(rows.results.map(r=>r.tide),[5,6,7,8,9,10,11])
    await b.reload();await b.locator('.bridge-ready').waitFor()
    const desk=await parcel(b);await desk.getByText(/Reedbank salt loft.*7 public racks/).waitFor()
    await b.screenshot({path:path.join(out,'private-d1-phone-loft.png')})
    assert.equal((await read(b)).me.seat,filed[1].me.seat)
    assert.deepEqual(errors,[])
    console.log('Private D1 sale, floor and roof totals:',[paid,floor,roof].map(total),'journal:',rows.results.map(r=>r.tide))
  }finally{rendezvous?.release.resolve();await browser.close()}
}

import assert from 'node:assert/strict'
import test from 'node:test'
import {readFile,mkdtemp,rm} from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import {randomBytes,createHash} from 'node:crypto'
import {Miniflare} from 'miniflare'
import {checkpoint} from '../homecoming.mjs'
import {emulator,localPreview,origin,owner} from './local.mjs'
import {issuerFixture} from '../../tests/fixtures/issuer.mjs'
import {fixtureLogin} from '../../tests/fixtures/google-session.mjs'
import {openSea} from '../store.mjs'
import {createCoast,createReliefCoast,chart,found,setOrders,PERIOD} from '../engine.mjs'

const temp=()=>mkdtemp(path.join(os.tmpdir(),'soundings-private-d1-'))
const request=(mf,route,headers={},input)=>mf.dispatchFetch(origin+route,{
  redirect:'manual',method:input===undefined?'GET':'POST',headers:{...(input===undefined?{}:{origin,'content-type':'application/json'}),...headers},
  ...(input===undefined?{}:{body:JSON.stringify(input)})})
const gate={'oai-authenticated-user-id':owner}
const issuer=issuerFixture()
let serial=0
async function profile(a,subject='preview-'+(++serial)){
  const cookie=await fixtureLogin(a.db,issuer,subject,'',origin)
  return {...gate,cookie}
}
test('unmodified Worker requires the configured native owner and origin for assets, private reads and founding',async()=>{
  const dir=await temp()
  let a
  try{
    a=await emulator(dir)
    for(const h of [{},{'oai-authenticated-user-id':'another-local-fixture'}]){
      for(const route of ['/','/state','/pilot.js'])assert.equal((await request(a.mf,route,h)).status,403)
      assert.equal((await request(a.mf,'/found',h,{name:'Wren'})).status,403)
    }
    assert.equal((await a.mf.dispatchFetch('https://different.invalid/state',{headers:gate})).status,403)
    assert.equal((await a.db.prepare('SELECT COUNT(*) AS n FROM preview_sea').first()).n,0)
    assert.equal((await request(a.mf,'/state',{...gate,'x-google-subject':'pretend'})).status,401)
    assert.equal((await request(a.mf,'/_local/accounts',gate)).status,404)
    assert.equal((await request(a.mf,'/auth/google',gate)).status,503)
    const p=await profile(a,'wren')
    const create={name:'Wren',path:'crown'}
    assert.equal((await request(a.mf,'/found',{...p,origin:'https://different.invalid'},create)).status,403)
    assert.equal((await request(a.mf,'/found',gate,create)).status,401)
    const founded=await request(a.mf,'/found',p,create)
    assert.equal(founded.status,201)
    assert.equal((await founded.json()).me.name,'Wren')
    assert.equal((await request(a.mf,'/state',{...p,'oai-authenticated-user-id':'another-local-fixture'})).status,403)
    assert.equal((await request(a.mf,'/found',p,{name:'Another charter'})).status,409)
    const secondDevice=await profile(a,'wren'),stranger=await profile(a,'another-wren')
    assert.notEqual(secondDevice.cookie,p.cookie)
    assert.equal((await request(a.mf,'/found',secondDevice,create)).status,200)
    assert.equal((await (await request(a.mf,'/state',secondDevice)).json()).me.name,'Wren')
    assert.equal((await (await request(a.mf,'/state',stranger)).json()).me,null)
    assert.match(await (await request(a.mf,'/',p)).text(),/Private world playtest/)
    assert.equal((await request(a.mf,'/auth/logout',p,{})).status,303)
    assert.equal((await request(a.mf,'/state',p)).status,401)
    assert.equal((await request(a.mf,'/state',secondDevice)).status,200)
    await a.db.prepare('UPDATE sessions SET expires=0 WHERE subject=?').bind('wren').run()
    assert.equal((await request(a.mf,'/state',secondDevice)).status,401)
    assert.equal(await fixtureLogin(a.db,issuer,'bad-nonce','nonce',origin),null)
    assert.ok(issuer.stats.pkce>0 && issuer.stats.jwks>0)
  }finally{await a?.mf.dispose();await rm(dir,{recursive:true,force:true})}
})

test('concurrent books and visit-driven D1 tides match SQLite including private checkpoints through restart and bounded catch-up',async()=>{
  const dir=await temp()
  let time=Date.UTC(2026,11,1)+1,a
  const now=()=>time
  const local=openSea(':memory:',now,createReliefCoast)
  const localView=token=>JSON.parse(JSON.stringify(local.read(token)))
  try{
    a=await emulator(dir,{now})
    const call=(route,h,input)=>request(a.mf,route,h,input)
    const read=async h=>(await call('/state',h)).json()
    const [m,c,returningMerchant]=await Promise.all([profile(a,'merchant'),profile(a,'crown'),profile(a,'merchant')])
    const [lm,lc]=[local.issueGuest(),local.issueGuest()]
    const mooring=(await read(m)).entrance.ports[0].home
    const merchant={name:'Lantern',mooring,path:'merchant'}, crown={name:'Cairn',path:'crown'}
    const created=await Promise.all([call('/found',m,merchant),call('/found',returningMerchant,merchant),call('/found',c,crown)])
    assert.deepEqual(created.slice(0,2).map(r=>r.status).sort(),[200,201])
    assert.equal(created[2].status,201)
    local.found(lm,merchant.name,mooring,'merchant');local.found(lc,crown.name,undefined,'crown')
    assert.deepEqual(await read(m),localView(lm));assert.deepEqual(await read(c),localView(lc))
    const prior=await read(c),mv=await read(m)
    const q=mv.relief.quotes.filter(q=>q.from===108 && q.port===65).sort((a,b)=>a.arrival-b.arrival)[0]
    const book={tide:4,policy:'watch',order:{type:'packet',from:q.from,call:q.call,course:q.course}}
    const landing={tide:4,policy:'watch',order:{to:52,effort:2}}
    assert.equal((await call('/orders',m,book)).status,200);assert.deepEqual(await read(c),prior)
    const other=await read(m)
    assert.equal((await call('/orders',c,landing)).status,200);assert.deepEqual(await read(m),other)
    assert.deepEqual((await Promise.all([call('/orders',m,book),call('/orders',c,landing)])).map(r=>r.status),[200,200])
    local.order(lm,book);local.order(lc,landing)
    await a.mf.dispose();a=await emulator(dir,{now})
    assert.deepEqual(await read(m),localView(lm));assert.deepEqual(await read(c),localView(lc))
    time+=4*PERIOD
    const arrivals=await Promise.all([call('/orders',c,landing),call('/state',m),call('/state',c),call('/orders',m,book)])
    assert.deepEqual(arrivals.map(r=>r.status),[409,200,200,409])
    assert.deepEqual(await read(m),localView(lm));assert.deepEqual(await read(c),localView(lc))
    assert.equal((await read(m)).relief.delivery.tide,7)
    assert.equal((await read(c)).homecoming.elapsed,4)
    time+=31*PERIOD
    const batch=await call('/state',m)
    assert.equal(batch.status,202);assert.deepEqual(await batch.json(),{settling:true,tide:32})
    local.advance();local.advance()
    const all=await Promise.all([read(m),read(c),read(c),read(m)])
    assert.deepEqual(all[0],localView(lm));assert.deepEqual(all[1],localView(lc))
    assert.deepEqual(all[1],all[2]);assert.deepEqual(all[0],all[3])
    const rows=await a.db.prepare('SELECT tide FROM preview_tides ORDER BY tide').all()
    assert.deepEqual(rows.results.map(r=>r.tide),local.history())
    assert.equal(rows.results.length,39)
    assert.equal((await call('/ack',m,{tide:39})).status,200)
    local.acknowledge(lm,39)
    assert.deepEqual(await read(m),localView(lm));assert.deepEqual(await read(c),all[1])
    const next=(await read(m)).moorings.find(p=>p.home!==mooring).home
    assert.equal((await call('/moor',m,{home:next,tide:39})).status,200)
    local.shift(lm,next,39)
    assert.deepEqual(await read(m),localView(lm))
    assert.equal((await call('/moor',m,{home:mooring,tide:39})).status,409)
    assert.deepEqual(await read(c),localView(lc))
    for(let n=0;n<3;n++){
      const lateCrown=await profile(a)
      assert.equal((await call('/found',lateCrown,{name:'Late crown '+n,path:'crown'})).status,201)
    }
    const arrival=await profile(a)
    assert.equal((await call('/found',arrival,{name:'Late arrival',path:'crown'})).status,409)
    const accepted=await call('/found',arrival,{name:'Late arrival',path:'merchant'})
    assert.equal(accepted.status,201)
    const lateMerchant=await accepted.json()
    assert.equal(lateMerchant.me.stores,4);assert.equal(lateMerchant.me.supplied.length,0)
    assert.ok(lateMerchant.routes.length>0 || lateMerchant.relief.quotes.length>0)
  }finally{local.close();await a?.mf.dispose();await rm(dir,{recursive:true,force:true})}
})

test('an original cookie-era D1 save migrates unchanged and its captain can explicitly bind it only once',async()=>{
  const dir=await temp(),time=Date.UTC(2026,11,1)+1
  let old,a
  try{
    old=new Miniflare({host:'127.0.0.1',cf:false,modules:true,script:'export default {fetch(){return new Response(null)}}',
      compatibilityDate:'2026-05-15',d1Persist:dir,d1Databases:['WORLD_DB']})
    const db=await old.getD1Database('WORLD_DB'),migration='0000_pearl_narrows_preview.sql'
    const sql=await readFile(new URL('./drizzle/'+migration,import.meta.url),'utf8')
    await db.batch([...sql.split('--> statement-breakpoint').map(q=>db.prepare(q.trim())),
      db.prepare('CREATE TABLE preview_local_migrations(name TEXT PRIMARY KEY)'),
      db.prepare('INSERT INTO preview_local_migrations VALUES(?)').bind(migration)])
    const world=createCoast(time,true),seat=found(world,'Wren & Tide',undefined,'crown')
    setOrders(world,seat,{tide:4,policy:'watch',order:{to:52,effort:2}})
    const state=JSON.stringify(world),mark=JSON.stringify(checkpoint(chart(world,seat)))
    const token=randomBytes(32).toString('hex'),oldDigest=createHash('sha256').update(token).digest('hex')
    const bearer='__Host-soundings_preview='+token
    await db.batch([db.prepare('INSERT INTO preview_sea VALUES(1,7,?)').bind(state),
      db.prepare('INSERT INTO preview_charters VALUES(?,?,?,?)').bind(oldDigest,owner,seat,mark),
      ...world.journal.map(e=>db.prepare('INSERT INTO preview_tides VALUES(?,?)').bind(e.tide,JSON.stringify(e)))])
    await old.dispose();old=null
    a=await emulator(dir,{now:()=>time})
    const same=await profile(a,'wren'),other=await profile(a,'second-wren')
    const proof={...same,cookie:same.cookie+'; '+bearer}
    const call=(route,h,body)=>request(a.mf,route,h,body)
    const read=async h=>(await call('/state',h)).json()
    assert.equal((await a.db.prepare('SELECT state FROM preview_sea').first()).state,state)
    assert.equal((await read(same)).me,null)
    assert.equal((await call('/state',{...gate,cookie:bearer})).status,401)
    assert.equal((await call('/account/link',other,{})).status,409)
    assert.match(await (await call('/',proof)).text(),/Link this charter/)
    assert.equal((await read(proof)).me,null)
    assert.equal((await call('/account/link',{...proof,origin:'https://other.invalid'},{})).status,403)
    assert.equal((await call('/account/link',proof,{})).status,303)
    assert.equal((await call('/account/link',{...other,cookie:other.cookie+'; '+bearer},{})).status,409)
    assert.equal((await read(other)).me,null)
    const fresh=await profile(a,'wren'),v=await read(fresh)
    assert.equal(v.me.seat,seat);assert.equal(v.me.name,'Wren & Tide');assert.deepEqual(v.me.order,{to:52,effort:2})
    assert.equal((await a.db.prepare('SELECT state FROM preview_sea').first()).state,state)
    assert.equal((await a.db.prepare('SELECT checkpoint FROM preview_charters WHERE seat=?').bind(seat).first()).checkpoint,mark)
    assert.equal((await a.db.prepare('SELECT count(*) AS n FROM preview_charters').first()).n,1)
  }finally{await old?.dispose();await a?.mf.dispose();await rm(dir,{recursive:true,force:true})}
})

test('the local adapter exposes no synthetic sign-in until explicitly enabled',async()=>{
  const dir=await temp()
  let app
  try{
    app=await localPreview(dir)
    const home=await (await fetch(app.url)).text()
    assert.match(home,/Google sign-in is unavailable/);assert.doesNotMatch(home,/Use a local test account/)
    assert.equal((await fetch(app.url+'/_local/accounts')).status,404)
    assert.equal((await fetch(app.url+'/state')).status,401)
  }finally{await app?.close();await rm(dir,{recursive:true,force:true})}
})

test('old pilot DB preserves a berth and one Reedbank repair across concurrent D1 reads and restart',async()=>{
  const dir=await temp(),start=Date.UTC(2026,11,1)+1
  let a,time=start;const now=()=>time
  const read=async h=>(await request(a.mf,'/state',h)).json()
  const post=async(route,h,body)=>{const r=await request(a.mf,route,h,body);assert.ok(r.ok,await r.text())}
  try{
    a=await emulator(dir,{now,regions:'rainward'})
    const left=await profile(a,'fishery-left'),right=await profile(a,'fishery-right')
    await post('/found',left,{name:'One',path:'merchant',mooring:0})
    await post('/found',right,{name:'Two',path:'merchant',mooring:0})
    const tender={tide:4,policy:'shelter',order:{type:'regional-load',region:'ochre',source:'rose',course:'barge'}}
    await post('/orders',left,tender);const old=await read(left)
    assert.equal(old.interregions.fishery,undefined)
    await a.mf.dispose();a=await emulator(dir,{now,regions:'play'})
    const after=await read(left);assert.deepEqual(after.me,old.me);assert.equal(after.due,old.due)
    assert.equal(after.interregions.fishery.version,4);time=start+5*PERIOD
    const v=await read(left);assert.equal(v.tide,9);assert.equal(v.interregions.fishery.stamp.kind,'salt')
    const hidden=await read(right);await post('/orders',left,{...tender,tide:9,order:{type:'loft-berth'}})
    assert.deepEqual(await read(right),hidden)
    await a.mf.dispose();a=await emulator(dir,{now,regions:'play'});time+=PERIOD
    const [winner,publicView]=await Promise.all([read(left),read(right)])
    assert.equal(winner.interregions.fishery.berth.seat,v.me.seat);assert.deepEqual(winner.interregions.fishery.berth,publicView.interregions.fishery.berth)
    assert.equal(winner.interregions.own.credit,v.interregions.own.credit-1);assert.deepEqual((await read(left)).interregions,winner.interregions)
    time=start+14*PERIOD
    assert.equal((await read(left)).interregions.regions[0].towpath.crest,21)
    await post('/orders',left,{...tender,tide:18})
    time=start+17*PERIOD
    const convoy=await read(left);assert.equal(convoy.interregions.own.cargo.at,'slip')
    await post('/orders',right,{tide:21,policy:'shelter',order:{type:'river-timber',region:'ochre',crest:21,use:'repair'}})
    assert.deepEqual(await read(left),convoy)
    await a.mf.dispose();a=await emulator(dir,{now,regions:'play'});time+=PERIOD
    const [carrier,repairer]=await Promise.all([read(left),read(right)])
    assert.equal(carrier.interregions.own.receipt.tide,22);assert.equal(carrier.interregions.own.receipt.result,'sold')
    assert.equal(repairer.interregions.own.timberReceipt.accepted,true)
    assert.equal(carrier.interregions.regions[0].towpath.opens,22)
    assert.deepEqual((await read(left)).interregions,carrier.interregions)
    assert.deepEqual((await read(right)).interregions,repairer.interregions)
  }finally{await a?.mf.dispose();await rm(dir,{recursive:true,force:true})}
})

test('a standing watch from another device preserves the charter’s filed landing across D1 restart',async()=>{
  const dir=await temp()
  let a,time=Date.UTC(2026,11,1)+1
  const now=()=>time
  const read=async h=>(await request(a.mf,'/state',h)).json()
  const post=async(route,h,input)=>{
    const response=await request(a.mf,route,h,input)
    assert.ok(response.ok,await response.text())
  }
  try{
    a=await emulator(dir,{now,regions:'play'})
    const main=await profile(a,'alder'),second=await profile(a,'alder'),observer=await profile(a,'birch')
    await post('/found',main,{name:'Alder',path:'merchant',mooring:0})
    await post('/orders',main,{tide:4,policy:'harvest',order:{to:24,effort:1}})
    time+=PERIOD
    const landed=await read(main);assert.deepEqual(landed.me.supplied,[24])
    await post('/orders',main,{tide:5,policy:'harvest',order:{to:35,effort:1}})
    const visible=await read(observer)
    await post('/orders',second,{tide:5,standing:true,policy:'watch',watchAt:24})
    assert.deepEqual(await read(observer),visible)
    await a.mf.dispose();a=await emulator(dir,{now,regions:'play'})
    const back=await read(main);assert.equal(back.watchPost,24);assert.deepEqual(back.me.order,{to:35,effort:1})
    time+=PERIOD
    const [one,two]=await Promise.all([read(main),read(second)])
    assert.equal(one.owners[35],one.me.seat);assert.equal(one.watchPost,24)
    assert.deepEqual(one,two)
  }finally{await a?.mf.dispose();await rm(dir,{recursive:true,force:true})}
})

test('a cold D1 net boat and concurrent tide visits settle one fare, one seine and one smoked catch',async()=>{
  const dir=await temp(),start=Date.UTC(2026,11,2)
  let a,time=start
  const now=()=>time
  const read=async h=>(await request(a.mf,'/state',h)).json()
  const post=async(route,h,body)=>{
    const response=await request(a.mf,route,h,body)
    assert.ok(response.ok,await response.text())
  }
  const file=(h,tide,order)=>post('/orders',h,{tide,policy:'shelter',order})
  try{
    a=await emulator(dir,{now,regions:'play'})
    const knotter=await profile(a,'seine-crew'),salter=await profile(a,'seine-salt')
    for(const [h,name] of [[knotter,'Reed Frame'],[salter,'Pan Ferry']])await post('/found',h,{name,path:'merchant',mooring:0})
    await file(knotter,4,{type:'braid',region:'rainward',site:'loom',pattern:'quick'})
    time+=PERIOD;await read(knotter)
    await file(salter,5,{type:'regional-load',region:'ochre',source:'rose',course:'barge'})
    const visible=await read(salter)
    await file(knotter,5,{type:'braid-ship',region:'rainward',course:'seine'})
    assert.deepEqual(await read(salter),visible)
    time+=2*PERIOD;assert.equal((await read(knotter)).interregions.own.cargo.at,'bend')
    await a.mf.dispose();a=await emulator(dir,{now,regions:'play'})
    time+=PERIOD
    const [first,second]=await Promise.all([read(knotter),read(knotter)])
    assert.deepEqual(first,second);assert.equal(first.interregions.own.credit,1)
    assert.equal(first.interregions.winter.nets,1);assert.equal(first.interregions.jungle.seine,'drying')
    time+=2*PERIOD
    const [crew,seller]=await Promise.all([read(knotter),read(salter)])
    assert.deepEqual([crew.interregions.fishery.stamp.kind,seller.interregions.fishery.stamp.kind],['nets','salt'])
    assert.equal(crew.interregions.jungle.worked,10);assert.equal(crew.interregions.winter.extraCatch,1)
    assert.equal(crew.interregions.own.credit,1);assert.deepEqual((await read(knotter)).interregions,crew.interregions)
  }finally{await a?.mf.dispose();await rm(dir,{recursive:true,force:true})}
})

test('two charters keep pilot and packet orders private through D1 restart and settle one retainer and delivery',async()=>{
  const dir=await temp()
  let time=Date.UTC(2026,11,1)+1,app
  const now=()=>time
  try{
    app=await emulator(dir,{now})
    const call=(route,h,input)=>request(app.mf,route,h,input)
    const read=async h=>(await call('/state',h)).json()
    for(let i=0;i<4;i++)assert.equal((await call('/found',await profile(app),{name:'Founder '+i})).status,201)
    const guild=await profile(app,'pilot-guild'),courier=await profile(app,'pilot-courier')
    for(const [h,name] of [[guild,'Pilot Guild'],[courier,'Reed Courier']])
      assert.equal((await call('/found',h,{name,path:'merchant',mooring:0})).status,201)
    const file=(h,tide,order)=>call('/orders',h,{tide,policy:'harvest',order})
    const cargo=(call,from)=>({type:'packet',call,from,course:'outside'})
    assert.equal((await file(guild,4,cargo('3.2',108))).status,200)
    time+=24*PERIOD
    const g=await read(guild)
    assert.equal(g.relief.standing,2)
    const offer=g.relief.pilotOffers.find(p=>p.leg==='Alder crossing'&&p.tide===32)
    const before=await read(courier)
    const packet=cargo('4.25',65)
    assert.ok(offer)
    assert.equal((await file(guild,28,offer)).status,200)
    assert.deepEqual(await read(courier),before)
    const sealed=await read(guild)
    assert.equal((await file(courier,28,packet)).status,200)
    assert.deepEqual(await read(guild),sealed)
    await app.mf.dispose();app=await emulator(dir,{now})
    assert.deepEqual((await read(courier)).me.order,packet)
    assert.deepEqual((await read(guild)).me.order,offer)
    time+=PERIOD
    const [guide,load]=await Promise.all([read(guild),read(courier)])
    assert.equal(guide.me.stores,8)
    assert.equal(guide.relief.pilots.length,1)
    assert.equal(load.relief.cargo.arrival,33)
    assert.equal((await file(guild,28,offer)).status,409)
    time+=4*PERIOD
    const [first,again]=await Promise.all([read(courier),read(courier)])
    assert.deepEqual(first,again)
    assert.equal(first.me.pilotPass.tide,32)
    assert.equal(first.relief.delivery.tide,33)
    const rows=await app.db.prepare('SELECT record FROM preview_tides WHERE tide BETWEEN 29 AND 33').all()
    const events=rows.results.flatMap(r=>JSON.parse(r.record).events)
    assert.equal(events.filter(e=>e.kind==='pilots-funded').length,1)
    assert.equal(events.filter(e=>e.kind==='relief'&&e.seat===first.me.seat&&e.tile===108).length,1)
    assert.equal(rows.results.length,5)
  }finally{await app?.mf.dispose();await rm(dir,{recursive:true,force:true})}
})

test('a sealed parish mill survives a cold Worker and concurrent captains settle one public load',async()=>{
  const dir=await temp()
  let a,time=Date.UTC(2026,11,1)+1
  const now=()=>time,read=async h=>(await request(a.mf,'/state',h)).json()
  const post=async(route,h,input)=>{
    const response=await request(a.mf,route,h,input)
    assert.ok(response.ok,await response.text())
  }
  try{
    a=await emulator(dir,{now,regions:'play'})
    const owner=await profile(a,'mill-keeper'),hauler=await profile(a,'mill-hauler')
    await post('/found',owner,{name:'Mill keeper',path:'merchant',mooring:0})
    await post('/orders',owner,{tide:4,policy:'harvest',order:{to:35,effort:1}})
    time+=PERIOD;await post('/orders',owner,{tide:5,policy:'harvest',order:{type:'build',tile:35}})
    time+=PERIOD;await post('/found',hauler,{name:'Packet crew',path:'merchant',mooring:0})
    const before=await read(hauler)
    await post('/orders',owner,{tide:6,policy:'harvest',order:{type:'build',tile:35,fitting:'packet-mill'}})
    assert.deepEqual(await read(hauler),before)
    await a.mf.dispose();a=await emulator(dir,{now,regions:'play'})
    assert.equal((await read(owner)).me.order.fitting,'packet-mill')
    time+=PERIOD
    const [keeper,visitor]=await Promise.all([read(owner),read(hauler)])
    assert.equal(keeper.me.stores,6);assert.equal(keeper.houses.sites[0].stock,0)
    assert.equal(visitor.houses.sites[0].stock,undefined);assert.equal(visitor.relief.stock[36],1)
    assert.equal(keeper.journal.at(-1).events.filter(e=>e.kind==='packet-grist').length,1)
    assert.deepEqual(await read(owner),keeper)
    const quote=visitor.relief.quotes.find(q=>q.from===36)
    await post('/orders',hauler,{tide:7,policy:'harvest',order:{type:'packet',from:36,call:quote.call,course:quote.course}})
    time+=(quote.arrival-7)*PERIOD
    const paid=await read(hauler);assert.equal(paid.me.lastDelivery.credited,3)
    assert.deepEqual(await read(hauler),paid)
  }finally{await a?.mf.dispose();await rm(dir,{recursive:true,force:true})}
})

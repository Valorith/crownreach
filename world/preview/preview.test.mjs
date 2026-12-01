import assert from 'node:assert/strict'
import test from 'node:test'
import {mkdtemp,rm} from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import {emulator,origin,owner} from './local.mjs'
import {openSea} from '../store.mjs'
import {createCoast,PERIOD} from '../engine.mjs'

const temp=()=>mkdtemp(path.join(os.tmpdir(),'soundings-private-d1-'))
const request=(mf,route,headers={},input)=>mf.dispatchFetch(origin+route,{
  method:input===undefined?'GET':'POST',headers:{...(input===undefined?{}:{origin,'content-type':'application/json'}),...headers},
  ...(input===undefined?{}:{body:JSON.stringify(input)})})
const gate={'oai-authenticated-user-id':owner}
async function profile(mf){
  const r=await request(mf,'/state',gate)
  assert.equal(r.status,200)
  const cookie=r.headers.get('set-cookie')
  assert.match(cookie,/; Path=\/; Secure; HttpOnly; SameSite=Strict/)
  return {...gate,cookie:cookie.split(';')[0]}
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
    const p=await profile(a.mf)
    const create={name:'Wren',path:'crown'}
    assert.equal((await request(a.mf,'/found',{...p,origin:'https://different.invalid'},create)).status,403)
    assert.equal((await request(a.mf,'/found',gate,create)).status,403)
    const founded=await request(a.mf,'/found',p,create)
    assert.equal(founded.status,201)
    assert.equal((await founded.json()).me.name,'Wren')
    assert.equal((await request(a.mf,'/state',{...p,'oai-authenticated-user-id':'another-local-fixture'})).status,403)
    assert.equal((await request(a.mf,'/found',p,{name:'Another charter'})).status,409)
    assert.match(await (await request(a.mf,'/',p)).text(),/Private world playtest/)
  }finally{await a?.mf.dispose();await rm(dir,{recursive:true,force:true})}
})

test('concurrent books and visit-driven D1 tides match SQLite including private checkpoints through restart and bounded catch-up',async()=>{
  const dir=await temp()
  let time=Date.UTC(2026,11,1)+1,a
  const now=()=>time
  const local=openSea(':memory:',now,t=>createCoast(t,true))
  const localView=token=>JSON.parse(JSON.stringify(local.read(token)))
  try{
    a=await emulator(dir,{now})
    const call=(route,h,input)=>request(a.mf,route,h,input)
    const read=async h=>(await call('/state',h)).json()
    const [m,c]=await Promise.all([profile(a.mf),profile(a.mf)])
    const [lm,lc]=[local.issueGuest(),local.issueGuest()]
    const mooring=(await read(m)).entrance.ports[0].home
    const merchant={name:'Lantern',mooring,path:'merchant'}, crown={name:'Cairn',path:'crown'}
    const created=await Promise.all([call('/found',m,merchant),call('/found',m,merchant),call('/found',c,crown)])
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
      const lateCrown=await profile(a.mf)
      assert.equal((await call('/found',lateCrown,{name:'Late crown '+n,path:'crown'})).status,201)
    }
    const arrival=await profile(a.mf)
    assert.equal((await call('/found',arrival,{name:'Late arrival',path:'crown'})).status,409)
    const accepted=await call('/found',arrival,{name:'Late arrival',path:'merchant'})
    assert.equal(accepted.status,201)
    const lateMerchant=await accepted.json()
    assert.equal(lateMerchant.me.stores,4);assert.equal(lateMerchant.me.supplied.length,0)
    assert.ok(lateMerchant.routes.length>0 || lateMerchant.relief.quotes.length>0)
  }finally{local.close();await a?.mf.dispose();await rm(dir,{recursive:true,force:true})}
})

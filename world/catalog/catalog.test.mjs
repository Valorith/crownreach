import test from 'node:test'
import assert from 'node:assert/strict'
import os from 'node:os'
import path from 'node:path'
import {mkdtemp,rm} from 'node:fs/promises'
import {openCatalog} from './store.mjs'
import {seeds,validate} from './registry.mjs'
import {startLab} from './lab.mjs'
import {createReliefCoast,chart,found,setOrders,tick} from '../engine.mjs'
import {openAtlas} from '../regional-trade.mjs'
async function temp(t){
  const d=await mkdtemp(path.join(os.tmpdir(),'crownreach-register-'))
  t.after(()=>rm(d,{recursive:true,force:true}));return d
}
const draft=(db,item,revision)=>db.change({action:'draft',id:item.id,revision,item})
const action=(db,action,id,revision)=>db.change({action,id,revision})
test('registered icons and structure stages, strict field bounds and permanent keys',()=>{
  for(const i of seeds)assert.equal(validate(i),i)
  const ward=seeds.at(-1),salt=seeds[0]
  for(const stages of [[],[['reedbank-floor']],['missing'],['hoisted-salt'],['reedbank-floor','reedbank-floor'],['reedbank-loft','reedbank-floor']])assert.throws(()=>validate({...ward,stages}))
  for(const change of [{footprint:2},{icon:'unknown'},{price:20}])assert.throws(()=>validate({...ward,...change}))
  for(const change of [{loadCost:0},{loadCost:2.5},{loadCost:4},{model:'estate-granary'},{id:'constructor'},{type:'structure'}])assert.throws(()=>validate({...salt,...change}))
})
test('draft, activate, conflict, retire and cold reopen preserve editions and reserve retired IDs',async t=>{
  const d=await temp(t),f=path.join(d,'register.sqlite');let db=openCatalog(f)
  try{
    const old=db.snapshot(),salt={...old.items.salt,label:'Sunpan salt',icon:'salt',loadCost:3}
    draft(db,salt,1);assert.deepEqual(db.snapshot(),old)
    assert.throws(()=>action(db,'activate','salt',1),/Another edit/)
    action(db,'activate','salt',2);assert.equal(db.snapshot().edition,2)
    assert.throws(()=>action(db,'retire','salt',3),/required/)
    assert.throws(()=>action(db,'delete','salt',3),/retained/)
    const custom={id:'sailcloth',type:'goods',label:'Woven sailcloth',icon:'awning',unit:'crate',model:null}
    draft(db,custom,0);action(db,'activate',custom.id,1)
    const printed=db.snapshot()
    action(db,'retire',custom.id,2);assert.equal(db.snapshot().items.sailcloth,undefined)
    assert.deepEqual(printed.items.sailcloth,custom)
    assert.throws(()=>draft(db,custom,3),/reserved/)
    const future={...salt,label:'Next press'};draft(db,future,3)
    db.close();db=openCatalog(f)
    assert.deepEqual(db.list().items.find(r=>r.id==='salt').draft,future)
    assert.deepEqual(db.snapshot().items.salt,salt)
  }finally{db.close()}
})
test('existing filed price, placed ward and cargo remain on the world edition after activation or retirement',()=>{
  const db=openCatalog(':memory:')
  try{
    function coast(edition){
      const w=createReliefCoast(0);if(edition)w.itemEdition=edition
      openAtlas(w);const s=found(w,'Parcel Pilot',0,'merchant')
      return {w,s}
    }
    const put=({w,s},order)=>setOrders(w,s,{policy:w.kingdoms[s].policy,tide:w.tide,order})
    const original=coast(db.snapshot()),legacy=coast(),load={type:'regional-load',region:'ochre',source:'rose',course:'barge'}
    put(original,load);put(legacy,load)
    draft(db,{...seeds[0],loadCost:3},1);action(db,'activate','salt',2)
    const changed=coast(db.snapshot());put(changed,load)
    for(const m of [original,legacy,changed])tick(m.w)
    const read=m=>chart(m.w,m.s)
    assert.equal(read(original).me.stores,read(legacy).me.stores)
    assert.equal(read(changed).me.stores,read(original).me.stores-1)
    assert.equal(read(changed).interregions.own.cargo.good,'salt')
    assert.equal(read(legacy).interregions.itemEdition,undefined)
    for(let k=0;k<3;k++)for(const m of [original,changed])tick(m.w)
    assert.equal(read(original).interregions.own.receipt.result,'sold')
    original.w.interregions.markets.ochre.riverLots=2
    put(original,{type:'ward-build',region:'ochre',tile:48,level:1})
    action(db,'retire','reedbank-rack',1);tick(original.w)
    assert.equal(read(original).interregions.regions[0].uplandRack,1)
    const next=coast(db.snapshot());next.w.interregions.markets.ochre.riverLots=2
    next.w.interregions.traders[next.s]={credit:4,cargo:null}
    assert.throws(()=>put(next,{type:'ward-build',region:'ochre',tile:48,level:1}),/public rack/)
    assert.equal(read(original).interregions.itemEdition.items['reedbank-rack'].stages.length,2)
  }finally{db.close()}
})
test('loopback owner approval is session-bound, revocable on restart and unavailable to a normal captain',async t=>{
  const directory=await temp(t);let h=await startLab({directory,port:0})
  try{
    const identity=async()=>(await fetch(h.url+'/state')).headers.get('set-cookie').split(';')[0]
    const request=(cookie,route,method='GET',body={},origin=h.url)=>fetch(h.url+route,{method,headers:{cookie,origin,'content-type':'application/json'},...(method==='POST'?{body:JSON.stringify(body)}:{})})
    const a=await identity(),b=await identity()
    assert.equal((await request(b,'/catalog')).status,403)
    assert.equal((await request(b,'/catalog/editor.js')).status,403)
    const {code}=await (await request(a,'/catalog/request','POST')).json()
    assert.equal(h.approve(code),true);assert.equal(h.approve(code),false)
    assert.equal((await request(a,'/catalog')).status,200)
    assert.equal((await request(b,'/catalog/items')).status,403)
    assert.equal((await request(b,'/catalog/items','POST',{action:'retire',id:'reedbank-rack',revision:1})).status,403)
    assert.equal((await request(a,'/catalog/items','POST',{},'https://example.invalid')).status,403)
    assert.equal((await request(a,'/catalog/items','DELETE')).status,405)
    const item={...seeds[0],label:'Sealed draft'}
    assert.equal((await request(a,'/catalog/items','POST',{action:'draft',item,id:item.id,revision:1})).status,200)
    assert.ok(!(await (await request(b,'/state')).text()).includes('Sealed draft'))
    const port=+new URL(h.url).port;await h.close();h=await startLab({directory,port})
    assert.equal((await request(a,'/catalog/items')).status,403)
    const again=await(await request(a,'/catalog/request','POST')).json();h.approve(again.code)
    assert.equal((await(await request(a,'/catalog/items')).json()).items.find(r=>r.id==='salt').draft.label,item.label)
  }finally{await h.close()}
})

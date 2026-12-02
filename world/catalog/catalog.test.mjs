import test from 'node:test'
import assert from 'node:assert/strict'
import os from 'node:os'
import path from 'node:path'
import {mkdtemp,rm} from 'node:fs/promises'
import {openCatalog} from './store.mjs'
import {markIds,marks,markSvg,stageMarks} from '../item-marks.js'
import {models,seeds,validate} from './registry.mjs'
import {startLab} from './lab.mjs'
import {createReliefCoast,chart,found,setOrders,tick} from '../engine.mjs'
import {lastDelivery} from '../freight-receipts.js'
import {bookingTerms} from '../booking-terms.js'
import {openAtlas} from '../regional-trade.mjs'
import {checkpoint,homecoming} from '../homecoming.mjs'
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


const cure={id:'juniper-cure',label:'Juniper cure',type:'goods',unit:'load',icon:'juniper',model:'hoisted-salt',
  trade:{pattern:'ochre-cure',supplier:'fennec',outlet:'market',bidLimit:4}}
test('only one complete and registered pan-to-smokehouse contract can enter an edition',()=>{
  for(const trade of [null,{}, {...cure.trade,supplier:'missing'}, {...cure.trade,outlet:'fennec'},
    {...cure.trade,pattern:'winter-run'}, {...cure.trade,bidLimit:0}, {...cure.trade,bidLimit:4.5}, {...cure.trade,bidLimit:6},
    {...cure.trade,url:'https://invalid.example'}])assert.throws(()=>validate({...cure,trade}))
  assert.throws(()=>validate({...cure,model:null}));assert.throws(()=>validate({...cure,unit:'keg'}))
  assert.throws(()=>validate({...seeds[0],trade:cure.trade}))
  const db=openCatalog(':memory:')
  try{
    draft(db,cure,0);const first=db.snapshot()
    action(db,'activate',cure.id,1)
    const other={...cure,id:'smoked-cure',trade:{...cure.trade,supplier:'rose'}}
    draft(db,other,0);assert.throws(()=>action(db,'activate',other.id,1),/One pan/)
    assert.equal(db.snapshot().items[other.id],undefined);assert.equal(first.items[cure.id],undefined)
    action(db,'retire',cure.id,2);action(db,'activate',other.id,1)
    assert.equal(db.snapshot().items[other.id].trade.supplier,'rose')
  }finally{db.close()}
})
test('a curing commission competes for existing loads, travels and clears against the actual buyer purse',()=>{
  const db=openCatalog(':memory:')
  try{
    draft(db,cure,0);action(db,'activate',cure.id,1)
    const w=createReliefCoast(0);w.itemEdition=db.snapshot();openAtlas(w)
    const a=found(w,'Juniper Cart',0,'merchant'),b=found(w,'Curing House',4,'merchant')
    const file=(s,order)=>setOrders(w,s,{tide:w.tide,policy:w.kingdoms[s].policy,order})
    const board=(world,s)=>chart(world,s).interregions
    const run={type:'regional-load',region:'ochre',source:'fennec',course:'barge',good:cure.id}
    const pan=board(w,a).regions[0];assert.deepEqual(pan.offers,{rose:{good:'salt',price:5},fennec:{good:cure.id,price:4}})
    for(const bad of [{...run,good:'salt'},{...run,source:'rose'},{...run,good:'raincord'},{...run,price:8},{...run,outlet:'rose'},{...run,course:'cutter'}])assert.throws(()=>file(a,bad))
    assert.throws(()=>file(a,{type:'regional-factor',region:'ochre',source:'rose'}),/different goods/)
    const idle=structuredClone(w),observer=chart(w,b);file(a,run);assert.deepEqual(chart(w,b),observer);file(b,run)
    action(db,'retire',cure.id,2);tick(w);tick(idle)
    const [winner,loser]=[a,b].sort((x,y)=>Number(Boolean(board(w,y).own.cargo))-Number(Boolean(board(w,x).own.cargo)))
    assert.equal(board(w,winner).own.cargo.good,cure.id);assert.equal(board(w,loser).own.receipt.result,'unfilled')
    assert.equal(w.kingdoms[loser].stores,idle.kingdoms[loser].stores);assert.equal(w.kingdoms[winner].stores,idle.kingdoms[winner].stores-2)
    assert.equal(board(w,winner).regions[0].supply.fennec,0)
    tick(w);assert.equal(board(w,winner).own.cargo.at,'well')
    tick(w);assert.equal(board(w,winner).own.cargo.at,'slip')
    const poor=structuredClone(w);poor.interregions.markets.ochre.till=2
    for(const [world,price] of [[w,4],[poor,2]]){
      const before=checkpoint(chart(world,winner))
      const m=world.interregions.markets.ochre,stock=m.stock,purse=m.till;tick(world)
      const own=board(world,winner).own
      const report=homecoming(chart(world,winner),before,[]).delivery
      assert.equal(report.good,cure.id);assert.equal(report.sale,price)
      assert.equal(own.receipt.good,cure.id);assert.equal(own.receipt.price,price);assert.equal(own.receipt.amount,price)
      assert.equal(own.cargo,null);assert.equal(own.credit,price);assert.equal(m.till,purse-price)
      assert.equal(m.stock,stock+1);const cured=m.cured;tick(world);assert.equal(m.cured,cured+1)
      assert.equal(board(world,winner).own.credit,price)
    }
  }finally{db.close()}
})

const sailHouse={id:'sail-house',label:'Sailmakers’ Hall',type:'structure',icon:'awning',footprint:1,
  stages:['sail-rack','sail-hall'],site:'reedbank-public-rack'}
test('only a validated two-stage public parcel plan can occupy the alternate catalog slot',()=>{
  for(const bad of [{site:48},{site:'capital'},{site:null},{footprint:2},{capacity:99},{cost:-1},{script:'free'},
    {stages:['sail-rack']},{stages:['sail-hall','sail-rack']},{stages:['estate-granary','sail-hall']}])
    assert.throws(()=>validate({...sailHouse,...bad}))
  assert.throws(()=>validate({...seeds.at(-1),site:sailHouse.site}))
  const db=openCatalog(':memory:')
  try{
    draft(db,sailHouse,0);assert.ok(!db.snapshot().items[sailHouse.id]);action(db,'activate',sailHouse.id,1)
    const other={...sailHouse,id:'linen-dryers'}
    draft(db,other,0);assert.throws(()=>action(db,'activate',other.id,1),/already has/)
    assert.ok(!db.snapshot().items[other.id]);action(db,'retire',sailHouse.id,2);action(db,'activate',other.id,1)
  }finally{db.close()}
})
test('either plan can win the parcel once; a later bidder can roof only the winning plan',()=>{
  const db=openCatalog(':memory:')
  try{
    draft(db,sailHouse,0);action(db,'activate',sailHouse.id,1)
    const w=createReliefCoast(0);openAtlas(w);w.itemEdition=db.snapshot()
    const first=found(w,'First bidder',0,'merchant'),second=found(w,'Second bidder',4,'merchant')
    const put=(world,seat,order)=>setOrders(world,seat,{tide:world.tide,policy:world.kingdoms[seat].policy,order})
    const floor={type:'ward-build',region:'ochre',tile:48,level:1},sail={...floor,structure:sailHouse.id}
    for(const seat of [first,second])w.interregions.traders[seat]={credit:5,cargo:null}
    assert.throws(()=>put(w,first,sail),'No paid deliveries means no construction')
    w.interregions.markets.ochre.riverLots=2
    for(const order of [{...sail,structure:'unknown'},{...sail,region:'white'},{...sail,tile:8},{...sail,level:2},{...sail,bonus:100}])assert.throws(()=>put(w,first,order))
    const noPlan=structuredClone(w);delete noPlan.itemEdition;assert.throws(()=>put(noPlan,first,sail))
    const winners=new Set()
    for(const preferred of [sail,floor]){
      const run=structuredClone(w),before=chart(run,second)
      put(run,first,preferred);assert.deepEqual(chart(run,second),before)
      put(run,second,preferred===sail?floor:sail);const replay=structuredClone(run);tick(run);tick(replay);assert.deepEqual(run,replay)
      const trades=run.interregions.traders,m=run.interregions.markets.ochre
      const winner=[first,second].find(s=>trades[s].wardReceipt.accepted),loser=winner===first?second:first
      assert.equal(trades[winner].credit,4);assert.equal(trades[loser].credit,5);assert.equal(m.uplandRack,1)
      const selected=winner===first?preferred:preferred===sail?floor:sail
      assert.equal(m.wardItem,selected.structure)
      winners.add(m.wardItem??'reedbank-rack')
      assert.throws(()=>put(run,loser,{...(selected===sail?floor:sail),level:2}))
      put(run,loser,{...selected,level:2});tick(run);assert.equal(trades[loser].credit,3)
      assert.equal(m.uplandRack,2);assert.equal(chart(run,first).interregions.regions[0].capacity,7)
      assert.throws(()=>put(run,winner,{...selected,level:2}))
      tick(run);assert.equal(trades[loser].credit,3)
    }
    assert.deepEqual(winners,new Set([sailHouse.id,'reedbank-rack']))
  }finally{db.close()}
})

test('maker marks cover each build stage, keep historical IDs, and give unknown marks a safe silhouette',()=>{
  for(const id of ['stock','salt','juniper','keg','coil','granary','saltLoft','awning','timber','fish'])assert.ok(markIds.includes(id))
  for(const item of seeds)assert.ok(markIds.includes(item.icon))
  for(const [id,model] of Object.entries(models))if(model.kind==='structure')assert.ok(markIds.includes(stageMarks[id]),id)
  assert.equal(new Set(markIds.map(id=>marks[id].art)).size,markIds.length)
  assert.equal(new Set(markIds.map(id=>marks[id].name)).size,markIds.length)
  const historical={...seeds.find(item=>item.id==='pitch'),icon:'keg'}
  assert.equal(validate(historical).icon,'keg')
  assert.notEqual(marks.keg.art,marks.resin.art);assert.notEqual(marks.linen.art,marks.canvasHall.art)
  assert.notEqual(stageMarks['reedbank-floor'],stageMarks['reedbank-loft'])
  for(const id of ['retired-mark','cart','constructor','<image>',null]){
    assert.equal(markSvg(id),markSvg('unregistered'));assert.match(markSvg(id),/data-mark="unregistered"/)
    assert.throws(()=>validate({...historical,icon:id}))
  }
})

test('ice desk quotes agree with a pinned edition, public stock and the tide of pickup',()=>{
  const w=createReliefCoast(0);openAtlas(w);const seat=found(w,'Gate crew',0,'merchant')
  const run={type:'winter-run',region:'white',source:'frost',course:'runners'}
  const view=()=>chart(w,seat),first=bookingTerms(view(),run)
  assert.equal(first.available,true);assert.equal(first.cost,'1 store')
  assert.match(bookingTerms(view(),{...run,course:'cutter'}).cost,/no stores/)
  const changed=view();changed.interregions.winter.stock.frost=0
  assert.equal(bookingTerms(changed,run).available,false)
  changed.interregions.itemEdition={items:{pitch:{label:'Stamped pitch',icon:'keg'}}}
  assert.deepEqual([bookingTerms(changed,run).name,bookingTerms(changed,run).mark],['Stamped pitch','keg'])
  while(w.tide<7)tick(w)
  assert.match(bookingTerms(view(),run).result,/Ice wait/)
  assert.match(bookingTerms(view(),run).route,/T15/)
  assert.match(bookingTerms(view(),{...run,course:'cutter'}).route,/T11/)
})
test('one hand-laid coil has different recipients, reservations and uses',()=>{
  const w=createReliefCoast(0);openAtlas(w);const seat=found(w,'Weald crew',0,'merchant')
  const commission={type:'braid',region:'rainward',site:'loom',pattern:'quick'}
  const first=bookingTerms(chart(w,seat),commission);assert.equal(first.available,true);assert.equal(first.cost,'1 store + 1 local bast bundle')
  setOrders(w,seat,{tide:w.tide,policy:w.kingdoms[seat].policy,order:commission});tick(w)
  const v=chart(w,seat),ship=course=>bookingTerms(v,{type:'braid-ship',region:'rainward',course})
  assert.equal(ship('seine').available,true);assert.match(ship('seine').result,/1 fishing net.*1 credit$/)
  assert.equal(ship('meander').available,true);assert.match(ship('meander').result,/1 ferry hawser.*2 credits$/)
  v.interregions.jungle.seine='drying'
  assert.equal(ship('seine').available,false);assert.equal(ship('meander').available,true)
  delete v.interregions.jungle.seine
  assert.equal(ship('seine').available,false)
})

test('twin lift quote uses a landed public coil, own stores and the current crest',()=>{
  const w=createReliefCoast(0);openAtlas(w);const seat=found(w,'Alder carrier',0,'merchant')
  while(w.tide<14)tick(w)
  const v=chart(w,seat),cmd={type:'timber',rig:true,crest:v.freshet.crest}
  assert.equal(bookingTerms(v,cmd).available,false)
  v.interregions.jungle.rack=1;v.freshet.rigReady=true
  v.interregions.itemEdition={items:{raincord:{label:'Local cable',icon:'linen'}}}
  v.me.stores=2
  assert.equal(bookingTerms(v,cmd).available,false)
  v.me.stores=3
  const q=bookingTerms(v,cmd)
  assert.deepEqual([q.available,q.name,q.mark,q.cost],[true,'Local cable','linen','3 stores + 1 public hawser'])
  assert.equal(bookingTerms(v,{...cmd,crest:cmd.crest+1}),null)
})

test('a later loom commission keeps the paid net slip on the private charter after restore',()=>{
  const w=createReliefCoast(0);openAtlas(w)
  const seat=found(w,'Net makers',0,'merchant'),other=found(w,'Ice pilots',4,'merchant')
  const hire={type:'braid',region:'rainward',site:'loom',pattern:'quick'}
  const file=order=>setOrders(w,seat,{tide:w.tide,policy:w.kingdoms[seat].policy,order})
  file(hire);tick(w);file({type:'braid-ship',region:'rainward',course:'seine'})
  tick(w);tick(w);tick(w)
  const paid=lastDelivery(chart(w,seat).interregions.own,'loft')
  assert.equal(paid.amount,1)
  file(hire);tick(w)
  const restored=JSON.parse(JSON.stringify(w)),own=chart(restored,seat).interregions.own
  assert.equal(own.reedReceipt.result,'commissioned')
  assert.deepEqual(lastDelivery(own,'loft'),paid)
  assert.equal(lastDelivery(chart(restored,other).interregions.own,'loft'),null)
  assert.equal(lastDelivery(own,'winch'),null);assert.equal(own.credit,1)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {createReliefCoast,found,setOrders,tick,chart} from './engine.mjs'
import {openAtlas,openRegionalRoads} from './regional-trade.mjs'
import {ochre,arrival,slipBoard} from './regional-catalog.js'

test('the upstream dayboard needs a public closure or settled work',()=>{
  const works={crest:21,opens:26}
  assert.equal(slipBoard(undefined,22),null)
  assert.equal(slipBoard(works,20),null)
  assert.equal(slipBoard(works,22).mark,'barred')
  assert.equal(slipBoard({...works,towSignal:true},22).mark,'call')
  assert.equal(slipBoard({...works,used:'sale'},23).mark,'sold')
  assert.equal(slipBoard({...works,used:'repair',opens:23},23).mark,'pass')
  assert.equal(slipBoard({...works,used:'brace',opens:21},23).mark,'pass')
  assert.equal(slipBoard({...works,used:'sale'},26),null)
})

const now=Date.UTC(2026,11,1)
function coast(){
  const w=createReliefCoast(now),a=found(w,'Rose Cart',0,'merchant'),b=found(w,'Salt House',4,'merchant')
  return {w,a,b}
}
const put=(w,s,order)=>setOrders(w,s,{tide:w.tide,policy:w.kingdoms[s].policy,order})
const load=(source,course)=>({type:'regional-load',region:'ochre',source,course})
const state=(w,s)=>chart(w,s).interregions
test('opening the inland roads is additive and can be repeated on a working coast',()=>{
  const {w,a}=coast(),q=chart(w,a).relief.quotes[0]
  put(w,a,{type:'packet',call:q.call,from:q.from,course:q.course})
  const before=structuredClone(w),book=chart(w,a)
  assert.ok(openRegionalRoads(w));assert.equal(openRegionalRoads(w),false)
  const {interregions,...rest}=w;assert.deepEqual(rest,before)
  const {interregions:market,...v}=chart(w,a);assert.deepEqual(v,book)
  tick(w);assert.equal(w.kingdoms[a].packetReceipt.result,'loaded')
  assert.throws(()=>put(w,a,load('rose','ridge')),/capacity/)
})
test('same unit chooses an earlier sheltered delivery in dust, a faster ridge in clear weather',()=>{
  for(const t of [4,8]){
    for(const route of ['ridge','barge']){
      const {w,a}=coast();openRegionalRoads(w);while(w.tide<t)tick(w)
      const eta=state(w,a).regions[0].courses[route]
      put(w,a,load('rose',route));tick(w)
      assert.equal(state(w,a).own.cargo.at,'rose')
      const q=chart(w,a).relief.quotes[0]
      if(q)assert.throws(()=>put(w,a,{type:'packet',call:q.call,from:q.from,course:q.course}),/carrying/)
      while(w.tide<eta.tide)tick(w)
      assert.equal(state(w,a).own.receipt.result,'sold')
      assert.equal(state(w,a).own.receipt.tide,eta.tide)
      assert.equal(state(w,a).own.credit,state(w,a).own.receipt.amount)
      assert.ok(state(w,a).own.credit>0)
    }
  }
  assert.equal(arrival(ochre,'ridge',0,6).tide,10)
  assert.equal(arrival(ochre,'barge',0,6).tide,8)
  assert.equal(arrival(ochre,'ridge',0,10).tide,11)
  assert.equal(arrival(ochre,'barge',0,10).tide,12)
})
test('two carriers compete for a finite pan, keep orders private and can buy from the other supplier',()=>{
  const {w,a,b}=coast();openRegionalRoads(w)
  w.interregions.markets.ochre.supply.rose=1
  const before=chart(w,b)
  put(w,a,load('fennec','barge'));assert.deepEqual(chart(w,b),before)
  put(w,b,load('fennec','ridge'));tick(w)
  const winner=[a,b].find(s=>state(w,s).own.cargo),other=winner===a?b:a
  assert.equal(state(w,other).own.receipt.result,'unfilled')
  assert.equal(state(w,other).own.credit,0)
  put(w,other,load('rose','barge'));tick(w);assert.equal(state(w,other).own.cargo.source,'rose')
  const snapshot=JSON.stringify(w),restart=JSON.parse(snapshot)
  for(let i=0;i<20;i++){tick(w);tick(restart);assert.deepEqual(w,restart)}
  const m=state(w,a).regions[0];assert.ok(m.cured>=1&&m.stock<=4&&m.till<=12)
  assert.deepEqual(state(w,-1).own,null)
  assert.equal(state(w,-1).regions[0].supply.rose,2)
})
test('sales reduce subsequent bids and the local substitute can cure fish without any caravan',()=>{
  const {w,a}=coast();openRegionalRoads(w);const idle=structuredClone(w)
  put(w,a,load('rose','barge'))
  for(let i=0;i<4;i++){tick(w);tick(idle)}
  assert.equal(state(w,a).regions[0].price,3);assert.equal(state(idle,a).regions[0].price,5)
  const credit=state(w,a).own.credit
  const restored=JSON.parse(JSON.stringify(w));tick(restored);assert.equal(state(restored,a).own.credit,credit)
  while(idle.tide<24)tick(idle)
  assert.ok(state(idle,a).regions[0].cured>=2)
})

test('the barge follows continuous wet hexes and the ridge crosses land',async()=>{
  const {greatSites}=await import('../public/great-chart.js')
  const land=new Set(greatSites.map(t=>[t.col,t.row].join()))
  for(const row of ochre.rows)for(let i=0;i<row.shape.length;i++)land.add([row.col+i,row.row].join())
  for(const via of ochre.courses.ridge.via.flat())assert.ok(land.has(via.join()))
  const water=ochre.courses.barge.via.at(-1),slip=ochre.nodes.slip
  const route=[[slip.col,slip.row],...water,[16,2]]
  for(const cell of water)assert.ok(!land.has(cell.join()))
  const xy=([c,r])=>[(c+Math.abs(r%2)*.5)*Math.sqrt(3),r*1.5]
  for(let i=1;i<route.length;i++){
    const [x,z]=xy(route[i]),[a,b]=xy(route[i-1]);assert.ok(Math.hypot(x-a,z-b)<1.733)
  }
})
test('a waiting consignee pays once when its yard frees and trade credit draws only against storage space',()=>{
  const {w,a}=coast();openRegionalRoads(w);put(w,a,load('rose','barge'))
  for(let n=0;n<3;n++)tick(w)
  const m=w.interregions.markets.ochre;m.stock=4
  tick(w);assert.equal(state(w,a).own.receipt.reason,'yard');assert.equal(state(w,a).own.credit,0)
  tick(w);assert.equal(state(w,a).own.receipt.result,'sold')
  const credit=state(w,a).own.credit;assert.ok(credit>0)
  assert.throws(()=>put(w,a,{type:'trade-draw',region:'ochre'}),/space/)
  // The holder spends treasury stores elsewhere and then redeems this invoice.
  w.kingdoms[a].stores=0;put(w,a,{type:'trade-draw',region:'ochre'});tick(w)
  assert.equal(state(w,a).own.credit,0);assert.equal(state(w,a).own.receipt.amount,credit)
  assert.throws(()=>put(w,a,{type:'trade-draw',region:'ochre'}),/credit/)
})

test('a prepaid local factor buys a spare lot only after every ordinary bid, without displacing newcomers',()=>{
  const {w,a,b}=coast(),c=found(w,'North',8,'merchant')
  openRegionalRoads(w);put(w,a,load('rose','barge'))
  while(w.tide<8)tick(w)
  const ordinary=structuredClone(w),contract={type:'regional-factor',region:'ochre',source:'fennec'}
  assert.throws(()=>put(w,b,contract),/earned/)
  const publicBefore=state(w,b);put(w,a,contract);assert.deepEqual(state(w,b),publicBefore)
  tick(w);tick(ordinary)
  assert.equal(state(w,a).own.credit,4);assert.deepEqual(state(w,a).own.factor,{region:'ochre',source:'fennec',until:15})
  assert.throws(()=>put(w,a,contract),/one factor/)
  const recovered=JSON.parse(JSON.stringify(w))
  for(const world of [w,ordinary,recovered]){
    for(const seat of [a,b,c])put(world,seat,load('rose','barge'))
    tick(world)
    for(const seat of [b,c])assert.equal(state(world,seat).own.cargo.source,'rose')
  }
  assert.deepEqual(w,recovered)
  assert.equal(state(ordinary,a).own.receipt.result,'unfilled')
  assert.equal(state(w,a).own.cargo.source,'fennec');assert.equal(state(w,a).own.receipt.factor,true)
  assert.equal(state(w,a).own.credit,2);assert.equal(state(w,a).own.factor,undefined)
  put(ordinary,a,load('fennec','barge'));tick(ordinary);assert.equal(state(ordinary,a).own.receipt.tide,11)
  while(w.tide<13)tick(w)
  assert.equal(state(w,a).own.cargo?.at??state(w,a).own.receipt.at,'market')
})
test('an ordinary bidder takes the last alternative lot first; unused mandates expire without a charge on failure',()=>{
  const {w,a:b,b:c}=coast(),a=found(w,'North',8,'merchant'),d=found(w,'South',undefined,'merchant')
  openRegionalRoads(w);put(w,a,load('rose','barge'));while(w.tide<8)tick(w)
  put(w,a,{type:'regional-factor',region:'ochre',source:'fennec'})
  put(w,d,load('fennec','ridge'));tick(w)
  // Issue a direct counterbid with a fifth independent charter.
  const newcomer=found(w,'East',undefined,'merchant');put(w,newcomer,load('fennec','ridge'))
  for(const s of [a,b,c])put(w,s,load('rose','barge'))
  tick(w)
  assert.equal(state(w,newcomer).own.cargo.source,'fennec');assert.equal(state(w,a).own.receipt.result,'unfilled')
  assert.equal(state(w,a).own.credit,4);assert.equal(state(w,a).own.factor.source,'fennec')
  while(w.tide<16)tick(w);assert.equal(state(w,a).own.factor,undefined);assert.equal(state(w,a).own.credit,4)
})

const buildWell=plan=>({type:'well-build',region:'ochre',plan})
const advance=(w,tide)=>{while(w.tide<tide)tick(w)}
test('the same Fennec overflow supplies distinct public shortages from Tamarisk',()=>{
  const {w,a,b}=coast();openAtlas(w)
  for(const [source,start,window,chosen] of [['fennec',12,14,'cistern'],['rose',17,19,'shed']]){
    for(const plan of [null,'cistern','shed']){
      const s=structuredClone(w),rival=chart(s,b)
      if(plan)put(s,a,buildWell(plan))
      assert.deepEqual(chart(s,b),rival)
      advance(s,7)
      if(plan)assert.equal(s.interregions.markets.ochre.wellWorks.held,false,'An ordinary harvest into a vacancy fills no reserve')
      advance(s,start)
      const m=s.interregions.markets.ochre
      assert.equal(m.wellWorks?.held??false,Boolean(plan))
      const idle=structuredClone(s);advance(idle,window)
      assert.equal(idle.interregions.markets.ochre.wellWorks?.released,undefined)
      put(s,a,load(source,'ridge'));put(s,b,load(source,'barge'))
      const cold=JSON.parse(JSON.stringify(s))
      for(const x of [s,cold])advance(x,window)
      assert.deepEqual(s,cold)
      assert.equal(m.supply[source],Number(plan===chosen))
      assert.equal(m.wellWorks?.released,plan===chosen?window:undefined)
      const late=found(s,'Late carrier',undefined,'merchant')
      if(plan===chosen){
        put(s,late,load(source,'barge'));advance(s,window+1)
        assert.equal(state(s,late).own.cargo.source,source)
        advance(s,window+8)
        assert.equal(state(s,late).own.receipt.result,'sold')
      }else assert.throws(()=>put(s,late,load(source,'barge')),/unavailable/)
    }
  }
})
test('one well plot charges only its settled builder; old and custom markets keep their rules',()=>{
  const {w,a,b}=coast();openAtlas(w)
  const partial=coast().w;openRegionalRoads(partial);openAtlas(partial)
  assert.equal(partial.interregions.markets.ochre.wellWorks,undefined)
  const idle=structuredClone(w),old=structuredClone(w);delete old.interregions.markets.ochre.wellWorks
  assert.equal(openAtlas(old),false);assert.throws(()=>put(old,a,buildWell('shed')),/Tamarisk/)
  assert.throws(()=>put(w,a,{...buildWell('shed'),site:'rose'}),/Tamarisk/)
  const custom=structuredClone(w);custom.itemEdition={items:{local:{id:'local',trade:{pattern:'ochre-cure',supplier:'fennec'}}}}
  assert.throws(()=>put(custom,a,buildWell('shed')),/Tamarisk/)
  put(w,a,buildWell('shed'));put(w,b,buildWell('cistern'));tick(w);tick(idle)
  assert.equal(w.interregions.markets.ochre.wellWorks.plan,'shed')
  assert.equal(w.kingdoms[a].stores+2,idle.kingdoms[a].stores)
  assert.equal(w.kingdoms[b].stores,idle.kingdoms[b].stores)
  assert.throws(()=>put(w,b,buildWell('cistern')),/Tamarisk/)
  put(old,a,load('fennec','barge'));advance(old,10)
  assert.equal(state(old,a).own.receipt.result,'sold');assert.equal(state(old,a).regions[0].wellWorks,undefined)
})

test('one public Tamarisk bay serves either a dust shortage or a busy clear rack',()=>{
  for(const [start,buyers,end] of [[12,2,14],[17,1,19]]){
    for(const fit of [null,'gallery','derrick']){
      const {w,a,b}=coast();openAtlas(w)
      assert.throws(()=>put(w,b,buildWell('gallery')),/Tamarisk/)
      put(w,a,buildWell('shed'));tick(w)
      const m=w.interregions.markets.ochre,basic=structuredClone(m.wellWorks)
      const old=structuredClone(w);delete old.interregions.markets.ochre.shedBay
      assert.equal(openAtlas(old),false);assert.throws(()=>put(old,b,buildWell('gallery')),/Tamarisk/)
      const control=structuredClone(w)
      if(fit){
        const prior=chart(w,a)
        put(w,b,buildWell(fit));assert.deepEqual(chart(w,a),prior)
        put(w,a,buildWell(fit));tick(w);tick(control)
        assert.deepEqual([m.wellWorks.plan,m.wellWorks.built,m.wellWorks.fit],['shed',basic.built,fit])
        assert.equal([a,b].reduce((n,s)=>n+control.kingdoms[s].stores-w.kingdoms[s].stores,0),2)
        assert.throws(()=>put(w,a,buildWell(fit==='gallery'?'derrick':'gallery')),/Tamarisk/)
      }
      advance(w,start)
      assert.equal(m.wellWorks.held,true)
      put(w,a,load('rose','ridge'));if(buyers===2)put(w,b,load('rose','barge'))
      const cold=JSON.parse(JSON.stringify(w));advance(cold,end);advance(w,end);assert.deepEqual(cold,w)
      const release=fit===(buyers===2?'gallery':'derrick')
      assert.equal(m.supply.rose,2-buyers+Number(release))
      assert.equal(m.wellWorks.held,!release)
      if(release){
        const c=found(w,'New packer',undefined,'merchant')
        put(w,c,load('rose','barge'));advance(w,end+8)
        assert.equal(state(w,c).own.receipt.result,'sold')
      }
    }
  }
})

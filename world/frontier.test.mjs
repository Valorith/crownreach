import assert from 'node:assert/strict'
import test from 'node:test'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {DatabaseSync} from 'node:sqlite'
import * as old from '../public/great-chart.js'
import {greatSites as tiles,greatGraph as graph,merehaven,chartId} from '../public/merehaven-chart.js'
import {chart,createFrontierCoast,createReliefCoast,found,setOrders,tick} from './engine.mjs'
import {regionalExtension} from './regional-trade.mjs'
import {serve} from './server.mjs'
import {bankSupply,highRoadQuote} from './supply-line.js'
import {frontierEpisode} from './frontier-campaign.mjs'

const tile=name=>tiles.find(t=>t.name===name).id
function trial(){
  const w=createFrontierCoast(0)
  regionalExtension('play')(w)
  return w
}
function land(w,seat,name,effort=1,policy='harvest'){
  const to=tile(name)
  setOrders(w,seat,{tide:w.tide,policy,order:{to,effort}})
}
test('The optional coast appends connected axial land without changing old addresses or links',()=>{
  assert.equal(tiles.length,153)
  assert.equal(new Set(tiles.map(t=>t.axial.join(','))).size,153)
  assert.deepEqual(tiles.slice(0,120),old.greatSites)
  for(let i=0;i<120;i++)assert.deepEqual(graph[i].filter(id=>id<120),old.greatGraph[i])
  const gateways=graph.slice(0,120).filter(adjacent=>adjacent.some(id=>id>=120))
  assert.equal(gateways.length,5)
  assert.equal(gateways.flat().filter(id=>id>=120).length,9)
  const seen=new Set([merehaven])
  for(const at of seen)for(const id of graph[at])seen.add(id)
  assert.equal(seen.size,153)
  const w=createReliefCoast(0),s=found(w,'Old coast',undefined,'merchant')
  assert.equal(w.owners.length,120)
  assert.ok(chart(w,s).routes.every(r=>r.to<120))
  assert.throws(()=>land(w,s,'Hook Weir'))
})
test('Two supplied walks converge at a productive mill; the late river captain can win the race and lose the holding',()=>{
  const w=trial(),ridge=found(w,'Cedar',merehaven,'merchant')
  land(w,ridge,'High Coppice');tick(w)
  const late=found(w,'Willow',merehaven,'merchant')
  for(const [a,b] of [['Tor Gate','Hook Weir'],['Bracken Stair','Willow Causeway'],['Dry Sledway','Rillwater Mill']]){
    land(w,ridge,a);land(w,late,b)
    assert.ok(!('order' in chart(w,late).kingdoms[ridge]))
    tick(w)
  }
  const mill=tile('Rillwater Mill')
  assert.equal(w.tide,8);assert.equal(w.owners[mill],late)
  assert.deepEqual(chart(w,late).me.millReceipt,{tile:mill,tide:8})
  assert.ok(!('millReceipt' in chart(w,ridge).kingdoms[late]))
  assert.ok(!JSON.stringify(chart(w,null)).includes('millReceipt'))
  // Same holding and harvest, but no inventory space: the mill cannot stamp another delivery.
  const full=structuredClone(w);full.kingdoms[late].stores=12;tick(full)
  assert.equal(full.kingdoms[late].millReceipt.tide,8)
  // A parish can replace income during the surge without running the stopped wheel.
  const flooded=structuredClone(w);tick(flooded);flooded.kingdoms[late].stores=4
  const sheltered=structuredClone(flooded)
  setOrders(sheltered,late,{tide:9,policy:'shelter',order:null});tick(sheltered)
  assert.equal(sheltered.kingdoms[late].millReceipt.tide,10)
  flooded.storehouses??={}
  flooded.storehouses[mill]={kind:'parish',tile:mill,keeper:late,stock:1,commissioned:8}
  tick(flooded)
  assert.ok(flooded.journal.at(-1).events.some(e=>e.kind==='grain-issued'&&e.tile===mill))
  assert.equal(flooded.kingdoms[late].millReceipt.tide,8)
  // Break the river supply link, leaving the rival in control of the high road.
  const cut=structuredClone(w);cut.owners[tile('Willow Causeway')]=null;tick(cut)
  assert.equal(cut.kingdoms[late].millReceipt.tide,8)
  assert.deepEqual([w.kingdoms[ridge].stores,w.kingdoms[late].stores],[8,10])
  assert.deepEqual([chart(w,ridge).me.supplied.length,chart(w,late).me.supplied.length],[4,3])
  assert.ok(!chart(w,ridge).routes.some(r=>r.to===mill))
  tick(w);tick(w)
  assert.ok(w.kingdoms[late].millReceipt.tide<10,'A flooded mill does not stamp a delivery')
  land(w,ridge,'Rillwater Mill',3)
  const copy=structuredClone(w)
  tick(w);tick(copy);assert.deepEqual(copy,w)
  assert.equal(w.owners[mill],ridge);assert.equal(w.tide,11)
  assert.equal(w.owners[merehaven],null);assert.equal(chart(w,late).me.supplied.length,2)
})
test('Matched surge: exposed landing fails on one crew and succeeds with shelter; sheltered coppice works on harvest',()=>{
  const base=trial()
  while(base.tide<9)tick(base)
  const s=found(base,'Storm entrant',merehaven,'merchant')
  for(const [name,policy,earned] of [['Hook Weir','harvest',false],['Hook Weir','shelter',true],['High Coppice','harvest',true]]){
    const w=structuredClone(base),q=chart(w,s).routes.find(r=>r.to===tile(name))
    assert.equal(q.approach.loss,Number(name==='Hook Weir'))
    land(w,s,name,1,policy);tick(w)
    assert.equal(w.owners[tile(name)]===s,earned)
    assert.equal(w.kingdoms[s].stores,earned?(policy==='harvest'?6:5):4)
  }
})
test('The loopback host rejects a crossed chart binding before settling either existing save',async()=>{
  const dir=await mkdtemp(path.join(tmpdir(),'cr-reach-bind-'))
  try{
    for(const frontier of [false,true]){
      const file=path.join(dir,String(frontier)+'.sqlite')
      const host=await serve({file,port:0,regions:'play',frontier,now:()=>0});await host.close()
      const read=()=>{const db=new DatabaseSync(file,{readOnly:true});try{return db.prepare('SELECT state FROM sea').get().state}finally{db.close()}}
      const prior=read()
      assert.equal(JSON.parse(prior).coast.chart,frontier?chartId:undefined)
      await assert.rejects(serve({file,port:0,frontier:!frontier,now:()=>1e12}),/different chart/)
      assert.equal(read(),prior)
    }
  }finally{await rm(dir,{recursive:true,force:true})}
})

test('a watch at the river head changes the contest without closing the shared harbour',()=>{
  const pilot={start:4,lead:7}
  const millWatch=frontierEpisode(pilot,'blockade','mixed',false)
  const riverWatch=frontierEpisode(pilot,'patrol','mixed',false)
  const bankWatch=frontierEpisode(pilot,'patrol','mixed',false,{guardRoot:true})
  assert.ok(millWatch.firstAtJoin&&millWatch.doubleGate>24)
  assert.ok(millWatch.lateTookMill&&millWatch.latePaid)
  assert.ok(riverWatch.firstMill>millWatch.firstMill&&riverWatch.longestDry>=12)
  const freight=frontierEpisode(pilot,'patrol','mixed',false,{guardRoot:true,freight:true})
  assert.ok(freight.sales>0&&freight.fares>freight.loadCost&&freight.stormSales>0)
  assert.equal(bankWatch.longestDry,0)
  assert.ok(bankWatch.firstMill>24&&bankWatch.lateSupply>riverWatch.lateSupply)
})

test('selected supply follows an owned cut, an alternate crossing and the actual raid outcome',()=>{
  const w=trial(),owner=found(w,'West Bank',merehaven,'merchant'),rival=found(w,'Toll',merehaven,'merchant')
  const root=tile('Rillwater Bank · H16'),bank=tile('Rillwater Bank · H17')
  land(w,owner,tiles[root].name);tick(w);land(w,owner,tiles[bank].name);tick(w);tick(w)
  const read=(world,seat,id)=>bankSupply(chart(world,seat),id,graph)
  const linked=read(w,owner,bank)
  assert.deepEqual(linked,{root,chain:[root,bank],count:1,broken:false,watched:false})
  assert.equal(read(w,rival,bank),null)
  assert.equal(read(w,-1,bank),null)
  assert.equal(read(createReliefCoast(0),-1,bank),null)
  const ring=structuredClone(w)
  land(ring,owner,'Hook Weir');tick(ring)
  assert.ok(!chart(ring,owner).contacts.some(c=>c.tile===root&&c.cut.includes(bank)))
  assert.equal(read(ring,owner,bank),null,'Two independent links remove the single-connection reading')

  land(w,rival,tiles[root].name,3)
  assert.deepEqual(read(w,owner,bank),linked,'Sealed pressure adds no cue')
  const watched=structuredClone(w)
  setOrders(watched,owner,{tide:watched.tide,policy:'watch',watchAt:root,standing:true})
  tick(watched);tick(w)
  assert.equal(read(watched,owner,bank).watched,true)
  const cut=read(w,owner,bank)
  assert.equal(cut.broken,true);assert.equal(cut.root,root);assert.deepEqual(cut.chain,[root,bank])
  assert.notEqual(cut.offer.tile,root,'The defeated holding has a capture respite')
  const route=chart(w,owner).routes.find(r=>r.to===cut.offer.tile)
  assert.equal(cut.offer.cost,cut.offer.crew+route.fee)
  land(w,owner,tiles[cut.offer.tile].name,cut.offer.crew);tick(w)
  assert.ok(chart(w,owner).me.supplied.includes(bank),'Taking the surveyed crossing really reconnects this bank')
})

test('A late captain can cross a paid public cable in calm weather; the high road still carries a surge landing',()=>{
  const w=trial(),inc=found(w,'Willow crew',merehaven,'merchant')
  const west=tile('Willow Causeway'),east=tile('Bracken Stair')
  const order=(world,seat,o)=>setOrders(world,seat,{tide:world.tide,policy:'harvest',order:o})
  const build={type:'pool-ferry',bank:west}
  assert.throws(()=>order(w,inc,build))
  land(w,inc,'Hook Weir');tick(w)
  const late=found(w,'Stair carters',merehaven,'merchant')
  land(w,inc,'Willow Causeway');land(w,late,'High Coppice');tick(w)
  const base=structuredClone(w),legacy=structuredClone(w)
  delete legacy.coast.poolCharter
  assert.equal(chart(legacy,inc).millpool,undefined);assert.throws(()=>order(legacy,inc,build))
  land(legacy,late,'Tor Gate')
  const oldReturn=JSON.parse(JSON.stringify(legacy));tick(legacy);tick(oldReturn)
  assert.deepEqual(legacy,oldReturn);assert.equal(oldReturn.owners[tile('Tor Gate')],late)
  assert.equal(chart(createReliefCoast(0),3).millpool,undefined)
  const privateView=chart(w,late)
  assert.throws(()=>order(w,inc,{...build,price:0}))
  order(w,inc,build);assert.deepEqual(chart(w,late),privateView)
  for(const state of [w,base]){land(state,late,'Tor Gate');tick(state)}
  assert.equal(w.coast.poolBuilt,7);assert.equal(base.kingdoms[inc].stores-w.kingdoms[inc].stores,3)
  assert.throws(()=>order(w,inc,build))
  const firstCrossing=structuredClone(w)
  assert.ok(!chart(base,inc).routes.some(r=>r.to===east))
  land(firstCrossing,inc,'Bracken Stair');tick(firstCrossing)
  assert.equal(firstCrossing.owners[east],inc,'The builder can spend the next tide taking the far bank')
  for(const state of [w,base]){land(state,inc,'Rillwater Mill');land(state,late,'Bracken Stair');tick(state)}
  const crossing=chart(w,late).routes.find(r=>r.to===west)
  assert.ok(crossing.viaPool);assert.equal(chart(base,late).routes.some(r=>r.to===west),false)
  land(w,late,'Willow Causeway',3);land(base,late,'Dry Sledway')
  const restored=JSON.parse(JSON.stringify(w));tick(w);tick(restored);tick(base)
  assert.deepEqual(w,restored);assert.equal(w.owners[west],late)
  assert.equal(chart(w,late).millpool.open,false)
  const storm=chart(w,late),detour=highRoadQuote(storm)
  assert.equal(detour.r.to,tile('Dry Sledway'));assert.equal(detour.terms.cost,detour.r.fee+detour.terms.crew)
  assert.equal(highRoadQuote({...storm,me:{...storm.me,stores:0}}),null)
  assert.equal(highRoadQuote(chart(w,-1)),null)
  assert.equal(highRoadQuote(chart(base,late)),null)
  assert.ok(!chart(w,late).me.supplied.includes(west),'T10 surge cuts the only ferry supply')
  assert.ok(chart(w,late).me.supplied.includes(east))
  land(w,late,'Dry Sledway');tick(w)
  assert.equal(w.owners[tile('Dry Sledway')],late)
  assert.equal(highRoadQuote(chart(w,late)),null)
  assert.ok(chart(w,late).me.supplied.includes(west),'T11 calm restores supply without a second fee')
  assert.equal(w.owners[merehaven],null)
})

test('Only one crew pays for the shared ferry, and a lost worksite cannot finish it',()=>{
  const w=trial(),west=tile('Willow Causeway'),east=tile('Bracken Stair')
  const a=found(w,'Willow',merehaven,'merchant')
  land(w,a,'Hook Weir');tick(w);const b=found(w,'Stair',merehaven,'merchant')
  land(w,a,'Willow Causeway');land(w,b,'High Coppice');tick(w)
  land(w,b,'Tor Gate');tick(w);land(w,b,'Bracken Stair');tick(w)
  const before=structuredClone(w),cut=structuredClone(w)
  const rig=(state,seat,bank)=>setOrders(state,seat,{tide:state.tide,policy:'harvest',order:{type:'pool-ferry',bank}})
  rig(w,b,east);rig(w,a,west);tick(w);tick(before)
  assert.equal(w.journal.at(-1).events.filter(e=>e.kind==='pool-rigged').length,1)
  const cost=[a,b].map(s=>before.kingdoms[s].stores-w.kingdoms[s].stores)
  assert.deepEqual(cost.sort(),[0,3])
  rig(cut,a,west)
  // A rival already on the neighbouring western bank submits a legal raid in this fixture.
  const head=tile('Rillwater Bank · H16'),near=tile('Rillwater Bank · H17')
  cut.owners[head]=b;cut.owners[near]=b;cut.kingdoms[b].stores=12
  land(cut,b,'Willow Causeway',3);tick(cut)
  assert.equal(cut.owners[west],b);assert.equal(cut.coast.poolBuilt,undefined)
})

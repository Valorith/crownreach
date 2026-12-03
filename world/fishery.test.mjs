import assert from 'node:assert/strict'
import test from 'node:test'
import {createReliefCoast,found,chart,tick,setOrders,shiftMooring} from './engine.mjs'
import {openAtlas,openJungleRoads,regionalExtension} from './regional-trade.mjs'
import {checkpoint,homecoming,needsReturnReport} from './homecoming.mjs'
import {rowanBay,reedbankWard} from './regional-catalog.js'
import {greatGraph} from '../public/great-chart.js'
import {leads,berthSignal,returnBearing,returnBerths} from './foothold.js'
const put=(w,seat,order)=>setOrders(w,seat,{tide:w.tide,policy:'shelter',order})
const cargo=source=>({type:'regional-load',region:'ochre',source,course:'barge'})
const lease={type:'loft-berth'}
const until=(w,t)=>{while(w.tide<t)tick(w)}
function checkLots(w){
  const a=w.interregions
  assert.equal(a.fishery.salt.length,a.markets.ochre.stock)
  assert.equal(a.fishery.pitch.length,a.winter.pitch);assert.equal(a.fishery.nets.length,a.winter.nets)
}
test('upgrade retains old fish, pitch, claims, orders and due time without attributing previous stock to anyone',()=>{
  const w=createReliefCoast(0),a=found(w,'Amber',0,'merchant');openJungleRoads(w)
  put(w,a,cargo('rose'));until(w,8)
  put(w,a,{type:'winter-run',region:'white',course:'cutter',source:'drift'})
  const old=structuredClone(w);assert.equal(regionalExtension('play'),openAtlas);assert.ok(openAtlas(w));assert.equal(openAtlas(w),false)
  const copy=structuredClone(w);delete copy.interregions.fishery;assert.deepEqual(copy,old)
  assert.deepEqual(w.interregions.fishery.salt,[null]);tick(w)
  assert.equal(chart(w,a).interregions.fishery.stamp,null);assert.equal(w.interregions.traders[a].cargo.region,'white')
})
test('two independent exporters and an incumbent contest actual processed goods, a berth, supply and the same parcel',()=>{
  const w=createReliefCoast(0),a=found(w,'Glass',0,'merchant'),b=found(w,'Foam',0,'merchant');openAtlas(w)
  assert.deepEqual(leads(chart(w,a)).map(x=>x.kind),['land','trade','trade','trade'])
  assert.ok(!chart(w,a).routes.some(r=>r.to===3));assert.throws(()=>put(w,a,lease),/stamp/)
  put(w,a,cargo('rose'));put(w,b,cargo('fennec'));until(w,8);assert.equal(chart(w,a).interregions.fishery.stamp,null)
  until(w,9);assert.equal(chart(w,a).interregions.fishery.stamp.kind,'salt')
  const visible=chart(w,b);put(w,a,lease);assert.deepEqual(chart(w,b),visible)
  assert.equal(berthSignal(chart(w,b)).state,'open')
  const cold=JSON.parse(JSON.stringify(w));tick(cold);tick(w);assert.deepEqual(cold,w)
  assert.equal(w.interregions.fishery.berth.seat,a);assert.equal(chart(w,a).interregions.own.credit,4);assert.equal(berthSignal(chart(w,b)).state,'held')
  const holderLeads=leads(chart(w,a))
  assert.ok(holderLeads.some(q=>q.kind==='berth')&&holderLeads.some(q=>q.kind==='trade'))
  const poor=chart(w,a);poor.me.stores=2
  assert.ok(leads(poor).some(q=>q.kind==='land'&&q.tile!==3),'an expensive berth must not hide a cheaper local landing')
  put(w,a,{to:3,effort:1});tick(w);assert.equal(w.owners[3],a);assert.ok(chart(w,a).me.supplied.includes(3))
  until(w,12)
  const waiting=leads(chart(w,b))
  assert.equal(waiting.find(q=>q.kind==='berth').hint,'Applications T13 · 1 credit')
  assert.ok(waiting.some(q=>q.kind==='trade'))
  until(w,13);assert.equal(chart(w,4).interregions.fishery.stamp.kind,'nets')
  assert.equal(leads(chart(w,b)).find(q=>q.kind==='berth').hint,'Apply for tide 14 · 1 credit')
  assert.ok(chart(w,b).interregions.fishery.canFile)
  const uncontested=structuredClone(w)
  put(w,b,lease);tick(w);tick(uncontested)
  assert.equal(w.interregions.fishery.berth.seat,b)
  assert.deepEqual(berthSignal(chart(w,a)),{seat:b,shore:a,state:'contested'})
  assert.equal(w.kingdoms[a].stores,uncontested.kingdoms[a].stores,'the last interval of an outgoing lease settles before either new winner takes over')
  assert.equal(chart(w,4).interregions.own.berthNotice.accepted,false)
  assert.equal(chart(w,4).interregions.fishery.stamp.kind,'nets')
  assert.equal(w.owners[3],a);assert.ok(!chart(w,a).me.supplied.includes(3))
  put(w,b,{to:3,effort:3});tick(w);assert.equal(w.owners[3],b)
  assert.equal(berthSignal(chart(w,a)).state,'held')
  until(w,18);assert.equal(w.interregions.fishery.berth.seat,4);assert.equal(w.owners[3],b)
  tick(w);assert.equal(w.owners[3],4);checkLots(w)
})
test('long-lived provenance stays bounded, unclaimed stamps expire, and fresh arrivals retain normal landing access',()=>{
  const w=createReliefCoast(0);openAtlas(w)
  let occupied=0,run=0,longest=0
  for(let i=0;i<96;i++){
    tick(w);checkLots(w);const f=chart(w,-1).interregions.fishery
    assert.equal(f.stamp,null);assert.ok(!f.canFile)
    run=f.berth?run+1:0;longest=Math.max(longest,run);occupied+=Number(Boolean(f.berth))
    for(const s of Object.values(w.interregions.fishery.stamps))assert.ok(s.tide+8>=w.tide)
  }
  const a=found(w,'Late hand',0,'merchant'),v=chart(w,a)
  assert.ok(leads(v).some(x=>x.kind==='land'));assert.ok(leads(v).some(x=>x.kind==='trade'))
  assert.ok(occupied>0&&occupied<96);console.log('96 unattended simulation tides: berth occupied',occupied,'longest run',longest)
})

test('a returning merchant can inspect an existing filing or cargo even during a new berth offer',()=>{
  const w=createReliefCoast(0),seat=found(w,'Pipit',0,'merchant')
  openAtlas(w)
  put(w,seat,cargo('rose'))
  const report={lost:[3],isolated:[],since:w.tide-1}
  const filed=chart(w,seat)
  assert.equal(returnBearing({...filed,homecoming:report}).move.kind,'filed')
  tick(w)
  const sailing=chart(w,seat)
  sailing.interregions.fishery.canFile=true
  const move=returnBearing({...sailing,homecoming:report}).move
  assert.equal(move.site,sailing.interregions.own.cargo.at)
  assert.equal(move.title,'Find your freight')
  assert.equal(returnBearing({...sailing,homecoming:null}),null)
})

test('Reedbank adds lasting works only on paid arrivals, while the same idle coast stays a landing',()=>{
  const make=()=>{
    const w=createReliefCoast(0);openAtlas(w)
    const a=found(w,'Willow',0,'merchant')
    return {w,a}
  }
  const {w,a}=make(),idle=make()
  const market=(w,s)=>chart(w,s).interregions.regions[0]
  const before=structuredClone(w.interregions.markets.ochre)
  assert.equal(Object.hasOwn(before,'riverLots'),false)
  assert.equal(market(w,a).riverLots,0)
  put(w,a,cargo('fennec'));tick(w)
  assert.equal(market(w,a).riverLots,0)
  until(w,9);put(w,a,lease);tick(w)
  const b=found(w,'Glasswake',0,'merchant')
  assert.equal(chart(w,b).interregions.fishery.berth.seat,a)
  const visible=chart(w,a)
  put(w,b,cargo('rose'));assert.deepEqual(chart(w,a),visible)
  assert.equal(market(w,b).riverLots,1)
  const restored=JSON.parse(JSON.stringify(w))
  until(w,14);until(restored,14);until(idle.w,14)
  assert.deepEqual(restored,w)
  const sold=chart(w,b).interregions.own
  assert.equal(sold.receipt.tide,14);assert.ok(sold.receipt.amount>0)
  assert.equal(market(w,b).capacity,5);assert.equal(market(w,b).riverLots,2)
  assert.equal(market(idle.w,idle.a).riverLots,0);assert.equal(market(idle.w,idle.a).capacity,4)
  assert.ok(market(idle.w,idle.a).cured>0,'local substitute curing does not build the town')
  const held=sold.credit
  tick(w);assert.equal(chart(w,b).interregions.own.credit,held)
  until(w,40);assert.equal(market(w,b).riverLots,2)
})

test('the fifth rack buys a physical arrival with a finite bid; a full or unfunded yard cannot build',()=>{
  function arrival(lots,till){
    const w=createReliefCoast(0);openAtlas(w);const a=found(w,'Rill',0,'merchant')
    put(w,a,cargo('rose'));until(w,7)
    const m=w.interregions.markets.ochre
    m.riverLots=lots;m.stock=4;m.till=till
    w.interregions.fishery.salt=Array(4).fill(null)
    tick(w)
    return {m,trader:chart(w,a).interregions.own}
  }
  const full=arrival(1,5)
  assert.equal(full.trader.receipt.reason,'yard');assert.equal(full.m.riverLots,1)
  const poor=arrival(2,0)
  assert.equal(poor.trader.receipt.reason,'purse');assert.equal(poor.trader.credit,0)
  const open=arrival(2,5)
  assert.equal(open.m.stock,5);assert.equal(open.m.riverLots,2)
  assert.equal(open.trader.receipt.amount,1);assert.equal(open.m.till,4)
})

test('one Willow Cut raft can fund its hauler or open the public towpath four tides early',()=>{
  const initial=createReliefCoast(0);openAtlas(initial)
  const carrier=found(initial,'Willow',0,'merchant'),hauler=found(initial,'Late Cut',0,'merchant')
  put(initial,carrier,cargo('fennec'));until(initial,18)
  const yard=(w)=>w.interregions.markets.ochre
  assert.deepEqual(yard(initial).towpath,{crest:21,opens:26,used:null})
  const timber=use=>({type:'river-timber',region:'ochre',crest:21,use})
  assert.throws(()=>put(initial,hauler,timber('sale')),/open contract/)
  put(initial,carrier,cargo('rose'))
  assert.equal(chart(initial,carrier).interregions.regions[0].courses.barge.tide,26)
  const overland=structuredClone(initial);tick(overland)
  put(overland,hauler,{...cargo('fennec'),course:'ridge'})
  until(initial,21)
  assert.equal(initial.interregions.traders[carrier].cargo.at,'slip')
  assert.throws(()=>put(initial,hauler,{...timber('repair'),crest:57}),/contract/)
  assert.throws(()=>put(initial,carrier,timber('sale')),/contract/)
  for(const use of ['sale','repair']){
    const w=structuredClone(initial),before=chart(w,carrier)
    put(w,hauler,timber(use));assert.deepEqual(chart(w,carrier),before)
    const cold=JSON.parse(JSON.stringify(w));tick(cold);tick(w);assert.deepEqual(cold,w)
    assert.equal(yard(w).towpath.used,use)
    const own=w.interregions.traders[hauler]
    assert.equal(own.credit,use==='sale'?3:0)
    assert.ok(own.timberReceipt.accepted)
    assert.throws(()=>put(w,hauler,timber(use)),/contract/)
    const cargo=w.interregions.traders[carrier]
    if(use==='repair'){
      assert.equal(cargo.receipt.result,'sold');assert.equal(cargo.receipt.tide,22)
      assert.equal(yard(w).towpath.opens,22);assert.equal(yard(w).riverLots,2)
    }else{
      assert.equal(cargo.cargo.at,'slip');assert.equal(cargo.receipt.reason,'towpath')
      assert.equal(yard(w).riverLots,1)
      until(w,26);assert.equal(cargo.receipt.result,'sold');assert.equal(cargo.receipt.tide,26)
    }
    until(w,27);assert.equal(yard(w).towpath,undefined);assert.equal(yard(w).riverLots,2)
    assert.equal(own.credit,use==='sale'?3:0)
  }
  // Two unladen captains can file. Only the accepted team pays for the haul.
  const w=structuredClone(initial),second=found(w,'Beach Cutter',0,'merchant')
  put(w,hauler,timber('sale'));put(w,second,timber('repair'));tick(w)
  const receipts=[hauler,second].map(s=>w.interregions.traders[s].timberReceipt)
  assert.equal(receipts.filter(r=>r.accepted).length,1)
  const loser=receipts[0].accepted?second:hauler
  const unbid=structuredClone(initial);found(unbid,'Beach Cutter',0,'merchant');tick(unbid)
  assert.equal(w.kingdoms[loser].stores,unbid.kingdoms[loser].stores)

  // A captain can ignore the timber, bypass the damaged tow with a ridge caravan, and still get paid.
  until(overland,26)
  const cart=overland.interregions.traders[hauler].receipt
  assert.equal(cart.result,'sold');assert.equal(cart.tide,22)
  assert.equal(yard(overland).towpath.used,null)
  assert.equal(overland.interregions.traders[carrier].receipt.tide,26)

  // An old world reopened mid-warning does not acquire an unannounced closure.
  const legacy=structuredClone(initial);delete yard(legacy).towpath
  tick(legacy);assert.equal(legacy.interregions.traders[carrier].receipt.tide,22)
  until(legacy,53);assert.equal(yard(legacy).towpath.crest,57)
})

test('the Reedbank tow signal is voluntary, storm-bound and independent of sealed orders',()=>{
  const w=createReliefCoast(0);openAtlas(w)
  const carrier=found(w,'Lamp Boat',0,'merchant'),helper=found(w,'Shore Crew',0,'merchant')
  const yard=w.interregions.markets.ochre
  const signal=(seat,extra={})=>setOrders(w,seat,{tide:w.tide,towSignal:true,...extra})
  put(w,carrier,cargo('fennec'));until(w,18)
  put(w,carrier,cargo('rose'));until(w,21)
  assert.throws(()=>signal(carrier),/barge held/)
  tick(w)
  assert.equal(yard.towpath.towSignal,undefined)
  assert.throws(()=>signal(helper),/barge held/)
  assert.throws(()=>signal(carrier,{tide:21}),/Tide changed/)
  assert.throws(()=>signal(carrier,{order:null}),/separately/)
  const late=found(w,'Late Rope',0,'merchant')
  const landing=chart(w,carrier).routes.find(r=>r.fee+1<=w.kingdoms[carrier].stores)
  put(w,carrier,{to:landing.to,effort:1})
  const before=structuredClone(w),other=chart(w,helper)
  signal(carrier);signal(carrier)
  const expected=structuredClone(before)
  expected.interregions.markets.ochre.towpath.towSignal=true
  assert.deepEqual(w,expected)
  other.interregions.regions[0].towpath.towSignal=true
  assert.deepEqual(chart(w,helper),other)

  const unserved=structuredClone(w)
  until(unserved,25)
  assert.equal(unserved.interregions.markets.ochre.towpath.towSignal,undefined)
  assert.equal(unserved.interregions.traders[carrier].receipt.reason,'towpath')
  until(unserved,26);assert.equal(unserved.interregions.traders[carrier].receipt.result,'sold')

  const repair={type:'river-timber',region:'ochre',crest:21,use:'repair'}
  const noOffers=structuredClone(w)
  put(w,helper,repair);put(w,late,repair)
  const restored=JSON.parse(JSON.stringify(w))
  tick(restored);tick(w);tick(noOffers)
  assert.deepEqual(restored,w)
  assert.equal(yard.towpath.towSignal,undefined);assert.equal(yard.towpath.opens,23)
  const claims=[helper,late].map(s=>w.interregions.traders[s].timberReceipt.accepted)
  assert.equal(claims.filter(Boolean).length,1)
  const loser=claims[0]?late:helper
  assert.equal(w.kingdoms[loser].stores,noOffers.kingdoms[loser].stores)
  assert.equal(w.interregions.traders[carrier].receipt.tide,23)
  assert.throws(()=>signal(carrier),/barge held/)
})

test('Heather funds a faster crossing only against salt waiting for fresh nets and a usable ice window',()=>{
  const base=createReliefCoast(0);openAtlas(base);tick(base)
  function sail({salt=0,tide=5,stores=4,version=3,richYard=false}={}){
    const w=structuredClone(base);w.tide=tide
    w.interregions.fishery.version=version;w.kingdoms[4].stores=stores
    w.interregions.markets.ochre.stock=salt;w.interregions.fishery.salt=Array(salt).fill(null)
    if(richYard)w.interregions.winter.stock.frost=2
    tick(w)
    return {w,run:chart(w,null).interregions.fishery.companyRun}
  }
  const ordinary=sail(),urgent=sail({salt:1})
  assert.equal(ordinary.run.course,'cutter');assert.equal(urgent.run.course,'runners')
  assert.equal(urgent.w.interregions.winter.purse,ordinary.w.interregions.winter.purse-1)
  assert.equal(urgent.w.kingdoms[4].stores,ordinary.w.kingdoms[4].stores-1)
  assert.equal(sail({salt:1,tide:8}).run.course,'cutter')
  assert.equal(sail({salt:1,stores:1}).run.course,'cutter')
  assert.equal(sail({salt:1,version:2}).run.course,'cutter')
  assert.equal(sail({richYard:true}).run.source,'frost')
  assert.equal(sail({richYard:true,version:2}).run.source,'drift')
  const cold=JSON.parse(JSON.stringify(urgent.w));until(cold,8);until(urgent.w,8)
  assert.deepEqual(cold,urgent.w);assert.equal(cold.interregions.traders[4].credit,2)
  assert.deepEqual(chart(cold,null).interregions.fishery.companyRun,{source:'drift',course:'runners',at:'loft',delivered:8})
  assert.equal(ordinary.run.eta,9);assert.equal(urgent.run.eta,8)
  const privateCarrier=structuredClone(ordinary.w);privateCarrier.kingdoms[4].npc=false
  assert.equal(chart(privateCarrier,null).interregions.fishery.companyRun,undefined)
  assert.equal(chart(privateCarrier,null).interregions.own,null)
})

test('a prepared League ice run puts a salted catch on the market three tides earlier',()=>{
  const base=createReliefCoast(0);until(base,13);openAtlas(base);tick(base)
  base.interregions.markets.ochre.stock=3;base.interregions.fishery.salt=[null,null,null]
  function firstProduction(version){
    const w=structuredClone(base),a=w.interregions
    a.fishery.version=version
    let arrival,nets,catchAt
    while(w.tide<22){
      tick(w)
      if(a.traders[4]?.winterReceipt?.result==='delivered')arrival??=w.tide
      if(a.winter.made)nets??=w.tide
      if(a.winter.extraCatch)catchAt??=w.tide
    }
    return [arrival,nets,catchAt]
  }
  assert.deepEqual(firstProduction(2),[18,20,22])
  assert.deepEqual(firstProduction(3),[17,18,19])
})

test('later merchants can still earn their first pitch fare at five distinct points in a working coast',()=>{
  const firstSales=[]
  for(const start of [5,15,25,35,45]){
    const w=createReliefCoast(0);openAtlas(w);until(w,start)
    const seat=found(w,'Later',0,'merchant'),v=chart(w,seat),m=v.interregions.winter
    const source=Object.keys(m.stock).sort((a,b)=>m.stock[b]-m.stock[a]).find(id=>m.stock[id])
    const course=m.courses.runners.tide<m.courses.cutter.tide&&v.me.stores&&m.purse>=2?'runners':'cutter'
    put(w,seat,{type:'winter-run',region:'white',source,course})
    until(w,m.courses[course].tide)
    const r=chart(w,seat).interregions.own.winterReceipt
    assert.equal(r.result,'delivered');firstSales.push([r.tide,r.amount])
  }
  assert.deepEqual(firstSales,[[8,2],[18,2],[29,1],[39,2],[49,3]])
})

test('one watch holds the Weald or the Downs; pushing inland can leave a captured title cut off',()=>{
  const base=createReliefCoast(0);openAtlas(base)
  const holder=found(base,'Alder Ward',0,'merchant')
  const order=(w,s,to,effort)=>setOrders(w,s,{tide:w.tide,policy:w.kingdoms[s].policy,order:{to,effort}})
  for(const to of [24,35]){order(base,holder,to,1);tick(base)}
  const challenger=found(base,'Birch Oar',4,'merchant')
  shiftMooring(base,challenger,0,base.tide);tick(base);tick(base)
  const from=chart(base,challenger)
  assert.deepEqual(from.routes.map(r=>[r.to,r.fee]),[[24,2],[35,2]])
  for(const [post,stretch,crew,expected] of [[35,false,3,holder],[24,false,3,challenger],[24,true,3,challenger],[24,true,1,holder]]){
    const w=structuredClone(base),watch={tide:w.tide,standing:true,policy:'watch',watchAt:post}
    if(stretch)order(w,holder,52,1)
    const previous=structuredClone(w.kingdoms[holder].order)
    setOrders(w,holder,watch)
    assert.deepEqual(w.kingdoms[holder].order,previous)
    assert.deepEqual(chart(w,challenger),from)
    const before=structuredClone(w)
    for(const invalid of [{...watch,watchAt:52},{...watch,tide:7},{...watch,order:null}])
      assert.throws(()=>setOrders(w,holder,invalid))
    assert.deepEqual(w,before)
    const privateView=chart(w,holder);order(w,challenger,35,crew);assert.deepEqual(chart(w,holder),privateView)
    const cold=JSON.parse(JSON.stringify(w));tick(cold);tick(w);assert.deepEqual(w,cold)
    assert.equal(w.owners[35],expected);assert.equal(w.owners[24],holder)
    if(stretch){assert.equal(w.owners[52],holder);assert.equal(chart(w,holder).me.supplied.includes(52),expected===holder)}
    if(expected===challenger)assert.ok(chart(w,challenger).me.supplied.includes(35))
  }
  const held=structuredClone(base),harvest=structuredClone(base)
  // Give each identical treasury space so the storage ceiling cannot hide the standing-policy cost.
  for(const w of [held,harvest])w.kingdoms[holder].stores=4
  setOrders(held,holder,{tide:held.tide,standing:true,policy:'watch',watchAt:35});tick(held);tick(harvest)
  assert.equal(harvest.kingdoms[holder].stores,held.kingdoms[holder].stores+1)
})

test('the free-port survey dates public holdings without disclosing private filings or modifying old coasts',()=>{
  const w=createReliefCoast(0)
  const original=chart(w,-1).entrance.ports
  assert.ok(original.length && original.every(port=>!('challenge' in port)))
  openAtlas(w)
  const owner=found(w,'High Bank',0,'merchant')
  for(const to of [24,35]){put(w,owner,{to,effort:1});tick(w)}
  const readings=()=>chart(w,-1).entrance.ports
  const snapshot=structuredClone(w),ports=readings()
  assert.deepEqual(snapshot,w)
  const hearth=ports.find(port=>port.home===0)
  assert.deepEqual([hearth.open,hearth.held,hearth.challenge],[0,2,9])
  assert.ok(ports.some(port=>port.open>0 && port.challenge===null))
  const entrant=found(w,'Lantern Tern',0,'merchant')
  put(w,owner,cargo('rose'))
  assert.deepEqual(readings(),ports)
  until(w,hearth.challenge-2)
  assert.ok(!chart(w,entrant).routes.some(r=>[24,35].includes(r.to)))
  tick(w)
  assert.ok(chart(w,entrant).routes.some(r=>r.holding===owner && [24,35].includes(r.to)))
  assert.equal(chart(w,entrant).moorings.find(p=>p.home===0).challenge,w.tide+1)
})

test('return post uses the earned receipt and only still-fileable new commissions',()=>{
  const w=createReliefCoast(0);openAtlas(w)
  const crown=found(w,'Cairn'),carrier=found(w,'Lantern',0,'merchant')
  until(w,12);put(w,carrier,cargo('rose'));until(w,15)
  const before=checkpoint(chart(w,carrier)),peer=checkpoint(chart(w,crown))
  until(w,16)
  const landed=chart(w,carrier)
  assert.equal(needsReturnReport(landed,before),true)
  assert.deepEqual(homecoming(landed,before,[]).delivery,{site:'market',tide:16,label:'Delivered while away',sale:5})
  assert.equal(homecoming(chart(w,crown),peer,[]).delivery,undefined)
  assert.equal(needsReturnReport(landed,checkpoint(landed)),false)
  until(w,17)
  const v=chart(w,carrier),offers=returnBerths(v,12)
  assert.deepEqual(offers.map(c=>[c.port,c.expires]),[[65,24],[108,25]])
  assert.deepEqual(returnBerths(v,16),offers.slice(1))
  assert.deepEqual(returnBerths({...v,tide:24},12),offers.slice(1))
  assert.deepEqual(returnBerths({...v,me:{...v.me,order:{type:'watch'}}},12),[])
  assert.deepEqual(returnBerths({...v,relief:{...v.relief,quotes:v.relief.quotes.map(q=>({...q,barred:true}))}},12),[])
  const frozen=JSON.stringify(v.relief)
  put(w,crown,cargo('fennec'))
  assert.equal(JSON.stringify(chart(w,carrier).relief),frozen)
  until(w,21)
  assert.equal(returnBerths(chart(w,carrier),12).some(c=>offers.some(prior=>prior.id===c.id)),false)
})

test('an adjoining civic rack is funded once per level and remains public through storms',()=>{
  const w=createReliefCoast(0);openAtlas(w)
  const a=found(w,'Plover',0,'merchant'),b=found(w,'Turnstone',0,'merchant')
  const yard=s=>chart(w,s).interregions.regions[0]
  const build=level=>({type:'ward-build',region:'ochre',tile:48,level})
  const credit=s=>chart(w,s).interregions.own.credit
  assert.throws(()=>put(w,a,build(1)),/public rack/)
  put(w,a,cargo('rose'));put(w,b,cargo('fennec'));until(w,9)
  assert.equal(yard(b).riverLots,2);assert.equal(yard(a).capacity,5)
  const before=chart(w,b)
  put(w,a,build(1));assert.deepEqual(chart(w,b),before)
  assert.throws(()=>put(w,b,{...build(1),tile:47}),/public rack/)
  assert.throws(()=>put(w,b,build(2)),/public rack/)
  put(w,b,build(1))
  const total=credit(a)+credit(b),copy=structuredClone(w)
  tick(copy);tick(w);assert.deepEqual(w,copy)
  assert.equal(credit(a)+credit(b),total-1);assert.equal(yard(a).capacity,6)
  assert.deepEqual([a,b].map(s=>chart(w,s).interregions.own.wardReceipt.accepted).sort(),[false,true])
  assert.equal(yard(b).uplandRack,1);assert.equal(chart(w,b).me.order,null)
  put(w,b,build(2));const owner=w.owners[48]
  tick(w);assert.equal(yard(a).capacity,7);assert.equal(credit(a)+credit(b),total-3)
  assert.equal(w.owners[48],owner);assert.throws(()=>put(w,b,build(2)),/public rack/)
  until(w,22);assert.equal(yard(b).towpath.opens,26);assert.equal(yard(a).uplandRack,2)
  const late=found(w,'Sandpiper',0,'merchant')
  assert.equal(yard(late).capacity,7);put(w,late,cargo('rose'));until(w,28)
  assert.equal(chart(w,late).interregions.own.receipt.result,'sold')
  const idle=createReliefCoast(0);openAtlas(idle);until(idle,28)
  assert.equal(idle.interregions.markets.ochre.uplandRack,undefined)
})

test('the roof buys a real seventh unloading place, with the same purse and bid',()=>{
  const w=createReliefCoast(0);openAtlas(w)
  const s=found(w,'Tern',0,'merchant')
  put(w,s,cargo('rose'));until(w,7)
  const m=w.interregions.markets.ochre
  m.riverLots=2;m.uplandRack=1;m.stock=6
  w.interregions.fishery.salt=Array(6).fill(null)
  const roof=structuredClone(w);roof.interregions.markets.ochre.uplandRack=2
  tick(w);tick(roof)
  assert.equal(chart(w,s).interregions.own.receipt.reason,'yard')
  const own=chart(roof,s).interregions.own
  assert.equal(own.receipt.result,'sold');assert.equal(own.receipt.amount,1)
  assert.equal(roof.interregions.markets.ochre.stock,7)
  assert.ok(greatGraph[reedbankWard.estate].includes(reedbankWard.weighhouse))
  assert.equal(rowanBay(m),null)
  assert.equal(rowanBay(roof.interregions.markets.ochre),'occupied')
  assert.equal(rowanBay({uplandRack:2,stock:1}),'occupied')
  assert.equal(rowanBay({uplandRack:2,stock:0}),'open')
  assert.equal(rowanBay({stock:2}),null)
})

test('regional bearings select a bookable yard and loom from the captain’s own chart',()=>{
  const w=createReliefCoast(0);openAtlas(w)
  const seat=found(w,'Spruce',0,'merchant'),v=chart(w,seat)
  const jobs=()=>leads(v).filter(o=>o.review).map(o=>[o.review,o.site])
  assert.deepEqual(jobs(),[['cutter','frost'],['quick','loom']])
  v.interregions.winter.stock.frost=0;v.interregions.jungle.available.loom=false
  assert.deepEqual(jobs(),[['cutter','drift'],['quick','plait']])
  v.me.stores=0;assert.deepEqual(jobs(),[['cutter','drift']])
  v.interregions.winter.berths=0;assert.deepEqual(jobs(),[['pans','drift']])
  v.interregions.winter.panLift.offer='booked';assert.deepEqual(jobs(),[])
  delete v.interregions.winter.panLift;assert.deepEqual(jobs(),[])
  v.me.stores=4;v.interregions.jungle.space=0;v.interregions.jungle.seine='drying'
  assert.deepEqual(jobs(),[])
  delete v.interregions.winter;delete v.interregions.jungle
  assert.deepEqual(jobs(),[])
})

test('a forecast surge takes only the exposed shore harvest; imports and an early roof pay different costs',()=>{
  const base=createReliefCoast(0);openAtlas(base)
  const founder=found(base,'Amber Porters',0,'merchant')
  const build=level=>({type:'ward-build',region:'ochre',tile:48,level})
  put(base,founder,cargo('rose'));until(base,8)
  put(base,founder,build(1));tick(base)
  put(base,founder,cargo('fennec'));until(base,16)
  const late=found(base,'Salt Trader',0,'merchant')
  const region=w=>chart(w,late).interregions.regions[0]
  assert.deepEqual(region(base).shore,{tide:20,state:'exposed'})
  for(const pan of ['rose','fennec'])assert.doesNotThrow(()=>put(structuredClone(base),late,cargo(pan)))
  const cases={}
  for(const choice of ['wait','import','roof','late roof','legacy']){
    const w=structuredClone(base),yard=w.interregions.markets.ochre
    if(choice==='legacy'){delete yard.shoreHarvest;openAtlas(w);assert.equal(region(w).shore,undefined)}
    if(choice==='roof')put(w,founder,build(2))
    if(choice==='import')put(w,late,cargo('rose'))
    until(w,19)
    if(choice==='late roof')put(w,founder,build(2))
    const cold=JSON.parse(JSON.stringify(w));tick(w);tick(cold);assert.deepEqual(cold,w)
    const r=region(w)
    assert.equal(r.stock,['import','roof','legacy'].includes(choice)?1:0)
    assert.equal(r.shore?.state,choice==='legacy'?undefined:choice==='roof'?'saved':'draining')
    if(choice==='import')assert.equal(chart(w,late).interregions.own.receipt.amount,5)
    checkLots(w)
    cases[choice]=w
  }
  assert.equal(cases.roof.interregions.traders[founder].credit,cases.wait.interregions.traders[founder].credit-2)
  const waiting=cases.wait,covered=cases.roof,arrived=cases.import
  for(const w of [waiting,covered,arrived]){const m=w.interregions.markets.ochre,n=m.cured;tick(w);assert.equal(m.cured-n,w===waiting?0:1);checkLots(w)}
  assert.equal(region(waiting).stock,1);assert.equal(region(waiting).shore.state,'dried')
  assert.equal(arrived.interregions.fishery.stamps[late].kind,'salt')
  assert.equal(covered.interregions.fishery.stamps[late],undefined)
  assert.equal(cases['late roof'].interregions.markets.ochre.uplandRack,2)
  until(waiting,30);assert.equal(region(waiting).stock,1)
  // Storage control: one attributed lot already in the public rack at the original cutoff.
  const stocked=structuredClone(base);until(stocked,19)
  stocked.interregions.markets.ochre.stock=1;stocked.interregions.fishery.salt=[late]
  tick(stocked);assert.deepEqual(stocked.interregions.fishery.salt,[late])
  tick(stocked);assert.equal(stocked.interregions.fishery.stamps[late].kind,'salt')
  // At the next coincident harvest, nets carried by Heather League need the very same salt.
  for(const w of [waiting,covered]){
    until(w,69)
    const a=w.interregions,catches=a.winter.extraCatch
    assert.equal(a.markets.ochre.stock,0);assert.equal(a.fishery.nets[0],4)
    tick(w);checkLots(w)
    assert.equal(a.winter.extraCatch-catches,Number(w===covered))
    assert.equal(a.fishery.stamps[4]?.tide===70,w===covered)
  }
})

test('one forecast, one raft: early high walk, overland preparation, or natural recovery',()=>{
  const start=createReliefCoast(0);openAtlas(start)
  const carrier=found(start,'Willow',0,'merchant'),hauler=found(start,'Joiner',0,'merchant')
  put(start,carrier,cargo('fennec'));until(start,18)
  const brace={type:'river-timber',region:'ochre',crest:21,use:'brace'}
  const legacy=structuredClone(start);delete legacy.interregions.markets.ochre.highWalk
  openAtlas(legacy);assert.throws(()=>put(legacy,hauler,brace))
  const last=structuredClone(start);until(last,20);assert.throws(()=>put(last,hauler,brace))
  const low=structuredClone(start);low.kingdoms[hauler].stores=1;assert.throws(()=>put(low,hauler,brace))
  const wallets=[]
  for(const intervene of [false,true]){
    const w=structuredClone(start)
    w.kingdoms[hauler].stores=2
    if(intervene)put(w,hauler,brace)
    tick(w);wallets.push(w.kingdoms[hauler].stores)
  }
  assert.equal(wallets[0]-wallets[1],2)
  const results=[]
  for(const response of ['wait','brace','ridge']){
    const w=structuredClone(start),m=w.interregions.markets.ochre
    put(w,carrier,{...cargo('rose'),course:response==='ridge'?'ridge':'barge'})
    const observer=chart(w,carrier)
    if(response==='brace'){
      put(w,hauler,brace);assert.deepEqual(chart(w,carrier),observer)
      const duplicate=structuredClone(w);put(duplicate,carrier,brace);tick(duplicate)
      assert.equal([carrier,hauler].filter(s=>duplicate.interregions.traders[s].timberReceipt.accepted).length,1)
    }
    const cold=JSON.parse(JSON.stringify(w));until(w,19);until(cold,19);assert.deepEqual(w,cold)
    if(response==='brace'){
      const report=homecoming(chart(w,hauler),checkpoint(chart(start,hauler)),w.journal)
      assert.equal(report.delivery.label,'Your crew raised the towpath before the surge')
      assert.equal(m.towpath.used,'brace');assert.equal(m.towpath.opens,21)
      assert.equal(w.interregions.traders[hauler].credit,0)
      assert.throws(()=>put(w,hauler,brace))
    }
    until(w,21)
    if(response==='brace')assert.throws(()=>put(w,hauler,{...brace,use:'sale'}))
    until(w,28);until(cold,28);assert.deepEqual(w,cold)
    const receipt=w.interregions.traders[carrier].receipt
    assert.equal(receipt.result,'sold');assert.equal(m.riverLots,2)
    assert.equal(m.towpath,undefined)
    results.push([receipt.tide,receipt.amount])
  }
  assert.deepEqual(results,[[26,5],[22,5],[21,5]])
})

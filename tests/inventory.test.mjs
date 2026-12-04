import test from 'node:test'
import assert from 'node:assert/strict'
import {greatSites as sites} from '../public/merehaven-chart.js'
import {createCoast,createReliefCoast,found,setOrders,tick,chart} from '../world/engine.mjs'
import {goods,foundingPurse,cartage,boatage,waterside,stallsEach,silverPerGold,denominations,marketPrice,taxOn,tradingDay,houseDemand,shedRoom,harbourRoom,shelfRoom,shelfLimit,shelfPrice} from '../world/inventory.mjs'

const hold=(world,seat,tile)=>chart(world,seat).ledger.holds.find(h=>h.tile===tile)
const ledger=(world,seat,work)=>setOrders(world,seat,{tide:world.tide,ledger:work})
const coin=(world,seat)=>chart(world,seat).ledger.coin

test('Goods gather in the storage of the tile that produced them; coin is one global balance', () => {
  const w=createCoast(0),seat=found(w,'Tern'),before=JSON.stringify(w)
  const v=chart(w,seat),{home,estate}=v.me
  assert.equal(JSON.stringify(w),before,'Reading the ledger must not write the world')
  assert.equal(coin(w,seat),foundingPurse)
  assert.deepEqual([v.ledger.gold,v.ledger.silver,v.ledger.silverPerGold],[0,foundingPurse,100])
  assert.deepEqual(v.ledger.holds.map(h=>[h.tile,h.items,h.room,h.harbour]),[[home,{},harbourRoom,true],[estate,{},shedRoom,false]])
  assert.equal(chart(w,null).ledger,undefined,'A visitor has no ledger')
  tick(w);tick(w)
  assert.deepEqual(hold(w,seat,home).items,{fish:2})
  assert.deepEqual(hold(w,seat,estate).items,{keg:2})
  assert.deepEqual(w.storage[estate],{items:{keg:2},shelves:0},'Storage is kept per tile')
  assert.equal(w.kingdoms[seat].coin,undefined,'An untouched purse stays the founding grant')
  for(let i=0;i<shedRoom+3;i++)tick(w)
  assert.equal(hold(w,seat,estate).items.keg,shedRoom,'A full shed stops taking produce')
})

test('One hundred silver make one gold; hauling, selling and shelves all draw on the one purse', () => {
  const w=createCoast(0),seat=found(w,'Tern'),{home,estate}=chart(w,seat).me
  tick(w);tick(w);tick(w)
  setOrders(w,seat,{tide:w.tide,policy:'watch',order:null})
  const sealed=JSON.stringify([w.kingdoms[seat].order,w.kingdoms[seat].policy])
  assert.throws(()=>ledger(w,seat,{type:'sell',tile:estate,good:'keg',count:1}),/home harbour/)
  assert.throws(()=>ledger(w,seat,{type:'haul',from:estate,to:home,good:'keg',count:4}),/does not hold/)
  assert.throws(()=>ledger(w,seat,{type:'haul',from:estate,to:estate,good:'keg',count:1}),/different/)
  assert.throws(()=>ledger(w,seat,{type:'haul',from:estate,to:home,good:'keg',count:1,extra:1}),/form/)
  assert.throws(()=>ledger(w,seat,{type:'haul',from:estate,to:home,good:'__proto__',count:1}),/does not hold/)
  assert.throws(()=>setOrders(w,seat,{tide:w.tide,policy:'watch',ledger:{type:'shelve',tile:home}}),/separately/)
  assert.throws(()=>setOrders(w,seat,{tide:w.tide-1,ledger:{type:'shelve',tile:home}}),/Tide changed/)
  ledger(w,seat,{type:'haul',from:estate,to:home,good:'keg',count:2})
  assert.deepEqual(hold(w,seat,estate).items,{keg:1})
  assert.deepEqual(hold(w,seat,home).items,{fish:3,keg:2})
  assert.equal(coin(w,seat),foundingPurse-cartage)
  assert.throws(()=>ledger(w,seat,{type:'shelve',tile:estate}),/cost 1 gold/)
  ledger(w,seat,{type:'sell',tile:home,good:'keg',count:2})
  ledger(w,seat,{type:'sell',tile:home,good:'fish',count:3})
  const earned=foundingPurse-cartage+2*goods.keg.price+3*goods.fish.price
  assert.equal(coin(w,seat),earned)
  assert.deepEqual(denominations(0),{gold:0,silver:0})
  assert.deepEqual(denominations(99),{gold:0,silver:99})
  assert.deepEqual(denominations(100),{gold:1,silver:0})
  assert.deepEqual(denominations(1234),{gold:12,silver:34})
  w.kingdoms[seat].coin=silverPerGold+37
  assert.deepEqual([chart(w,seat).ledger.gold,chart(w,seat).ledger.silver],[1,37],'The purse reads as gold and silver')
  assert.deepEqual(hold(w,seat,home).items,{})
  assert.equal(w.storage[home],undefined,'An emptied, unshelved shed leaves no record')
  ledger(w,seat,{type:'shelve',tile:estate})
  assert.equal(hold(w,seat,estate).room,shedRoom+shelfRoom)
  assert.equal(hold(w,seat,estate).shelfPrice,shelfPrice(1))
  assert.equal(coin(w,seat),37,'One gold of shelves is paid from the same purse')
  assert.throws(()=>ledger(w,seat,{type:'shelve',tile:estate}),/cost 2 gold/)
  assert.throws(()=>ledger(w,seat,{type:'change',gold:1}),/Unknown ledger work/)
  w.kingdoms[seat].coin=50*silverPerGold
  for(let i=1;i<shelfLimit;i++)ledger(w,seat,{type:'shelve',tile:estate})
  assert.throws(()=>ledger(w,seat,{type:'shelve',tile:estate}),/fully shelved/)
  assert.equal(hold(w,seat,estate).shelfPrice,null)
  assert.equal(JSON.stringify([w.kingdoms[seat].order,w.kingdoms[seat].policy]),sealed,'Ledger work leaves the sealed order alone')
  assert.equal(w.kingdoms[seat].stores,chart(w,seat).me.stores)
})

test('Storage is private to its holder, stays with a tile that changes hands, and carters need a supply line', () => {
  const w=createCoast(0),a=found(w,'First'),b=found(w,'Second')
  const mine=chart(w,a).me,theirs=chart(w,b).me
  tick(w);tick(w)
  assert.ok(!chart(w,b).ledger.holds.some(h=>h.tile===mine.estate||h.tile===mine.home))
  assert.throws(()=>ledger(w,b,{type:'haul',from:mine.estate,to:theirs.home,good:'keg',count:1}),/holds no storage/)
  assert.throws(()=>ledger(w,b,{type:'shelve',tile:mine.estate}),/holds no storage/)
  w.owners[mine.estate]=b
  assert.equal(hold(w,a,mine.estate),undefined)
  const prize=hold(w,b,mine.estate)
  assert.deepEqual(prize.items,{keg:2},'The goods left in a taken tile pass to its new holder')
  assert.equal(prize.linked,false)
  assert.throws(()=>ledger(w,b,{type:'haul',from:mine.estate,to:theirs.home,good:'keg',count:1}),/supply line/)
})

test('A merchant keeps a private berth locker at a shared quay', () => {
  const w=createReliefCoast(0),first=found(w,'Packet One',undefined,'merchant'),quay=chart(w,first).me.home
  const second=found(w,'Packet Two',quay,'merchant')
  assert.equal(chart(w,second).me.home,quay)
  tick(w)
  assert.deepEqual(hold(w,first,quay).items,{fish:1})
  ledger(w,first,{type:'sell',tile:quay,good:'fish',count:1})
  assert.equal(coin(w,first),foundingPurse+goods.fish.price)
  assert.deepEqual(hold(w,second,quay).items,{fish:1},'Another company on the same quay keeps its own goods')
  assert.equal(coin(w,second),foundingPurse)
})

test('A market sells any charter\'s goods at its own price, pays the holder a tenth, and leaves purchases to be carted home', () => {
  const w=createCoast(0),host=found(w,'Host'),seller=found(w,'Seller'),buyer=found(w,'Buyer')
  const land=seat=>chart(w,seat).me
  const market=land(host).estate,view=seat=>chart(w,seat).ledger.markets.find(m=>m.tile===market)
  tick(w)
  // Storm tides vary what each estate has gathered, so set the sheds.
  for(const seat of [host,seller,buyer])w.storage[land(seat).estate]={items:{keg:4},shelves:0}
  assert.throws(()=>ledger(w,host,{type:'market',tile:market}),/costs 1 gold 50 silver/)
  assert.throws(()=>ledger(w,seller,{type:'list',market,from:land(seller).estate,good:'keg',count:1,price:30}),/No market/)
  for(const seat of [host,seller,buyer])w.kingdoms[seat].coin=300
  assert.throws(()=>ledger(w,seller,{type:'market',tile:market}),/land your charter holds/)
  assert.equal(hold(w,host,market).canRaiseMarket,true)
  ledger(w,host,{type:'market',tile:market})
  assert.equal(coin(w,host),300-marketPrice)
  assert.equal(hold(w,host,market).canRaiseMarket,false)
  assert.throws(()=>ledger(w,host,{type:'market',tile:market}),/already stands/)
  assert.deepEqual(view(buyer),{tile:market,holder:host,house:false,waterside:true,stalls:[],pile:{},bids:[]},'Every charter can read the market')

  // The holder stocks a stall from the market tile's own shed without a carter.
  ledger(w,host,{type:'list',market,from:market,good:'keg',count:2,price:40})
  assert.equal(coin(w,host),300-marketPrice)
  assert.deepEqual(hold(w,host,market).items,{keg:2})
  // Another charter pays cartage to bring goods in.
  assert.throws(()=>ledger(w,seller,{type:'list',market,from:land(seller).estate,good:'keg',count:9,price:30}),/does not hold/)
  assert.throws(()=>ledger(w,seller,{type:'list',market,from:land(seller).estate,good:'keg',count:3,price:0}),/whole price/)
  assert.throws(()=>ledger(w,seller,{type:'list',market,from:land(host).estate,good:'keg',count:1,price:30}),/holds no storage/)
  ledger(w,seller,{type:'list',market,from:land(seller).estate,good:'keg',count:3,price:30})
  assert.equal(coin(w,seller),300-cartage)
  assert.deepEqual(view(buyer).stalls,[{id:1,seat:host,good:'keg',count:2,price:40},{id:2,seat:seller,good:'keg',count:3,price:30}])

  assert.throws(()=>ledger(w,seller,{type:'buy',market,stall:2,count:1}),/your own stall/)
  assert.throws(()=>ledger(w,buyer,{type:'buy',market,stall:2,count:4}),/does not hold that many/)
  assert.throws(()=>ledger(w,buyer,{type:'buy',market,stall:9,count:1}),/sold out/)
  ledger(w,buyer,{type:'buy',market,stall:2,count:2})
  assert.equal(taxOn(60),6)
  assert.equal(coin(w,buyer),300-60)
  assert.equal(coin(w,seller),300-cartage+54,'The seller keeps nine tenths')
  assert.equal(coin(w,host),300-marketPrice+6,'The holder takes a tenth of another charter\'s sale')
  ledger(w,buyer,{type:'buy',market,stall:1,count:2})
  assert.equal(coin(w,host),300-marketPrice+6+80,'The holder pays no tax to itself')
  assert.deepEqual(view(buyer).stalls,[{id:2,seat:seller,good:'keg',count:1,price:30}],'A sold-out stall closes')

  // Purchases wait at the market, private to the buyer, until carted to the buyer's own land.
  assert.deepEqual(view(buyer).pile,{keg:4})
  assert.deepEqual(view(seller).pile,{})
  assert.deepEqual(hold(w,buyer,land(buyer).home).items.keg,undefined)
  assert.throws(()=>ledger(w,buyer,{type:'collect',market,to:market,good:'keg',count:1}),/holds no storage/)
  assert.throws(()=>ledger(w,buyer,{type:'collect',market,to:land(buyer).home,good:'keg',count:5}),/pile at this market/)
  ledger(w,buyer,{type:'collect',market,to:land(buyer).home,good:'keg',count:3})
  assert.equal(coin(w,buyer),300-60-80-cartage)
  assert.equal(hold(w,buyer,land(buyer).home).items.keg,3)
  assert.deepEqual(view(buyer).pile,{keg:1})

  // Clearing a stall returns the goods to the seller's pile; the holder collects into the market tile free.
  assert.throws(()=>ledger(w,buyer,{type:'unlist',market,stall:2}),/not yours/)
  ledger(w,seller,{type:'unlist',market,stall:2})
  assert.deepEqual(view(seller).pile,{keg:1})
  assert.deepEqual(view(seller).stalls,[])
  ledger(w,host,{type:'list',market,from:market,good:'keg',count:1,price:25})
  ledger(w,host,{type:'unlist',market,stall:3})
  const before=coin(w,host)
  ledger(w,host,{type:'collect',market,to:market,good:'keg',count:1})
  assert.equal(coin(w,host),before)

  // The market stays with its tile: a new holder takes the tax from then on.
  ledger(w,seller,{type:'collect',market,to:land(seller).estate,good:'keg',count:1})
  ledger(w,seller,{type:'list',market,from:land(seller).estate,good:'keg',count:1,price:50})
  w.owners[market]=buyer
  assert.equal(view(host).holder,buyer)
  const purse=coin(w,buyer)
  ledger(w,host,{type:'buy',market,stall:4,count:1})
  assert.equal(coin(w,buyer),purse+5)
})

test('Computer-run charters open house markets at random that sell their goods and buy at a posted bid', () => {
  const w=createCoast(0),seat=found(w,'Trader'),me=()=>chart(w,seat).me
  const house=()=>chart(w,seat).ledger.markets.filter(m=>m.house)
  for(let i=0;i<24&&!house().some(m=>m.stalls.length);i++)tick(w)
  const again=createCoast(0);found(again,'Trader')
  while(again.tide<w.tide)tick(again)
  assert.deepEqual(again.markets,w.markets,'The same world rolls the same markets')
  const market=house().find(m=>m.stalls.length)
  assert.ok(market,'A house market opened and stocked a stall')
  assert.ok(w.kingdoms[market.holder].npc)
  for(const stall of market.stalls){
    const bid=market.bids.find(b=>b.good===stall.good)
    assert.ok(stall.seat===market.holder&&stall.price>bid.price,'A house asks more than it bids')
  }
  assert.deepEqual(market.bids.map(b=>b.wants),market.bids.map(()=>houseDemand))
  // Buying from the house leaves the goods in a pile to cart home.
  w.kingdoms[seat].coin=5000
  const stall=market.stalls[0]
  ledger(w,seat,{type:'buy',market:market.tile,stall:stall.id,count:1})
  assert.equal(coin(w,seat),5000-stall.price)
  assert.deepEqual(house().find(m=>m.tile===market.tile).pile,{[stall.good]:1})
  // Selling to the house pays its bid, costs cartage and uses up the day's demand.
  w.storage[me().estate]={items:{keg:houseDemand+2},shelves:1}
  const bid=market.bids.find(b=>b.good==='keg'),before=coin(w,seat)
  assert.throws(()=>ledger(w,seat,{type:'supply',market:market.tile,from:me().estate,good:'keg',count:houseDemand+1}),/wants no more/)
  ledger(w,seat,{type:'supply',market:market.tile,from:me().estate,good:'keg',count:houseDemand})
  assert.equal(coin(w,seat),before-cartage+bid.price*houseDemand)
  assert.equal(house().find(m=>m.tile===market.tile).bids.find(b=>b.good==='keg').wants,0)
  assert.throws(()=>ledger(w,seat,{type:'supply',market:market.tile,from:me().estate,good:'keg',count:1}),/wants no more/)
  for(let i=0;i<tradingDay;i++)tick(w)
  assert.equal(house().find(m=>m.tile===market.tile).bids.find(b=>b.good==='keg').wants,houseDemand,'Demand returns with the next trading day')
})

test('A waterside market also takes and sends goods by boat, without a supply line', () => {
  const w=createCoast(0),host=found(w,'Tern'),trader=found(w,'Gull')
  const land=seat=>chart(w,seat).me,market=land(host).estate
  for(const seat of [host,trader])w.kingdoms[seat].coin=300
  ledger(w,host,{type:'market',tile:market})
  assert.equal(waterside(market),true,'An estate stands on the water')
  assert.equal(chart(w,trader).ledger.boatage,boatage)
  // A far waterside holding that no supply line reaches, and an inland one.
  const free=tile=>w.owners[tile]===null&&sites[tile].port<0
  const cove=w.owners.findLastIndex((_,tile)=>free(tile)&&waterside(tile)),inland=w.owners.findIndex((_,tile)=>free(tile)&&!waterside(tile))
  w.owners[cove]=trader;w.owners[inland]=trader
  w.storage??={};w.storage[cove]={items:{fish:4},shelves:0};w.storage[inland]={items:{timber:4},shelves:0}
  const at=tile=>chart(w,trader).ledger.holds.find(h=>h.tile===tile)
  assert.deepEqual([at(cove).waterside,at(cove).linked,at(inland).waterside,at(inland).linked],[true,false,false,false])
  assert.throws(()=>ledger(w,trader,{type:'list',market,from:cove,good:'fish',count:2,price:9}),/A boat can make this run/)
  assert.throws(()=>ledger(w,trader,{type:'list',market,from:cove,good:'fish',count:2,price:9,by:'raft'}),/by cart or by boat/)
  assert.throws(()=>ledger(w,trader,{type:'list',market,from:inland,good:'timber',count:1,price:9,by:'boat'}),/no landing/)
  ledger(w,trader,{type:'list',market,from:cove,good:'fish',count:2,price:9,by:'boat'})
  assert.equal(coin(w,trader),300-boatage,'Boat freight is cheaper than a carter')
  // Goods come back out by boat too.
  ledger(w,trader,{type:'unlist',market,stall:1})
  assert.throws(()=>ledger(w,trader,{type:'unlist',market,stall:1,by:'boat'}),/by cart or by boat|not yours/)
  ledger(w,trader,{type:'collect',market,to:cove,good:'fish',count:2,by:'boat'})
  assert.equal(coin(w,trader),300-2*boatage)
  assert.equal(at(cove).items.fish,4)
  // An inland market has no landing.
  w.owners[inland]=host;w.markets[inland]={next:1,stalls:[],piles:{}}
  assert.equal(chart(w,trader).ledger.markets.find(m=>m.tile===inland).waterside,false)
  assert.throws(()=>ledger(w,trader,{type:'list',market:inland,from:cove,good:'fish',count:1,price:9,by:'boat'}),/No boat can land/)
})

test('One charter cannot crowd a market: the same good at the same price shares a stall, and stalls are capped', () => {
  const w=createCoast(0),host=found(w,'Tern'),market=chart(w,host).me.estate
  w.kingdoms[host].coin=300
  ledger(w,host,{type:'market',tile:market})
  w.storage[market]={items:{keg:40},shelves:0}
  const stalls=()=>chart(w,host).ledger.markets.find(m=>m.tile===market).stalls
  ledger(w,host,{type:'list',market,from:market,good:'keg',count:2,price:30})
  ledger(w,host,{type:'list',market,from:market,good:'keg',count:3,price:30})
  assert.deepEqual(stalls(),[{id:1,seat:host,good:'keg',count:5,price:30}])
  for(let i=1;i<stallsEach;i++)ledger(w,host,{type:'list',market,from:market,good:'keg',count:1,price:30+i})
  assert.equal(stalls().length,stallsEach)
  assert.throws(()=>ledger(w,host,{type:'list',market,from:market,good:'keg',count:1,price:99}),/already keeps 6 stalls/)
  ledger(w,host,{type:'list',market,from:market,good:'keg',count:1,price:31})
  assert.equal(stalls().find(s=>s.price===31).count,2,'A full row still takes more of a good already on a stall')
  assert.equal(chart(w,host).ledger.stallsEach,stallsEach)
})

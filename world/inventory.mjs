// Tile storage and the charter purse.
//
// Goods are never held in a global pool. Every unit sits in the storage of one
// tile: world.storage[key] = {items:{[good]:count}, shelves:n}. The key is the
// tile id for land a charter holds. A merchant berthed at a quay it does not
// own keeps a private locker at that berth under "berth/seat", so a shared quay
// never mixes two companies' goods and the locker follows the company when it
// shifts its mooring. Storage on held land belongs to the tile: whoever holds
// the tile next holds what was left in it.
//
// Coin is the one global balance, world.kingdoms[seat].coin, counted in
// silver. One hundred silver make one gold, so the purse is shown as gold and
// silver and every price is simply an amount of silver.
//
// A market is a structure on one held tile, world.markets[tile]. Any charter
// may set goods on a stall there at its own price and any charter may buy.
// The tile's holder takes a tenth of every sale another charter makes there.
// Bought goods wait in the buyer's pile at the market until a carter takes
// them to the buyer's own land. Like storage, a market stays with its tile.
//
// Computer-run charters raise markets of their own at random. Such a house
// market stocks stalls from the charter's sheds and also buys: it posts a bid
// for each good and takes a limited number each trading day. Its prices drift
// from market to market and day to day, so carrying goods between them pays.
//
// All of it is additive to world version 1 and reads never write. A missing
// storage entry is an empty shed and a missing purse is the founding grant.
import {greatSites as tiles} from '../public/merehaven-chart.js'

export const silverPerGold=100
// Prices are in silver.
export const goods={
  fish:{name:'Fish catch',mark:'fish',price:5},
  net:{name:'Fishing net',mark:'net',price:10},
  bast:{name:'Bast fibre',mark:'bast',price:5},
  timber:{name:'Timber',mark:'timber',price:10},
  keg:{name:'Estate keg',mark:'keg',price:25}
}
// One unit a tide from each supplied tile, by terrain kind:
// Reach, Fell, Watch, Roads, Downs, Weald, Terraces. Bare fells yield nothing.
export const yields=['fish',null,'net','fish','bast','timber','keg']
export const shedRoom=6,harbourRoom=12,shelfRoom=6,shelfLimit=3
export const foundingPurse=20,purseLimit=999*silverPerGold+99,cartage=5
// A market on the water also takes goods by boat. A boat runs between any two
// waterside tiles, needs no supply line, and asks less than a carter.
export const boatage=3
export const waterside=tile=>tiles[tile].port>=0||[3,6].includes(tiles[tile].kind)
// Shelves cost one gold, then two, then three.
export const shelfPrice=shelves=>silverPerGold*(shelves+1)
// Raising a market costs one gold fifty. Its holder keeps marketTax percent of other charters' sales.
export const marketPrice=150,marketTax=10,priceLimit=9999,stallLimit=24
// One charter keeps at most stallsEach stalls in a market, so nobody can crowd the others out.
export const stallsEach=6
export const taxOn=total=>Math.round(total*marketTax/100)
// House markets reprice every tradingDay tides and want houseDemand of each good a day.
export const tradingDay=4,houseDemand=6,houseStock=12
// A small deterministic mixer: the same world always rolls the same markets and prices.
function roll(...parts){
  let h=2166136261
  for(const part of parts){h^=part+0x9e3779b9+(h<<6)+(h>>>2);h=Math.imul(h,16777619)}
  h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13
  return (h>>>0)/4294967296
}
const goodIds=Object.keys(goods)
// Demand runs from six tenths to sixteen tenths of the factor's price. The house
// always asks more than it bids, so nothing can be bought and sold back at a gain.
function housePrices(tile,tide){
  const day=Math.floor(tide/tradingDay)
  return Object.fromEntries(goodIds.map((id,i)=>{
    const want=goods[id].price*(.6+roll(tile,day,i)),bid=Math.max(1,Math.floor(want*.9))
    return [id,{bid,ask:Math.max(bid+1,Math.ceil(want*1.15))}]
  }))
}
const isHouse=(world,tile)=>Boolean(world.kingdoms[world.owners[tile]]?.npc)
const houseWants=(market,good,tide)=>houseDemand-(market.day===Math.floor(tide/tradingDay)?market.taken?.[good]??0:0)

// Called once a tide. Each computer-run charter may raise one market on its
// supplied land, then sets out what its sheds have gathered at the day's price.
export function houseMarkets(world,tide,houses){
  for(const {seat,capital,link} of houses){
    const held=Object.keys(world.markets??{}).map(Number).filter(tile=>world.owners[tile]===seat)
    let at=held[0]
    if(at==null){
      const sites=link.filter(tile=>world.owners[tile]===seat&&yields[tiles[tile].kind])
      if(!sites.length||roll(seat,tide,7)>.34)continue
      at=sites[Math.floor(roll(seat,tide,11)*sites.length)]
      world.markets??={}
      world.markets[at]={next:1,stalls:[],piles:{}}
    }
    const market=world.markets[at],prices=housePrices(at,tide)
    for(const stall of market.stalls)if(stall.seat===seat)stall.price=prices[stall.good].ask
    for(const tile of link){
      if(!mayUse(world,seat,tile,capital))continue
      const shed=site(world,seat,tile,{capital,link:new Set()})
      for(const [good,count] of Object.entries(shed.items)){
        let stall=market.stalls.find(s=>s.seat===seat&&s.good===good)
        const load=Math.min(count,houseStock-(stall?.count??0))
        if(load<1||!stall&&market.stalls.length>=stallLimit)continue
        if(!stall)market.stalls.push(stall={id:market.next++,seat,good,count:0,price:prices[good].ask})
        stall.count+=load
        take(world,shed.key,good,load)
      }
    }
  }
}
// Split an amount of silver into the two denominations for display.
export const denominations=coin=>({gold:Math.floor(coin/silverPerGold),silver:coin%silverPerGold})
const wording=coin=>{
  const {gold,silver}=denominations(coin)
  return [gold&&gold+' gold',(silver||!gold)&&silver+' silver'].filter(Boolean).join(' ')
}

export const purse=k=>k?.coin??foundingPurse
const tally=items=>Object.values(items).reduce((sum,n)=>sum+n,0)
const keyFor=(world,seat,tile)=>world.owners[tile]===seat?String(tile):'berth/'+seat
// A charter may use the storage of land it holds and of its own capital berth.
const mayUse=(world,seat,tile,home)=>Number.isInteger(tile)&&tile>=0&&tile<tiles.length&&(world.owners[tile]===seat||tile===home)

function site(world,seat,tile,{capital,link}){
  const key=keyFor(world,seat,tile),entry=world.storage?.[key],shelves=entry?.shelves??0
  return {key,tile,items:entry?.items??{},shelves,harbour:tile===capital,linked:link.has(tile),
    room:(tile===capital?harbourRoom:shedRoom)+shelfRoom*shelves}
}
function open(world,key){
  world.storage??={}
  return world.storage[key]??={items:{},shelves:0}
}
function put(world,key,good,count){
  const entry=open(world,key)
  entry.items[good]=(entry.items[good]??0)+count
}
function take(world,key,good,count){
  const entry=world.storage[key]
  if(entry.items[good]===count)delete entry.items[good]
  else entry.items[good]-=count
  if(!entry.shelves&&!tally(entry.items))delete world.storage[key]
}
const whole=(n,most)=>Number.isInteger(n)&&n>=1&&n<=most
function exact(work,keys){
  if(Object.keys(work).length!==keys.length||keys.some(key=>!Object.hasOwn(work,key)))throw Error('That ledger entry is not in a form the harbour accepts.')
}

// Called once a tide for each charter with the tiles that worked through it.
export function gather(world,seat,worked,capital){
  for(const tile of worked){
    const good=yields[tiles[tile]?.kind]
    if(!good||!mayUse(world,seat,tile,capital))continue
    const here=site(world,seat,tile,{capital,link:new Set()})
    if(tally(here.items)<here.room)put(world,here.key,good,1)
  }
}

// Ledger work settles at once, apart from the sealed order for the tide.
export function ledgerWork(world,seat,work,context){
  const k=world.kingdoms[seat]
  if(!k||!work||typeof work!=='object'||Array.isArray(work))throw Error('Choose ledger work.')
  const use=tile=>{
    if(!mayUse(world,seat,tile,context.capital))throw Error('Your charter holds no storage on that tile.')
    return site(world,seat,tile,context)
  }
  const coins=purse(k)
  if(work.type==='haul'){
    exact(work,['type','from','to','good','count'])
    const from=use(work.from),to=use(work.to)
    if(from.tile===to.tile)throw Error('Choose two different sheds.')
    if(!from.linked||!to.linked)throw Error('Carters only run between tiles on your supply line.')
    if(!Object.hasOwn(goods,work.good)||!whole(work.count,from.items[work.good]??0))throw Error('That shed does not hold those goods.')
    if(tally(to.items)+work.count>to.room)throw Error('The receiving shed has no room for that load.')
    if(coins<cartage)throw Error('Cartage costs '+wording(cartage)+'.')
    take(world,from.key,work.good,work.count)
    put(world,to.key,work.good,work.count)
    k.coin=coins-cartage
    return
  }
  if(work.type==='sell'){
    exact(work,['type','tile','good','count'])
    const stall=use(work.tile)
    if(!stall.harbour)throw Error('The harbour factor buys at your home harbour. Haul goods there, or set them on a market stall.')
    if(!Object.hasOwn(goods,work.good)||!whole(work.count,stall.items[work.good]??0))throw Error('The harbour shed does not hold those goods.')
    take(world,stall.key,work.good,work.count)
    k.coin=Math.min(purseLimit,coins+goods[work.good].price*work.count)
    return
  }
  if(work.type==='shelve'){
    exact(work,['type','tile'])
    const shed=use(work.tile)
    if(!shed.linked)throw Error('Joiners only reach tiles on your supply line.')
    if(shed.shelves>=shelfLimit)throw Error('That shed is already fully shelved.')
    const price=shelfPrice(shed.shelves)
    if(coins<price)throw Error('New shelves cost '+wording(price)+'.')
    open(world,shed.key).shelves=shed.shelves+1
    k.coin=coins-price
    return
  }
  if(work.type==='market'){
    exact(work,['type','tile'])
    if(!Number.isInteger(work.tile)||world.owners[work.tile]!==seat)throw Error('Raise a market on land your charter holds.')
    if(!use(work.tile).linked)throw Error('Builders only reach tiles on your supply line.')
    if(world.markets?.[work.tile])throw Error('A market already stands there.')
    if(coins<marketPrice)throw Error('A market costs '+wording(marketPrice)+'.')
    world.markets??={}
    world.markets[work.tile]={next:1,stalls:[],piles:{}}
    k.coin=coins-marketPrice
    return
  }
  if(['list','unlist','buy','collect','supply'].includes(work.type)){
    const at=work.market,market=Number.isInteger(at)?world.markets?.[at]:null
    if(!market)throw Error('No market stands on that tile.')
    // "by" names the carrier for work that moves goods: a carter (the default) or a boat.
    const {by,...job}=work
    if(by!==undefined&&(!['cart','boat'].includes(by)||!['list','supply','collect'].includes(work.type)))throw Error('Send goods by cart or by boat.')
    work=job
    // Goods move free between a market and its own tile's shed for the holder. Any other shed is a carter's job.
    const carry=tile=>{
      const shed=use(tile)
      if(tile===at&&world.owners[at]===seat)return {shed,fare:0}
      if(by==='boat'){
        if(!waterside(at))throw Error('No boat can land at this market. Send a carter.')
        if(!waterside(tile))throw Error('That shed has no landing for a boat. Send a carter.')
        return {shed,fare:boatage}
      }
      if(!shed.linked)throw Error(waterside(at)&&waterside(tile)?'Carters only reach tiles on your supply line. A boat can make this run.':'Carters only reach tiles on your supply line.')
      return {shed,fare:cartage}
    }
    const short=fare=>Error((by==='boat'?'Boat freight costs ':'Cartage costs ')+wording(fare)+'.')
    const pile=market.piles[seat]??{}
    const toPile=(good,count)=>{market.piles[seat]={...pile,[good]:(pile[good]??0)+count}}
    if(work.type==='list'){
      exact(work,['type','market','from','good','count','price'])
      const {shed,fare}=carry(work.from)
      if(!Object.hasOwn(goods,work.good)||!whole(work.count,shed.items[work.good]??0))throw Error('That shed does not hold those goods.')
      if(!whole(work.price,priceLimit))throw Error('Ask a whole price from 1 silver to '+wording(priceLimit)+' each.')
      // More of the same good at the same price joins the stall already standing.
      const same=market.stalls.find(s=>s.seat===seat&&s.good===work.good&&s.price===work.price)
      if(!same&&market.stalls.filter(s=>s.seat===seat).length>=stallsEach)throw Error('Your charter already keeps '+stallsEach+' stalls here. Clear one first.')
      if(!same&&market.stalls.length>=stallLimit)throw Error('Every stall in this market is taken.')
      if(coins<fare)throw short(fare)
      take(world,shed.key,work.good,work.count)
      if(same)same.count+=work.count
      else market.stalls.push({id:market.next++,seat,good:work.good,count:work.count,price:work.price})
      k.coin=coins-fare
      return
    }
    if(work.type==='supply'){
      // Sell straight to a house market at its posted bid, up to what it still wants today.
      exact(work,['type','market','from','good','count'])
      if(!isHouse(world,at))throw Error('Only a house market buys at a posted price. Set these goods on a stall instead.')
      const {shed,fare}=carry(work.from)
      if(!Object.hasOwn(goods,work.good)||!whole(work.count,shed.items[work.good]??0))throw Error('That shed does not hold those goods.')
      if(work.count>houseWants(market,work.good,world.tide))throw Error('The market wants no more of that today.')
      if(coins<fare)throw short(fare)
      const day=Math.floor(world.tide/tradingDay)
      if(market.day!==day){market.day=day;market.taken={}}
      market.taken[work.good]=(market.taken[work.good]??0)+work.count
      take(world,shed.key,work.good,work.count)
      k.coin=Math.min(purseLimit,coins-fare+housePrices(at,world.tide)[work.good].bid*work.count)
      return
    }
    const stall=market.stalls.find(s=>s.id===work.stall)
    if(work.type==='unlist'){
      exact(work,['type','market','stall'])
      if(!stall||stall.seat!==seat)throw Error('That stall is not yours to clear.')
      toPile(stall.good,stall.count)
      market.stalls=market.stalls.filter(s=>s!==stall)
      return
    }
    if(work.type==='buy'){
      exact(work,['type','market','stall','count'])
      if(!stall)throw Error('That stall has sold out. Read the market again.')
      if(stall.seat===seat)throw Error('That is your own stall. Clear it to take the goods back.')
      if(!whole(work.count,stall.count))throw Error('The stall does not hold that many.')
      const total=stall.price*work.count,holder=world.owners[at]
      if(coins<total)throw Error('That purchase costs '+wording(total)+'.')
      const tax=holder!=null&&holder!==stall.seat?taxOn(total):0
      const credit=(to,amount)=>{const other=world.kingdoms[to];if(other&&amount)other.coin=Math.min(purseLimit,purse(other)+amount)}
      k.coin=coins-total
      credit(stall.seat,total-tax)
      credit(holder,tax)
      toPile(stall.good,work.count)
      stall.count-=work.count
      if(!stall.count)market.stalls=market.stalls.filter(s=>s!==stall)
      return
    }
    exact(work,['type','market','to','good','count'])
    if(!Object.hasOwn(goods,work.good)||!whole(work.count,pile[work.good]??0))throw Error('Your pile at this market does not hold those goods.')
    const {shed,fare}=carry(work.to)
    if(tally(shed.items)+work.count>shed.room)throw Error('The receiving shed has no room for that load.')
    if(coins<fare)throw short(fare)
    const left={...pile,[work.good]:pile[work.good]-work.count}
    if(!left[work.good])delete left[work.good]
    if(tally(left))market.piles[seat]=left
    else delete market.piles[seat]
    put(world,shed.key,work.good,work.count)
    k.coin=coins-fare
    return
  }
  throw Error('Unknown ledger work.')
}

// A captain sees the purse, the storage of tiles the charter may use, and
// every market's public stalls. Sheds and market piles stay private.
export function ledgerView(world,seat,context){
  const k=world.kingdoms[seat]
  if(!k)return null
  const held=world.owners.flatMap((owner,tile)=>owner===seat&&tile!==context.capital?[tile]:[])
  return {coin:purse(k),...denominations(purse(k)),silverPerGold,cartage,boatage,marketPrice,marketTax,priceLimit,stallLimit,stallsEach,
    goods:Object.entries(goods).map(([id,good])=>({id,...good})),
    holds:[context.capital,...held].map(tile=>{
      const s=site(world,seat,tile,context)
      return {tile,items:{...s.items},room:s.room,shelves:s.shelves,linked:s.linked,harbour:s.harbour,waterside:waterside(tile),
        yield:yields[tiles[tile].kind]??null,shelfPrice:s.shelves<shelfLimit?shelfPrice(s.shelves):null,
        canRaiseMarket:world.owners[tile]===seat&&s.linked&&!world.markets?.[tile]}
    }),
    markets:Object.entries(world.markets??{}).map(([at,market])=>{
      const tile=Number(at),house=isHouse(world,tile),prices=house&&housePrices(tile,world.tide)
      return {tile,holder:world.owners[at]??null,house,waterside:waterside(tile),stalls:market.stalls.map(stall=>({...stall})),pile:{...market.piles[seat]},
        bids:house?goodIds.map(good=>({good,price:prices[good].bid,wants:houseWants(market,good,world.tide)})):[]}
    })}
}

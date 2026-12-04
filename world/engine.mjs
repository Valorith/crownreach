import { greatSites as originalTiles, greatGraph as graph, portTiles, regions } from '../public/great-chart.js'

import {greatSites as tiles,greatGraph as riverGraph,chartId,isFrontier,merehaven,rillwaterMill,millpoolBanks} from '../public/merehaven-chart.js'
import {ferryClosed,freshetView,ferryOpening,worksOrder,settleFerry} from './freshet.mjs'
import {campFor,occupied} from './camps.mjs'
import {warrant,articlesOrder,ratify,roadsteadView} from './roadsteads.mjs'
import {forecast} from './weather.mjs'
import {buildingOrder,build,closeLost,distribute,restock,houseView,siteQuote,visibleHouseEvent} from './storehouses.mjs'
import {depots,depotCapacity,loadingTide,emptyRelief, validatePacket, validatePilot, rivalPacket, movePackets, provision, reliefView, liquidLimit} from './relief.mjs'

import {berthOrder,hasLoft,loftTile,fisheryBook,settleBerth} from './fishery.mjs'
import {jungleOrder} from './jungle-economy.mjs'
import {winterOrder} from './winter-economy.mjs'
import {raiseTowSignal,regionalOrder,regionalView,moveRegionalCargo} from './regional-trade.mjs'
import {gather,ledgerWork,ledgerView,houseMarkets} from './inventory.mjs'
export {forecast}
export const PERIOD = 6 * 60 * 60 * 1000
export const policies = ['watch', 'harvest', 'shelter']
export const homes = portTiles.slice(0, 6)
const estates = homes.map((home, seat) => graph[home].find(i => tiles[i].estate && tiles[i].isle === seat)
  ?? graph[home].find(i => tiles[i].isle === seat && !homes.includes(i)))
const frontier = homes.map((home,seat) => graph[home].find(id => tiles[id].isle === seat && !homes.includes(id) && !estates.includes(id)))
const npcNames = ['Copper Pilots', 'Wardens of the Reed', 'Amber Exchange']

// The Narrows relocates one charter onto the Pearl coast; ordinary worlds retain their map.
export const capital = (world, seat) => world.kingdoms[seat]?.mooring ?? (world.coast && seat === 3 ? 60 : homes[seat])
const estate = (world, seat) => world.coast && seat === 3 ? 65 : estates[seat]
const capitals = world => homes.map((_, i) => capital(world,i))
const narrows = world => world.coast?.revision >= 2
const ferry = [35,58]
const poolCost=3
const alderDowns=24
const pearlCompany=3,pearlLight=65,ochreWeald=59
const pilotPrice=4
const hasPilotage=w=>w.coast?.pearlPilotage===1&&Boolean(w.interregions?.fishery)
// One funded purchase per charter. An unanswered tender returns the four stores.
function canSellLight(w,k){
  const offer=w.coast?.pilotOffer
  if(!offer||!k||k.seat!==offer.seller||capital(w,k.seat)===pearlLight)return false
  const lastTitle=k.mooring!=null&&!k.reliefStanding&&!w.owners.some((seat,tile)=>seat===k.seat&&tile!==pearlLight)
  const capacity=lastTitle?6:liquidLimit(w,k.seat)
  return offer.due===w.tide+1&&w.owners[pearlLight]===k.seat&&
    linked(w,k.seat).has(pearlLight)&&!k.cargo&&!w.interregions?.traders[k.seat]?.cargo&&
    k.stores+pilotPrice<=capacity
}
function pilotDeed(w,k,order){
  if(Object.keys(order).length!==2||order.due!==w.coast?.pilotOffer?.due||!canSellLight(w,k))
    throw Error('This deed needs the current tender, a supplied title, a free crew and room for four stores.')
  return {type:'pilot-deed',due:order.due}
}
function offerPilotage(w,tide,events){
  const c=w.coast,company=w.kingdoms[pearlCompany]
  if(!hasPilotage(w)||c.pilotTreaty!==1||c.pilotSale||!company?.npc||company.cargo||w.interregions?.traders[pearlCompany]?.cargo||company.stores<pilotPrice||
    w.owners[ochreWeald]!==pearlCompany||linked(w,pearlCompany).has(ochreWeald))return
  const holder=w.kingdoms[w.owners[pearlLight]]
  if(!holder||holder.npc||!events.some(e=>e.kind==='claim'&&e.tile===pearlLight&&e.seat===holder.seat)||
    !events.some(e=>e.kind==='raid'&&e.tile===pearlLight&&e.defender===pearlCompany))return
  company.stores-=pilotPrice
  c.pilotOffer={seller:holder.seat,due:tide+1,stores:pilotPrice}
}
function settlePilotage(w,tide,orders,events){
  const c=w.coast,offer=c?.pilotOffer
  if(!offer)return
  const seller=w.kingdoms[offer.seller],company=w.kingdoms[pearlCompany]
  if(orders.some(({k,cmd})=>k===seller&&cmd.type==='pilot-deed'&&cmd.due===tide)&&canSellLight(w,seller)&&
    w.owners[ochreWeald]===pearlCompany&&!linked(w,pearlCompany).has(ochreWeald)){
    seller.stores+=offer.stores
    w.owners[pearlLight]=pearlCompany
    w.respite[pearlLight]=tide+2
    c.lightSignal={tide,holder:pearlCompany}
    c.pilotSale={tide,seller:seller.seat}
    events.push({kind:'pilot-sale',tile:pearlLight,seat:seller.seat,stores:offer.stores})
  }else company.stores+=offer.stores
  delete c.pilotOffer
}
function downsTerms(w,k){
  if(w.coast?.downsCharter!==1)return null
  const owner=w.owners[alderDowns]
  const terms={tile:alderDowns,owner}
  if(owner==null&&w.respite[alderDowns]>w.tide)terms.fileFrom=w.respite[alderDowns]
  if(!k||owner!==k.seat||capital(w,k.seat)===alderDowns||estate(w,k.seat)===alderDowns)return terms
  const kept=linked(w,k.seat,alderDowns)
  terms.release={upkeep:Number(burden(w,k.seat)>0),
    cut:[...linked(w,k.seat)].filter(id=>id!==alderDowns&&!kept.has(id))}
  const house=w.storehouses?.[alderDowns]
  if(house?.keeper===k.seat)terms.release.grain=house.stock
  return terms
}
function commonOrder(w,k,cmd){
  if(cmd.tile!==alderDowns||Object.keys(cmd).length!==2||!downsTerms(w,k)?.release)throw Error('Only the Alder Downs holder can return this landing to common use.')
  return {type:'open-common',tile:alderDowns}
}
function poolOpen(world,tide){
  return isFrontier(world)&&world.coast.poolCharter===1&&Number.isInteger(world.coast.poolBuilt)&&
    tide>world.coast.poolBuilt&&forecast(tide).region!==tiles[millpoolBanks[0]].isle
}
function neighbors(world, id) {
  const links=isFrontier(world)?riverGraph[id]:graph[id]
  if(millpoolBanks.includes(id)&&poolOpen(world,world.tide+1))return [...links,millpoolBanks.find(bank=>bank!==id)]
  if (!narrows(world) || !ferry.includes(id) || ferryClosed(world,world.tide+1)) return links
  return [...links, (id === ferry[0] ? ferry[1] : ferry[0])]
}
function watchPost(world, seat) {
  const post = world.kingdoms[seat].watchAt
  return narrows(world) && post != null && world.owners[post] === seat ? post : estate(world,seat)
}
function crown(seat, name, npc, tide) {
  return { seat, name, npc, founded: tide, stores: 6, seals: 0, policy: 'watch', order: null, arrears: null }
}
function settle(world, seat, name, npc) {
  const k = crown(seat, name, npc, world.tide)
  world.kingdoms[seat] = k
  for (const id of [capital(world, seat), estate(world, seat)]) world.owners[id] = seat
  return k
}
export function createWorld(now) {
  const world = { version: 1, tide: 0, due: (Math.floor(now / PERIOD) + 1) * PERIOD,
    owners: originalTiles.map(() => null), respite: originalTiles.map(() => 0), kingdoms: Array(6).fill(null), journal: [] }
  for (const [n, seat] of [1,3,5].entries()) settle(world, seat, npcNames[n], true)
  return world
}
export function openMoorings(world,early=false) {
  if (world.kingdoms.includes(null) && !(early && world.relief)) return []
  const available=homes.filter((_,i)=>!world.kingdoms[i]?.npc)
  if(isFrontier(world))available.push(merehaven)
  return available.map(home=>{
    const coast = neighbors(world,home).filter(id => !capitals(world).includes(id))
    const open = coast.filter(id=>world.owners[id] === null && world.respite[id]<=world.tide && !reserved(world,id))
    const waiting = world.kingdoms.filter(k=>k?.mooring===home && k.ticket!=null && k.order).length
    return {home,open:open.length,producers:open.filter(id=>tiles[id].estate || tiles[id].kind===5).length,waiting}
  }).sort((a,b)=>Number(b.open>0)-Number(a.open>0) || a.waiting-b.waiting || Number(b.home===merehaven)-Number(a.home===merehaven) || b.producers-a.producers || b.open-a.open || a.home-b.home)
}
export function found(world, name, mooring, path) {
  const seat = world.kingdoms.indexOf(null)
  const title = String(name ?? '').trim()
  if (!title || title.length > 32) throw Error('Choose a kingdom name of 1–32 characters.')
  if(path!==undefined && (!world.relief || !['crown','merchant'].includes(path)))throw Error('Choose an available charter.')
  if(path==='crown' && seat<0)throw Error('Another founder took the last capital. Choose a free merchant charter.')
  if (seat >= 0 && path!=='merchant') return settle(world, seat, title, false).seat
  const ports = openMoorings(world,path==='merchant')
  const home = mooring ?? ports[0].home
  if (!ports.some(p=>p.home===home)) throw Error('Choose a listed free port.')
  const k = crown(world.kingdoms.length,title,false,world.tide)
  Object.assign(k,{mooring:home,stores:4,policy:'harvest'})
  world.kingdoms.push(k)
  return k.seat
}
export function shiftMooring(world,seat,home,tide) {
  const k=world.kingdoms[seat]
  if (!k || k.mooring==null || world.owners.includes(seat) || tide!==world.tide ||
      k.shifted===world.tide || k.stores<1 || home===k.mooring || !openMoorings(world,true).some(p=>p.home===home))
    throw Error('A landless charter can move once per tide to another listed port for one store.')
  k.stores--
  k.mooring=home
  k.shifted=world.tide
  k.order=null
  delete k.ticket
  delete k.expectedOwner
  delete k.portNotice
}
function linked(world, seat, cut = null) {
  const group = new Set([capital(world,seat)])
  if(hasLoft(world,world.kingdoms[seat])&&cut!==loftTile&&world.owners[loftTile]===seat)group.add(loftTile)
  const berth=warrant(world,world.kingdoms[seat])
  if(berth?.open && berth.tile!==cut && berth.port!==cut && world.owners[berth.tile]===seat)group.add(berth.tile)
  for (const tile of group) {
    for (const next of neighbors(world,tile)) if (next !== cut && world.owners[next] === seat) group.add(next)
  }
  return group
}
function outermost(world, seat) {
  const distance = new Map([[capital(world,seat), 0]])
  for (const [at,d] of distance) for (const next of neighbors(world,at))
    if (world.owners[next] === seat && !distance.has(next)) distance.set(next,d+1)
  const outer = tiles.filter(t => world.owners[t.id] === seat && t.id !== capital(world,seat) && t.id !== estate(world,seat))
  return outer.sort((a,b) => (distance.get(b.id) ?? 999) - (distance.get(a.id) ?? 999) || b.id-a.id)[0]?.id ?? null
}
function burden(world, seat) {
  return Math.max(0, world.owners.filter(owner => owner === seat).length - (world.kingdoms[seat].mooring != null ? 2 : 3))
}
function coast(id) {
  return tiles[id].port >= 0 || [3, 6].includes(tiles[id].kind)
}
function exposed(id, front, world) {
  return tiles[id].isle === front.region && (coast(id) || (Boolean(world.coast) && id === 65))
}
function shell(world, seat) {
  return world.tide - world.kingdoms[seat].founded < 2
}
function reserved(world,id){
  return estates.some((tile,i)=>(tile===id || frontier[i]===id) && !world.kingdoms[i])
}
export function routes(world, seat) {
  const targets = new Set()
  const supplied = linked(world,seat)
  for (const id of supplied) for (const to of neighbors(world,id)) targets.add(to)
  const berth=warrant(world,world.kingdoms[seat])
  const stationOnly=berth?.open && !targets.has(berth.tile)?berth.tile:null
  if(stationOnly!=null)targets.add(stationOnly)
  const loftOnly=hasLoft(world,world.kingdoms[seat])&&!targets.has(loftTile)
  if(loftOnly)targets.add(loftTile)
  const load = burden(world, seat)
  return [...targets].filter(id => {
    const other = world.owners[id]
    const partner=other!=null && world.kingdoms[seat]?.npc?warrant(world,world.kingdoms[other]):null
    if((berth?.tile===id && other===berth.sponsor) || (partner?.tile===id && partner.sponsor===seat))return false
    return id!==merehaven && other !== seat && !capitals(world).includes(id) && world.respite[id] <= world.tide &&
      !reserved(world,id) &&
      (other === null || (!shell(world, seat) && !shell(world, other)))
  }).map(to => ({ to, fee: 1 + load + Number(world.owners[to] !== null) + Number(to===stationOnly||loftOnly&&to===loftTile), holding: world.owners[to],
    ...(millpoolBanks.includes(to)&&poolOpen(world,world.tide+1)&&supplied.has(millpoolBanks.find(id=>id!==to))&&!riverGraph[to].some(id=>supplied.has(id))?{viaPool:true}:{}),
    ...(to===stationOnly?{station:berth.port}:{}),...(loftOnly&&to===loftTile?{fishery:true}:{}),
    viaQuay:!(loftOnly&&to===loftTile)&&to!==stationOnly && world.kingdoms[seat].mooring!=null && !neighbors(world,to).some(i=>world.owners[i]===seat && supplied.has(i)) }))
}
function regionalLimit(world,k){
  return k.mooring!=null&&!world.owners.includes(k.seat)&&!k.reliefStanding?6:liquidLimit(world,k.seat)
}
function canRigPool(world,k,bank){
  return isFrontier(world)&&world.coast.poolCharter===1&&world.coast.poolBuilt==null&&millpoolBanks.includes(bank)&&
    world.owners[bank]===k.seat&&linked(world,k.seat).has(bank)&&k.stores>=poolCost&&!k.cargo&&!world.interregions?.traders[k.seat]?.cargo
}
function poolOrder(world,k,order){
  if(Object.keys(order).length!==2||!canRigPool(world,k,order.bank))throw Error('Rig the public ferry from a supplied bank with three stores and a free crew.')
  return {type:'pool-ferry',bank:order.bank}
}
export function setOrders(world, seat, change) {
  const k = world.kingdoms[seat]
  if (!k || change?.tide !== world.tide) throw Error('Tide changed. Read the new chart.')
  if(Object.hasOwn(change,'towSignal')){
    if(change.towSignal!==true||Object.keys(change).length!==2)throw Error('Raise the tow signal separately from a sealed order.')
    raiseTowSignal(world,seat)
    return
  }
  // Hauling, selling and shelving settle at once and leave the sealed order alone.
  if(Object.hasOwn(change,'ledger')){
    if(Object.keys(change).length!==2)throw Error('Enter ledger work separately from a sealed order.')
    ledgerWork(world,seat,change.ledger,{capital:capital(world,seat),link:linked(world,seat)})
    return
  }
  const standing=world.interregions?.fishery&&change.standing===true
  if (world.coast && Object.keys(change).some(key => !['tide','policy','watchAt','order'].includes(key)&&!(standing&&key==='standing')))
    throw Error('The charter accepts a policy, watch station and voyage only.')
  if (!policies.includes(change.policy)) throw Error('Choose a standing policy.')
  const post = change.watchAt
  if (post !== undefined && (!narrows(world) || !Number.isInteger(post) ||
      post === capital(world,seat) || !linked(world,seat).has(post)))
    throw Error('Station the watch at a linked outer holding.')
  // Change only the watch, even if the captain has since filed a voyage from another device.
  if(standing){
    if(Object.hasOwn(change,'order')||!(change.policy==='watch'&&post!==undefined||change.policy==='harvest'&&post===undefined))
      throw Error('Choose one supplied watch post or stand down to harvest.')
    if(post!==undefined)k.watchAt=post
    k.policy=change.policy
    return
  }
  const order = change.order
  if(order?.type==='packet'&&world.interregions?.traders[seat]?.cargo)throw Error('Your carrying space is in use on the inland route.')
  const regional=['regional-load','trade-draw','regional-factor','river-timber','ward-build','well-build'].includes(order?.type)
  const service=order?.type==='pilot-deed'?pilotDeed(world,k,order):order?.type==='open-common'?commonOrder(world,k,order):order?.type==='pool-ferry'?poolOrder(world,k,order):order?.type==='loft-berth'?berthOrder(world,k,order):['braid','braid-ship','sedge-fit'].includes(order?.type)?jungleOrder(world,k,order):['winter-run','winter-transfer'].includes(order?.type)?winterOrder(world,k,order):regional?regionalOrder(world,k,order,regionalLimit(world,k)):order?.type==='timber'?worksOrder(world,k,order):order?.type==='articles'?articlesOrder(world,k,order):order?.type==='build'?buildingOrder(world,k,order,capital(world,seat),linked(world,seat)):order?.type==='pilot'?validatePilot(world,k,order):order?.type==='packet'?validatePacket(world,k,order):null
  if (order !== null && !service) {
    if (!order || Object.keys(order).some(key => !['to','effort'].includes(key))) throw Error('Choose an ordinary voyage.')
    const r = routes(world, seat).find(r => r.to === order?.to)
    if (!r || ![1,2,3].includes(order.effort) || order.effort + r.fee > k.stores)
      throw Error('That voyage is unavailable or exceeds your stores.')
  }
  if (k.mooring != null) {
    const berth = order && !service && routes(world,seat).find(r=>r.to===order.to && r.viaQuay)
    if (!berth) { delete k.ticket; delete k.expectedOwner }
    else {
      if (k.ticket == null) {
        world.lastTicket = (world.lastTicket ?? 0) + 1
        k.ticket = world.lastTicket
      }
      k.expectedOwner = berth.holding
    }
  }
  if (post !== undefined) k.watchAt = post
  k.policy = change.policy
  k.order = service ?? (order === null ? null : { to: order.to, effort: order.effort })
}
export function createCoast(now, relief=false) {
  // Two established charter companies reach the approaches through paid, legal voyages.
  const world = createWorld(now - 4*PERIOD)
  world.coast = { name: 'The Pearl Narrows', revision: 2 }
  if(relief)world.relief=emptyRelief()
  world.owners.fill(null)
  world.kingdoms.fill(null)
  settle(world,3,'Pearl Company',true)
  settle(world,4,'Heather League',true)
  for (let i=0;i<4;i++) tick(world)
  return world
}
export function createReliefCoast(now){
  const world=createCoast(now,true)
  world.coast.revision=6
  world.coast.estateStewardship=1
  world.coast.downsCharter=1
  world.coast.pearlPilotage=1
  world.coast.pilotTreaty=1
  return world
}
export function createFrontierCoast(now){
  const world=createReliefCoast(now)
  world.coast.chart=chartId
  world.coast.poolCharter=1
  world.coast.name='Pearl Narrows and Rillwater Reach'
  for(let i=world.owners.length;i<tiles.length;i++){world.owners.push(null);world.respite.push(0)}
  return world
}
function coastBook(world,k) {
  const pearl = k.seat === pearlCompany
  const camp=campFor(world,k.seat)
  const approaches = camp && occupied(world,camp)?[camp.port,...(pearl?[59]:[70])] : pearl?[59]:[81,70]
  const interests = pearl ? [58,52,36,35] : world.tide % 4 < 2 ? [52,36,35,58] : [52,35,36,58]
  const choices = routes(world,k.seat)
  const pick = (id, staging) => choices.find(r => r.to === id &&
    ((staging || r.holding !== null) && ![3,4].includes(r.holding)) &&
    r.fee + (r.holding === null ? 1 : 3) <= k.stores)
  // The Company places one paid bid to relink its own western title. A repulse
  // settles the matter for this occupation. The defender's watch is private.
  const pilotage=pearl&&hasPilotage(world)&&world.owners[ochreWeald]===k.seat&&world.owners[pearlLight]!=null&&
    world.owners[pearlLight]!==k.seat&&!world.coast.lightSignal&&!linked(world,k.seat).has(ochreWeald)
  const recovery=pilotage?pick(pearlLight,false):null
  const candidate = recovery ?? approaches.map(id => pick(id,true)).find(Boolean) ??
    interests.map(id => pick(id,false)).find(Boolean)
  const front = forecast(world.tide+1)
  const policy = candidate && exposed(candidate.to, front, world) ? 'shelter' : 'harvest'
  return {tide:world.tide,policy,order:candidate ? {to:candidate.to,effort:candidate.holding === null ? 1 : 3} : null}
}
function npcBook(world, k) {
  if (world.coast && [3,4].includes(k.seat)) return coastBook(world,k)
  const front = forecast(world.tide + 1)
  const role = [1,3,5].indexOf(k.seat)
  const priority = id => {
    const s = tiles[id]
    const regional = s.isle === k.seat ? 2 : 0
    const interest = role === 0 ? Number(coast(id)) : role === 1 ? Number(s.kind === 1 || s.kind === 2) : Number(s.estate || s.kind === 5)
    return interest * 4 + regional - Number(exposed(id, front, world)) * 2
  }
  const picks = routes(world, k.seat).filter(r => r.fee + 3 <= k.stores)
  picks.sort((a,b) => priority(b.to) - priority(a.to) || a.fee - b.fee || a.to - b.to)
  const policy = front.region === k.seat ? 'shelter' : role === 1 ? 'watch' : 'harvest'
  const r = picks[0]
  return { tide: world.tide, policy, order: r ? {to:r.to, effort:3} : null }
}
function produces(world,id){
  return (narrows(world)&&id===58)||(world.coast&&id===65)||tiles[id].estate||tiles[id].kind===5
}
// The Heather League can use its one building crew at an acquired export estate.
// Use public rack stock and the published front, never another captain's filed order.
function estateBook(world,k,book,link,front){
  if(world.coast?.estateStewardship!==1||!world.relief||k.seat!==4||book.order?.type||book.policy!=='harvest')return book
  const home=capital(world,k.seat),original=estate(world,k.seat)
  const field=depots.find(id=>id!==original&&link.has(id)&&world.owners[id]===k.seat&&
    world.relief.stock[id]<depotCapacity&&loadingTide(id,front.tide)&&exposed(id,front,world))
  if(field==null||Object.values(world.storehouses??{}).some(h=>h.keeper===k.seat))return book
  const healthy=[...link].filter(id=>id!==home&&produces(world,id)&&!exposed(id,front,world))
  if(healthy.length>=3)return book
  const quote=siteQuote(world,k,field,home,link)
  if(!quote||k.stores<quote.cost+1)return book
  return {...book,order:{type:'build',tile:field}}
}
function tideIncome(working,replacement,policy){
  return 2+Math.min(3,working+replacement)+Number(policy==='harvest'&&working>0)
}
export function tick(world) {
  const tide = world.tide + 1, front = forecast(tide), bids = new Map()
  const events = []
  const crowns = world.kingdoms.filter(Boolean)
  const supply = world.kingdoms.map((k,i) => k ? linked(world, i) : null)
  for(const k of crowns)if(k.npc){
    if(k.seat===pearlCompany&&world.coast?.pilotOffer){
      setOrders(world,k.seat,{tide:world.tide,policy:'harvest',order:null})
      continue
    }
    const book=rivalPacket(world,k,npcBook(world,k))
    const proposed=world.interregions?.fishery?fisheryBook(world,k,book,routes(world,k.seat)):book
    setOrders(world,k.seat,estateBook(world,k,proposed,supply[k.seat],front))
  }
  if(world.relief)movePackets(world,crowns,tide,events)
  moveRegionalCargo(world,crowns,tide,k=>regionalLimit(world,k))
  settleFerry(world,crowns,tide,events)
  const workOrders=crowns.filter(k=>['build','articles','pool-ferry','open-common','pilot-deed'].includes(k.order?.type)).map(k=>{
    const cmd=k.order;k.order=null
    return {k,cmd}
  })
  const departures = new Set()
  const books = crowns.filter(k=>k.order&&k.order.type!=='loft-berth').sort((a,b)=>(a.ticket ?? Number.MAX_SAFE_INTEGER)-(b.ticket ?? Number.MAX_SAFE_INTEGER) || a.seat-b.seat)
  for (const k of books) {
    const { to, effort } = k.order
    const r = routes(world, k.seat).find(r => r.to === to)
    // Recheck the same legal route and purse at settlement.
    if (!r || k.stores < effort + r.fee || (k.ticket != null && r.holding !== k.expectedOwner)) {
      if (k.ticket != null) k.portNotice = {tide,tile:to,result:'replot'}
      delete k.ticket; delete k.expectedOwner
      k.order = null
      continue
    }
    if (r.viaQuay) {
      if (departures.has(k.mooring)) continue
      departures.add(k.mooring)
      k.portNotice = {tide,tile:to,result:'sailed'}
    }
    delete k.ticket; delete k.expectedOwner
    k.stores -= effort + r.fee
    const power = effort - Number(exposed(to,front,world) && k.policy !== 'shelter')
    if (!bids.has(to)) bids.set(to, [])
    bids.get(to).push({seat:k.seat, power})
    k.order = null
  }
  // Collect bids at their filed fees. A crew standing down cannot also defend the landing.
  for(const {k,cmd} of workOrders)if(cmd.type==='open-common'&&downsTerms(world,k)?.release){
    world.owners[alderDowns]=null
    events.push({kind:'common-opened',tile:alderDowns,seat:k.seat})
  }
  const posts = world.kingdoms.map((k,i) => k ? watchPost(world,i) : null)
  for (const [id, attempts] of bids) {
    const old = world.owners[id]
    const guard = old === null ? 0 : 1 + Number(supply[old].has(id)) + Number(world.kingdoms[old].policy === 'watch' && id === posts[old] && (!narrows(world) || supply[old].has(id)))
    attempts.sort((a,b) => b.power - a.power)
    const first = attempts[0]
    if (world.coast && old !== null) {
      for (const a of attempts) events.push({kind:'raid',tile:id,seat:a.seat,defender:old})
    }
    if (first.power <= guard || first.power === attempts[1]?.power) {
      events.push({kind:'held', tile:id})
    } else {
      world.owners[id] = first.seat
      world.respite[id] = tide + 2
      events.push({kind:'claim', tile:id, seat:first.seat})
    }
  }
  settlePilotage(world,tide,workOrders,events)
  closeLost(world,tide,events)
  for(const {k,cmd} of workOrders){
    if(['pool-ferry','open-common','pilot-deed'].includes(cmd.type))continue
    if(cmd.type==='articles')ratify(world,k,cmd,tide,events)
    else build(world,k,cmd,capital(world,k.seat),linked(world,k.seat),tide,events)
  }
  // A contested bank must still be supplied after landings. One common cable, one payment.
  const riggers=workOrders.filter(({k,cmd})=>cmd.type==='pool-ferry'&&canRigPool(world,k,cmd.bank))
  if(riggers.length){
    const {k,cmd}=riggers[tide%riggers.length]
    k.stores-=poolCost;world.coast.poolBuilt=tide
    events.push({kind:'pool-rigged',tile:cmd.bank,seat:k.seat})
  }
  const economies=new Map()
  for(const k of crowns){
    const link=linked(world,k.seat)
    const territory=[...link].filter(id=>id!==capital(world,k.seat))
    const productive=territory.filter(id=>produces(world,id))
    const working=productive.filter(id=>k.policy==='shelter'||!exposed(id,front,world))
    economies.set(k.seat,{link,territory,productive,working,natural:working.length})
  }
  distribute(world,economies,tide,events)
  for(const k of crowns){
    const {link,territory,productive,working,natural}=economies.get(k.seat)
    // Each supplied tile lays one unit of its own produce into its own shed. A storm stops exposed tiles.
    gather(world,k.seat,[...link].filter(id=>k.policy==='shelter'||!exposed(id,front,world)),capital(world,k.seat))
    restock(world,k,tide,link,natural,events)
    const replacement=world.relief?provision(world,k,productive,working,tide,events):0
    const income = tideIncome(working.length,replacement,k.policy)
    const balance = k.stores + income - burden(world,k.seat)
    const marginal = balance <= 0 ? outermost(world,k.seat) : null
    if (marginal !== null && k.arrears === marginal) {
      world.owners[marginal] = null
      world.respite[marginal] = tide + 1
      events.push({kind:'lapsed', tile:marginal, seat:k.seat})
      k.arrears = null
    } else {
      k.arrears = marginal
      if (marginal !== null) events.push({kind:'arrears', tile:marginal, seat:k.seat})
    }
    const smallQuay = k.mooring != null && territory.length===0 && !k.reliefStanding
    const capacity = smallQuay ? 6 : liquidLimit(world,k.seat)
    k.stores = Math.max(0,Math.min(capacity,balance))
    // Issue one private tally only when this estate contributed a spendable store.
    // Test the settled balance including ordinary upkeep, reserves and the purse cap.
    if(isFrontier(world)&&working.includes(rillwaterMill)&&(k.policy==='shelter'||!exposed(rillwaterMill,front,world))){
      const otherIncome=tideIncome(working.length-1,replacement,k.policy)
      const withoutMill=Math.max(0,Math.min(capacity,balance-income+otherIncome))
      if(k.stores>withoutMill)k.millReceipt={tile:rillwaterMill,tide}
    }
    // Seals record service; they can never be spent to amplify military strength.
    if (working.length) k.seals++
  }
  // Computer-run charters open and stock their own markets once the tide's goods are in.
  houseMarkets(world,tide,crowns.filter(k=>k.npc).map(k=>({seat:k.seat,capital:capital(world,k.seat),link:[...economies.get(k.seat).link]})))
  closeLost(world,tide,events)
  // The outgoing crew supplies the interval it worked. The incoming term starts at this cutoff.
  settleBerth(world,crowns,tide,events)
  if(hasPilotage(world)){
    const holder=world.owners[pearlLight]
    const bid=events.find(e=>e.kind==='raid'&&e.seat===pearlCompany&&e.tile===pearlLight)
    if(world.coast.lightSignal&&world.coast.lightSignal.holder!==holder)delete world.coast.lightSignal
    if(world.kingdoms[pearlCompany]?.npc&&bid&&(holder===pearlCompany||holder===bid.defender))world.coast.lightSignal={tide,holder}
  }
  offerPilotage(world,tide,events)
  world.tide = tide
  world.due += (world.tideLength ?? PERIOD)
  world.journal.push({tide, front:front.region, events})
  if (world.journal.length > 4) world.journal.shift()
}
function coastalIntelligence(world,seat) {
  const own = linked(world,seat)
  const truce=warrant(world,world.kingdoms[seat])
  const contacts = []
  const quays = new Map()
  for (const rival of world.kingdoms.filter(k => k && k.seat !== seat)) {
    const reach = new Set()
    const linkedRival=linked(world,rival.seat)
    for (const id of linkedRival) for (const to of neighbors(world,id)) reach.add(to)
    const berth=warrant(world,rival)
    if(berth?.open)reach.add(berth.tile)
    for (const id of reach) {
      if(id===truce?.tile && rival.seat===truce.sponsor || id===berth?.tile && seat===berth.sponsor)continue
      if (id === capital(world,seat) || world.owners[id] !== seat) continue
      const earliest = Math.max(world.tide,world.respite[id],rival.founded+2,world.kingdoms[seat].founded+2)+1
      const quayOnly=!(berth?.open && id===berth.tile) && rival.mooring!=null && !neighbors(world,id).some(n=>world.owners[n]===rival.seat && linkedRival.has(n))
      if (quayOnly) {
        const key=id+'/'+rival.mooring
        if (!quays.has(key) || earliest<quays.get(key).earliest) quays.set(key,{tile:id,port:rival.mooring,earliest})
      } else contacts.push({tile:id,seat:rival.seat,earliest})
    }
  }
  contacts.push(...quays.values())
  const threatened = [...new Set(contacts.map(c=>c.tile))]
  return threatened.map(id=>{
    const without = linked(world,seat,id)
    return {tile:id, approaches:contacts.filter(c=>c.tile===id),
      cut:[...own].filter(tile=>tile!==id && !without.has(tile))}
  }).sort((a,b)=>Math.min(...a.approaches.map(c=>c.earliest))-Math.min(...b.approaches.map(c=>c.earliest)) || b.cut.length-a.cut.length || a.tile-b.tile)
}
// Public pilotage for the free-port survey. The date is a settlement tide, not a promise of victory.
function portReadings(world,captain,early){
  const ports=openMoorings(world,early)
  if(!world.interregions?.fishery)return ports
  const protectedHomes=new Set(capitals(world))
  const agreement=warrant(world,captain)
  const firstContest=(captain?.founded??world.tide)+2
  return ports.map(port=>{
    const tides=[]
    for(const id of neighbors(world,port.home)){
      const owner=world.owners[id]
      if(owner==null || owner===captain?.seat || protectedHomes.has(id) || reserved(world,id))continue
      const treatyEnd=agreement?.tile===id && agreement.sponsor===owner?agreement.until:0
      tides.push(1+Math.max(world.tide,firstContest,world.kingdoms[owner].founded+2,world.respite[id],treatyEnd))
    }
    return {...port,held:tides.length,challenge:tides.length?Math.min(...tides):null}
  })
}
export function chart(world, seat) {
  const me = world.kingdoms[seat]
  const own = me && {...me}
  if(own){delete own.ticket;delete own.expectedOwner}
  const publicKingdom = k => k && ({seat:k.seat, name:k.name, npc:k.npc, founded:k.founded, seals:k.seals, home:capital(world,k.seat), charter:k.mooring!=null})
  const seatAvailable=world.kingdoms.indexOf(null)
  const entrance=!me && world.relief?{capital:seatAvailable<0?null:capital(world,seatAvailable),ports:portReadings(world,null,true)}:null
  const freshet=freshetView(world),opening=ferryOpening(world)
  const diplomacy=roadsteadView(world,me)
  const pool=isFrontier(world)&&world.coast.poolCharter===1?{
    banks:millpoolBanks.slice(),cost:poolCost,built:world.coast.poolBuilt??null,
    open:poolOpen(world,world.tide+1),surge:forecast(world.tide+1).region===tiles[millpoolBanks[0]].isle,
    permits:me?millpoolBanks.filter(id=>canRigPool(world,me,id)):[]
  }:null
  let pilotDeed
  if(me&&world.coast?.pilotOffer?.seller===seat){
    const remaining=linked(world,seat,pearlLight)
    pilotDeed={canFile:canSellLight(world,me),cut:[...linked(world,seat)].filter(id=>id!==pearlLight&&!remaining.has(id)).length,
      granary:world.storehouses?.[pearlLight]?.keeper===seat}
  }
  const downs=downsTerms(world,me)
  return { ...(pilotDeed?{pilotDeed}:{}),...(downs?{downs}:{}),...(pool?{millpool:pool}:{}),...(world.interregions?{interregions:regionalView(world,me,me?regionalLimit(world,me):0)}:{}),...(freshet?{freshet}:{}),...(opening?{ferryOpening:opening}:{}),...(diplomacy?{diplomacy}:{}),entrance,houses:houseView(world,me,me&&capital(world,seat),me&&linked(world,seat)), relief:reliefView(world,me), tide:world.tide, due:world.due, owners:world.owners, kingdoms:world.kingdoms.map(publicKingdom),
    forecast:[forecast(world.tide+1),forecast(world.tide+2)], regions, capitals:capitals(world), coast:world.coast ?? null,
    journal:world.journal.slice(-4).map(entry=>({...entry,events:entry.events.filter(e=>visibleHouseEvent(e,seat))})), me:me ? {...own, home:capital(world,seat), estate:estate(world,seat) ?? null, burden:burden(world,seat), supplied:[...linked(world,seat)].filter(id=>world.owners[id]===seat)} : null,
    routes:me ? routes(world,seat).map(r=>world.interregions?.fishery?{...r,
      // Use only the terrain, public title, forecast, and the filing captain's own policy.
      // Supply and rival watch placements remain private.
      approach:{name:tiles[r.to].name,...(tiles[r.to].step?{lane:tiles[r.to].landmark,step:tiles[r.to].step}:{}),loss:Number(me.policy!=='shelter'&&exposed(r.to,forecast(world.tide+1),world))}
    }:r) : [],
    moorings:!me || (me.mooring!=null && !world.owners.includes(seat)) ? portReadings(world,me,Boolean(me)) : [],
    queue:me?.ticket!=null ? 1+world.kingdoms.filter(k=>k?.mooring===me.mooring && k.ticket<me.ticket && k.ticket!=null).length : null,
    ferry:narrows(world) ? ferry : null,
    watchPost:me && narrows(world) ? watchPost(world,seat) : null,
    ...(me?{ledger:ledgerView(world,seat,{capital:capital(world,seat),link:linked(world,seat)})}:{}),
    contacts:me && narrows(world) ? coastalIntelligence(world,seat) : [] }
}

import {hasExchange,mayUseWarrant,nextBook,takeBerth,endorse,exchangeView} from './exchange.mjs'
import {campFor,campHeld,occupied,barred} from './camps.mjs'
import {ferryClosed} from './freshet.mjs'
import { forecast } from './weather.mjs'

// Each stretch costs one tide. Its points follow consecutive playable Great Soundings edges.
export const stretches = [
  {name:'Spice road',points:[36,52]},
  {name:'Heather passage',points:[52,70],sea:4},
  {name:'Outer Sound',points:[52,73,43,60,65],sea:0},
  {name:'Alder crossing',points:[65,68,56,70],sea:5},
  {name:'Pearl ferry',points:[52,58,59]},
  {name:'Light road',points:[59,65]},
  {name:'Lantern coast',points:[65,60,61,66]},
  {name:'South Stair',points:[66,70]},
  {name:'Reed barges',points:[70,81,16,108]},
  {name:'Meridian steps',points:[66,61],camp:true},
  {name:'Slate slip',points:[70,81],camp:true},
  {name:'Saltglass road',points:[36,37,38,39],camp:true},
  {name:'Marsh towpath',points:[39,40,41,42,43],camp:true},
  {name:'Grey hawsers',points:[43,60],camp:true},
  {name:'Lighthouse ascent',points:[60,61],camp:true}
]
export const depots=[36,65,108]
export const depotCapacity=2
export const loadingTide=(port,tide)=>(tide+port)%2===0
const sponsors=[{seat:3,port:65},{seat:4,port:108}]
const purseCap=12, bounty=3
export function liquidLimit(w,seat){
  return w.relief?.calls.some(c=>c.sponsor===seat)?purseCap-bounty:purseCap
}
export const emptyRelief=()=>({stock:{36:0,65:0,108:0},calls:[],reserve:{},lastLoss:{},pilots:[],berths:{}})
function other(leg,at){return leg.points[0]===at?leg.points.at(-1):leg.points[0]}
const recovering=(region,tide)=>tide>1 && forecast(tide-1).region===region && forecast(tide).region!==region
function rough(leg,tide,pilots=[]){
  return leg.sea!=null && (forecast(tide).region===leg.sea || (recovering(leg.sea,tide) && !pilots.some(p=>p.leg===leg.name && p.tide===tide)))
}
export function pilotOffers(w,k){
  const funded=w.relief?.pilots
  if(!funded || !k?.reliefStanding || k.stores<6 || funded.some(p=>p.seat===k.seat && p.tide>w.tide))return []
  const offers=[]
  for(const leg of stretches.filter(l=>l.sea!=null)){
    for(let t=w.tide+1;t<=w.tide+6;t++){
      if(recovering(leg.sea,t) && !funded.some(p=>p.leg===leg.name && p.tide===t)){
        offers.push({type:'pilot',leg:leg.name,tide:t});break
      }
    }
  }
  return offers.sort((a,b)=>a.tide-b.tide)
}
export function validatePilot(w,k,cmd){
  const offer=pilotOffers(w,k).find(p=>p.leg===cmd.leg && p.tide===cmd.tide)
  if(!offer || Object.keys(cmd).some(key=>!['type','leg','tide'].includes(key)))throw Error('Choose an available pilot window with six stores and a bonded charter.')
  return offer
}
function commissionPilots(w,crowns,tide,events){
  const booked=w.relief.pilots
  if(!booked)return
  w.relief.pilots=booked.filter(p=>p.tide>=tide)
  const requests=crowns.filter(k=>k.order?.type==='pilot')
  const first=requests.length?tide%requests.length:0
  for(const k of [...requests.slice(first),...requests.slice(0,first)]){
    const cmd=k.order;k.order=null
    const accepted=pilotOffers(w,k).some(p=>p.leg===cmd.leg && p.tide===cmd.tide)
    k.pilotReceipt={tide,leg:cmd.leg,window:cmd.tide,accepted}
    if(!accepted)continue
    k.stores-=6
    w.relief.pilots.push({seat:k.seat,leg:cmd.leg,tide:cmd.tide})
    events.push({kind:'pilots-funded',seat:k.seat,leg:cmd.leg,window:cmd.tide})
  }
}
// The pack road never passes through either seized station. A carrier can
// change courses only where the onward route actually touches its waypoint.
const approaches={
  outside:new Set(['Spice road','Heather passage','South Stair','Meridian steps','Slate slip']),
  sheltered:new Set(['Saltglass road','Marsh towpath','Grey hawsers','Lighthouse ascent','Meridian steps','South Stair','Slate slip'])
}
function path(from,to,course){
  const lanes=[61,81].includes(to)?approaches[course]:null
  const paths=[[from,[]]],seen=new Set([from])
  for(const [at,legs] of paths){
    if(at===to)return legs
    for(const [i,leg] of stretches.entries()){
      if(lanes?!lanes.has(leg.name):leg.camp)continue
      if(course==='sheltered' && leg.sea!=null)continue
      if(leg.points[0]!==at && leg.points.at(-1)!==at)continue
      const next=other(leg,at)
      if(!seen.has(next)){paths.push([next,[...legs,i]]);seen.add(next)}
    }
  }
  return null
}
export function pilotage(from,to,course,firstTide,pilots=[],w=null) {
  let at=from,tide=firstTide
  const legs=path(from,to,course).map(index=>{
    const leg=stretches[index],start=tide
    const washout=leg.name==='Pearl ferry' && ferryClosed(w,tide)
    while(rough(leg,tide,pilots) || leg.name==='Pearl ferry' && ferryClosed(w,tide))tide++
    const points=leg.points[0]===at?leg.points:[...leg.points].reverse()
    at=other(leg,at)
    return {...(washout?{washout:true}:{}),name:leg.name,points,sea:leg.sea??null,from:points[0],to:at,wait:tide-start,tide:tide++}
  })
  return {legs,arrival:tide-1,wait:legs.reduce((n,l)=>n+l.wait,0)}
}
function active(w,k,cmd) {
  const call=w.relief.calls.find(c=>c.id===cmd.call)
  if(!call || call.sponsor===k.seat || (hasExchange(w) && k.cargo?.sealed))return null
  if(cmd.warrant!==undefined && (cmd.warrant!==true || !mayUseWarrant(w,k,call)))return null
  if(call.camp && (k.cargo?.origin??cmd.from)!==36)return null
  const sailing=Boolean(k.cargo)
  if(call.carrier!=null && !(sailing && call.carrier===k.seat))return null
  if(call.carrier==null && call.expires<=w.tide)return null
  if(!['outside','sheltered'].includes(cmd.course))return null
  if(sailing){
    const ship=k.cargo
    if(ship.diverted || cmd.from!==ship.at || ship.origin===call.port || ship.at===call.port ||
       (ship.call===call.id && ship.course===cmd.course))return null
  }else if(!depots.includes(cmd.from)||cmd.from===call.port || !(w.relief.stock[cmd.from]>0) || k.stores<1)return null
  return (sailing || call.camp) && !path(cmd.from,call.port,cmd.course)?null:call
}
export function validatePacket(w,k,cmd) {
  if(!w.relief || !cmd || cmd.type!=='packet' ||
      Object.keys(cmd).some(x=>!['type','from','call','course','warrant'].includes(x)) || !active(w,k,cmd))
    throw Error('This cargo, course or relief commission is no longer available.')
  return {type:'packet',from:cmd.from,call:cmd.call,course:cmd.course,...(cmd.warrant?{warrant:true}:{})}
}
function receipt(k,tide,result,details={}){
  k.packetReceipt={tide,result,...details}
}
function reward(k,sponsor,tide){
  const recent=(k.services??[]).filter(s=>s.sponsor===sponsor && tide-s.tide<12).length
  return Math.max(0,2-recent)
}
export function packetQuotes(w,k) {
  if(!k||w.interregions?.traders[k.seat]?.cargo)return []
  const quotes=[]
  for(const c of w.relief.calls){
    for(const from of k.cargo?[k.cargo.at]:depots){
      for(const course of ['outside','sheltered']){
        const cmd={type:'packet',from,course,call:c.id}
        if(active(w,k,cmd)){
          const plan=pilotage(from,c.port,course,w.tide+(k.cargo?1:2),w.relief.pilots,w)
          quotes.push({...cmd,...(mayUseWarrant(w,k,c)?{warrantAvailable:true}:{}),...(c.camp?{camp:true,barred:plan.legs.some(l=>barred(w,c,k.seat,course,l,l.from))}:{}),port:c.port,sponsor:c.sponsor,...plan,standing:reward(k,c.sponsor,plan.arrival)})
        }
      }
    }
  }
  return quotes
}
export function rivalPacket(w,k,book) {
  if(!w.relief || k.cargo || book.order || k.stores<4)return book
  const quotes=packetQuotes(w,k).filter(q=>w.tide-w.relief.calls.find(c=>c.id===q.call).issued>=3)
  quotes.sort((a,b)=>a.arrival-b.arrival || a.from-b.from)
  const best=quotes[0]
  return best?{...book,order:{type:'packet',from:best.from,call:best.call,course:best.course}}:book
}
// Preserve the order of competing origins across calls. Within a returning station's
// contested slots, continue in charter order after its last contested delivery.
function berthOrder(w,books){
  if(!w.relief.berths)return books
  const calls=new Map()
  for(const k of books){
    const id=k.order.call
    if(!calls.has(id))calls.set(id,{filers:[],next:0})
    calls.get(id).filers.push(k)
  }
  for(const [id,{filers}] of calls){
    const call=w.relief.calls.find(c=>c.id===id)
    const last=(call?.camp?w.relief.campTurns:w.relief.berths)?.[call?.port]
    if(call && filers.length>1 && (last || hasExchange(w))){
      const since=k=>last && call.camp && k.campQueue?.[call.port]?.round===last.tide?k.campQueue[call.port].since:w.tide+1
      const preferred=hasExchange(w) && nextBook(w,call.sponsor)==='warrant'
      const priority=k=>Number(Boolean(k.order.warrant)===preferred)
      filers.sort((a,b)=>priority(b)-priority(a) || since(a)-since(b) ||
        (last?Number(a.seat<=last.seat)-Number(b.seat<=last.seat) || a.seat-b.seat:0))
    }
  }
  return books.map(k=>{
    const group=calls.get(k.order.call)
    return group.filers[group.next++]
  })
}
function divert(r,k,cmd,call,tide){
  const previous=r.calls.find(c=>c.id===k.cargo.call)
  if(previous!==call)delete previous.contested
  previous.carrier=null;call.carrier=k.seat
  delete k.cargo.heldAtCamp
  Object.assign(k.cargo,{call:call.id,course:cmd.course,diverted:true})
  receipt(k,tide,'diverted',{port:call.port})
}
export function movePackets(w,crowns,tide,events) {
  const r=w.relief
  commissionPilots(w,crowns,tide,events)
  const books=crowns.filter(k=>k.order?.type==='packet')
  // Existing bookings may change course. A diversion seeking a fresh camp
  // berth competes in the same register as a new loading.
  for(const k of books.filter(k=>k.cargo)){
    const cmd=k.order,call=active(w,k,cmd)
    if(call && (call.camp || hasExchange(w)) && call.id!==k.cargo.call)continue
    k.order=null
    if(!call){receipt(k,tide,'unfilled');continue}
    divert(r,k,cmd,call,tide)
  }
  const loading=books.filter(k=>k.order)
  const offset=loading.length?tide%loading.length:0
  const queue=berthOrder(w,[...loading.slice(offset),...loading.slice(0,offset)])
  for(const k of queue){
    const cmd=k.order,call=active(w,k,cmd);k.order=null
    if(!call){receipt(k,tide,'unfilled');continue}
    if(r.berths && queue.some(peer=>peer.order?.call===cmd.call && active(w,peer,peer.order)))call.contested=true
    if(call.camp){
      const last=r.campTurns?.[call.port]
      for(const peer of queue){
        if(peer.order?.call!==call.id || !active(w,peer,peer.order))continue
        peer.campQueue??={}
        const prior=peer.campQueue[call.port]
        peer.campQueue[call.port]={round:tide,since:prior && prior.round===last?.tide?prior.since:tide}
      }
      if(k.campQueue)delete k.campQueue[call.port]
      r.campTurns??={}
      r.campTurns[call.port]={seat:k.seat,tide}
    }
    takeBerth(w,k,call,Boolean(cmd.warrant))
    if(k.cargo){divert(r,k,cmd,call,tide);continue}
    r.stock[cmd.from]--;k.stores-=cmd.warrant?2:1;call.carrier=k.seat
    k.cargo={origin:cmd.from,at:cmd.from,call:call.id,course:cmd.course,loaded:tide,diverted:false,...(cmd.warrant?{sealed:true}:{})}
    receipt(k,tide,'loaded',{tile:cmd.from,port:call.port})
  }
  const limits=new Map(crowns.map(k=>[k.seat,liquidLimit(w,k.seat)]))
  const rebates=[],cancelled=[]
  for(const k of crowns){
    const ship=k.cargo
    if(!ship || ship.loaded===tide)continue
    const call=r.calls.find(c=>c.id===ship.call)
    const leg=stretches[path(ship.at,call.port,ship.course)[0]]
    if(leg.name==='Pearl ferry' && ferryClosed(w,tide)){receipt(k,tide,'washout',{tile:ship.at,leg:leg.name});continue}
    if(rough(leg,tide,r.pilots)){receipt(k,tide,'swell',{tile:ship.at,leg:leg.name});continue}
    if(r.pilots?.some(p=>p.leg===leg.name && p.tide===tide))k.pilotPass={tide,leg:leg.name}
    if(call.camp && barred(w,call,k.seat,ship.course,leg,ship.at)){
      if(ship.heldAtCamp==null){
        ship.heldAtCamp=tide
        receipt(k,tide,'camp held',{tile:ship.at,port:call.port,leg:leg.name})
      }else{
        receipt(k,tide,'cargo landed',{tile:ship.at,port:call.port,leg:leg.name})
        events.push({kind:'camp-refused',seat:k.seat,tile:ship.at,port:call.port})
        cancelled.push(w.kingdoms[call.sponsor])
        r.calls=r.calls.filter(c=>c.id!==call.id);k.cargo=null
      }
      continue
    }
    delete ship.heldAtCamp
    ship.at=other(leg,ship.at)
    if(ship.at!==call.port){receipt(k,tide,'arrived at waypoint',{tile:ship.at,leg:leg.name});continue}
    if(r.berths && call.contested && !call.camp)r.berths[call.port]={seat:k.seat,tide}
    endorse(w,k,call.sponsor,ship.sealed)
    const standing=reward(k,call.sponsor,tide)
    k.seals+=standing
    k.reliefStanding=(k.reliefStanding??0)+standing
    k.services=[...(k.services??[]).filter(s=>tide-s.tide<12),{sponsor:call.sponsor,tide}]
    // The delivered provisions protect one later flood loss. The issuer already paid the bounty into escrow.
    r.reserve[call.sponsor]=1
    const before=k.stores
    // The first successful delivery earns bonded capacity before the bounty is paid.
    k.stores=Math.min(limits.get(k.seat),k.stores+bounty)
    receipt(k,tide,'delivered',{tile:ship.at,leg:leg.name,sponsor:call.sponsor,standing,credited:k.stores-before})
    events.push({kind:'relief',tile:ship.at,seat:k.seat,sponsor:call.sponsor,standing,...(ship.sealed?{sealed:true}:{})})
    k.lastDelivery=k.packetReceipt
    rebates.push({issuer:w.kingdoms[call.sponsor],delivery:k.packetReceipt})
    r.calls=r.calls.filter(c=>c.id!==call.id);k.cargo=null
  }
  // Credit every carrier before returning unused escrow, including reciprocal company deliveries.
  for(const {issuer,delivery} of rebates){
    delivery.returned=Math.min(bounty-delivery.credited,purseCap-issuer.stores)
    issuer.stores+=delivery.returned
  }
  for(const issuer of cancelled)issuer.stores=Math.min(purseCap,issuer.stores+bounty)
  for(const c of [...r.calls])if(c.carrier==null && c.expires<=tide){
    const issuer=w.kingdoms[c.sponsor];issuer.stores=Math.min(purseCap,issuer.stores+bounty)
    r.calls=r.calls.filter(x=>x.id!==c.id)
  }
}
export function provision(w,k,productive,working,tide,events){
  const r=w.relief
  for(const port of depots)if(working.includes(port) && loadingTide(port,tide))
    r.stock[port]=Math.min(depotCapacity,r.stock[port]+1)
  const district=sponsors.find(s=>s.seat===k.seat)
  const camp=campFor(w,k.seat)
  if(camp && occupied(w,camp)){
    if(campHeld(w,camp) && forecast(tide).region===camp.region){
      if(r.reserve[k.seat]){
        r.reserve[k.seat]=0
        events.push({kind:'camp-fed',seat:k.seat,tile:camp.port})
      }else if(k.stores>=bounty && !r.calls.some(c=>c.sponsor===k.seat)){
        k.stores-=bounty
        r.calls.push({id:k.seat+'.'+tide,sponsor:k.seat,port:camp.port,camp:true,issued:tide,expires:tide+8,carrier:null})
        events.push({kind:'commission',seat:k.seat,tile:camp.port,camp:true})
      }
    }
    return 0
  }
  if(!district || !productive.includes(district.port) || working.includes(district.port) || working.length>=3)return 0
  r.lastLoss[k.seat]=tide
  if(r.reserve[k.seat]){
    r.reserve[k.seat]=0
    events.push({kind:'reserve-used',seat:k.seat,tile:district.port})
    return 1
  }
  if(!r.calls.some(c=>c.sponsor===k.seat) && k.stores>=bounty){
    k.stores-=bounty
    r.calls.push({id:k.seat+'.'+tide,sponsor:k.seat,port:district.port,issued:tide,expires:tide+8,carrier:null})
    events.push({kind:'commission',seat:k.seat,tile:district.port})
  }
  return 0
}
export function reliefView(w,k) {
  const r=w.relief
  if(!r)return null
  const ship=k?.cargo,call=ship && r.calls.find(c=>c.id===ship.call)
  const last=k?.packetReceipt
  const leg=last?.leg && stretches.find(s=>s.name===last.leg && (s.points[0]===last.tile || s.points.at(-1)===last.tile))
  const track=leg && !['swell','washout','camp held','cargo landed'].includes(last.result) ? (leg.points.at(-1)===last.tile?leg.points:[...leg.points].reverse()) : null
  const course=ship && pilotage(ship.at,call.port,ship.course,w.tide+1,r.pilots,w)
  const fronts=sponsors.map(({seat,port})=>{
    const region=port===65?5:4
    let tide=w.tide+1
    while(forecast(tide).region!==region)tide++
    return {seat,port,region,tide}
  })
  const exchange=exchangeView(w,k)
  return {...(exchange?{exchange}:{}),...(r.berths?{berths:{...r.berths}}:{}),...(r.campTurns?{campTurns:r.campTurns}:{}),pilots:r.pilots?.map(p=>({...p,points:stretches.find(l=>l.name===p.leg).points}))??null,pilotOffers:pilotOffers(w,k),fronts,track,stock:{...r.stock},reserve:{...r.reserve},lastLoss:{...r.lastLoss},
    calls:r.calls.map(({carrier,contested,...c})=>({...c,booked:carrier!=null,...(c.camp?{barred:barred(w,c,k?.seat,'outside') && barred(w,c,k?.seat,'sheltered')}:{})})),
    cargo:ship?{...ship,...(call.camp?{camp:true,barred:course.legs.some(l=>barred(w,call,k.seat,ship.course,l,l.from))}:{}),port:call.port,sponsor:call.sponsor,...course}:null,
    receipt:k?.packetReceipt??null,delivery:k?.lastDelivery??null,standing:k?.reliefStanding??0,quotes:packetQuotes(w,k)}
}

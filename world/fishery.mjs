import {leagueRepairOrder} from './jungle-economy.mjs'
import {arrival} from './regional-catalog.js'
import {liquidLimit} from './relief.mjs'
import {catchShare,loftBerths,whiteReach} from './winter-catalog.js'
// Version two ties real cured lots to the public landing attached to the net loft.
export const loftTile=3
const term=4,claimWindow=8
export function openFishery(w){
  const a=w.interregions
  if(!a?.jungle||a.fishery)return false
  a.fishery={version:4,opened:w.tide,salt:Array(a.markets.ochre.stock).fill(null),pitch:Array(a.winter.pitch).fill(null),
    nets:Array(a.winter.nets).fill(null),stamps:{},berth:null,last:null}
  return true
}
export function useLot(f,kind,tide){
  if(!f)return
  if(kind==='nets'){
    if(f.reedNet===0){
      delete f.reedNet;f.seineWorked=tide;f.seineJustWorked=true
    }else{
      if(f.reedNet!=null)f.reedNet--
      delete f.seineJustWorked
    }
  }
  const seat=f[kind].shift()
  if(seat!=null)f.stamps[seat]={tide,kind}
}
export function hasLoft(w,k){
  const b=w.interregions?.fishery?.berth
  return Boolean(k&&b?.seat===k.seat&&b.issued<=w.tide&&b.until>w.tide)
}
function canFile(w,k){
  const a=w.interregions,f=a?.fishery,s=f?.stamps[k.seat]
  return Boolean(s&&s.tide+claimWindow>=w.tide+1&&(!f.berth||f.berth.until<=w.tide+1)&&a.traders[k.seat]?.credit>=1)
}
export function berthOrder(w,k,cmd){
  if(Object.keys(cmd).length!==1||!canFile(w,k))throw Error('File with one trade credit and a recent fishery stamp when the berth opens.')
  return {type:'loft-berth'}
}
export function berthView(w,k){
  const f=w.interregions.fishery,s=k&&f.stamps[k.seat]
  // Only the League's sealed load or this tide's completed handoff flies a public pennon.
  const company=w.kingdoms[4]?.npc?w.interregions.traders[4]:null
  const load=company?.cargo,receipt=company?.winterReceipt
  const run=load?.region==='white'?{source:load.source,course:load.course,at:load.at,step:load.step,eta:arrival(whiteReach,load.course,load.step,w.tide+1).tide}:
    receipt?.result==='delivered'&&receipt.tide===w.tide?{source:receipt.source,course:receipt.course,at:'loft',delivered:w.tide}:null
  return {...(run?{companyRun:run}:{}),version:f.version,berth:f.berth&&f.berth.until>w.tide?{...f.berth}:null,tile:loftTile,
    stamp:s&&s.tide+claimWindow>=w.tide+1?{...s,expires:s.tide+claimWindow}:null,canFile:k?canFile(w,k):false}
}
export function settleBerth(w,seats,tide,events){
  const f=w.interregions?.fishery;if(!f)return
  const bids=seats.filter(k=>k.order?.type==='loft-berth')
  const count=w.kingdoms.length,first=f.last==null?tide%count:(f.last+1)%count
  const rank=k=>(k.seat-first+count)%count
  const winner=bids.filter(k=>canFile(w,k)).sort((a,b)=>rank(a)-rank(b))[0]
  for(const k of bids){k.order=null;w.interregions.traders[k.seat].berthNotice={tide,accepted:k===winner}}
  if(winner){
    w.interregions.traders[winner.seat].credit--;delete f.stamps[winner.seat]
    f.berth={seat:winner.seat,issued:tide,until:tide+term};f.last=winner.seat
    events.push({kind:'fishery-berth',seat:winner.seat,tile:loftTile,until:tide+term})
  }
  for(const [seat,stamp] of Object.entries(f.stamps))if(stamp.tide+claimWindow<tide)delete f.stamps[seat]
}
// Heather buys passage and files under the same public terms as a player.
// The fallback book remains available for territorial and relief commitments.
export function fisheryBook(w,k,book,legal){
  const a=w.interregions,f=a?.fishery
  if(!f||k.seat!==4||w.tide<=f.opened)return book
  if(canFile(w,k))return {...book,order:{type:'loft-berth'}}
  if(hasLoft(w,k)){
    const landing=legal.find(r=>r.to===loftTile)
    const effort=landing?.holding==null?1:3
    if(landing&&k.stores>=effort+landing.fee)return {...book,policy:'shelter',order:{to:loftTile,effort}}
  }
  const t=a.traders[k.seat],m=a.winter
  if(k.cargo||t?.cargo)return book.order?.type==='packet'&&t?.cargo?{...book,order:null}:book
  const repair=leagueRepairOrder(w,k)
  if(repair)return {...book,order:repair}
  const shipped=Object.values(a.traders).filter(v=>v.cargo?.region==='white'&&v.cargo.course!=='pans').length
  const berths=loftBerths(m,shipped)
  if(!berths||m.nets+m.pitch*2+shipped*2>=3)return book
  const yards=['drift','frost']
  if(f.version>=3)yards.sort((a,b)=>m.stock[b]-m.stock[a])
  const source=yards.find(id=>m.stock[id]>0)
  if(!source)return book
  const fare=1+catchShare(m,berths)
  const excess=(t?.credit??0)+fare-8
  if(excess>0){
    // Clearing the receivable takes this tide's order. The next boat still competes at the yard.
    if(f.version>=4&&liquidLimit(w,k.seat)-k.stores>=excess)
      return {...book,order:{type:'trade-draw',region:'ochre'}}
    return book
  }
  // Salt on the racks can earn a catch if the loft gets fresh nets in time.
  // Leave a provision in reserve and pay for the runner only when the ice saves a tide.
  const rush=f.version>=3&&a.markets.ochre.stock>0&&!m.nets&&!m.pitch&&!shipped&&k.stores>=2&&
    m.purse>=2&&(t?.credit??0)+2+catchShare(m,berths)<=8&&
    arrival(whiteReach,'runners',0,w.tide+2).tide<arrival(whiteReach,'cutter',0,w.tide+2).tide
  return {...book,order:{type:'winter-run',region:'white',source,course:rush?'runners':'cutter'}}
}

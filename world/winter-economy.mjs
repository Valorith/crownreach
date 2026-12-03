import {retainDelivery} from './freight-receipts.js'
import {useLot} from './fishery.mjs'
import {whiteReach,hardIce,catchShare,loftBerths,leePassage} from './winter-catalog.js'
import {arrival,liftWindow} from './regional-catalog.js'
const cfg=whiteReach
const pressingIncome=2
export function extendWinter(w){
  if(!w.interregions||w.interregions.winter)return false
  w.interregions.winter={opened:w.tide,leeTransfer:true,stock:{frost:1,drift:1},pitch:0,nets:0,made:0,extraCatch:0,purse:6,last:-1,catchFund:0,panLift:{primed:false,landings:0,lots:0}}
  return true
}
function inFlight(atlas){return Object.values(atlas.traders).filter(t=>t.cargo?.region===cfg.id&&t.cargo.course!=='pans').length}
function openBerths(atlas){return loftBerths(atlas.winter,inFlight(atlas))}
const gathers=(g,tide)=>g.phases.includes(tide%g.cycle)
function panOffer(w){
  const a=w.interregions,lift=a.winter.panLift
  if(!lift||Object.values(w.itemEdition?.items??{}).some(item=>item.trade?.pattern==='ochre-cure'&&item.trade.supplier==='fennec'))return null
  if(lift.primed)return 'lined'
  if(Object.values(a.traders).some(t=>t.cargo?.course==='pans'))return 'booked'
  return a.markets.ochre.till>=cfg.courses.pans.fee+2?'open':'unfunded'
}
function canEmbark(w,k,trader,cmd,share=catchShare(w.interregions.winter,openBerths(w.interregions))){
  const atlas=w.interregions,m=atlas.winter,{provisions,fee}=cfg.courses[cmd.course]
  if(cmd.course==='pans')return panOffer(w)==='open'&&m.stock[cmd.source]>0&&!k.cargo&&!trader?.cargo&&(trader?.credit??0)+fee<=8
  return openBerths(atlas)>0&&m.purse>=fee&&(m.catchFund??0)>=share&&m.stock[cmd.source]>0&&!k.cargo&&!trader?.cargo&&
    k.stores>=provisions&&(trader?.credit??0)+fee+share<=8
}
export function winterOrder(w,k,cmd){
  const a=w.interregions,m=a?.winter,t=a?.traders[k.seat]
  if(cmd.type==='winter-transfer'){
    if(cmd.region!==cfg.id||Object.keys(cmd).length!==2||!leePassage(m,t?.cargo,w.tide))
      throw Error('The lee cutter can only take your loaded sled at its yard when it saves a tide.')
    return {type:'winter-transfer',region:cfg.id}
  }
  if(!m||cmd.region!==cfg.id||Object.keys(cmd).length!==4||!Object.hasOwn(m.stock,cmd.source)||!Object.hasOwn(cfg.courses,cmd.course))throw Error('Choose a winter yard and a posted course.')
  if(!canEmbark(w,k,t,cmd))throw Error('Check the berth, keg, provisions and credit space for this course.')
  return {type:'winter-run',region:cfg.id,source:cmd.source,course:cmd.course}
}
export function winterView(w){
  const a=w.interregions,m=a.winter
  const gathering=Object.fromEntries(Object.keys(m.stock).map(id=>{
    const g=cfg.nodes[id].gather
    return [id,Array.from({length:g.cycle},(_,i)=>w.tide+i+1).find(t=>gathers(g,t))]
  }))
  const offer=panOffer(w)
  return {...(m.leeTransfer?{leeTransfer:true}:{}),...(offer?{panLift:{...m.panLift,offer}}:{}),stock:{...m.stock},gathering,pitch:m.pitch,nets:m.nets,purse:m.purse,made:m.made,extraCatch:m.extraCatch,berths:openBerths(a),catchShare:catchShare(m,openBerths(a)),hard:hardIce(w.tide),
    changes:Array.from({length:9},(_,i)=>w.tide+i+1).find(t=>hardIce(t)!==hardIce(w.tide)),
    courses:Object.fromEntries(Object.keys(cfg.courses).filter(key=>key!=='pans'||offer).map(key=>[key,arrival(cfg,key,0,w.tide+2)]))}
}
export function settleWinter(w,crowns,tide){
  const a=w.interregions,m=a?.winter
  if(!m)return
  const fish=a.markets.ochre
  const share=catchShare(m,openBerths(a))
  const lift=m.panLift,well=fish.wellWorks
  if(lift?.cartDue!=null && lift.cartDue<=tide && well && !well.held){
    well.held=true;lift.received=tide;delete lift.cartDue
  }
  if(lift?.primed && liftWindow(tide)){
    const room=fish.supply.fennec<2
    const canCart=lift.wellCart&&well&&!well.held&&!lift.cartDue
    if(room||canCart){
      if(room)fish.supply.fennec++
      else lift.cartDue=tide+1
      if(lift.wellCart)lift.outlet=room?'fennec':'well'
      lift.primed=false;lift.lots++;lift.worked=tide
    }
  }
  // Each pair of tarred nets works one extra catch apiece. Smoking still needs salt.
  if(tide%3===1&&m.nets&&fish.stock){
    m.nets--;fish.stock--
    useLot(a.fishery,'nets',tide);useLot(a.fishery,'salt',tide)
    fish.cured++;m.extraCatch++
    // Old ledgers keep their original receipts. New lofts can earmark two of each catch's three credits.
    const earmarked=m.catchFund===undefined?0:Math.min(2,4-m.catchFund)
    if(earmarked)m.catchFund+=earmarked
    fish.till=Math.min(12,fish.till+3-earmarked)
  }
  const tarredNets=m.nets-Number(a.fishery?.reedNet!=null)
  if(tide%2===0&&m.pitch&&tarredNets<=2){m.pitch--;m.nets+=2;m.made+=2;if(a.fishery){const carrier=a.fishery.pitch.shift();a.fishery.nets.push(carrier,carrier)}m.purse=Math.min(6,m.purse+pressingIncome)}
  for(const id of Object.keys(m.stock))if(gathers(cfg.nodes[id].gather,tide))m.stock[id]=Math.min(2,m.stock[id]+1)
  const distanceFromLast=k=>(k.seat-m.last-1+w.kingdoms.length)%w.kingdoms.length
  const seats=[...crowns].sort((x,y)=>distanceFromLast(x)-distanceFromLast(y))
  for(const k of seats){
    const cmd=k.order,own=cmd?.type==='winter-run'
    const transfer=cmd?.type==='winter-transfer'
    if(own||transfer)k.order=null
    let t=a.traders[k.seat];const load=t?.cargo
    if(load?.region===cfg.id){
      if(transfer&&leePassage(m,load,tide-1)){
        // Keep the existing berth, keg and catch share. The loft recovers the unused sled tariff.
        m.purse=Math.min(6,m.purse+cfg.courses.runners.fee-cfg.courses.cutter.fee)
        load.course='cutter'
      }
      const course=cfg.courses[load.course]
      if(course.hazards[load.step]&&!hardIce(tide)){t.winterReceipt={result:'held',at:load.at,tide};continue}
      load.at=course.stops[load.step++]
      if(load.step<course.stops.length){t.winterReceipt={result:'moved',at:load.at,tide};continue}
      const amount=course.fee+(load.catchShare??0)
      if(load.course==='pans'){lift.primed=true;lift.landings++}
      else{m.pitch++;a.fishery?.pitch.push(k.seat)}
      t.credit+=amount;t.cargo=null
      t.winterReceipt={result:'delivered',at:course.stops.at(-1),source:load.source,course:load.course,amount,tide}
    }else if(own){
      t??=(a.traders[k.seat]={credit:0,cargo:null,receipt:null})
      retainDelivery(t,t.winterReceipt)
      const {provisions,fee}=cfg.courses[cmd.course]
      if(!canEmbark(w,k,t,cmd,share)){t.winterReceipt={result:'missed',tide};continue}
      const bonus=cmd.course==='pans'?0:share
      k.stores-=provisions
      if(cmd.course==='pans')fish.till-=fee
      else m.purse-=fee
      if(bonus)m.catchFund-=bonus
      m.stock[cmd.source]--;m.last=k.seat
      t.cargo={region:cfg.id,good:'pitch',source:cmd.source,at:cmd.source,course:cmd.course,step:0,...(bonus?{catchShare:bonus}:{})}
      t.winterReceipt={result:'loaded',at:cmd.source,tide}
    }
  }
}

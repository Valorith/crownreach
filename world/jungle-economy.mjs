import {freshetView} from './freshet.mjs'
import {retainDelivery} from './freight-receipts.js'
import {rainward as cfg,highWater,braidOrders,braidDates,sedgePlans,sedgeCost,canFitSedge,portageLimit,shellStairDry,sillPassages} from './jungle-catalog.js'
export function extendRainward(w){
  if(!w.interregions?.winter||w.interregions.jungle)return false
  w.interregions.jungle={fiber:{loom:2,plait:2},sedgeFit:null,leagueService:1,rack:0,delivered:0,used:0,last:-1}
  return true
}
const traders=a=>Object.values(a.traders)
const space=a=>2-a.jungle.rack-traders(a).reduce((n,t)=>n+(t.cargo?.region===cfg.id&&t.cargo.course!=='seine'?t.cargo.coils:0),0)
const busy=(a,site,tide)=>traders(a).some(t=>t.braid?.site===site&&t.braid.ready>tide)
function canWeave(a,k,job,cutoff){
  const t=a.traders[k.seat],spec=braidOrders[job.pattern]
  return !t?.braid&&k.stores>=spec.cost&&a.jungle.fiber[job.site]>=spec.coils&&!busy(a,job.site,cutoff)&&
    traders(a).filter(x=>x.braid?.site===job.site).length<2
}
// The loft has one public brailing frame. A paid consignment reserves it until its net fishes.
function seineOffer(a){
  if(!(a.fishery?.version>=3))return null
  if(a.fishery.reedNet!=null)return 'drying'
  if(traders(a).some(t=>t.cargo?.course==='seine'))return 'booked'
  return a.markets.ochre.till>=2?'open':'unfunded'
}
function canShip(a,k,t,cmd,cutoff){
  const j=t?.braid
  if(!j||j.ready>cutoff||j.expires<cutoff||k.cargo||t.cargo)return false
  if(cmd.course==='seine')return j.coils===1&&t.credit<8&&seineOffer(a)==='open'
  return space(a)>=j.coils&&t.credit+2*j.coils<=8&&(cmd.course!=='chute'||highWater(cutoff))&&
    (cmd.course!=='carry'||!portageLimit(j,highWater(cutoff),k.stores,a.jungle.shellStair?shellStairDry(cutoff):null))
}
export function jungleOrder(w,k,cmd){
  const a=w.interregions
  if(!a?.jungle||cmd.region!==cfg.id)throw Error('The Rainward watershed is unavailable.')
  if(cmd.type==='sedge-fit'){
    if(Object.keys(cmd).length!==3||!Object.hasOwn(sedgePlans,cmd.plan)||!canFitSedge(a.jungle,k.stores))
      throw Error('Sedge House needs its open plot, two stores and one local bast bundle.')
    return {type:'sedge-fit',region:cfg.id,plan:cmd.plan}
  }
  if(cmd.type==='braid'){
    if(Object.keys(cmd).length!==4||cfg.nodes[cmd.site]?.role!=='loom'||!Object.hasOwn(braidOrders,cmd.pattern)||!canWeave(a,k,cmd,w.tide+1))
      throw Error('Choose an available loom with enough bast and stores.')
    return {type:'braid',region:cfg.id,site:cmd.site,pattern:cmd.pattern}
  }
  if(Object.keys(cmd).length!==3||!Object.hasOwn(cfg.courses,cmd.course)||!canShip(a,k,a.traders[k.seat],cmd,w.tide+1))
    throw Error('Check the finished braid, ferry rack space, freight hold, credit space and sailing water.')
  return {type:'braid-ship',region:cfg.id,course:cmd.course}
}
// Heather carries one repair line only when the warned ferry can still use it.
export function leagueRepairOrder(w,k){
  const a=w.interregions,m=a?.jungle,t=a?.traders[k.seat]
  if(m?.leagueService!==1||!m.sedgeFit||!k.npc||k.seat!==4||k.cargo||t?.cargo||(t?.credit??0)>6)return null
  const works=freshetView(w)
  if(!works?.canFile||works.loads!==0||space(a)!==2)return null
  const job=t?.braid,boards=w.tide+(job?1:2)
  const course=highWater(boards)?'chute':'meander'
  const arrival=boards+cfg.courses[course].stops.length
  // Leave time for an ordinary captain to rig the hawser after it arrives.
  if(arrival+2>=works.opens)return null
  if(job){
    const cmd={type:'braid-ship',region:cfg.id,course}
    return canShip(a,k,t,cmd,boards)?cmd:null
  }
  // The fitted Sedge yard sells its third bundle. Two remain for a captain's paired lay.
  const cmd={type:'braid',region:cfg.id,site:'plait',pattern:'quick'}
  return m.fiber.plait===3&&canWeave(a,k,cmd,w.tide+1)?cmd:null
}
function leaguePassage(w){
  const a=w.interregions,t=w.kingdoms[4]?.npc&&a.traders[4]
  if(a.jungle.leagueService!==1||!t)return null
  const load=t.cargo,r=t.reedReceipt
  if(load?.region===cfg.id)return {source:load.source,course:load.course,at:load.at,step:load.step,eta:w.tide+cfg.courses[load.course].stops.length-load.step}
  if(r?.result==='delivered'&&r.tide===w.tide)return {source:r.source,course:r.course,at:'winch',delivered:w.tide}
  return null
}
export function jungleView(w){
  const a=w.interregions,m=a.jungle,cutoff=w.tide+1
  const passages=sillPassages(cutoff)
  const seine=seineOffer(a)
  const packet=leaguePassage(w)
  return {...(m.shellStair?{shellStair:true}:{}),...(packet?{packet}:{}),...(seine?{seine,worked:a.fishery.seineWorked??null}:{}),...(Object.hasOwn(m,'sedgeFit')?{sedgeFit:m.sedgeFit}:{}),passages,fiber:{...m.fiber},available:Object.fromEntries(Object.keys(m.fiber).map(site=>[site,!busy(a,site,cutoff)&&traders(a).filter(t=>t.braid?.site===site).length<2])),
    rack:m.rack,space:space(a),delivered:m.delivered,used:m.used,high:highWater(w.tide),chute:highWater(cutoff),
    nextFlood:passages.chute.boards}
}
export function settleJungle(w,crowns,tide){
  const a=w.interregions,m=a?.jungle;if(!m)return
  for(const id of Object.keys(m.fiber)){const n=cfg.nodes[id];if(tide%n.cycle===n.phase)m.fiber[id]=Math.min(3,m.fiber[id]+1)}
  for(const t of traders(a))if(t.braid&&tide>t.braid.expires){
    const j=t.braid;m.fiber[j.site]=Math.min(3,m.fiber[j.site]+j.coils)
    t.reedReceipt={result:'reclaimed',tide};delete t.braid
  }
  const rank=k=>(k.seat-m.last-1+w.kingdoms.length)%w.kingdoms.length
  const seats=[...crowns].sort((x,y)=>rank(x)-rank(y))
  // Work booked for this cutoff was quoted against the previously settled building.
  const openingFit=m.sedgeFit
  for(const k of seats){
    const cmd=k.order,filed=['braid','braid-ship','sedge-fit'].includes(cmd?.type)
    if(filed)k.order=null
    let t=a.traders[k.seat]
    const load=t?.cargo
    if(load?.region===cfg.id){
      const route=cfg.courses[load.course]
      load.at=route.stops[load.step++]
      if(load.step===route.stops.length){
        if(load.course==='seine'){
          // The two frames share fishing turns. Preserve the order of every waiting pitch crew.
          const fishery=a.fishery
          fishery.reedNet=fishery.seineJustWorked&&fishery.nets.length?1:0
          fishery.nets.splice(fishery.reedNet,0,k.seat)
          a.winter.nets++;t.credit++
        }else{
          m.rack+=load.coils;m.delivered+=load.coils;t.credit+=2*load.coils
        }
        t.cargo=null
        t.reedReceipt={result:'delivered',tide,course:load.course,source:load.source,coils:load.coils,...(load.course==='seine'?{amount:1}:{})}
      }
    }
    if(!filed)continue
    t??=(a.traders[k.seat]={credit:0,cargo:null,receipt:null})
    retainDelivery(t,t.reedReceipt)
    if(cmd.type==='sedge-fit'&&canFitSedge(m,k.stores)){
      k.stores-=sedgeCost.stores;m.fiber.plait-=sedgeCost.bast;m.sedgeFit=cmd.plan;m.last=k.seat
      t.reedReceipt={result:'fitted',site:'plait',plan:cmd.plan,tide}
    }else if(cmd.type==='braid'&&canWeave(a,k,cmd,tide)){
      const spec=braidOrders[cmd.pattern],dates=braidDates(cmd.site,cmd.pattern,openingFit,tide)
      k.stores-=spec.cost;m.fiber[cmd.site]-=spec.coils;m.last=k.seat
      t.braid={site:cmd.site,pattern:cmd.pattern,coils:spec.coils,...dates};t.reedReceipt={result:'commissioned',tide}
    }else if(cmd.type==='braid-ship'&&canShip(a,k,t,cmd,tide)){
      const j=t.braid,embark=cfg.courses[cmd.course].embark??j.site
      if(cmd.course==='carry')k.stores--
      if(cmd.course==='seine')a.markets.ochre.till--
      t.cargo={region:cfg.id,good:'raincord',source:j.site,course:cmd.course,coils:j.coils,at:embark,step:0}
      delete t.braid;t.reedReceipt={result:'loaded',tide};m.last=k.seat
    }else t.reedReceipt={result:'missed',tide}
  }
}

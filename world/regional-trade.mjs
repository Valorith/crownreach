import {tradeCreditLimit as capacity,regionalCatalog,wellPlans,wellBlueprint,wellCost,reedbankWard,wardPlans,wardPermit,producers,arrival,dustAt,passageClosed,towpathPhase,canCallForTow} from './regional-catalog.js'

import {forecast} from './weather.mjs'
import {greatSites} from '../public/great-chart.js'
import {openFishery,berthView,useLot} from './fishery.mjs'
import {extendRainward,jungleView,settleJungle} from './jungle-economy.mjs'
import {extendWinter,winterView,settleWinter} from './winter-economy.mjs'
export function openWinterRoads(w){
  const opened=openRegionalRoads(w)
  return extendWinter(w)||opened
}
export function openJungleRoads(w){
  const opened=openWinterRoads(w)
  return extendRainward(w)||opened
}
export function openAtlas(w){
  const newMarch=!w.interregions
  const opened=openJungleRoads(w)
  const newFishery=openFishery(w)
  if(newMarch&&newFishery){
    Object.assign(w.interregions.markets.ochre,{wellWorks:null,shedBay:true,shoreHarvest:null,highWalk:true})
    w.interregions.winter.panLift.wellCart=true
    w.interregions.jungle.shellStair=true
  }
  return newFishery||opened
}
export function regionalExtension(preset){
  if(preset==='play')return openAtlas
  if(preset==='rainward')return openJungleRoads
  if(preset==='winter')return openWinterRoads
  return preset?openRegionalRoads:null
}
// Only an explicitly activated, world-pinned curing contract can change a pan's goods.
function commission(w){return w.itemEdition&&Object.values(w.itemEdition.items).find(item=>item.trade?.pattern==='ochre-cure')}
function panGood(contract,source){return contract&&contract.trade.supplier===source?contract.id:'salt'}
function saleBid(price,contract,good){return contract&&good===contract.id?Math.min(price,contract.trade.bidLimit):price}

const saltCost=w=>w.itemEdition?.items.salt?.loadCost??2
const mandateLength=6
// A settled salt consignment outfits the bend. Old ledgers have no attributed construction.
function rackCapacity(buyer,market){return buyer.capacity+Number(market.riverLots===2)+(market.uplandRack??0)}
const shoreSurge=tide=>forecast(tide).region===greatSites[reedbankWard.quay].isle
// Only the staffed drying floor moves local gathering onto the tidal beds.
function worksShore(m){return Object.hasOwn(m,'shoreHarvest')&&m.uplandRack>=1}
function shoreReading(m,tide,period){
  if(!worksShore(m))return null
  const next=tide+period-tide%period
  if(next-tide<=4&&shoreSurge(next))return {tide:next,state:m.uplandRack===2?'covered':'exposed'}
  const last=m.shoreHarvest
  return last&&tide-last.tide<=2?last:null
}
function harvestShore(m,fishery,tide,capacity,period){
  const draining=m.shoreHarvest?.state==='draining'&&m.shoreHarvest.tide+1===tide
  if(!draining&&tide%period!==0)return
  if(draining)m.shoreHarvest={tide,state:m.stock<capacity?'dried':'full'}
  if(m.stock>=capacity)return
  if(!draining&&worksShore(m)&&shoreSurge(tide)){
    const sheltered=m.uplandRack===2
    m.shoreHarvest={tide,state:sheltered?'saved':'draining'}
    if(!sheltered)return
  }
  m.stock++;fishery?.salt.push(null)
}
const bid=(cfg,m)=>Math.min(m.till,Math.max(1,cfg.nodes.market.scarceBid-m.stock))
// The inland cutting yields one saleable log raft per announced downstream surge.
const firstWarning=17,notice=4,stormCycle=36,timberBid=3
function canHaul(m,k,trader,use,tide){
  const works=m.towpath
  if(!works||works.used||k.cargo||trader?.cargo)return false
  if(use==='brace')return m.highWalk===true&&tide+1<works.crest&&k.stores>=2
  return tide>=works.crest&&tide+1<works.opens&&k.stores>=1&&
    (use==='repair'||(use==='sale'&&m.till>=timberBid&&(trader?.credit??0)+timberBid<=capacity))
}
export function raiseTowSignal(w,seat){
  const atlas=w.interregions,works=atlas?.markets.ochre?.towpath
  if(!atlas?.fishery||!canCallForTow(works,atlas.traders[seat],w.tide))
    throw Error('Only a barge held at the boom can signal while a repair can still help.')
  works.towSignal=true
}
function settleTowpath(w,m,crowns,tide){
  if(tide>=firstWarning&&(tide-firstWarning)%stormCycle===0&&m.riverLots>=1)
    m.towpath={crest:tide+notice,opens:tide+notice+5,used:null}
  const works=m.towpath
  if(!works)return
  const first=Math.floor((works.crest-firstWarning-notice)/stormCycle)%w.kingdoms.length
  const rank=k=>(k.seat-first+w.kingdoms.length)%w.kingdoms.length
  const bids=crowns.filter(k=>k.order?.type==='river-timber').sort((a,b)=>rank(a)-rank(b))
  for(const k of bids){
    const cmd=k.order;k.order=null
    const traders=w.interregions.traders,t=traders[k.seat]??={credit:0,cargo:null,receipt:null}
    const accepted=cmd.crest===works.crest&&canHaul(m,k,t,cmd.use,tide-1)
    t.timberReceipt={tide,use:cmd.use,accepted}
    if(!accepted)continue
    k.stores-=cmd.use==='brace'?2:1;works.used=cmd.use
    if(cmd.use==='brace')works.opens=works.crest
    else if(cmd.use==='repair')works.opens=tide
    else{m.till-=timberBid;t.credit+=timberBid}
  }
  if(works.towSignal&&(works.used||tide+1>=works.opens))delete works.towSignal
  if(tide>works.crest+5)delete m.towpath
}
export function openRegionalRoads(w){
  if(!w.relief||w.interregions)return false
  w.interregions={revision:1,packetMills:true,opened:w.tide,markets:{},traders:{}}
  for(const [key,region] of Object.entries(regionalCatalog)){
    w.interregions.markets[key]={supply:Object.fromEntries(producers(region).map(p=>[p,1])),stock:0,till:8,cured:0,lastCarrier:-1}
  }
  return true
}
export function regionalOrder(w,k,cmd,limit){
  const cfg=regionalCatalog[cmd.region],m=w.interregions?.markets[cmd.region],trader=w.interregions?.traders[k.seat]
  if(cmd.type==='well-build'){
    if(cmd.region!=='ochre'||!wellBlueprint(m,cmd.plan)||commission(w)||
      Object.keys(cmd).length!==3||k.stores<wellCost||k.cargo||trader?.cargo)
      throw Error('Tamarisk needs the available plot or shed bay, a free crew and two stores.')
    return {type:'well-build',region:'ochre',plan:cmd.plan}
  }
  if(cmd.type==='ward-build'){
    const id=Object.hasOwn(cmd,'structure')?cmd.structure:'reedbank-rack'
    if(!m||!w.interregions?.fishery||cmd.region!=='ochre'||cmd.tile!==reedbankWard.estate||
      Object.keys(cmd).some(key=>!['type','region','tile','level','structure'].includes(key))||!wardPlans(w.itemEdition,m).includes(id)||
      ![1,2].includes(cmd.level)||cmd.level!==wardPermit(m,k,trader))throw Error('This public rack needs a paid delivery per stage, one store and the quoted trade credit.')
    return {type:'ward-build',region:'ochre',tile:reedbankWard.estate,level:cmd.level,...(id==='reedbank-rack'?{}:{structure:id})}
  }
  if(cmd.type==='river-timber'){
    if(cmd.region!=='ochre'||!m||!w.interregions.fishery||Object.keys(cmd).length!==4||
      cmd.crest!==m.towpath?.crest||!canHaul(m,k,trader,cmd.use,w.tide))
      throw Error(cmd.use==='brace'?'Raise the towpath with two stores and a free crew before the final warning tide.':'This timber raft needs an open contract, a free crew and one store.')
    return {type:cmd.type,region:'ochre',crest:cmd.crest,use:cmd.use}
  }
  const contract=commission(w)
  if(!m||!cfg||Object.keys(cmd).some(key=>!['type','region','source','course'].includes(key)&&!(cmd.type==='regional-load'&&key==='good')))throw Error('Unknown regional contract.')
  if(cmd.type==='regional-factor'){
    if(contract)throw Error('The two pans sell different goods. A factor cannot substitute the other load.')
    if(Object.keys(cmd).length!==3||!producers(cfg).includes(cmd.source))throw Error('Choose a salt pan for the factor.')
    if(!trader||trader.credit<1||trader.cargo||k.cargo||trader.factor)throw Error('Hire one factor with earned trade credit between voyages.')
    return {type:'regional-factor',region:cmd.region,source:cmd.source}
  }
  if(cmd.type==='trade-draw'){
    if(Object.keys(cmd).length!==2||!(trader?.credit>0)||k.stores>=limit)throw Error('Drawing a balance needs trading credit and treasury space.')
    return {type:cmd.type,region:cmd.region}
  }
  if(!producers(cfg).includes(cmd.source)||!Object.hasOwn(cfg.courses,cmd.course))throw Error('Choose a posted supplier and route.')
  if(trader?.cargo||k.cargo||!m.supply[cmd.source]||k.stores+(trader?.credit??0)<saltCost(w))throw Error('That load or carrying capacity is unavailable.')
  const good=panGood(contract,cmd.source)
  if((cmd.good??'salt')!==good)throw Error('Review the item offered at this supplier before booking.')
  return {type:'regional-load',region:cmd.region,source:cmd.source,course:cmd.course,...(good==='salt'?{}:{good})}
}
export function regionalView(w,k,limit){
  const atlas=w.interregions
  if(!atlas)return null
  const contract=commission(w)
  return {...(w.itemEdition?{itemEdition:w.itemEdition}:{}),...(atlas.fishery?{fishery:berthView(w,k)}:{}),...(atlas.jungle?{jungle:jungleView(w)}:{}),...(atlas.winter?{winter:winterView(w)}:{}),regions:Object.entries(atlas.markets).map(([key,m])=>{
    const cfg=regionalCatalog[key]
    const river=atlas.fishery&&key==='ochre'?{riverLots:m.riverLots??0,uplandRack:m.uplandRack??0,...(m.wardItem?{wardItem:m.wardItem}:{}),capacity:rackCapacity(cfg.nodes.market,m),...(m.towpath?{
      towpath:{...m.towpath,bid:timberBid,...(m.highWalk?{braceCost:2,canBrace:Boolean(k&&canHaul(m,k,atlas.traders[k.seat],'brace',w.tide))}:{}),canSell:Boolean(k&&canHaul(m,k,atlas.traders[k.seat],'sale',w.tide)),
        canRepair:Boolean(k&&canHaul(m,k,atlas.traders[k.seat],'repair',w.tide))}
    }:{})}:{}
    const shore=shoreReading(m,w.tide,cfg.nodes.market.substitute)
    const price=bid(cfg,m)
    const offers=contract?Object.fromEntries(producers(cfg).map(source=>{
      const good=panGood(contract,source);return [source,{good,price:saleBid(price,contract,good)}]
    })):null
    return {...river,...(Object.hasOwn(m,'shoreHarvest')?{shoreBed:true}:{}),...(shore?{shore}:{}),...(!contract&&Object.hasOwn(m,'wellWorks')?{wellWorks:m.wellWorks&&{...m.wellWorks},...(m.shedBay?{shedBay:true}:{})}:{}),...(offers?{offers}:{}),id:key,stock:m.stock,supply:{...m.supply},price,till:m.till,cured:m.cured,loadCost:saltCost(w),
      courses:Object.fromEntries(Object.keys(cfg.courses).map(c=>[c,arrival(cfg,c,0,w.tide+2,m.towpath)])),
      nextDust:Array.from({length:cfg.weather.cycle},(_,i)=>w.tide+i+1).find(t=>dustAt(cfg,t))}
  }),drawRoom:k?Math.max(0,limit-k.stores):0,own:k?atlas.traders[k.seat]??{credit:0,cargo:null,receipt:null}:null}
}
function loadLot(cfg,m,k,trader,cmd,tide,buyCost,usedFactor=false){
  const credit=Math.min(buyCost,trader.credit)
  trader.credit-=credit;k.stores-=buyCost-credit
  m.supply[cmd.source]--;m.lastCarrier=k.seat
  trader.cargo={region:cmd.region,good:cmd.good??cfg.nodes[cmd.source].good,source:cmd.source,at:cmd.source,course:cmd.course,step:0}
  trader.receipt={result:'loaded',tide,at:cmd.source,...(usedFactor?{factor:true}:{})}
}
export function moveRegionalCargo(w,crowns,tide,limit){
  const buyCost=saltCost(w),contract=commission(w)
  const atlas=w.interregions
  if(!atlas)return
  for(const [key,m] of Object.entries(atlas.markets)){
    const cfg=regionalCatalog[key],buyer=cfg.nodes.market
    if(atlas.fishery&&key==='ochre')settleTowpath(w,m,crowns,tide)
    // Shore salt is slow but local. The smokehouse only earns from fish it actually cures.
    if(tide%buyer.consume===0 && m.stock>0){m.stock--;useLot(atlas.fishery,'salt',tide);m.cured++;m.till=Math.min(12,m.till+3)}
    harvestShore(m,atlas.fishery,tide,rackCapacity(buyer,m),buyer.substitute)
    const works=m.wellWorks
    const pan=cfg.nodes.fennec
    const overflow=works&&!works.held&&!atlas.winter?.panLift?.cartDue&&m.supply.fennec===2&&tide%pan.restock===pan.phase
    for(const id of producers(cfg)){
      const p=cfg.nodes[id]
      if(tide%p.restock===p.phase)m.supply[id]=Math.min(2,m.supply[id]+1)
    }
    if(works){
      const plan=wellPlans[works.plan]
      const room=m.supply[plan.target]<(works.fit==='derrick'?2:1)
      const weather=works.fit==='gallery'||dustAt(cfg,tide)===(plan.window==='dust')
      if(works.held&&room&&weather){
        m.supply[plan.target]++;works.held=false;works.released=tide
      }else if(overflow)works.held=true
    }
    // Rotate the first claim after the last completed loading. Private orders are
    // never published. All arrivals this tide clear at the same opening price.
    const sorted=[...crowns].sort((a,b)=>((a.seat-m.lastCarrier-1+w.kingdoms.length)%w.kingdoms.length)-((b.seat-m.lastCarrier-1+w.kingdoms.length)%w.kingdoms.length))
    // All designs name their intended level. Simultaneous duplicate bids cannot also buy the next roof.
    for(const k of sorted){
      const order=k.order
      if(order?.type!=='ward-build'||order.region!==key)continue
      k.order=null
      const trader=atlas.traders[k.seat]
      const accepted=wardPlans(w.itemEdition,m).includes(order.structure??'reedbank-rack')&&order.level===wardPermit(m,k,trader)
      if(trader)trader.wardReceipt={level:order.level,tide,accepted}
      if(!accepted)continue
      k.stores--;trader.credit-=order.level;m.uplandRack=order.level
      if(order.structure)m.wardItem=order.structure
    }
    const openingBid=bid(cfg,m),missed=[]
    for(const k of sorted){
      const cmd=k.order,ours=['regional-load','trade-draw','regional-factor'].includes(cmd?.type)&&cmd.region===key
      if(ours)k.order=null
      const trader=atlas.traders[k.seat]??(ours?(atlas.traders[k.seat]={credit:0,cargo:null,receipt:null}):null)
      if(!trader)continue
      if(trader.factor&&tide>trader.factor.until)delete trader.factor
      if(ours&&cmd.type==='regional-factor'&&!trader.factor&&!trader.cargo&&!k.cargo&&trader.credit>=1){
        trader.credit--;trader.factor={region:key,source:cmd.source,until:tide+mandateLength}
        trader.receipt={result:'retained',at:cmd.source,tide}
      }
      if(ours&&cmd.type==='trade-draw'){
        const drawn=Math.max(0,Math.min(limit(k),trader.credit+k.stores)-k.stores)
        k.stores+=drawn;trader.credit-=drawn;trader.receipt={result:'drawn',tide,amount:drawn}
      }
      const load=trader.cargo
      if(load&&load.region===key){
        const course=cfg.courses[load.course],at=load.step
        if(load.course==='barge'&&course.stops[at]==='market'&&load.at!=='market'&&towpathPhase(m.towpath,tide)==='broken'){
          trader.receipt={result:'held',reason:'towpath',tide,at:load.at};continue
        }
        if(passageClosed(cfg,course.hazards[at],tide)){trader.receipt={result:'held',tide,at:load.at};continue}
        load.at=course.stops[at];load.step++
        if(load.step<course.stops.length){trader.receipt={result:'moved',tide,at:load.at};continue}
        // A full yard cannot buy another consignment until the smokehouse consumes a load.
        const price=saleBid(openingBid,contract,load.good)
        const reason=m.stock>=rackCapacity(buyer,m)?'yard':m.till<price||price===0?'purse':trader.credit>=capacity?'account':null
        if(reason){load.step--;trader.receipt={result:'waiting',reason,tide,at:load.at};continue}
        const settled=Math.min(price,m.till,capacity-trader.credit)
        m.stock++;atlas.fishery?.salt.push(k.seat);m.till-=settled;trader.credit+=settled;trader.cargo=null
        if(atlas.fishery&&key==='ochre')m.riverLots=Math.min(2,(m.riverLots??0)+1)
        trader.receipt={result:'sold',region:key,good:load.good,tide,at:load.at,source:load.source,course:load.course,amount:settled,price}
        continue
      }
      if(!ours||cmd.type!=='regional-load')continue
      if((cmd.good??'salt')!==panGood(contract,cmd.source)||load||k.cargo||!m.supply[cmd.source]||k.stores+trader.credit<buyCost){
        trader.receipt={result:'unfilled',tide,at:cmd.source}
        const factor=trader.factor
        if(!contract&&!load&&!k.cargo&&!m.supply[cmd.source]&&factor?.region===key&&factor.source!==cmd.source&&k.stores+trader.credit>=buyCost)
          missed.push({k,trader,cmd:{...cmd,source:factor.source}})
        continue
      }
      loadLot(cfg,m,k,trader,cmd,tide,buyCost)
    }
    // A standing agent can buy only surplus left by every ordinary tender at its own pan.
    for(const {k,trader,cmd} of missed){
      if(!m.supply[cmd.source])continue
      loadLot(cfg,m,k,trader,cmd,tide,buyCost,true);delete trader.factor
    }
    for(const k of sorted){
      if(k.order?.type!=='well-build')continue
      const {plan}=k.order;k.order=null
      if(!wellBlueprint(m,plan)||contract||k.stores<wellCost||k.cargo||atlas.traders[k.seat]?.cargo)continue
      k.stores-=wellCost
      if(m.wellWorks){m.wellWorks.fit=plan;m.wellWorks.fitted=tide}
      else m.wellWorks={plan,held:false,built:tide}
    }
  }
  settleWinter(w,crowns,tide)
  settleJungle(w,crowns,tide)
}

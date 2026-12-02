// Local policy study. Counterfactual quotes never file an order or alter a charter.
import {pathToFileURL} from 'node:url'
import {offers as freightOffers} from './coast-competition.mjs'
import {pilotage,pilotOffers} from './relief.mjs'
import {runCoast,pilotTables} from './combined-coast.mjs'

const retainer=6
export const freshTables=[
  {offset:18,late:39,port:20,seed:4649},
  {offset:31,late:27,port:8,seed:7331}
]

function courier(view,ordinary){
  // Earn the proposed price before taking the fastest open relief contract.
  const wallet=view.interregions.own
  const fallback=ordinary?.type==='trade-draw'?null:ordinary
  if(view.me.cargo||wallet.cargo||wallet.braid)return fallback
  if(wallet.credit<retainer){
    const fare=freightOffers(view).find(q=>q.value>0&&q.kind!=='rope')
    return fare?.order??fallback
  }
  const [first]=view.relief.quotes.filter(q=>!q.barred)
    .sort((a,b)=>a.arrival-b.arrival||b.standing-a.standing||a.from-b.from)
  return first?{type:'packet',from:first.from,call:first.call,course:first.course}:fallback
}

function comparePassages(world,view,plan){
  const relief=view.relief,ship=relief.cargo
  const chosen=ship??(plan?.type==='packet'&&relief.quotes.find(q=>q.call===plan.call&&q.from===plan.from&&q.course===plan.course))
  if(!chosen||chosen.barred||view.interregions.own.credit<retainer)return null
  const call=relief.calls.find(c=>c.id===chosen.call)
  if(!ship&&call.expires<=world.tide+1)return null
  const options=relief.quotes.filter(q=>q.call===call.id&&!q.barred)
  const free=Math.min(chosen.arrival,...options.map(q=>q.arrival))
  // Also quote captains who could not legally retain pilots today, so that a
  // missing bond or an empty treasury cannot by itself dismiss the proposal.
  const offers=pilotOffers(world,{...view.me,stores:retainer,reliefStanding:1})
  // A laden ship moves next tide. An unladen captain must first retain pilots,
  // then dispatch; the cargo's first movement is at the third cutoff.
  const first=world.tide+(ship?1:3)
  const choices=ship?[{from:ship.at,course:ship.course}]:options
  let best=null,raw=null
  for(const route of choices){
    const baseline=pilotage(route.from,chosen.port,route.course,first,relief.pilots,world).arrival
    for(const offer of offers){
      const eta=pilotage(route.from,chosen.port,route.course,first,[...relief.pilots,offer],world).arrival
      if(eta>=baseline)continue
      if(!raw||eta<raw.eta)raw={offer,eta}
      if(eta<free&&(!best||eta<best.eta))best={offer,eta}
    }
  }
  return {call:call.id,free,chosen:chosen.arrival,best,raw,bonded:Boolean(relief.standing),
    canPayStores:view.me.stores>=retainer,orderAvailable:!ship||!plan}
}

function account(){
  return {decisions:0,voyages:0,bondedVoyages:0,beatsChosen:0,beatsFree:0,bondedUse:0,creditOnly:0,examples:[]}
}

export function study(table,observe){
  const results={carrier:account(),newcomer:account()},seen=new Map()
  const run=runCoast(table,{replay:true,orderFor:({world,view,role,ordinary,age})=>{
    if(role==='incumbent')return ordinary
    if(role==='carrier'&&age>=55&&age<61)return undefined
    const policy=role==='newcomer'?courier(view,ordinary):ordinary
    const quote=comparePassages(world,view,policy)
    if(!quote)return policy
    observe?.({world,view,role,quote})
    const tally=results[role],key=role+'/'+quote.call
    tally.decisions++
    if(!seen.has(key)){seen.set(key,new Set());tally.voyages++}
    const entry=seen.get(key)
    function count(stat){
      if(entry.has(stat))return
      entry.add(stat)
      tally[stat]++
    }
    if(quote.bonded)count('bondedVoyages')
    if(quote.raw&&quote.raw.eta<quote.chosen)count('beatsChosen')
    if(quote.best&&quote.orderAvailable){
      if(!entry.has('beatsFree')){
        const {offer,eta}=quote.best
        tally.examples.push({at:view.tide,window:offer.tide,leg:offer.leg,free:quote.free,paid:eta,bonded:quote.bonded,stores:view.me.stores})
      }
      count('beatsFree')
      if(quote.bonded){
        count('bondedUse')
        if(!quote.canPayStores)count('creditOnly')
      }
    }
    return policy
  }})
  return {offset:table.offset,returning:results.carrier,late:results.newcomer,full:run.profiles[1].fullWalletAndStores}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  for(const table of process.argv.includes('--holdout')?freshTables:pilotTables)console.log(JSON.stringify(study(table)))
}

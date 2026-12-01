import {pathToFileURL} from 'node:url'
import {greatSites as sites,greatGraph as graph} from '../public/great-chart.js'
import {createCoast,found,chart,setOrders,tick} from './engine.mjs'
import {rivalPacket} from './relief.mjs'
import {defenderBook} from './coast-trials.mjs'

const roles=['rush','compact','trade']
const crop=id=>sites[id].estate || sites[id].kind===5 || [58,65].includes(id)
const scoreRoute=(v,r)=>{
  const adjacent=graph[r.to].filter(id=>v.owners[id]===v.me.seat).length
  return Number(crop(r.to))*5+Number(r.holding==null)*4+Math.min(2,adjacent)+Number(r.to===58)*2
}
function book(v,role){
  const k=v.me, lot=v.relief, opts=v.routes.map(r=>({...r,effort:r.holding==null?1:3}))
    .filter(r=>r.fee+r.effort<=k.stores)
    .sort((a,b)=>scoreRoute(v,b)-scoreRoute(v,a)||a.to-b.to)
  const post=[...v.contacts].filter(c=>k.supplied.includes(c.tile)).sort((a,b)=>b.cut.length-a.cut.length || Number(crop(b.tile))-Number(crop(a.tile)) || a.tile-b.tile)[0]?.tile
  const act={tide:v.tide,policy:role==='compact'?'watch':'harvest',order:null}
  if(role==='compact'&&post!=null)act.watchAt=post
  if(role==='trade'||role==='late'){
    const offers=lot.quotes.filter(q=>!lot.cargo).sort((a,b)=>b.standing-a.standing||a.arrival-b.arrival||a.from-b.from)
    if(offers.length){
      const {from,call,course}=offers[0];act.order={type:'packet',from,call,course};return act
    }
    if(role==='trade'||k.supplied.length)return act
  }
  if(role==='compact'){
    const site=v.houses.sites.find(h=>h.keeper===k.seat)
    if(!site && k.stores>=7 && k.supplied.length>=2){
      const q=v.houses.quotes.filter(q=>q.reach.length).sort((a,b)=>Number(b.kind==='parish')-Number(a.kind==='parish')||b.reach.length-a.reach.length)[0]
      if(q){act.order={type:'build',tile:q.tile};return act}
    }
    if(k.supplied.length>=3)return act
  }
  const r=opts[0]
  if(r){
    act.order={to:r.to,effort:r.effort}
    const t=sites[r.to]
    if((t.port>=0||[3,6].includes(t.kind)||r.to===65)&&t.isle===v.forecast[0].region)act.policy='shelter'
  }
  return act
}
function record(){return {claim:new Set(),legs:new Set(),delivered:0,blocked:0,longest:0,
  houses:0,aid:0,maxLand:0,loss:new Map(),restored:[]}}
export function campaign({rotation=0,offset=0,length=120,blockade=true,setup}={}){
  const w=createCoast(0,true)
  setup?.(w)
  for(let i=0;i<offset;i++)tick(w)
  const parties=new Map(),stats={}
  for(let i=0;i<4;i++){
    const role=roles[(i+rotation)%3],s=found(w,i===3?'Harbourmaster':role)
    if(i<3){parties.set(s,role);stats[role]=record()}
  }
  if(!blockade)for(const s of [3,4])w.kingdoms[s].npc=false
  const totals={neutrals:0,maxBloc:0,raids:0,claims:0,frontierLow:120,blocHeld:0,depotsLost:0}
  const everClaimed=new Set(),owners=w.owners.slice()
  for(let i=0;i<length;i++){
    if(i===16){parties.set(found(w,'Incoming charter',0),'late');stats.late=record()}
    const ships=new Map()
    for(const [s,role] of parties){
      const v=chart(w,s),r=stats[role],cmd=book(v,role)
      // A locked-out merchant has neither a crate underway nor an affordable legal loading option.
      if(!v.relief.cargo&&!v.relief.quotes.length){r.blocked++;r.longest=Math.max(r.longest,r.blocked)}else r.blocked=0
      if(v.relief.cargo)ships.set(s,v.relief.cargo)
      setOrders(w,s,cmd)
    }
    if(!blockade)for(const s of [3,4])setOrders(w,s,rivalPacket(w,w.kingdoms[s],{tide:w.tide,policy:'harvest',order:null}))
    tick(w)
    const events=w.journal.at(-1).events
    for(const e of events){
      const role=parties.get(e.seat),r=stats[role]
      if(e.kind==='raid'&&[3,4].includes(e.seat))totals.raids++
      if(e.kind==='claim'){
        everClaimed.add(e.tile)
        if([3,4].includes(e.seat))totals.claims++
        if(r){r.claim.add(e.tile);if(r.loss.has(e.tile)){r.restored.push(w.tide-r.loss.get(e.tile));r.loss.delete(e.tile)}}
      }
      if(e.kind==='relief'&&r){
        r.delivered++
        const ship=ships.get(e.seat)
        if(ship)r.legs.add(ship.origin+'→'+e.tile+' '+ship.course)
      }
      if(e.kind==='grain-issued'&&e.foreign && parties.has(e.keeper))stats[parties.get(e.keeper)].aid++
      if(e.kind==='house-built'&&parties.has(e.keeper))stats[parties.get(e.keeper)].houses++
    }
    for(const [id,prior] of owners.entries())if(prior!==w.owners[id]){
      if(parties.has(prior))stats[parties.get(prior)].loss.set(id,w.tide)
      owners[id]=w.owners[id]
    }
    const counts=new Map()
    for(const owner of w.owners)counts.set(owner,(counts.get(owner)??0)+1)
    totals.neutrals=counts.get(null);totals.frontierLow=Math.min(totals.frontierLow,totals.neutrals)
    totals.blocHeld=counts.get(3)+counts.get(4);totals.maxBloc=Math.max(totals.maxBloc,totals.blocHeld)
    if(w.owners[65]!==3||w.owners[108]!==4)totals.depotsLost++
    for(const [s,role] of parties){
      const r=stats[role];r.maxLand=Math.max(r.maxLand,counts.get(s)??0)
      r.endLand=counts.get(s)??0
    }
  }
  const result={},affordableFrontier=new Set()
  for(const [s,role] of parties){
    const r=stats[role]
    const v=chart(w,s)
    for(const r of v.routes)if(r.holding==null && r.fee+1<=v.me.stores)affordableFrontier.add(r.to)
    result[role]={endLand:r.endLand,peak:r.maxLand,settled:r.claim.size,delivered:r.delivered,paths:[...r.legs].sort(),longestDry:r.longest,houses:r.houses,aid:r.aid,
      recovered:r.restored.length,worstRecovery:Math.max(0,...r.restored),openLoss:r.loss.size,longestUnrecovered:r.loss.size?Math.max(...[...r.loss.values()].map(t=>w.tide-t)):0,seals:w.kingdoms[s].seals}
  }
  return {rotation,offset,blockade,changedTiles:everClaimed.size,affordableFrontier:affordableFrontier.size,...totals,roles:result}
}
export function summarize(rows){
  const out={}
  for(const role of [...roles,'late']){
    const rs=rows.map(r=>r.roles[role]),sum=key=>rs.reduce((n,r)=>n+r[key],0),max=key=>Math.max(...rs.map(r=>r[key]))
    out[role]={endLand:sum('endLand')/rs.length,peak:max('peak'),settled:sum('settled')/rs.length,deliveries:sum('delivered'),paths:[...new Set(rs.flatMap(r=>r.paths))].sort(),dry:max('longestDry'),recovered:sum('recovered'),longestRecovery:max('worstRecovery'),unrecovered:sum('openLoss'),oldestLoss:max('longestUnrecovered'),builds:sum('houses'),aids:sum('aid')}
  }
  return {tables:rows.length,approachable:[Math.min(...rows.map(r=>r.affordableFrontier)),Math.max(...rows.map(r=>r.affordableFrontier))],frontierLow:Math.min(...rows.map(r=>r.frontierLow)),frontierHigh:Math.max(...rows.map(r=>r.neutrals)),maxBloc:Math.max(...rows.map(r=>r.maxBloc)),raids:rows.reduce((n,r)=>n+r.raids,0),depotLossTides:rows.reduce((n,r)=>n+r.depotsLost,0),roles:out}
}
// Keep the blockade pointed at a valuable harbour after the opening. The other
// captains still draw on the same crops, stores, storms and relief commissions.
export function siege(offset,style){
  const w=createCoast(0,true)
  for(let i=0;i<offset;i++)tick(w)
  const tern=found(w,'Tern'),guild=found(w,'Packet guild'),compact=found(w,'Inland crown')
  let first=null,open=0,longest=0,recovered=0,linked=0,alternate=0,raids=0
  const closures=[]
  for(let age=0;age<120;age++){
    setOrders(w,tern,defenderBook(w,tern,age,style))
    setOrders(w,guild,book(chart(w,guild),'trade'))
    setOrders(w,compact,book(chart(w,compact),'compact'))
    tick(w)
    const supply=chart(w,tern).me.supplied
    raids+=w.journal.at(-1).events.filter(e=>e.kind==='raid'&&e.defender===tern).length
    if(supply.includes(58)){
      first??=w.tide;linked++
      if(!supply.includes(52))alternate++
      if(open){closures.push(open);recovered++;open=0}
    }else if(first!=null){longest=Math.max(longest,++open)}
  }
  return {offset,style,first,linked,viaFerryOnly:alternate,raids,recovered,longest,openAtEnd:open,completedSpells:closures}
}
// Identical applicants start together, at the same quay, with the same treasury.
export function equalGuilds(offset,legacy=false,count=2){
  const w=createCoast(0,true)
  if(legacy)delete w.relief.berths
  for(let i=0;i<4;i++)found(w,'Resident '+i)
  for(let i=0;i<offset;i++)tick(w)
  const peers=Array.from({length:count},(_,i)=>found(w,'Freight charter '+(i+1),0))
  const wins=peers.map(()=>0),delivered=peers.map(()=>0),streak=peers.map(()=>0),worst=peers.map(()=>0),stations=new Set()
  let same=0
  for(let i=0;i<144;i++){
    const orders=peers.map(s=>{
      const v=chart(w,s),b=book(v,'trade')
      setOrders(w,s,b);return b.order
    })
    tick(w)
    if(count===2 && orders[0] && orders[0].call===orders[1]?.call){
      const winner=peers.findIndex(s=>w.kingdoms[s].packetReceipt?.tide===w.tide && w.kingdoms[s].packetReceipt.result==='loaded')
      if(winner>=0){
        same++;wins[winner]++;streak[winner]=0
        worst[1-winner]=Math.max(worst[1-winner],++streak[1-winner])
      }
    }
    for(const e of w.journal.at(-1).events)if(e.kind==='relief'&&peers.includes(e.seat)){
      delivered[peers.indexOf(e.seat)]++;stations.add(e.tile)
    }
  }
  return {offset,same,wins,delivered,worst,stations:[...stations].sort((a,b)=>a-b)}
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const offsets=process.argv.includes('--holdout')?[7,19]:[0,5,13]
  console.log('Depot pressure',JSON.stringify(offsets.flatMap(o=>['direct','relief'].map(s=>siege(o,s)))))
  for(const legacy of [true,false]){
    const label=legacy?'Calendar':'Berth register'
    for(const blockade of [false,true]){
      const setup=legacy?w=>{delete w.relief.berths}:undefined
      const rows=offsets.flatMap(offset=>roles.map((_,rotation)=>campaign({offset,rotation,blockade,setup})))
      console.log(label,blockade?'Blockade':'Staging',JSON.stringify(summarize(rows)))
    }
    console.log(label,'equal charters',JSON.stringify(offsets.map(o=>equalGuilds(o,legacy))))
    if(offsets.includes(0))console.log(label,'six charters, delivered crates',equalGuilds(0,legacy,6).delivered)
  }
}

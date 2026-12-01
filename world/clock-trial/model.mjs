import {createCoast,found,chart,setOrders,tick} from '../engine.mjs'

export const FIRST=4,LAST=8
export const names=['Wren Packet','Ibis Packet']
export const actions=['preflight','scheduled','catchup','finish','retry']
export function makeTrial(now,interval=90000){
  const world=createCoast(now,true)
  // The clock fixture is pinned to the relief charter used for its original hosted run.
  delete world.relief.pilots
  for(let i=0;i<4;i++)found(world,'Fixture harbour '+(i+1))
  const seats=names.map(name=>found(world,name,0))
  const firstDue=now+2*interval
  world.due=firstDue
  return {version:1,world,seats,firstDue,interval,receipts:[],runs:{}}
}
export function brief(doc,index){
  const v=chart(doc.world,doc.seats[index])
  return {name:v.me.name,tide:v.tide,deadline:v.due,done:v.tide===LAST,order:v.me.order,
    cargo:v.relief.cargo,receipt:v.relief.receipt,seals:v.me.seals,stores:v.me.stores,
    quotes:v.relief.quotes.map(({call,course,from,port,arrival})=>({call,course,from,port,arrival}))}
}
export function order(doc,index,input,now){
  if(now>=doc.world.due||doc.world.tide>=LAST)throw Error('The original cutoff has passed.')
  setOrders(doc.world,doc.seats[index],{tide:input.tide,policy:'harvest',order:input.order})
}
export function advance(doc,action,now){
  if(!actions.includes(action))throw Error('Unknown clock permit.')
  if(doc.runs[action])return {...doc.runs[action],replayed:true}
  const start=doc.world.tide,limit=action==='preflight'?0:action==='scheduled'?1:2
  while(doc.world.tide<LAST && doc.world.tide-start<limit && doc.world.due<=now){
    const cutoff=doc.world.due
    tick(doc.world)
    doc.world.due=doc.firstDue+(doc.world.tide-FIRST)*doc.interval
    const entry=doc.world.journal.at(-1)
    doc.receipts.push({tide:entry.tide,cutoff,events:entry.events})
  }
  const result={action,at:now,start,end:doc.world.tide,ticks:doc.world.tide-start,
    behind:doc.world.tide<LAST && doc.world.due<=now}
  doc.runs[action]=result
  return {...result,replayed:false}
}

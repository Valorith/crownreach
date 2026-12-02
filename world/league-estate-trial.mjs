import {createReliefCoast,found,tick,setOrders,chart} from './engine.mjs'
import {openAtlas} from './regional-trade.mjs'
import {defenderBook} from './coast-trials.mjs'

// A real series of paid landings leaves Heather holding Tern and Pearl holding the ferry.
export function ternAtEighteen(legacy=false){
  const w=createReliefCoast(0)
  if(legacy)delete w.coast.estateStewardship
  openAtlas(w)
  const crown=found(w,'Tern Survey')
  while(w.tide<18){
    if(w.tide<6)setOrders(w,crown,{...defenderBook(w,crown,w.tide-4,'direct'),policy:'harvest'})
    tick(w)
  }
  return w
}
export function ternBooking(view){
  const q=view.relief.quotes.find(q=>q.from===36&&!q.barred)
  if(!q)throw Error('No funded passage from Tern at tide '+view.tide)
  return {type:'packet',from:q.from,course:q.course,call:q.call}
}
export function forecastBook({bookAt=20,land=true,load=true,legacy=false}={}){
  const w=ternAtEighteen(legacy),seat=found(w,'Rook Wharf',0,'merchant')
  if(land)setOrders(w,seat,{tide:w.tide,policy:'harvest',order:{to:35,effort:1}})
  while(w.tide<bookAt)tick(w)
  if(load)setOrders(w,seat,{tide:w.tide,policy:'harvest',order:ternBooking(chart(w,seat))})
  tick(w)
  return {w,seat}
}

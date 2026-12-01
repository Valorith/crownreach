import {occupation,holdQuays} from './camp-trial.mjs'
import {chart,found,setOrders,tick} from './engine.mjs'

// The returning carrier earns its stamp through ordinary Meridian deliveries
// before rivals arrive. Every branch begins with these same saved kingdoms.
export function exchangeHarbour(pressureAt,revision=6,trainingCourse='outside',trainingDelay=0){
  const r=occupation({revision,issuer:3,course:trainingCourse,delay:trainingDelay,land:false,until:pressureAt})
  const w=r.w,veteran=r.carriers[0]
  while(w.kingdoms[veteran].cargo){holdQuays(w,1,5);tick(w)}
  const newcomer=found(w,'New independent',0,'merchant')
  const allies=['Cedar','Ochre','Gull'].map(n=>found(w,n,0,'merchant'))
  return {w,veteran,newcomer,allies}
}
export function registerRun(snapshot,{returning=false,policy='slate',rivalExchange=false,course,length=90}={}){
  const {w,veteran,newcomer,allies}=structuredClone(snapshot)
  const independent=returning?veteran:newcomer,start=w.tide
  const freshCalls=new Set(),deliveries=[],awards=[],offers=[]
  while(w.tide<start+length){
    holdQuays(w,1,5)
    const call=w.relief.calls.find(c=>c.camp && c.sponsor===4 && c.carrier==null)
    if(call && !freshCalls.has(call.id)){
      freshCalls.add(call.id);allies.push(found(w,'Relay '+call.id,0,'merchant'))
    }
    for(const s of [independent,...allies]){
      const v=chart(w,s)
      if(v.me.cargo)continue
      const quotes=v.relief.quotes.filter(q=>q.camp && !q.barred && (s!==independent || !course || q.course===course)).sort((a,b)=>a.arrival-b.arrival)
      const choice=s===independent?policy:rivalExchange?'warrant':'slate'
      const slate=quotes.find(q=>q.sponsor===4)
      const q=slate??(choice!=='slate' && quotes.find(q=>q.sponsor===3))
      if(!q)continue
      const use=choice==='warrant' && q.sponsor===4 && q.warrantAvailable && v.relief.exchange.next[4]==='warrant'
      if(s===independent)offers.push({tide:w.tide,sponsor:q.sponsor,warrant:Boolean(use)})
      setOrders(w,s,{tide:w.tide,policy:'shelter',order:{type:'packet',course:q.course,call:q.call,from:q.from,...(use?{warrant:true}:{})}})
    }
    tick(w)
    for(const k of w.kingdoms.filter(Boolean)){
      if(k.cargo?.loaded===w.tide)awards.push({tide:w.tide,seat:k.seat,sponsor:w.relief.calls.find(c=>c.id===k.cargo.call).sponsor,warrant:Boolean(k.cargo.sealed)})
    }
    deliveries.push(...w.journal.at(-1).events.filter(e=>e.kind==='relief' && [61,81].includes(e.tile)).map(e=>({...e,tide:w.tide})))
  }
  return {start,independent,offers,awards,deliveries,own:deliveries.filter(e=>e.seat===independent)}
}

import {createReliefCoast,createCoast,found,routes,setOrders,tick,chart} from './engine.mjs'

function file(w,s,order,policy='shelter',rest={}){
  setOrders(w,s,{tide:w.tide,policy,order,...rest})
}
function land(w,s,tiles,rest={}){
  const v=chart(w,s)
  for(const tile of tiles){
    const r=v.routes.find(x=>x.to===tile),effort=r?.holding==null?1:3
    if(r && r.fee+effort<=v.me.stores){file(w,s,{to:tile,effort},'shelter',rest);return true}
  }
  file(w,s,null,'shelter',rest)
}
export function blockade({paired=false,prepared=false,legacy=false,bothStations=false,revision}={}){
  const w=legacy?createCoast(0,true):createReliefCoast(0),incumbent=found(w,'Hearth Admiralty')
  if(revision!==undefined)w.coast.revision=revision
  const ally=prepared?found(w,'North Sound Guard'):null
  let east=null
  if(bothStations){
    if(!prepared)throw Error('Both defensive stations require a prepared bloc.')
    found(w,'Independent Crown')
    east=found(w,'Reedward Watch')
  }
  while(w.tide<17){
    if(bothStations)land(w,east,[92,93,106,107])
    land(w,incumbent,[9,24,35,36])
    if(prepared)land(w,ally,[28,43,68])
    tick(w)
  }
  const seats=[found(w,'Tern Relief',0,'merchant')]
  if(paired)seats.push(found(w,'Reed Dispatch',0,'merchant'))
  return {w,incumbent,ally,east,seats}
}
export function encounter({articles=true,paired=false,prepared=false,legacy=false,bothStations=false}={}){
  const {w,incumbent,ally,east,seats}=blockade({paired,prepared,legacy,bothStations})
  const neutral=seats.map(s=>routes(w,s).filter(r=>r.holding===null).length)
  const samples=[],actions=[],unaffordable=[]
  for(let i=0;i<seats.length;i++){
    const s=seats[i],q=chart(w,s).relief.quotes.find(q=>q.sponsor===[3,4][i] && q.from===[108,65][i] && q.course==='outside')
    file(w,s,{type:'packet',from:q.from,call:q.call,course:q.course})
  }
  while(w.tide<26){
    if(bothStations){
      if(chart(w,east).me.supplied.includes(107))file(w,east,null,'watch',{watchAt:107})
      else land(w,east,[92,93,106,107])
    }
    land(w,incumbent,[9,24,35,36])
    if(prepared){
      const v=chart(w,ally)
      if(v.me.supplied.includes(68))file(w,ally,null,'watch',{watchAt:68})
      else land(w,ally,[28,43,68])
    }
    if(w.tide>17)for(let i=0;i<seats.length;i++){
      const s=seats[i],v=chart(w,s),offer=v.diplomacy?.offer,tile=[68,107][i]
      if(articles && offer)file(w,s,{type:'articles',service:offer.service,sponsor:offer.sponsor})
      else if(w.owners[tile]!==s){
        const route=v.routes.find(r=>r.to===tile)
        if(!route)continue
        if(land(w,s,[tile]))actions.push([w.tide+1,s,tile])
        else unaffordable.push({tide:w.tide+1,seat:s,tile,stores:v.me.stores,cost:route.fee+(route.holding==null?1:3)})
      }
    }
    tick(w)
    samples.push({tide:w.tide,linked:seats.map((s,i)=>chart(w,s).me.supplied.includes([68,107][i])),owners:[w.owners[68],w.owners[107]],events:w.journal.at(-1).events})
  }
  return {neutral,actions,unaffordable,deliveries:samples.flatMap(x=>x.events).filter(e=>e.kind==='relief'&&seats.includes(e.seat)).length,
    linked:seats.map((_,i)=>samples.filter(x=>x.linked[i]).map(x=>x.tide)),samples,seats,ally,east}
}

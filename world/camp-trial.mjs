import {blockade} from './roadstead-trial.mjs'
import {chart,found,routes,setOrders,shiftMooring,tick} from './engine.mjs'

const file=(w,s,order,policy='shelter',post)=>setOrders(w,s,{tide:w.tide,policy,order,...(post==null?{}:{watchAt:post})})
export function holdQuays(w,ally,east){
  for(const [s,port] of [[ally,65],[east,108]]){
    const v=chart(w,s),r=v.routes.find(r=>r.to===port),holds=v.me.supplied.includes(port)
    file(w,s,r && r.fee+3<=v.me.stores?{to:port,effort:3}:null,holds?'watch':'shelter',holds?port:null)
  }
}
// Replays the 78 settled tides of the original occupation. The original
// merchant still relocates on 51; a separate carrier tests the new job.
export function occupation({revision=5,arrival=23,issuer,course,delay=0,ring=0,churn=false,independentMaySwitch=false,exchangeAtSlate=false,play=true,land=true,until=95}={}){
  const {w,ally,east,seats}=blockade({paired:true,prepared:true,bothStations:true,revision})
  const events=[],jobs=[],carriers=[],samples=[],newBids=new Set()
  for(;w.tide<until;){
    holdQuays(w,ally,east)
    if(w.tide===arrival){
      for(let i=0;i<=ring;i++)carriers.push(found(w,i?'Consort '+i:'Displaced packet',0,'merchant'))
    }
    if(w.tide===51){
      const s=seats[0],port=chart(w,s).moorings.find(p=>p.open>0)
      shiftMooring(w,s,port.home,w.tide)
      const r=routes(w,s).find(r=>r.holding===null)
      file(w,s,{to:r.to,effort:1})
    }
    if(churn && carriers.length){
      const job=w.relief.calls.find(c=>c.camp && c.sponsor===issuer && c.carrier==null)
      if(job && !newBids.has(job.id)){
        newBids.add(job.id)
        carriers.push(found(w,'Fresh consort '+job.id,0,'merchant'))
      }
    }
    for(const s of carriers){
      const v=chart(w,s),offer=v.diplomacy.offer,grant=v.diplomacy.active
      const preferred=independentMaySwitch && s===carriers[0]?undefined:issuer
      const qs=v.relief.quotes.filter(q=>q.camp && !q.barred && w.tide>=v.relief.calls.find(c=>c.id===q.call).issued+delay && (!preferred || preferred===q.sponsor) && (!course || q.course===course))
        .sort((a,b)=>a.arrival-b.arrival || a.sponsor-b.sponsor)
      if(land && offer && !v.me.supplied.length && play){file(w,s,{type:'articles',service:offer.service,sponsor:offer.sponsor});continue}
      if(land && grant && !v.me.supplied.length && play){
        const r=v.routes.find(r=>r.to===grant.tile)
        if(r && r.fee+1<=v.me.stores && r.holding==null){file(w,s,{to:r.to,effort:1});continue}
      }
      if(!v.me.cargo && qs.length){
        const q=qs[0]
        jobs.push({tide:w.tide,seat:s,id:q.call,port:q.port,from:q.from,course:q.course,arrival:q.arrival,wait:q.wait})
        const sealed=exchangeAtSlate && s===carriers[0] && q.sponsor===4 && q.warrantAvailable && v.relief.exchange.next[4]==='warrant'
        if(play)file(w,s,{type:'packet',course:q.course,call:q.call,from:q.from,...(sealed?{warrant:true}:{})})
      }
    }
    tick(w)
    events.push(...w.journal.at(-1).events.map(e=>({...e,tide:w.tide})))
    samples.push({tide:w.tide,ports:[w.owners[65],w.owners[108]],supplied:carriers.map(s=>chart(w,s).me.supplied),
      calls:w.relief.calls.map(c=>c.id),loaded:carriers.filter(s=>w.kingdoms[s].packetReceipt?.result==='loaded' && w.kingdoms[s].packetReceipt.tide===w.tide)})
  }
  return {w,events,jobs,carriers,samples}
}

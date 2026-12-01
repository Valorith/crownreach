import {rainward as cfg,braidOrders} from '/jungle-catalog.js'
const art={
 loom:'<path d="M4 21V5m15 16V4M3 7h18M6 16l11-7m-8 9 10-7"/><path fill="#d8a159" d="m7 5 9-3 2 2-10 3z"/>',
 plait:'<path fill="#9da95b" d="M4 19Q6 4 19 3q-1 13-15 16Z"/><path d="M4 21 16 6m-6 9-1-5m4 2 4-1"/>',
 winch:'<path fill="#ceaa6e" d="m5 17 1-9h12l1 9z"/><path d="M3 18h18M4 7l16-3m-11 5 7 6m-7-3 4 4"/>',
 sill:'<path fill="#8daeb3" d="M3 13q4-4 8 0t10 0v6q-5 3-9 0t-9 0z"/><path d="M9 12V3m-2 3h5m-4 3h3"/>',
 quick:'<path d="m3 17 17-9m-14 4 13-7"/><path fill="#d7a156" d="M3 18q-1-4 3-5t4 2q1 3-4 5z"/>',
 double:'<path d="m2 13 17-9m-15 13 17-9"/><path fill="#d2a45e" d="M2 14q0-4 4-5t4 2q0 3-4 5zm4 4q0-4 4-5t4 2q0 3-4 5z"/>',
 canoe:'<path fill="#ad7452" d="M2 15q10 4 20-3-2 8-14 8z"/><path d="m8 15 7-11m-3 3 4-4"/>'
}
export const reedSign=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+art[k]+'</svg>'
export function jungleDesk(el,{file,pick,plot}){
  el.innerHTML='<div class="jungle-stations"></div><div class="jungle-choices"></div><b class="reed-front"></b><p class="reed-terms"></p><p class="reed-status" role="status"></p><button class="reed-file" type="button"></button>'
  const [nav,choices,front,terms,status,action]=el.children
  let latest,place,pattern='quick',course='chute',cmd,working=false,branch='',navKey=''
  const create=(parent,label,symbol,fn)=>{const b=document.createElement('button');b.type='button';b.innerHTML=reedSign(symbol)+'<span></span>';b.lastChild.textContent=label;b.onclick=fn;parent.append(b);return b}
  action.onclick=async()=>{if(working)return;working=true;action.disabled=true;let error
    try{await file(cmd)}catch(e){error=e.message}finally{working=false;update(latest,place);if(error)status.textContent=error}}
  function update(v,id){
    latest=v;place=id
    const a=v.interregions,m=a?.jungle;if(!m)return
    const me=v.me,t=a.own,j=t?.braid,load=t?.cargo?.region===cfg.id?t.cargo:null,r=t?.reedReceipt
    const filed=['braid','braid-ship'].includes(me?.order?.type),timber=me?.order?.type==='timber'
    const site=cfg.nodes[id],producer=site.role==='loom',atJob=j?.site===id
    const stops=load?[load.source,...(load.course==='chute'?['sill']:[]),...cfg.courses[load.course].stops]:['loom','plait','sill','winch']
    if(stops.join('/')!==navKey){navKey=stops.join('/');nav.replaceChildren()
      for(const s of stops){const b=create(nav,{loom:'Loom',plait:'Sedge',sill:'Gauge',bend:'Bend',winch:'Alder'}[s],art[s]?s:'canoe',()=>pick(s));b.dataset.site=s;b.setAttribute('aria-label','Visit '+cfg.nodes[s].name)}}
    for(const b of nav.children){b.setAttribute('aria-pressed',String(b.dataset.site===id));b.setAttribute('aria-current',load?.at===b.dataset.site?'step':'false')}
    const mode=producer&&!filed&&!load?(atJob?'ship':j?'':'weave'):''
    if(mode!==branch){branch=mode;choices.replaceChildren()
      if(mode)for(const key of mode==='ship'?['chute','meander']:Object.keys(braidOrders)){
        const b=create(choices,'',mode==='ship'?key==='chute'?'sill':'canoe':key,()=>{if(mode==='ship')course=key;else pattern=key;update(latest,place)});b.dataset.key=key
      }}
    for(const b of choices.children){const key=b.dataset.key;b.setAttribute('aria-pressed',String(key===(mode==='ship'?course:pattern)))
      b.lastChild.textContent=mode==='ship'?(key==='chute'?(m.chute?'Flood chute · T'+(v.tide+2):'Chute opens T'+m.nextFlood):'Reed ferries · T'+(v.tide+3)):braidOrders[key].name
      b.disabled=mode==='ship'&&key==='chute'&&!m.chute}
    if(mode==='ship'&&course==='chute'&&!m.chute){course='meander';return update(v,id)}
    choices.hidden=!mode;front.textContent=m.high?'High water at the sill':'Low water · flood T'+m.nextFlood
    const route=load?.course??(me?.order?.type==='braid-ship'?me.order.course:atJob?course:null)
    plot(load?.source??j?.site,route)
    terms.textContent=producer?m.fiber[id]+' bast bundles · '+(atJob?(v.tide<j.ready?'on the frame':'coiled at landing'):m.available[id]?'open next tide':'loom engaged'):
      id==='winch'?m.rack+'/2 hawsers · '+m.used+' used at the ferry':id==='sill'?'High water floats a canoe over the gravel sill.':'The outer channel carries freight at either water level.'
    status.textContent='';action.hidden=false;action.disabled=working||!me
    if(filed||timber&&id==='winch'){cmd=null;action.textContent='Withdraw order';status.textContent='Filed for tide '+(v.tide+1);return}
    if(load){action.hidden=true;status.textContent=load.coils+(load.coils===1?' hawser':' hawsers')+' aboard · '+cfg.nodes[load.at].name;return}
    if(id==='winch'){
      const f=v.freshet;cmd={type:'timber',crest:f?.crest,rig:true};action.textContent=me?.order?'Replace order · twin lift':'Rig twin lift · 3 stores'
      action.hidden=!f?.canFile||!f.rigReady;action.disabled||=(me?.stores??0)<3
      status.textContent=f?.loads===2?'Both timber loads raised · ferry opens T'+f.opens:f?.canFile&&f.rigReady?'One hawser lifts both loads. A single remaining load costs 2 and keeps the line.':r?.result==='delivered'?'Delivered '+r.coils+' · +'+(2*r.coils)+' credit':'A stocked winch can lift two loads during ferry repairs.'
      return
    }
    if(atJob){cmd={type:'braid-ship',region:cfg.id,course};action.textContent=(me?.order?'Replace order · dispatch':'Dispatch')+' · '+j.coils+(j.coils===1?' hawser':' hawsers')
      action.disabled||=j.ready>v.tide+1||Boolean(me?.cargo||t?.cargo)||m.space<j.coils||t.credit+2*j.coils>8
      status.textContent=(v.tide<j.ready?'On loom until T'+j.ready:'Coiled on the landing')+' · collect by T'+j.expires
      if(m.space<j.coils)status.textContent='Alder needs '+j.coils+' open rack spaces.'
      if(t.credit+2*j.coils>8)status.textContent='Draw credit at Galehaven before dispatch.'
      return
    }
    if(producer&&!j){const spec=braidOrders[pattern];cmd={type:'braid',region:cfg.id,site:id,pattern}
      action.textContent=(me?.order?'Replace order · commission':'Commission')+' · '+spec.cost+(spec.cost===1?' store':' stores')
      action.disabled||=!m.available[id]||m.fiber[id]<spec.coils||(me?.stores??0)<spec.cost
      status.textContent=spec.coils+(spec.coils===1?' hawser':' hawsers')+' ready T'+(v.tide+1+spec.tides)+' · 2 credit per delivery coil';return}
    action.hidden=true;if(j)status.textContent='Your commission is at '+cfg.nodes[j.site].name
  }
  return {update}
}

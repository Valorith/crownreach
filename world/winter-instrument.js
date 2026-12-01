import {whiteReach as cfg} from '/winter-catalog.js'
const drawings={
 frost:'<path fill="#a7c5ae" d="m4 16 5-9-1 3 4-7 6 12h-5v5H9v-4z"/><path fill="#e6a448" d="M18 12q6 8 1 8t-1-8z"/>',
 drift:'<path fill="#b48661" d="m2 15 14-7 3 4-14 6zM6 20l13-6 2 3-12 5z"/><path d="m3 6 4-2m1 2 3-2"/>',
 gate:'<path fill="#b9d8d8" d="m2 15 7-11 4 8 3-5 6 11-13 2z"/><path d="m9 4-1 10 4-2"/>',
 runners:'<path d="m2 17 3 3h13l4-4M5 16h13M7 14l-1 4m10-5 1 5"/><path fill="#c78a58" d="m6 13-1-6h10l3 6z"/>',
 cutter:'<path fill="#b26c50" d="M11 3v12h8z"/><path fill="#8daeb1" d="m2 16 20-1-5 6H7z"/>',
 loft:'<path fill="#7c9d83" d="m3 9 16-2-2 13-12-3z"/><path d="m4 10 10 9m-5-10 9 7M7 16l7-8m-2 11 6-8"/>'
}
export const iceSign=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">'+drawings[k]+'</svg>'
export function winterDesk(el,{file,pick,plot}){
  el.innerHTML='<div class="winter-stations"></div><div class="winter-courses"></div><b class="ice-watch"></b><p class="winter-terms"></p><p class="winter-status" role="status"></p><button type="button" class="winter-file"></button>'
  const [stations,lanes,front,terms,status,button]=el.children
  let route='runners',state,station,cmd,busy=false,stationKey=''
  function buttonFor(parent,key,label,fn){
    const b=document.createElement('button');b.type='button';b.innerHTML=iceSign(key)+'<span></span>';b.lastChild.textContent=label;b.onclick=fn;parent.append(b);return b
  }
  const labels={frost:'Cairnwick',drift:'Amber Strand',loft:'Net loft',gate:'Blue Gate',steps:'Steps',skerry:'Skerry'}
  const routes=Object.entries(cfg.courses).map(([key,c])=>[key,buttonFor(lanes,key,c.name,()=>{route=key;update(state,station)})])
  button.onclick=async()=>{if(busy)return;busy=true;button.disabled=true
    let failure
    try{await file(cmd)}catch(e){failure=e.message}finally{busy=false;update(state,station);if(failure)status.textContent=failure}}
  function update(v,id){
    state=v;station=id
    const atlas=v.interregions,m=atlas?.winter;if(!m)return
    const own=atlas.own,load=own?.cargo?.region===cfg.id?own.cargo:null,r=own?.winterReceipt,pending=v.me?.order
    const offer=cfg.courses[route]
    const filed=pending?.type==='winter-run',source=cfg.nodes[id].role==='producer'
    const stops=load?[load.source,...cfg.courses[load.course].stops]:['frost','drift','loft']
    if(stops.join('/')!==stationKey){
      stations.replaceChildren();stationKey=stops.join('/')
      for(const s of stops){const b=buttonFor(stations,drawings[s]?s:'cutter',labels[s],()=>pick(s));b.dataset.site=s;b.setAttribute('aria-label','Visit '+cfg.nodes[s].name)}
    }
    for(const b of stations.children){b.setAttribute('aria-pressed',String(b.dataset.site===id));b.setAttribute('aria-current',load?.at===b.dataset.site?'step':'false')}
    for(const [key,b] of routes){b.lastChild.textContent=cfg.courses[key].name+' · T'+m.courses[key].tide;b.setAttribute('aria-pressed',String(key===route))}
    front.textContent=(m.hard?'Firm ice · breaks T':'Open lead · freezes T')+m.changes
    lanes.hidden=!source||Boolean(load||filed)
    plot(load?.source??(filed?pending.source:source?id:null),load?.course??(filed?pending.course:route))
    if(source){terms.textContent=m.stock[id]+(m.stock[id]===1?' pitch keg':' pitch kegs')+' · '+m.berths+(m.berths===1?' loft berth':' loft berths')
      if(!m.stock[id])terms.textContent+=' · refill T'+m.gathering[id]
      front.title=id==='frost'?'The pine yard renders a keg every four tides.':'The strand crew recovers resin on two breakup tides in nine.'
    }else if(id==='loft'){terms.textContent=m.pitch+(m.pitch===1?' keg':' kegs')+' · '+m.nets+(m.nets===1?' tarred net':' tarred nets')+' · '+m.extraCatch+' extra smoked catch';front.title='The loft dresses two nets per keg on even tides. One net and one Galehaven salt can land an extra catch.'}
    else{terms.textContent=id==='gate'?'The runners cross only on firm ice.':'A lee anchorage stays open through breakup.';front.title=terms.textContent}
    status.textContent=load?(r?.result==='held'?'Holding for ice at ':'Pitch at ')+cfg.nodes[load.at].name:
      filed?'Run filed · tide '+(v.tide+1):r?.result==='delivered'&&!source?'Delivered · +'+r.amount+(r.amount===1?' credit':' credits'):r?.result==='missed'&&v.tide===r.tide?'Berth or keg taken · no charge':
      source?(route==='runners'?'Outfit your sled · 2 credits on delivery':'Work the mail cutter · 1 credit on delivery'):id==='loft'?'One keg dresses two fishing nets.':''
    button.hidden=!filed&&(!source||Boolean(load));button.disabled=busy||!v.me
    if(filed){cmd=null;button.textContent='Withdraw pitch run'}
    else{cmd={type:'winter-run',region:cfg.id,source:id,course:route};button.textContent=pending?'Replace order · haul pitch':offer.provisions?'Haul pitch · 1 provision':'Haul pitch · crew berth'
      if(source&&!load&&own?.cargo)status.textContent='Your freight space is carrying another load.'
      else if(source&&!load&&v.me&&v.me.stores<offer.provisions)status.textContent='No sled provision. The lee cutter offers a crew berth.'
      else if(source&&!pending&&!load&&(own?.credit??0)+offer.fee>8)status.textContent='Draw trade credit at Galehaven to make room for the fee.'
      button.disabled||=!m.stock[id]||!m.berths||Boolean(own?.cargo||v.me?.cargo)||(v.me?.stores??0)<offer.provisions||m.purse<offer.fee||(own?.credit??0)+offer.fee>8}
  }
  return {update}
}

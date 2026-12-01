export const berthIcon='<svg viewBox="0 0 30 28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path fill="#d0a359" d="m3 20 13-5 11 3-14 6z"/><path d="M6 21v4m15-6v5M10 19V3"/><path fill="#77a498" d="m10 4 13 1-3 3 2 4-12-2z"/><path d="m4 26 6-2 5 2 6-2"/></svg>'
export function leads(v){
  const a=v.interregions,k=v.me,f=a?.fishery,t=a?.own
  if(!f||!k)return []
  const choices=[],affordable=v.routes.filter(r=>r.fee+1<=k.stores)
  const route=affordable.find(r=>r.to===f.tile&&f.berth?.seat===k.seat)??affordable.find(r=>r.holding==null)??affordable[0]
  if(route)choices.push({tile:route.to,kind:'land',title:route.fishery?'Land at Marsh Fell':'Scout a landing',hint:(route.fee+1)+' stores for one crew'})
  const cargo=t?.cargo
  if(f.canFile||k.order?.type==='loft-berth'||f.berth?.seat===k.seat||f.stamp){
    choices.push({site:'loft',kind:'berth',title:f.berth?.seat===k.seat?'Your working berth':'Visit the working berth',hint:f.stamp?'Fishery stamp earned T'+f.stamp.tide:'Landing and supply at Marsh Fell'})
  }else if(cargo){choices.push({site:cargo.at,kind:'trade',title:'Find your freight',hint:{white:'Rimepine pitch',ochre:'Rose salt',rainward:'Raincord'}[cargo.region]})}
  else if(t?.braid){choices.push({site:t.braid.site,kind:'trade',title:'Visit your loom',hint:'Collect by T'+t.braid.expires})}
  else if(!k.cargo){
    const m=a.regions.find(x=>x.id==='ochre'),source=m&&Object.keys(m.supply).sort((a,b)=>m.supply[b]-m.supply[a])[0]
    const funded=k.stores+(t?.credit??0)>=2
    if(source&&m.supply[source]&&funded&&m.stock<4&&m.price>0&&(t?.credit??0)<8)choices.push({site:source,kind:'trade',title:'Carry rose salt',hint:'Galehaven bids '+m.price+' · 2 to load · stamp when smoked'})
    else if(a.winter.berths&&(t?.credit??0)<8&&a.winter.purse>=1){
      const site=['drift','frost'].find(s=>a.winter.stock[s]>0)
      if(site)choices.push({site,kind:'trade',title:'Crew the pitch cutter',hint:'1 credit on delivery · stamp when a net fishes'})
    }
  }
  return choices
}
export function berthSlip(el,{file,land}){
  el.innerHTML='<b class="loft-title">'+berthIcon+'<span>Fishworkers’ berth</span></b><p></p><small></small><button type="button"></button>'
  const [,status,detail,action]=el.children
  let working=false,latest
  function update(v){
    latest=v;const f=v.interregions?.fishery;if(!f)return
    const k=v.me,t=v.interregions.own,b=f.berth,ours=b&&b.seat===k?.seat,pending=k?.order?.type==='loft-berth'
    status.textContent=b?(v.kingdoms[b.seat]?.name??'Chartered crew')+' · changes T'+b.until:'Open for the next tide'
    const lost=t?.berthNotice?.accepted===false&&t.berthNotice.tide===v.tide
    detail.textContent=pending?'Application filed. Only the winning crew pays.':ours?'Marsh Fell can be taken and supplied from this pier.':
      lost?'Another crew won. You kept your stamp and credit.':f.stamp?'Stamped for '+(f.stamp.kind==='salt'?'salt smoked':'a net fished')+' · valid through T'+f.stamp.expires:
      'Supply salt that gets smoked or pitch used in a fishing net. A stamp and 1 credit buy four tides of access.'
    const plot=ours&&!f.canFile&&land&&v.routes.some(r=>r.to===f.tile&&r.fee+1<=k.stores)
    action.hidden=!plot&&!f.canFile&&!pending;action.disabled=working
    action.textContent=pending?'Withdraw application':plot?'Plot Marsh Fell':(k?.order?'Replace order · apply':'Apply for berth')+' · 1 credit'
    action.onclick=async()=>{if(working)return;if(plot&&!pending){land(f.tile);return}
      working=true;action.disabled=true;try{await file(pending?null:{type:'loft-berth'})}catch(e){detail.textContent=e.message;return}finally{working=false;action.disabled=false}update(latest)}
  }
  return {update}
}

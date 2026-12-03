import {cordOutlets} from './cord-outlets.js'
import {rainward} from './jungle-catalog.js'
import {markSvg,supplyRow} from './item-marks.js'

export function paintRepairRack(row,jungle,mark){
  const inbound=2-jungle.space-jungle.rack
  const signature=[jungle.rack,inbound,mark].join('/')
  if(row.dataset.rack===signature&&row.querySelector('.rack-bays'))return
  row.dataset.rack=signature;row.setAttribute('role','group')
  const bays=document.createElement('span');bays.className='rack-bays'
  for(let i=0;i<2;i++){
    const state=i<jungle.rack?'stock':i<jungle.rack+inbound?'due':'free'
    const label={stock:'On rack',due:'Inbound',free:'Free'}[state],bay=document.createElement('span')
    bay.dataset.bay=state
    if(state!=='free')bay.innerHTML=markSvg(mark)
    else{const vacancy=document.createElement('i');vacancy.setAttribute('aria-hidden','true');bay.append(vacancy)}
    bay.append(document.createTextNode(label));bays.append(bay)
  }
  row.replaceChildren(document.createTextNode('Public repair rack'),bays)
  row.setAttribute('aria-label','Public repair rack: '+jungle.rack+' delivered, '+inbound+' reserved in transit, '+jungle.space+' free')
}
export function coilParcel(v,id){
  const a=v.interregions,own=a?.own,job=own?.braid,load=own?.cargo
  const item=a?.itemEdition?.items?.raincord
  const label=item?.label??'Crownleaf hawser',icon=item?.icon??'coil'
  if(load?.region==='rainward'&&load.at===id){
    const course=rainward.courses[load.course],destination=course.stops.at(-1),end=destination==='loft'?'Marsh Net Loft':'Alder Rope Stage'
    return {kind:'cargo',destination,arrival:v.tide+course.stops.length-load.step,label,icon,count:load.coils,line:'In your hold',note:course.name+' → '+end+' · T'+(v.tide+course.stops.length-load.step)+(load.course==='seine'?' · Net frame reserved':' · Alder rack reserved')}
  }
  if(!job||job.site!==id)return null
  const filed=v.me?.order?.type==='braid-ship',outlets=filed?null:cordOutlets(v,{includeSingleOutlet:true})
  return {kind:'commission',label,icon,count:job.coils,line:filed?'Your booking · awaits pickup T'+(v.tide+1):v.tide<job.ready?'Your loom · ready T'+job.ready:'Your landing · collect by T'+job.expires,
    stock:a.jungle.fiber[id],note:filed?'Dispatch filed · pickup T'+(v.tide+1):outlets?'':'Freight hold occupied',ends:outlets?.ends}
}

export function loomManifest(el,ticket,showCourse,visit){
  const rail=document.createElement('section')
  rail.className='loom-manifest';rail.hidden=true
  rail.setAttribute('aria-label','Your consignment')
  rail.innerHTML='<button type="button" class="parcel-inspect"><i></i><span><b></b><small></small></span><strong></strong></button><div class="parcel-tray" hidden><p></p><div class="parcel-outlets"></div></div>'
  el.prepend(rail)
  const [inspect,tray]=rail.children,[mark,caption,quantity]=inspect.children,[note,slots]=tray.children
  const landing=document.createElement('button')
  landing.type='button';landing.className='parcel-landing';landing.hidden=true
  landing.innerHTML=markSvg('net')+'<span>Visit Marsh Net Loft</span><strong></strong>'
  function visitLanding(id,event){
    const ledger=el.closest('#jungle-ledger')
    visit(id)
    if(event.detail===0){
      const heading=ledger?(id==='loft'?document.getElementById('winter-ledger'):ledger).querySelector('h3'):document.getElementById('deck-name')
      if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
    }
  }
  landing.onclick=e=>{if(parcel?.destination==='loft')visitLanding(parcel.destination,e)}
  const rack=document.createElement('button')
  rack.type='button';rack.className='parcel-rack';rack.textContent='Inspect Alder repair rack'
  rack.onclick=e=>visitLanding('winch',e)
  tray.append(landing,rack)
  const offers=new Map()
  let latest,parcel,place,open=false
  function expand(on){
    open=on;tray.hidden=!on;el.toggleAttribute('data-open-parcel',on)
    inspect.setAttribute('aria-expanded',String(on))
  }
  inspect.onclick=()=>expand(!open)
  rail.onkeydown=e=>{if(e.key==='Escape'&&open){e.preventDefault();e.stopPropagation();expand(false);inspect.focus({preventScroll:true})}}
  for(const [id,label,icon] of [['winch','Alder Rope Stage','coil'],['loft','Marsh Net Loft','net']]){
    const b=document.createElement('button')
    b.type='button';b.dataset.outlet=id
    b.innerHTML=markSvg(icon)+'<span><b></b><small></small></span><strong></strong>'
    b.querySelector('b').textContent=label
    b.onclick=()=>{
      const quote=parcel?.ends?.[id]
      if(!quote||quote.reason)return
      showCourse(quote.course)
      ticket.review(latest,{type:'braid-ship',region:'rainward',course:quote.course},b,inspect)
    }
    slots.append(b);offers.set(id,b)
  }
  function update(v,id){
    const next=coilParcel(v,id)
    if(id!==place||next?.kind!==parcel?.kind||(parcel?.ends&&!next?.ends))expand(false)
    place=id;latest=v;parcel=next
    rail.hidden=!parcel
    if(parcel)rail.dataset.parcel=parcel.kind==='cargo'?'aboard':v.me?.order?.type==='braid-ship'?'filed':v.tide<v.interregions.own.braid.ready?'working':'ready'
    else delete rail.dataset.parcel
    el.toggleAttribute('data-has-parcel',Boolean(parcel))
    if(!parcel)return
    landing.hidden=parcel.destination!=='loft'
    if(!landing.hidden){
      landing.lastChild.textContent='T'+parcel.arrival
      landing.setAttribute('aria-label','Visit Marsh Net Loft, cargo due tide '+parcel.arrival)
    }
    rack.hidden=parcel.kind!=='cargo'
    if(!rack.hidden)rack.textContent='Inspect Alder repair rack · '+v.interregions.jungle.space+' free'
    if(mark.dataset.id!==parcel.icon){mark.innerHTML=markSvg(parcel.icon);mark.dataset.id=parcel.icon}
    caption.firstChild.textContent=parcel.label
    caption.lastChild.textContent=parcel.line;quantity.textContent='×'+parcel.count
    inspect.setAttribute('aria-label','Inspect '+parcel.count+' × '+parcel.label+' · '+parcel.line)
    if(parcel.stock==null)note.textContent=parcel.destination==='loft'?'Marsh net boat · Net frame reserved':parcel.note
    else{
      const parts=[['bast','Workshop stock · '+parcel.stock+' raw bast']]
      if(parcel.note)parts.push([null,parcel.note])
      supplyRow(note,parts)
    }
    for(const [key,b] of offers){
      const q=parcel.ends?.[key];b.hidden=!q
      if(!q)continue
      if(key==='winch'&&b.firstElementChild.dataset.mark!==parcel.icon)b.firstElementChild.outerHTML=markSvg(parcel.icon)
      b.disabled=Boolean(q.reason)
      b.querySelector('small').textContent=q.reason||(key==='winch'?rainward.courses[q.course].name:'Net boat')+' · T'+q.arrival
      b.lastChild.textContent='+'+q.pay+' cr'
      b.setAttribute('aria-label',b.querySelector('b').textContent+' · '+(q.reason||'review '+q.pay+(q.pay===1?' credit':' credits')+', arrival tide '+q.arrival))
    }
  }
  expand(false)
  return {update,close:()=>expand(false)}
}

import {cordOutlets} from './cord-outlets.js'
import {rainward} from './jungle-catalog.js'
import {markSvg} from './item-marks.js'

export function coilParcel(v,id){
  const a=v.interregions,own=a?.own,job=own?.braid,load=own?.cargo
  const item=a?.itemEdition?.items?.raincord
  const label=item?.label??'Crownleaf hawser',icon=item?.icon??'coil'
  if(load?.region==='rainward'&&load.at===id){
    const course=rainward.courses[load.course],end=course.stops.at(-1)==='loft'?'Marsh Net Loft':'Alder Rope Stage'
    return {kind:'cargo',label,icon,count:load.coils,line:'In your hold',note:course.name+' → '+end+' · T'+(v.tide+course.stops.length-load.step)}
  }
  if(!job||job.site!==id)return null
  const filed=v.me?.order?.type==='braid-ship',outlets=filed?null:cordOutlets(v,{includeSingleOutlet:true})
  return {kind:'commission',label,icon,count:job.coils,line:v.tide<job.ready?'Your loom · ready T'+job.ready:'Your landing · collect by T'+job.expires,
    stock:a.jungle.fiber[id],note:filed?'Dispatch filed · pickup T'+(v.tide+1):outlets?'':'Freight hold occupied',ends:outlets?.ends}
}

export function loomManifest(el,ticket,showCourse){
  const rail=document.createElement('section')
  rail.className='loom-manifest';rail.hidden=true
  rail.setAttribute('aria-label','Your consignment')
  rail.innerHTML='<button type="button" class="parcel-inspect"><i></i><span><b></b><small></small></span><strong></strong></button><div class="parcel-tray" hidden><p></p><div class="parcel-outlets"></div></div>'
  el.prepend(rail)
  const [inspect,tray]=rail.children,[mark,caption,quantity]=inspect.children,[note,slots]=tray.children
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
    rail.hidden=!parcel;el.toggleAttribute('data-has-parcel',Boolean(parcel))
    if(!parcel)return
    if(mark.dataset.id!==parcel.icon){mark.innerHTML=markSvg(parcel.icon);mark.dataset.id=parcel.icon}
    caption.firstChild.textContent=parcel.label
    caption.lastChild.textContent=parcel.line;quantity.textContent='×'+parcel.count
    inspect.setAttribute('aria-label','Inspect '+parcel.count+' × '+parcel.label+' · '+parcel.line)
    const stock=parcel.stock==null?'':'Workshop stock · '+parcel.stock+' bast'
    note.textContent=[stock,parcel.note].filter(Boolean).join(' / ')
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

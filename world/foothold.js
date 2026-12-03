import {bookingTerms} from './booking-terms.js'
import {braidDates,braidOrders,rainward} from './jungle-catalog.js'
import {whiteReach} from './winter-catalog.js'
import {supplyRow} from './item-marks.js'

export const berthIcon='<svg viewBox="0 0 30 28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path fill="#d0a359" d="m3 20 13-5 11 3-14 6z"/><path d="M6 21v4m15-6v5M10 19V3"/><path fill="#77a498" d="m10 4 13 1-3 3 2 4-12-2z"/><path d="m4 26 6-2 5 2 6-2"/></svg>'
export function landingTerms(r,stores){
  const loss=r.approach?.loss??0,min=(r.holding==null?1:2)+loss
  const crew=Math.max(1,Math.min(3,stores-r.fee,r.holding==null?min:3))
  return {min,crew,cost:r.fee+crew,viable:crew>=min&&stores>=r.fee+crew}
}
export function cutOffFareNote(view){
  const {me,owners}=view
  const held=owners.filter(owner=>owner===me.seat).length
  const cut=held-me.supplied.length
  if(cut<=0)return ''
  const parcels=cut===1?'1 holding cut off':cut+' holdings cut off'
  return ' '+parcels+(me.burden?' · fare includes '+me.burden+' upkeep.':' · no upkeep due.')
}
export function leads(v,name=id=>'Tile '+id){
  const a=v.interregions,k=v.me,f=a?.fishery,t=a?.own
  if(!f||!k)return []
  const choices=[],affordable=v.routes.filter(r=>landingTerms(r,k.stores).viable)
  const route=affordable.find(r=>r.to===f.tile&&f.berth?.seat===k.seat)??affordable.find(r=>r.holding==null)??affordable[0]
  function landing(r){
    const {crew,cost}=landingTerms(r,k.stores)
    const title=r.fishery?'Land at Marsh Fell':r.holding==null?'Scout a landing':'Challenge '+(r.approach?.name??'a holding')
    choices.push({tile:r.to,kind:'land',title,hint:cost+' stores · '+crew+' crew'})
  }
  const onReach=affordable.filter(r=>r.approach?.lane)
  for(const lane of ['river','ridge','mill']){
    const r=onReach.filter(r=>r.approach.lane===lane).sort((a,b)=>b.approach.step-a.approach.step)[0]
    if(!r)continue
    const terms=landingTerms(r,k.stores),label={river:'River road',ridge:'High road',mill:'Mill landing'}[lane]
    const remaining=(lane==='ridge'?5:3)-r.approach.step
    const distance=remaining>0?' · '+remaining+' more to mill':''
    choices.push({tile:r.to,kind:'land',title:(r.viaPool?'Cable ferry':label)+' · '+r.approach.name,hint:terms.cost+' stores · '+(r.approach.loss?'surge costs 1 crew':lane==='ridge'?'sheltered':'open this tide')+distance})
  }
  if(route&&!onReach.length){
    landing(route)
    if(route.holding!=null){
      const alternative=affordable.find(r=>r.to!==route.to)
      if(alternative)landing(alternative)
    }
  }
  const exposedPosts=v.contacts?.filter(c=>k.supplied.includes(c.tile)&&c.approaches.some(p=>p.earliest<=v.tide+2))??[]
  const fork=v.coast?.chart==='merehaven-v1'&&exposedPosts.find(c=>c.tile>=120&&c.cut.some(id=>id>=120))
  const risk=fork||exposedPosts[0]
  const gained=v.journal?.at(-1)?.events.find(e=>e.kind==='claim'&&e.seat===k.seat&&k.supplied.includes(e.tile))
  if(risk||gained){
    const tile=risk?.tile??gained.tile
    choices.push({tile,kind:'watch',title:risk?'Inspect the watch':'Inspect your foothold',hint:fork?name(tile)+' · supplies '+fork.cut.length+' beyond':name(tile)+' · '+(risk?'one watch station':'newly supplied')})
  }
  const bank=v.millpool?.banks.find(id=>k.supplied.includes(id))
  if(bank!=null)choices.push({tile:bank,kind:'berth',title:'Millpool ferry',hint:v.millpool.built==null?'Survey a public cable crossing':v.millpool.open?'Passage open next tide':'Surge · cable closed next tide'})
  let payingSalt=false
  const cargo=t?.cargo
  if(f.canFile||k.order?.type==='loft-berth'||f.berth?.seat===k.seat||f.stamp){
    const ours=f.berth?.seat===k.seat
    let hint='Landing and supply at Marsh Fell'
    if(!ours&&f.stamp){
      if(f.canFile)hint='Apply for tide '+(v.tide+1)+' · 1 credit'
      else if(f.berth&&f.stamp.expires<f.berth.until)hint='Fresh stamp needed for tide '+f.berth.until
      else if(f.berth)hint='Applications T'+(f.berth.until-1)+' · 1 credit'
      else hint='Earn 1 trade credit to apply'
    }
    choices.push({site:'loft',kind:'berth',title:ours?'Your working berth':'Visit the working berth',hint})
    if((f.canFile&&!t?.braid)||k.order?.type==='loft-berth')return choices
  }
  if(cargo){choices.push({site:cargo.at,kind:'trade',title:'Find your freight',hint:a.itemEdition?.items[cargo.good]?.label??{white:'Rimepine pitch',ochre:'Rose salt',rainward:'Raincord'}[cargo.region]})}
  else if(!k.cargo){
    if(t?.braid){
      const job=t.braid
      // The reed ferries can always sail to Alder. A single coil may also fit the Marsh frame.
      const stranded=!v.settling&&job.ready<=v.tide+1&&['meander','seine'].every(course=>
        !bookingTerms(v,{type:'braid-ship',region:'rainward',course})?.available)
      const outlet=job.coils>1&&a.jungle.space<job.coils?(a.jungle.space?'Alder has one space':'Alder rack full'):'no dispatch'
      choices.push({site:job.site,kind:'trade',title:'Visit your loom',mark:a.itemEdition?.items.raincord?.icon??'coil',
        hint:(stranded?job.coils+(job.coils===1?' coil ashore':' coils ashore')+' · '+outlet+' · by T':'Collect by T')+job.expires})
      if(!stranded||k.order)return choices
    }
    const m=a.regions.find(x=>x.id==='ochre'),source=m&&Object.keys(m.supply).sort((a,b)=>m.supply[b]-m.supply[a])[0]
    const funded=m&&k.stores+(t?.credit??0)>=m.loadCost
    const saltOpen=m&&funded&&m.stock<(m.capacity??4)&&(t?.credit??0)<8
    payingSalt=saltOpen&&Object.entries(m.supply).some(([id,n])=>n>0&&(m.offers?.[id]?.price??m.price)>m.loadCost)
    if(source&&m.supply[source]&&saltOpen&&m.price>0)choices.push({site:source,kind:'trade',title:'Carry '+(a.itemEdition?.items[m.offers?.[source]?.good??'salt']?.label??'rose salt'),hint:'Galehaven bids '+(m.offers?.[source]?.price??m.price)+' · '+m.loadCost+' to load · stamp when smoked'})
    if(!k.order){
      const winter=a.winter,jungle=a.jungle
      // Keep one northern opening. A full net loft can still leave a funded inland berth.
      for(const course of ['cutter','pans']){
        const site=['frost','drift'].find(source=>bookingTerms(v,{type:'winter-run',source,course})?.available)
        if(!site)continue
        const inland=course==='pans',fare=whiteReach.courses[course].fee+(inland?0:winter.catchShare??0)
        choices.push({site,kind:'trade',review:course,mark:a.itemEdition?.items.pitch?.icon??'resin',
          title:inland?'Carry pitch to Fennec':'Crew the pitch cutter',short:inland?'Fennec packet':'Pitch cutter',
          hint:'Pays '+fare+' · T'+winter.courses[course].tide,
          detail:'White Reach · '+whiteReach.nodes[site].name+' · no stores · '+fare+' on delivery'})
        break
      }
      if(jungle&&((jungle.space>=1&&t.credit<=6)||(jungle.seine==='open'&&t.credit<8))){
        for(const site of ['loom','plait']){
          const quote=bookingTerms(v,{type:'braid',site,pattern:'quick'})
          if(!quote?.available)continue
          const spec=braidOrders.quick,ready=braidDates(site,'quick',jungle.sedgeFit,v.tide+1).ready
          choices.push({site,kind:'trade',review:'quick',mark:quote.mark,title:'Work the loom',short:'Hand loom',
            hint:spec.cost+' store · ready T'+ready,
            detail:'Rainward · '+rainward.nodes[site].name+' · one hawser ready T'+ready+' to dispatch'})
          break
        }
      }
    }
  }
  const packet=v.relief
  if(packet){
    const own=k.order?.type==='packet',at=packet.cargo?.at
    if(at!=null||own){
      const tile=at??k.order.from
      choices.push({tile,kind:'packet',title:own?'Review filed sailing':'Follow relief packet',hint:own?'Berth settles T'+(v.tide+1):'Forecast arrival T'+packet.cargo.arrival})
    }else if(!k.order&&!k.cargo&&!cargo&&!t?.braid&&!payingSalt&&!choices.some(q=>q.review)){
      const quote=packet.quotes.filter(q=>!q.barred).sort((a,b)=>a.arrival-b.arrival)[0]
      const next=packet.fronts?.slice().sort((a,b)=>a.tide-b.tide)[0]
      if(quote||next)choices.push({tile:quote?.port??next.port,kind:'packet',quote,title:quote?'Carry coastal relief':'Inspect relief quays',
        hint:quote?'1 store to load · ETA T'+quote.arrival+' · no credits':'No sailing available · check coastal forecast'})
    }
  }
  return choices
}
export function returnBerths(v,since){
  if(!v.relief||!v.me||v.me.order||v.me.cargo||v.interregions?.own?.cargo)return []
  return v.relief.calls.filter(c=>!c.booked&&c.issued>since&&c.expires>v.tide&&
    v.relief.quotes.some(q=>q.call===c.id&&!q.barred))
    .sort((a,b)=>a.expires-b.expires||a.port-b.port).slice(0,2)
}
export function alderBearing(v){
  const a=v.homecoming?.alder
  if(!a||v.me?.order||v.me?.cargo||v.interregions?.own?.cargo)return null
  const r=v.routes.find(r=>r.to===a.move.tile)
  if(!r||v.me.stores<r.fee+a.move.effort)return null
  const name=id=>id===v.downs.tile?'Downs':'Weald'
  const place=name(a.tile),other=v.kingdoms[a.who]?.name
  const label=a.kind==='opened'?place+' opened':a.kind==='repelled'?place+' held the line':place+' still held'
  const detail=a.kind==='steady'?'Since tide '+v.homecoming.since:'T'+a.tide+' · '+other+(a.kind==='repelled'?' turned back':' gave up title')
  const move={...a.move,title:(r.holding==null?'Land at ':'Challenge ')+name(r.to)+' · '+(r.fee+a.move.effort)+' stores'}
  return {alder:true,change:a.kind,tile:a.tile,since:v.homecoming.since,label,detail,move}
}
// A return bearing is derived entirely from this captain's checkpoint and current public terrain.
export function returnBearing(v){
  const log=v.homecoming
  if(!v.me||!v.interregions?.fishery||!log)return null
  const lost=log.lost.find(id=>v.owners[id]!==v.me.seat)
  const tile=lost??log.isolated.find(id=>v.owners[id]===v.me.seat&&!v.me.supplied.includes(id))
  if(tile==null)return alderBearing(v)
  const change=lost==null?'isolated':'lost'
  const options=leads(v),route=v.routes.find(r=>r.to===tile&&r.fee+3<=v.me.stores)
  let move
  const cargo=v.interregions.own?.cargo
  if(v.me.order)move={kind:'filed',title:'Review filed order'}
  else if(cargo)move={site:cargo.at,kind:'trade',title:'Find your freight'}
  else if(change==='lost'&&route)move={tile,effort:3,title:'Plot a return landing'}
  else if(v.interregions.fishery.canFile)move=options.find(q=>q.kind==='berth')
  move??=options.find(q=>q.kind==='trade')??options.find(q=>q.kind==='land')??options[0]
  return {tile,change,since:log.since,move}
}
export function stampWork(stamp){
  return {salt:'Your salt cured fish',nets:'Your net landed a catch'}[stamp?.kind]??'Fishery stamp earned'
}
// A divided shore is public geography. Applications and other crews' stamps never enter this signal.
export function berthSignal(v){
  const f=v.interregions?.fishery
  if(!f)return null
  const seat=f.berth?.seat??null,shore=v.owners[f.tile]
  return {seat,shore,state:seat===null?'open':shore!=null&&shore!==seat?'contested':'held'}
}
const signals={
  open:'<circle cx="12" cy="12" r="7" fill="none" stroke="#deba76" stroke-width="4"/><path d="m8 6 2 3m6 7 2 2" stroke="#5c746b" stroke-width="3"/>',
  held:'<path d="M5 21V3m1 2 15 1-5 4 4 4-14-2" fill="#dcb478" stroke="currentColor" stroke-width="1.6"/>',
  contested:'<path d="m4 21 13-18m3 18L7 3" stroke="currentColor" stroke-width="2"/><path d="m8 4 7 3-3 4-6-5z" fill="#e2b565"/><path d="m16 4-7 3 3 4 6-5z" fill="#e69b76"/>',
  land:'<path d="m3 17 16-5 2 3-15 5zM6 19v3m11-7v4M7 13l9-7m-5 0h6v5" fill="none" stroke="currentColor" stroke-width="2"/>',
  file:'<path d="M5 4h12l2 3v12H5z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="3" fill="#e9b560"/>',
  undo:'<path d="m8 6-5 5 5 5m-4-5h10a5 5 0 0 1 0 10" fill="none" stroke="currentColor" stroke-width="2"/>'
}
const signalIcon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+signals[name]+'</svg>'
export function berthSlip(el,{file,land}){
  const ledger=!land
  el.innerHTML='<div class="loft-signal" role="group"><i></i><b></b><small></small></div><div class="loft-tools"><button type="button" class="berth-order"><i></i><span></span></button><button type="button" class="berth-key" aria-label="Berth terms and net loft ledger" title="Berth terms and net loft ledger" aria-expanded="false">i</button></div><div class="loft-terms" hidden><b></b><p></p><small></small></div>'
  const [signal,tools,terms]=el.children,[action,help]=tools.children
  const detail=terms.children[1],netNote=document.createElement('p')
  netNote.className='seine-note';netNote.setAttribute('role','status');netNote.hidden=true;signal.after(netNote)
  const stub=document.createElement('div');stub.className='berth-stub';stub.hidden=true
  stub.innerHTML='<i>'+signalIcon('file')+'</i><span><b></b><small></small><small></small></span>';netNote.after(stub)
  const [earned,work,saltSale]=stub.lastChild.children
  let working=false,latest,glyph='',actionGlyph=''
  function disclose(show){
    terms.hidden=!show;help.setAttribute('aria-expanded',String(show))
  }
  terms.id=el.id+'-terms'
  help.setAttribute('aria-controls',terms.id)
  help.onclick=()=>disclose(terms.hidden);disclose(ledger)
  function update(v){
    latest=v
    const f=v.interregions?.fishery
    if(!f)return
    const k=v.me,b=f.berth,ours=b&&b.seat===k?.seat,pending=k?.order?.type==='loft-berth',winter=v.interregions.winter
    const s=berthSignal(v),holder=b?v.kingdoms[b.seat]?.name:'',landlord=v.kingdoms[s.shore]?.name
    const name={open:'Open berth',held:ours?'Your berth':'Held berth',contested:'Contested'}[s.state]
    const accessible=s.state==='contested'?holder+' holds the pier. '+landlord+' holds Marsh Fell.':b?holder+' holds the pier.':'Open for the next tide'
    el.dataset.berthState=s.state
    if(glyph!==s.state){glyph=s.state;signal.children[0].innerHTML=signalIcon(glyph)}
    signal.children[1].textContent=name;signal.children[2].textContent=b?'to T'+b.until:''
    signal.setAttribute('aria-label',name+'. '+accessible);signal.title=accessible
    const jungle=v.interregions.jungle,delivery=v.interregions.own?.reedReceipt
    const seine=jungle?.worked===v.tide?'Reed seine fished · 1 salted catch':jungle?.seine==='drying'?'Reed seine strung':jungle?.seine==='booked'?'Net boat underway':''
    const paid=delivery?.course==='seine'&&delivery.result==='delivered'&&delivery.tide===v.tide
    netNote.hidden=!seine
    const note=seine+(paid?' · +1 credit':'')
    if(netNote.textContent!==note)netNote.textContent=note
    stub.hidden=!f.stamp
    if(f.stamp){
      earned.textContent='Berth stamp · T'+f.stamp.tide
      work.textContent=stampWork(f.stamp)
      const sale=v.interregions.own?.receipt
      saltSale.hidden=!(f.stamp.kind==='salt'&&sale?.result==='sold'&&sale.good==='salt'&&Number.isFinite(sale.amount))
      saltSale.textContent=saltSale.hidden?'':'Last salt sale · +'+sale.amount+' cr · T'+sale.tide
    }else earned.textContent=work.textContent=saltSale.textContent=''
    terms.firstChild.textContent=accessible
    const lost=v.interregions.own?.berthNotice
    detail.textContent=pending?'Filed for next tide. Only the winning crew pays.':lost?.accepted===false&&lost.tide===v.tide?'Your application missed. You kept the stamp and credit.':
      ours?'Land at Marsh Fell or supply it while you hold the pier.':f.stamp?stampWork(f.stamp)+' at T'+f.stamp.tide+'. Stamp valid through T'+f.stamp.expires+'. The winning crew pays one credit for four tides.':
      'Supply salt that gets smoked or pitch used in a fishing net. Apply with the stamp and one credit for four tides.'
    const pitchMark=v.interregions.itemEdition?.items.pitch?.icon??'resin'
    supplyRow(terms.lastChild,[[pitchMark,winter.pitch+(winter.pitch===1?' keg':' kegs')],['net',winter.nets+(winter.nets===1?' net':' nets')],['fish',winter.extraCatch+(winter.extraCatch===1?' extra catch':' extra catches')]])
    const plot=ours&&!f.canFile&&land&&v.routes.some(r=>r.to===f.tile&&r.fee+1<=k.stores)
    const focused=action===document.activeElement
    action.hidden=!plot&&!f.canFile&&!pending;action.disabled=working
    if(focused&&action.hidden)help.focus({preventScroll:true})
    const kind=pending?'undo':plot?'land':'file'
    if(actionGlyph!==kind){actionGlyph=kind;action.firstChild.innerHTML=signalIcon(kind)}
    action.lastChild.textContent=pending?'Filed · undo':plot?'Land':'Apply · 1 cr'
    const label=pending?'Withdraw application':plot?'Plot Marsh Fell':(k?.order?'Replace order and apply':'Apply for berth')+' · 1 credit'
    action.setAttribute('aria-label',label);action.title=label
    action.onclick=async()=>{
      if(working)return
      if(plot&&!pending){land(f.tile);return}
      working=true;action.disabled=true
      try{await file(pending?null:{type:'loft-berth'})}
      catch(error){disclose(true);detail.textContent=error.message;return}
      finally{working=false;action.disabled=false}
      update(latest)
    }
  }
  return {update}
}

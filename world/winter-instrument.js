import {passageSignal} from '/shipment-chart.js'
import {bookingTerms} from '/booking-terms.js'
import {bookingSlip} from '/booking-slip.js'
import {markSvg,supplyRow} from '/item-marks.js'
import {registerPlate,sign} from '/regional-instrument.js'
import {whiteReach as cfg,iceRoadState,dispatchModel,leePassage} from '/winter-catalog.js'
import {arrival,ochre} from '/regional-catalog.js'
const pitchStop=id=>cfg.nodes[id]??ochre.nodes[id]
const drawings={
 pans:'<path fill="#dcb783" d="m3 17 9-4 9 3-9 5z"/><path d="M8 16V8l10-5m-3 2v6m-3 0h6l-1 4h-4z"/>',
 heather:'<path d="M5 21V3" stroke-width="2"/><path fill="#855e7b" d="M6 4q6-3 14 0l-6 4 5 4q-7-2-13 1z"/><path stroke="#f4d98b" d="m7 9 4-3 4 1"/>',
 frost:'<path fill="#a7c5ae" d="m4 16 5-9-1 3 4-7 6 12h-5v5H9v-4z"/><path fill="#e6a448" d="M18 12q6 8 1 8t-1-8z"/>',
 drift:'<path fill="#b48661" d="m2 15 14-7 3 4-14 6zM6 20l13-6 2 3-12 5z"/><path d="m3 6 4-2m1 2 3-2"/>',
 gate:'<path fill="#b9d8d8" d="m2 15 7-11 4 8 3-5 6 11-13 2z"/><path d="m9 4-1 10 4-2"/>',
 runners:'<path d="m2 17 3 3h13l4-4M5 16h13M7 14l-1 4m10-5 1 5"/><path fill="#c78a58" d="m6 13-1-6h10l3 6z"/>',
 cutter:'<path fill="#b26c50" d="M11 3v12h8z"/><path fill="#8daeb1" d="m2 16 20-1-5 6H7z"/>',
 loft:'<path fill="#7c9d83" d="m3 9 16-2-2 13-12-3z"/><path d="m4 10 10 9m-5-10 9 7M7 16l7-8m-2 11 6-8"/>'
}
export const iceSign=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">'+drawings[k]+'</svg>'

// A missed bid records the tide, but no source, rival or reason for rejection.
export function missedPitchOnReturn(v){
  const own=v.interregions?.own,receipt=own?.winterReceipt
  if(!v.me||v.me.order||v.me.cargo||own?.cargo||receipt?.result!=='missed')return null
  return receipt.tide===v.tide||receipt.tide>(v.homecoming?.since??v.tide)?receipt:null
}
function missedBidLine(receipt){return 'T'+receipt.tide+' · Bid missed, no charge. '}

function crossingCard(box,{file,pick,plot,chosen,choose,ticket}){
  box.innerHTML='<div class="gate-forecast" role="status"></div><div class="gate-delivered" role="status" hidden></div><div class="gate-routes" role="group" aria-label="Compare pitch passages"></div><p class="gate-reading" aria-live="polite"></p><div class="gate-tools"><button class="gate-yard" type="button" title="Return to loading yard"></button><button class="gate-book" type="button"></button></div>'
  const [forecast,delivered,lanes,reading,tools]=box.children,[yardButton,book]=tools.children
  const keys=['runners','cutter']
  let latest,source='frost',busy=false
  for(const key of keys){
    const b=document.createElement('button');b.type='button'
    b.innerHTML=iceSign(key)+'<span></span><b></b>';b.children[1].textContent=key==='runners'?'Sled':'Cutter'
    b.onclick=()=>{choose(key);update(latest,source)};lanes.append(b)
  }
  yardButton.onclick=e=>{pick(source);if(e.detail===0)box.parentElement.querySelector('.winter-crossing').focus({preventScroll:true})}
  function update(v,yard){
    latest=v;source=yard
    const a=v.interregions,m=a.winter,own=a.own,pending=v.me?.order,booked=pending?.type==='winter-run'
    const cargo=own?.cargo?.region==='white'?own.cargo:null
    const key=cargo?.course??(booked?pending.course:chosen()),from=cargo?.source??(booked?pending.source:source)
    const course=cfg.courses[key],fare=course.fee+(cargo?(cargo.catchShare??0):(m.catchShare??0)),eta=m.courses[key],yardName=cfg.nodes[from].name
    plot(from,key,key!=='pans')
    const ice={'last-ice':'Last ice · breakup T',firm:'Firm ice · breakup T',broken:'Broken lead · freezes T'}[iceRoadState(m)]
    const iceReport=ice+m.changes+' · '+passageSignal(a,'gate').condition
    if(forecast.textContent!==iceReport)forecast.textContent=iceReport
    const receipt=own?.winterReceipt,paid=receipt?.result==='delivered'&&receipt.tide===v.tide
    delivered.hidden=!paid
    if(paid)delivered.textContent=(receipt.course==='pans'?'Fennec lift lined':'Net loft received')+' · +'+receipt.amount+(receipt.amount===1?' credit':' credits')
    if(yardButton.dataset.site!==source){yardButton.innerHTML=iceSign(source);yardButton.dataset.site=source}
    yardButton.setAttribute('aria-label','Return to '+cfg.nodes[source].name)
    for(const [i,b] of Array.from(lanes.children).entries()){
      const c=keys[i];b.setAttribute('aria-pressed',String(c===key));b.disabled=Boolean(cargo||booked)
      b.lastChild.textContent='T'+m.courses[c].tide
      b.setAttribute('aria-label',cfg.courses[c].name+' arrives tide '+m.courses[c].tide)
    }
    lanes.hidden=Boolean(cargo)
    let passage
    if(cargo){
      const remainder=arrival(cfg,key,cargo.step,v.tide+1)
      passage=(key==='pans'?'Ochre packet':key==='cutter'?'Cutter':'Sled')+' · '+pitchStop(cargo.at).name+(key==='pans'?' → Fennec T':' → loft T')+remainder.tide
    }else{
      const crossing=v.tide+2+m.courses.runners.held
      passage=key==='runners'?(eta.held?'Wait '+eta.held+(eta.held===1?' tide':' tides')+' · cross T'+crossing:'Cross on firm ice T'+crossing):'Via Bell Skerry · no ice wait'
    }
    const escape=leePassage(m,cargo,v.tide)
    if(escape)passage+=' · cutter from '+yardName+' T'+escape.cutter
    if(!cargo&&key==='pans')passage='Ochre packet · via Sirocco Slip to Fennec Pans'
    if(!cargo&&key==='runners')passage=(eta.held?'One lamp':'Two lamps')+' · '+passage
    if(reading.textContent!==passage)reading.textContent=passage
    let blocked=''
    if(!v.me)blocked='Found a charter first'
    else if(own?.cargo||v.me.cargo)blocked='Already carrying freight'
    else if(!m.stock[from])blocked='Yard refills T'+m.gathering[from]
    else if(!m.berths)blocked='Net loft berths full'
    else if(m.purse<course.fee)blocked='Loft cannot cover fee'
    else if((own?.credit??0)+fare>8)blocked='Draw credit at Galehaven'
    else if(v.me.stores<course.provisions)blocked='Sled needs 1 store'
    book.hidden=Boolean(cargo);book.disabled=busy||(!booked&&blocked)
    const price=course.provisions?'1 store':'no stores'
    book.textContent=booked?'Withdraw pitch run':(pending?'Replace · ':'')+(key==='cutter'?'Crew':'Outfit')+' · '+price+' · +'+fare
    book.title=booked?'Withdraw pitch run':(pending?'Replace order from ':'File from ')+yardName+' for '+fare+(fare===1?' credit':' credits')+' on delivery'
    if(blocked&&!booked){book.textContent=blocked;book.title=blocked}
    book.setAttribute('aria-label',book.title)
    book.setAttribute('aria-description',booked?'Cancel this tide’s filing.':blocked||('Loading costs '+price+'.'))
    book.onclick=async()=>{
      if(busy)return
      if(!booked){ticket.review(latest,{type:'winter-run',region:'white',source:from,course:key},book);return}
      busy=true;book.disabled=true;let failure
      try{await file(null)}catch(e){failure=e.message}
      finally{busy=false;update(latest,source);if(failure)reading.textContent=failure}
    }
  }
  return {update}
}

export function winterDesk(el,{file,pick,plot,readChart,reload}){
  el.innerHTML='<div class="winter-stations"></div><div class="winter-courses"></div><b class="ice-watch"></b><p class="winter-terms"></p><p class="winter-status" role="status"></p><button type="button" class="winter-file"></button>'
  const [stations,lanes,front,terms,status,button]=el.children
  let route='runners',state,station,cmd,busy=false,stationKey=''
  function buttonFor(parent,key,label,fn){
    const b=document.createElement('button');b.type='button';b.innerHTML=iceSign(key)+'<span></span>';b.lastChild.textContent=label;b.onclick=fn;parent.append(b);return b
  }
  let companyStop=null
  const company=buttonFor(el,'heather','Heather League',()=>{if(companyStop)pick(companyStop)})
  company.className='league-pennon';company.hidden=true
  const note=document.createElement('small');company.lastChild.append(note)
  const crossing=buttonFor(el,'gate','Compare crossings',()=>pick('gate'))
  crossing.className='winter-crossing';crossing.setAttribute('aria-label','Compare ice road and lee cutter at Blue Gate')
  const comparison=document.createElement('div');comparison.className='ice-comparison';el.append(comparison)
  const ticket=bookingSlip(el,{readChart,file,reload})
  const passage=crossingCard(comparison,{file,pick,plot,ticket,chosen:()=>route,choose:key=>{route=key}})
  crossing.onclick=e=>{
    pick('gate')
    if(e.detail===0)comparison.querySelector('.gate-routes button[aria-pressed=true]:not(:disabled),.gate-yard').focus({preventScroll:true})
  }
  let yard='frost'
  const labels={slip:'Sirocco',fennec:'Fennec',frost:'Cairnwick',drift:'Amber Strand',loft:'Net loft',gate:'Blue Gate',steps:'Steps',skerry:'Skerry'}
  const destinations={runners:'Marsh loft',cutter:'Marsh loft',pans:'Fennec'}
  const routes=Object.entries(cfg.courses).map(([key,c])=>[key,buttonFor(lanes,key,key==='pans'?'Fennec Pans':c.name,()=>{route=key;update(state,station)})])
  button.onclick=async()=>{if(busy)return
    if(cmd){ticket.review(state,cmd,button);return}
    busy=true;button.disabled=true
    let failure
    try{await file(cmd)}catch(e){failure=e.message}finally{busy=false;update(state,station);if(failure)status.textContent=failure}}
  function update(v,id){
    state=v;station=id;ticket.sync(v,id)
    const atlas=v.interregions,m=atlas?.winter;if(!m)return
    registerPlate(el,atlas.itemEdition,'pitch',atlas.own?.cargo)
    const own=atlas.own,load=own?.cargo?.region===cfg.id?own.cargo:null,r=own?.winterReceipt,pending=v.me?.order
    if(cfg.nodes[id].role==='producer')yard=id
    const run=atlas.fishery?.companyRun
    company.hidden=!run
    el.classList.toggle('company-stop',Boolean(run?.at===id&&['steps','skerry'].includes(id)&&load?.at!==id))
    if(run){
      const here=run.at===id,leg=cfg.courses[run.course],next=leg.stops[run.step]??'loft'
      companyStop=here?(run.delivered?run.source:next):run.at
      const rush=atlas.fishery.version>=3&&run.course==='runners'
      const caption=run.delivered?'Pitch landed · T'+run.delivered:here?(rush?'Nets needed · ice run T':'Pitch to net loft · T')+run.eta:cfg.nodes[run.at].name+' · '+leg.name
      note.textContent=caption
      company.setAttribute('aria-label','Heather League, '+caption+'. Visit '+cfg.nodes[companyStop].name)
      company.title=rush?'Galehaven had salt waiting and the loft had no fresh nets. The League paid a provision to reach it earlier.':company.getAttribute('aria-label')
      company.setAttribute('aria-description',rush?company.title:run.delivered?'One keg received.':'The lee cutter carries one keg without a sled provision.')
    }
    const source=cfg.nodes[id].role==='producer',filed=pending?.type==='winter-run'
    const comparing=Boolean(source&&m.panLift&&!load&&!filed)
    el.classList.toggle('pitch-yard',comparing)
    const gate=id==='gate';el.classList.toggle('at-gate',gate);comparison.hidden=!gate
    crossing.hidden=gate||cfg.nodes[id].role!=='producer'
    if(gate&&route==='pans'&&!load&&!pending)route='cutter'
    if(gate){passage.update(v,load?.source??(pending?.type==='winter-run'?pending.source:yard));return}
    if(route==='pans'&&!m.panLift)route='cutter'
    const pans=route==='pans',offer=cfg.courses[route],fare=offer.fee+(pans?0:(m.catchShare??0))
    const stops=load?[load.source,...cfg.courses[load.course].stops]:['frost','drift','loft']
    if(stops.join('/')!==stationKey){
      stations.replaceChildren();stationKey=stops.join('/')
      for(const s of stops){const b=buttonFor(stations,drawings[s]?s:'cutter',labels[s],()=>pick(s));b.dataset.site=s;b.setAttribute('aria-label','Visit '+pitchStop(s).name)}
    }
    for(const b of stations.children){
      const s=b.dataset.site
      b.lastChild.textContent=(comparing&&s===id?'This yard':labels[s])+(r?.result==='missed'&&!load&&m.stock[s]>0?' · '+m.stock[s]+' keg'+(m.stock[s]===1?'':'s'):'')
      b.setAttribute('aria-pressed',String(s===id));b.setAttribute('aria-current',load?.at===b.dataset.site?'step':'false')}
    for(const [key,b] of routes){
      const eta=m.courses[key];b.hidden=!eta
      if(!eta)continue
      const name=key==='pans'?'Fennec Pans':cfg.courses[key].name
      const label=name+' · T'+eta.tide,fee=cfg.courses[key].fee+(key==='pans'?0:m.catchShare??0)
      const tag=comparing?destinations[key]+'|'+eta.tide+'|'+fee:label
      if(b.dataset.tag!==tag){
        if(comparing){
          const dest=document.createElement('b'),numbers=document.createElement('small')
          dest.textContent=destinations[key];numbers.textContent='T'+eta.tide+' ';numbers.insertAdjacentHTML('beforeend',sign('coin'));numbers.append('+'+fee)
          b.lastChild.replaceChildren(dest,numbers)
        }else b.lastChild.textContent=label
        b.dataset.tag=tag
      }
      b.setAttribute('aria-label',label);b.setAttribute('aria-pressed',String(key===route))
      b.title=name+' to '+destinations[key]+', arrives tide '+eta.tide+', pays '+fee+(fee===1?' credit':' credits')
      b.setAttribute('aria-description',b.title)
    }
    front.textContent=(m.hard?'Firm ice · breaks T':'Open lead · freezes T')+m.changes
    lanes.hidden=!source||Boolean(load||filed)
    plot(load?.source??(filed?pending.source:source?id:null),load?.course??(filed?pending.course:route))
    const dispatch=source&&m.stock[id]?dispatchModel(m):null
    const pitchMark=atlas.itemEdition?.items.pitch?.icon??'resin'
    if(source&&!comparing){
      const berth=pans?(m.panLift.offer==='open'?'Fennec berth open':'Fennec berth busy'):m.berths+(m.berths===1?' loft berth':' loft berths')
      supplyRow(terms,[[pitchMark,m.stock[id]+(m.stock[id]===1?' pitch keg':' pitch kegs')],[null,berth+(!m.stock[id]?' · refill T'+m.gathering[id]:'')]])
    }else if(id==='loft'){supplyRow(terms,[[pitchMark,m.pitch+(m.pitch===1?' keg':' kegs')],['net',m.nets+(m.nets===1?' fishing net':' fishing nets')],['fish',m.extraCatch+' extra smoked catch']]);front.title='The loft dresses two nets per keg on even tides. One net and one Galehaven salt can land an extra catch.'}
    else if(!source){terms.textContent=id==='gate'?'The runners cross only on firm ice.':'A lee anchorage stays open through breakup.';front.title=terms.textContent}
    if(comparing){
      const item=atlas.itemEdition?.items.pitch
      supplyRow(terms,[[pitchMark,(item?.label??'Rimepine pitch')+' × '+m.stock[id]]])
      terms.setAttribute('aria-label',(item?.label??'Rimepine pitch')+', '+m.stock[id]+' kegs at this yard')
    }else terms.removeAttribute('aria-label')
    if(source)front.title=id==='frost'?'The pine yard renders a keg every four tides.':'The strand crew recovers resin on two breakup tides in nine.'
    if(source&&dispatch)front.title+=' The raised '+(dispatch==='cutter'?'boat':'sled')+' marks the quickest funded passage.'
    lanes.setAttribute('aria-description',source&&dispatch?front.title:'')
    if(comparing){
      cmd={type:'winter-run',region:cfg.id,source:id,course:route}
      const quote=bookingTerms(v,cmd),cost=offer.provisions?'1 store':'no stores'
      const service=pans?'Line the lift · 1 extra public salt lot':'Dress 2 nets · salt needed for catch'
      let line=service
      if(!quote?.available){
        if(!v.me)line='Found a charter to book'
        else if(v.settling)line='Tide settling'
        else if(!m.stock[id])line='Yard refills T'+m.gathering[id]
        else if(own?.cargo||v.me.cargo)line='Freight space occupied'
        else if(pans&&m.panLift.offer!=='open')line={booked:'Packet underway',lined:'Lift already lined',unfunded:'Salt buyer short of credit'}[m.panLift.offer]
        else if(!pans&&!m.berths)line='Loft berths full'
        else if(!pans&&m.purse<offer.fee)line='Loft short of credit'
        else if((own?.credit??0)+fare>8)line='Draw credit at Galehaven'
        else line='Sled needs 1 store'
      }
      const missed=missedPitchOnReturn(v)
      if(missed)line=missedBidLine(missed)+line
      if(status.textContent!==line)status.textContent=line
      button.hidden=false;button.disabled=busy||!quote?.available
      button.textContent=(pans?'Review packet':route==='cutter'?'Review cutter':'Review sled')+' · '+cost
      return
    }
    if(!load)status.textContent=filed?cfg.courses[pending.course].name+' · filed for T'+(v.tide+1):r?.result==='delivered'&&!source?'Delivered · +'+r.amount+(r.amount===1?' credit':' credits'):
      source?(m.catchShare?fare+' credits · includes '+m.catchShare+' from smoked catch':route==='runners'?'Outfit your sled · 2 credits on delivery':'Work the mail cutter · 1 credit on delivery'):id==='loft'?'One keg dresses two fishing nets.':''
    button.hidden=!filed&&(!source||Boolean(load));button.disabled=busy||!v.me
    if(id==='loft'&&v.interregions.jungle?.seine==='drying'&&!load&&!filed){
      status.textContent=v.interregions.regions.find(r=>r.id==='ochre')?.stock?'Galehaven has salt for the net crews.':'Next catch needs Galehaven salt.'
    }
    if(filed){cmd=null;button.textContent='Withdraw pitch run'}
    else{cmd={type:'winter-run',region:cfg.id,source:id,course:route};button.textContent=pending?'Replace order · haul pitch':offer.provisions?'Haul pitch · 1 provision':'Haul pitch · crew berth'
      if(source&&!load&&own?.cargo)status.textContent='Your freight space is carrying another load.'
      else if(source&&!load&&v.me&&v.me.stores<offer.provisions)status.textContent='No sled provision. The lee cutter offers a crew berth.'
      else if(source&&!pending&&!load&&(own?.credit??0)+fare>8)status.textContent='Draw trade credit at Galehaven to make room for the fee.'
      if(pans&&source){
        const notice={booked:'Packet underway',lined:'Lift already lined',unfunded:'Salt buyer short of credit',open:'One extra public salt lot on a clear tide'}[m.panLift.offer]
        if(!load)status.textContent=notice
        button.textContent='Ship to Fennec · 2 credits'
        button.disabled||=!m.stock[id]||m.panLift.offer!=='open'||Boolean(own?.cargo||v.me?.cargo)||(own?.credit??0)+fare>8
      }else button.disabled||=!m.stock[id]||!m.berths||Boolean(own?.cargo||v.me?.cargo)||(v.me?.stores??0)<offer.provisions||m.purse<offer.fee||(own?.credit??0)+fare>8}
    const missed=source&&missedPitchOnReturn(v)
    if(missed)status.prepend(missedBidLine(missed))
    // Keep the cargo mark with the carrier even in a world without a custom item edition.
    if(load){
      const cargoMark=atlas.itemEdition?.items.pitch?.icon??'resin',cargoName=atlas.itemEdition?.items.pitch?.label??'Rimepine pitch'
      const place=pitchStop(load.at).name
      if(status.dataset.cargo!==cargoMark||!status.firstElementChild){
        status.innerHTML=markSvg(cargoMark);status.append(document.createElement('span'));status.dataset.cargo=cargoMark
      }
      const passage=id===load.source&&leePassage(m,load,v.tide)
      if(passage){
        const sealed=pending?.type==='winter-transfer'
        status.lastChild.textContent=cargoName+' × 1 · sled T'+passage.sled+' · +'+passage.keep+' cr'
        button.hidden=false;button.disabled=busy||v.settling
        cmd=sealed?null:{type:'winter-transfer',region:cfg.id}
        button.textContent=sealed?'Withdraw transfer':'Lee cutter · T'+passage.cutter+' · +'+passage.transfer+' cr'
        return
      }
      status.lastChild.textContent=cargoName+' × 1 aboard · '+(r?.result==='held'?'holding for ice at ':'')+place
    }

  }
  return {update,discard:ticket.close,chooseCourse(value){route=value},selectPanRun(stock){route='pans';return stock.frost>=stock.drift?'frost':'drift'}}
}

import {passageSignal} from '/shipment-chart.js'
import {loomManifest,paintRepairRack} from '/loom-manifest.js'
import {bookingTerms} from '/booking-terms.js'
import {cordOutlets} from '/cord-outlets.js'
import {bookingSlip} from '/booking-slip.js'
import {supplyRow,markSvg} from '/item-marks.js'
import {registerPlate} from '/regional-instrument.js'
import {rainward as cfg,braidOrders,braidDates,sedgePlans,canFitSedge,portageLimit,shellStairDry,sillPassages} from '/jungle-catalog.js'
const art={
 seine:'<path d="m2 8 5 9 10 2 5-11M2 8q10 4 20 0M5 10l5 8 6-7m-6 0 5 7 5-9"/><path fill="#e6b455" d="m4 6 2 1v3l-3-1zm7 2h2v3h-2zm8-2 2-1v3l-2 1z"/>',
 loom:'<path d="M4 21V5m15 16V4M3 7h18M6 16l11-7m-8 9 10-7"/><path fill="#d8a159" d="m7 5 9-3 2 2-10 3z"/>',
 plait:'<path fill="#9da95b" d="M4 19Q6 4 19 3q-1 13-15 16Z"/><path d="M4 21 16 6m-6 9-1-5m4 2 4-1"/>',
 winch:'<path fill="#ceaa6e" d="m5 17 1-9h12l1 9z"/><path d="M3 18h18M4 7l16-3m-11 5 7 6m-7-3 4 4"/>',
 sill:'<path fill="#8daeb3" d="M3 13q4-4 8 0t10 0v6q-5 3-9 0t-9 0z"/><path d="M9 12V3m-2 3h5m-4 3h3"/>',
 quick:'<path d="m3 17 17-9m-14 4 13-7"/><path fill="#d7a156" d="M3 18q-1-4 3-5t4 2q1 3-4 5z"/>',
 double:'<path d="m2 13 17-9m-15 13 17-9"/><path fill="#d2a45e" d="M2 14q0-4 4-5t4 2q0 3-4 5zm4 4q0-4 4-5t4 2q0 3-4 5z"/>',
 carry:'<path fill="#c79c62" d="m3 15 5 1 3-4 4-6 4 2-3 6-5 6-6 1-3-2z"/><path d="m8 12-4-2 2-4 5 2m4 0 3 2m-5 1 3 2"/>',
 canoe:'<path fill="#ad7452" d="M2 15q10 4 20-3-2 8-14 8z"/><path d="m8 15 7-11m-3 3 4-4"/>'
}
export const reedSign=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+art[k]+'</svg>'
function sillTicket(box,{pick,file,plot,ticket}){
  box.innerHTML='<div class="sill-level" role="status"><span></span><b></b></div><div class="sill-routes" role="group" aria-label="Compare hawser passages"></div><p class="sill-reading" role="status"></p><div class="sill-tools"><button class="sill-yard" type="button"></button><button class="sill-post" type="button"></button></div>'
  const [gauge,lanes,reading,tools]=box.children,[yard,post]=tools.children
  let chosen=null,chosenAt=-1,latest,source,busy=false
  const options=[['carry','Footpath','carry'],['chute','Canoe','canoe']]
  for(const [key,label,icon] of options){
    const button=document.createElement('button');button.type='button'
    button.innerHTML=reedSign(icon)+'<span>'+label+'</span><b></b>'
    button.onclick=()=>{chosen=key;chosenAt=latest.tide;update(latest,source)}
    lanes.append(button)
  }
  function update(v,from){
    latest=v;source=from
    const a=v.interregions,m=a.jungle,own=a.own,j=own?.braid,r=own?.reedReceipt,order=v.me?.order
    const cargo=own?.cargo?.region===cfg.id?own.cargo:null,booked=order?.type==='braid-ship'
    const stair=Boolean(m.shellStair&&from==='plait'),sedgeDry=stair?shellStairDry(v.tide+1):null
    const key=cargo?.course??(booked?order.course:chosen??(m.chute||from!=='loom'&&!sedgeDry?'chute':'carry')),cutoff=v.tide+1
    const quotes=sillPassages(Math.max(cutoff,j?.ready??cutoff),stair)
    const phase=m.high?'Flooded · gravel returns T'+m.passages.carry.boards:'Gravel bar · flood T'+m.passages.chute.boards
    const [surface,next]=gauge.children,boarding='T'+cutoff+' boarding · '+(m.chute?'canoe':stair?(sedgeDry?'Shell Stair open':'Shell Stair awash'):'footpath')
    if(surface.textContent!==phase)surface.textContent=phase
    if(next.textContent!==boarding)next.textContent=boarding
    plot(from,key,key==='chute'||key==='carry')
    for(const [i,b] of Array.from(lanes.children).entries()){
      const [k,label]=options[i],q=quotes[k]
      const unavailable=k==='carry'&&(from!=='loom'&&!stair||j?.coils>1)?(from!=='loom'&&!stair?'Crownleaf only':'one coil only'):j&&q.boards>j.expires?'collection expires':''
      const routeLabel=k==='carry'&&stair?'Shell Stair':label
      b.querySelector('span').textContent=routeLabel
      b.lastChild.textContent=unavailable?'—':'T'+q.arrives;b.disabled=Boolean(cargo||booked)
      b.setAttribute('aria-pressed',String(key===k))
      b.setAttribute('aria-label',routeLabel+', '+(unavailable||'earliest arrival tide '+q.arrives))
    }
    lanes.hidden=Boolean(cargo)
    const carry=key==='carry',expiry=j&&cutoff>j.expires
    const limit=carry?portageLimit(j??{site:from,coils:1},m.chute,v.me?.stores??0,sedgeDry):!m.chute?'Canoe boards T'+m.nextFlood:''
    const terms=key==='meander'?'Outer ferries via Kingfisher Bend':carry?'Carry T'+quotes.carry.boards+' · 1 store':'Board T'+quotes.chute.boards+' · no stores'
    let note=terms,reason=''
    if(cargo)note=cfg.nodes[cargo.at].name+(cargo.course==='seine'?' → Marsh T':' → Alder T')+(v.tide+cfg.courses[cargo.course].stops.length-cargo.step)
    else if(booked)note='Filed for T'+cutoff+' · '+cfg.courses[key].name
    else if(r?.result==='delivered'&&r.tide===v.tide&&chosenAt!==v.tide)note=r.course==='seine'?'Marsh strung one seine · +1 credit':'Alder received '+r.coils+' · +'+(r.coils*2)+' credits'
    else if(limit)note=carry&&stair&&!sedgeDry?'Shell Stair emerges T'+quotes.carry.boards+' · 1 store':limit
    else if(j?.ready>cutoff)note='On the loom until T'+j.ready
    if(!j)reason='Visit commissioning loom'
    else if(expiry)reason='Coils reclaimed'
    else if(j.ready>cutoff)reason='Braid ready T'+j.ready
    else if(limit)reason=limit
    else if(own?.cargo||v.me?.cargo)reason='Already carrying freight'
    else if(m.space<j.coils)reason='Alder rack full'
    else if(own.credit+2*j.coils>8)reason='Draw credit first'
    if(reading.textContent!==note)reading.textContent=note
    if(yard.dataset.site!==from){yard.innerHTML=reedSign(from);yard.dataset.site=from}
    yard.setAttribute('aria-label','Return to '+cfg.nodes[from].name)
    yard.onclick=e=>{pick(from);if(!e.detail)box.parentElement.querySelector('[data-site=sill]')?.focus({preventScroll:true})}
    post.hidden=Boolean(cargo)
    post.disabled=busy||(!booked&&Boolean(j&&reason))||(!booked&&!v.me)
    post.textContent=booked?'Withdraw order':reason||((order?'Replace · ':'')+(carry?'Hire carrier':'Board canoe')+' · +'+2*j.coils)
    const files=Boolean(j&&!reason)
    post.title=booked?'Withdraw order':files?((order?'Replace order and send':'Send')+' by '+(carry?'footpath':'flood canoe')+' for '+2*j.coils+' credits'):reason
    post.setAttribute('aria-label',post.title)
    post.onclick=async e=>{
      if(busy)return
      if(!j&&!booked){yard.onclick(e);return}
      if(!booked){ticket.review(latest,{type:'braid-ship',region:cfg.id,course:key},post);return}
      busy=true;post.disabled=true
      let failure
      try{await file(null)}
      catch(err){failure=err.message}
      finally{busy=false;update(latest,source);if(failure)reading.textContent=failure}
    }
  }
  return {update}
}
export function jungleDesk(el,{file,pick,plot,readChart,reload}){
  el.innerHTML='<div class="jungle-stations"></div><div class="jungle-choices"></div><b class="reed-front"></b><p class="reed-terms"></p><p class="reed-status" role="status"></p><button class="reed-file" type="button"></button>'
  const [nav,choices,front,terms,status,action]=el.children
  const box=document.createElement('div');box.className='sill-ticket';el.append(box)
  const ticket=bookingSlip(el,{readChart,file,reload})
  let latest,place,pattern='quick',course='chute',cmd,working=false,branch='',navKey=''
  const plotDesk=document.createElement('details');plotDesk.className='sedge-plot';el.append(plotDesk)
  plotDesk.innerHTML='<summary>Fit out Sedge House</summary><div></div><small></small>'
  const [legend,plans,usage]=plotDesk.children
  for(const [key,plan] of Object.entries(sedgePlans)){
    const button=document.createElement('button');button.type='button'
    button.innerHTML=markSvg(plan.mark)+'<span>'+plan.name+'</span>'
    button.title=plan.effect;button.setAttribute('aria-description',plan.effect)
    button.onclick=()=>ticket.review(latest,{type:'sedge-fit',region:cfg.id,plan:key},button,action)
    plans.append(button)
  }
  const packet=document.createElement('button');packet.type='button';packet.className='league-pennon';packet.hidden=true
  packet.innerHTML=reedSign('canoe')+'<span></span>'
  packet.onclick=()=>{const run=latest?.interregions?.jungle?.packet;if(run)pick(run.at)}
  el.append(packet)
  const manifest=loomManifest(el,ticket,key=>{course=key;update(latest,place)},pick)
  const crossing=sillTicket(box,{pick,file,plot,ticket});let yard='loom'
  const create=(parent,label,symbol,fn)=>{const b=document.createElement('button');b.type='button';b.innerHTML=reedSign(symbol)+'<span></span>';b.lastChild.textContent=label;b.onclick=fn;parent.append(b);return b}
  action.onclick=async()=>{if(working)return
    if(cmd?.type==='braid'||cmd?.type==='braid-ship'||cmd?.rig===true){ticket.review(latest,cmd,action);return}
    working=true;action.disabled=true;let error
    try{await file(cmd)}catch(e){error=e.message}finally{working=false;update(latest,place);if(error)status.textContent=error}}
  function update(v,id){
    latest=v;place=id;ticket.sync(v,id);manifest.update(v,id)
    const a=v.interregions,m=a?.jungle;if(!m)return
    const cordMark=a.itemEdition?.items?.raincord?.icon??'coil'
    const run=m.packet
    packet.hidden=!run
    if(run){
      if(packet.firstElementChild.dataset.mark!==cordMark)packet.firstElementChild.outerHTML=markSvg(cordMark)
      const notice=run.delivered?'Delivered to public rack':'1 hawser · '+(run.course==='meander'?'Bend':'Sill')+' → Alder T'+run.eta
      packet.lastChild.textContent='Heather · '+notice
      packet.setAttribute('aria-label','Visit Heather League at '+cfg.nodes[run.at].name+'. '+notice)
    }
    registerPlate(el,a.itemEdition,'raincord',null)
    const me=v.me,t=a.own,j=t?.braid,load=t?.cargo?.region===cfg.id?t.cargo:null,r=t?.reedReceipt
    const filed=['braid','braid-ship','sedge-fit'].includes(me?.order?.type),timber=me?.order?.type==='timber'
    const site=cfg.nodes[id],producer=site.role==='loom',atJob=j?.site===id
    plotDesk.hidden=id!=='plait'||m.sedgeFit===undefined||filed||Boolean(load)
    if(plotDesk.hidden)plotDesk.open=false
    if(!plotDesk.hidden){
      const settled=sedgePlans[m.sedgeFit]
      legend.textContent=settled?.name??'Fit out Sedge House'
      plans.hidden=Boolean(settled)
      for(const button of plans.children)button.disabled=!me||!canFitSedge(m,me.stores)
      usage.textContent=settled?settled.effect+' for all captains.':'One public plot · 2 stores + 1 local bast'
    }
    if(producer)yard=id
    const atSill=id==='sill'&&m.passages
    box.hidden=!atSill;el.classList.toggle('at-sill',atSill)
    if(atSill){crossing.update(v,load?.source??j?.site??yard);return}
    const stops=load?[load.source,...(['chute','carry'].includes(load.course)?['sill']:[]),...cfg.courses[load.course].stops]:['loom','plait','sill','winch']
    if(stops.join('/')!==navKey){navKey=stops.join('/');nav.replaceChildren()
      for(const s of stops){const b=create(nav,{loom:'Loom',plait:'Sedge',sill:'Sill routes',bend:'Bend',winch:'Alder',loft:'Net loft'}[s],art[s]?s:'canoe',e=>{pick(s);if(s==='sill'&&!e.detail)box.querySelector('.sill-routes [aria-pressed=true]:not(:disabled),.sill-yard').focus({preventScroll:true})});b.dataset.site=s;b.setAttribute('aria-label','Visit '+(s==='loft'?'Marsh Net Loft':cfg.nodes[s].name))}}
    for(const b of nav.children){b.setAttribute('aria-pressed',String(b.dataset.site===id));b.setAttribute('aria-current',load?.at===b.dataset.site?'step':'false')}
    const mode=producer&&!filed&&!load?(atJob?'ship':j?'':'weave'):''
    const hasStair=mode==='ship'&&id==='plait'&&m.shellStair
    const branchKey=hasStair?'sedge-ship':mode
    if(branchKey!==branch){branch=branchKey;choices.replaceChildren()
      if(mode)for(const key of mode==='ship'?[...(hasStair?['carry']:[]),'chute','meander',...(m.seine?['seine']:[])]:Object.keys(braidOrders)){
        const b=create(choices,'',mode==='ship'?key==='carry'?'carry':key==='seine'?'seine':key==='chute'?'sill':'canoe':key,()=>{if(mode==='ship')course=key;else pattern=key;update(latest,place)});b.dataset.key=key
      }}
    const outlets=mode==='ship'&&m.seine?cordOutlets(v):null
    for(const b of choices.children){const key=b.dataset.key;b.setAttribute('aria-pressed',String(key===(mode==='ship'?course:pattern)))
      if(mode==='ship'&&m.seine&&(key==='meander'||key==='seine')){
        const net=key==='seine',routeName=net?'Marsh seine':'Reed ferries'
        const quote=bookingTerms(v,{type:'braid-ship',region:cfg.id,course:key})
        const reason=outlets?.ends[net?'loft':'winch']?.reason||'Unavailable'
        const label=b.querySelector('span')
        if(!label.children.length)label.innerHTML='<strong></strong><small></small>'
        const [arrival,effect]=label.children
        arrival.textContent=(quote?.outlet??(net?'Marsh':'Alder'))+(quote?.available?' · est. T'+quote.arrival:'')
        effect.textContent=quote?.available?quote.result:reason
        b.setAttribute('aria-label',routeName+' to '+(net?'Marsh Net Loft':'Alder Rope Stage')+', '+(quote?.available?'estimated arrival tide '+quote.arrival+', '+quote.result+' on delivery':reason))
        continue
      }
      b.lastChild.textContent=mode==='ship'?(key==='carry'?'Shell Stair · T'+sillPassages(v.tide+1,true).carry.arrives:key==='seine'?'Marsh seine':key==='chute'?(m.chute?'Flood chute · T'+(v.tide+2):'Chute opens T'+m.nextFlood):'Reed ferries · T'+(v.tide+3)):braidOrders[key].name
      b.disabled=mode==='ship'&&(key==='chute'&&!m.chute||key==='carry'&&Boolean(portageLimit(j,m.chute,me.stores,shellStairDry(v.tide+1))))}
    if(mode==='ship'&&(course==='chute'&&!m.chute||course==='carry'&&(!hasStair||portageLimit(j,m.chute,me.stores,shellStairDry(v.tide+1))))){course='meander';return update(v,id)}
    choices.hidden=!mode;front.textContent=id==='plait'&&m.shellStair?'Shell Stair '+(shellStairDry(v.tide)?'dry':'awash')+' · board T'+sillPassages(v.tide+1,true).carry.boards:m.high?'High water at the sill':'Low water · flood T'+m.nextFlood
    const route=load?.course??(me?.order?.type==='braid-ship'?me.order.course:atJob?course:null)
    plot(load?.source??j?.site,route)
    if(id!=='winch'){delete terms.dataset.rack;terms.removeAttribute('aria-label');terms.removeAttribute('role')}
    if(producer)supplyRow(terms,[['bast',m.fiber[id]+' raw bast'],[null,atJob?(v.tide<j.ready?'on the frame':'coiled at landing'):m.available[id]?'open next tide':'loom engaged']])
    else if(id==='winch')paintRepairRack(terms,m,cordMark)
    else terms.textContent=id==='sill'?'High water floats a canoe over the gravel sill.':(id==='bend'&&passageSignal(a,'bend')?.reason)||'The outer channel carries freight at either water level.'
    status.textContent='';action.hidden=false;action.disabled=working||!me
    if(filed||timber&&id==='winch'){cmd=null;action.textContent='Withdraw order';status.textContent=(me?.order?.type==='sedge-fit'?sedgePlans[me.order.plan].name+' · ':'')+'Filed for tide '+(v.tide+1);return}
    if(load&&id!=='winch'){action.hidden=true;status.textContent=load.coils+(load.coils===1?' hawser':' hawsers')+' aboard · '+cfg.nodes[load.at].name;return}
    if(id==='winch'){
      const f=v.freshet;cmd={type:'timber',crest:f?.crest,rig:true};action.textContent=me?.order?'Replace order · twin lift':'Rig twin lift · 3 stores'
      action.hidden=!f?.canFile||!f.rigReady;action.disabled||=(me?.stores??0)<3
      status.textContent=f?.loads===2?'Both timber loads raised · ferry opens T'+f.opens:f?.canFile&&f.rigReady?'Public lift · opens T'+f.earliest+' · no pay':f?.loads===1?'One timber load remains · hawser stays on rack':m.rack?'Ready for the next repair':'Awaiting a hawser'
      if(f?.canFile&&f.rigReady&&me&&me.stores<f.price+1)status.textContent='Need '+(f.price+1)+' stores · you have '+me.stores
      return
    }
    if(atJob&&course==='seine'){
      cmd={type:'braid-ship',region:cfg.id,course}
      const reason=j.coils!==1?'One hand-laid coil per frame':m.seine!=='open'?({booked:'A net boat is underway',drying:'The frame still holds a seine',unfunded:'Smokehouse purse too low'}[m.seine]??'Frame unavailable'):
        j.ready>v.tide+1?'Still on the loom':t.credit>=8?'Draw credit before sailing':me.cargo||t.cargo?'Your hold is full':''
      if(!reason)terms.textContent='1 coil → 1 fishing net · Marsh T'+(v.tide+cfg.courses.seine.stops.length+1)
      status.textContent=reason||'The net goes on the drying frame. Fishing it with salt earns a stamp.'
      action.textContent=(me.order?'Replace order · ':'')+'Ship to Marsh'+(reason?'':' · 1 credit');action.disabled||=Boolean(reason)
      return
    }
    if(atJob){cmd={type:'braid-ship',region:cfg.id,course};action.textContent=(me?.order?'Replace order · dispatch':'Dispatch')+' · '+j.coils+(j.coils===1?' hawser':' hawsers')
      action.disabled||=j.ready>v.tide+1||Boolean(me?.cargo||t?.cargo)||m.space<j.coils||t.credit+2*j.coils>8
      status.textContent=(v.tide<j.ready?'On loom until T'+j.ready:'Coiled on the landing')+' · collect by T'+j.expires
      if(course==='carry')status.textContent='1 store for porter · Alder T'+(v.tide+2)+' · +2 credits'
      if(m.space<j.coils)status.textContent='Alder needs '+j.coils+' open rack spaces.'
      if(t.credit+2*j.coils>8)status.textContent='Draw credit at Galehaven before dispatch.'
      return
    }
    if(producer&&!j){const spec=braidOrders[pattern];cmd={type:'braid',region:cfg.id,site:id,pattern}
      action.textContent=(me?.order?'Replace order · commission':'Commission')+' · '+spec.cost+(spec.cost===1?' store':' stores')
      const short=!m.available[id]?'Loom occupied next tide':m.fiber[id]<spec.coils?'Need '+spec.coils+' raw bast · '+m.fiber[id]+' here':
        me&&me.stores<spec.cost?'Need '+spec.cost+(spec.cost===1?' store':' stores')+' · you have '+me.stores:''
      action.disabled||=Boolean(short)
      status.textContent=short||spec.coils+(spec.coils===1?' hawser':' hawsers')+' ready T'+braidDates(id,pattern,m.sedgeFit,v.tide+1).ready+(m.seine?' · Alder pays 2 per coil; Marsh pays 1 for a single.':' · 2 credit per delivery coil');return}
    action.hidden=true;if(j)status.textContent='Your commission is at '+cfg.nodes[j.site].name
  }
  return {update,discard(){ticket.close();manifest.close()},chooseCourse(value){course=value},choosePattern(value){pattern=value}}
}

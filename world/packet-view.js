import {greatSites as tiles} from '/geography.js'
import {cutter} from '/pieces.js'

const $=id=>document.getElementById(id)
export const quay={36:'Spice Gardens',65:'Pearl Light',108:'Reed Yards'}
const courseName={outside:'Outer waters',sheltered:'Inside passage'}
let lastTide
let enabled=true, callId, source, course='outside', chosen, options=[]
export const packetMode=v=>Boolean(v.relief && enabled && !document.body.classList.contains('house-atlas'))
export function togglePacket(){enabled=!enabled}
export function setPacket(on){enabled=on}
export function pickPacket(key,value){
  if(key==='call'){callId=value;source=null}
  if(key==='origin')source=Number(value)
  if(key==='course')course=value
}
export function packetOrder(){
  if(!chosen || chosen.keep)return null
  return {type:'packet',call:chosen.call,from:chosen.from,course:chosen.course}
}
function select(id,list,value){
  const el=$(id)
  if(el.options.length!==list.length || list.some(([v,s],i)=>el.options[i].value!==String(v)||el.options[i].text!==s))
    el.replaceChildren(...list.map(([v,s])=>new Option(s,v)))
  el.value=String(value)
}
function deliveryText(r,v){
  if(!r)return ''
  const t='Tide '+r.tide+' · '
  if(r.result==='delivered')return t+v.kingdoms[r.sponsor].name+' received the crate. +'+r.credited+' stores · +'+r.standing+' service seals.'+(r.returned?' '+r.returned+' unclaimed stores returned to the issuer.':'')+(v.me?.mooring!=null && v.relief.standing===2 && r.standing===2?' Bonded warehouse open · capacity 12.':'')
  if(r.result==='unfilled')return t+'Another sailing secured the cargo or commission. No stores spent.'
  if(r.result==='loaded')return t+'One crate aboard at '+quay[r.tile]+'.'
  if(r.result==='swell')return t+'Holding for swell at '+tiles[r.tile].name+'.'
  return t+'Made '+tiles[r.tile].name+' via '+r.leg+'.'
}
const stations=[65,108]
function quaySeal(port){
  const icon=port===65?'<path d="M-7 7H7M-4 7l1-11h6L4 7M-5-4l5-5 5 5zM0-3v5"/>':'<path d="M-7 7q7-2 14 0M-4 5l-1-10m1 6-3-3M0 5v-13m0 7 3-4M4 5l2-9"/>'
  return '<circle r="11"/>'+icon
}
function berthRegister(v,selected){
  const info=v.relief, box=$('berth-register')
  $('berth-article').hidden=!info?.berths
  box.hidden=!info?.berths||!packetMode(v)
  if(box.hidden)return
  const list=box.querySelector('.berth-list')
  if(!list.children.length){
    for(const port of stations){
      const b=document.createElement('button')
      b.type='button';b.dataset.quay=String(port)
      b.innerHTML='<svg aria-hidden="true" viewBox="-13 -13 26 26">'+quaySeal(port)+'</svg><span><strong>'+quay[port]+'</strong><small></small></span>'
      list.append(b)
    }
  }
  for(const b of list.children){
    const port=Number(b.dataset.quay),c=info.calls.find(c=>c.port===port),last=info.berths[port]
    const available=c && options.some(q=>q.call===c.id)
    b.disabled=!available
    b.dataset.call=available?c.id:''
    b.setAttribute('aria-pressed',String(Boolean(c && selected?.id===c.id)))
    const status=c?(c.booked?'At sea':'File before tide '+c.expires):'No commission'
    b.querySelector('small').textContent=status+(last?' · last shared berth №'+(last.seat+1)+' at T'+last.tide:'')
  }
  const last=selected&&info.berths[selected.port]
  const infoLine=$('berth-rule')
  let reading
  if(last && last.seat===v.me?.seat){
    reading='You made the last shared delivery to '+quay[selected.port]+'. Other filers have first call here. An unopposed bid can still sail.'
  }else if(last){
    reading=quay[selected.port]+' takes tied bids after №'+(last.seat+1)+' '+v.kingdoms[last.seat].name+', wrapping to №1.'+(v.me?' You are №'+(v.me.seat+1)+'.':'')
  }else{
    reading='Each quay rotates tied bids after its last contested delivery.'+(v.me?' Your charter is №'+(v.me.seat+1)+'.':'')
  }
  if(infoLine.textContent!==reading)infoLine.textContent=reading
}
export function packetPanel(v){
  const info=v.relief,on=packetMode(v)
  $('packet-mode').hidden=!info
  $('packet-mode').setAttribute('aria-pressed',String(on))
  $('packet-mode').textContent=on?'Coastal orders':'Relief chart'
  $('packet-banner').hidden=!on;$('packet-desk').hidden=!on
  document.body.classList.toggle('relief-atlas',on)
  if(!on){$('berth-register').hidden=true;return}
  $('scope').hidden=true
  const {cargo,quotes,receipt,calls,stock}=info
  options=cargo?[{...cargo,from:cargo.at,keep:true},...quotes]:quotes
  const filed=v.me?.order?.type==='packet'?v.me.order:null
  if(!options.some(q=>q.call===callId)){
    const fallback=options.find(q=>q.call===filed?.call)??options[0]
    callId=fallback?.call;source=filed?.from??fallback?.from;course=filed?.course??fallback?.course??'outside'
  }
  const routes=options.filter(q=>q.call===callId)
  if(!routes.some(q=>q.from===source))source=routes[0]?.from
  const pair=routes.filter(q=>q.from===source)
  chosen=pair.find(q=>q.course===course)??pair[0]
  if(chosen)course=chosen.course
  const call=calls.find(c=>c.id===callId)??calls.find(c=>!c.booked)??calls[0]
  berthRegister(v,call)
  const front=[...info.fronts].sort((a,b)=>a.tide-b.tide)[0]
  $('packet-head').textContent=call?'Provisions for '+v.kingdoms[call.sponsor].name:'The relief stations'
  $('packet-dispatch').textContent=(call?'Tide '+call.issued+' flooded '+quay[call.port]+'. Three stores pledged for one crate. ':'All commissions are covered. ')+
    'Next surge · '+quay[front.port]+' on tide '+front.tide+(info.reserve[front.seat]?' · one crate in reserve.':'.')
  $('packet-jump').hidden=!v.me
  document.querySelector('.key').textContent=(!chosen?'Numbered quays · crates on hand     /     Wave pennant · next regional surge':'Gold line · selected course'+(pair.length>1?'     /     Broken line · alternate course':'')+'     /     Numbered quays · crates on hand')
  $('register').textContent=v.journal.slice().reverse().flatMap(entry=>entry.events.filter(e=>['relief','commission','reserve-used'].includes(e.kind)).map(e=>'T'+entry.tide+' · '+quay[e.tile]+' · '+(e.kind==='relief'?'crate delivered':e.kind==='commission'?'three stores pledged':'reserve protected the harvest'))).join('  /  ') || 'No relief movements in the last four tides.'
  $('packet-receipt').textContent=deliveryText(receipt,v)+(info.delivery && info.delivery.tide!==receipt?.tide?' Last delivery · '+deliveryText(info.delivery,v):'')
  $('packet-receipt').hidden=!receipt
  $('packet-form').hidden=!chosen
  $('packet-empty').textContent=chosen?'':calls.some(c=>!c.booked)?'No affordable cargo at a different port. Inspect the numbered depots for stock.':'No open commission. A flooded producer can fund the next sailing.'
  const pilotHouse=$('pilot-house')
  pilotHouse.hidden=!info.pilots || (!info.standing && !info.pilots.length)
  const offers=info.pilotOffers??[]
  $('pilot-form').hidden=!offers.length
  const hired=(info.pilots??[]).filter(p=>p.tide>=v.tide)
  const privateResult=v.me?.pilotReceipt
  $('pilot-news').textContent=[...hired.map(p=>p.leg+' · pilots retained for tide '+p.tide+'.'),
    privateResult?.accepted===false && privateResult.tide===v.tide?'Another charter retained that window. No stores were spent.':'',
    v.me?.pilotPass?.tide===v.tide?'Your packet crossed the swell with local pilots.':''].filter(Boolean).join(' ') ||
    (info.standing?'Your bonded charter can hire pilots to reopen one crossing during the swell.':'')
  if(offers.length){
    const el=$('pilot-window'),values=offers.map(p=>JSON.stringify(p))
    const saved=v.me?.order?.type==='pilot'?JSON.stringify(v.me.order):null
    select('pilot-window',offers.map((p,i)=>[values[i],p.leg+' · tide '+p.tide]),values.includes(saved)?saved:values.includes(el.value)?el.value:values[0])
  }
  if(!chosen)return
  select('packet-call',[...new Set(options.map(q=>q.call))].map(id=>{
    const c=calls.find(c=>c.id===id);return [id,v.kingdoms[c.sponsor].name+' · '+quay[c.port]]
  }),callId)
  select('packet-origin',[...new Set(routes.map(q=>q.from))].map(id=>[id,cargo?'Aboard at '+(quay[id]??tiles[id].name):quay[id]+' · '+stock[id]+' in stock']),source)
  for(const btn of $('packet-courses').querySelectorAll('button')){
    const opt=pair.find(q=>q.course===btn.dataset.course)
    btn.disabled=!opt
    btn.setAttribute('aria-pressed',String(chosen===opt))
    btn.textContent=courseName[btn.dataset.course]+'\n'+(opt?'Tide '+opt.arrival+' · '+(opt.wait?opt.wait+' held':'clear'):'Unavailable')
  }
  const delayed=chosen.legs.filter(l=>l.wait)
  $('packet-weather').textContent=delayed.length?delayed.map(l=>l.name+' holds '+l.wait+' tide'+(l.wait===1?'':'s')+' for swell in '+v.regions[l.sea]+'.').join(' '):
    chosen.legs.some(l=>l.sea!=null)?'Open crossings are clear when your packet reaches them.':'Sheltered stretches run through the surge.'
  const guided=chosen.legs.find(l=>info.pilots?.some(p=>p.leg===l.name && p.tide===l.tide))
  if(guided){
    $('packet-weather').textContent+=' Harbour pilots guide '+guided.name+' on tide '+guided.tide+'.'
    const earlier=pair.find(q=>q.arrival<chosen.arrival)
    if(earlier)$('packet-weather').textContent+=' '+courseName[earlier.course]+' still arrives on tide '+earlier.arrival+(cargo?' if you spend your diversion.':'.')
  }
  $('packet-terms').textContent=cargo?(chosen.keep?'Already bound for '+quay[chosen.port]+'. '+(cargo.diverted?'Diversion used.':'No order needed.'):'Redirect the crate once. This uses your tide order.'):
    'Spend 1 store and your tide order to load. Three stores pledged · '+chosen.standing+' service seals on arrival.'+(v.me.stores===12?' Your treasury is full. Unclaimed pay returns to the issuer up to its capacity.':'')
  const saved=filed && filed.call===chosen.call && filed.from===chosen.from && filed.course===chosen.course
  $('packet-submit').textContent=saved?'Sailing filed':cargo?(chosen.keep?'On course':'File diversion'):'File relief sailing'
  $('packet-submit').disabled=Boolean(chosen.keep || saved)
}
function drawLine(plan,cls){
  const ids=plan.legs.flatMap(l=>l.points)
  return ids.length?'<polyline class="'+cls+'" points="'+ids.map(i=>tiles[i].xy.join(',')).join(' ')+'"/>':''
}
export function packetInk(v){
  if(!packetMode(v))return ''
  const {stock,cargo,receipt,track}=v.relief
  const justSettled=lastTide===v.tide-1
  const animate=justSettled && receipt?.tide===v.tide && track && !matchMedia('(prefers-reduced-motion: reduce)').matches
  lastTide=v.tide
  const alt=chosen && options.find(q=>q.call===chosen.call&&q.from===chosen.from&&q.course!==chosen.course)
  const pilots=v.relief.pilots??[]
  const coords=Object.keys(quay).map(Number).concat(pilots.flatMap(p=>p.points),...[chosen,alt].filter(Boolean).map(q=>q.legs.flatMap(l=>l.points))).map(id=>tiles[id].xy)
  const xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1])
  const left=Math.min(...xs)-49,top=Math.min(...ys)-47
  $('map').setAttribute('viewBox',[left,top,Math.max(...xs)-left+50,Math.max(...ys)-top+38].join(' '))
  const nextFront=[...v.relief.fronts].sort((a,b)=>a.tide-b.tide)[0]
  const depots=Object.entries(quay).map(([id,name])=>{
    const [x,y]=tiles[id].xy
    const warning=Number(id)===nextFront.port?'<g class="packet-front" transform="translate(5 -8)"><path d="M0 0V-18h32l-4 6 4 6H1"/><text x="15" y="-9">≈ '+nextFront.tide+'</text></g>':''
    const port=Number(id),register=v.relief.berths,pledge=v.relief.calls.find(c=>c.port===port)
    const ink=register&&stations.includes(port)?'<g class="quay-seal'+(pledge&&!pledge.booked?' available':'')+(justSettled&&register[port]?.tide===v.tide?' struck':'')+'" transform="translate(-21 -6)">'+quaySeal(port)+'</g>':''
    const destination=register && chosen?.port===port?'<path class="packet-destination" d="M-15-7v-7h7m16 0h7v7m0 14v7H8m-16 0h-7V7"/>':''
    return '<g transform="translate('+x+' '+y+')">'+destination+ink+'<circle class="packet-port" r="10"/><text class="packet-count" y="4">'+stock[id]+'</text>'+warning+'<text class="packet-label" data-quay-name="'+id+'" y="20">'+name+'</text></g>'
  }).join('')
  const at=cargo?.at??(receipt?.result==='delivered' && receipt.tide===v.tide?receipt.tile:null)
  const piece='<use href="#ship" transform="translate(12 -9) scale(.85)"/>'
  const ship=at==null?'':animate?'<g>'+piece+'<animateMotion dur=".6s" fill="freeze" path="M'+track.map(id=>tiles[id].xy).join('L')+'"/></g>':'<g transform="translate('+tiles[at].xy+')">'+piece+'</g>'
  return '<defs>'+cutter+'</defs><g class="packet-ink" aria-hidden="true">'+(alt?drawLine(alt,'packet-alternate'):'')+
    (chosen?drawLine(chosen,'packet-under')+drawLine(chosen,'packet-route'):'')+pilots.map(p=>{
      const [x,y]=tiles[p.points[Math.floor(p.points.length/2)]].xy
      return '<g class="pilot-mark" transform="translate('+x+' '+y+')"><path d="M0 3v-18h29l-4 5 4 5H1"/><text x="13" y="-8">P '+p.tide+'</text></g>'
    }).join('')+depots+ship+'</g>'
}

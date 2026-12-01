import {greatSites as tiles} from '/geography.js'
import {cutter} from '/pieces.js'

const $=id=>document.getElementById(id)
export const quay={36:'Spice Gardens',61:'Meridian Light',65:'Pearl Light',81:'Slate Downs',108:'Reed Yards'}

const courseName={outside:'Outer waters',sheltered:'Inside passage'}
let lastTide,lastSwell
let enabled=true, callId, source, course='outside', chosen, options=[]
export const packetMode=v=>Boolean(v.relief && enabled && !document.body.classList.contains('house-atlas'))
export function togglePacket(){enabled=!enabled}
export function setPacket(on){enabled=on}
export function pickPacket(key,value){
  if(key==='call'){callId=value;source=null}
  if(key==='origin')source=Number(value)
  if(key==='course')course=value
}
export function packetOrder(warrant=false){
  if(!chosen || chosen.keep)return null
  return {type:'packet',call:chosen.call,from:chosen.from,course:chosen.course,...(warrant?{warrant:true}:{})}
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
  if(r.result==='camp held')return t+'The landing is barred. Your crate is still aboard. '+(v.relief.cargo?.sealed?'The seal holds. Another blocked attempt unloads it unpaid.':'Divert now if another receiver is available.')
  if(r.result==='cargo landed')return t+'The crew unloaded at '+tiles[r.tile].name+'. No delivery pay or articles. The issuer recovered its pledge.'
  if(r.result==='unfilled')return t+'Another sailing secured the cargo or commission. No stores spent.'
  if(r.result==='loaded')return t+'One crate aboard at '+quay[r.tile]+'.'
  if(r.result==='washout')return t+'The Pearl landing is flooded. Your crate is safe at '+tiles[r.tile].name+'.'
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
  const ports=stations.concat((v.diplomacy?.camps??[]).map(c=>c.port))
  if(list.dataset.ports!==ports.join('/')){
    list.replaceChildren();list.dataset.ports=ports.join('/')
    for(const port of ports){
      const b=document.createElement('button')
      b.type='button';b.dataset.quay=String(port)
      b.innerHTML='<svg aria-hidden="true" viewBox="-13 -13 26 26">'+quaySeal(port)+'</svg><span><strong>'+quay[port]+'</strong><small></small></span>'
      list.append(b)
    }
  }
  for(const b of list.children){
    const port=Number(b.dataset.quay),c=info.calls.find(c=>c.port===port),last=info.campTurns?.[port]??info.berths[port]
    const available=c && options.some(q=>q.call===c.id)
    b.disabled=!available
    b.dataset.call=available?c.id:''
    b.setAttribute('aria-pressed',String(Boolean(c && selected?.id===c.id)))
    const displaced=v.diplomacy?.camps?.find(p=>p.primary===port)
    const camp=v.diplomacy?.camps?.find(p=>p.port===port)
    const status=displaced && !c?'Occupied · see '+quay[displaced.port]:camp && !camp.open?'Landing lost':c?.camp && c.barred?'Approach barred':c?(c.booked?'At sea':'File before tide '+c.expires):'No commission'
    const next=camp && info.fronts.find(f=>f.seat===camp.sponsor)
    const waiting=camp?.open && !c && next?(info.reserve[camp.sponsor]?'Reserve covers surge T':'Next demand check T')+next.tide:status
    b.querySelector('small').textContent=waiting+(last?' · last shared berth №'+(last.seat+1)+' at T'+last.tide:'')
  }
  const last=selected&&(info.campTurns?.[selected.port]??info.berths[selected.port])
  const infoLine=$('berth-rule')
  let reading
  if(selected?.camp){reading='Refile at the next camp loading to keep your place. '+(info.exchange?'Within each book the longest-waiting eligible charter goes first.':'The longest-waiting eligible charter goes first.')+' Taking the berth uses that turn even if the crate is later lost.'}
  else if(last && last.seat===v.me?.seat){
    reading='You made the last shared delivery to '+quay[selected.port]+'. Other filers have first call here. An unopposed bid can still sail.'
  }else if(last){
    reading=quay[selected.port]+' takes tied bids after №'+(last.seat+1)+' '+v.kingdoms[last.seat].name+', wrapping to №1.'+(v.me?' You are №'+(v.me.seat+1)+'.':'')
  }else{
    reading='Each quay rotates tied bids after its last contested delivery.'+(v.me?' Your charter is №'+(v.me.seat+1)+'.':'')
  }
  if(infoLine.textContent!==reading)infoLine.textContent=reading
}
let comparisonKey
function comparePassages(v,chosen,pair=[]){
  const sheet=$('passages')
  const routes=Object.keys(courseName).map(course=>pair.find(q=>q.course===course))
  const key=chosen && routes.every(Boolean)?[v.tide,chosen.call,chosen.from].join('/'):''
  if(comparisonKey!==key)sheet.open=false
  comparisonKey=key
  sheet.hidden=!key
  if(!key)return
  const port=id=>quay[id]??tiles[id].name.split(' · ')[0]
  $('passage-ports').textContent=port(chosen.from)+' → '+port(chosen.port)
  for(const [i,button] of Array.from($('passage-options').children).entries()){
    const q=routes[i]
    button.setAttribute('aria-pressed',String(q.course===chosen.course))
    button.querySelector('strong').textContent='Tide '+q.arrival
    button.querySelector('small').textContent=q.wait?'Held '+q.wait+' tide'+(q.wait===1?'':'s'):'Clear passage'
  }
  const [outer,inside]=routes
  const delta=Math.abs(outer.arrival-inside.arrival)
  $('passage-difference').textContent=delta?courseName[(outer.arrival<inside.arrival?outer:inside).course]+' arrives '+delta+' tide'+(delta===1?'':'s')+' earlier.':'Both arrive on the same tide.'
}
export function packetPanel(v){
  const info=v.relief,on=packetMode(v)
  $('packet-mode').hidden=!info
  $('packet-mode').setAttribute('aria-pressed',String(on))
  $('packet-mode').textContent=on?'Coastal orders':'Relief chart'
  $('packet-banner').hidden=!on;$('packet-desk').hidden=!on
  document.body.classList.toggle('relief-atlas',on)
  if(!on){$('berth-register').hidden=true;comparePassages(v,null);return}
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
  comparePassages(v,chosen,pair)
  if(chosen)course=chosen.course
  const call=calls.find(c=>c.id===callId)??calls.find(c=>!c.booked)??calls[0]
  berthRegister(v,call)
  const front=[...info.fronts].sort((a,b)=>a.tide-b.tide)[0]
  $('packet-head').textContent=call?'Provisions for '+v.kingdoms[call.sponsor].name:'The relief stations'
  $('packet-dispatch').textContent=(call?.camp?'The displaced company is provisioning '+quay[call.port]+'. Three stores pledged for one Spice Gardens crate. ':call?'Tide '+call.issued+' flooded '+quay[call.port]+'. Three stores pledged for one crate. ':'All commissions are covered. ')+
    'Next surge · '+quay[front.port]+' on tide '+front.tide+(info.reserve[front.seat]?' · one crate in reserve.':'.')
  $('packet-jump').hidden=!v.me
  document.querySelector('.key').textContent=(!chosen?'Numbered quays · crates on hand     /     Wave pennant · next regional surge':'Gold line · selected course'+(pair.length>1?'     /     Broken line · alternate course':'')+'     /     Numbered quays · crates on hand')
  $('register').textContent=v.journal.slice().reverse().flatMap(entry=>entry.events.filter(e=>['relief','commission','reserve-used','camp-fed','camp-refused'].includes(e.kind)).map(e=>'T'+entry.tide+' · '+(quay[e.tile]??tiles[e.tile].name.split(' · ')[0])+' · '+(e.kind==='camp-fed'?'camp used its reserve':e.kind==='camp-refused'?'crate unloaded without pay':e.kind==='relief'?'crate delivered':e.kind==='commission'?'three stores pledged':'reserve protected the harvest'))).join('  /  ') || 'No relief movements in the last four tides.'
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
  const licence=info.exchange
  $('exchange-ledger').hidden=!licence?.completed
  if(licence?.completed){
    $('exchange-title').textContent=licence.completed===1?'Packet service · first delivery':'Exchange packet licence'
    $('exchange-reading').textContent=licence.completed===1?'One more ordinary delivery earns your licence.':cargo?.sealed?'Warrant used. This crate is sealed to its destination.':licence.stamp==null?'Make an ordinary delivery to earn a new warrant.':
      v.kingdoms[licence.stamp].name+' endorsed your last delivery. One warrant for '+v.kingdoms[licence.stamp===3?4:3].name+'.'
  }
  $('exchange-book').hidden=!chosen?.warrantAvailable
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
  $('packet-weather').textContent=delayed.length?delayed.map(l=>l.name+' holds '+l.wait+' tide'+(l.wait===1?'':'s')+(l.washout?' for the Alder flood.':' for swell in '+v.regions[l.sea]+'.')).join(' '):
    chosen.legs.some(l=>l.sea!=null)?'Open crossings are clear when your packet reaches them.':'Sheltered stretches run through the surge.'
  const avoided=!delayed.length && pair.find(q=>q.course!==chosen.course)?.legs.find(l=>l.wait)
  if(avoided)$('packet-weather').textContent+=' The other course waits '+avoided.wait+' tide'+(avoided.wait===1?'':'s')+' at '+(quay[avoided.from]??tiles[avoided.from].name.split(' · ')[0])+'.'
  const guided=chosen.legs.find(l=>info.pilots?.some(p=>p.leg===l.name && p.tide===l.tide))
  if(guided){
    $('packet-weather').textContent+=' Harbour pilots guide '+guided.name+' on tide '+guided.tide+'.'
    const earlier=pair.find(q=>q.arrival<chosen.arrival)
    if(earlier)$('packet-weather').textContent+=' '+courseName[earlier.course]+' still arrives on tide '+earlier.arrival+(cargo?' if you spend your diversion.':'.')
  }
  $('packet-terms').textContent=cargo?.sealed?'Sealed to '+quay[cargo.port]+'. Course fixed.':cargo?(chosen.keep?'Already bound for '+quay[chosen.port]+'. '+(cargo.diverted?'Diversion used.':'No order needed.'):'Redirect the crate once. This uses your tide order.'):
    'Spend 1 store and your tide order to load. Three stores pledged · '+chosen.standing+' service seals on arrival.'+(v.me.stores===12?' Your treasury is full. Unclaimed pay returns to the issuer up to its capacity.':'')
  const camp=v.diplomacy?.camps?.find(c=>c.port===chosen.port)
  if(camp){
    if(chosen.course==='sheltered')$('packet-weather').textContent='The Saltglass pack road bypasses open water and both occupied quays.'
    $('packet-terms').textContent+=' '+(chosen.barred?'Passage barred. ETA assumes clearance. ':'')+'To receive pay, the issuer must hold '+quay[camp.port]+'. '+tiles[chosen.course==='sheltered'?camp.inland:camp.approach].name.split(' · ')[0]+' must be neutral, yours or the issuer’s. '+(cargo?.sealed?'A second blocked attempt unloads the crate unpaid.':'After one tide held, divert or risk losing the crate unpaid.')
  }
  const station=(camp?[camp]:v.diplomacy?.stations)?.find(p=>p.port===chosen.port && p.open && v.owners[p.tile]!==p.sponsor)
  if(station && !cargo)$('packet-terms').textContent+=' Deliver to earn a three-tide right to land and draw supply at '+tiles[station.tile].name.split(' · ')[0]+'. File within two tides of delivery for two stores and one order.'
  const saved=filed && filed.call===chosen.call && filed.from===chosen.from && filed.course===chosen.course
  const ordinaryFiled=saved && !filed.warrant
  if(chosen.warrantAvailable){
    const favoured=licence.next[chosen.sponsor]==='warrant'?'Exchange packets':'Ordinary packets'
    $('exchange-terms').textContent=favoured+' have the next berth if both file. The books alternate. An exchange packet costs 2 stores, spends the warrant on loading and cannot divert. Same 3-store pledge.'
    $('exchange-file').textContent=saved && filed.warrant?'Exchange packet filed':'File exchange packet · 2 stores'
    $('exchange-file').disabled=Boolean(saved && filed.warrant)
  }
  $('packet-submit').textContent=ordinaryFiled?'Sailing filed':cargo?(chosen.keep?'On course':'File diversion'):'File relief sailing'
  $('packet-submit').disabled=Boolean(chosen.keep || ordinaryFiled)
}
function drawLine(plan,cls){
  const ids=plan.legs.flatMap(l=>l.points)
  return ids.length?'<polyline class="'+cls+'" points="'+ids.map(i=>tiles[i].xy.join(',')).join(' ')+'"/>':''
}
// Mark the entrance where the engine holds the packet. Reefs retain their
// shape in still mode; the two short strokes play only for a changed forecast.
function swellPlate(v,plan,alternate){
  const wait=plan?.legs.find(l=>l.wait>0)
  const leg=wait??alternate?.legs.find(l=>l.wait>0)
  if(!leg){lastSwell=null;return {water:'',mark:''}}
  const id=[v.tide,plan.call,plan.course,leg.name,leg.tide,leg.wait].join('/')
  const animate=lastSwell!==id && !document.hidden
  lastSwell=id
  const [x,y]=tiles[leg.from].xy,[u,z]=tiles[leg.points[1]].xy
  const distance=Math.hypot(u-x,z-y),reach=Math.min(distance*.48,70)
  const cx=x+(u-x)*reach/distance,cy=y+(z-y)*reach/distance
  const map=$('map'),frame=map.viewBox.baseVal,rect=map.getBoundingClientRect()
  const scale=Math.min(rect.width/frame.width,rect.height/frame.height)
  if(!scale)return {water:'',mark:''}
  const points=leg.points.map(i=>tiles[i].xy.join(',')).join(' ')
  const level=wait?'held':'bypassed'
  const water='<g class="swell-ink swell-bank '+level+'" aria-hidden="true"><polyline class="swell-depth" points="'+points+'"/><polyline class="swell-edge" points="'+points+'"/></g>'
  const first=leg.tide-leg.wait,last=leg.tide-1
  const interval=first===last?'T'+first:'T'+first+'–'+last
  const markText=(wait?'Hold ':'Bypass ')+interval
  const width=Math.ceil(Math.max(leg.name.length,markText.length)*7.1)+(alternate?25:15)
  const px=(cx-frame.x)*scale+(rect.width-frame.width*scale)/2
  const dir=px+width+18<rect.width?1:-1
  const left=dir===1?16:-width-16
  const wave='<path d="M-9 1q4 1 6-4 2-4 6-3-3 3 0 5 2 2 6 1"/>'
  const toggle=alternate?' role="button" tabindex="0" data-compare-swell aria-label="Compare passages at '+leg.name+'" aria-controls="passages" aria-expanded="'+$('passages').open+'"':' aria-hidden="true"'
  const hit=alternate?'<rect class="swell-hit" x="'+Math.min(left,-16)+'" y="-14" width="'+(width+32)+'" height="50" rx="2"/>':''
  const mark='<g class="swell-ink swell-seal '+level+(animate?' arriving':'')+'" data-wait="'+leg.wait+'" data-port="'+leg.from+'"'+toggle+' transform="translate('+cx+' '+cy+') scale('+1/scale+')">'+
    '<path class="swell-lead" d="M0 0l'+(dir*12)+' 15h'+(dir*5)+'"/><path class="swell-disc" d="M0-12q7 1 13 6v11q-6 4-13 8-7-4-13-8V-6Q-7-11 0-12Z"/>'+
    '<g class="swell-breaker">'+wave+'</g><g class="swell-recede" transform="translate(0 4) scale(.8)">'+wave+'</g>'+
    '<rect x="'+left+'" y="2" width="'+width+'" height="33" rx="2"/><text x="'+(left+6)+'" y="15">'+leg.name+'</text><text class="swell-times" x="'+(left+6)+'" y="29">'+markText+'</text>'+(alternate?'<path class="swell-chevron" d="m'+(left+width-14)+' 16 3 3 3-3"/>':'')+hit+'</g>'
  return {water,mark}
}
export function packetInk(v){
  if(!packetMode(v))return ''
  const {stock,cargo,receipt,track}=v.relief
  const justSettled=lastTide===v.tide-1
  const animate=justSettled && receipt?.tide===v.tide && track && !matchMedia('(prefers-reduced-motion: reduce)').matches
  lastTide=v.tide
  const alt=chosen && options.find(q=>q.call===chosen.call&&q.from===chosen.from&&q.course!==chosen.course)
  const pilots=v.relief.pilots??[]
  const camps=v.diplomacy?.camps??[]
  const coords=[36,65,108,...camps.map(c=>c.port)].concat(pilots.flatMap(p=>p.points),...[chosen,alt].filter(Boolean).map(q=>q.legs.flatMap(l=>l.points))).map(id=>tiles[id].xy)
  const xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1])
  const left=Math.min(...xs)-49,top=Math.min(...ys)-47
  $('map').setAttribute('viewBox',[left,top,Math.max(...xs)-left+50,Math.max(...ys)-top+38].join(' '))
  const swell=swellPlate(v,chosen,alt)
  const flood=v.freshet
  const floodMark=flood && v.tide<flood.opens?'<g class="ferry-gauge packet-gauge" transform="translate('+tiles[58].xy+')"><circle r="13"/><path d="M-7 3q3-3 7 0t7 0M-7 7q3-3 7 0t7 0M0 0v-9m0 3h4m-4 3h3"/><text x="17" y="4">'+(v.tide<flood.crest?'Flood T'+flood.crest:'Reopens T'+flood.opens)+'</text></g>':''
  const nextFront=[...v.relief.fronts].sort((a,b)=>a.tide-b.tide)[0]
  const camp=camps.find(c=>c.port===chosen?.port)
  let gate=''
  if(camp){
    const id=chosen.course==='sheltered'?camp.inland:camp.approach
    const label=chosen.barred?'Check blockade':'Convoy gate'
    gate='<g class="pilot-mark" transform="translate('+tiles[id].xy+')"><path d="M-2 2v-19h56l-4 5 4 5H0"/><text x="24" y="-10">'+label+'</text></g>'
  }
  const tents=camps.map(c=>'<g transform="translate('+tiles[c.port].xy+')"><path d="M-14 8 0-12 14 8ZM0-12v-9l10 3-10 3" fill="#6c4f33" stroke="#f1dab1" stroke-width="2"/><text class="packet-label" y="22">'+quay[c.port]+'</text></g>').join('')
  const depots=[36,65,108].map(id=>{
    const name=quay[id]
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
  return '<defs>'+cutter+'</defs><g class="packet-ink" aria-hidden="true">'+swell.water+(alt?drawLine(alt,'packet-alternate'):'')+
    (chosen?drawLine(chosen,'packet-under')+drawLine(chosen,'packet-route'):'')+pilots.map(p=>{
      const [x,y]=tiles[p.points[Math.floor(p.points.length/2)]].xy
      return '<g class="pilot-mark" transform="translate('+x+' '+y+')"><path d="M0 3v-18h29l-4 5 4 5H1"/><text x="13" y="-8">P '+p.tide+'</text></g>'
    }).join('')+floodMark+depots+tents+gate+ship+'</g>'+swell.mark
}

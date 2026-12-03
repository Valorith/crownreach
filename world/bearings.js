import {greatSites as tiles,greatGraph as graph} from '/geography.js'
import {quay} from '/packet-view.js'
import {crossing} from '/coast.js'

const $=id=>document.getElementById(id)
const place=id=>tiles[id].name.split(' · ')[0]
const quayName=id=>quay[id]??place(id)
const crests={
  crown:'<path d="m-10-6 4 3 6-7 6 7 4-3-2 10H-8zM-8 7H8M-6 10H6"/>',
  packet:'<path d="M-12 5h24l-5 5H-6zM-1 4v-16L9 2H1M-4-8l-6 10h6zM-12 13q4-2 8 0t8 0 8 0"/>',
  sail:'<path d="M-10 8 8-9M1-9h7v7M-10-1v9h9"/><circle cx="-9" cy="8" r="2"/>',
  watch:'<path d="M-9-6 0-11l9 5v7c0 4-5 8-9 11-4-3-9-7-9-11zM-4 0l3 3 5-6"/>',
  filed:'<path d="M-9-10H5l4 4v16H-9zM4-10v5h5M-5 2l3 3 6-7"/>'
}
function stamp(kind){return '<circle r="15.5" class="stamp-rim"/>'+crests[kind]}
for(const icon of document.querySelectorAll('[data-emblem]'))icon.innerHTML=stamp(icon.dataset.emblem)
let draft=null,current=null
const storage=v=>'cr-folded-bearings-'+v.me.seat
export function entrance(v){
  const entry=v.entrance,form=$('join')
  $('charter-paths').hidden=!entry
  if(!entry)return
  if(form.parentElement!==$('entry-anchor'))$('entry-anchor').append(form)
  $('crown-path').disabled=entry.capital==null
  if(entry.capital==null)$('merchant-path').checked=true
  $('crown-terms').textContent=entry.capital==null?'Capital berths filled':place(entry.capital)+' · estate and 6 stores'
  $('landfall-field').hidden=!$('merchant-path').checked
}
export function forgetDraft(){
  if(draft){
    document.querySelector('.bearing-ink')?.remove()
    document.querySelectorAll('.bearing-captioned').forEach(el=>el.classList.remove('bearing-captioned'))
  }
  draft=null
}
function neutral(v){
  const affordable=v.routes.filter(r=>r.holding===null&&r.fee+2<=v.me.stores)
  const gateway=v.me.seat===0&&(v.me.supplied.includes(52)?58:52)
  return affordable.find(r=>r.to===gateway)??affordable.find(r=>tiles[r.to].estate||tiles[r.to].kind===5)??affordable[0]
}
function voyage(v,r,effort,reason){
  const t=tiles[r.to],storm=t.isle===v.forecast[0].region&&(t.port>=0||[3,6].includes(t.kind)||r.to===65)
  const policy=storm?'shelter':v.me.policy
  const cost=r.fee+effort
  return {kind:'sail',tile:r.to,cost,policy,order:{to:r.to,effort},title:reason||'Establish a holding',button:reason?.includes('lost')||reason?.includes('cut off')?'Plot recovery':'Plot a landing',
    note:place(r.to)+' · '+cost+' stores. '+(r.to===52?'This is the land approach to Pearl Roads.':r.to===35?(v.freshet?.closed?'The landing is flooded. It can supply the depot again from tide '+v.freshet.opens+'.':'Alder Ferry gives the depot a second approach.'):r.holding==null?'A successful landing adds a linked holding.':'Its current guard can hold the coast.'),
    preview:'At tide '+(v.tide+1)+', spend '+cost+' stores to attempt '+place(r.to)+'. '+(storm?'Shelter keeps your landing at full strength.':'Other captains can contest the landing.')}
}
function packet(v,q,reason){
  return {kind:'packet',tile:q.from,port:q.port,policy:v.me.policy,order:{type:'packet',call:q.call,from:q.from,course:q.course},
    title:reason||'Carry a relief crate',button:'Plot a sailing',cost:1,
    note:(q.barred?'Landing barred. Arrival requires clearance. ':'')+quayName(q.from)+' → '+quayName(q.port)+'. Pay one store to load. The issuer has pledged three.',
    preview:'At tide '+(v.tide+1)+', try to load one crate at '+quayName(q.from)+'. If your bid wins, expect '+quayName(q.port)+' on tide '+q.arrival+'.'}
}
function advice(v){
  const me=v.me, log=v.homecoming, o=me.order, next=v.tide+1
  if(o){
    let tile=me.home,kind='filed',port,preview
    if(o.type==='loft-berth'){preview='Apply for four tides of landing and supply at Marsh Fell.'}
    else if(o.type==='sedge-fit'){preview='Fit Sedge House with a public '+(o.plan==='wheel'?'twisting wheel':'drying loft')+'. Two stores and one local bast are used if the plot is still open.'}
    else if(o.type==='braid'||o.type==='braid-ship'){preview=o.type==='braid'?'Commission raincord at the upland loom.':o.course==='seine'?'Carry one coil to Marsh Net Loft for a seine.':'Dispatch the finished hawser to the Alder ferry.'}
    else if(o.type==='winter-transfer'){preview='Move the loaded pitch to Warden Steps for the lee cutter.'}
    else if(o.type==='well-build'){preview='Fit the public plot at Tamarisk Well.'}
    else if(o.type==='winter-run'){preview=o.course==='pans'?'Take pitch to seal the Fennec brine lift.':'Take rimepine pitch to the coastal net loft.'}
    else if(o.type==='regional-factor'){preview='Spend one earned trade credit on a six-tide local agent for spare cargo.'}
    else if(o.type==='regional-load'){preview='Your caravan tenders for a salt load on the '+(o.course==='ridge'?'ridge road':'well and barge route')+'.'}
    else if(o.type==='pilot-deed'){tile=65;preview='Sell the pilot station to Pearl for four stores.'}
    else if(o.type==='open-common'){tile=o.tile;preview='Give up Alder Downs at the tide and open it to ordinary landings.'}
    else if(o.type==='pool-ferry'){tile=o.bank;preview='Rig the Millpool cable for three stores if this bank stays supplied. Both banks can use the crossing in calm water.'}
    else if(o.type==='ward-build'){tile=o.tile;preview=(o.structure?(o.level===1?'Build ':'Roof ')+v.interregions.itemEdition.items[o.structure].label:o.level===1?'Build the drying floor':'Roof the salt loft')+' at Amber Dye Gardens. One additional rack opens to all captains.'}
    else if(o.type==='river-timber'){
      tile=8
      preview=o.use==='brace'?'Use the Willow Cut raft and two stores to keep every barge moving through the surge.':o.use==='sale'?'Haul the Willow Cut raft to the cooper for three credits.':'Rebuild the public towpath for every barge next tide.'
    }
    else if(o.type==='trade-draw'){preview='Transfer trading credit to the space in your treasury.'}
    else if(o.type==='packet'){
      const q=v.relief.quotes.find(q=>q.call===o.call&&q.from===o.from&&q.course===o.course)
      tile=o.from;kind='packet';port=v.relief.calls.find(c=>c.id===o.call)?.port
      preview=o.warrant?'If awarded, the sealed packet spends your warrant and two stores. Its destination and course are fixed.':me.cargo?'Your packet will attempt its filed diversion.':q?'If your bid wins, load at '+quayName(tile)+' for '+quayName(q.port)+', due tide '+q.arrival+'.':'Your bid will be checked against the available commission and cargo.'
    }else if(o.type==='build'){tile=o.tile;preview='Your crew checks title, supply and funds at '+place(tile)+' before building.'}
    else if(o.type==='timber'){tile=58;preview=o.rig?'Rig the twin lift. Three stores and one hawser raise both loads.':'Offer two stores for one timber load. Only accepted loads are charged.'}
    else if(o.type==='articles'){tile=v.diplomacy.offer?.tile??me.home;preview='The station checks your delivery and two stores before granting three tides of pilotage.'}
    else if(o.type==='pilot'){preview='Your charter bids for pilots on '+o.leg+' for tide '+o.tide+'.'}
    else{tile=o.to;kind='sail';const route=v.routes.find(r=>r.to===tile)
      preview=(v.queue?'Shared quay position '+v.queue+'. When cleared, attempt ':'Attempt ')+place(tile)+(route?' with '+(route.fee+o.effort)+' stores at stake.':'.')+' Rival orders resolve together.'}
    return {kind,tile,port,order:o,saved:true,title:'Filed for tide '+next,note:preview,button:'Review order'}
  }
  if(me.cargo){
    const c=v.relief.cargo,l=c.legs[0]
    return {kind:'packet',tile:c.at,port:c.port,saved:true,title:'Crate aboard at '+quayName(c.at),note:v.relief.receipt?.result==='camp held' && c.barred?(c.sealed?'Sealed packet.':'Divert if another receiver is open.')+' A second blocked attempt unloads the crate unpaid.':l.wait?'Hold for '+(l.washout?'the flooded landing':'swell')+' at tide '+next+'. Expected delivery on tide '+c.arrival+'.':'Next tide cross '+l.name+' toward '+quayName(c.port)+'. Expected delivery on tide '+c.arrival+'.',button:'Inspect passage'}
  }
  const lost=log?.lost?.at(-1)??log?.isolated?.at(-1)
  const last=v.relief.delivery,delivered=last&&log&&last.tide>log.since
  const reason=lost!=null?place(lost)+(log.lost.includes(lost)?' was lost':' is cut off'):delivered?'Delivered to '+quayName(last.tile):null
  if(lost!=null){
    const a=v.nextMoves.find(a=>a.kind==='sail'),r=a&&v.routes.find(r=>r.to===a.tile)
    if(r)return voyage(v,r,a.effort,reason)
  }
  if(me.mooring!=null || delivered){
    const q=[...v.relief.quotes].sort((a,b)=>b.standing-a.standing||a.arrival-b.arrival)[0]
    if(q)return packet(v,q,reason)
    const window=v.relief.pilotOffers[0]
    if(delivered && window)return {kind:'packet',tile:me.home,policy:me.policy,order:window,cost:6,title:reason,button:'Plot pilotage',
      note:'Your bonded charter can retain pilots on '+window.leg+' for tide '+window.tide+'.',
      preview:'Bid six stores next tide to open '+window.leg+' to all packets during the tide '+window.tide+' swell.'}
  }
  const r=neutral(v)
  if(r)return voyage(v,r,2,reason)
  if(me.policy==='shelter')return {kind:'watch',saved:true,tile:me.home,title:'Shelter stands for tide '+next,note:'Exposed producers continue working during the surge in '+v.regions[v.forecast[0].region]+'.',button:'Review policy'}
  return {kind:'watch',tile:me.home,button:'Review policy',title:reason||'Keep the coast supplied',note:'Tide '+next+' brings a surge to '+v.regions[v.forecast[0].region]+'. Shelter protects exposed producers.',policy:'shelter',order:null,preview:'Your producers keep working through the surge while Shelter stands.',cost:0}
}
export function bearings(v){
  const box=$('bearings'),back=$('bearing-reopen')
  if(!v.relief || !v.me){box.hidden=back.hidden=true;current=null;return}
  if(draft && draft.tide!==v.tide)draft=null
  const recent=v.tide-v.me.founded<=2||v.me.order||v.me.cargo||v.homecoming
  const folded=sessionStorage.getItem(storage(v))
  const on=folded==='open'||(folded!=='folded' && recent)
  box.hidden=!on;back.hidden=Boolean(on)
  // Keep the order and its chart together. The full dispatch remains within reach below.
  const map=$('map'),key=document.querySelector('.key')
  const coast=$('coast-report'),packet=$('packet-banner')
  if(on && (coast.previousElementSibling!==key || packet.previousElementSibling!==coast)){
    key.after(coast,packet)
  }else if(!on && packet.nextElementSibling!==map){
    box.after(coast);map.before(packet)
  }
  if(!on){current=null;return}
  const item=draft?.item??advice(v)
  current=item
  $('bearing-icon').innerHTML=stamp(item.saved?'filed':item.kind)
  $('bearing-title').textContent=draft?'Pencilled for tide '+(v.tide+1):item.title
  const text=draft?item.preview:item.note
  if($('bearing-note').textContent!==text)$('bearing-note').textContent=text
  $('bearing-act').textContent=draft?(item.order?.type==='pilot'?'Retain pilots':item.kind==='packet'?'File sailing':item.kind==='sail'?'File landing':'File policy')+(item.cost?' · '+item.cost+' store'+(item.cost===1?'':'s'):''):item.button
  box.classList.toggle('sealed',Boolean(item.saved))
}
export function fold(v,hide){draft=null;sessionStorage.setItem(storage(v),hide?'folded':'open');bearings(v)}
export function bearingAction(v){
  if(!current)return null
  if(draft){const item=draft.item;draft=null;return {file:item}}
  if(current.saved)return {review:current}
  draft={tide:v.tide,item:current}
  return {plot:current}
}
function packetCaptions(v,from,to){
  const map=$('map'),rect=map.getBoundingClientRect(),frame=map.viewBox.baseVal
  if(rect.width>520 || !rect.width || !rect.height || to==null || from===to)return ''
  const scale=Math.min(rect.width/frame.width,rect.height/frame.height)
  const port=(id,verb)=>{
    const [x,y]=tiles[id].xy,name=quayName(id),label=verb+' · '+name,width=label.length*5.9+12
    const projected=(x-frame.x)*scale+(rect.width-frame.width*scale)/2
    const offset=projected+width+13<rect.width?11:-width-11
    map.querySelector('[data-quay-name="'+id+'"]')?.classList.add('bearing-captioned')
    return '<g class="bearing-caption" transform="translate('+x+' '+y+') scale('+1/scale+')"><path d="M0 0l'+(offset>0?11:-11)+' 10"/><rect x="'+offset+'" y="3" width="'+width+'" height="16" rx="2"/><text x="'+(offset+5)+'" y="14">'+label+'</text></g>'
  }
  return port(from,v.me.cargo?'Aboard':'Load')+port(to,'Deliver')
}
export function bearingInk(v,packetMode,houseMode){
  if(!current||houseMode||(!draft && !current.saved))return ''
  const {kind,tile}=current
  if(current.order?.type==='pilot')return ''
  if(kind==='packet'&&!packetMode||kind!=='packet'&&packetMode)return ''
  const dest=tiles[tile];if(!dest)return ''
  let trail=''
  if(kind==='sail'){
    const near=[...graph[tile]]
    if(!v.freshet?.closed && v.ferry?.includes(tile))near.push(...v.ferry.filter(id=>id!==tile))
    const from=v.me.supplied.find(id=>near.includes(id))??(near.includes(v.me.home)?v.me.home:null)
    if(from!=null){
      const [x,y]=tiles[from].xy,[u,z]=dest.xy
      const path=v.ferry?.includes(tile)&&v.ferry.includes(from)?crossing:'M'+x+' '+y+'L'+u+' '+z
      trail='<path class="bearing-track" d="'+path+'"/>'
      const small=$('scope').getAttribute('aria-pressed')==='true'
      if(small){
        const nearbyLoss=(v.homecoming?.lost??[]).map(i=>tiles[i].xy).filter(([a,b])=>Math.hypot(a-u,b-z)<200)
        const xs=[x,u,...nearbyLoss.map(p=>p[0])],ys=[y,z,...nearbyLoss.map(p=>p[1])]
        $('map').setAttribute('viewBox',[Math.min(...xs)-95,Math.min(...ys)-65,Math.max(...xs)-Math.min(...xs)+190,Math.max(...ys)-Math.min(...ys)+130].join(' '))
      }
    }
  }
  const badge=kind==='packet'?'<circle r="14"/><path d="m11 11 4 4"/>':'<path d="m9 7 4 4 8-9"/>'
  const captions=kind==='packet'?packetCaptions(v,tile,current.port):''
  return '<g class="bearing-ink" aria-hidden="true">'+trail+'<g transform="translate('+dest.xy+')">'+badge+'</g>'+captions+'</g>'
}

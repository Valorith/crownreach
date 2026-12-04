import {bankSupply,showSupplyControl,showDowns,showPilotTender,showMillpool,pearlSignal,ferryMarks} from '/supply-line.js'
import {call,connection} from '/session.js'
import {cutOffFareNote} from '/foothold.js'
import {greatSites as tiles, greatGraph as graph} from '/geography.js'
import {deck} from '/deck.js'
import {showDispatch,returnPins,ports} from '/return.js'
import {packetMode,packetPanel,packetInk,pickPacket,packetOrder,togglePacket,setPacket} from '/packet-view.js'
import {millDesk,houseMode,toggleHouses,housePanel,drawHouses} from '/house-view.js'
import {entrance,bearings,bearingAction,bearingInk,fold,forgetDraft} from '/bearings.js'
import {roadsteadPanel,roadsteadInk} from '/roadstead-view.js'
import {coastalDefs,seabed,foreshore,surgeCrest,groundColors,parcelMarks,parcelNote,parcelPiece} from '/coastal-art.js'
import { harbourPieces } from '/pieces.js'
import { coastInk, coastPanel, switchCoast } from '/coast.js'
const $ = id => document.getElementById(id)
const interests = {1:'seeks coasts and ports',3:'seeks highlands and beacons',5:'seeks estates and woodland'}
const colours = ['#e3a659','#9bb4dc','#d9adcd','#a7c491','#b4a7dc','#b8cddb']
const policyNotes = {
  watch:'Your founding estate gains one guard while this policy stands. Equal strength holds.',
  harvest:'Gain one extra store per tide when at least one linked producer is working.',
  shelter:'Surging estates keep producing and voyages keep their full strength in the storm.'
}
let marks
let state, selected=0, refreshPending=false, reconnectPending=false, rendered=0
const updateDeck=deck({
  readChart:()=>call('/state'),
  submit:async(order,tide=state.tide,policy=state.me.policy)=>render(await call('/orders',{tide,policy,order})),
  signalTow:async()=>render(await call('/orders',{tide:state.tide,towSignal:true})),
  ledger:async work=>render(await call('/orders',{tide:state.tide,ledger:work})),
  moveMooring:async home=>render(await call('/moor',{tide:state.tide,home})),
  standWatch:async(policy,watchAt)=>render(await call('/orders',{tide:state.tide,policy,...(watchAt==null?{}:{watchAt}),standing:true})),
  found:async input=>render(await call('/found',input)),
  acknowledge:async()=>render(await call('/ack',{tide:state.tide})),
  reload:()=>refresh()
})
const chartPreference=me=>'cr-relief-chart.'+me.seat+'.'+me.founded
function chooseChart(me,relief){
  setPacket(relief);localStorage.setItem(chartPreference(me),relief?'relief':'coast')
}
function showError(error) { $('message').textContent=error.message }
function option(value,label) { return new Option(label,String(value)) }
function readTile(id) {
  selected=id
  const tile=tiles[id], owner=state.kingdoms[state.owners[id]], route=state.routes.find(r=>r.to===id)
  $('tile-name').textContent=tile.name
  const coast=tile.port>=0 || [3,6].includes(tile.kind) || (state.coast && tile.id===65)
  $('tile-reading').textContent=[owner ? owner.name : 'Unclaimed', state.regions[tile.isle],
    state.ferry && id===58 ? 'Harbour depot · produces when linked' : state.coast && id===65 ? 'Pilot station · produces when linked' : tile.estate ? 'Estate producer' : tile.kind===5 ? 'Woodland producer' : '',
    (state.me?.mooring===id?'Your shared home quay':!state.ferry && state.me?.supplied.includes(id) ? 'Linked to your home' : ''),
    state.me?.millReceipt?.tile===id&&state.me.millReceipt.tide===state.tide?'Mill grain received this tide': '',
    ...(id===58?Object.values(ferryMarks(state)):[]),
    pearlSignal(state,id),
    state.ferry ? parcelNote(state,id,marks) : '',
    ...(state.diplomacy?.public??[]).filter(a=>a.tile===id).map(a=>state.kingdoms[a.seat].name+' holds pilotage through tide '+a.until),
    coast && tile.isle===state.forecast[0].region ? 'Surge next tide' : '',
    route?.viaPool?'Via Millpool ferry':'',route ? 'Voyage fee '+route.fee+' stores' : ''].filter(Boolean).join(' · ')
  showPilotTender($('pilot-ledger'),state,id,async order=>{try{render(await call('/orders',{tide:state.tide,policy:state.me.policy,order}))}catch(e){showError(e)}})
  showDowns($('downs-log'),state,id,async order=>{
    try{render(await call('/orders',{tide:state.tide,policy:state.me.policy,order}));readTile(id)}catch(e){showError(e)}
  },inspectLanding)
  showMillpool($('pool-log'),state,id,tiles,async order=>{
    try{render(await call('/orders',{tide:state.tide,policy:state.me.policy,order}));readTile(id)}catch(e){showError(e)}
  },inspectLanding)
  function inspectLanding(next,crew){
    readTile(next)
    if(crew!=null){$('target').value=String(next);$('effort').value=String(crew);quote()}
    $('tile-name').tabIndex=-1;$('tile-name').focus()
  }
  const bank=bankSupply(state,id,graph)
  showSupplyControl($('bank-log'),bank,id,tiles,{
    inspect:next=>{readTile(next);$('map').querySelector('[data-id="'+next+'"]').focus({preventScroll:true})},
    plot:(next,crew)=>{readTile(next);$('target').value=String(next);$('effort').value=String(crew);quote();$('effort').focus()},
    watch:async(policy,watchAt)=>{
      try{render(await call('/orders',{tide:state.tide,standing:true,policy,...(watchAt==null?{}:{watchAt})}));readTile(id)}
      catch(error){showError(error)}
    }
  })
  $('bank-ink')?.remove()
  if(bank){
    const paths=bank.chain.slice(1).map((tile,i)=>{
      const [x,y]=tiles[bank.chain[i]].xy,[a,b]=tiles[tile].xy
      return bank.broken&&i===0?'M'+x+' '+y+'l'+(a-x)*.27+' '+(b-y)*.27+' M'+a+' '+b+'l'+(x-a)*.27+' '+(y-b)*.27:'M'+x+' '+y+'L'+a+' '+b
    }).join(' ')
    $('map').insertAdjacentHTML('beforeend','<g id="bank-ink" pointer-events="none" aria-hidden="true" fill="none" stroke-linecap="round"><path stroke="#634e38" stroke-width="5" d="'+paths+'"/><path stroke="#eee0aa" stroke-width="2" d="'+paths+'"/></g>')
  }
  housePanel(state,id)
  showMillPlan(state,houseMode(state)?state.houses?.sites.find(h=>h.tile===id):null)
  if($('works-layer'))$('works-layer').innerHTML=drawHouses(state,id)
  for (const t of $('map').querySelectorAll('[data-id]')) {
    const active=Number(t.dataset.id)===id
    t.classList.toggle('selected',active); t.setAttribute('tabindex',active?'0':'-1')
  }
}
function renderMap() {
  const mapFocused=$('map').contains(document.activeElement)
  const swellFocused=document.activeElement.hasAttribute('data-compare-swell')
  marks=parcelMarks(state)
  const radius=state.ferry?25.4:23
  const hull=Array.from({length:6},(_,i)=>{
    const a=(60*i-90)*Math.PI/180;return [radius*Math.cos(a),radius*Math.sin(a)].join(',')
  }).join(' ')
  const front=state.forecast[0].region
  const lanes=[]
  for (const t of tiles) for (const j of graph[t.id]) {
    if (t.id>=j) continue
    const [x,y]=t.xy,[a,b]=tiles[j].xy
    if (Math.hypot(a-x,b-y)>60) lanes.push('<path d="M'+t.xy+'L'+tiles[j].xy+'" />')
  }
  $('map').innerHTML=(state.ferry?'<defs>'+harbourPieces+coastalDefs+'</defs>'+seabed+foreshore(state):'')+'<g fill="none" stroke="#d9ca96" opacity=".6" stroke-dasharray="5 6">'+lanes.join('')+'</g>'+
    tiles.map(t=>{
      const owner=state.owners[t.id]
      const house=state.houses?.sites.find(h=>h.tile===t.id)
      const landmark=house?', '+(house.keeper==null?'vacant granary':house.kind==='crown'?'crown granary':'parish granary'):''
      const symbol=state.capitals.includes(t.id)?'♜':t.estate?'◇':t.kind===5?'♧':t.kind===1?'⌃':owner==null?'·':''
      const piece=state.ferry?parcelPiece(state,t,marks):'<text class="symbol" y="5">'+symbol+'</text>'
      const status=state.ferry?parcelNote(state,t.id,marks):''
      const surge=t.isle===front && (t.port>=0 || [3,6].includes(t.kind) || (state.coast && t.id===65))
      return '<g transform="translate('+t.xy+')"><polygon class="tile" role="button" aria-label="'+t.name+landmark+(status?', '+status:'')+'" data-id="'+t.id+'" points="'+hull+'" fill="'+(owner==null?(state.ferry?groundColors[t.kind]:'#b1b69c'):owner<6?colours[owner]:'hsl('+((owner*137)%360)+' 43% 65%)')+'" stroke="'+(surge?'#e8c982':'#6c806f')+'"/>'+piece+(surge?(state.ferry?surgeCrest:'<text class="symbol" x="10" y="-6">≋</text>'):'')+'</g>'
    }).join('')+(houseMode(state)?'':packetMode(state)?packetInk(state):state.ferry?coastInk(state):'<text class="place" x="525" y="318">MERIDIAN SOUND</text>')
  if(state.millpool?.built!=null){
    const [west,east]=state.millpool.banks.map(i=>tiles[i].xy)
    const x=state.millpool.open?(west[0]+east[0])/2:east[0]-21
    $('map').insertAdjacentHTML('beforeend','<g pointer-events="none" aria-hidden="true"><path d="M'+west+'L'+east+'" stroke="#705f40" stroke-width="3" stroke-dasharray="'+(state.millpool.open?'none':'4 5')+'"/><path d="M'+(x-7)+' '+west[1]+'h14l-3 4h-8z" fill="#39756c" stroke="#efe0ac"/></g>')
  }
  $('map').insertAdjacentHTML('beforeend',(packetMode(state)||houseMode(state)?'':returnPins(state))+(state.houses?'<g id="works-layer"></g>':''))
  $('map').insertAdjacentHTML('beforeend',bearingInk(state,packetMode(state),houseMode(state)))
  if(!houseMode(state))$('map').insertAdjacentHTML('beforeend',roadsteadInk(state))
  readTile(selected)
  if(mapFocused) {
    const focus=swellFocused && $('map').querySelector('[data-compare-swell]')
    const target=focus||$('map').querySelector('.tile[tabindex="0"]')
    target.focus({preventScroll:true})
  }
}
function surgeNext(tile){
  return tile && tile.isle===state.forecast[0].region && (tile.port>=0 || [3,6].includes(tile.kind) || (state.coast && tile.id===65))
}
function quote() {
  const me=state.me
  if (!me) return
  const id=$('target').value
  const route=id===''?null:state.routes.find(r=>r.to===Number(id))
  const effort=Number($('effort').value), cost=route?route.fee+effort:0
  $('effort').disabled=!route
  const tile=route && tiles[route.to]
  const surge=surgeNext(tile)
  $('quote').textContent=route ? 'Fee '+route.fee+' + '+effort+' committed = '+cost+' stores. Strength '+(effort-Number(surge && $('policy').value!=='shelter'))+(surge?' in the forecast surge.':'.') : 'No voyage. Your standing policy still applies.'
  if(route)$('quote').textContent+=cutOffFareNote(state)
  if(route && state.freshet && [35,52,58].includes(route.to) && state.tide<state.freshet.opens){
    const f=state.freshet
    $('quote').textContent+=' Alder Ferry closes on tide '+f.crest+' and takes orders across again on tide '+f.opens+'. Cairn Roads is the overland approach.'
  }
  $('send').disabled=cost>me.stores
  $('watch-at').disabled=$('policy').value!=='watch'
  $('policy-note').textContent=state.ferry && $('policy').value==='watch' ? 'One linked post gains one guard. Moving the watch leaves its former station at ordinary strength.' : policyNotes[$('policy').value]
}
let berthAlarm
function armBerthAlarm(){
  clearTimeout(berthAlarm)
  if(document.hidden||!state?.interregions?.fishery||!state.me)return
  const wait=state.due-Date.now()
  if(wait>0&&wait<2147483000)berthAlarm=setTimeout(()=>{if(!document.hidden)refresh()},wait+80)
}
function render(next,reset=true,visit=false) {
  const prior=state;state=next;rendered++
  if(connection)connection.lastTide=next.tide
  if(prior?.due!==next.due||Boolean(prior?.me)!==Boolean(next.me))armBerthAlarm()
  if(prior && JSON.stringify(prior.me?.order)!==JSON.stringify(state.me?.order))forgetDraft()
  if(!prior?.me && state.relief && state.me){
    const chart=localStorage.getItem(chartPreference(state.me))
    if(state.me.cargo || state.me.order?.type==='packet')setPacket(true)
    else if(state.me.order?.to!=null || state.homecoming?.lost.length)setPacket(false)
    else if(chart)setPacket(chart==='relief')
    else if($('account-charter'))setPacket(state.me.mooring!=null)
  }
  const charter=$('account-charter')
  if(charter){
    charter.hidden=!state.me
    if(state.me)charter.textContent=state.me.name+' · '+(state.me.mooring!=null?'Free merchant charter':'Founding crown')
  }
  entrance(state)
  document.body.classList.toggle('house-atlas',houseMode(state))
  coastPanel(state)
  showDispatch(state);ports(state)
  $('clock').textContent='Tide '+state.tide+' · next '+new Date(state.due).toLocaleString(undefined,{weekday:'short',hour:'2-digit',minute:'2-digit',timeZoneName:'short'})
  $('front').textContent=state.forecast.map(({tide,region})=>'Tide '+tide+' · surge in '+state.regions[region]).join('   /   ')
  $('join').hidden=!!state.me; $('realm').hidden=!state.me
  $('houses').replaceChildren(...state.kingdoms.filter(Boolean).map(k=>{
    const li=document.createElement('li')
    li.textContent=k.name+(k.npc?' · NPC · '+(state.coast ? (k.seat===3?'contests Pearl Roads':'contests Cairn Roads and the estates') : interests[k.seat]):'')+' · '+state.owners.filter(s=>s===k.seat).length+' holdings · '+k.seals+' service seals'
    return li
  }))
  $('register').textContent=state.journal.length?state.journal.slice().reverse().map(entry=>{
    const changes=new Set(entry.events.filter(event=>['claim','lapsed','common-opened'].includes(event.kind)).map(event=>event.tile)).size
    const berth=entry.events.find(event=>event.kind==='fishery-berth')
    const holder=berth&&state.kingdoms[berth.seat]
    const pool=entry.events.some(event=>event.kind==='pool-rigged')
    return 'Tide '+entry.tide+' · '+changes+' holdings changed hands'+(holder?' · '+holder.name+' won the loft berth until T'+berth.until:'')+(pool?' · Millpool ferry commissioned':'')
  }).join(' / '):'The first tide is ahead.'
  if (state.me) {
    const k=state.me
    $('title').textContent=k.name
    $('filed').textContent=k.order?.type==='pilot-deed'?'Pearl pilot deed filed for tide '+k.order.due+'.':k.order?.type==='open-common'?'Alder Downs handback filed for tide '+(state.tide+1)+'.':k.order?.type==='sedge-fit'?'Sedge House works filed for tide '+(state.tide+1)+'.':k.order?.type==='pool-ferry'?'Millpool ferry crew filed for tide '+(state.tide+1)+'.':k.order?.type==='well-build'?'Tamarisk works filed for tide '+(state.tide+1)+'.':k.order?.type==='ward-build'?'Public rack works filed for tide '+(state.tide+1)+'.':k.order?.type==='river-timber'?(k.order.use==='brace'?'Reedbank high walk':k.order.use==='sale'?'Timber sale':'Reedbank towpath repair')+' filed for tide '+(state.tide+1)+'.':k.order?.type==='loft-berth'?'Net loft berth application filed.':['braid','braid-ship'].includes(k.order?.type)?(k.order.type==='braid'?'Loom commission':'Raincord dispatch')+' filed for tide '+(state.tide+1)+'.':k.order?.type==='winter-transfer'?'Lee cutter transfer filed for tide '+(state.tide+1)+'.':k.order?.type==='winter-run'?'Pitch run filed for tide '+(state.tide+1)+'.':k.order?.type==='regional-factor'?'Salt factor retainer filed for tide '+(state.tide+1)+'.':k.order?.type==='regional-load'?(state.interregions?.itemEdition?.items[k.order.good??'salt']?.label??'Rose salt')+' tender filed for tide '+(state.tide+1)+'.':k.order?.type==='trade-draw'?'Trade balance requested for tide '+(state.tide+1)+'.':k.order?.type==='timber'?'Timber tender filed for tide '+(state.tide+1)+'.':k.order?.type==='articles'?'Harbour articles filed for tide '+(state.tide+1)+'.':k.order?.type==='build'?'Building charter filed for '+tiles[k.order.tile].name+'.':k.order?.type==='pilot'?'Pilot retainer filed for '+k.order.leg+', tide '+k.order.tide+'.':k.order?.type==='packet'?'Relief sailing filed for tide '+(state.tide+1)+'.':k.order?'Filed for tide '+(state.tide+1)+' · '+tiles[k.order.to].name+' · '+k.order.effort+' committed.':'No voyage filed for tide '+(state.tide+1)+'.'
    if(!k.order && state.relief?.cargo)$('filed').textContent='Packet under way. Your tide '+(state.tide+1)+' order is free.'
    if(k.mooring!=null){
      if(state.queue)$('filed').textContent+=' Quay position '+state.queue+'. Unspent until departure.'
      else if(k.portNotice?.result==='replot' && !k.order)$('filed').textContent='The previous sailing lost its route. No stores spent. Choose another landing.'
    }
    $('ledger').textContent=k.stores+'/'+(k.mooring!=null && !k.supplied.length && !k.reliefStanding?6:12)+' stores · '+k.supplied.length+' linked · '+k.burden+' upkeep per tide'+(k.arrears===null?'':' · '+tiles[k.arrears].name+' will lapse if the treasury closes empty again.')
    if(state.ledger){
      // The purse is global to the charter; goods are counted where they lie.
      const book=state.ledger,stored=book.holds.reduce((n,h)=>n+Object.values(h.items).reduce((a,b)=>a+b,0),0)
      $('ledger').textContent+=' · '+book.gold+' gold and '+book.silver+' silver in the purse · '+stored+(stored===1?' good':' goods')+' across '+book.holds.length+(book.holds.length===1?' tile shed':' tile sheds')
    }
    if (reset || prior?.tide!==state.tide || !prior?.me) {
      if(state.ferry){
        const choices=k.supplied.filter(i=>i!==k.home)
        $('watch-at').replaceChildren(...choices.map(id=>option(id,tiles[id].name)))
        if(choices.includes(state.watchPost))$('watch-at').value=String(state.watchPost)
        $('policy').querySelector('[value="watch"]').textContent='Post a coastal watch'
      }
      $('policy').value=k.policy
      $('target').replaceChildren(option('','Hold position'),...state.routes.map(r=>option(r.to,tiles[r.to].name+' · fee '+r.fee+(r.viaQuay?' · public quay':''))))
      $('target').value=String(k.order?.to??'');$('effort').value=String(k.order?.effort??2)
      selected=k.order?.tile??k.order?.bank??k.order?.to??(houseMode(state)?state.houses.sites.find(h=>h.keeper===k.seat)?.tile:undefined)??k.home
    }
    quote()
  }
  floodPanel(state);packetPanel(state);roadsteadPanel(state);bearings(state);renderMap();updateDeck(state,visit)
}
$('map').addEventListener('click',e=>{
  const el=e.target.closest('[data-id]'); if(!el)return
  const id=Number(el.dataset.id);readTile(id)
  if(state.routes.some(r=>r.to===id)){$('target').value=String(id);quote()}
})
$('map').addEventListener('keydown',e=>{
  const el=e.target.closest('[data-id]');if(!el)return
  if(['Enter',' '].includes(e.key)){e.preventDefault();el.dispatchEvent(new MouseEvent('click',{bubbles:true}));return}
  const d={ArrowRight:1,ArrowLeft:-1,ArrowDown:1,ArrowUp:-1}[e.key]
  if(d){e.preventDefault();readTile((selected+d+tiles.length)%tiles.length);$('map').querySelector('[tabindex="0"]').focus()}
})
for(const id of ['policy','target','effort'])$(id).addEventListener('change',()=>{if($('target').value!=='')readTile(Number($('target').value));quote()})
$('charter-paths').onchange=()=>ports(state)
$('found').onsubmit=async e=>{
  e.preventDefault()
  const path=state.entrance?($('merchant-path').checked?'merchant':'crown'):undefined
  const course=path==='merchant'||!$('landfall-field').hidden?{mooring:Number($('landfall').value)}:{}
  try{
    const next=await call('/found',{name:$('name').value,...course,path})
    if(path)chooseChart(next.me,next.me.mooring!=null)
    render(next);$('message').textContent='Charter granted.'
    if(next.relief)$('bearing-act').focus({preventScroll:true})
  }catch(err){$('charter-error').textContent=err.message;showError(err);await refresh()}
}
$('bearing-act').onclick=async()=>{
  const action=bearingAction(state);if(!action)return
  const item=action.file??action.plot??action.review
  try{
    if(action.review && item.order?.type==='loft-berth'){
      if(!$('voyage').hidden){$('voyage').scrollIntoView();$('deck-nav').click()}
      else $('fishery-ledger').scrollIntoView()
      return
    }
    if(action.review && ['braid','braid-ship','sedge-fit'].includes(item.order?.type)){
      const ledger=$('voyage').hidden
      if(ledger)$('jungle-ledger').scrollIntoView()
      else{$('voyage').scrollIntoView();$('deck-jungle').click()}
      if(item.order.type==='sedge-fit')$(ledger?'jungle-ledger':'jungle-slip').querySelector('[data-site=plait]')?.click()
      return
    }
    if(action.review && item.order?.type==='winter-run'){
      if(!$('voyage').hidden){$('voyage').scrollIntoView();$('deck-winter').click()}
      else $('winter-ledger').scrollIntoView()
      return
    }
    if(action.review && ['regional-load','trade-draw','regional-factor'].includes(item.order?.type)){
      if(!$('voyage').hidden){$('voyage').scrollIntoView();$('deck-march').click()}
      else $('march-ledger').scrollIntoView()
      return
    }
    if(action.review && item.order?.type==='timber'){$('flood-works').focus();return}
    if(action.review && item.order?.type==='articles'){$('roadstead').focus();return}
    if(action.file){
      const saved=await call('/orders',{tide:state.tide,policy:item.policy,order:item.order})
      render(saved);return
    }
    if(houseMode(state)!==(item.order?.type==='build'))toggleHouses()
    chooseChart(state.me,item.kind==='packet'||item.order?.type==='pilot')
    if(item.order?.type==='packet'){
      pickPacket('call',item.order.call);pickPacket('origin',item.order.from);pickPacket('course',item.order.course)
    }
    render(state,false);readTile(item.tile)
    if(item.order?.to!=null){
      $('target').value=String(item.tile);$('effort').value=String(item.order.effort)
    }
    if(item.policy)$('policy').value=item.policy
    quote()
    if(action.review){
      const id=item.order?.type==='build'?'works-site':item.order?.type==='pilot'?'pilot-window':item.kind==='packet'?'packet-desk':item.kind==='watch'?'policy':'target'
      $(id).focus()
    }
  }catch(error){showError(error);await refresh();$('bearing-note').textContent=error.message+' Review the current tide before filing.'}
}
$('bearing-fold').onclick=()=>{fold(state,true);render(state,false);$('bearing-reopen').focus()}
$('bearing-reopen').onclick=()=>{fold(state,false);render(state,false);$('bearing-act').focus()}
for(const id of ['map','orders','packet-form','passage-options','works-mode','packet-mode','scope','berth-register','works-site','return-actions','pilot-form']){
  $(id).addEventListener('click',e=>{if(!e.target.closest('[data-compare-swell]')){forgetDraft();if(state)bearings(state)}},true)
  $(id).addEventListener('change',()=>{forgetDraft();if(state)bearings(state)},true)
}
$('orders').onsubmit=async e=>{e.preventDefault();const id=$('target').value;try{
  render(await call('/orders',{tide:state.tide,policy:$('policy').value,...(state.ferry && $('policy').value==='watch' && $('watch-at').value!=='' ? {watchAt:Number($('watch-at').value)} : {}),order:id===''?null:{to:Number(id),effort:Number($('effort').value)}}))
  $('message').textContent='Orders saved for tide '+(state.tide+1)+'.'
}catch(err){showError(err);await refresh()}}
async function refresh(visit=false) {
  if(refreshPending){
    if(connection?.offline&&navigator.onLine&&!document.hidden)reconnectPending=true
    return
  }
  refreshPending=true
  const generation=rendered,linkRevision=connection?.revision
  let catchingUp=false
  try{
    do {
      const next=await call(visit?'/state?visit=1':'/state')
      if(generation!==rendered||linkRevision!==connection?.revision)return
      if(!next.settling){
        const reconnecting=connection?.offline
        if(reconnecting||JSON.stringify(next)!==JSON.stringify(state))render(next,false,visit&&(!reconnecting||!state))
        connection?.ready(next)
        if(catchingUp||reconnecting)$('message').textContent=''
        return
      }
      catchingUp=true
      $('clock').textContent='Updating the almanac · tide '+next.tide
      $('message').textContent='Settling missed tides. Your charter and filed orders are saved.'
      if(document.hidden)return
      await new Promise(resolve=>setTimeout(resolve,150))
    }while(!document.hidden)
  }catch(err){showError(err)}finally{
    refreshPending=false
    if(reconnectPending){
      reconnectPending=false
      if(connection?.offline&&navigator.onLine&&!document.hidden)void refresh(!state)
    }
  }
}
function suggest(i) {
  const action=state.nextMoves?.[i]
  if(!action)return
  if(action.kind==='sail'&&state.homecoming?.alder){
    if(houseMode(state))toggleHouses()
    chooseChart(state.me,false);render(state,false)
  }
  readTile(action.tile)
  if(action.kind==='sail'){
    $('target').value=String(action.tile)
    $('effort').value=String(action.effort)
  }else if(action.kind==='watch'){
    $('policy').value='watch';$('watch-at').value=String(action.tile)
  }else if(action.kind==='policy'){
    $('policy').value=action.policy
  }else if(action.kind==='moor'){
    $('shift-port').value=String(action.tile);$('confirm-moor').focus();return
  }else{
    $('map').querySelector('[data-id="'+action.tile+'"]').focus();
    $('message').textContent='Inspecting '+tiles[action.tile].name+'.';return
  }
  quote();$('send').focus()
  $('message').textContent='Draft ready. Save to file it for the next tide.'
}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-return-index]')
  if(el)suggest(Number(el.dataset.returnIndex))
})
$('map').addEventListener('keydown',e=>{
  const el=e.target.closest('[data-return-index]')
  if(el && ['Enter',' '].includes(e.key)){e.preventDefault();suggest(Number(el.dataset.returnIndex))}
})
$('confirm-moor').onclick=async()=>{try{render(await call('/moor',{tide:state.tide,home:Number($('shift-port').value)}))}catch(e){showError(e)}}
$('ack-return').onclick=async()=>{try{render(await call('/ack',{tide:state.tide}))}catch(e){showError(e)}}
$('scope').onclick=()=>{switchCoast();coastPanel(state);showDispatch(state);renderMap()}
$('works-mode').onclick=()=>{toggleHouses();render(state,true)}
$('home-grain-open').onclick=()=>{
  const report=state.homecoming?.grain
  const tile=report?.grant?.houseTile??report?.change?.tile??state.houses.sites.find(h=>h.keeper===state.me.seat)?.tile
  if(!houseMode(state))toggleHouses()
  render(state,true)
  if(tile!=null)readTile(tile)
  $('works-site').focus({preventScroll:true})
}
$('works-site').onchange=e=>readTile(Number(e.target.value))
const showMillPlan=millDesk($('works-desk').querySelector('.mill-plan'),async order=>{
  try{render(await call('/orders',{tide:state.tide,policy:state.me.policy,order}))}
  catch(error){showError(error);await refresh()}
})
$('works-file').onclick=async()=>{
  try{render(await call('/orders',{tide:state.tide,policy:state.me.policy,order:{type:'build',tile:selected}}));$('message').textContent='Building charter filed.'}
  catch(error){showError(error);await refresh()}
}
function floodPanel(v){
  const f=v.freshet,box=$('flood-works')
  box.hidden=!f
  if(!f)return
  const standing=v.tide>=f.opens,warning=v.tide<f.crest
  $('flood-title').textContent=standing?'Alder Ferry reopened':warning?'High water at Alder Ferry · tide '+f.crest:!f.closed?'Ferry ready for tide '+f.opens:'The Pearl landing is washed out'
  $('flood-reading').textContent=standing?'The cable ferry carries supply again. Sheltered packets can cross Pearl Roads.':
    'Flood tide '+f.crest+' closes ferry supply and sheltered packets at Pearl Roads. Cross from tide '+f.opens+'. Cairn Roads stays open overland. Outer waters follow their own forecast.'
  const filed=v.me?.order?.type==='timber'
  const receipt=v.me?.ferryReceipt
  const note=receipt?.tide===v.tide?(receipt.accepted?'Your load was accepted. ':'The yard was filled. Your stores were kept. '):''
  $('flood-tender').textContent=note+f.loads+'/'+f.required+' timber loads.'+(f.canFile?' Two stores and one order per load. Two loads reopen it from tide '+f.earliest+' if completed now. A lone load is spent.':f.loads===2?' The yard is full.':' The river will clear without more timber.')
  const button=$('file-timber')
  button.hidden=!v.me || !f.canFile
  button.textContent=filed?'Timber filed':v.me?.order?'Replace order · send timber':'Send timber · 2 stores'
  button.disabled=filed || (v.me?.stores??0)<f.price
}
$('file-timber').onclick=async()=>{
  try{forgetDraft();render(await call('/orders',{tide:state.tide,policy:state.me.policy,order:{type:'timber',crest:state.freshet.crest}}))}
  catch(e){showError(e);await refresh()}
}
$('roadstead-act').onclick=async()=>{
  const d=state.diplomacy
  if(d?.active){
    const p=d.active,route=state.routes.find(r=>r.to===p.tile)
    if(houseMode(state))toggleHouses()
    chooseChart(state.me,false);forgetDraft();render(state,false)
    readTile(p.tile)
    const [x,y]=tiles[p.port].xy,[u,z]=tiles[p.tile].xy
    $('map').setAttribute('viewBox',[Math.min(x,u)-90,Math.min(y,z)-60,Math.abs(u-x)+180,Math.abs(z-y)+120].join(' '))
    if(route){
      const surgePenalty=surgeNext(tiles[p.tile]) && $('policy').value!=='shelter'
      $('target').value=String(p.tile)
      $('effort').value=String(route.holding==null?1+Number(surgePenalty):3)
      quote()
      $('send').focus()
    }else $('map').querySelector('[data-id="'+p.tile+'"]').focus()
    return
  }
  const q=d?.offer
  if(!q)return
  try{forgetDraft();render(await call('/orders',{tide:state.tide,policy:state.me.policy,order:{type:'articles',service:q.service,sponsor:q.sponsor}}))}
  catch(e){showError(e);await refresh()}
}
$('packet-mode').onclick=()=>{
  if(state.me)chooseChart(state.me,!packetMode(state))
  else togglePacket()
  render(state,false)
}
for(const [id,key] of [['packet-call','call'],['packet-origin','origin']]){
  $(id).onchange=e=>{pickPacket(key,e.target.value);packetPanel(state);renderMap()}
}
$('berth-register').onclick=e=>{
  const b=e.target.closest('button[data-call]')
  if(b?.dataset.call){pickPacket('call',b.dataset.call);packetPanel(state);renderMap()}
}
const passages=$('passages')
function toggleFromPennant(e){
  if(!e.target.closest('[data-compare-swell]') || passages.hidden)return
  e.preventDefault()
  passages.open=!passages.open
  e.target.closest('[data-compare-swell]').setAttribute('aria-expanded',String(passages.open))
  if(passages.open){
    passages.querySelector('summary').focus({preventScroll:true})
    passages.scrollIntoView({block:'nearest'})
  }
}
$('map').addEventListener('click',toggleFromPennant)
$('map').addEventListener('keydown',e=>{
  if(e.key==='Enter'||e.key===' ')toggleFromPennant(e)
})
passages.ontoggle=()=>{
  $('map').querySelector('[data-compare-swell]')?.setAttribute('aria-expanded',String(passages.open))
}
passages.addEventListener('keydown',e=>{
  if(e.key==='Escape' && passages.open){
    passages.open=false
    const trigger=$('map').querySelector('[data-compare-swell]')??passages.querySelector('summary')
    if(trigger.hasAttribute('data-compare-swell'))trigger.setAttribute('aria-expanded','false')
    trigger.focus({preventScroll:true})
  }
})
$('passage-options').onclick=$('packet-courses').onclick=e=>{
  const button=e.target.closest('button[data-course]')
  if(button){pickPacket('course',button.dataset.course);packetPanel(state);renderMap()}
}
$('pilot-form').onsubmit=async e=>{
  e.preventDefault()
  try{render(await call('/orders',{tide:state.tide,policy:state.me.policy,order:JSON.parse($('pilot-window').value)}));$('message').textContent='Pilot retainer filed.'}
  catch(error){showError(error);await refresh()}
}
$('packet-form').onsubmit=async e=>{
  e.preventDefault()
  const order=packetOrder(e.submitter?.id==='exchange-file')
  if(!order)return
  try{render(await call('/orders',{tide:state.tide,policy:state.me.policy,order}));$('message').textContent='Manifest sealed for tide '+(state.tide+1)+'.'}
  catch(error){showError(error);await refresh()}
}
$('refresh').onclick=()=>refresh(true)
document.addEventListener('visibilitychange',()=>{armBerthAlarm();if(!document.hidden)refresh(true)})
connection?.listen(()=>refresh(!state))
setInterval(()=>{if(!document.hidden)refresh()},30000)
refresh(true)

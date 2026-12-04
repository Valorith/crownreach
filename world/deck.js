import {estateDesk} from '/house-view.js'
import {bankSupply,showSupplyControl,showDowns,showPilotTender,showMillpool,pearlSignal,npcTakeover,recentNpcTransfer,ferryMarks,alderStage} from '/supply-line.js'
import {greatSites as tiles,greatGraph as graph} from '/geography.js'
import {markSvg,readEditionMarks} from '/item-marks.js'
import {paperChart} from '/paper-chart.js'
import {strategicAtlas} from '/strategic-atlas.js'
import {cordOutlets} from '/cord-outlets.js'
import {chartShipment} from '/shipment-chart.js'
import {crestTicket} from '/crest-ticket.js'
import {leads,landingTerms,cutOffFareNote,berthIcon,berthSlip,returnBearing,returnBerths,stampWork} from '/foothold.js'
import {rainward} from '/jungle-catalog.js'
import {jungleDesk,reedSign} from '/jungle-instrument.js'
import {whiteReach} from '/winter-catalog.js'
import {winterDesk,iceSign,missedPitchOnReturn} from '/winter-instrument.js'
import {ochre,reedbankWard,hasTimberYard,rowanBay,towpathPhase,dustAt,reedbankMark} from '/regional-catalog.js'
import {wardDesk,wardBuildingName,regionalDesk,sign} from '/regional-instrument.js'
import {manifest,packetUnit,portName,stamp} from '/packet-instrument.js'
const $=id=>document.getElementById(id)
const names=['Harbour','Highlands','Beacon','Pass','Meadow','Woodland','Estate']
const glyphs={
 watch:'<path fill="#c3a063" d="M5 7 12 3l7 4v7q-2 4-7 7-5-3-7-7z"/><path d="M12 7v10M8 11h8"/>',
 mooring:'<circle cx="12" cy="5" r="2.5" fill="#dbb775"/><path d="M12 8v12m-4-9h8M3 13q1 6 9 8 8-2 9-8m-18 0 3 2m15-2-3 2"/>',
 helm:'<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/><path d="M12 2v8m0 4v8M2 12h8m4 0h8M5 5l5 5m4 4 5 5M19 5l-5 5m-4 4-5 5"/>',
 crown:'<path d="m3 7 4 3 5-6 5 6 4-3-2 11H5zM6 21h12"/>',
 chart:'<path d="m2 5 7-2 6 3 7-2v15l-7 2-6-3-7 2zm7-2v15m6-12v15"/>',
 ship:'<path fill="#b98650" d="M2 16h20l-4 5H7z"/><path fill="#f5df9f" d="M11 14V2l8 11zm-3-9v8H3z"/>',
 chest:'<path fill="#b78148" d="m3 8 9-5 9 5v10l-9 4-9-4z"/><path fill="#d4a763" d="m3 8 9-5 9 5-9 5z"/><path d="M12 13v8m-5-11 9-5"/>',
 stormCone:'<path d="M4 21V3h13v3"/><path fill="#edc078" d="m16 7 5 11H11z"/><path d="M12 15h8"/>',
 closedCross:'<path fill="#e0c79b" d="m5 4 7 6 7-6 2 2-7 7 6 6-2 2-6-6-7 6-2-2 7-7-7-6z"/>',
 wave:'<path d="M2 12q4-5 8-1t8 0l3-1M2 18q4-5 8-1t8 0l3-1M5 7l3-4h8"/>',
 scope:'<path d="m3 11 14-6 3 7-15 5zm11 3 3 6M9 15l-3 6"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',home:'<path d="m3 12 9-8 9 8M6 11v9h12v-9M10 20v-6h4v6"/>',
 x:'<path d="m6 6 12 12M18 6 6 18"/>',flag:'<path fill="#ce854d" d="m6 4 6 2 8-1-2 4 2 4-8 1-6-2z"/><path d="M5 21V3"/>',arrow:'<path d="M4 12h15m-5-5 5 5-5 5"/>',
}
function icon(name){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+glyphs[name]+'</svg>'}
function setLabel(id,title,glyph){const b=$(id);b.innerHTML=icon(glyph);b.setAttribute('aria-label',title);b.title=title}
const title=id=>tiles[id].name.split(' · ')[0]
export function deck({submit,readChart,signalTow,standWatch,moveMooring,found,reload,acknowledge}){
  const el=$('voyage'),canvas=$('coast-canvas'),ctx=$('deck-context')
  let state,coast,choice=null,unit=null,mode='idle',wide=false,folded=false,nextRoute=0,busy=false,notice='',disabled=false,effort=1
  let paper=false,shelveBearings=false
  const paperHost=$('paper-chart'),viewButton=$('deck-view')
  const chart=paperChart(paperHost,{
    pickTile:(id,kind)=>pick(id,kind,true),pickStop:pickMarch,canInspect:()=>Boolean(coast)&&!disabled,
    inspect(){
      if(!coast||disabled){$('deck-name').focus({preventScroll:true});return}
      setView(false);focusAfterZoom=true;positions(wide)
    }
  })
  function setView(flat){
    shelveBearings=flat && mode==='footing'
    paper=flat;paperHost.hidden=!flat;canvas.hidden=flat
    el.classList.toggle('paper-open',flat)
    viewButton.textContent=flat?'3D world':'2D chart'
    viewButton.setAttribute('aria-label',flat?'Show 3D world':'Show 2D strategic chart')
    viewButton.setAttribute('aria-pressed',String(flat))
    paint();viewButton.focus({preventScroll:true})
  }
  viewButton.onclick=()=>setView(!paper)
  $('paper-fallback').onclick=()=>{
    el.hidden=false;setView(true);el.scrollIntoView({behavior:'instant'})
    paperHost.querySelector('select').focus({preventScroll:true})
  }
  let bankReading=null,bearing=null
  let followingSalt=false
  function visitParcel(id){pick(id,id===reedbankWard.weighhouse?'Cart road':null,true);$('deck-name').focus({preventScroll:true})}
  const showWard=wardDesk($('estate-rack'),cmd=>busyRun(()=>submit(cmd))(),null,()=>visitParcel(reedbankWard.weighhouse))
  const scale=$('rowan-scale')
  scale.innerHTML=sign('stock')+'<span></span>'
  scale.onclick=()=>{
    if(rowanBay(state.interregions.regions[0])){pickMarch('rose');$('deck-name').focus({preventScroll:true})}
    else visitParcel(reedbankWard.estate)
  }
  const timberBerth=$('timber-berth')
  timberBerth.innerHTML=sign('timber')+'<span></span>'
  timberBerth.onclick=()=>{
    pickMarch('market')
    const tender=$('march-slip').querySelector('.river-tenders')
    const target=tender.hidden?$('deck-name'):tender.querySelector('small')
    target.focus({preventScroll:true})
  }
  const granaryControl=$('estate-granary')
  const showEstate=estateDesk(granaryControl,cmd=>busyRun(()=>submit(cmd))(),visitPlot,surveyPlot,id=>{
    pick(id,null,true);$('deck-name').focus({preventScroll:true})
  })
  function visitPlot(id){
    pick(id,null,true);granaryControl.open=true;surveyPlot()
    const menu=granaryControl.querySelector('select')
    const control=menu.offsetWidth?menu:granaryControl.querySelector('summary')
    control.focus({preventScroll:true})
  }
  function surveyPlot(){
    const active=mode==='tile'&&granaryControl.open&&!granaryControl.hidden&&!disabled
    const quote=active&&state?.houses?.quotes.find(q=>q.tile===choice)
    ctx.classList.toggle('granary-survey',Boolean(active))
    const mill=Boolean(active&&granaryControl.querySelector('.mill-plan[open]:not([hidden])'))
    coast?.surveyGranary(quote||mill?choice:null,mill)
    if(active&&coast)anchorCard()
  }
  granaryControl.addEventListener('toggle',surveyPlot)
  function firstPlot(v){return v.houses?.sites.find(h=>h.keeper===v.me?.seat)??v.houses?.quotes[0]}
  $('granary-survey').onclick=()=>{const site=firstPlot(state);if(site)visitPlot(site.tile)}
  let returnReceipt=null,berthFlash=null,focusAfterZoom=false,focusReturn=false
  // A captain can reach the ticket before the camera finishes traveling from the strategic view.
  ctx.addEventListener('focusin',()=>{focusAfterZoom=false})
  const labels=document.createElement('div');labels.className='sea-labels';labels.setAttribute('aria-hidden','true');el.append(labels)
  const capitals=tiles.filter(s=>s.port>=0)
  for(const p of capitals){const label=document.createElement('span');label.textContent=title(p.id);labels.append(label)}
  function logbook(){
    const destination=state?.homecoming?$('return-title'):$('logbook-title')
    destination.focus({preventScroll:true})
    destination.scrollIntoView({behavior:'instant',block:'start'})
  }
  for(const [id,label,g] of [['deck-ledger','Open logbook','chart'],['deck-close','Close selection','x'],['deck-wide','Strategic overview','scope'],['deck-plus','Zoom in','plus'],['deck-minus','Zoom out','minus'],['deck-home','Centre on home harbour','home'],['deck-refresh','Refresh tide','helm']])setLabel(id,label,g)
  $('deck-home').insertAdjacentHTML('beforeend','<small>Home</small>')
  $('deck-badge').innerHTML=icon('crown');$('deck-weather-icon').innerHTML=icon('wave');$('deck-balance-icon').innerHTML=icon('chest')
  const freight=manifest({submit,paint,plot:q=>coast?.frameVoyage(q),selectPort:(id,kind,quote)=>pick(id,kind,true,quote)})
  let station='rose',winterStation='frost',jungleStation='loom'
  let regionsOpen=false,leadKey=''
  const berth=berthSlip($('berth-slip'),{file:submit,land:id=>pick(id,null,true)})
  $('berth-slip').addEventListener('click',()=>{if(coast)anchorCard()})
  const berthLedger=berthSlip($('fishery-ledger'),{file:submit})
  $('region-index').innerHTML=icon('chart')+'<span>Regions</span>'
  $('region-index').onclick=()=>{regionsOpen=!regionsOpen;paint()}
  const standard=$('return-standard'),moveButton=$('standard-move')
  $('standard-stow').innerHTML=icon('x')
  function stow(){
    if(!bearing)return
    const focused=standard.contains(document.activeElement)
    bearing=null;standard.hidden=true;coast?.markReturn(null);atlas.boundary(state)
    if(focused)canvas.focus({preventScroll:true})
  }
  $('standard-stow').onclick=busyRun(acknowledge)
  function displayBearing(next,center){
    bearing=next
    atlas.boundary(state,next.alder?next:null)
    $('standard-place').textContent=next.label??(title(next.tile)+(next.change==='lost'?' lost':' cut off'))
    $('standard-time').textContent=next.detail??('Since tide '+next.since)
    moveButton.hidden=!next.move
    if(next.move && moveButton.dataset.label!==next.move.title){
      moveButton.innerHTML=(next.move.kind==='trade'?sign('cart'):icon('flag'))+'<span></span>'
      moveButton.lastElementChild.textContent=next.move.title
      moveButton.dataset.label=next.move.title
    }
    if(center&&coast){
      coast.markReturn(next.tile,next.change,state.me.seat)
      coast.choose(next.tile,true)
    }
    if(coast)positions(wide)
  }
  moveButton.onclick=()=>{
    const move=bearing?.move
    if(!move)return
    stow()
    if(move.kind==='filed'){
      const filed=$('filed')
      filed.scrollIntoView({block:'center',behavior:'instant'});filed.tabIndex=-1;filed.focus({preventScroll:true})
      return
    }
    if(move.site)visitLead(move)
    else{pick(move.tile,null,true);if(move.effort){effort=move.effort;paint()}}
    $('deck-name').focus({preventScroll:true})
  }
  let charterPort=null
  const ports=()=>state.me?state.moorings:state.entrance?.ports??[]
  function startingPort(){
    const options=ports()
    return options.find(p=>p.home===charterPort)??options.find(p=>p.home===choice&&p.open>0)??options[0]
  }
  function surveyPort(home){
    const port=ports().find(p=>p.home===home)
    if(!port)return
    stow();folded=false;mode='moor';regionsOpen=false;choice=home;unit=null;notice=''
    coast?.markMarch(null,null);coast?.choose(home,true);paint()
  }
  function leaveSurvey(){
    if(state.me){showFooting();$('moor-open').focus({preventScroll:true})}
    else{mode='found';paint();$('moor-found-open').focus({preventScroll:true})}
  }
  function turnPort(step){
    const list=ports(),index=list.findIndex(p=>p.home===choice)
    if(list.length)surveyPort(list[(index+step+list.length)%list.length].home)
  }
  $('moor-prev').innerHTML=icon('arrow');$('moor-next').innerHTML=icon('arrow')
  $('moor-prev').onclick=()=>turnPort(-1);$('moor-next').onclick=()=>turnPort(1)
  $('moor-open').innerHTML=icon('mooring')+'<span>Compare moorings</span>'
  $('moor-found-open').innerHTML=icon('mooring')+'<span></span>'
  function openSurvey(){
    if(!state.me)charterPort=startingPort()?.home??null
    surveyPort(state.me?.mooring??charterPort)
    if(mode==='moor')$('deck-name').focus({preventScroll:true})
  }
  $('moor-open').onclick=openSurvey;$('moor-found-open').onclick=openSurvey
  $('moor-use').onclick=busyRun(async()=>{
    if(state.me){
      if(choice!==state.me.mooring)await moveMooring(choice)
      showFooting();$('deck-name').focus({preventScroll:true})
    }else{
      charterPort=choice;mode='found';paint();$('deck-founder').querySelector('[type=submit]').focus({preventScroll:true})
    }
  })
  $('deck-founder').addEventListener('change',()=>paint())
  function showFooting(){
    shelveBearings=false
    stow()
    if(!state?.me)return
    folded=false;freight.reset();mode='footing';choice=state.me.home;unit=null;notice=''
    coast?.markMarch(null,null);coast?.choose(choice,true);paint()
  }
  function visitLead(q){
    if(q.review==='cutter'||q.review==='pans')winter.chooseCourse(q.review)
    if(q.review==='quick')jungle.choosePattern('quick')
    pickMarch(q.site)
    if(q.kind==='trade'&&ochre.nodes[q.site]?.role==='producer')desk.openDispatch()
  }
  function paintLeads(v){
    const options=leads(v,title),transfer=recentNpcTransfer(v)
    if(transfer)options.push({kind:'land',tile:transfer.tile,title:'Inspect '+title(transfer.tile),
      hint:transfer.owner+' took '+tiles[transfer.tile].address+' · T'+transfer.tide})
    const key=JSON.stringify(options)
    if(key===leadKey)return
    leadKey=key;const box=$('footing-choices');box.replaceChildren()
    let workRail
    for(const q of options){
      const btn=document.createElement('button');btn.type='button'
      btn.innerHTML=(q.kind==='packet'?stamp('load'):q.mark?markSvg(q.mark):q.kind==='land'?icon('flag'):q.kind==='watch'?icon('watch'):q.kind==='berth'?berthIcon:sign('cart'))+'<span><b></b><small></small></span>'
      btn.querySelector('b').textContent=q.short??q.title;btn.querySelector('small').textContent=q.hint
      if(q.review){
        if(!workRail){workRail=document.createElement('div');workRail.className='footing-work';box.append(workRail)}
        const label=q.title+' · '+q.detail+' · '+q.hint
        btn.setAttribute('aria-label',label);btn.title=label
      }
      btn.onclick=e=>{
        if(q.kind==='packet')pick(q.tile,'Receiving quay',true,q.quote)
        else if(q.site)visitLead(q);else pick(q.tile,null,true)
        if(e.detail===0)$('deck-name').focus({preventScroll:true})
      }
      const parent=q.review?workRail:box
      parent.append(btn)
    }
    if(!options.length)box.textContent='No affordable opening this tide.'
  }
  const allStops={...ochre.nodes,...whiteReach.nodes,...rainward.nodes}
  let survey=null
  const atlas=strategicAtlas($('strategic-atlas'),$('shipment-ledger'),{
    redraw:()=>positions(wide),
    name:id=>typeof id==='number'?portName(id):allStops[id].name,
    visit:(id,works)=>{
      focusAfterZoom=true
      if(works==='return'){
        const next=returnBearing(state)
        if(next?.alder){focusAfterZoom=false;focusReturn=true;displayBearing(next,true)}
        return
      }
      if(typeof id==='number')pick(id,tiles[id].landmark==='quay'||works==='boundary'?null:works?'Alder ferry':'Receiving quay',true);else pickMarch(id)
    },
    reviewCord:(source,course,log)=>{
      if(log){
        jungleLedger.chooseCourse(course);jungleStation=source;paint()
        const panel=$('jungle-ledger');panel.scrollIntoView({block:'center'})
        panel.querySelector('h3').tabIndex=-1;panel.querySelector('h3').focus({preventScroll:true})
      }else{jungle.chooseCourse(course);focusAfterZoom=true;pickMarch(source)}
    },
    inspectCourse:(way,site,source)=>{
      desk.chooseCourse(way);survey={site,source};focusAfterZoom=true;pickMarch(site)
    },
    goLedger:(id,works)=>{
      if(typeof id==='number'){
        const panel=$(works?'flood-works':'packet-desk')
        panel.scrollIntoView({block:'center'});panel.focus({preventScroll:true});return
      }
      const jungle=Boolean(rainward.nodes[id]),winter=Boolean(whiteReach.nodes[id])
      if(jungle)jungleStation=id;else if(winter)winterStation=id;else station=id
      paint()
      const panel=$(jungle?'jungle-ledger':winter?'winter-ledger':'march-ledger')
      panel.scrollIntoView({block:'center'})
      const title=panel.querySelector('h3');title.tabIndex=-1;title.focus({preventScroll:true})
    }
  })
  const regionPins=new Map()
  function stopSalt(){
    followingSalt=false;coast?.followSalt(false)
  }
  function toggleSalt(){
    if(followingSalt){
      stopSalt();paint()
      const button=(disabled?$('march-ledger'):$('march-slip')).querySelector('.salt-relay')
      if(button.hidden){
        const heading=disabled?$('march-ledger').querySelector('h3'):$('deck-name')
        heading.tabIndex=-1;heading.focus({preventScroll:true})
      }
      return
    }
    const own=state.interregions?.own
    const at=own?.cargo?.region==='ochre'?own.cargo.at:state.me?.order?.type==='regional-load'?state.me.order.source:
      own?.receipt?.result==='sold'?'market':null
    if(!at)return
    if(disabled)station=at
    else pickMarch(at)
    followingSalt=at!=='market'||Boolean(own?.cargo)
    coast?.followSalt(followingSalt);paint()
    if(!followingSalt){
      const heading=disabled?$('march-ledger').querySelector('h3'):$('deck-name')
      heading.tabIndex=-1;heading.focus({preventScroll:true})
    }
  }
  const relayControls={readChart,follow:toggleSalt,isFollowing:()=>followingSalt,reload}
  const desk=regionalDesk($('march-slip'),{visitPitch:()=>pickMarch(winter.selectPanRun(state.interregions.winter.stock)),visitTimberYard:()=>{pick(reedbankWard.timber,null,true);$('deck-name').focus({preventScroll:true})},visitWard:()=>{pick(reedbankWard.estate,null,true);$('deck-name').focus({preventScroll:true})},...relayControls,file:submit,signalTow,onCourse:paint,pick:pickMarch,plot:(s,c)=>coast?.markMarch(s,c)})
  const ledgerDesk=regionalDesk($('march-ledger').lastElementChild,{visitPitch:()=>{winterStation=winterLedger.selectPanRun(state.interregions.winter.stock);paint();$('winter-ledger').scrollIntoView({block:'center'});$('winter-ledger').querySelector('.winter-file').focus()},...relayControls,file:submit,signalTow,pick:id=>{stopSalt();station=id;paint()},plot:()=>{}})
  const winter=winterDesk($('winter-slip'),{file:submit,readChart,reload,pick:pickMarch,plot:(s,c,both)=>coast?.markMarch(s,c,both)})
  const winterLedger=winterDesk($('winter-ledger').lastElementChild,{file:submit,readChart,reload,pick:id=>{if(ochre.nodes[id]){station=id;paint();$('march-ledger').scrollIntoView({block:'center'});const title=$('march-ledger').querySelector('h3');title.tabIndex=-1;title.focus();return}winterStation=id;paint()},plot:()=>{}})
  const jungle=jungleDesk($('jungle-slip'),{file:submit,readChart,reload,pick:pickMarch,plot:(s,c,both)=>coast?.markMarch(s,c,both)})
  const jungleLedger=jungleDesk($('jungle-ledger').lastElementChild,{file:submit,readChart,reload,pick:id=>{
    if(id==='loft'){winterStation=id;paint();$('winter-ledger').scrollIntoView({block:'center'});$('winter-ledger').querySelector('button')?.focus({preventScroll:true});return}
    jungleStation=id;paint()
  },plot:()=>{}})
  $('deck-jungle').innerHTML=reedSign('plait')+'<span>Rainward</span>'
  $('deck-jungle').onclick=()=>{const t=state.interregions.own;pickMarch(t?.cargo?.region==='rainward'?t.cargo.at:t?.braid?.site??(t?.reedReceipt?.result==='delivered'?rainward.courses[t.reedReceipt.course]?.stops.at(-1)??'winch':'loom'))}
  const crestTools={saltIcon:sign('stock'),ropeIcon:sign('coil')}
  const crestMap=crestTicket($('crest-offers'),{...crestTools,visit:id=>{
    if(id==='timber'){$('deck-action').focus();return}
    pickMarch(id);$('deck-name').focus({preventScroll:true})
  }})
  const crestLedger=crestTicket($('crest-ledger'),{...crestTools,visit:id=>{
    if(id==='timber'){$('file-timber').focus();return}
    const inland=Boolean(rainward.nodes[id])
    if(inland)jungleStation=id;else station=id
    paint()
    const panel=$(inland?'jungle-ledger':'march-ledger')
    panel.scrollIntoView({block:'center'})
    panel.querySelector('button[aria-pressed=true], button:not(:disabled)').focus({preventScroll:true})
  }})
  $('deck-rig').onclick=()=>pickMarch('winch')
  $('deck-winter').innerHTML=iceSign('gate')+'<span>White Reach</span>'
  $('deck-winter').onclick=()=>{const t=state.interregions.own;pickMarch(t?.cargo?.region==='white'?t.cargo.at:t?.winterReceipt?.result==='delivered'?(t.winterReceipt.at??'loft'):'frost')}
  $('deck-march').innerHTML=sign('mesa')+'<span>Ochre March</span>';$('deck-march').onclick=()=>pickMarch((state.interregions?.own?.cargo?.region==='ochre'?state.interregions.own.cargo.at:null)??(state.interregions?.own?.receipt?.result==='sold'?'market':'rose'))
  function canVisitEarnedBerth(v){
    const fish=v.interregions.fishery
    return fish?.canFile&&v.homecoming&&fish.stamp?.tide>v.homecoming.since&&!v.me.order&&!v.me.cargo&&!v.interregions.own?.cargo
  }
  const post=$('return-post'),postLinks=post.querySelector('div')
  function readingFerryReturn(v){return mode==='tile'&&unit==='Alder ferry'&&Boolean(v.homecoming?.ferryService)}
  function showReturnPost(v){
    const receipt=mode==='march'&&returnReceipt?.site===station&&!returnReceipt.stamp&&v.homecoming?.delivery
    const calls=receipt?returnBerths(v,v.homecoming.since):[]
    const previous=post.contains(document.activeElement)?document.activeElement.dataset.call:null
    const pitch=Boolean(receipt&&station==='fennec')
    ctx.classList.toggle('return-pitch',pitch)
    post.hidden=!pitch&&calls.length===0
    post.firstElementChild.hidden=!calls.length
    const sale=receipt?.sale!=null&&station==='market'
    ctx.classList.toggle('return-market',Boolean(sale&&calls.length))
    $('return-market').hidden=!sale&&!pitch
    $('return-market').textContent=pitch?'Inspect salt rack':'Inspect market'
    const ids=calls.map(c=>c.id).join('/')
    if(post.dataset.calls!==ids){
      postLinks.replaceChildren(...calls.map(c=>{
        const b=document.createElement('button');b.type='button';b.dataset.call=c.id
        b.innerHTML=stamp(c.sponsor===3?'meridian':'slate')+'<span></span><small></small>'
        b.querySelector('span').textContent=portName(c.port)
        b.querySelector('small').textContent='Before T'+c.expires
        b.setAttribute('aria-label','Inspect '+portName(c.port)+' relief berth, file before tide '+c.expires)
        return b
      }))
      post.dataset.calls=ids
      if(previous)(Array.from(postLinks.children).find(b=>b.dataset.call===previous)??$('deck-name')).focus({preventScroll:true})
    }
    const close=$('deck-close'),meaning=receipt||readingFerryReturn(v)?'Mark return report read and close':'Close selection'
    if(close.title!==meaning){close.title=meaning;close.setAttribute('aria-label',meaning)}
  }
  $('return-market').onclick=busyRun(async()=>{
    await acknowledge()
    $('deck-name').focus({preventScroll:true})
  })
  post.onclick=e=>{
    const id=e.target.closest('button')?.dataset.call
    if(!id||!state.homecoming)return
    const since=state.homecoming.since
    busyRun(async()=>{
      await acknowledge()
      const berth=returnBerths(state,since).find(c=>c.id===id)
      if(berth)pick(berth.port,'Receiving quay',true)
      else{notice='That berth is no longer available.';paint()}
      $('deck-name').focus({preventScroll:true})
    })()
  }
  function visitStamp(v){
    const stamp=v.interregions.fishery.stamp
    returnReceipt={site:'loft',tide:stamp.tide,label:stampWork(stamp),stamp:true}
    pickMarch('loft')
  }
  function pickMarch(place,locateLoad=false){
    const cart=place==='well-cart'&&state?.interregions?.winter?.panLift?.cartDue
    const id=cart?'well':place
    if(!allStops[id])return
    if(mode!=='march'||station!==id){desk.discard();winter.discard();jungle.discard()}
    stopSalt()
    if(survey&&id!==survey.site)survey=null
    stow()
    regionsOpen=false
    if(returnReceipt?.site!==id)returnReceipt=null
    if(mode!=='march')freight.reset()
    folded=false;mode='march';station=id;choice=null;unit=cart?'well-cart':null;notice=''
    coast?.choose(null)
    if(locateLoad===true)coast?.locateLoad(id)
    else coast?.marchFocus(id)
    paint()
  }
  const pins=$('freight-pennants'),portButtons=new Map()
  function posts(v){
    if(v.interregions&&!regionPins.size){
      for(const [id,n] of Object.entries(ochre.nodes).filter(([,n])=>['buyer','producer'].includes(n.role))){
        const b=document.createElement('button');b.type='button';b.hidden=true;b.innerHTML=sign(n.role==='buyer'?'fish':'salt')
        b.title='Inspect '+n.name;b.setAttribute('aria-label',b.title);b.onclick=()=>pickMarch(id)
        $('march-pennants').append(b);regionPins.set(id,b)
      }
    }
    const stage=reedbankMark(v.interregions?.regions[0],v.tide,v.interregions?.itemEdition),market=regionPins.get('market')
    if(stage&&market&&market.title!==stage.name){
      market.innerHTML=sign(stage.glyph);market.title=stage.name
      market.setAttribute('aria-description',stage.name)
    }
    if(v.interregions?.winter&&!regionPins.has('frost')){
      for(const id of ['frost','drift','loft','gate']){
        const b=document.createElement('button');b.type='button';b.hidden=true;b.innerHTML=iceSign(id)
        b.title='Inspect '+allStops[id].name;b.setAttribute('aria-label',b.title);b.onclick=()=>pickMarch(id)
        $('march-pennants').append(b);regionPins.set(id,b)
      }
    }
    if(v.interregions?.jungle&&!regionPins.has('loom')){
      for(const id of ['loom','plait','winch','sill']){
        const b=document.createElement('button');b.type='button';b.hidden=true;b.innerHTML=reedSign(id)
        b.title='Inspect '+allStops[id].name;b.setAttribute('aria-label',b.title);b.onclick=()=>pickMarch(id)
        $('march-pennants').append(b);regionPins.set(id,b)
      }
    }
    const calls=new Map((v.relief?.quotes??[]).map(q=>[q.port,q]))
    for(const [id,b] of portButtons)if(!calls.has(id)){b.remove();portButtons.delete(id)}
    for(const [id,q] of calls){
      if(portButtons.has(id))continue
      const b=document.createElement('button');b.type='button';b.hidden=true
      b.innerHTML=stamp(q.sponsor===3?'meridian':'slate');b.setAttribute('aria-label','Relief berth at '+portName(id));b.title=b.getAttribute('aria-label')
      b.onclick=()=>pick(id,'Receiving quay',!wide)
      portButtons.set(id,b);pins.append(b)
    }
  }
  function positions(isWide){
    wide=isWide;el.dataset.wide=String(wide);$('deck-wide').setAttribute('aria-pressed',String(wide))
    if(!coast||disabled)return
    if(paper){
      ctx.classList.remove('chart-tag','under-chart','over-parcel');$('deck-unfold').hidden=true
      return
    }
    if(bearing){
      const pt=coast.project(bearing.tile,.68),width=el.clientWidth,height=el.clientHeight
      standard.hidden=(wide&&bearing.alder)||pt.x<0||pt.x>width||pt.y<84||pt.y>height-50
      if(!standard.hidden){
        if(focusReturn){focusReturn=false;moveButton.focus({preventScroll:true})}
        const x=Math.max(6,Math.min(width-standard.offsetWidth-6,pt.x-standard.offsetWidth/2))
        const y=Math.max(80,pt.y-standard.offsetHeight-14)
        standard.style.left=Math.round(x)+'px';standard.style.top=Math.round(y)+'px'
      }
    }
    const tag=wide&&folded&&['tile','march'].includes(mode)
    ctx.classList.toggle('chart-tag',tag);$('deck-unfold').hidden=!tag
    atlas.draw(wide,coast)
    const charting=wide&&Boolean(state?.interregions?.fishery)
    el.classList.toggle('world-overview',charting)
    ctx.classList.toggle('under-chart',charting&&(mode==='footing'||mode==='march'||mode!=='found'&&$('strategic-atlas').dataset.tracking==='true'))
    if(charting){
      if(tag&&!ctx.classList.contains('under-chart'))anchorCard()
      else ctx.classList.remove('over-parcel')
      return
    }
    anchorCard()
    if(focusAfterZoom&&!ctx.hidden){
      const heading=$('deck-name');heading.focus({preventScroll:true})
      focusAfterZoom=document.activeElement!==heading
    }
    const marker=$('deck-unit'),pin=coast.unitPin()
    marker.hidden=!pin || pin.x<0 || pin.x>el.clientWidth-8 || pin.y<108 || pin.y>el.clientHeight-110 || (!wide&&mode==='tile'&&unit===pin.unit&&choice===pin.id&&pin.unit!=='Packet landing')
    if(!marker.hidden){
      const receipt=state?.relief?.receipt
      const received=pin.unit==='Packet landing' && receipt?.result==='delivered' && receipt.tide===state.tide
      const label=received?'Delivery received at '+portName(receipt.tile)+', '+receipt.credited+' stores':'Inspect '+pin.unit.toLowerCase()
      if(marker.title!==label){
        setLabel('deck-unit',label,pin.unit==='Shore company'?'flag':pin.unit==='Packet caravan'?'chest':'ship')
        if(received)marker.innerHTML=stamp('load')+'<b>+'+receipt.credited+'</b>'
      }
      marker.classList.toggle('delivery-seal',received)
      marker.style.left=Math.min(pin.x,el.clientWidth-48).toFixed(1)+'px';marker.style.top=pin.y.toFixed(1)+'px'
    }
    const ferry=$('deck-ferry'),fp=coast.ferryPin()
    ferry.hidden=!fp || unit==='Alder ferry' || fp.x<20 || fp.x>el.clientWidth-40 || fp.y<96 || fp.y>el.clientHeight-86
    if(!ferry.hidden){ferry.style.left=fp.x+'px';ferry.style.top=fp.y+'px'}
    const used=[]
    for(const [id,b] of regionPins){
      const p=coast.marchPin(id,false,true)
      b.hidden=(mode==='march'&&(station===id||!wide&&(station==='gate'&&whiteReach.nodes[id]||station==='sill'&&rainward.nodes[id])))||p.x<24||p.x>el.clientWidth-24||p.y<90||p.y>el.clientHeight-76
      if(!b.hidden){b.style.left=p.x+'px';b.style.top=p.y+'px';used.push(p)}
    }
    for(const [id,b] of portButtons){
      const p=coast.project(id,.67)
      b.hidden=p.x<28||p.x>el.clientWidth-26||p.y<86||p.y>el.clientHeight-72||(unit==='Receiving quay'&&choice===id)
      if(!b.hidden){b.style.left=p.x+'px';b.style.top=p.y+'px';used.push(p)}
    }
    for(const [i,p] of capitals.entries()){
      const n=labels.children[i],v=coast.project(p.id,1.3),legal=v.x>58&&v.x<el.clientWidth-58&&v.y>105&&v.y<el.clientHeight-(mode==='tile'&&innerWidth<620?205:118)
      const show=legal && (wide || choice!==p.id) && !used.some(q=>Math.abs(q.x-v.x)<112&&Math.abs(q.y-v.y)<29)
      n.hidden=!show;if(show){used.push(v);n.style.transform='translate('+v.x.toFixed(1)+'px,'+v.y.toFixed(1)+'px) translate(-50%,-100%)'}
    }
  }
  function anchorCard(){
    if(paper||!coast||(mode!=='march'&&(!['tile','footing','moor'].includes(mode)||choice==null))){ctx.classList.remove('over-parcel');return}
    const actual=packetUnit(unit)&&unit!=='Receiving quay'&&coast.unitPin()
    const gate=mode==='tile'&&!unit&&choice===state?.downs?.tile&&coast.gatePin?.()
    const pt=(mode==='march'&&coast.marchPin(unit==='well-cart'?unit:station))||gate||actual||(unit==='Reedbank works'&&coast.wardPin())||(unit==='Alder ferry'&&coast.ferryPin(.13))||coast.project(choice,.22),width=ctx.offsetWidth,height=ctx.offsetHeight,cw=el.clientWidth,ch=el.clientHeight
    if(!width||!height||pt.x<0||pt.x>cw||pt.y<30||pt.y>ch-38){ctx.classList.remove('over-parcel');return}
    const lowLandscape=cw>ch&&ch<=450
    const phone=cw<620&&!lowLandscape,gap=(actual||unit==='Alder ferry'||unit==='Reedbank works'||mode==='march'||!granaryControl.hidden)&&!wide?(station==='loft'&&mode==='march'&&!phone?Math.min(175,cw*.17):Math.min(115,cw*.082)):27
    const dock=mode==='march'&&!wide&&['slip','market'].includes(station)?coast.marchPin(station,true):null
    const partner=bankReading&&coast.project(choice===bankReading.root?bankReading.chain.at(-1):bankReading.root,.33)
    const useLeft=(dock&&dock.x>pt.x||partner&&partner.x>pt.x)&&pt.x>width+gap+12
    let left=phone?Math.max(9,Math.min(cw-width-9,pt.x-width*.51)):
      !useLeft&&pt.x+width+gap+8<cw?pt.x+gap:Math.max(12,pt.x-width-gap)
    let top=lowLandscape?Math.max(40,Math.min(ch-height-58,pt.y-height*.43)):phone&&partner?Math.max(78,Math.min(ch-height-73,Math.max(pt.y,partner.y)+38)):phone?Math.max(78,Math.min(ch-height-73,pt.y+(ctx.classList.contains('granary-survey')&&!wide?115:mode==='march'&&['loft','winch','loom','plait','sill'].includes(station)&&!wide?120:(actual||unit==='Alder ferry'||mode==='march')&&!wide?57:34))):Math.max(96,Math.min(ch-height-77,pt.y-height*.43))
    // Keep the receiving berth and the connected salt loft in view on a small screen.
    if(dock&&ctx.classList.contains('receiving-market')&&(phone||lowLandscape)){
      const rack=coast.wardPin()
      if(rack){
        if(phone){
          left=rack.x>=pt.x?9:cw-width-9
          top=Math.max(top,Math.min(ch-height-73,dock.y+48))
        }else{
          const edge=Math.max(pt.x,dock.x,rack.x)
          if(cw-edge>=width+32)left=Math.min(cw-width-8,edge+36)
          top=Math.max(62,Math.min(top,viewButton.offsetTop-height-6))
        }
      }
    }else if(lowLandscape&&mode==='march'&&!viewButton.hidden&&left>pt.x&&top+height>viewButton.offsetTop){
      // A route button at the end of a wide ticket can land beneath the chart switch.
      const beside=viewButton.offsetLeft-width-6
      if(left>beside){
        if(beside>=pt.x+4)left=beside
        else if(pt.x>=width+gap+12)left=pt.x-width-gap
      }
    }
    if(phone && !viewButton.hidden && left+width>viewButton.offsetLeft-6){
      top=Math.min(top,Math.max(78,viewButton.offsetTop-height-6))
    }
    const tip=Math.max(17,Math.min(width-19,pt.x-left))
    ctx.style.setProperty('--object-x',left.toFixed(1)+'px');ctx.style.setProperty('--object-y',top.toFixed(1)+'px')
    ctx.style.setProperty('--tip-x',tip.toFixed(1)+'px')
    ctx.dataset.side=phone?'top':left>pt.x?'left':'right';ctx.classList.add('over-parcel')
  }
  function fallback(){
    $('paper-fallback').hidden=false;viewButton.hidden=true
    disabled=true;el.hidden=!paper;if(state){atlas.sync(chartShipment(state),Boolean(state.interregions?.fishery),true,reedbankMark(state.interregions?.regions[0],state.tide,state.interregions?.itemEdition),cordOutlets(state),rowanBay(state.interregions?.regions[0]));paint()};document.body.classList.remove('bridge-ready');$('back-bridge').hidden=true
  }
  function graphicsLost(){
    if(tap?.onMap)tap.invalid=true
    const focused=document.activeElement,hadFocus=el.contains(focused)
    const landmark=focused.closest('[data-inspect]')?.dataset.inspect
    fallback()
    const msg=$('bridge-status');msg.hidden=false
    msg.textContent='3D coast paused. The strategic chart and ledger are available.'
    if(hadFocus&&!paper)msg.focus()
    else if(hadFocus&&(!focused.isConnected||focused.hidden||document.activeElement!==focused)){
      const replacement=landmark&&paperHost.querySelector('[data-inspect="'+CSS.escape(landmark)+'"]')
      const control=replacement||paperHost.querySelector('select')
      control.focus({preventScroll:true})
    }
  }
  function graphicsRestored(){
    $('bridge-status').textContent='Graphics restored.'
    $('back-bridge').hidden=false
  }
  async function open(){
    if(disabled||coast)return
    try{const {makeCoast}=await import('/coast-camera.js');coast=makeCoast(canvas,{select:(id,kind)=>kind?.startsWith('march/')?pickMarch(kind.slice(6)):pick(id,kind),onCamera:positions,onLost:graphicsLost,onRestored:graphicsRestored,onPan:()=>{if(followingSalt){stopSalt();paint()}}})
      document.body.classList.add('bridge-ready');$('back-bridge').hidden=false
      viewButton.hidden=false;viewButton.setAttribute('aria-label','Show 2D strategic chart')
      if(state)coast.update(state)
      if(mode==='march')coast.marchFocus(station)
      else if(bearing)displayBearing(bearing,true)
      positions(wide)
      const proof=document.getElementById('catalog-proof')
      if(proof)coast.previewMiniature(proof.dataset.mesh).then(info=>{proof.dataset.preview=JSON.stringify(info)}).catch(()=>{proof.textContent='Model preview unavailable · return to register'})
    }catch(err){console.info('Using the engraved chart:',err.message);fallback()}
  }
  // The captain's slip can lead to a filed order or a recent unsuccessful pitch bid.
  // Only navigation lives here. The selected site's existing controls own any mutation.
  const filedSlip=$('deck-filed')
  filedSlip.insertAdjacentHTML('afterbegin',stamp('load'))
  filedSlip.firstElementChild.classList.add('load-seal')
  function filedPlace(v){
    const o=v.me?.order
    if(!o)return null
    if(Number.isInteger(o.to))return {label:title(o.to),tile:o.to}
    if(o.type==='river-timber')return {label:'Reedbank towpath',site:'market'}
    if(o.type==='pilot-deed')return {label:'Pearl pilot deed',tile:65}
    if(o.type==='timber')return {label:'Alder ferry',goods:'Timber',tile:58,unit:'Alder ferry'}
    if(o.type==='build')return {label:title(o.tile),tile:o.tile,unit:'Granary'}
    if(o.type==='ward-build'||o.type==='open-common')return {label:title(o.tile),tile:o.tile}
    if(o.type==='pool-ferry')return {label:'Millpool ferry',tile:o.bank}
    const site=o.source??o.site??({ 'loft-berth':'loft','sedge-fit':'plait','well-build':'well','braid-ship':v.interregions?.own?.braid?.site })[o.type]
    if(site&&allStops[site])return {label:allStops[site].name,site}
    return {label:'Order in logbook'}
  }
  let inspectedBid=null
  function slipPlace(v){
    if(bearing||regionsOpen)return null
    const filed=mode==='idle'&&filedPlace(v)
    if(filed)return filed
    const cargo=v.interregions?.own?.cargo
    if(cargo&&(mode==='idle'||mode==='tile'||mode==='march'&&station!==cargo.at)){
      const trip=chartShipment(v),origin=allStops[cargo.source]?.name,here=allStops[cargo.at]?.name
      if(trip&&origin&&here)return {cargo:true,site:cargo.at,label:here,origin,end:trip.name,good:trip.good}
    }
    if(mode!=='idle')return null
    const missed=missedPitchOnReturn(v)
    if(!missed||missed.tide===inspectedBid)return null
    // The receipt has no yard. Cairnwick is the regional comparison desk for both yards.
    return {label:'Pitch bid missed',site:'frost',missed:missed.tide}
  }
  function updateFiledSlip(v){
    const target=slipPlace(v)
    filedSlip.hidden=!target
    if(!target)return
    const tide=v.tide+1,name=target.cargo?'Locate your '+target.good+' cargo from '+target.origin+' to '+target.end+'. Currently at '+target.label+'.':target.missed?'Pitch bid missed on tide '+target.missed+'. No charge. Compare pitch yards at Cairnwick.':'Review '+(target.goods?target.goods+' for ':'')+target.label+' · filed for tide '+tide
    if(filedSlip.getAttribute('aria-label')===name)return
    filedSlip.setAttribute('aria-label',name);filedSlip.title=name
    filedSlip.dataset.outcome=target.cargo?'cargo':target.missed?'missed':'filed'
    filedSlip.querySelector('small').textContent=target.cargo?target.origin+' → '+target.end:target.missed?'T'+target.missed+' · No charge':(target.goods?target.goods+' filed':'Filed')+' · T'+tide
    filedSlip.querySelector('strong').textContent=target.label
  }
  filedSlip.onclick=()=>{
    const target=slipPlace(state)
    if(!target)return
    if(target.missed)inspectedBid=target.missed
    if(target.site||target.tile!=null)focusAfterZoom=true
    if(target.site)pickMarch(target.site,Boolean(target.cargo))
    else if(target.tile!=null)pick(target.tile,target.unit,true)
    else{
      const note=$('filed');note.focus({preventScroll:true});note.scrollIntoView({block:'center'});return
    }
    $('deck-name').focus({preventScroll:true})
  }
  function pick(id,kind,travel=false,packetQuote=null){
    desk.discard();winter.discard();jungle.discard()
    stopSalt();stow();coast?.markMarch(null,null);folded=false
    freight.reset(kind==='Receiving quay'?id:null,packetQuote)
    choice=id;unit=kind;mode=id==null?'idle':'tile'
    const route=state?.routes.find(r=>r.to===id)
    effort=route?.approach?landingTerms(route,state.me.stores).crew:1
    notice='';coast?.choose(id,travel,kind);paint()
    if(kind==='Granary'&&!granaryControl.hidden)granaryControl.open=true
  }
  function busyRun(fn){return async()=>{if(busy)return;busy=true;paint()
    try{await fn()}catch(e){notice=e.message;await reload()}finally{busy=false;paint()}}}
  function action(label,g,fn){const b=$('deck-action');b.hidden=!fn;b.disabled=busy;if(fn){b.innerHTML=icon(g)+'<span></span>';b.lastChild.textContent=label;b.onclick=busyRun(fn)}}
  const ferryStamp=$('ferry-stamp')
  ferryStamp.firstElementChild.innerHTML=markSvg('timber')
  const millFreight=$('mill-freight')
  millFreight.innerHTML=stamp('load')+'<span></span>'
  function offerMillFreight(v,crewFree){
    const mill=mode==='tile' && !packetUnit(unit) && v.houses?.sites.find(site=>site.tile===choice&&site.keeper!=null&&site.mill!=null)
    const quote=crewFree && mill && v.relief?.quotes.find(q=>q.from===mill.mill&&!q.barred)
    millFreight.hidden=!quote
    millFreight.onclick=null
    if(!quote)return
    millFreight.lastChild.textContent='Inspect freight · '+portName(quote.from)
    millFreight.onclick=()=>{
      pick(quote.port,'Receiving quay',true,quote)
      $('packet-track').focus({preventScroll:true})
    }
  }
  function paint(){
    if(!state)return
    const v=state,k=v.me
    updateFiledSlip(v)
    if(unit==='well-cart'&&!v.interregions?.winter?.panLift?.cartDue)unit=null
    ctx.classList.toggle('shelved-bearings',paper&&shelveBearings&&mode==='footing')
    const bank=bankReading=mode==='tile'?bankSupply(v,choice,graph):null
    if(paper)chart.draw(v,mode==='march'?station:unit==='Alder ferry'?'alder-ferry':choice==null?'':'tile-'+choice,bank,unit)
    const crewFree=k&&!k.order&&!k.cargo&&!v.interregions?.own?.cargo
    offerMillFreight(v,crewFree)
    if(!crewFree)survey=null
    const inspecting=mode==='march'&&survey?.site===station
    const fish=v.interregions?.fishery
    $('region-index').hidden=!fish;$('region-index').setAttribute('aria-expanded',String(regionsOpen))
    const directory=el.querySelector('.deck-regions')
    directory.classList.toggle('folded-index',Boolean(fish&&!regionsOpen));directory.classList.toggle('open-index',Boolean(fish&&regionsOpen))
    $('fishery-ledger').hidden=!(fish&&disabled)
    if(!$('fishery-ledger').hidden)berthLedger.update(v)
    $('berth-slip').hidden=!(fish&&mode==='march'&&station==='loft')
    ctx.classList.toggle('receiving-market',mode==='march'&&station==='market'&&!inspecting)
    ctx.classList.toggle('ice-desk',mode==='march'&&station==='gate')
    ctx.classList.toggle('sill-desk',mode==='march'&&station==='sill'&&v.interregions?.jungle?.passages)
    ctx.classList.toggle('survey-stop',inspecting)
    ctx.classList.toggle('working-loft',!$('berth-slip').hidden)
    ctx.classList.toggle('returning-freight',Boolean(mode==='march'&&returnReceipt?.site===station&&!returnReceipt.stamp))
    const pitchDelivery=v.interregions?.own?.winterReceipt
    ctx.classList.toggle('pitch-receipt',station==='loft'&&pitchDelivery?.result==='delivered'&&(pitchDelivery.at??'loft')==='loft'&&pitchDelivery.tide===returnReceipt?.tide)
    ctx.classList.toggle('earned-stamp',Boolean(mode==='march'&&station==='loft'&&returnReceipt?.stamp))
    if(!$('berth-slip').hidden)berth.update(v)
    showReturnPost(v)
    const ochreMarket=v.interregions?.regions.find(m=>m.id==='ochre')
    const amber=mode==='tile'&&choice===reedbankWard.estate
    const road=mode==='tile'&&choice===reedbankWard.weighhouse&&unit==='Cart road'
    coast?.showRowanSurvey(ochreMarket?.uplandRack===1&&(road||amber&&ochreMarket.riverLots>=2))
    showWard(v,ochreMarket,amber,unit==='Reedbank works')
    scale.hidden=!(mode==='tile'&&choice===reedbankWard.weighhouse&&ochreMarket?.uplandRack>=1)
    if(!scale.hidden)scale.lastChild.textContent=rowanBay(ochreMarket)?'Review Rose salt loads':'Review roof at Amber'
    timberBerth.hidden=!(mode==='tile'&&choice===reedbankWard.timber&&hasTimberYard(ochreMarket?.riverLots,ochreMarket?.uplandRack))
    if(!timberBerth.hidden){
      const works=ochreMarket.towpath,phase=towpathPhase(works,v.tide)
      timberBerth.lastChild.textContent=phase==='broken'&&!works.used&&v.tide+1<works.opens?'Review timber haul · 1 store':
        works?.canBrace?'Raise towpath · 2 stores':works?.used==='brace'?'High walk · visit quay':phase==='warning'?'Timber on skids · surge T'+works.crest:
        works?.used==='sale'?'Timber sold · visit quay':works?.used==='repair'?'Towpath rebuilt · visit quay':'Timber yard · visit quay'
    }
    showEstate(v,mode==='tile'&&(!unit||unit==='Granary')?choice:null,busy)
    $('granary-survey').hidden=mode!=='footing'||!firstPlot(v)
    surveyPlot()
    const atWatch=Boolean(mode==='tile'&&v.ferry&&fish&&k?.supplied.includes(choice)&&choice!==k.home)
    showPilotTender($('pilot-tender'),v,mode==='tile'?choice:null,cmd=>busyRun(()=>submit(cmd,v.tide))())
    showDowns($('downs-slip'),v,mode==='tile'?choice:null,cmd=>busyRun(()=>submit(cmd))(),visitParcel)
    showMillpool($('pool-slip'),v,mode==='tile'?choice:null,tiles,cmd=>busyRun(()=>submit(cmd))(),id=>{pick(id,null,true);$('deck-name').focus({preventScroll:true})})
    coast?.showSupply(bank)
    ctx.classList.toggle('supply-dependent',Boolean(bank&&!bank.broken&&choice!==bank.root))
    showSupplyControl($('bank-line'),bank,choice,tiles,{
      hasWatchButton:atWatch,inspect:id=>{pick(id,null,true);$('deck-name').focus({preventScroll:true})},
      plot:id=>{pick(id,null,true);$('deck-name').focus({preventScroll:true})},
      watch:(policy,id)=>busyRun(()=>standWatch(policy,id))()
    })
    $('watch-tools').hidden=!atWatch;ctx.classList.toggle('watch-station',atWatch)
    $('footing-choices').hidden=mode!=='footing'
    $('moor-open').hidden=!(fish&&k?.mooring!=null&&v.moorings.length>1&&(mode==='footing'||mode==='tile'&&choice===k.home))
    $('moor-dial').hidden=mode!=='moor';ctx.classList.toggle('mooring-survey',mode==='moor')
    coast?.surveyMooring(mode==='moor'?ports().find(p=>p.home===choice):null)
    $('deck-nav').dataset.short=fish?(fish.canFile?'Stamp':'Bearings'):'Landings'
    const navLabel=fish?(fish.canFile?'Fishery stamp':'Find a foothold'):'Landings'
    $('deck-nav').setAttribute('aria-label',fish?navLabel+' · '+$('deck-nav').dataset.short:navLabel)
    if($('deck-nav').lastElementChild.textContent!==navLabel)$('deck-nav').lastElementChild.textContent=navLabel
    const polar=Boolean(whiteReach.nodes[station]),winterM=v.interregions?.winter
    const verdant=Boolean(rainward.nodes[station]),jm=v.interregions?.jungle
    el.classList.toggle('four-regions',Boolean(jm))
    $('deck-jungle').hidden=!jm
    $('jungle-ledger').hidden=!(disabled&&jm)
    if(!$('jungle-ledger').hidden){$('jungle-ledger').querySelector('h3').textContent=rainward.nodes[jungleStation].name;jungleLedger.update(v,jungleStation)}
    const atFerry=mode==='tile'&&unit==='Alder ferry'
    crestMap(v,atFerry);crestLedger(v,disabled)
    ctx.classList.toggle('crest-desk',!$('crest-offers').hidden)
    $('deck-rig').hidden=!(jm&&atFerry&&$('crest-offers').hidden)
    $('jungle-slip').hidden=mode!=='march'||!verdant
    $('deck-winter').hidden=!winterM
    $('winter-ledger').hidden=!(disabled&&winterM)
    if(!$('winter-ledger').hidden){$('winter-ledger').querySelector('h3').textContent=whiteReach.nodes[winterStation].name;winterLedger.update(v,winterStation)}
    $('deck-march').hidden=!v.interregions
    $('march-ledger').hidden=!(disabled&&v.interregions)
    if(!$('march-ledger').hidden){$('march-ledger').querySelector('h3').textContent=ochre.nodes[polar||verdant?'rose':station].name;ledgerDesk.update(v,polar||verdant?'rose':station)}
    $('march-slip').hidden=mode!=='march'||polar||verdant||unit==='well-cart'
    $('winter-slip').hidden=mode!=='march'||!polar
    ctx.classList.toggle('march-desk',mode==='march')
    $('deck-age').textContent='Tide '+v.tide
    $('deck-forecast').textContent=v.regions[v.forecast[0].region]+' surge'
    const marchWeather=mode==='march'&&station!=='market'&&v.interregions
    if(marchWeather)$('deck-forecast').textContent=dustAt(ochre,v.tide)?'Dust at Red Notch':'Red Notch dust · T'+v.interregions.regions[0].nextDust
    if(mode==='march'&&polar&&winterM)$('deck-forecast').textContent=(winterM.hard?'Breakup T':'Freeze T')+winterM.changes
    if(mode==='march'&&verdant&&jm)$('deck-forecast').textContent=jm.high?'Heron Sill flooded':'Flood T'+jm.nextFlood
    if(v.freshet&&mode!=='march'){
      const f=v.freshet
      $('deck-forecast').textContent=v.tide<f.crest?'Alder crest · T'+f.crest:v.tide<f.opens?'Alder opens T'+f.opens:'Alder ferry open'
    }
    $('deck-weather').title=marchWeather?$('deck-forecast').textContent:'Tide '+v.forecast[0].tide+' · '+$('deck-forecast').textContent
    $('deck-stores').textContent=k?k.stores:'';$('deck-balance').hidden=!k
    const showGestures=!k&&!paper&&mode==='idle'
    $('landfall-controls').hidden=!showGestures;$('deck-place').hidden=showGestures
    $('deck-place').textContent=k?k.name:'The Shared Soundings'
    $('deck-nav').hidden=!k;$('deck-found').hidden=Boolean(k)
    const charterLabel=fish?'Choose a charter':'Found a kingdom'
    if(!k&&$('deck-found').lastElementChild.textContent!==charterLabel)$('deck-found').lastElementChild.textContent=charterLabel
    $('deck-notice').textContent=notice
    ctx.hidden=mode==='idle';$('deck-founder').hidden=mode!=='found'
    $('deck-detail').hidden=mode==='found';$('deck-effort').hidden=true
    if(mode==='footing'){
      $('deck-caption').textContent=title(k.home);$('deck-name').textContent='Harbour bearings';$('deck-detail').hidden=true
      paintLeads(v);action('',null,null)
    }else if(mode==='moor'){
      const port=ports().find(p=>p.home===choice)
      if(!port){if(k)showFooting();else begin();return}
      const here=k?.mooring===choice,canShift=!k||k.stores>0&&k.shifted!==v.tide
      $('deck-caption').textContent=here?'Your mooring':k?'Free port':'Prospective mooring'
      $('deck-name').textContent=title(choice)
      const open=port.open+' open landing'+(port.open===1?'':'s')
      const land=port.held?port.held+' held · file challenge T'+(port.challenge-1)+' for T'+port.challenge:port.producers?port.producers+' productive':''
      $('deck-detail').textContent=[open,land].filter(Boolean).join(' · ')+(k&&!here?(k.order?' · Moving withdraws your filed order.':!canShift?(k.shifted===v.tide?' · Already moved this tide.':' · Needs one store.'):''):'')
      const use=$('moor-use');use.textContent=!k?'Choose this port':here?'Back to bearings':'Move · 1 store'
      use.disabled=busy||Boolean(k&&!here&&!canShift);action('',null,null)
    }else if(mode==='found'){
      $('deck-caption').textContent='Harbour register';$('deck-name').textContent='Take a charter'
      $('deck-merchant').closest('label').hidden=!v.relief
      $('deck-crown').disabled=v.entrance?.capital==null && Boolean(v.entrance)
      $('deck-crown-stake').textContent=$('deck-crown').disabled?'Capital berths filled':'Estate · 6 stores'
      if($('deck-crown').disabled)$('deck-merchant').checked=true
      const port=fish&&$('deck-merchant').checked&&startingPort()
      $('moor-found-open').hidden=!port
      if(fish)$('deck-caption').textContent=$('deck-merchant').checked?'Free port · start without land':'Protected capital and estate'
      if(port){
        $('moor-found-open').lastChild.textContent='Moor at '+title(port.home)+' ↗'
        $('moor-found-open').setAttribute('aria-label','Moor at '+title(port.home)+'. Compare starting moorings')
      }
      action('',null,null)
    }else if(mode==='march'){
      $('deck-caption').textContent=['market','loft','winch'].includes(station)?'Pearl Narrows':verdant?rainward.name:polar?whiteReach.name:ochre.name
      if(returnReceipt?.site===station)$('deck-caption').textContent=returnReceipt.label+' · tide '+returnReceipt.tide
      $('deck-name').textContent=allStops[station].name;$('deck-detail').hidden=true
      if(returnReceipt?.site===station&&returnReceipt.sale!=null){
        $('deck-detail').textContent=(v.interregions?.itemEdition?.items[returnReceipt.good??'salt']?.label??'Salt')+' sold · '+returnReceipt.sale+(returnReceipt.sale===1?' credit':' credits')
        $('deck-detail').hidden=false
      }
      const selectedDesk=verdant?jungle:polar?winter:desk
      selectedDesk.update(v,station)
      if(station==='well'&&v.interregions.winter?.panLift?.cartDue){
        if(unit==='well-cart'){
          $('deck-name').textContent='Fennec salt dray'
          $('deck-detail').textContent='1 public salt lot · Tamarisk reserve T'+v.interregions.winter.panLift.cartDue
          $('deck-detail').hidden=false
          action('Inspect receiving yard','scope',()=>pickMarch('well'))
        }else action('Inspect salt dray','scope',()=>pickMarch('well-cart'))
      }else if(inspecting){
        const eta=v.interregions.regions[0].courses[desk.course]
        $('deck-caption').textContent=ochre.courses[desk.course].name+' · arrival T'+eta.tide
        $('deck-detail').hidden=false
        $('deck-detail').textContent=eta.towpath?'Towpath closed until T'+eta.tide+'.':desk.course==='ridge'?
          (eta.held?'Dust delays this load '+eta.held+(eta.held===1?' tide.':' tides.'):'Clear at crossing.'):'Change from cart to barge here.'
        action('Book at '+ochre.nodes[survey.source].name,'chart',()=>{
          const source=survey.source;pickMarch(source);desk.review();$('deck-name').focus({preventScroll:true})
        })
      }else if(returnReceipt?.site===station&&station!=='loft'&&canVisitEarnedBerth(v)){
        action('Visit earned berth','flag',()=>{visitStamp(v);$('deck-name').focus({preventScroll:true})})
      }else action('',null,null)
    }else if(mode==='tile' && choice!=null){
      const t=tiles[choice],owner=v.kingdoms[v.owners[choice]],route=v.routes.find(r=>r.to===choice)
      const gained=!unit&&v.homecoming?.gained?.includes(choice)&&k?.supplied.includes(choice)
      $('deck-caption').textContent=gained?'Newly supplied since T'+v.homecoming.since:t.address+' / '+(unit??names[t.kind])
      const building=wardBuildingName(unit,ochreMarket,v.interregions?.itemEdition)
      $('deck-name').textContent=building??title(choice)
      if(building)$('deck-caption').textContent=t.address+' / '+title(choice)
      const frontierTerrain={quay:'Public mooring',river:'Low river road',ridge:'Sheltered high road',mill:'Mill estate'}
      const publicWorks=choice===reedbankWard.estate&&v.interregions?.regions[0]?.uplandRack
      let detail=owner?.name??frontierTerrain[t.landmark]??(publicWorks?'Public drying works':'Open ground')
      if(!scale.hidden){
        const bay=rowanBay(ochreMarket)
        detail=(owner?.name??'Unclaimed land')+' · '+(bay?'Public weighhouse · '+(bay==='occupied'?'1 load on bench':'empty bench'):road?'Surveyed verge · cart road to Amber · 7th public rack': 'Surveyed verge · opens with Amber roof')
      }
      if(k?.millReceipt?.tile===choice&&k.millReceipt.tide===v.tide)detail='Mill grain received · 1 store'
      if(route?.viaPool)detail+=' · Via Millpool ferry'
      if(k?.supplied.includes(choice))detail+=' · Supplied'
      else if(k&&owner?.seat===k.seat)detail+=' · Cut off'
      if(v.forecast[0].region===t.isle&&t.landmark!=='ridge')detail+=' · Regional surge'
      const last=v.journal.at(-1)
      const recent=pearlSignal(v,choice)||npcTakeover(v,choice)
      if(recent)detail+=' · '+recent
      if(last?.events.some(e=>e.tile===choice&&e.kind==='held'))detail+=' · Held T'+v.tide
      else if(!recent&&last?.events.some(e=>e.tile===choice&&e.kind==='claim'))detail+=' · Taken T'+v.tide
      $('deck-detail').textContent=detail
      action('',null,null)
      if(atWatch){
        const watched=k.policy==='watch'&&v.watchPost===choice,active=k.policy==='watch'&&k.supplied.includes(v.watchPost)
        const post=$('watch-policy'),other=$('watch-other')
        post.innerHTML=icon('watch')+'<span>'+(watched?'Switch to harvest':active?'Move watch here':'Post watch here')+'</span>'
        post.setAttribute('aria-pressed',String(watched));post.setAttribute('aria-disabled',String(busy))
        post.onclick=busyRun(()=>standWatch(watched?'harvest':'watch',watched?null:choice))
        const alt=v.contacts.find(c=>c.tile!==choice&&k.supplied.includes(c.tile))
        other.hidden=!alt||Boolean(bank)
        if(alt){other.textContent=title(alt.tile)+' ↗';other.setAttribute('aria-label','Inspect '+title(alt.tile));other.onclick=()=>{pick(alt.tile,null,true);$('deck-name').focus({preventScroll:true})}}
        $('deck-detail').textContent=detail+(watched?' · Guard 3. Ties hold.':active?' · Guard 2. Watch at '+title(v.watchPost)+'.':' · Guard 2. Watch adds one here.')+
          (watched?' No harvest bonus.':!active?' Replaces '+k.policy+'.':'')
        if(bank&&!bank.broken&&bank.root!==choice){
          post.lastChild.textContent=watched?'Switch to harvest':'Watch '+tiles[choice].address
          $('deck-detail').textContent=detail
        }
        const cut=v.contacts.find(c=>c.tile===choice)?.cut.length
        if(cut&&!bank)$('deck-detail').textContent+=' Supplies '+cut+' more.'
      }
      if(!k)action('Found a kingdom','crown',()=>begin())
      else if(k.order?.to===choice){
        $('deck-detail').textContent=detail+' · '+k.order.effort+' crew filed for tide '+(v.tide+1)
        action('Withdraw order','x',()=>submit(null))
      }else if(route){
        $('deck-effort').hidden=false
        for(const b of $('deck-effort').querySelectorAll('button')){
          b.setAttribute('aria-pressed',String(+b.value===effort));b.disabled=route.fee+Number(b.value)>k.stores
        }
        if(route.approach){
          const {min}=landingTerms(route,k.stores)
          const report=effort<min?'Too few crew to take this ground.':route.holding==null?'Equal bids hold.':
            effort-route.approach.loss<3?'A supplied garrison holds.':'A posted watch can hold.'
          const stakes=route.fee+' fare + '+effort+' crew, paid even if '+(route.holding==null?'outbid.':'repelled.')
          $('deck-detail').textContent=detail+' · '+(route.approach.loss?'Surge costs 1 strength. ':'')+report+' '+stakes+cutOffFareNote(v)
        }
        action((route.holding==null?'Land':'Challenge')+' · '+(route.fee+effort)+' stores','flag',()=>submit({to:choice,effort}))
        $('deck-action').disabled=busy||route.fee+effort>k.stores
      }else{
        const q=v.relief?.quotes.filter(q=>q.port===choice && !q.barred).sort((a,b)=>a.arrival-b.arrival)[0]
        if(q && k.order?.type==='packet' && k.order.call===q.call){$('deck-detail').textContent=detail+' · Sailing filed';action('Withdraw sailing','x',()=>submit(null))}
        else if(q){$('deck-detail').textContent=detail+' · '+(q.course==='outside'?'Outer waters':'Sheltered passage')+' · Due '+q.arrival
          if(k.cargo)action('Divert packet','ship',()=>submit({type:'packet',from:q.from,course:q.course,call:q.call}))
          else action('Plot relief sailing','ship',()=>pick(choice,'Receiving quay'))}
        else if(unit==='Relief packet' && v.relief?.cargo)$('deck-detail').textContent='Bound for '+title(v.relief.cargo.port)+' · Due '+v.relief.cargo.arrival
        else if(t.landmark==='quay' && k?.mooring===choice)action('Compare approaches','scope',showFooting)
        else if(k && $('watch-tools').hidden && (k.home===choice||k.supplied.includes(choice)) && v.routes.length)action('Plot a landing','scope',plot)
      }
    }
    const reading=mode==='tile' && freight.update(v,unit,choice,action)
    ctx.classList.toggle('freight-desk',Boolean(reading))
    if(!reading)$('packet-instrument').hidden=true
    coast?.plotVoyage(reading?freight.route():null)
    ctx.classList.toggle('ferry-slip',unit==='Alder ferry' && mode==='tile')
    ferryStamp.hidden=true
    if(unit==='Alder ferry' && mode==='tile'){
      const f=v.freshet,closed=alderStage(v.tide,f)==='closed'
      $('deck-caption').textContent='Pearl Roads';$('deck-name').textContent='Alder ferry';$('deck-effort').hidden=true
      const status=!f?'Open to traffic':closed?'Washed out':v.tide>=f.opens?'Open to traffic':'Flood on tide '+f.crest
      $('deck-detail').textContent=status+(f?' · '+f.loads+'/'+f.required+' timber':'')
      const marks=ferryMarks(v)
      if(marks.opening)$('deck-detail').textContent=marks.opening+' · public crossing'
      if(marks.work){
        ferryStamp.hidden=false;ferryStamp.lastElementChild.textContent=marks.work
      }
      action('',null,null)
      if(f?.canFile && k){
        if(k.order?.type==='timber')action('Withdraw timber','x',()=>submit(null))
        else{
          if($('crest-offers').hidden)$('deck-detail').textContent+=' · Reopen T'+f.earliest+' with timber, T'+f.opens+' unaided.'
          action((k.order?'Replace order':'Send timber')+' · '+f.price+' stores','chest',()=>submit({type:'timber',crest:f.crest}))
          $('deck-action').disabled=busy||k.stores<f.price
        }
      }else if(marks.work){
        const bank=v.ferry.find(id=>k.supplied.includes(id))
        if(bank!=null)action('Inspect supplied '+title(bank),'flag',()=>{
          pick(bank,null,true);$('deck-name').focus({preventScroll:true})
        })
      }
    }
    const site=mode==='march'?station:null
    const region=site==null?null:['market','loft','winch'].includes(site)?'market':rainward.nodes[site]?'loom':whiteReach.nodes[site]?'frost':'rose'
    const source=crewFree&&region==='rose'?(ochre.nodes[site]?.role==='producer'?site:survey?.site===site?survey.source:null):null
    atlas.select(site,region,source??null,desk.course,v.interregions?.regions[0]?.courses)
    const stage=alderStage(v.tide,v.freshet)
    const weatherLabel=stage==='warning'?'open now, crest at tide '+v.freshet.crest:stage==='closed'?'closed now, expected to reopen at tide '+v.freshet.opens:'open now'
    const shape=stage==='warning'?'stormCone':stage==='closed'?'closedCross':'ship'
    for(const [id,prefix] of [['deck-flood','Locate Alder flood works'],['deck-ferry','Inspect Alder ferry']]){
      const label=prefix+' · '+weatherLabel
      if($(id).title!==label)setLabel(id,label,shape)
    }
    $('deck-flood').hidden=!v.freshet
    if(coast)positions(wide)
  }
  function begin(){coast?.markMarch(null,null);mode='found';notice='';paint();$('deck-charter-name').focus({preventScroll:true})}
  function plot(){
    const routes=state.routes.filter(r=>r.fee+1<=state.me.stores)
    if(!routes.length){notice='No affordable landing this tide.';paint();return}
    const r=routes[nextRoute++%routes.length];pick(r.to,null,true)
  }
  setLabel('deck-ferry','Inspect Alder ferry','ship');setLabel('deck-flood','Locate Alder flood works','wave')
  $('deck-ferry').onclick=()=>pick(58,'Alder ferry',true)
  $('deck-flood').onclick=()=>pick(58,'Alder ferry',true)
  // Some touch browsers suppress the compatibility click immediately after a pinch.
  // Activate a stationary button tap once and discard its later compatibility click.
  let tap=null,activated=null,cancelTouchEnd=false
  const controlName=b=>b.getAttribute('aria-label')||b.textContent
  document.addEventListener('pointerdown',e=>{
    activated=null;cancelTouchEnd=false
    const button=e.target.closest('button')
    // Controls that disappear or move on activation need the native click to finish the focus handoff.
    tap=e.pointerType==='touch'&&e.isPrimary&&button&&!button.disabled?{
      button,id:e.pointerId,x:e.clientX,y:e.clientY,tide:state?.tide,name:controlName(button),
      onMap:el.contains(button),manual:el.contains(button)&&!standard.contains(button)&&button!==viewButton&&!button.matches('.paper-landmark,.salt-relay,.loom-manifest button,.booking-tools button')
    }:null
  })
  document.addEventListener('pointercancel',()=>{tap=null},true)
  document.addEventListener('pointerup',e=>{
    if(!tap||tap.id!==e.pointerId)return
    const held=tap,{button,x,y}=held;tap=null
    // Implicit pointer capture can still deliver pointerup to a hidden button.
    // Check the live surface and the action actually offered when the finger went down.
    if(held.invalid||(held.onMap&&el.hidden)||held.tide!==state?.tide||held.name!==controlName(button)||button.disabled||
        Math.hypot(e.clientX-x,e.clientY-y)>8||!button.contains(document.elementFromPoint(e.clientX,e.clientY))){
      cancelTouchEnd=true
      activated={button,x:e.clientX,y:e.clientY,at:performance.now()}
      // Cancel only this compatibility click, before it can focus a control underneath.
      document.addEventListener('touchend',event=>{if(cancelTouchEnd)event.preventDefault()},{capture:true,passive:false,once:true})
      return
    }
    if(held.manual){activated={button,x,y,at:performance.now()};button.click()}
  },true)
  document.addEventListener('click',e=>{
    if(activated && e.isTrusted && e.detail>0 && (e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents) &&
        (e.target.closest('button')===activated.button || Math.hypot(e.clientX-activated.x,e.clientY-activated.y)<12) && performance.now()-activated.at<750){
      e.preventDefault();e.stopImmediatePropagation()
    }
  },true)
  $('deck-unit').onclick=()=>{const pin=coast.unitPin();if(pin)pick(pin.id,pin.unit,!wide||pin.unit==='Packet landing')}
  $('deck-ledger').onclick=logbook;$('back-bridge').onclick=()=>{
    if(disabled&&coast){
      disabled=false;el.hidden=false;$('bridge-status').hidden=true
      $('paper-fallback').hidden=true;viewButton.hidden=false;setView(false)
      document.body.classList.add('bridge-ready');coast.resume()
      if(state){
        coast.update(state)
        atlas.sync(chartShipment(state),Boolean(state.interregions?.fishery),false,reedbankMark(state.interregions?.regions[0],state.tide,state.interregions?.itemEdition),cordOutlets(state),rowanBay(state.interregions?.regions[0]))
        paint()
      }
    }
    el.scrollIntoView();canvas.focus({preventScroll:true})
  }
  $('deck-nav').innerHTML=icon('flag')+'<span>Landings</span>';$('deck-nav').onclick=()=>state?.interregions?.fishery?showFooting():plot()
  $('deck-found').innerHTML=icon('crown')+'<span>Choose a charter</span>';$('deck-found').onclick=begin
  $('deck-close').onclick=busyRun(async()=>{
    if(mode==='moor'){leaveSurvey();return}
    if(readingFerryReturn(state)||(mode==='march'&&returnReceipt?.site===station&&!returnReceipt.stamp&&state.homecoming?.delivery))await acknowledge()
    pick(null)
    if(paper)chart.focusMap()
    else canvas.focus({preventScroll:true})
  })
  $('deck-plus').onclick=()=>coast?.zoom(.72);$('deck-minus').onclick=()=>coast?.zoom(1.42)
  $('deck-home').onclick=()=>pick(state.me?.home??state.entrance?.capital??0,null,true)
  $('deck-unfold').innerHTML=icon('arrow')
  $('deck-unfold').onclick=()=>{folded=false;positions(wide);const next=Array.from(ctx.querySelectorAll('#packet-choices button,.march-stations button,.winter-stations button,.jungle-stations button,#crest-offers button,#deck-action')).find(b=>b.offsetWidth&&!b.disabled);(next??$('deck-close')).focus({preventScroll:true})}
  $('deck-wide').onclick=()=>{folded=!wide;if(wide)coast?.close();else coast?.overview()}
  $('deck-refresh').onclick=busyRun(()=>reload())
  $('deck-effort').onclick=e=>{if(e.target.tagName==='BUTTON'){effort=Number(e.target.value);paint()}}
  $('deck-founder').onsubmit=e=>{e.preventDefault();busyRun(async()=>{
    const path=$('deck-merchant').checked?'merchant':'crown',name=$('deck-charter-name').value.trim()
    const port=startingPort()
    await found({name,...(state.relief?{path}:{}),...(path==='merchant'&&port?{mooring:port.home}:{})});if(state.interregions?.fishery)showFooting();else pick(state.me.home,null,true)
  })()}
  open()
  return (v,visit=false)=>{
    const old=state;state=v
    readEditionMarks(v.interregions?.itemEdition?.art)
    if(!old&&!v.me&&v.coast?.chart==='merehaven-v1')$('deck-merchant').checked=true
    if(v.me?.order||!v.homecoming)returnReceipt=null
    if(old?.me?.order?.to!=null && v.tide>old.tide){
      const id=old.me.order.to
      if(v.coast?.chart==='merehaven-v1'&&id>=120&&tiles[id].name.endsWith(' · '+tiles[id].address)){
        const result=v.owners[id]!==v.me.seat?'landing resolved':v.me.supplied.includes(id)?'taken and supplied':'taken · cut off'
        notice=tiles[id].address+' '+result+' · T'+v.tide
      }else notice=v.owners[id]===v.me.seat?title(id)+' secured · tide '+v.tide:'Landing resolved · '+title(id)
    }
    if(old?.tide+1===v.tide&&v.me?.millReceipt?.tide===v.tide)notice='Rillwater Mill · grain received'
    if(old?.me&&v.me&&old.tide<v.tide&&v.interregions?.fishery){
      const before=old.interregions?.fishery?.berth?.seat===old.me.seat,fish=v.interregions.fishery
      const after=fish.berth?.seat===v.me.seat
      if(berthFlash===notice)notice=''
      berthFlash=null
      if(after&&!before){
        const reachable=v.routes.some(r=>r.to===fish.tile)
        berthFlash=v.owners[fish.tile]===v.me.seat?'Working berth won · you hold the pier and hill.':reachable?'Working berth won · chart a landing at Marsh Fell.':'Working berth won · no landing is open this tide.'
      }
      if(before&&!after){
        berthFlash=v.owners[fish.tile]===v.me.seat?(v.me.supplied.includes(fish.tile)?'Berth ended · your other supply route holds.':'Berth lost · Marsh Fell is cut off.'):'Berth ended · check your approaches to Marsh Fell.'
      }
      if(berthFlash)notice=berthFlash
    }
    if(!old?.me&&v.me&&mode==='found')mode='idle'
    if(mode==='tile'&&!$('packet-instrument').hidden && old?.tide!==v.tide){
      const cargo=v.relief?.cargo,r=v.relief?.receipt
      if(cargo){choice=cargo.at;unit='Relief packet';coast?.choose(choice,false,unit)}
      else if(r?.tide===v.tide&&r.result==='delivered'){choice=r.tile;unit='Packet landing';coast?.choose(choice,false,unit)}
    }
    atlas.boundary(v,bearing?.alder?returnBearing(v):null)
    atlas.sync(chartShipment(v),Boolean(v.interregions?.fishery),disabled,reedbankMark(v.interregions?.regions[0],v.tide,v.interregions?.itemEdition),cordOutlets(v),rowanBay(v.interregions?.regions[0]))
    posts(v);if(!disabled)coast?.update(v)
    if(followingSalt){
      const own=v.interregions?.own,c=own?.cargo
      const sold=own?.receipt?.result==='sold'&&own.receipt.tide===v.tide
      const at=c?.region==='ochre'?c.at:v.me?.order?.type==='regional-load'?v.me.order.source:sold?'market':null
      if(!at||(!disabled&&mode!=='march'))stopSalt()
      else if(at!==station){station=at;coast?.followStop(at)}
    }
    paint()
    const arriving=mode==='idle'&&(!old||(visit&&(v.homecoming?.delivery?.tide>old.tide||v.homecoming?.alder?.tide>old.tide||v.homecoming?.ferryService>old.tide)))
    const returning=arriving||bearing
    if(returning){
      const next=returnBearing(v)
      if(next){displayBearing(next,!bearing||next.tile!==bearing.tile||next.change!==bearing.change);return}
      stow()
    }
    if(arriving&&v.homecoming&&v.interregions?.fishery&&!v.me.order){
      const own=v.interregions.own
      const latest=v.homecoming.delivery
      if(v.homecoming.ferryService>(latest?.tide??0)&&!own?.cargo&&!v.me.cargo){pick(58,'Alder ferry',true)}
      else if(latest){returnReceipt=latest;pickMarch(latest.site)}
      else if(canVisitEarnedBerth(v))visitStamp(v)
      else if(!own?.cargo&&!v.me.cargo){
        const landing=v.homecoming.gained?.find(id=>id!==v.me.home&&v.owners[id]===v.me.seat&&v.me.supplied.includes(id))
        if(landing!=null)pick(landing,null,true)
      }
    }
    // On first read, locate the captain's own freight without restoring a draft or filing it.
    if(!old&&mode==='idle'&&v.me&&v.interregions){
      const order=v.me.order,cargo=v.interregions.own?.cargo
      const booking=['regional-load','winter-run','braid-ship'].includes(order?.type)?order:null
      const run=cargo??booking,site=cargo?.at??booking?.source??(booking?.type==='braid-ship'?v.interregions.own?.braid?.site:null)
      if(run&&allStops[site]){
        if(whiteReach.nodes[site])winterStation=site
        if(rainward.nodes[site])jungleStation=site
        if(run.region==='white'){
          winter.chooseCourse(run.course);winterLedger.chooseCourse(run.course)
        }else if(run.region==='ochre'){
          desk.chooseCourse(run.course);ledgerDesk.chooseCourse(run.course)
        }else if(run.region==='rainward'){
          jungle.chooseCourse(run.course);jungleLedger.chooseCourse(run.course)
        }
        pickMarch(site)
      }
    }
  }
}

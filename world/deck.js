import {greatSites as tiles} from '/geography.js'
const $=id=>document.getElementById(id)
const names=['Harbour','Highlands','Beacon','Pass','Meadow','Woodland','Estate']
const glyphs={
 helm:'<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/><path d="M12 2v8m0 4v8M2 12h8m4 0h8M5 5l5 5m4 4 5 5M19 5l-5 5m-4 4-5 5"/>',
 crown:'<path d="m3 7 4 3 5-6 5 6 4-3-2 11H5zM6 21h12"/>',
 chart:'<path d="m2 5 7-2 6 3 7-2v15l-7 2-6-3-7 2zm7-2v15m6-12v15"/>',
 ship:'<path fill="#b98650" d="M2 16h20l-4 5H7z"/><path fill="#f5df9f" d="M11 14V2l8 11zm-3-9v8H3z"/>',
 chest:'<path fill="#b78148" d="m3 8 9-5 9 5v10l-9 4-9-4z"/><path fill="#d4a763" d="m3 8 9-5 9 5-9 5z"/><path d="M12 13v8m-5-11 9-5"/>',
 wave:'<path d="M2 12q4-5 8-1t8 0l3-1M2 18q4-5 8-1t8 0l3-1M5 7l3-4h8"/>',
 scope:'<path d="m3 11 14-6 3 7-15 5zm11 3 3 6M9 15l-3 6"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',home:'<path d="m3 12 9-8 9 8M6 11v9h12v-9M10 20v-6h4v6"/>',
 x:'<path d="m6 6 12 12M18 6 6 18"/>',flag:'<path fill="#ce854d" d="m6 4 6 2 8-1-2 4 2 4-8 1-6-2z"/><path d="M5 21V3"/>',arrow:'<path d="M4 12h15m-5-5 5 5-5 5"/>',
}
function icon(name){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+glyphs[name]+'</svg>'}
function setLabel(id,title,glyph){const b=$(id);b.innerHTML=icon(glyph);b.setAttribute('aria-label',title);b.title=title}
const title=id=>tiles[id].name.split(' · ')[0]
export function deck({submit,found,reload}){
  const el=$('voyage'),canvas=$('coast-canvas'),ctx=$('deck-context'),ledger=document.querySelector('body > header')
  let state,coast,choice=null,unit=null,mode='idle',wide=false,nextRoute=0,busy=false,notice='',disabled=false,effort=1
  const labels=document.createElement('div');labels.className='sea-labels';labels.setAttribute('aria-hidden','true');el.append(labels)
  const capitals=tiles.filter(s=>s.port>=0)
  for(const p of capitals){const label=document.createElement('span');label.textContent=title(p.id);labels.append(label)}
  const logbook=()=>ledger.scrollIntoView({behavior:'instant',block:'start'})
  for(const [id,label,g] of [['deck-ledger','Open logbook','chart'],['deck-close','Close selection','x'],['deck-wide','Strategic overview','scope'],['deck-plus','Zoom in','plus'],['deck-minus','Zoom out','minus'],['deck-home','Centre on home harbour','home'],['deck-refresh','Refresh tide','helm']])setLabel(id,label,g)
  $('deck-badge').innerHTML=icon('crown');$('deck-weather-icon').innerHTML=icon('wave');$('deck-balance-icon').innerHTML=icon('chest')
  function positions(isWide){
    wide=isWide;el.dataset.wide=String(wide);$('deck-wide').setAttribute('aria-pressed',String(wide))
    if(!coast)return
    anchorCard()
    const marker=$('deck-unit'),pin=coast.unitPin()
    marker.hidden=!pin || wide || pin.x<0 || pin.x>el.clientWidth-8 || pin.y<108 || pin.y>el.clientHeight-110 || (mode==='tile'&&choice===pin.id)
    if(!marker.hidden){
      const label='Inspect '+pin.unit.toLowerCase()
      if(marker.title!==label)setLabel('deck-unit',label,pin.unit==='Shore company'||pin.unit==='Packet caravan'?'flag':'ship')
      marker.style.left=Math.min(pin.x,el.clientWidth-48).toFixed(1)+'px';marker.style.top=pin.y.toFixed(1)+'px'
    }
    const ferry=$('deck-ferry'),fp=coast.ferryPin()
    ferry.hidden=!fp || unit==='Alder ferry' || fp.x<20 || fp.x>el.clientWidth-40 || fp.y<96 || fp.y>el.clientHeight-86
    if(!ferry.hidden){ferry.style.left=fp.x+'px';ferry.style.top=fp.y+'px'}
    const used=[]
    for(const [i,p] of capitals.entries()){
      const n=labels.children[i],v=coast.project(p.id,1.3),legal=v.x>58&&v.x<el.clientWidth-58&&v.y>105&&v.y<el.clientHeight-(mode==='tile'&&innerWidth<620?205:118)
      const show=legal && (wide || choice!==p.id) && !used.some(q=>Math.abs(q.x-v.x)<112&&Math.abs(q.y-v.y)<29)
      n.hidden=!show;if(show){used.push(v);n.style.transform='translate('+v.x.toFixed(1)+'px,'+v.y.toFixed(1)+'px) translate(-50%,-100%)'}
    }
  }
  function anchorCard(){
    if(!coast||mode!=='tile'||choice==null){ctx.classList.remove('over-parcel');return}
    const pt=(unit==='Alder ferry'&&coast.ferryPin(.13))||coast.project(choice,.22),width=ctx.offsetWidth,height=ctx.offsetHeight,cw=el.clientWidth,ch=el.clientHeight
    if(!width||!height||pt.x<0||pt.x>cw||pt.y<30||pt.y>ch-38){ctx.classList.remove('over-parcel');return}
    const phone=cw<620
    const left=phone?Math.max(9,Math.min(cw-width-9,pt.x-width*.51)):
      pt.x+width+30<cw?pt.x+27:Math.max(12,pt.x-width-27)
    const top=phone?Math.max(78,Math.min(ch-height-73,pt.y+34)):Math.max(96,Math.min(ch-height-77,pt.y-height*.43))
    const tip=Math.max(17,Math.min(width-19,pt.x-left))
    ctx.style.setProperty('--object-x',left.toFixed(1)+'px');ctx.style.setProperty('--object-y',top.toFixed(1)+'px')
    ctx.style.setProperty('--tip-x',tip.toFixed(1)+'px')
    ctx.dataset.side=phone?'top':left>pt.x?'left':'right';ctx.classList.add('over-parcel')
  }
  function fallback(){
    disabled=true;el.hidden=true;document.body.classList.remove('bridge-ready');$('back-bridge').hidden=true
  }
  async function open(){
    if(disabled||coast)return
    try{const {makeCoast}=await import('/coast-camera.js');coast=makeCoast(canvas,{select:(id,kind)=>pick(id,kind),onCamera:positions,onLost:fallback})
      document.body.classList.add('bridge-ready');$('back-bridge').hidden=false
      if(state)coast.update(state);positions(wide)
    }catch(err){console.info('Using the engraved chart:',err.message);fallback()}
  }
  function pick(id,kind,travel=false){choice=id;unit=kind;mode=id==null?'idle':'tile';effort=1;notice='';coast?.choose(id,travel,kind);paint()}
  function busyRun(fn){return async()=>{if(busy)return;busy=true;paint()
    try{await fn()}catch(e){notice=e.message;await reload()}finally{busy=false;paint()}}}
  function action(label,g,fn){const b=$('deck-action');b.hidden=!fn;b.disabled=busy;if(fn){b.innerHTML=icon(g)+'<span></span>';b.lastChild.textContent=label;b.onclick=busyRun(fn)}}
  function paint(){
    if(!state)return
    const v=state,k=v.me
    $('deck-age').textContent='Tide '+v.tide
    $('deck-forecast').textContent=v.regions[v.forecast[0].region]+' surge'
    $('deck-weather').title='Tide '+v.forecast[0].tide+' · '+$('deck-forecast').textContent
    $('deck-stores').textContent=k?k.stores:'';$('deck-balance').hidden=!k
    $('deck-place').textContent=k?k.name:'The Shared Soundings'
    $('deck-nav').hidden=!k;$('deck-found').hidden=Boolean(k)
    $('deck-notice').textContent=notice
    ctx.hidden=mode==='idle';$('deck-founder').hidden=mode!=='found'
    $('deck-detail').hidden=mode==='found';$('deck-effort').hidden=true
    if(mode==='found'){
      $('deck-caption').textContent='Harbour register';$('deck-name').textContent='Take a charter'
      $('deck-merchant').closest('label').hidden=!v.relief
      $('deck-crown').disabled=v.entrance?.capital==null && Boolean(v.entrance)
      if($('deck-crown').disabled)$('deck-merchant').checked=true
      action('',null,null)
    }else if(mode==='tile' && choice!=null){
      const t=tiles[choice],owner=v.kingdoms[v.owners[choice]],route=v.routes.find(r=>r.to===choice)
      $('deck-caption').textContent=t.address+' / '+(unit??names[t.kind])
      $('deck-name').textContent=title(choice)
      let detail=owner?.name??'Open ground'
      if(k?.supplied.includes(choice))detail+=' · Supplied'
      if(v.forecast[0].region===t.isle)detail+=' · Surge next tide'
      $('deck-detail').textContent=detail
      action('',null,null)
      if(!k)action('Found a kingdom','crown',()=>begin())
      else if(k.order?.to===choice){
        $('deck-detail').textContent=detail+' · '+k.order.effort+' crew filed for tide '+(v.tide+1)
        action('Withdraw order','x',()=>submit(null))
      }else if(route){
        $('deck-effort').hidden=false
        for(const b of $('deck-effort').querySelectorAll('button')){
          b.setAttribute('aria-pressed',String(+b.value===effort));b.disabled=route.fee+Number(b.value)>k.stores
        }
        action('Land · '+(route.fee+effort)+' stores','flag',()=>submit({to:choice,effort}))
        $('deck-action').disabled=busy||route.fee+effort>k.stores
      }else{
        const q=v.relief?.quotes.filter(q=>q.port===choice && !q.barred).sort((a,b)=>a.arrival-b.arrival)[0]
        if(q && k.order?.type==='packet' && k.order.call===q.call){$('deck-detail').textContent=detail+' · Sailing filed';action('Withdraw sailing','x',()=>submit(null))}
        else if(q){$('deck-detail').textContent=detail+' · '+(q.course==='outside'?'Outer waters':'Sheltered passage')+' · Due '+q.arrival
          action(k.cargo?'Divert packet':'Sail relief · 1 store','ship',()=>submit({type:'packet',from:q.from,course:q.course,call:q.call}))}
        else if(unit==='Relief packet' && v.relief?.cargo)$('deck-detail').textContent='Bound for '+title(v.relief.cargo.port)+' · Due '+v.relief.cargo.arrival
        else if(k && (k.home===choice||k.supplied.includes(choice)) && v.routes.length)action('Plot a landing','scope',plot)
      }
    }
    if(unit==='Alder ferry' && mode==='tile'){
      const f=v.freshet,closed=f && v.tide>=f.crest && v.tide<f.opens
      $('deck-caption').textContent='Pearl Roads / crossing';$('deck-name').textContent='Alder ferry';$('deck-effort').hidden=true
      const status=!f?'Open to traffic':closed?'Washed out':v.tide>=f.opens?'Open to traffic':'Flood on tide '+f.crest
      $('deck-detail').textContent=status+(f?' · '+f.loads+'/'+f.required+' timber':'')
      action('',null,null)
      if(f?.canFile && k){
        if(k.order?.type==='timber')action('Withdraw timber','x',()=>submit(null))
        else{
          $('deck-detail').textContent+=' · Fully funded: tide '+f.earliest+'. Unrepaired: '+f.opens+'.'
          action((k.order?'Replace order':'Send timber')+' · '+f.price+' stores','chest',()=>submit({type:'timber',crest:f.crest}))
          $('deck-action').disabled=busy||k.stores<f.price
        }
      }
    }
    $('deck-flood').hidden=!v.freshet
    if(coast)positions(wide)
  }
  function begin(){mode='found';notice='';paint();$('deck-charter-name').focus({preventScroll:true})}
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
  let tap=null,activated=null
  el.addEventListener('pointerdown',e=>{
    const button=e.target.closest('button')
    tap=e.pointerType==='touch'&&e.isPrimary&&button&&!button.disabled?{button,id:e.pointerId,x:e.clientX,y:e.clientY}:null
  })
  el.addEventListener('pointercancel',()=>{tap=null})
  el.addEventListener('pointerup',e=>{
    if(!tap||tap.id!==e.pointerId)return
    const {button,x,y}=tap;tap=null
    if(button!==e.target.closest('button')||Math.hypot(e.clientX-x,e.clientY-y)>8||button.disabled)return
    activated={button,at:performance.now()};button.click()
  })
  el.addEventListener('click',e=>{
    if(activated && e.isTrusted && e.detail>0 && (e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents) &&
        e.target.closest('button')===activated.button && performance.now()-activated.at<750){
      e.preventDefault();e.stopImmediatePropagation()
    }
  },true)
  $('deck-unit').onclick=()=>{const pin=coast.unitPin();if(pin)pick(pin.id,pin.unit)}
  $('deck-ledger').onclick=logbook;$('back-bridge').onclick=()=>{el.scrollIntoView();canvas.focus({preventScroll:true})}
  $('deck-nav').innerHTML=icon('flag')+'<span>Landings</span>';$('deck-nav').onclick=plot
  $('deck-found').innerHTML=icon('crown')+'<span>Found a kingdom</span>';$('deck-found').onclick=begin
  $('deck-close').onclick=()=>{pick(null);canvas.focus({preventScroll:true})}
  $('deck-plus').onclick=()=>coast?.zoom(.72);$('deck-minus').onclick=()=>coast?.zoom(1.42)
  $('deck-home').onclick=()=>pick(state.me?.home??state.entrance?.capital??0,null,true)
  $('deck-wide').onclick=()=>{if(wide)coast?.close();else coast?.overview()}
  $('deck-refresh').onclick=busyRun(()=>reload())
  $('deck-effort').onclick=e=>{if(e.target.tagName==='BUTTON'){effort=Number(e.target.value);paint()}}
  $('deck-founder').onsubmit=e=>{e.preventDefault();busyRun(async()=>{
    const path=$('deck-merchant').checked?'merchant':'crown',name=$('deck-charter-name').value.trim()
    const port=state.entrance?.ports.find(p=>p.home===choice && p.open>0)??state.entrance?.ports.find(p=>p.open>0)
    await found({name,...(state.relief?{path}:{}),...(path==='merchant'&&port?{mooring:port.home}:{})});pick(state.me.home,null,true)
  })()}
  open()
  return v=>{
    const old=state;state=v
    if(old?.me?.order?.to!=null && v.tide>old.tide){
      const id=old.me.order.to
      notice=v.owners[id]===v.me.seat?title(id)+' secured · tide '+v.tide:'Landing resolved · '+title(id)
    }
    if(!old?.me && v.me && mode==='found')mode='idle'
    coast?.update(v);paint()
  }
}

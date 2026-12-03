import {markSvg,supplyRow} from '/item-marks.js'
import {registerPlate} from '/regional-instrument.js'
import {greatSites as tiles} from '/geography.js'
const $=id=>document.getElementById(id)
const title=kind=>kind==='crown'?'Crown granary':'Parish granary'
const name=id=>tiles[id].name.split(' · ')[0]
let surveying=sessionStorage.getItem('cr-house-atlas')==='open'
export const houseMode=v=>Boolean(surveying&&v.houses&&v.me)
export function toggleHouses(){surveying=!surveying;sessionStorage.setItem('cr-house-atlas',surveying?'open':'closed')}
export function granary(kind,vacant=false,mill=false,served=false){
  const roof=kind==='crown'?'#dfaf56':'#79a9a0'
  const sheaf=served&&!mill?'<g transform="translate(-6 -11)" stroke="#745334" stroke-width=".8" fill="#efc56c"><path d="M0 5Q-7 0-5-6Q-1-4 0 2Q-3-6 0-9Q3-5 1 2Q2-4 6-6Q7-1 1 5Z"/><path d="m-2 3 5 0" stroke="#aa5138" stroke-width="1.6"/></g>':''
  return '<g class="grain-piece'+(vacant?' empty':'')+'" stroke-linejoin="round"><ellipse cx="2" cy="7" rx="15" ry="4" fill="#172e30" opacity=".4"/><path d="m-11 -2 13 3 10-4v9L2 10l-13-4z" fill="#be9a65" stroke="#554b37"/><path d="M2 1l10-4v9L2 10z" fill="#866e4e"/><path d="m-14 -2 5-9 14 2 9 6L2 3z" fill="'+roof+'" stroke="#564d3d"/><path d="m-9-11 14 2 9 6-14-3Z" fill="#f4d49b" opacity=".65"/>'+
    (mill?'<g stroke="#805c40" fill="#f1cb81"><path d="m-7-12 4-4 12 12-3 3zm1 9 11-13 3 3L-3 0z"/></g>':'')+(kind==='crown'?'<path d="m-6-12-2-5 4 2 2-4 2 5 4-2-1 5z" fill="#efc568" stroke="#665136"/><path d="M-6 5V0l4 1v5" fill="#574b39"/>':'<path d="m-8 1 3 1v4l-3-1zm5 1 3 1v5l-3-1z" fill="#444f42"/><path d="M9-5v-12l7 3-7 3" fill="#b86643" stroke="#534732"/>')+sheaf+'</g>'
}
// Opening this drawing only surveys the fitting. The button files one ordinary build order.
export function millDesk(el,file,preview=()=>{}){
  el.innerHTML='<summary>'+markSvg('packetMill')+'<span></span></summary><p></p><button type="button"></button>'
  const [summary,terms,confirm]=el.children
  let signature='',order=null
  el.addEventListener('toggle',preview)
  confirm.onclick=()=>{if(!el.hidden&&el.open&&!confirm.disabled)file(order)}
  return (v,house,busy=false)=>{
    const k=v.me,q=house?.fitting,filed=Boolean(q&&k?.order?.tile===q.tile&&k.order.fitting==='packet-mill')
    const key=q?[q.tile,q.depot,v.tide,JSON.stringify(k.order)].join('/'):''
    if(key!==signature){el.open=false;signature=key}
    el.hidden=!q
    if(!q)return
    order=filed?null:{type:'build',tile:q.tile,fitting:'packet-mill'}
    summary.lastChild.textContent=filed?'Mill refit filed':'Survey packet mill · '+q.cost+' stores'
    terms.textContent=name(q.depot)+' · rack '+v.relief.stock[q.depot]+'/2 · '+(q.posted?'job posted.':'no open job.')+' Give up flood cover. On an off-loading tide, one barrel fills an empty public rack for an open job.'
    confirm.textContent=filed?'Withdraw mill refit':(k.order?'Confirm replacement':'Confirm mill refit')+' · '+q.cost+' stores'
    confirm.disabled=busy||(!filed&&k.stores<q.cost)
  }
}
function harvestMark(h){
  const grant=h?.lastHelp
  return grant?'T'+grant.tide+' · Seed grain kept '+name(grant.tile)+' harvesting.':''
}
export function grainBrief(v){
  const r=v.homecoming?.grain
  if(!r)return ''
  const e=r.grant,c=r.change,parts=[]
  if(c)parts.push('T'+c.tide+' · '+name(c.tile)+(c.kind==='mill-fitted'?' fitted a mill for '+name(c.depot)+'.':c.kind==='house-built'?' opened.':c.reason==='title lost'?' closed when the title changed hands.':' closed when its crew moved.'))
  if(e)parts.push('T'+e.tide+' · '+name(e.houseTile)+' supplied '+name(e.tile)+(e.foreign?' for '+v.kingdoms[e.seat].name+'.':'.'))
  if(r.purchases)parts.push(r.purchases+' store'+(r.purchases===1?'':'s')+' spent on grain since tide '+r.from+'.')
  return parts.join(' ')
}
export function housePanel(v,id){
  const on=houseMode(v),works=v.houses
  $('works-mode').hidden=!works||!v.me
  $('works-mode').textContent=on?'Back to chart':'Storehouses'
  $('works-mode').setAttribute('aria-pressed',String(on))
  $('works-banner').hidden=!on;$('works-desk').hidden=!on
  const report=grainBrief(v)
  $('home-grain').hidden=on || !report
  if(!$('home-grain').hidden)$('home-grain-note').textContent=report
  if(!on)return
  const own=works.sites.find(h=>h.keeper===v.me.seat),h=works.sites.find(h=>h.tile===id),q=works.quotes.find(h=>h.tile===id)
  const loc=q??h
  const choices=[...new Set([...(own?[own.tile]:[]),...works.quotes.map(s=>s.tile),...works.sites.map(s=>s.tile),id])]
  const select=$('works-site')
  if(select.options.length!==choices.length||choices.some((n,i)=>String(n)!==select.options[i].value))select.replaceChildren(...choices.map(n=>new Option(name(n),n)))
  select.value=String(id)
  $('works-banner-note').textContent=grainBrief(v)|| (own?'Your crew works at '+name(own.tile)+'.':'One charter, one crew. Choose where your kingdom will keep grain against the surge.')
  const milling=!q&&h?.mill!=null
  $('works-name').textContent=milling?'Packet mill':loc?title(loc.kind):name(id)
  $('works-piece').innerHTML=loc?granary(loc.kind,h?.keeper===null&&!q,milling,Boolean(h?.lastHelp)):''
  $('works-location').textContent=name(id)+(loc?.kind==='crown'?' · protected capital':loc?' · contestable holding':'')
  const active=h?.keeper!=null, mine=active&&h.keeper===v.me.seat
  const terms=loc?.kind==='crown'?'Keeps one linked crop working during a surge, anywhere in the crown’s realm.':'Keeps one flooded crop working within two land steps. Neighbours have first call. Helping one earns the keeper a service seal.'
  $('works-use').textContent=milling?'Supplies public packet flour at '+name(h.mill)+' · '+v.relief.stock[h.mill]+'/2 on the rack. The mill replaces flood cover.':loc?terms:'Choose your capital or a supplied holding within two land steps of an exposed producer.'
  $('works-stock').textContent=mine?h.stock+' / '+h.capacity+' barrels · '+(h.linked?'linked to home':'cut off · refill suspended'):
    active?'Operated by '+v.kingdoms[h.keeper].name+'.':q?'Opens with 1 of '+q.capacity+' barrels.':h?'Vacant shell. The current landholder can refit it.':''
  if(h?.lastHelp)$('works-stock').textContent+=' '+harvestMark(h)
  $('works-range').textContent=milling?'One reserve barrel per lot. Any captain may tender for it.':loc?.reach?.length?'Harvests in reach · '+loc.reach.map(name).join(', '):''
  $('works-surge').textContent=milling?(h.lastMilled?'Last flour sent T'+h.lastMilled+'.':'No flour sent yet.'):loc?.next?'Forecast · tide '+loc.next.tide+' at '+name(loc.next.tile)+'.':''
  $('works-maintain').textContent=milling?'The linked crew buys one barrel for one store every third tide with a working harvest.':loc?'Refills one barrel for 1 store every third tide when linked and a crop works. Each barrel covers one harvest.':''
  $('works-price').textContent=q?(q.cost===3?'Refit':'Build')+' · '+q.cost+' stores and your tide order.'+(own?' Moving the crew closes '+name(own.tile)+' and forfeits its grain.':''):mine?'This crew is in service.':''
  const filed=v.me.order?.type==='build' && v.me.order.tile===id
  $('works-file').hidden=!q
  $('works-file').disabled=!q || v.me.stores<q.cost || filed
  $('works-file').textContent=filed?'Charter filed':q&&v.me.stores<q.cost?'Needs '+q.cost+' stores':'File building charter'
  const notice=v.me.buildNotice
  $('works-last').textContent=notice?.tide===v.tide?(notice.built?'T'+notice.tide+(notice.fitting?' · Mill fitted at ':' · Crew installed at ')+name(notice.tile)+'.':'The site lost title, supply or funding before construction. No stores spent.'):''
}
export function drawHouses(v,id){
  const on=houseMode(v),works=v.houses
  if(!works)return ''
  const h=works.sites.find(h=>h.tile===id),q=works.quotes.find(h=>h.tile===id)
  const selected=q??h,reach=on?(selected?.reach??[]):[]
  if(on){
    const focus=[id,...reach,...(v.me.supplied.includes(id)?v.me.supplied.filter(i=>Math.hypot(tiles[id].xy[0]-tiles[i].xy[0],tiles[id].xy[1]-tiles[i].xy[1])<110):[])]
    const xs=focus.map(i=>tiles[i].xy[0]),ys=focus.map(i=>tiles[i].xy[1])
    const x=Math.min(...xs)-76,y=Math.min(...ys)-72
    $('map').setAttribute('viewBox',[x,y,Math.max(...xs)-x+76,Math.max(...ys)-y+70].join(' '))
    document.querySelector('.key').textContent=selected?.mill!=null?'Crossed sails · packet mill     /     Sack · public relief rack':'Gabled roof · crown granary     /     Pennant · parish granary     /     Ears of grain · harvest in reach'
  }
  const rackMark='<path d="m-3-7 6 0-1 3c4 4 5 8 1 9h-6c-4-1-3-5 1-9z" fill="#e3c48b" stroke="#715d41"/><path d="m-2-3 5 0" stroke="#715d41"/>'
  const dots=selected?.mill!=null&&on?'<g transform="translate('+tiles[selected.mill].xy+') translate(14 5)">'+rackMark+'</g>':reach.map(i=>'<g class="grain-ear" transform="translate('+tiles[i].xy+') translate(14 5)"><path d="M0 6V-7m0 9-4-4m4 1 4-4m-4 0-3-3" /></g>').join('')
  const sites=works.sites.map(s=>{
    const label=s.keeper==null?'Vacant granary':(s.mill!=null?'Packet mill':title(s.kind))
    return '<g data-house-mark="'+s.tile+'" transform="translate('+tiles[s.tile].xy+') translate(-7 -4) scale(.93)"><title>'+label+'</title>'+granary(s.kind,s.keeper==null,s.mill!=null,Boolean(s.lastHelp))+'</g>'
  }).join('')
  const plan=on&&q&&!h?'<g class="grain-plan" transform="translate('+tiles[id].xy+')"><ellipse cx="-4" cy="3" rx="19" ry="12"/><g transform="translate(-5 -5)">'+granary(q.kind)+'</g></g>':''
  const labels=on?[...new Set([id,...reach])].map(t=>'<text class="grain-place" x="'+tiles[t].xy[0]+'" y="'+(tiles[t].xy[1]+(t===id?-24:22))+'">'+name(t)+'</text>').join(''):''
  return '<g class="works-ink" aria-hidden="true">'+dots+sites+plan+labels+'</g>'
}

export function estateDesk(el,file,visit,preview,inspectField){
  const mill=millDesk(el.querySelector('.mill-plan'),file,preview)
  const summary=el.querySelector('summary'),emblem=summary.querySelector('svg'),label=summary.lastElementChild
  const use=el.querySelector('.grain-use'),note=el.querySelector('.grain-state'),button=el.querySelector('button')
  const plots=el.querySelector('.grain-sites'),menu=plots.querySelector('select')
  let selected=null,symbol='',action=null,plotKey=''
  const harvest=el.querySelector('.grain-field')
  let field=null
  harvest.onclick=()=>{if(field!=null)inspectField(field)}
  menu.onchange=()=>visit(Number(menu.value))
  button.onclick=()=>file(action)
  return (v,tile,busy)=>{
    const house=v.houses?.sites.find(h=>h.tile===tile),q=v.houses?.quotes.find(s=>s.tile===tile)
    const site=q??house
    field=house?.lastHelp?.tile??null
    harvest.hidden=field==null||field===tile
    if(!harvest.hidden)harvest.setAttribute('aria-label','Visit '+name(field)+', the harvest supplied')
    mill(v,house,busy)
    el.hidden=!site
    if(tile!==selected){el.open=false;selected=tile}
    if(!site)return
    registerPlate(el,v.interregions?.itemEdition,'granary')
    const item=v.interregions?.itemEdition?.items.granary
    el.classList.toggle('standard-granary',!item||item.label==='Estate granary'&&item.icon==='granary')
    const own=v.houses.sites.find(h=>h.keeper!=null&&h.keeper===v.me?.seat)
    const options=v.houses.quotes.map(q=>[q.tile,q.cost])
    if(own)options.unshift([own.tile,null])
    if(!q&&own?.tile!==tile)options.unshift([tile,null])
    const key=JSON.stringify(options)
    if(key!==plotKey){
      menu.replaceChildren(...options.map(([id,cost])=>new Option(tiles[id].address+' · '+name(id)+(cost==null?' · built':''),id)))
      plotKey=key
    }
    menu.value=String(tile);plots.hidden=options.length<2
    const mine=house?.keeper!=null&&house.keeper===v.me?.seat
    const filed=v.me?.order?.type==='build'&&!v.me.order.fitting&&v.me.order.tile===tile
    const shape=site.kind+'/'+(house?.keeper===null)+'/'+house?.mill+'/'+Boolean(house?.lastHelp)
    if(shape!==symbol){symbol=shape;emblem.innerHTML=granary(site.kind,house?.keeper===null,house?.mill!=null,Boolean(house?.lastHelp))}
    label.textContent=(!q&&house?.mill!=null?'Packet mill':title(site.kind))+(filed?' · filed':q?' · '+q.cost+' stores':mine?' · '+house.stock+'/'+house.capacity:'')
    const coverage=site.kind==='crown'?'Protected · covers your linked crops.':'Contestable · neighbours within two land steps get first call.'
    use.textContent=!q&&house?.mill!=null?'Feeds '+name(house.mill)+' · public rack '+v.relief.stock[house.mill]+'/2. No crop cover.':coverage+(site.next?' Next surge T'+site.next.tide+' at '+name(site.next.tile)+'.':'')
    const issue=v.journal.at(-1)?.events.find(e=>e.kind==='grain-issued'&&e.houseTile===tile)
    let status
    if(q){
      status='Opens 1/'+q.capacity+' full. A linked harvest buys one refill for 1 store every third tide.'+
        (own?' Moving the crew closes '+name(own.tile)+' and forfeits its grain.':'')
    }else if(mine){
      status=(house.linked?(house.mill!=null?'Mill linked':'Linked reserve'):'Cut off · refill suspended')+(issue&&house.lastHelp?.tide!==v.tide?' · Supplied '+name(issue.tile)+' on T'+v.tide+'.':'')
    }else status=house.keeper==null?'Vacant walls can be refitted by a supplied landholder.':'Kept by '+v.kingdoms[house.keeper].name+'.'
    const opened=v.journal.at(-1)?.events.some(e=>e.kind==='house-built'&&e.tile===tile)
    if(house?.lastHelp)status+=' '+harvestMark(house)
    if(opened)status+=' Opened T'+v.tide+'.'
    if(house?.lastMilled)status+=' Flour sent T'+house.lastMilled+'.'
    const lots=v.relief?.stock[tile]
    if(Number.isInteger(lots))status+=' Public export rack holds '+lots+(lots===1?' lot.':' lots.')
    if(mine)supplyRow(note,[['keg',house.stock+'/'+house.capacity+' reserve barrels'],[null,status]])
    else if(note.textContent!==status)note.textContent=status
    if(!q&&!filed&&document.activeElement===button)summary.focus({preventScroll:true})
    action=filed?null:{type:'build',tile}
    button.hidden=!q&&!filed
    button.disabled=busy||(!filed&&(!q||v.me.stores<q.cost))
    if(button.hidden)return
    button.textContent=filed?'Withdraw granary charter':(v.me?.order?'Replace order · ':'')+(q?.cost===3?'Refit':'Build')+' · '+(q?.cost??0)+' stores'
  }
}

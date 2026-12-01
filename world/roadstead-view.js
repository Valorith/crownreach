import {greatSites as tiles} from '/geography.js'
const $=id=>document.getElementById(id)
const short=id=>tiles[id].name.split(' · ')[0]
export const pilotSeal='<path d="M0-12 10-8v10q-3 6-10 10-7-4-10-10V-8Z"/><g fill="none" stroke-linecap="round"><path d="M0-6V6m-5-4Q-5 6 0 7q5-1 5-5M-3-3h6"/><circle cy="-7" r="1.5"/></g>'
export function roadsteadPanel(v){
  const d=v.diplomacy,box=$('roadstead'),a=d?.active,q=d?.offer,p=a??q
  const failed=v.me?.articlesNotice?.accepted===false && v.me.articlesNotice.tide===v.tide
  box.hidden=!p && !failed
  if(box.hidden)return
  const filed=v.me.order?.type==='articles',button=$('roadstead-act')
  $('roadstead-title').textContent=p?short(p.tile)+' · '+v.kingdoms[p.sponsor].name:'Articles lapsed'
  $('roadstead-seal').innerHTML=pilotSeal
  button.hidden=!p;button.disabled=false
  if(!p){$('roadstead-note').textContent='The station could not ratify the agreement. You kept your stores.';return}
  const route=v.routes.find(r=>r.to===p.tile)
  if(a){
    $('roadstead-note').textContent=(a.open?'Pilotage in force':'Station occupied · pilotage suspended')+' through tide '+a.until+'. '+(v.owners[a.tile]===v.me.seat?'If the holding has no home route, supply ends with the agreement.':route?'A landing still needs '+route.fee+' stores in fees plus the crew you commit. A defender wins ties.':'The agreement grants no title. This landing is currently unavailable.')
    button.textContent=route?'Plot landing':'Inspect anchorage'
  }else{
    $('roadstead-note').textContent='Your relief crate reached '+short(q.port)+'. Pay '+q.fee+' stores and one tide order for pilotage on tides '+q.first+'–'+q.until+'. Landing from the station adds one store. Hold the anchorage to draw supply while the station is open. The issuer observes a local truce. Rivals can still attack.'+(v.me.order&&!filed?' Filing replaces your current order.':'')
    button.textContent=filed?'Articles filed':'File articles · '+q.fee+' stores'
    button.disabled=filed || v.me.stores<q.fee
  }
}
export function roadsteadInk(v){
  const d=v.diplomacy
  if(!d)return ''
  const entries=d.public.map(a=>({...d.stations.find(s=>s.sponsor===a.sponsor),...a}))
  if(d.offer)entries.push(d.offer)
  return [...new Map(entries.map(p=>[p.tile,p])).values()].map(p=>{
    const [x,y]=tiles[p.port].xy,[u,z]=tiles[p.tile].xy
    return '<g class="articles-ink" aria-hidden="true"><path d="M'+x+' '+y+'L'+u+' '+z+'"/><g transform="translate('+(u+10)+' '+(z-9)+') scale(.7)">'+pilotSeal+'</g><text x="'+(u+20)+'" y="'+(z-3)+'">'+short(p.tile)+'</text></g>'
  }).join('')
}

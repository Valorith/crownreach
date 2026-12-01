import {greatSites as tiles} from '/geography.js'

// Survey the shared edges of the 120 real hexes once. Only exposed edges form shores.
const corners=[[0,-26],[22.5,-13],[22.5,13],[0,26],[-22.5,13],[-22.5,-13]]
const shoreEdges=[]
function shoreline(){
  const edges=new Map()
  for(const {xy} of tiles){
    const [x,y]=xy
    const rim=corners.map(([dx,dy])=>[x+dx,y+dy].join(','))
    for(let i=0;i<6;i++){
      const a=rim[i],b=rim[(i+1)%6]
      if(!edges.delete(b+'/'+a))edges.set(a+'/'+b,[a,b,xy])
    }
  }
  const byCenter=new Map(tiles.map(t=>[t.xy,t]))
  for(const [a,b,xy] of edges.values())shoreEdges.push({tile:byCenter.get(xy),edge:'M'+a+'L'+b})
  const next=new Map(edges.values()),loops=[]
  while(next.size){
    let at=next.keys().next().value
    const line=[]
    while(next.has(at)){
      line.push(at);const b=next.get(at);next.delete(at);at=b
    }
    loops.push('M'+line.join('L')+'Z')
  }
  return loops.join('')
}
const land=shoreline()
const regionalShores=Array.from({length:6},(_,region)=>shoreEdges.filter(({tile:t})=>
  t.isle===region && (t.port>=0 || t.kind===3 || t.kind===6 || t.id===65)).map(s=>s.edge).join(''))
let drawnTide
export function foreshore(v){
  const turn=drawnTide!==undefined && drawnTide!==v.tide && !document.hidden
  drawnTide=v.tide
  const d=regionalShores[v.forecast[0].region]
  return d?'<g class="foreshore'+(turn?' turning':'')+'" aria-hidden="true"><path d="'+d+'" stroke="#7bb7b1" stroke-width="7"/><path d="'+d+'" stroke="#d6e8cc" stroke-width="3" stroke-dasharray="4 3"/></g>':''
}
export const surgeCrest='<g class="surge-crest" transform="translate(11 -8)" aria-hidden="true"><path d="M-6 1q3 0 4-4 1-2 4-1-2 2 1 4l3 1M-5 4q3-2 6 0t4 0"/></g>'
const ink='#49524a',wall='#e7d2a5',side='#b59b73',roof='#a45a42',slate='#49716c',gold='#d9ac62'
const path=(d,fill,stroke=ink,width=.85)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round"/>'
const line=(d,c=ink,w=.8)=>path(d,'none',c,w)
const stone=(d)=>path(d,wall)
const eave=(d)=>path(d,roof)
const shade=(d)=>path(d,side)
const flag=(x,y,c)=>'<g transform="translate('+x+' '+y+')">'+line('M0 0v-8')+path('M0-8l7 1-2 2 2 1-7 1Z',c,ink,.55)+'</g>'
const wharf=path('m-19 6 8 4 20 2 12-7-4-3-23-1z','#665f50')+path('m-19 5 8 4 20 2 12-7-4-3-23-1z','#c5ad7e')+line('m-12 7 5-3m1 5 6-4m1 5 6-4m0 4 8-5','#7c715a',.7)
const gate=path('M-3 6V2q2-4 4 0v5z','#454f49')
const sable=path('m5 4 4-2v4L5 8z','#47554d',ink,.4)
const opening=(x,y)=>'<g transform="translate('+x+' '+y+')">'+sable+'</g>'
const buildings=[
  // Hearth: square battlements and a central tiled roof.
  stone('m-13 4 1-14 3 1v2l3 1v-3l3 1v5l10 2V-9l3 1v2l3-1v-3l3-1v15l-9 6z')+
    shade('m7 0 9-6v10L7 9z')+stone('M-5 4V-7l10 1v13z')+eave('m-7-7 7-8 8 9-4 2z')+gate+flag(0,-15,roof)+opening(3,-4),
  // Sunport: a low customs arcade and a brass dome.
  stone('m-14 2 1-9 20 3v12z')+shade('m7-4 7-5v12l-7 5z')+path('m-14-7 9-6 20 3-8 7z',slate)+
    stone('m-5-8 1-6 8 1 1 8z')+path('M-6-13q3-12 10-4l2 5z',gold)+line('M0-20v-3')+line('m-10-4 0 6m5-5 0 6m5-4v6',ink,1.8),
  // Galehaven: an open sail mill, tall and narrow above its store.
  stone('m-6 6 3-20 7-1 4 21-5 3z')+path('m-5-14 6-7 6 8z',slate)+stone('m6 1 8-1 2 6-9 3z')+
    eave('m5 1 4-6 9 4-4 2z')+path('m0-9-9-6-1-3 11 6 6-10 3-1-7 12 10 5 1 3-12-7-6 11-3 1z','#e5c58c')+gate,
  // Pearl Company: paired sheer legs, pulley and suspended basket.
  stone('m-15 1 1-6 11 2v10z')+shade('m-3-3 6-5v10l-6 4z')+path('m-16-5 6-6L4-8l-7 6z',slate)+
    line('M3 6l4-23 8 20M7-17l-15 8M6-14-8-9',ink,2.4)+line('M3 5l4-21 7 19M7-16-8-10',gold,1.15)+line('M-8-10v10')+path('m-11-1 6 1-1 3-4-1z',gold),
  // Heather League: high gables and a timber countinghouse on pilings.
  line('m-12 3 0 5m9-5v7m10-9 0 7m5-9v6',ink,2)+stone('m-13 2 1-10 14 3v11z')+
    shade('m2-5 12-7v12L2 7z')+eave('m-15-8 6-9L6-13 1-4z')+path('m1-4 5-9 12-5-6 10z',slate)+
    line('m-11-6 9 11m-9-1 9-8M-7-5v9',ink,.9)+flag(12,-12,slate),
  // Briar: a round sea tower and a low palisade.
  stone('M-7 4l1-16q6-3 12 1L7 5Q0 10-7 4Z')+shade('M2-12l4 1L7 5 2 7z')+
    path('m-9-12 9-12 9 13q-9 3-18-1z',slate)+gate+line('m-16 1 1 4 7 2m16 0 7-4v-4',ink,1.7)+flag(0,-22,roof)
]
const terrain=[
  path('m-11 5 8-3 12 2-7 3z','#b6a27b','none')+line('m-10 5 8 2m0-3 6 1','#857857'),
  path('m-18 6 11-15 4 5 6-12L18 6l-12 3-12-3z','#a1a18a','#647463')+
    path('M3-16 1-3l5-2 7 9-5-13z','#e4d8af','none')+line('m-7-8-2 9 4-3m8-12-3 16 5-6m0 0 3 2','#636e5c'),
  '',
  line('m-14 5q5-3 10-1t9 0m-7 5q5-3 12-1','#668875',1)+line('M-4 3l-2-11m3 9 3-7M5 3l1-13m0 8 4-7','#66704c',1.2),
  line('m-16 4q5-5 12-3t13-1m-7 5q6-2 12-1m-22-5 2-3 2 2','#7a8266',.85),
  path('m-12 4 5-12 5 11-3-1 2 3z','#5c7d61','#4c6858')+path('m-4 4 7-18 7 17-4-1 3 4z','#66886b','#4c6858')+
    path('m6 6 6-12 5 12z','#7c9670','#506c58')+line('m2 1 1 7m-9-6v5m18-3v4','#625d46',1.2),
  path('m-15 2 10-8 20 5-10 9z','#c9ac72','#8a805d')+line('m-11 3 8-6m-3 7 8-6m-3 7 8-6m-3 7 8-6','#88764c',1)+
    path('m-12-3 1-4 5 1v5z',wall)+eave('m-13-7 3-4 6 4-2 1z')
]
const forms=buildings.map((b,i)=>'<g id="engraved-port-'+i+'">'+wharf+b+'</g>').join('')+terrain.map((t,i)=>'<g id="ground-'+i+'">'+t+'</g>').join('')
const depot=wharf+stone('m-12 3v-8l13 3V7z')+shade('m1-2 10-6v10L1 7z')+path('m-14-5 6-7 13 3-5 7z',slate)+path('M0-2l5-7 8-4-4 7z','#71827a')+opening(-8,0)
export const coastalDefs='<path id="soundings-shelf" d="'+land+'"/>'+forms+'<g id="tidal-depot">'+depot+'</g>'+
  '<pattern id="sea-engraving" width="91" height="53" patternUnits="userSpaceOnUse">'+line('M5 12q5-2 10 0t10 0m31 26q5-2 10 0t8 0','#a7c5af',.6)+line('M10 15q4-1 8 0m44 25 5 0','#77abab',.52)+'</pattern>'+
  '<g id="protected-escutcheon">'+path('M-4-4q2 1 4-1 2 2 4 1v4Q3 3 0 5-3 3-4 0Z','#f0d598','#4d4d3d',1)+line('M0-2v4','#725c3c')+'</g>'+
  '<g id="mooring-cord">'+line('M-6 0h12','#374d44',2.6)+line('M-6 0h12','#fce4a0',1.45)+'<path d="m-7-2 2 2-2 2-2-2zm14 0 2 2-2 2-2-2z" fill="#fee3a3" stroke="#405348" stroke-width=".75"/></g>'+
  '<g id="parted-cord">'+line('M-10 0h6l1-2m6 4 1-2h6','#753c30',3.1)+line('m-2 4 4-8','#fff0cc',1.8)+'</g>'+
  '<g id="crossed-oars">'+line('m-4 4 8-9m0 9-8-9','#533d34',3)+line('m-4 4 8-9m0 9-8-9','#f7ddab',1.3)+'</g>'
export const seabed='<g class="seabed" aria-hidden="true"><rect x="-1600" y="-1000" width="4200" height="2700" fill="url(#sea-engraving)" opacity=".35"/><use href="#soundings-shelf" fill="none" stroke="#abc0a2" stroke-width="19" opacity=".15"/><use href="#soundings-shelf" fill="none" stroke="#b7ccb1" stroke-width="10" opacity=".32"/><use href="#soundings-shelf" transform="translate(1 3)" fill="#64694f" stroke="#797c5c" stroke-width="3"/><use href="#soundings-shelf" fill="#bdba99" stroke="#d5c7a0" stroke-width="2"/></g>'
export const groundColors=['#c4bb97','#bec0a4','#c9bea0','#b2bf9c','#c5c5a1','#afbc96','#cfc096']
const use=(id,transform='')=>'<use href="#'+id+'" transform="'+transform+'"/>'
export function parcelMarks(v){
  const active=new Set(v.me?.supplied),recent=new Set(v.journal.at(-1)?.events.filter(e=>e.kind==='raid').map(e=>e.tile))
  const reach=new Map(v.contacts.map(c=>[c.tile,Math.min(...c.approaches.map(a=>a.earliest))]))
  return {active,recent,reach}
}
export function parcelNote(v,id,marks){
  const text=[]
  if(v.capitals.includes(id))text.push(v.owners[id]==null?'reserved capital':'protected capital')
  if(v.me && v.owners[id]===v.me.seat)text.push(marks.active.has(id)?'supplied':'cut off')
  if(marks.recent.has(id))text.push('raided on tide '+v.tide)
  if(marks.reach.has(id))text.push('hostile reach from tide '+marks.reach.get(id))
  return text.join(' · ')
}
export function parcelPiece(v,t,m){
  const capital=v.capitals.indexOf(t.id),own=v.me && v.owners[t.id]===v.me.seat
  const figure=capital>=0?use('engraved-port-'+capital,'translate(0 -1) scale(.88)'):
    t.id===58 || t.port>=0?use('tidal-depot','scale(.76)'):t.kind===2?use('tower','scale(.7)'):use('ground-'+t.kind)
  const seal=capital>=0?use('protected-escutcheon','translate(12 -13)'):''
  const cord=own?use(m.active.has(t.id)?'mooring-cord':'parted-cord','translate(0 14)'):''
  const crossed=m.recent.has(t.id)?use('crossed-oars','translate(-12 -11)'):''
  return '<g class="parcel-engraving" aria-hidden="true">'+figure+seal+cord+crossed+'</g>'
}

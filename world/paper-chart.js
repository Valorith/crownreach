import {greatSites as tiles, greatGraph as neighbours} from '/geography.js'
import {ochre,reedbankWard,rowanBay} from '/regional-catalog.js'
import {wardStageName} from '/regional-instrument.js'
import {whiteReach} from '/winter-catalog.js'
import {rainward} from '/jungle-catalog.js'
import {chartShipment,passageSignal,passageCuts,fennecRack} from '/shipment-chart.js'
import {groundColors} from '/coastal-art.js'
import {npcTakeover} from '/supply-line.js'

const ns='http://www.w3.org/2000/svg'
const hex='0,-25 22,-13 22,13 0,25 -22,13 -22,-13'
// Readers see public titles everywhere and their own supply status on their holdings.
const standards={
  public:'M-14 -10v13m0-13 9 2-9 4z',
  supplied:'M-14 5v-20h16l-5 5 5 5h-16M-18 5h8',
  cut:'M-14 5v-4m0-4v-12l12 5-5 9-2-5-5 1'
}
const inks=['#3f7770','#8c7197','#ab6258','#79623c','#506d90','#79573e']
// Region lettering doubles as a landing point. The four cuts depict the actual
// ferry, salt terraces, pitch station and jungle workshop a captain will inspect.
const vignettes={
  'alder-ferry':['#78abb0','M2 30q10-3 18 0t18-1v4H2z','M4 22h24l-4 6H10zM15 21V5l11 14h-9zM4 18l8-10v10z'],
  rose:['#d8976c','M1 28h7v-5h7v-5h6v-5h7v8h6v6h4v5H1z','M4 20v-7h12v7h-2v-5H6v5zM2 12l4-5h9l3 5z'],
  frost:['#a4c8d1','M1 26 11 10l6 8 7-13 13 21-9-4-7 6-10-5z','M8 30v-9l8-6 8 6v9h-5v-6h-4v6zM24 21v-9h4v12z'],
  loom:['#92ad82','M2 17 9 7l5 4 6-8 8 8 5-1 5 9-12-1-5 3-8-4z','M5 24l11-8 13 7v2H5zM8 25h3v7H8zm14 0h3v7h-3zM12 26h9v3h-9z']
}
const regions=[
  {land:ochre,entry:'rose',fill:'#d8a276',label:[1130,-67]},
  {land:whiteReach,entry:'frost',fill:'#c6dce0',label:[440,-287]},
  {land:rainward,entry:'loom',fill:'#91b59a',label:[-153,138]}
]
function point(col,row){return [46+(col+(Math.abs(row)%2)/2)*45,52+row*39]}
function svg(parent,tag,attrs={}){
  const node=document.createElementNS(ns,tag)
  for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value)
  parent.append(node);return node
}
function caption(parent,xy,name,cls){
  svg(parent,'text',{x:xy[0],y:xy[1],class:cls}).textContent=name
}

// This renderer only inspects the captain's chart and returns geographic selections.
// All filing, booking, withdrawal and confirmation stay in the same object controls.
export function paperChart(host,{pickTile,pickStop,inspect,canInspect}){
  const map=host.querySelector('svg'),places=host.querySelector('select')
  let lastPlace=null,geometry='',highlight,targets=new Map(),landmarks=new Map()
  const territory=new Map()
  let breach,breachKey=''
  let manifest,manifestText='',workyard,workyardKey=''
  let wardLayer,wardIndex
  const wardMarks=new Map()
  let panMark=null
  let opener=places
  function activate(key,control=places){
    const target=targets.get(key)
    if(!target)return
    opener=control
    if(target.tile!=null)pickTile(target.tile,target.unit)
    else pickStop(key)
  }
  places.onchange=()=>activate(places.value)
  // A click synthesized after dragging a chart mark must not start a visit.
  let press=null,dragged=false
  map.addEventListener('pointerdown',e=>{
    if(!e.isPrimary){dragged=true;return}
    press={id:e.pointerId,x:e.clientX,y:e.clientY};dragged=false
  })
  map.addEventListener('pointermove',e=>{
    if(press?.id===e.pointerId && Math.hypot(e.clientX-press.x,e.clientY-press.y)>6)dragged=true
  })
  map.addEventListener('pointercancel',()=>{press=null;dragged=true})
  map.addEventListener('click',e=>{
    if(e.detail && dragged)return
    const button=e.target.closest('button[data-inspect]')
    if(button){activate(button.dataset.inspect,button);inspect();return}
    activate(e.target.closest('[data-place]')?.dataset.place)
  })
  function regionMark(parent,xy,label,key,able){
    const place=targets.get(key)
    if(!place){caption(parent,xy,label,'paper-region');return}
    const [color,terrain,building]=vignettes[key]
    // Match the heading's silhouette to the selected station's little chart stamp.
    const old=place.node.querySelector('.paper-glyph')
    if(old){
      old.remove()
      const seal=svg(place.node,'g',{transform:'translate(-12 -11) scale(.61)','pointer-events':'none'})
      svg(seal,'path',{d:terrain,fill:color,stroke:'#344e47','stroke-width':1.5})
      svg(seal,'path',{d:building,fill:'#f0d7a0',stroke:'#344e47','stroke-width':1.5})
    }
    const width=300,height=80
    const plaque=svg(parent,'foreignObject',{x:xy[0]-width/2,y:xy[1]-height/2,width,height})
    const b=document.createElement('button');b.type='button';b.className='paper-landmark'
    b.dataset.inspect=key
    b.setAttribute('aria-label','Inspect '+place.name+(able?' in 3D':' on chart')+', '+label)
    const drawing=svg(b,'svg',{viewBox:'0 0 40 36','aria-hidden':'true'})
    svg(drawing,'path',{d:terrain,fill:color})
    svg(drawing,'path',{d:building,fill:'#f0d7a0'})
    const legend=document.createElement('span'),region=document.createElement('b'),site=document.createElement('small')
    region.textContent=label+(able?' ↗':'');site.textContent=place.name
    legend.append(region,site);b.append(legend);plaque.append(b)
  }
  const signals=new Map()
  function makeSignals(layer){
    signals.clear()
    for(const [site,source,course,offset] of [
      ['pass','rose',ochre.courses.ridge,[55,-51]],
      ['gate','frost',whiteReach.courses.runners,[110,-9]],
      ['bend','loom',rainward.courses.seine,[76,55]]
    ]){
      const end=landmarks.get(site),start=landmarks.get(source)
      if(!end||!start)continue
      const group=svg(layer,'g',{class:'paper-passage'}),[x,y]=end
      const stops=[start,...course.via[0].map(p=>point(...p)),end]
      const points=stops.map(p=>p.join(',')).join(' ')
      svg(group,'polyline',{points,class:'paper-passage-halo'})
      svg(group,'polyline',{points,class:'paper-passage-ink'})
      const bx=x+offset[0],by=y+offset[1]
      svg(group,'path',{d:'M'+x+' '+y+'L'+bx+' '+by,class:'paper-leader'})
      const tag=svg(group,'foreignObject',{x:bx-88,y:by-40,width:176,height:80})
      const button=document.createElement('button');button.type='button';button.className='paper-beacon';button.dataset.inspect=site
      const icon=svg(button,'svg',{viewBox:'0 0 24 24','aria-hidden':'true'})
      const cut=svg(icon,'path',{})
      const label=document.createElement('span');button.append(label);tag.append(button)
      signals.set(site,{group,button,cut,label})
    }
  }
  function readSignals(v){
    for(const [site,{group,button,cut,label}] of signals){
      const report=passageSignal(v.interregions,site)
      group.style.display=report?'':'none'
      if(!report||button.title===report.reason)continue
      group.dataset.state=report.state
      cut.setAttribute('d',passageCuts[report.state])
      label.textContent=report.label;button.title=report.reason
      button.setAttribute('aria-label','Inspect '+targets.get(site).name+'. '+report.reason)
    }
  }
  function register(node,key,name,xy,tile,unit){
    node.dataset.place=key;svg(node,'title').textContent=name
    targets.set(key,{xy,tile,unit,name,node})
  }
  // Each works shares a tile with selectable ground. Keep its index option and
  // chart stamp alive across tide reads, including a floor becoming a loft.
  function wardMark(tile,unit,name,shape){
    let mark=wardMarks.get(unit)
    if(!name){
      if(mark){mark.group.remove();mark.option.remove();targets.delete(unit);wardMarks.delete(unit)}
      return
    }
    if(!mark){
      const [x,y]=tiles[tile].xy,xy=[x+9,y+4]
      const group=svg(wardLayer,'g',{transform:'translate('+xy.join(' ')+')',class:'paper-station'})
      register(group,unit,name,xy,tile,unit)
      svg(group,'circle',{r:11,fill:'#e9cca0'})
      const cut=svg(group,'path',{fill:'#514c3e'})
      const option=new Option(name,unit);wardIndex.append(option)
      mark={group,cut,option};wardMarks.set(unit,mark)
    }
    if(mark.cut.getAttribute('d')!==shape)mark.cut.setAttribute('d',shape)
    if(mark.option.textContent!==name){
      mark.option.textContent=mark.group.querySelector('title').textContent=name
      targets.get(unit).name=name
    }
  }
  function construct(v,available){
    panMark=null
    map.replaceChildren();places.replaceChildren(new Option('Find a place…',''))
    targets.clear();landmarks.clear();territory.clear();manifestText=''
    map.setAttribute('preserveAspectRatio','xMidYMin meet')
    const land=svg(map,'g'),lanes=svg(map,'g',{class:'paper-lanes'}),marks=svg(map,'g')
    const defs=svg(map,'defs'),pattern=svg(defs,'pattern',{id:'paper-current',width:64,height:46,patternUnits:'userSpaceOnUse'})
    svg(pattern,'path',{d:'M5 23q5-3 10 0t10 0m19 14q4-2 8 0',fill:'none',stroke:'#a9d1c3','stroke-opacity':'.21','stroke-width':'1.2'})
    const sea=document.createElementNS(ns,'rect')
    for(const [attr,val] of Object.entries({x:-1000,y:-1000,width:3600,height:3200,fill:'url(#paper-current)'}))sea.setAttribute(attr,val)
    map.prepend(sea)
    const group=name=>{const opt=document.createElement('optgroup');opt.label=name;places.append(opt);return opt}
    const coast=group('Great Soundings')
    wardIndex=coast;wardMarks.clear()
    for(const t of tiles){
      if(t.id>=v.owners.length)continue
      const [x,y]=t.xy,key='tile-'+t.id
      const g=svg(land,'g',{transform:'translate('+x+' '+y+')'})
      register(g,key,t.name,t.xy,t.id)
      svg(g,'polygon',{points:hex,fill:groundColors[t.kind]})
      const mark=t.port>=0?'M-7 5h14l-4 4h-7zM0 3v-12l7 10z':t.kind===1?'M-9 6l7-13 4 9 3-5 6 9z':t.kind===5?'M-7 5l5-12 4 12zm8 1 4-9 4 9z':''
      if(mark)svg(g,'path',{d:mark,class:'paper-glyph'})
      const flag=svg(g,'path',{class:'paper-flag'})
      const option=new Option(t.name,key)
      territory.set(t.id,{flag,option,title:g.querySelector('title'),g})
      if(t.port>=0)caption(marks,[x,y+21],t.name,'paper-name')
      coast.append(option)
      for(const other of neighbours[t.id]??[]){
        if(other<=t.id||other>=v.owners.length)continue
        const [a,b]=tiles[other].xy
        if(Math.hypot(a-x,b-y)>60)svg(lanes,'path',{d:'M'+x+' '+y+'L'+a+' '+b})
      }
    }
    if(v.ferry){
      const [x,y]=tiles[58].xy,ferry=[x-18,y+13]
      const g=svg(marks,'g',{transform:'translate('+ferry.join(' ')+')',class:'paper-station'})
      register(g,'alder-ferry','Alder ferry',ferry,58,'Alder ferry')
      svg(g,'circle',{r:12,fill:'#e5ce96'})
      svg(g,'path',{d:'M-7 -2h14l-3 5H-4zM-5 6h10',class:'paper-glyph'})
      coast.append(new Option('Alder ferry','alder-ferry'))
    }
    for(const {land:region,fill} of available){
      const options=group(region.name)
      for(const row of region.rows)Array.from(row.shape).forEach((c,i)=>{
        if(c==='.')return
        const [x,y]=point(row.col+i,row.row)
        svg(land,'polygon',{points:hex,fill,transform:'translate('+x+' '+y+')'})
      })
      for(const [id,n] of Object.entries(region.nodes)){
        const xy=n.tile==null?point(n.col,n.row):tiles[n.tile].xy.map((x,i)=>x+(n.offset?.[i]??0)*20)
        const g=svg(marks,'g',{transform:'translate('+xy.join(' ')+')',class:'paper-station'})
        register(g,id,n.name,xy)
        svg(g,'circle',{r:15,fill})
        const source=['producer','loom'].includes(n.role)
        svg(g,'path',{d:source?'M0 -8l7 8-7 8-7-8z':'M-6 5V-4l6-5 6 5v9z',class:'paper-glyph'})
        const option=new Option(n.name,id)
        landmarks.set(id,xy);options.append(option)
        if(id==='fennec'){
          // An empty skid stays on the map. Each packed lot sits on that same skid.
          g.querySelector('.paper-glyph').setAttribute('d','M-10 3h20v3h-20zM-7 6v3m14-3v3')
          const loads=svg(g,'path',{fill:'#fff0bf',stroke:'#5d4b38','stroke-width':1.5})
          panMark={option,title:g.querySelector('title'),loads}
        }
      }
    }
    wardLayer=svg(marks,'g')
    const passages=svg(map,'g')
    map.insertBefore(passages,marks)
    makeSignals(passages)
    const able=canInspect()
    regionMark(marks,[490,354],'Great Soundings','alder-ferry',able)
    for(const {land,label,entry} of available)regionMark(marks,label,land.name.replace(/^The /,''),entry,able)
    breachKey='';breach=svg(map,'g',{class:'paper-breach','pointer-events':'none'})
    workyardKey=''
    workyard=svg(map,'g',{'pointer-events':'none',class:'paper-mill-road'})
    manifest=svg(map,'g',{class:'paper-manifest'})
    highlight=svg(map,'g',{class:'paper-locator'})
    svg(highlight,'circle',{r:21});svg(highlight,'path',{d:'M0 -29v7M0 22v7M-29 0h7M22 0h7'})
    const bounds=Array.from(targets.values(),v=>v.xy)
    for(const {land:region,label} of available){
      bounds.push(label)
      for(const row of region.rows)bounds.push(point(row.col,row.row),point(row.col+row.shape.length-1,row.row))
    }
    const xs=bounds.map(p=>p[0]),ys=bounds.map(p=>p[1])
    const x=Math.min(...xs)-80,y=Math.min(...ys)-100
    map.setAttribute('viewBox',[x,y,Math.max(...xs)-x+90,Math.max(...ys)-y+74].join(' '))
  }
  function draw(v,key,bank,unit){
    const available=regions.filter(({land})=>land===ochre?v.interregions:land===whiteReach?v.interregions?.winter:v.interregions?.jungle)
    const signature=[v.owners.length,Boolean(v.ferry),canInspect(),...available.map(r=>r.land.id)].join('/')
    if(signature!==geometry){construct(v,available);geometry=signature}
    const economy=v.interregions?.regions[0],level=economy?.uplandRack
    const rack=fennecRack(economy,v.tide)
    if(panMark&&rack){
      const name=ochre.nodes.fennec.name+' · '+rack.label
      if(panMark.title.textContent!==name){
        panMark.title.textContent=panMark.option.textContent=name
        const bale='M-9 2v-5l2-3h4l2 3v5z'
        panMark.loads.setAttribute('d',(rack.count?bale:'')+(rack.count>1?' M1 2v-5l2-3h4l2 3v5z':''))
      }
    }
    const item=v.interregions?.itemEdition?.items[economy?.wardItem]
    wardMark(reedbankWard.estate,'Reedbank works',level&&wardStageName(level,item),
      level===2?'M-8 -2l8-6 8 6v2H6v7H2V2h-4v5h-5V0h-1z':'M-8 -3H8v4H6v5H4V1h-8v5h-2V1h-2z')
    wardMark(reedbankWard.weighhouse,'Cart road',rowanBay(economy)&&'Rowan weighhouse',
      'M-1 -8h2v3h6v2H1v7h5v2H-6V4h5v-7h-6v-2h6zM-9 1l2-4 2 4zM5 1l2-4 2 4z')
    if(wardMarks.has(unit)&&key==='tile-'+targets.get(unit).tile)key=unit
    const supplied=new Set(v.me?.supplied)
    for(const [id,mark] of territory){
      const seat=v.owners[id],mine=seat!=null&&seat===v.me?.seat
      const kind=mine?(supplied.has(id)?'supplied':'cut'):'public'
      const owner=seat==null?'':v.kingdoms[seat]?.name??''
      const details=mine?'your holding, '+(kind==='cut'?'cut off':'supplied'):owner?'held by '+owner:''
      const takeover=key==='tile-'+id?npcTakeover(v,id):''
      const label=tiles[id].name+(details?' · '+details:'')+(takeover?' · '+takeover:'')
      if(mark.title.textContent===label&&mark.seat===seat)continue
      mark.seat=seat;mark.title.textContent=mark.option.textContent=label
      mark.g.dataset.standard=kind;mark.flag.style.display=seat==null?'none':''
      if(seat!=null){
        mark.flag.setAttribute('d',standards[kind])
        mark.flag.setAttribute('fill',mine?'#fff0c0':inks[seat%inks.length])
      }
    }
    const anchor=bank?.crossings?.[0]?.bank
    const cord=bank?.crossings?[anchor,...bank.chain].join('/'):''
    if(cord!==breachKey){
      breachKey=cord;breach.replaceChildren()
      if(cord){
        const pts=bank.chain.map(id=>tiles[id].xy),[x,y]=pts[0]
        if(anchor!=null&&!bank.opens){
          const [a,b]=tiles[anchor].xy
          svg(breach,'line',{x1:a,y1:b,x2:x,y2:y,stroke:'#5a3929','stroke-width':3})
        }
        svg(breach,'polyline',{points:pts.map(p=>p.join(',')).join(' '),fill:'none',stroke:'#5a3929','stroke-width':4,'stroke-dasharray':'6 4'})
        svg(breach,'path',{transform:'translate('+x+' '+y+')',d:'M-6 -6l12 12m0-12L-6 6',stroke:'#fff0c0','stroke-width':5})
        svg(breach,'path',{transform:'translate('+x+' '+y+')',d:'M-6 -6l12 12m0-12L-6 6',stroke:'#623c28','stroke-width':2.5})
      }
    }
    readSignals(v)
    const selected=targets.get(key)
    const mill=selected && v.houses?.sites.find(site=>site.tile===selected.tile && site.keeper!=null && site.mill!=null)
    const road=mill?[mill.tile,mill.mill,mill.keeper!=null&&mill.lastMilled===v.tide].join('/'):''
    if(road!==workyardKey){
      workyardKey=road;workyard.replaceChildren()
      if(mill){
        const [x,y]=selected.xy,[dx,dy]=tiles[mill.mill].xy
        svg(workyard,'title').textContent='Packet mill to '+tiles[mill.mill].name
        const overland=(a,b)=>tiles[a].isle===tiles[b].isle && Math.hypot(tiles[a].xy[0]-tiles[b].xy[0],tiles[a].xy[1]-tiles[b].xy[1])<=60
        const via=neighbours[mill.tile].find(id=>neighbours[id]?.includes(mill.mill)&&overland(mill.tile,id)&&overland(id,mill.mill))
        const roadPoints=[selected.xy]
        if(!overland(mill.tile,mill.mill)&&via!=null)roadPoints.push(tiles[via].xy)
        roadPoints.push(tiles[mill.mill].xy)
        svg(workyard,'polyline',{points:roadPoints.map(p=>p.join(',')).join(' '),fill:'none',stroke:'#624830','stroke-width':4,'stroke-dasharray':'5 3'})
        svg(workyard,'circle',{cx:dx,cy:dy,r:5,fill:'#eac77d',stroke:'#4d4536','stroke-width':2})
        const sign=svg(workyard,'g',{transform:'translate('+x+' '+y+')'})
        svg(sign,'circle',{r:10,fill:'#ede1b8',stroke:'#615741','stroke-width':1.5})
        svg(sign,'path',{d:'M0 0l-7 -3 3 -3zM0 0l3 -7 3 3zM0 0l7 3 -3 3zM0 0l-3 7 -3 -3z',fill:'#527872'})
        if(mill.keeper!=null&&mill.lastMilled===v.tide)svg(workyard,'rect',{x:dx-3,y:dy-3,width:6,height:6,fill:'#885a30'})
      }
    }
    highlight.style.display=selected?'':'none'
    if(selected)highlight.setAttribute('transform','translate('+selected.xy.join(' ')+')')
    if(places.value!==key)places.value=selected?key:''
    if(key!==lastPlace&&selected){
      const pane=map.parentElement,screen=map.getScreenCTM()
      if(screen){
        const pt=new DOMPoint(...selected.xy).matrixTransform(screen),rect=pane.getBoundingClientRect()
        pane.scrollBy({left:pt.x-rect.left-pane.clientWidth/2,top:pt.y-rect.top-pane.clientHeight*.43,behavior:'instant'})
      }
    }
    lastPlace=key
    // Mark only the reader's settled cargo. Route stops come from its booked course.
    const trip=chartShipment(v)
    const cargo=trip?.load
    const region=cargo&&available.find(r=>r.land.id===cargo.region)?.land
    const next=region?.courses[cargo.course]?.stops.slice(cargo.step)??[]
    const at=typeof trip?.at==='number'?tiles[trip.at]?.xy:landmarks.get(trip?.at)
    const signatureTrip=trip&&at?[trip.at,trip.end,...next,trip.timing].join('/'):''
    if(signatureTrip!==manifestText){
      manifestText=signatureTrip;manifest.replaceChildren()
      if(trip&&at){
        const route=[at,...next.map(id=>landmarks.get(id)).filter(Boolean)]
        if(route.length>1)svg(manifest,'polyline',{points:route.map(pt=>pt.join(',')).join(' '),class:'paper-course'})
        const g=svg(manifest,'g',{class:'paper-cargo',transform:'translate('+(at[0]+14)+' '+(at[1]-15)+')'})
        svg(g,'path',{d:'M-7 -5h14v10H-7zM0 -5v10'})
        svg(g,'title').textContent=trip.good+' · '+trip.timing
      }
    }
  }
  return {draw,focusMap(){
    const target=opener.isConnected&&opener.getClientRects().length?opener:places
    // The last Tab may have panned the scrollable chart away from the landing.
    target.focus();opener=places
  }}
}

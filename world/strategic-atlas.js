import {reedbankStages} from '/regional-catalog.js'
import {sign} from '/regional-instrument.js'
const cap=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
const positions=[['loom','Rainward Weald'],['frost','White Reach'],['market','Pearl Narrows'],['rose','Ochre March']]
const NS='http://www.w3.org/2000/svg'
const svgNode=(parent,name)=>{const node=document.createElementNS(NS,name);parent.append(node);return node}
export function strategicAtlas(box,ledger,{visit,name,goLedger,redraw}){
  const svg=svgNode(box,'svg')
  svg.setAttribute('aria-hidden','true')
  const shadow=svgNode(svg,'path'),course=svgNode(svg,'path'),leaders=svgNode(svg,'path'),now=svgNode(svg,'circle'),quay=svgNode(svg,'circle')
  now.setAttribute('r',8);quay.setAttribute('r',4)
  const crate=svgNode(svg,'g'),stamp=svgNode(crate,'path')
  stamp.setAttribute('d','M-5 -2 0 -5 5 -2 5 3 0 6 -5 3Z M-5 -2 0 1 5 -2 M0 1V6')
  const arrow=svgNode(svg,'polygon')
  arrow.setAttribute('points','-6,-5 7,0 -6,5 -3,0')
  const make=(parent,label,fn,kind)=>{
    const b=document.createElement('button');b.type='button';b.className='atlas-'+kind
    b.innerHTML='<b></b><small></small>';b.firstChild.textContent=label
    b.onclick=fn;parent.append(b);return b
  }
  let trip,priorWide,revision,drawnTrip,tracked=true
  const regions=positions.map(([id,label])=>make(box,label,()=>visit(id),'region'))
  const harbour=make(box,'',()=>visit(trip.end),'harbour'),warning=make(box,'',()=>visit(trip.warning.site,trip.warning.works),'warning')
  const portLog=make(ledger,'',()=>goLedger(trip.end),'harbour'),warningLog=make(ledger,'',()=>goLedger(trip.warning.site,trip.warning.works),'warning')
  const toggle=make(box,'',()=>{tracked=!tracked;revision=null;redraw()},'switch')
  const coast=regions[positions.findIndex(([id])=>id==='market')]
  let available=false
  function sync(next,enabled,fallback,riverLots){
    const stage=reedbankStages[riverLots]
    if(stage&&coast.title!==stage.name){
      coast.firstChild.innerHTML=sign(stage.glyph)+'Pearl Narrows';coast.title=stage.name
      coast.setAttribute('aria-description',stage.name);revision=null
    }
    if(!trip||!next||next.load.loaded!==trip.load.loaded||next.load.source!==trip.load.source||next.load.course!==trip.load.course)tracked=true
    trip=next;available=enabled;ledger.hidden=!(fallback&&next)
    if(!next)return
    const destination=next.name??name(next.end),terms=next.good+' · '+next.timing
    for(const b of [harbour,portLog]){
      b.firstChild.textContent=destination;b.lastChild.textContent=terms
      b.setAttribute('aria-label','Inspect '+destination+', '+terms+' from '+name(next.at))
    }
    for(const b of [warning,warningLog]){
      b.hidden=!next.warning
      if(next.warning){
        b.firstChild.textContent=next.warning.text;b.lastChild.textContent=name(next.warning.site)
        b.setAttribute('aria-label','Inspect '+name(next.warning.site)+', '+next.warning.text)
      }
    }
  }
  function draw(wide,camera){
    const active=wide&&available
    box.hidden=!active
    camera.chartLanes(!active||!trip||!tracked)
    if(!active){priorWide=false;return}
    if(priorWide&&revision===camera.revision&&drawnTrip===trip)return
    priorWide=true;revision=camera.revision;drawnTrip=trip
    const w=box.clientWidth,h=box.clientHeight,tracking=Boolean(trip&&tracked)
    box.dataset.tracking=String(tracking)
    toggle.hidden=!trip;toggle.firstChild.textContent=tracking?'Show regions':'Track freight'
    const pin=id=>typeof id==='number'?camera.project(id,.3):camera.marchPin(id)
    const points=tracking?camera.shipmentPoints(trip.load):[]
    const obstacles=points.flatMap((p,i)=>i?[p,{x:(p.x+points[i-1].x)/2,y:(p.y+points[i-1].y)/2}]:[p])
    const anchors=tracking?[points[0]??pin(trip.at),pin(trip.end)]:[]
    const placed=[]
    function label(b,p,side=0){
      const bw=b.offsetWidth,bh=b.offsetHeight
      const dx=bw/2+12,dy=bh/2+10
      const offsets=side?[[side*dx,0],[0,-dy],[0,dy],[-side*dx,0],[-dx,dy],[dx,dy],[-dx,-dy],[dx,-dy]]:[[0,dy],[0,-dy],[-dx,0],[dx,0]]
      let best
      for(const [ox,oy] of offsets){
        const x=cap(Math.round(p.x+ox),bw/2+5,w-bw/2-5),y=cap(Math.round(p.y+oy),90+bh/2,h-72-bh/2)
        let hits=obstacles.filter(q=>Math.abs(x-q.x)<bw/2+7&&Math.abs(y-q.y)<bh/2+7).length
        for(const q of anchors)if(Math.abs(x-q.x)<bw/2+10&&Math.abs(y-q.y)<bh/2+10)hits+=50
        for(const q of placed)if(Math.abs(x-q.x)<(bw+q.w)/2+5&&Math.abs(y-q.y)<(bh+q.h)/2+5)hits+=100
        if(!best||hits<best.hits)best={x,y,hits}
        if(!hits)break
      }
      const {x,y}=best
      b.style.left=x+'px';b.style.top=y+'px';placed.push({x,y,w:bw,h:bh})
      return 'M'+p.x.toFixed(1)+' '+p.y.toFixed(1)+'L'+x+' '+y
    }
    const lines=[]
    regions.forEach((b,i)=>{b.hidden=tracking;if(!tracking)lines.push(label(b,pin(positions[i][0])))})
    harbour.hidden=!tracking;warning.hidden=!tracking||!trip?.warning
    now.style.display=quay.style.display=crate.style.display=tracking?'':'none'
    arrow.style.display='none'
    let d=''
    if(tracking){
      const end=pin(trip.end)
      d=points.map((p,i)=>(i?'L':'M')+p.x.toFixed(1)+' '+p.y.toFixed(1)).join('')
      // A broadside arrow on the longest remaining segment keeps direction legible at phone scale.
      let longest=0
      for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)
        if(len<=Math.max(longest,15))continue
        longest=len;arrow.style.display=''
        arrow.setAttribute('transform','translate('+((a.x+b.x)/2)+' '+((a.y+b.y)/2)+') rotate('+Math.atan2(dy,dx)*180/Math.PI+')')
      }
      for(const [circle,p] of [[now,points[0]??pin(trip.at)],[quay,end]]){
        circle.setAttribute('cx',p.x);circle.setAttribute('cy',p.y)
      }
      const current=points[0]??pin(trip.at)
      crate.setAttribute('transform','translate('+current.x+' '+current.y+')')
      lines.push(label(harbour,end,-1))
      if(trip.warning)lines.push(label(warning,pin(trip.warning.site),1))
    }
    leaders.setAttribute('d',lines.join(''));shadow.setAttribute('d',d);course.setAttribute('d',d)
  }
  return {sync,draw}
}

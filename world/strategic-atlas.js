import {passageSignal,passageCuts} from '/shipment-chart.js'
import {greatSites} from '/geography.js'
import {reedSign} from '/jungle-instrument.js'
import {sign} from '/regional-instrument.js'
import {ochre,reedbankWard} from '/regional-catalog.js'
const cap=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
const positions=[['loom','Rainward Weald'],['frost','White Reach'],['market','Pearl Narrows'],['rose','Ochre March']]
const frontierQuay=greatSites.find(s=>s.landmark==='quay')
if(frontierQuay)positions.push([frontierQuay.id,'Rillwater Reach'])
const NS='http://www.w3.org/2000/svg'
const svgNode=(parent,name)=>{const node=document.createElementNS(NS,name);parent.append(node);return node}
export function strategicAtlas(box,ledger,{visit,name,goLedger,redraw,inspectCourse,reviewCord}){
  const svg=svgNode(box,'svg')
  svg.setAttribute('aria-hidden','true')
  const shadow=svgNode(svg,'path'),course=svgNode(svg,'path'),leaders=svgNode(svg,'path'),now=svgNode(svg,'circle'),quay=svgNode(svg,'circle')
  now.setAttribute('r',8);quay.setAttribute('r',4)
  const crate=svgNode(svg,'g'),stamp=svgNode(crate,'path')
  stamp.setAttribute('d','M-5 -2 0 -5 5 -2 5 3 0 6 -5 3Z M-5 -2 0 1 5 -2 M0 1V6')
  const relay=svgNode(crate,'g');relay.classList.add('relay-mark')
  relay.innerHTML=sign('relay')
  const flag=relay.firstChild;flag.setAttribute('x',-9);flag.setAttribute('y',-17);flag.setAttribute('width',22);flag.setAttribute('height',22)
  const arrow=svgNode(svg,'polygon')
  arrow.setAttribute('points','-6,-5 7,0 -6,5 -3,0')
  const make=(parent,label,fn,kind)=>{
    const b=document.createElement('button');b.type='button';b.className='atlas-'+kind
    b.innerHTML='<b></b><small></small>';b.firstChild.textContent=label
    b.onclick=fn;parent.append(b);return b
  }
  let trip,priorWide,revision,drawnTrip,tracked=true,selected=null,homeRegion=null,plan=null,showPlan=true
  const marks={loom:'canopy',frost:'floe',rose:'mesa'}
  let towRequested=false
  const regions=positions.map(([id,label])=>{
    const b=make(box,label,()=>visit(id==='market'&&towRequested?id:homeRegion===id?selected:id),'region')
    if(marks[id])b.firstChild.innerHTML=sign(marks[id])+label
    return b
  })
  const crossings=['pass','gate','bend'].map(site=>{
    const button=document.createElement('button');button.type='button';button.className='atlas-passage'
    button.dataset.site=site;button.hidden=true;button.onclick=()=>visit(site)
    const seal=svgNode(button,'svg');seal.setAttribute('aria-hidden','true');seal.setAttribute('viewBox','0 0 24 24')
    const ink=svgNode(seal,'path');box.append(button)
    return {site,button,ink}
  })
  let gate=null,note=null
  const gateMark=make(box,'',()=>visit(note?.tile??gate.tile,note?'return':'boundary'),'boundary')
  gateMark.hidden=true
  function boundary(v,reading=null){
    for(const {site,button,ink} of crossings){
      const report=passageSignal(v.interregions,site),reason=report?.reason??''
      if(button.title===reason)continue
      button.title=reason;button.dataset.state=report?.state??'';revision=null
      if(report){
        ink.setAttribute('d',passageCuts[report.state])
        button.setAttribute('aria-label','Inspect '+name(site)+'. '+reason)
      }
    }
    const d=v.downs
    const relevant=d&&v.me&&(v.me.home===0||v.me.seat===d.owner||v.journal.some(entry=>entry.events.some(e=>e.kind==='common-opened')))
    const next=relevant?d:null
    if(Boolean(next)!==Boolean(gate)||next?.owner!==gate?.owner||next?.fileFrom!==gate?.fileFrom)revision=null
    if(note?.label!==reading?.label||note?.detail!==reading?.detail)revision=null
    note=reading;gate=next
    if(gate){
      gateMark.firstChild.textContent=note?.label??(gate.fileFrom?'Rest until T'+gate.fileFrom:gate.owner==null?'Open landing':'Held landing')
      gateMark.lastChild.textContent=note?.detail??'Alder Downs'
      gateMark.setAttribute('aria-label',note?'Inspect '+note.label+', '+note.detail:'Inspect Alder Downs, '+(gate.fileFrom?'filing opens tide '+gate.fileFrom:gate.owner==null?'common landing':'held by '+v.kingdoms[gate.owner].name))
    }
  }
  const harbour=make(box,'',()=>visit(trip.end),'harbour'),warning=make(box,'',()=>visit(trip.warning.site,trip.warning.works),'warning')
  const portLog=make(ledger,'',()=>goLedger(trip.end),'harbour'),warningLog=make(ledger,'',()=>goLedger(trip.warning.site,trip.warning.works),'warning')
  const toggle=make(box,'',()=>{if(trip)tracked=!tracked;else showPlan=!showPlan;revision=null;redraw()},'switch')
  const origin=make(box,'',()=>visit(plan.source),'origin')
  const approaches=[['ridge','pass','mesa'],['barge','slip','barge']].map(([way,site,glyph])=>{
    const button=make(box,'',()=>inspectCourse(way,site,plan.source),'approach')
    button.firstChild.innerHTML=sign(glyph)+ochre.nodes[site].name
    const line=svgNode(svg,'polyline');line.classList.add('survey-'+way)
    return {way,site,button,line}
  })
  const destination=svgNode(svg,'g')
  destination.classList.add('survey-port')
  const ring=svgNode(destination,'circle');ring.setAttribute('r',5)
  const portName=svgNode(destination,'text');portName.textContent='Galehaven'
  portName.setAttribute('x',-9);portName.setAttribute('y',4);portName.setAttribute('text-anchor','end')
  function select(site,region,source,course,offers){
    if(selected!==site||homeRegion!==region){selected=site;homeRegion=region;revision=null}
    if((plan?.source??null)!==source){plan=source?{source,paths:Object.fromEntries(approaches.map(({way})=>[way,{region:'ochre',source,course:way,step:0}]))}:null;showPlan=true;revision=null}
    if(plan&&(plan.course!==course||plan.offers!==offers)){
      Object.assign(plan,{course,offers});revision=null
    }
  }
  let cord=null,trace=false,recipient='winch'
  const traceLine=svgNode(svg,'polyline');traceLine.classList.add('cord-route')
  const crossing=svgNode(svg,'g')
  const stake=svgNode(crossing,'path');stake.setAttribute('d','M0 -6 5 0 0 6 -5 0Z')
  const outlets=['winch','loft']
  const tools=[box,ledger].map((parent,i)=>{
    const switcher=make(parent,'Trace raincord',()=>{
      trace=!trace;revision=null;refreshCord();redraw()
    },'cord-switch')
    const choices=outlets.map(id=>make(parent,'',()=>{
      recipient=id;revision=null;refreshCord();redraw()
    },'outlet'))
    const source=make(parent,'',()=>reviewCord(cord.source,cord.ends[recipient].course,Boolean(i)),'cord-source')
    for(const [i,b] of choices.entries()){
      b.firstChild.innerHTML=reedSign(i?'seine':'winch')
      b.firstChild.append(name(outlets[i]))
    }
    return {switcher,choices,source}
  })
  function refreshCord(){
    for(const {switcher,choices,source} of tools){
      switcher.hidden=!cord
      switcher.firstChild.textContent=trace?'Close cord trace':'Trace raincord'
      switcher.setAttribute('aria-pressed',String(trace))
      source.hidden=!trace
      for(const [i,b] of choices.entries()){
        b.hidden=!trace
        if(!trace)continue
        const id=outlets[i],q=cord.ends[id],active=recipient===id
        b.lastChild.textContent=q.reason||q.work+' · '+q.pay+' cr · T'+q.arrival
        b.setAttribute('aria-pressed',String(active))
        b.setAttribute('aria-label',name(id)+', '+(q.reason||q.work+', '+q.pay+(q.pay===1?' credit':' credits')+', arrival tide '+q.arrival)+', via '+q.crossing)
      }
      if(trace){
        const q=cord.ends[recipient]
        source.firstChild.textContent=name(cord.source)
        source.lastChild.textContent=q.crossing+' → '+(recipient==='winch'?'Alder':'Marsh')
        source.setAttribute('aria-label','Review raincord at '+name(cord.source)+', '+source.lastChild.textContent)
      }
    }
  }
  refreshCord()
  const coast=regions[positions.findIndex(([id])=>id==='market')]
  // Engrave the actual three stops at chart scale. Other live freight traces take priority.
  const district=svgNode(svg,'g');district.classList.add('rowan-district')
  const trail=svgNode(district,'polyline'),ink=svgNode(district,'polyline'),roof=svgNode(district,'g')
  const canopy=svgNode(roof,'path');canopy.setAttribute('d','M-6 -2 -2 -6 4 -6 8 -2 6 -1 6 4 -4 4 -4 -1Z')
  const lot=svgNode(roof,'path');lot.setAttribute('d','M-2 3 -2 0 1 -2 4 0 4 3Z')
  let publicBay=null
  let available=false
  function sync(next,enabled,fallback,stage,quote,bay){
    const description=stage&&(stage.name+(bay?' · Rowan receiving bay '+bay:''))
    if(publicBay!==bay){publicBay=bay;revision=null}
    if(stage&&coast.title!==description){
      towRequested=stage.glyph==='towSignal'
      coast.firstChild.innerHTML=sign(stage.glyph)+(towRequested?'Timber requested':'Pearl Narrows');coast.title=description
      coast.setAttribute('aria-description',description);revision=null
    }
    if(!trip||!next||next.load.loaded!==trip.load.loaded||next.load.source!==trip.load.source||next.load.course!==trip.load.course)tracked=true
    const nextCord=next?null:quote
    if(!nextCord||nextCord.source!==cord?.source){trace=false;recipient=nextCord?.ends.winch.reason&&!nextCord.ends.loft.reason?'loft':'winch'}
    if(cord||nextCord){cord=nextCord;revision=null;refreshCord()}
    trip=next;available=enabled;ledger.hidden=!(fallback&&(next||cord))
    portLog.hidden=warningLog.hidden=!next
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
    const planning=Boolean(!trace&&!trip&&plan&&showPlan)
    camera.chartLanes(!active||(!trace&&!planning&&(!trip||!tracked)))
    if(!active){priorWide=false;return}
    if(priorWide&&revision===camera.revision&&drawnTrip===trip)return
    priorWide=true;revision=camera.revision;drawnTrip=trip
    const w=box.clientWidth,h=box.clientHeight,tracking=Boolean(trip&&tracked)
    box.dataset.tracking=String(tracking||trace)
    box.dataset.planning=String(planning)
    toggle.hidden=trace||!trip&&!plan;toggle.firstChild.textContent=tracking||planning?'Show regions':trip?'Track freight':'Compare crossings'
    const pin=id=>typeof id==='number'?camera.project(id,.3):camera.marchPin(id)
    district.style.display=publicBay&&!tracking&&!trace&&!planning?'':'none'
    if(district.style.display===''){
      const stops=[pin('market'),pin(reedbankWard.estate),pin(reedbankWard.weighhouse)]
      const route=stops.map(p=>p.x.toFixed(1)+','+p.y.toFixed(1)).join(' ')
      trail.setAttribute('points',route);ink.setAttribute('points',route)
      roof.setAttribute('transform','translate('+stops[2].x+' '+stops[2].y+')')
      lot.style.display=publicBay==='occupied'?'':'none'
    }
    const points=tracking?camera.shipmentPoints(trip.load):[]
    const surveyPaths=planning?approaches.map(({way})=>camera.shipmentPoints(plan.paths[way])):[]
    const cordPath=trace?camera.shipmentPoints(cord.ends[recipient].load):[]
    const obstacles=[points,cordPath,...surveyPaths].flatMap(path=>path.flatMap((p,i)=>i?[p,{x:(p.x+path[i-1].x)/2,y:(p.y+path[i-1].y)/2}]:[p]))
    const anchors=tracking?[points[0]??pin(trip.at),pin(trip.end)]:[]
    // On returning from Blue Gate, keep the physical crossing visible between its two shores.
    if(selected==='gate'&&!trace&&!planning&&!tracking)anchors.push(...camera.iceRoadPins())
    if(trace)anchors.push(pin(cord.source),...outlets.map(pin))
    if(district.style.display==='')anchors.push(pin(reedbankWard.weighhouse))
    const placed=[]
    destination.style.display=planning?'':'none'
    if(planning){
      const end=pin('market')
      destination.setAttribute('transform','translate('+end.x+' '+end.y+')')
      anchors.push(end,pin(plan.source),...approaches.map(({site})=>pin(site)))
      placed.push({x:end.x-36,y:end.y,w:64,h:16})
    }
    const labels=[]
    function queueLabel(b,p,side=0){labels.push({b,p,side})}
    function placeLabel({b,p,side,bw,bh}){
      const dx=bw/2+12,dy=bh/2+10
      const offsets=side?[[side*dx,0],[0,-dy],[0,dy],[-side*dx,0],[-dx,dy],[dx,dy],[-dx,-dy],[dx,-dy]]:[[0,dy],[0,-dy],[-dx,0],[dx,0]]
      // A compact passage seal can share its first four positions with a wide region name.
      if(b.classList.contains('atlas-passage')){
        offsets.push([0,bh],[0,-bh],[-bw,0],[bw,0])
      }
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
    gateMark.hidden=!gate||trace||tracking||planning
    if(!gateMark.hidden)queueLabel(gateMark,pin(note?.tile??gate.tile),-1)
    regions.forEach((b,i)=>{
      const id=positions[i][0],current=homeRegion===id
      b.hidden=trace||tracking||planning;b.setAttribute('aria-pressed',String(current))
      if(!b.hidden)queueLabel(b,pin(current&&!(towRequested&&id==='market')?selected:id))
    })
    for(const {site,button} of crossings){
      button.hidden=trace||tracking||planning||!button.title
      if(!button.hidden)queueLabel(button,pin(site))
    }
    traceLine.style.display=crossing.style.display=trace?'':'none'
    if(trace){
      const q=cord.ends[recipient],cross=pin(q.course==='chute'?'sill':'bend')
      traceLine.setAttribute('points',cordPath.map(p=>p.x.toFixed(1)+','+p.y.toFixed(1)).join(' '))
      traceLine.dataset.closed=String(Boolean(q.reason))
      crossing.setAttribute('transform','translate('+cross.x+' '+cross.y+')')
      const ui=tools[0]
      queueLabel(ui.source,pin(cord.source),-1)
      for(const [i,id] of outlets.entries())queueLabel(ui.choices[i],pin(id),id==='winch'?-1:1)
    }
    origin.hidden=!planning
    if(planning){
      origin.firstChild.textContent=ochre.nodes[plan.source].name
      origin.setAttribute('aria-description','Salt supplier for Galehaven Smokehouse')
      queueLabel(origin,pin(plan.source),1)
    }
    for(const [index,{way,site,button,line}] of approaches.entries()){
      button.hidden=!planning;line.style.display=planning?'':'none'
      if(!planning)continue
      const eta=plan.offers[way],chosen=plan.course===way
      button.lastChild.textContent=(eta.towpath?'Towpath out':eta.held?'Dust hold':way==='ridge'?'Ridge road':'Well & barge')+' · T'+eta.tide
      button.setAttribute('aria-pressed',String(chosen))
      button.setAttribute('aria-label','Inspect '+ochre.nodes[site].name+', '+button.lastChild.textContent)
      line.dataset.chosen=String(chosen)
      line.setAttribute('points',surveyPaths[index].map(p=>p.x.toFixed(1)+','+p.y.toFixed(1)).join(' '))
      queueLabel(button,pin(site),-1)
    }
    harbour.hidden=!tracking;warning.hidden=!tracking||!trip?.warning
    now.style.display=quay.style.display=crate.style.display=tracking?'':'none'
    arrow.style.display='none'
    let d=''
    if(tracking||trace){
      const route=trace?cordPath:points
      // One arrow on a long segment keeps the direction legible at phone scale.
      let longest=0
      for(let i=1;i<route.length;i++){
        const a=route[i-1],b=route[i],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)
        if(len<=Math.max(longest,15))continue
        longest=len;arrow.style.display=''
        arrow.setAttribute('transform','translate('+((a.x+b.x)/2)+' '+((a.y+b.y)/2)+') rotate('+Math.atan2(dy,dx)*180/Math.PI+')')
      }
    }
    if(tracking){
      const salt=trip.load.region==='ochre'
      stamp.style.display=salt?'none':''
      relay.style.display=salt?'':'none'
      const end=pin(trip.end)
      d=points.map((p,i)=>(i?'L':'M')+p.x.toFixed(1)+' '+p.y.toFixed(1)).join('')
      for(const [circle,p] of [[now,points[0]??pin(trip.at)],[quay,end]]){
        circle.setAttribute('cx',p.x);circle.setAttribute('cy',p.y)
      }
      const current=points[0]??pin(trip.at)
      crate.setAttribute('transform','translate('+current.x+' '+current.y+')')
      queueLabel(harbour,end,-1)
      if(trip.warning)queueLabel(warning,pin(trip.warning.site),1)
    }
    // Measure once visibility and captions are final. Moving each absolutely
    // positioned label between sibling size reads would force a layout per pin.
    for(const label of labels){label.bw=label.b.offsetWidth;label.bh=label.b.offsetHeight}
    leaders.setAttribute('d',labels.map(placeLabel).join(''));shadow.setAttribute('d',d);course.setAttribute('d',d)
  }
  return {sync,draw,select,boundary}
}

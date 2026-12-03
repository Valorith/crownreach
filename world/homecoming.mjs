// Compact checkpoints belong to one charter. Opening a chart never consumes its report.
export function checkpoint(v) {
  return {tide:v.tide, holdings:v.owners.flatMap((p,i)=>p===v.me.seat?[i]:[]),
    linked:v.me.supplied, seals:v.me.seals}
}
function lastDelivery(v,since){
  const own=v.interregions?.own
  if(!own)return null
  const candidates=[
    [own.receipt,'sold','market'],
    [own.winterReceipt,'delivered',own.winterReceipt?.at??'loft'],
    [own.reedReceipt,'delivered',own.reedReceipt?.course==='seine'?'loft':'winch']
  ]
  const receipts=candidates.filter(([r,result])=>r?.result===result&&r.tide>since)
    .map(([r,result,site])=>({site,tide:r.tide,label:'Delivered while away',
      ...(result==='sold'?{sale:r.amount,...(r.good&&r.good!=='salt'?{good:r.good}:{})}:{})}))
  const timber=own.timberReceipt
  if(timber?.accepted&&timber.tide>since)receipts.push({site:'market',tide:timber.tide,
    label:timber.use==='brace'?'Your crew raised the towpath before the surge':timber.use==='repair'?'Your timber reopened the towpath':'Your timber sold'})
  return receipts.sort((a,b)=>b.tide-a.tide)[0]??null
}
// Read only settled public events on the two approaches from this charter's home quay.
function alderReading(v,before,recent){
  if(!v.downs||v.me?.mooring!==0||v.owners.includes(v.me.seat)||v.me.order||v.me.cargo||v.interregions?.own?.cargo)return null
  const downs=v.downs.tile,weald=v.ferry?.[0]
  if(weald==null)return null
  const tiles=[downs,weald],rows=recent.filter(row=>row.tide>before.tide&&row.tide<=v.tide)
  let kind='steady',tile=downs,tide=before.tide,who
  const seen=new Set()
  // A newer contest at one approach supersedes its earlier result, even if the old holder returns.
  latest: for(const row of rows.slice().reverse()){
    for(const id of tiles){
      if(seen.has(id))continue
      const events=row.events.filter(e=>e.tile===id)
      if(!events.some(e=>['raid','claim','lapsed','held','common-opened'].includes(e.kind)))continue
      seen.add(id)
      const opened=events.find(e=>e.kind==='common-opened')
      const raid=events.find(e=>e.kind==='raid'&&v.kingdoms[e.seat]?.npc)
      if(opened&&!events.some(e=>e.kind==='claim')&&v.owners[id]==null){kind='opened';who=opened.seat}
      else if(raid&&events.some(e=>e.kind==='held')&&v.owners[id]===raid.defender){kind='repelled';who=raid.seat}
      else continue
      tile=id;tide=row.tide;break latest
    }
  }
  if(kind==='steady'){
    const gap=v.tide-before.tide
    if(seen.size||gap<2||v.owners[downs]==null||rows.length!==gap||rows.some((r,i)=>r.tide!==before.tide+i+1))return null
  }
  const preferred=kind==='repelled'?tiles.filter(id=>id!==tile).concat(tile):[tile,...tiles.filter(id=>id!==tile)]
  for(const id of preferred){
    const r=v.routes.find(r=>r.to===id)
    if(!r)continue
    const effort=r.holding==null?1+(r.approach?.loss??0):3
    if(r.holding!=null&&r.approach?.loss||v.me.stores<r.fee+effort)continue
    return {kind,tile,tide,...(who!=null?{who}:{}),move:{kind:'sail',tile:id,effort,goal:r.holding==null?'Plot landing':'Plot challenge'}}
  }
  return null
}
function recentFerryService(v,since){
  const r=v.me?.ferryReceipt
  return r?.accepted&&r.tide>since?r:null
}
export function needsReturnReport(v,before){
  if(!before||v.tide<=before.tide)return false
  if(v.tide-before.tide>=2||lastDelivery(v,before.tide)||recentFerryService(v,before.tide))return true
  if(alderReading(v,before,v.journal??[]))return true
  return before.holdings.some(id=>v.owners[id]!==v.me.seat)||
    before.linked.some(id=>v.owners[id]===v.me.seat&&!v.me.supplied.includes(id))
}
export function homecoming(v, before, recent) {
  const at=checkpoint(v)
  const missing=before.holdings.filter(id=>!at.holdings.includes(id))
  // A witnessed handback is voluntary. A later paid recapture supersedes it.
  const ownTitles=recent.filter(entry=>entry.tide>before.tide).flatMap(entry=>entry.events)
    .filter(e=>e.seat===v.me.seat&&(e.kind==='common-opened'||e.kind==='claim'))
  const handedBack=missing.filter(id=>ownTitles.findLast(e=>e.tile===id)?.kind==='common-opened')
  const lost=missing.filter(id=>!handedBack.includes(id))
  const gained=at.holdings.filter(id=>!before.holdings.includes(id))
  const isolated=before.linked.filter(id=>at.holdings.includes(id)&&!at.linked.includes(id))
  const restored=at.linked.filter(id=>before.holdings.includes(id)&&!before.linked.includes(id))
  const battles=recent.flatMap(entry=>entry.events.filter(e=>e.kind==='raid'&&(e.defender===v.me.seat || e.seat===v.me.seat))
    .map(e=>({tide:entry.tide,tile:e.tile,raider:e.seat,
      winner:entry.events.find(x=>x.kind==='claim'&&x.tile===e.tile)?.seat??e.defender})))
  const grain=recent.flatMap(entry=>entry.events.filter(e=>
    (e.kind==='grain-issued' && (e.seat===v.me.seat || e.keeper===v.me.seat)) ||
    (['house-closed','house-built','mill-fitted','grain-bought'].includes(e.kind) && e.keeper===v.me.seat)
  ).map(e=>({...e,tide:entry.tide})))
  const grant=grain.filter(e=>e.kind==='grain-issued').at(-1)
  const change=grain.filter(e=>e.kind==='house-built'||e.kind==='mill-fitted'||e.kind==='house-closed').at(-1)
  const purchases=grain.filter(e=>e.kind==='grain-bought').length
  const ferry=recent.flatMap(entry=>entry.events.filter(e=>e.kind==='ferry-flood'||e.kind==='ferry-open')).at(-1)
  const delivery=lastDelivery(v,before.tide)
  const service=recentFerryService(v,before.tide)
  const alder=!service&&!delivery&&!lost.length&&!isolated.length&&!gained.length&&!handedBack.length&&alderReading(v,before,recent)
  return {...(service?{ferryService:service.tide}:{}),...(alder?{alder}:{}),...(handedBack.length?{handedBack}:{}),...(delivery?{delivery}:{}),...(ferry?{ferry:{kind:ferry.kind,tide:ferry.tide}}:{}),grain:{grant:grant??null,change:change??null,purchases,from:recent[0]?.tide??v.tide},since:before.tide, elapsed:v.tide-before.tide,lost,gained,isolated,restored,
    seals:at.seals-before.seals,battles:battles.slice(-3),recentFrom:recent[0]?.tide??v.tide}
}
export function nextMoves(v,log) {
  const actions=[], options=v.routes.filter(r=>v.me.stores>=r.fee+(r.holding===null?2:3))
  if(log?.alder)actions.push(log.alder.move)
  if(v.queue && v.me.order){
    actions.push({kind:'inspect',tile:v.me.order.to,goal:'Inspect filed landing'})
    const other=options.find(r=>r.to!==v.me.order.to && r.holding===null)
    if(other){
      actions.push({kind:'sail',tile:other.to,effort:2,goal:'Replot landing'})
      return actions
    }
  }
  const sail=(id,goal)=>{
    const r=options.find(o=>o.to===id)
    if(r && !actions.some(a=>a.tile===id))actions.push({kind:'sail',tile:id,effort:r.holding===null?2:3,goal})
  }
  if(v.ferry && v.me.seat===0 && !v.me.supplied.includes(58)){
    if(v.owners[58]!==0)sail(58,'Recover the depot')
    if(!v.freshet?.closed)sail(35,'Open the ferry')
    sail(52,'Reopen the main route')
  }
  if(v.me.mooring!=null && !options.some(r=>r.holding===null) && v.me.shifted!==v.tide && v.me.stores>=1) {
    const port=v.moorings.find(p=>p.home!==v.me.home && p.open>0)
    if(port)actions.push({kind:'moor',tile:port.home,goal:'Find an open coast'})
  }
  for(const id of log?.lost??[])sail(id,'Recover holding')
  for(const c of v.contacts){
    if(v.me.supplied.includes(c.tile) && (v.me.policy!=='watch'||v.watchPost!==c.tile)){
      actions.push({kind:'watch',tile:c.tile,goal:'Guard the approach'});break
    }
  }
  for(const r of options.filter(r=>r.holding===null))sail(r.to,'Chart a landing')
  if(actions.length<2 && v.me.policy!=='harvest' && v.me.supplied.length>0)actions.push({kind:'policy',policy:'harvest',tile:v.me.home,goal:'Gather stores'})
  if(actions.length<2 && v.me.policy!=='shelter')actions.push({kind:'policy',policy:'shelter',tile:v.me.home,goal:'Shelter the coast'})
  if(actions.length<2){
    const port=v.moorings.find(p=>p.home!==v.me.home && p.open>0)
    if(port && !actions.some(a=>a.kind==='moor') && v.me.shifted!==v.tide && v.me.stores>0)
      actions.push({kind:'moor',tile:port.home,goal:'Change your landing coast'})
  }
  if(actions.length<2)actions.push({kind:'inspect',tile:v.me.home,goal:'Inspect home waters'})
  return actions.slice(0,2)
}

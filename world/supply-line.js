import {landingTerms} from './foothold.js'

// The service forecast's closed flag is for the next tide; the dock shows the present.
export function alderStage(tide,freshet){
  if(!freshet||tide>=freshet.opens)return 'open'
  return tide<freshet.crest?'warning':'closed'
}

export function ferryMarks(v){
  const r=v.me?.ferryReceipt,o=v.ferryOpening
  const work=r?.accepted?(r.rig?'You rigged the lift':'You supplied timber')+' · T'+r.tide:''
  const opening=o&&(!v.freshet||v.freshet.crest===o.crest)?'Opened T'+o.tide+' · '+o.early+(o.early===1?' tide early':' tides early'):''
  return {work,opening}
}

// Use only a settled change of title while its public tide record is visible.
export function recentNpcTransfer(v,tile){
  if(tile!=null&&!v.kingdoms[v.owners[tile]]?.npc)return null
  const journal=v.journal??[],seen=new Set()
  for(let i=journal.length-1;i>=0;i--){
    const {events,tide}=journal[i]
    for(const claim of events){
      if(claim.kind!=='claim'||(tile!=null&&claim.tile!==tile)||seen.has(claim.tile))continue
      seen.add(claim.tile)
      const owner=v.kingdoms[v.owners[claim.tile]]
      if(!owner?.npc||claim.seat!==owner.seat)continue
      const raid=events.find(e=>e.kind==='raid'&&e.tile===claim.tile&&e.seat===claim.seat)
      const previous=raid&&v.kingdoms[raid.defender]
      if(previous)return {tile:claim.tile,owner:owner.name,previous:previous.name,tide}
    }
  }
  return null
}
export function npcTakeover(v,tile){
  const transfer=recentNpcTransfer(v,tile)
  return transfer?'Took control from '+transfer.previous+' · T'+transfer.tide:''
}

export function pearlSignal(v,tile){
  if(tile===65&&v.coast?.pilotSale&&v.coast.pilotSale.tide===v.coast.lightSignal?.tide&&v.owners[65]===3)return 'Pearl bought the light · T'+v.coast.pilotSale.tide
  const mark=v.coast?.lightSignal
  if(tile!==65||!mark||v.owners[tile]!==mark.holder)return ''
  return (mark.holder===3?'Pearl pilots relit the station':'Pearl pilots turned back')+' · T'+mark.tide
}

// A local reading of the captain's chart. The server supplies every vulnerable cut
// and legal landing. Walking the board here only locates the cord between them.
function paths(start,graph,allowed,minTile=120){
  const from=new Map([[start,null]])
  for(const tile of from.keys())for(const next of graph[tile]){
    if(next>=minTile&&allowed.has(next)&&!from.has(next))from.set(next,tile)
  }
  return from
}
function pathTo(from,end){
  if(!from.has(end))return []
  const path=[]
  for(let at=end;at!=null;at=from.get(at))path.unshift(at)
  return path
}
// Inspect one missing link using only this captain's supplied tiles, public titles
// and the landings already quoted by the server. Do not infer a rival's defence.
function coastalBreak(v,id,graph){
  const k=v.me
  if(v.owners[id]!==k.seat||k.supplied.includes(id)||id===k.home)return null
  const supplied=new Set([k.home,...k.supplied])
  const isolated=new Set(v.owners.flatMap((s,i)=>s===k.seat&&!supplied.has(i)?[i]:[]))
  const banks=v.ferry
  if(banks&&!v.freshet?.closed){
    const [a,b]=banks
    graph=graph.slice();graph[a]=[...graph[a],b];graph[b]=[...graph[b],a]
  }
  const from=paths(id,graph,isolated,0),gaps=new Map()
  for(const tile of from.keys())for(const gap of graph[tile]){
    if(gap>=v.owners.length||v.owners[gap]===k.seat||supplied.has(gap)||gaps.has(gap))continue
    const route=v.routes.find(r=>r.to===gap)
    const bank=graph[gap].find(n=>supplied.has(n))
    if(!route&&bank==null)continue
    const loss=route?.approach?.loss??0
    const terms=route&&landingTerms(route,k.stores)
    const cost=terms?(terms.viable?terms.cost:route.fee+terms.min):null
    gaps.set(gap,{tile:gap,bank,chain:[gap,...pathTo(from,tile).reverse()],cost,loss,
      holder:v.kingdoms[v.owners[gap]]?.name??null})
  }
  const options=[...gaps.values()].sort((a,b)=>(a.cost??Infinity)-(b.cost??Infinity)||a.chain.length-b.chain.length||a.tile-b.tile)
  const closed=banks&&v.freshet?.closed&&banks.find(tile=>from.has(tile)&&banks.some(n=>supplied.has(n)))
  if(Number.isInteger(closed)){
    const root=banks.find(n=>supplied.has(n))
    return {broken:true,root,chain:[root,...pathTo(from,closed).reverse()],crossings:options.filter(q=>q.cost!=null).slice(0,1),opens:v.freshet.opens,stores:k.stores,burden:k.burden}
  }
  if(!options.length)return null
  // The current board may have several ways in. A recent settled loss, when
  // visible to this captain, identifies the original break independently of price.
  const losses=v.journal.slice().reverse().flatMap(e=>e.events.filter(a=>a.kind==='raid'&&a.defender===k.seat&&e.events.some(b=>b.kind==='claim'&&b.tile===a.tile)).map(a=>a.tile))
  const main=losses.map(tile=>gaps.get(tile)).find(Boolean)??options[0]
  const other=options.find(q=>q.tile!==main.tile&&q.cost!=null)
  // Only count the captain's contiguous pocket on this side of a quoted land connection.
  const pocket=main.bank!=null&&main.cost!=null?from.size:0
  return {broken:true,root:main.tile,chain:main.chain,crossings:other?[main,other]:[main],stores:k.stores,burden:k.burden,pocket}
}
export function bankSupply(v,id,graph){
  const k=v?.me
  if(!k||id==null||id===k.home)return null
  if(v?.coast?.chart!=='merehaven-v1')return coastalBreak(v,id,graph)
  if(id<120)return null
  if(v.millpool?.open){
    const [a,b]=v.millpool.banks
    graph=graph.slice();graph[a]=[...graph[a],b];graph[b]=[...graph[b],a]
  }
  const supplied=new Set(k.supplied),reachable=new Set([k.home,...supplied])
  if(supplied.has(id)){
    const from=paths(id,graph,supplied)
    const cuts=v.contacts.filter(c=>c.tile>=120&&c.cut.length&&(c.tile===id||c.cut.includes(id)))
    let nearest=null
    for(const c of cuts){
      const end=c.tile===id?c.cut.find(t=>graph[id].includes(t))??c.cut.find(t=>from.has(t)):c.tile
      const chain=pathTo(from,end)
      if(chain.length<2||nearest&&chain.length>=nearest.chain.length)continue
      nearest={root:c.tile,chain:c.tile===id?chain:chain.reverse(),count:c.cut.length}
    }
    if(!nearest)return null
    return {...nearest,broken:false,watched:k.policy==='watch'&&v.watchPost===nearest.root}
  }
  const stranded=new Set(v.owners.flatMap((seat,t)=>seat===k.seat&&!supplied.has(t)&&t>=120?[t]:[]))
  const start=stranded.has(id)?id:graph[id].find(t=>stranded.has(t))
  if(start==null)return null
  const from=paths(start,graph,stranded)
  const crossings=[]
  for(const tile of from.keys())for(const gap of graph[tile]){
    if(gap<120||gap===k.home||v.owners[gap]===k.seat||!graph[gap].some(n=>reachable.has(n)))continue
    const route=v.routes.find(r=>r.to===gap)
    const terms=route&&landingTerms(route,k.stores)
    const cost=terms?.viable?terms.cost:Infinity
    const chain=[gap,...pathTo(from,tile).reverse()]
    crossings.push({root:gap,chain,cost,crew:terms?.crew})
  }
  if(!crossings.length)return null
  if(!stranded.has(id)&&!crossings.some(c=>c.root===id))return null
  // A recently lost connection remains visible even during its capture respite.
  const lost=v.journal.slice().reverse().flatMap(entry=>entry.events.filter(e=>e.kind==='raid'&&e.defender===k.seat&&
    entry.events.some(claim=>claim.kind==='claim'&&claim.tile===e.tile)).map(e=>e.tile))
  const shown=crossings.find(c=>c.root===id)??crossings.find(c=>lost.includes(c.root))??crossings[0]
  const offer=crossings.filter(c=>c.cost<=k.stores).sort((a,b)=>a.cost-b.cost||a.chain.length-b.chain.length||a.root-b.root)[0]
  return {broken:true,root:shown.root,chain:shown.chain,count:from.size,offer:offer?{tile:offer.root,cost:offer.cost,crew:offer.crew}:null}
}
// Quote the crew shown on the selected tile. A sheltered road may still
// be out of reach or unaffordable for the captain looking at the ferry.
export function highRoadQuote(v){
  if(!v.me||!v.millpool?.surge||v.millpool.built==null)return null
  const roads=v.routes.filter(r=>r.approach?.lane==='ridge'&&!r.viaPool)
  const options=roads.map(r=>({r,terms:landingTerms(r,v.me.stores)})).filter(x=>x.terms.viable)
  options.sort((a,b)=>b.r.approach.step-a.r.approach.step||a.terms.cost-b.terms.cost)
  return options[0]??null
}
// The map and the graphics-free log use the same private terms and public title.
export function showPilotTender(box,v,id,file){
  const offer=v.coast?.pilotOffer
  box.hidden=id!==65||!offer
  if(box.hidden){delete box.dataset.review;return}
  const [note,action,confirm]=box.children
  const filed=v.me?.order?.type==='pilot-deed',mine=v.me?.seat===offer.seller
  const terms=v.pilotDeed
  const review=mine&&terms?.canFile&&!filed&&box.dataset.review===String(offer.due)
  const head='Pearl offers '+offer.stores+' stores for the light · T'+offer.due
  const approach=v.contacts?.find(c=>c.tile===65)?.approaches.find(a=>a.seat===3)
  const detail=filed?'Your deed is sealed.':review?'Give Pearl the title and its harvest.'+(terms.granary?' Your granary closes.':'')+(terms.cut?' Cuts supply to '+terms.cut+' more.':'')+' Uses this tide’s order.':
    mine&&!terms?.canFile?'Needs supply, a free crew and room for four stores.':approach?'Keep title · Pearl can challenge from T'+approach.earliest+'.':'Keep the title to let the offer lapse.'
  note.textContent=head+(mine?' · '+detail:'')
  action.hidden=!mine||!terms?.canFile&&!filed
  action.textContent=filed?'Withdraw deed':review?'Back':'Review sale'
  confirm.hidden=!review
  confirm.textContent=(v.me?.order?'Replace order and sell':'Sell light')+' · '+offer.stores+' stores'
  action.onclick=()=>{
    if(filed){file(null);return}
    if(review)delete box.dataset.review
    else box.dataset.review=String(offer.due)
    showPilotTender(box,v,id,file)
    ;(review?action:confirm).focus({preventScroll:true})
  }
  confirm.onclick=()=>{delete box.dataset.review;file({type:'pilot-deed',due:offer.due})}
}
export function showDowns(box,v,id,file,inspect){
  const downs=v.downs
  box.hidden=!downs||id!==downs.tile
  if(box.hidden){delete box.dataset.review;return}
  const [note,action,confirm]=box.children,terms=downs.release
  const filed=v.me?.order?.type==='open-common',stamp=v.tide+'/'+v.me?.seat
  const review=terms&&!filed&&box.dataset.review===stamp
  if(!review)delete box.dataset.review
  let message
  if(review){
    const upkeep=terms.upkeep?'Save 1 store per tide at your current size.':'Upkeep stays the same.'
    const supply=terms.cut.length?terms.cut.length+' other '+(terms.cut.length===1?'holding loses':'holdings lose')+' supply.':'Other holdings keep supply.'
    const house=terms.grain==null?'':terms.grain?' Your granary closes and loses '+terms.grain+' stored grain.':' Your empty granary closes.'
    message='Give up title next tide. '+upkeep+' '+supply+house+' A rival can take it.'
  }else if(filed)message='Withdrawal filed for tide '+(v.tide+1)+'. The boundary still stands.'
  else if(downs.owner!=null)message='Boundary held by '+v.kingdoms[downs.owner].name+'.'
  else message=downs.fileFrom?'Common landing · rest until filing tide '+downs.fileFrom+'.':'Common landing · ordinary landing fees and crew bids apply.'
  if(note.textContent!==message)note.textContent=message
  // Offer a bearing only when this captain can file a viable bid there.
  // Both the fee and crew come from the same landing quote used on the destination.
  const weald=downs.owner!=null&&downs.owner!==v.me?.seat&&v.me&&v.routes.find(r=>r.to===35&&r.approach)
  const bid=weald&&landingTerms(weald,v.me.stores)
  if(bid?.viable&&inspect){
    action.hidden=false;action.disabled=false;confirm.hidden=true
    action.textContent='Inspect Weald bid · '+bid.cost+' stores'
    action.onclick=()=>inspect(weald.to,bid.crew)
    return
  }
  action.hidden=!terms;confirm.hidden=!review
  action.disabled=Boolean(v.settling||v.me?.order&&!filed)
  action.textContent=filed?'Withdraw order':review?'Keep holding':'Review handback'
  action.onclick=()=>{
    if(filed)return file(null)
    if(review)delete box.dataset.review
    else box.dataset.review=stamp
    showDowns(box,v,id,file,inspect)
  }
  confirm.onclick=async event=>{
    if(!review)return
    delete box.dataset.review
    await file({type:'open-common',tile:id})
    if(event.detail===0&&!box.hidden&&!action.hidden&&[document.body,confirm].includes(document.activeElement))action.focus({preventScroll:true})
  }
}
export function showMillpool(box,v,id,tiles,file,inspect){
  const pool=v.millpool
  box.hidden=!pool?.banks.includes(id)
  if(box.hidden)return
  const [note,button]=box.children,other=pool.banks.find(bank=>bank!==id)
  const filed=v.me?.order?.type==='pool-ferry',built=pool.built!=null
  const supplied=v.me?.supplied.includes(id)
  const reason=!v.me?'':!supplied?' · needs a supplied bank':v.me.stores<pool.cost?' · treasury short':v.me.order&&!filed?' · crew already filed':''
  const road=highRoadQuote(v)
  const route=v.routes.find(r=>r.to===other&&r.viaPool)
  const cross=route&&landingTerms(route,v.me.stores)
  const banksHeld=v.me&&pool.banks.every(bank=>v.owners[bank]===v.me.seat)
  const cuts=banksHeld?pool.banks.filter(bank=>!v.me.supplied.includes(bank)):[]
  let access=banksHeld?'both banks supplied':''
  if(cuts.length)access=(cuts.length===2?'both banks':tiles[cuts[0]].name)+' cut off'
  const advice=pool.open?'public cable':road?'high road open':v.me?'no affordable high-road landing':'high road sheltered'
  const line=built?(pool.open?'Cable running':'Surge · punt moored')+' for T'+(v.tide+1)+' · '+(access?access+' · ':'')+advice:
    'Millpool rope ferry · public crossing to '+tiles[other].name+' in calm water'+reason
  if(note.textContent!==line)note.textContent=line
  button.hidden=!v.me&&!built
  button.disabled=!built&&!filed&&(!pool.permits.includes(id)||Boolean(v.me?.order))
  button.textContent=road?'Survey '+tiles[road.r.to].name+' · '+road.terms.cost+' stores':built?'Inspect '+tiles[other].name+(cross?.viable?' · '+cross.cost+' stores':''):filed?'Withdraw ferry crew':'Rig ferry · '+pool.cost+' stores'
  button.title=road?'Inspect the high road. Landing fee '+road.r.fee+' + '+road.terms.crew+' crew.':built?'Inspect the opposite landing':filed?'Withdraw your sealed work order':'One order from a supplied bank. Pay only if your crew completes the public cable.'
  button.onclick=built?()=>inspect(road?.r.to??other,road?.terms.crew??(cross?.viable?cross.crew:null)):()=>file(filed?null:{type:'pool-ferry',bank:id})
}
export function supplyCaption(read,id,tiles){
  if(read.crossings){
    if(read.opens)return 'Alder ferry closed · reopens T'+read.opens
    const gap=read.crossings[0]
    const from=gap.bank!=null?tiles[gap.bank].address+' → ':''
    const junction=tiles[gap.tile].address
    if(read.pocket>1)return from+junction+' · '+(gap.holder??'open ground')+'. Taking '+junction+' would relink these '+read.pocket+' holdings.'
    return 'Reconnect via '+from+junction+' · '+(gap.holder??'open ground')+'.'
  }
  if(read.broken)return tiles[read.chain.at(-1)].address+' cut off · gap at '+tiles[read.root].address
  const root=tiles[read.root].address
  return id===read.root?'Supply through '+root+' · '+read.count+' beyond':tiles[id].address+' depends on '+root+(read.watched?' · watch posted':'')
}

// The existing watch and landing commands remain the only ways to change the world.
export function showSupplyControl(box,read,id,tiles,{inspect,watch,plot,hasWatchButton=false}){
  const [note,button,alternate]=box.children
  if(alternate){alternate.hidden=true;alternate.onclick=null}
  if(!read){
    if(!box.hidden){note.textContent='';button.textContent='';button.onclick=null;delete box.dataset.state}
    box.hidden=true
    return
  }
  box.hidden=false
  box.dataset.state=read.broken?'cut':'linked'
  note.textContent=supplyCaption(read,id,tiles)
  button.hidden=false;button.removeAttribute('title')
  if(read.crossings){
    if(read.burden)note.textContent+=' Upkeep '+read.burden+'/tide.'
    button.hidden=true;button.onclick=null
    for(const [i,q] of read.crossings.entries()){
      const control=i?alternate:button
      control.hidden=false
      const quote=q.cost==null?'landing unavailable':'bid '+(q.cost>read.stores?'≥':'')+q.cost+' stores'+(q.cost>read.stores?' ('+read.stores+' held)':'')
      control.textContent=(i||read.opens?'Alternate ':'Inspect ')+tiles[q.tile].address+' · '+quote+(q.loss?' · surge −1':'')
      control.title='Inspect '+tiles[q.tile].name
      control.onclick=()=>inspect(q.tile)
    }
    return
  }
  if(read.broken){
    if(!read.offer){button.hidden=true;note.textContent+=' · no affordable crossing';return}
    if(read.offer.tile===id){button.hidden=true;return}
    button.textContent='Survey '+tiles[read.offer.tile].address+' · '+read.offer.cost+' stores'
    button.onclick=()=>plot(read.offer.tile,read.offer.crew)
  }else if(id!==read.root){
    button.textContent='Trace to '+tiles[read.root].address
    button.onclick=()=>inspect(read.root)
  }else if(hasWatchButton){
    const end=read.chain.at(-1)
    button.textContent='Trace to '+tiles[end].address
    button.onclick=()=>inspect(end)
  }else{
    button.textContent=read.watched?'Switch to harvest':'Post watch here'
    button.title=read.watched?'Stand down the watch':'Move your one watch to this holding; forgo the harvest bonus'
    button.onclick=()=>watch(read.watched?'harvest':'watch',read.watched?null:id)
  }
}

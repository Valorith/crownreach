import {passageSignal,fennecRack} from '/shipment-chart.js'
import {bookingSlip} from '/booking-slip.js'
import {lastDelivery} from './freight-receipts.js'
import {marks,markSvg,stageMarks} from '/item-marks.js'
import {tradeCreditLimit,ochre,wellPlans,wellFittings,wellBlueprint,wellCost,reedbankWard,hasTimberYard,rowanBay,wardPlans,wardPermit,producers,reedbankStages,towpathPhase,canCallForTow,slipBoard} from '/regional-catalog.js'
const draw={
 back:'<path d="m10 5-6 6 6 6m-6-6h10q6 0 6 7"/>',
 bid:'<path fill="#c99555" d="M3 16h10l6-3 2 2-8 6-9-1z"/><ellipse fill="#efce85" cx="12" cy="8" rx="6" ry="4"/><path d="m10 8 2-1 2 1-2 1z"/>',
 seal:'<path fill="#e9d2a3" d="M4 3h12v15H4z"/><path d="M7 6h6m-6 3h5"/><path fill="#bd6b4f" d="m15 13 3 1 2-1 1 8-4-2-3 2z"/><circle fill="#dfa76b" cx="17" cy="13" r="4"/><path d="m15 13 1.5 1 2-2"/>',
 relay:'<path d="M5 21V3"/><path fill="#376d6b" d="m6 4 15 2-4 4 3 4-14-2z"/><path fill="#f3cd87" d="m10 5 3 4-3 3-2-.3 2.6-3L8 4.6z"/>',
 scales:'<path d="M12 3v16M5 7l14-2m-13 2-3 7h6zm12-2-3 8h6z"/><path fill="#c69d68" d="M2 14h8q-4 6-8 0zm12-1h8q-4 6-8 0zM7 21l5-4 5 4z"/>',
 coin:'<ellipse fill="#ddaf61" cx="12" cy="15" rx="8" ry="5"/><ellipse fill="#f2ce85" cx="12" cy="11" rx="8" ry="5"/><path d="m9 11 3-2 3 2-3 2z"/>',
 wind:'<path d="M2 9h13q6 0 5-4-1-3-4-1M3 13h13m-12 4h7q4 0 3 3"/><path fill="#cd9877" d="m16 19 3-3 3 3z"/>',
 well:'<path fill="#92ac90" d="M4 12 12 5l8 7z"/><path d="M7 11v7m10-7v7"/><path fill="#cab18a" d="M4 16h16v5H4z"/>',
 cart:'<path fill="#b48a55" d="M3 8h13l2 7H5z"/><circle cx="7" cy="18" r="2"/><circle cx="16" cy="18" r="2"/><path d="m17 11 5-4"/>',
 barge:'<path fill="#a76d4e" d="M2 15h20l-5 6H6z"/><path fill="#ebdbaf" d="M11 4v9H4z"/>',
 mesa:'<path fill="#c08767" d="m2 19 4-8 2-8h7l2 8 5 8z"/><path d="M6 11h10M4 16h15"/>',
 canopy:'<path fill="#76a384" d="m2 11 2-5 4-1 3-3 3 2 5 1 3 6-4 3-5-1-5 2z"/><path d="m8 12 3 4v4m5-8-3 4v5M4 21h15"/>',
 floe:'<path fill="#bedbdf" d="m2 15 6-8 3 3 4-7 7 12-6 2-4-2-5 3z"/><path d="m6 13 2-3 2 3m3-3 2-4 2 5M3 20l5 1 4-2 6 1"/>',
 towSignal:'<path d="M19 22V3L5 2m4 1v3"/><path fill="#eed196" d="m9 6 6 7-6 7-6-7zm0 5-2 2 2 3 2-3z" fill-rule="evenodd"/>',
 break:'<path d="M2 18v-7l6-2 2 3m4-4 2-4 6-1v9M2 21l6-2m8-4 6-2"/><path stroke="#efbc86" d="m13 2-3 6 4 1-4 7"/>',
}
export const sign=key=>Object.hasOwn(marks,key)||!Object.hasOwn(draw,key)?markSvg(key):'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">'+draw[key]+'</svg>'
// Builder's elevations drawn from Tamarisk's ribbed windbreak and braced loading jib.
// These are private paper plans. Only settled fittings are drawn on the board.
const bayElevations={
  gallery:`<path fill="#c68c53" d="m6 16 15-7q7-3 10 4l-16 8z"/>
    <path fill="#875638" d="M5 24v-8q2-9 9-5l3 5v9l-3 1v-9q-3-7-6-1v7z"/>
    <path d="m9 11 14-6q6-1 9 7v8l-3 1v-8q-2-6-6-6M17 24l15-7m-15 4 15-7" fill="none"/>
    <path d="m16 9 2 1q4 1 5 6m0-9q5 0 7 6" stroke="#f2dbac" fill="none"/>
    <path d="M7 23v4m9-3v3m15-8v3" stroke-width="2.6"/>`,
  derrick:`<path fill="#bb895c" d="m8 26 9-19 2 7 5 10-3 1-4-11-5 13z"/>
    <path fill="#dfb374" d="m5 13 22-10 3 1-22 12z"/><path fill="#658b83" d="m4 13 5-2 2 5-5 2z"/>
    <path d="m12 20 13-15M28 6v9m2-10v10m-2 0-3 4m4-4 4 4" fill="none"/>
    <path fill="#c09261" d="m23 20 6-2 5 2-6 3z"/><circle cx="29" cy="4" r="2" fill="#dba762"/>`
}
function bayDrawing(plan){
  return '<svg aria-hidden="true" data-plan="'+plan+'" viewBox="0 0 38 32" fill="none" stroke="#584937" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="m3 26 11 3 21-8" stroke="#997f5c" stroke-dasharray="2 3"/>'+bayElevations[plan]+'</svg>'
}
export function registerPlate(el,edition,id,cargo){
  const item=edition?.items[id]
  if(!item)return
  let plate=el.querySelector(':scope > .item-plate')
  if(!plate){
    plate=document.createElement('div');plate.className='catalog-manifest item-plate';plate.dataset.itemId=id
    plate.innerHTML=markSvg(item.icon);plate.append(document.createElement('span'));el.append(plate)
  }
  if(plate.dataset.itemId!==id){plate.dataset.itemId=id;plate.firstElementChild.outerHTML=markSvg(item.icon)}
  const count=cargo?.good===id?(cargo.coils??1):0
  const caption=item.label+(count?' · '+count+' '+item.unit+(count===1?'':'s')+' aboard':'')
  if(plate.lastChild.textContent!==caption)plate.lastChild.textContent=caption
}
function shoreNote(shore){
  if(!shore)return ''
  if(shore.state==='draining')return 'Flooded bed · salt due T'+(shore.tide+1)
  const line={exposed:'Surge delays uncovered salt',covered:'Roof shelters shore salt',dried:'Shore bed recovered 1 salt load',full:'Shore bed drained · racks full',saved:'Roof saved 1 salt load'}
  return line[shore.state]+' · T'+shore.tide
}
function creditRoomAfterLoading(balance,cost){return tradeCreditLimit-Math.max(0,balance-cost)}
export function wardStageName(level,item){
  return level&&item?.site?(level===1?'Sail trestles':'Canvas hall'):reedbankWard.names[level]
}
export function wardBuildingName(unit,market,edition){
  if(unit==='Cart road'&&rowanBay(market))return 'Rowan weighhouse'
  if(unit==='Reedbank works'&&market?.uplandRack)return wardStageName(market.uplandRack,edition?.items[market.wardItem])
  return null
}
export function wardDesk(el,file,visit,visitRowan){
  const summary=document.createElement('span'),button=document.createElement('button')
  const stageLine=document.createElement('div'),badge=document.createElement('i')
  stageLine.className='ward-stage';stageLine.append(badge,summary)
  summary.tabIndex=-1;summary.setAttribute('role','status')
  button.type='button';el.classList.add('ward-desk');el.append(stageLine,button)
  let rowan
  if(visitRowan){
    rowan=document.createElement('button');rowan.type='button';rowan.onclick=visitRowan
    rowan.innerHTML=markSvg('awning')+'<span></span>';el.append(rowan)
  }
  let order=null,alternative=null
  button.onclick=()=>visit?visit():file(order)
  return (v,m,active,inspectingWorks=false)=>{
    const edition=v.interregions?.itemEdition
    const plans=active&&m?.riverLots?wardPlans(edition,m):[]
    el.hidden=!plans.length
    if(el.hidden)return
    const level=m.uplandRack??0,next=level+1,pending=v.me?.order
    const filed=pending?.type==='ward-build',primary=plans[0]
    const id=filed?(pending.structure??primary):primary
    const item=edition?.items[id]
    registerPlate(el,edition,id)
    const cost=' · 1 store + '+next+(next===1?' credit':' credits')
    const legal=next===wardPermit(m,v.me,v.interregions.own)
    const model=item?.stages?.[level-1]??['reedbank-floor','reedbank-loft'][level-1]
    badge.hidden=!level
    if(level&&badge.dataset.model!==model){badge.dataset.model=model;badge.innerHTML=markSvg(stageMarks[model])}
    const stage=wardStageName(level,item)
    const focused=document.activeElement,readingWork=!visit&&(focused===button||focused===alternative)
    let description=(inspectingWorks?'':stage+' · ')+m.capacity+' public racks'
    const bay=rowanBay(m)
    if(rowan){rowan.hidden=level<1;rowan.lastChild.textContent=bay?'Visit Rowan weighhouse':'Survey Rowan Roads';rowan.title=bay?'Inspect the cart road and receiving porch':'See the proposed cart road and weighhouse before filing'}
    if(bay)description+=' · Rowan bay '+(bay==='occupied'?'holds 1 load':'open')
    button.hidden=!visit&&!filed&&level===2
    button.disabled=!visit&&!filed&&(Boolean(pending)||!legal)
    const build=plan=>({type:'ward-build',region:'ochre',tile:reedbankWard.estate,level:next,...(plan==='reedbank-rack'?{}:{structure:plan})})
    order=filed?null:build(primary)
    const showProject=Boolean(visit&&legal&&!pending&&creditRoomAfterLoading(v.interregions.own.credit,m.loadCost)<ochre.nodes.market.scarceBid)
    el.dataset.investment=String(showProject)
    if(visit){
      button.textContent='Visit Amber Dye Gardens'+(showProject?' · +1 public rack':'')
      if(showProject){
        const project=item?.site?item.label:level?'Salt loft roof':'Drying floor'
        description=project+cost+' · 1 order'
      }
    }
    else if(filed)button.textContent='Withdraw construction'
    else{
      button.textContent=(item?.site?(level?'Roof ':'Build ')+item.label:next===1?'Build drying floor':'Roof the salt loft')+cost
      if(level<2)description+=m.riverLots<next?' · needs a second paid salt load':(level===1?' · opens Rowan’s public bay':m.shoreBed?' · +1 public rack · surge delays open beds 1 tide':' · adds one rack for everyone')
      const receipt=v.interregions.own?.wardReceipt
      if(receipt?.tide===v.tide)description+=receipt.accepted?' · your work opened':' · bid uncharged'
    }
    if(!visit&&!pending&&plans.length===2){
      if(!alternative){alternative=document.createElement('button');alternative.type='button';button.after(alternative)}
      description+=' · first settled plan chooses the roof'
      const plan=edition.items[plans[1]]
      alternative.textContent='Build '+plan.label+cost;alternative.disabled=!legal
      alternative.title='Alternative plan for this parcel. The first settled floor determines its roof.'
      alternative.onclick=()=>file(build(plan.id))
    }else if(alternative){alternative.remove();alternative=null}
    if(!visit&&m.shore)description+=' · '+shoreNote(m.shore)+(m.shore.state==='exposed'&&level===1?(v.tide+1===m.shore.tide?' · new roof too late for this harvest':' · finish roof by T'+(m.shore.tide-1)):'')
    if(summary.textContent!==description)summary.textContent=description
    if(readingWork&&(!focused.isConnected||focused.hidden||focused.disabled))summary.focus({preventScroll:true})
  }
}
export function regionalDesk(el,{file,pick,plot,onCourse,signalTow,follow,isFollowing,visitWard,visitTimberYard,visitPitch,reload,readChart}){
  el.innerHTML='<div class="march-stations"></div><div class="march-courses"></div><p class="march-terms"></p><p class="march-moving"></p><button class="march-file" type="button"></button>'
  const stations=el.children[0],courses=el.children[1],terms=el.children[2],moving=el.children[3],button=el.children[4]
  const docket=document.createElement('div'),signature=document.createElement('div'),discard=document.createElement('button')
  docket.className='salt-docket'
  docket.innerHTML='<span>'+sign('stock')+'<b>Rose salt<small></small></b></span><span>'+sign('bid')+'<b>Galehaven<small></small></b></span>'
  docket.setAttribute('role','group');docket.setAttribute('aria-label','Salt market quote')
  const manifest=document.createElement('div')
  manifest.className='catalog-manifest';manifest.hidden=true;el.insertBefore(manifest,moving)
  const changeNotice=document.createElement('span')
  changeNotice.className='salt-change';changeNotice.setAttribute('role','status');docket.append(changeNotice)
  el.insertBefore(docket,courses)
  signature.className='salt-signature';el.append(signature);signature.append(button,discard)
  discard.type='button';discard.className='salt-discard';discard.setAttribute('aria-label','Discard salt quote')
  discard.title='Back to route comparison';discard.innerHTML=sign('back');discard.hidden=docket.hidden=true
  const seal=document.createElement('span'),costLine=document.createElement('small')
  seal.className='salt-seal';seal.innerHTML=sign('seal')
  const face=document.createElement('span'),faceLabel=document.createElement('b')
  face.append(faceLabel,costLine)
  let quoted=null,stale=false
  const pennant=document.createElement('button')
  pennant.type='button';pennant.className='salt-relay';pennant.hidden=true
  pennant.innerHTML=sign('relay')+'<span></span>';el.insertBefore(pennant,signature)
  pennant.onclick=()=>follow?.()
  moving.setAttribute('role','status')
  const chain=document.createElement('div'),tally=document.createElement('div')
  chain.className='march-chain';chain.setAttribute('role','group');chain.setAttribute('aria-label','Voyage stops')
  tally.className='march-tally';tally.innerHTML='<span>'+sign('coin')+'<b></b></span><span>'+sign('wind')+'<b></b></span>'
  el.insertBefore(chain,terms);el.insertBefore(tally,terms)
  const factorBox=document.createElement('div');factorBox.className='march-factor'
  factorBox.innerHTML='<small></small><button type="button">'+sign('scales')+'<span>Hire factor · 1 credit</span></button>'
  el.append(factorBox)
  const lift=document.createElement('button');lift.type='button';lift.className='pan-lift';lift.hidden=true
  lift.innerHTML=markSvg('resin')+'<span></span>';el.append(lift)
  lift.onclick=()=>visitPitch?.()
  const landing=document.createElement('details')
  landing.className='pitch-landing';landing.hidden=true
  landing.innerHTML='<summary><i></i><b></b></summary><div><span></span><small></small></div>'
  el.insertBefore(landing,lift)
  const [summary,landingLine]=landing.children
  const timber=document.createElement('div');timber.className='river-tenders';timber.hidden=true
  timber.innerHTML='<small></small><button type="button"></button><button type="button"></button>'
  el.append(timber)
  const [riverNote,sell,repair]=timber.children
  let braceReview=null
  const brace=document.createElement('button');brace.type='button';brace.hidden=true;brace.innerHTML=sign('timber')+'<span></span>';timber.append(brace)
  brace.onclick=()=>{
    const v=lastView,works=v.interregions.regions[0].towpath
    if(!works?.canBrace)return
    if(braceReview!==v.tide){braceReview=v.tide;sync(v,site);return}
    braceReview=null;send({type:'river-timber',region:'ochre',crest:works.crest,use:'brace'},v.tide)
  }
  const hoist=document.createElement('button')
  hoist.type='button';hoist.hidden=true;hoist.innerHTML=sign('towSignal')+'<span>Hoist public tow signal</span>'
  hoist.title='Tell all captains that a barge needs timber. Your name and filed order stay private.'
  timber.append(hoist)
  riverNote.tabIndex=-1;riverNote.setAttribute('role','status')
  let publishing=false
  hoist.onclick=async()=>{
    if(publishing)return
    publishing=true;hoist.disabled=true
    try{
      await signalTow()
      riverNote.focus({preventScroll:true})
    }catch(error){riverNote.textContent=error.message}
    finally{publishing=false;hoist.disabled=false}
  }
  const ward=document.createElement('div');el.append(ward)
  const showWard=wardDesk(ward,cmd=>send(cmd),visitWard)
  const skidway=document.createElement('button');skidway.type='button';skidway.hidden=true
  skidway.textContent='Visit Brass Downs timber yard';skidway.onclick=visitTimberYard??null;ward.append(skidway)
  const factorButton=factorBox.lastChild
  let route='ridge',order=null,running=false,chainKey=''
  const add=(parent,name,symbol,fn)=>{
    const b=document.createElement('button');b.type='button';b.innerHTML=sign(symbol)+'<span></span>';b.lastChild.textContent=name;b.title=name;b.onclick=fn;parent.append(b);return b
  }
  let lastView,lastKey,site,quaySource=null,dispatchSite=null
  const dispatch=document.createElement('div');dispatch.className='dispatch-ticket';dispatch.hidden=true
  const instruction=document.createElement('span')
  const fee=document.createElement('small')
  instruction.textContent='Choose passage';instruction.append(fee);dispatch.append(instruction)
  const explore=add(dispatch,'Yard','awning',()=>{
    dispatchSite=null;quoted=null;stale=false;sync(lastView,site);onCourse?.()
    nav.find(([key])=>key===site)?.[1].focus({preventScroll:true})
  })
  el.insertBefore(dispatch,courses)
  const pans=producers(ochre)
  const bidBook=document.createElement('div');bidBook.className='quay-bids';el.prepend(bidBook)
  const openBid=add(bidBook,'Compare hauls','quay-bid-fan',()=>{
    const stock=lastView.interregions.regions.find(r=>r.id===ochre.id).supply
    inspectBid(pans.find(id=>stock[id]>0)??pans[0])
  })
  openBid.className='quay-offer'
  const bids=pans.map(id=>[id,add(bidBook,ochre.nodes[id].name,'salt',()=>inspectBid(id))])
  const leaveBid=add(bidBook,'Back to quay','awning',()=>{
    quaySource=null;quoted=null;stale=false;sync(lastView,site);openBid.focus({preventScroll:true});onCourse?.()
  })
  leaveBid.className='quay-back';leaveBid.setAttribute('aria-label','Back to quay')
  function inspectBid(id){
    quaySource=id;quoted=null;stale=false;sync(lastView,site);onCourse?.()
    bids.find(([key])=>key===id)[1].focus({preventScroll:true})
  }
  function sync(v,at){
    const market=v.interregions?.regions.find(r=>r.id===ochre.id)
    if(!market)return
    site=at
    if(dispatchSite!==at||v.me?.order||v.interregions.own?.cargo||v.me?.cargo)dispatchSite=null
    dispatch.hidden=!dispatchSite;el.dataset.dispatch=dispatchSite??''
    const available=at==='market'&&v.me&&!v.me.cargo&&!v.interregions.own?.cargo&&
      !['regional-load','trade-draw','regional-factor','river-timber','ward-build'].includes(v.me.order?.type)
    if(!available)quaySource=null
    bidBook.hidden=!available
    el.dataset.quay=quaySource?'open':available?'posted':''
    openBid.hidden=Boolean(quaySource);leaveBid.hidden=!quaySource
    if(available){
      const prices=pans.map(id=>market.offers?.[id]?.price??market.price)
      const lo=Math.min(...prices),hi=Math.max(...prices)
      openBid.lastChild.textContent='Compare hauls · Bid now '+lo+(lo===hi?'':'–'+hi)
      openBid.setAttribute('aria-description','Each raised vane at the quay marks one credit of the current standard salt bid. Settlement uses the arrival bid and room in your account.')
      for(const [id,b] of bids){
        b.hidden=!quaySource
        if(!quaySource)continue
        const good=market.offers?.[id]?.good??'salt'
        const item=v.interregions.itemEdition?.items[good]
        if(b.dataset.icon!==(item?.icon??'stock')){b.dataset.icon=item?.icon??'stock';b.firstElementChild.outerHTML=sign(b.dataset.icon)}
        b.lastChild.textContent=ochre.nodes[id].name
        b.setAttribute('aria-label',ochre.nodes[id].name+', '+market.supply[id]+' available, bid '+(market.offers?.[id]?.price??market.price))
        b.setAttribute('aria-pressed',String(quaySource===id))
      }
    }
    update(v,quaySource??at)
  }
  const nav=[...producers(ochre),'market','well'].map(id=>[id,add(stations,id==='market'?'Market':ochre.nodes[id].name,id==='market'?'fish':id==='well'?'well':'salt',()=>pick(id))])
  const worksPanel=document.createElement('section');worksPanel.className='tamarisk-works';el.append(worksPanel)
  const wellNote=document.createElement('p');wellNote.setAttribute('role','status');worksPanel.append(wellNote)
  const filedPlan=document.createElement('div')
  filedPlan.className='filed-works-plan';filedPlan.setAttribute('role','status');filedPlan.hidden=true
  worksPanel.append(filedPlan)
  const ticket=bookingSlip(worksPanel,{readChart,file,reload,planArt:cmd=>Object.hasOwn(bayElevations,cmd.plan)?bayDrawing(cmd.plan):null})
  const designs={...wellPlans,...wellFittings}
  const plans=Object.entries(designs).map(([key,plan])=>{
    const b=add(worksPanel,plan.name,Object.hasOwn(wellFittings,key)?plan.mark:key==='cistern'?'well':'cart',()=>ticket.review(lastView,{type:'well-build',region:'ochre',plan:key},b,()=>cancelWorks.hidden?visitPan:cancelWorks))
    b.lastChild.textContent=plan.name+' · '+(plan.cue??ochre.nodes[plan.target].name)
    if(Object.hasOwn(bayElevations,key)){
      b.firstElementChild.outerHTML=bayDrawing(key)
      const line=b.lastElementChild,detail=document.createElement('small')
      line.textContent=plan.name;detail.textContent=plan.cue;line.append(detail)
      b.setAttribute('aria-label',plan.name+' · '+plan.cue)
    }
    b.dataset.design=key
    b.title=plan.effect;b.setAttribute('aria-description',plan.effect)
    return b
  })
  const cancelWorks=add(worksPanel,'Withdraw works order','back',async e=>{
    await send(null)
    if(e.detail===0)plans.find(b=>!b.hidden&&!b.disabled)?.focus({preventScroll:true})
  })
  const visitPan=add(worksPanel,'Visit pans','salt',()=>pick(wellPlans[lastView.interregions.regions[0].wellWorks?.plan]?.target??'fennec'))
  function paintWell(v,m,id){
    const active=id==='well'&&Object.hasOwn(m,'wellWorks')&&!v.interregions.own?.cargo&&!v.me?.cargo
    el.classList.toggle('tamarisk-desk',active);worksPanel.hidden=!active;ticket.sync(v,id)
    nav.find(([key])=>key==='well')[1].hidden=!Object.hasOwn(m,'wellWorks')
    if(!active)return
    const works=m.wellWorks,plan=designs[works?.fit??works?.plan],pending=v.me?.order?.type==='well-build'
    const lift=v.interregions.winter?.panLift
    const line=works?plan.name+' · '+(lift?.cartDue?'Fennec salt cart due T'+lift.cartDue:works.held&&lift?.received===v.tide?'1 lift lot received':works.held?'1 lot in reserve':works.released===v.tide?'1 lot sent to '+ochre.nodes[plan.target].name:'reserve empty')+(pending?'':'. '+plan.effect):pending?'Public plot · unbuilt':

      'One public plot · '+wellCost+' stores. '+(lift?.wellCart?'Holds one Fennec harvest or lift lot.':'Save one overflow harvest from Fennec.')
    if(wellNote.textContent!==line)wellNote.textContent=line
    filedPlan.hidden=!pending
    const key=pending?v.me.order.plan:null,signature=pending?key+'/'+v.tide:''
    if((filedPlan.dataset.order??'')!==signature){
      filedPlan.dataset.order=signature
      filedPlan.replaceChildren()
      if(pending){
        filedPlan.innerHTML=Object.hasOwn(bayElevations,key)?bayDrawing(key):markSvg(designs[key].mark)
        const title=document.createElement('b'),stamp=document.createElement('small')
        title.textContent=designs[key].name;stamp.textContent='Your plan · filed for T'+(v.tide+1);filedPlan.append(title,stamp)
      }
    }
    for(const b of plans){b.hidden=Boolean(pending||!wellBlueprint(m,b.dataset.design));b.disabled=running||!v.me||v.settling||v.me.stores<wellCost||Boolean(v.me.cargo||v.interregions.own?.cargo)}
    cancelWorks.hidden=!pending;visitPan.lastChild.textContent='Visit '+ochre.nodes[plan?.target??'fennec'].name
  }
  function quoteKey(v,id,way){
    const m=v.interregions.regions.find(r=>r.id===ochre.id),lane=m.courses[way]
    return JSON.stringify([v.tide,id,way,m.supply[id],m.offers?.[id]??m.price,m.loadCost,lane.tide,lane.held,lane.towpath,
      v.interregions.own?.credit??0,v.me?.order])
  }
  function review(way){
    route=way;stale=false;quoted=quoteKey(lastView,lastKey,way)
    sync(lastView,site);onCourse?.()
  }
  const lanes=Object.entries(ochre.courses).map(([id,c])=>[id,add(courses,c.name,id==='ridge'?'cart':'barge',()=>review(id))])
  discard.onclick=()=>{
    quoted=null;stale=false;sync(lastView,site);onCourse?.()
    lanes.find(([key])=>key===route)[1].focus({preventScroll:true})
  }
  async function send(cmd,tide){if(running)return;running=true;button.disabled=true;factorButton.disabled=true
    const focusLoad=cmd?.type==='regional-load'&&document.activeElement===button
    const focusTender=cmd?.type==='river-timber'&&timber.contains(document.activeElement)
    let failure
    try{await file(cmd,tide)}catch(e){failure=e.message;if(cmd?.type==='regional-load')await reload?.()}
    finally{
      running=false;button.disabled=false
      if(lastView)sync(lastView,site)
      if(failure){moving.textContent=failure;moving.dataset.failed='true'}
      else if((focusTender||focusLoad)&&!button.hidden)button.focus({preventScroll:true})
    }
  }
  for(const [b,use,glyph] of [[sell,'sale','coin'],[repair,'repair','timber']]){
    b.innerHTML=sign(glyph)+'<span></span>'
    b.onclick=()=>send({type:'river-timber',region:'ochre',crest:lastView.interregions.regions[0].towpath.crest,use})
  }
  let checking=false
  button.onclick=async()=>{
    if(checking||running)return
    if((quaySource||dispatchSite)&&quoted&&order?.type==='regional-load'){
      const signature=quoted,cmd=order,tide=lastView.tide
      checking=true
      try{
        const fresh=await readChart()
        if(quoted!==signature||!(quaySource||dispatchSite)||!button.getClientRects().length)return
        if(signature!==quoteKey(fresh,cmd.source,cmd.course)){
          quoted=null;stale=true;await reload();return
        }
        await send(cmd,tide)
      }catch(error){moving.textContent=error.message;moving.dataset.failed='true'}
      finally{checking=false}
      return
    }
    if(order?.type==='regional-load'&&quoted!==quoteKey(lastView,lastKey,route)){review(route);return}
    void send(order)
  }
  factorButton.onclick=()=>send({type:'regional-factor',region:ochre.id,source:lastKey})
  function update(v,id){
    if(lastKey!==id){quoted=null;stale=false}
    lastView=v;lastKey=id;delete moving.dataset.failed
    const m=v.interregions?.regions.find(r=>r.id===ochre.id);if(!m)return
    paintWell(v,m,id)
    showWard(v,m,id==='market')
    const pan=v.interregions.winter?.panLift
    lift.hidden=Boolean(quaySource||dispatchSite)||id!=='fennec'||!pan||!visitPitch
    const pitchReceipt=!lift.hidden&&lastDelivery(v.interregions.own,'fennec')
    landing.hidden=!pitchReceipt
    if(!lift.hidden){
      const mark=v.interregions.itemEdition?.items.pitch?.icon??'resin'
      if(lift.dataset.mark!==mark){lift.firstElementChild.outerHTML=markSvg(mark);lift.dataset.mark=mark}
      const pitch=v.interregions.itemEdition?.items.pitch?.label??'Rimepine pitch'
      lift.lastChild.textContent=pan.primed?'Lift lined · next clear vacancy':pan.cartDue?'Salt cart → Tamarisk T'+pan.cartDue:pan.worked===v.tide?'Lift raised 1 salt lot':pan.offer==='booked'?'Pitch packet underway':pan.offer==='unfunded'?'Pitch order unfunded':pan.landings?'Reline lift · 1 pitch':'Outfit brine lift · 1 pitch'
      if(pitchReceipt){
        if(summary.dataset.mark!==mark){summary.firstChild.innerHTML=markSvg(mark);summary.dataset.mark=mark}
        summary.lastChild.textContent=pitch+' × 1 · T'+pitchReceipt.tide
        landingLine.firstChild.textContent='+'+pitchReceipt.amount+' credits paid'
        const salt=m.supply.fennec
        landingLine.lastChild.textContent=(pan.primed?'Lined · next clear vacancy':pan.outlet==='well'?(pan.cartDue?'Salt cart → Tamarisk T'+pan.cartDue:'Tamarisk received salt T'+pan.received):pan.worked?'Lift raised salt T'+pan.worked:'Lift standing')+' · '+salt+' on rack'
        const returning=Boolean(el.closest('.return-pitch'))
        if(returning&&landing.dataset.report!==String(pitchReceipt.tide))landing.open=true
        if(returning)landing.dataset.report=String(pitchReceipt.tide)
      }
      lift.title='Visit the White Reach pitch yards. '+(pan.wellCart?'Clear tides between harvests fill the rack first, then an empty Tamarisk reserve.':'One sealed bucket fills one public salt rack on a clear tide between regular harvests.')
    }
    skidway.hidden=!visitTimberYard||id!=='market'||!hasTimberYard(m.riverLots,m.uplandRack)
    const {own}=v.interregions,load=own?.cargo?.region===ochre.id?own.cargo:null,r=own?.receipt,selected=ochre.nodes[id],home=selected.role==='producer'
    const offer=m.offers?.[home?id:load?.source??r?.source],price=offer?.price??m.price
    const salt=v.interregions.itemEdition?.items[offer?.good??'salt']
    // Resolve from the world's immutable edition. Player cargo supplies the saved goods ID.
    const carried=load&&v.interregions.itemEdition?.items[load.good]
    manifest.hidden=!carried
    if(carried&&manifest.dataset.itemId!==load.good){
      manifest.dataset.itemId=load.good;manifest.innerHTML=markSvg(carried.icon)
      const entry=document.createElement('span');entry.textContent=carried.label+' · 1 '+carried.unit+' aboard';manifest.append(entry)
    }
    if(salt&&docket.dataset.itemId!==salt.id){
      docket.dataset.itemId=salt.id
      docket.setAttribute('aria-label',salt.label+' market quote')
      discard.setAttribute('aria-label','Discard '+salt.label+' quote')
      const cell=docket.firstChild
      cell.firstChild.outerHTML=markSvg(salt.icon)
      cell.lastChild.firstChild.nodeValue=salt.label
    }
    const pending=v.me?.order,regional=['regional-load','trade-draw','regional-factor','river-timber','ward-build'].includes(pending?.type)
    const booked=pending?.type==='regional-load'&&pending.region==='ochre'
    const paid=!pending&&!own?.cargo&&r?.result==='sold'
    const watching=Boolean(isFollowing?.())
    pennant.hidden=!follow||!(booked||load||paid&&(id!=='market'||watching))
    pennant.lastChild.textContent=watching?'Leave relay':paid?'Visit paid landing':'Follow salt relay'
    pennant.setAttribute('aria-pressed',String(watching))
    el.dataset.following=String(watching)
    stations.hidden=Boolean(load);chain.hidden=!load
    const factor=own?.factor,canHire=!quaySource&&!m.offers&&home&&!pending&&!own?.cargo&&!v.me?.cargo&&!factor&&own?.credit>=1
    factorBox.hidden=!factor&&!canHire;factorButton.hidden=!canHire;factorButton.disabled=running||!canHire
    factorBox.firstChild.textContent=factor?'Factor at '+ochre.nodes[factor.source].name+' · through T'+factor.until:
      'One spare load here if your other pan sells out. Local bids go first. Six tides.'
    const stops=load?[load.source,...ochre.courses[load.course].stops]:[]
    const key=stops.join('/')
    if(key!==chainKey){
      chainKey=key;chain.replaceChildren()
      for(const stop of stops){
        const site=ochre.nodes[stop],symbol={producer:'salt',pass:'mesa',well:'well',landing:'barge',buyer:'fish'}[site.role]
        const b=add(chain,site.name,symbol,()=>pick(stop));b.setAttribute('aria-label','Watch '+site.name)
      }
    }
    if(load)Array.from(chain.children).forEach((b,i)=>{
      b.dataset.passed=String(i<load.step);b.setAttribute('aria-current',i===load.step?'step':'false')
      b.setAttribute('aria-pressed',String(stops[i]===id))
    })
    const [bid,front]=tally.children
    bid.lastChild.textContent='Bid '+price;bid.title='Galehaven has '+m.stock+' salt and '+m.till+' in its till'
    const dust=ochre.weather.closed.includes(v.tide%ochre.weather.cycle)
    front.lastChild.textContent=dust?'Red Notch closed now':'Dust T'+m.nextDust
    front.title=dust?'The dust wall is holding caravans at Red Notch':'Next dust closure at Red Notch, tide '+m.nextDust
    for(const [key,b] of nav){b.setAttribute('aria-pressed',String(key===id));b.setAttribute('aria-label','Visit '+ochre.nodes[key].name)}
    for(const [key,b] of lanes){b.setAttribute('aria-pressed',String(key===route));b.lastChild.textContent=ochre.courses[key].name+' · T'+m.courses[key].tide}
    const ridgeButton=lanes.find(([key])=>key==='ridge')[1]
    ridgeButton.title=id==='rose'?(m.courses.ridge.held?'Booking arm down · dust holds this load '+m.courses.ridge.held+' tides':'Booking arm raised · clear at crossing'):'Ridge road'
    ridgeButton.setAttribute('aria-description',ridgeButton.title)
    courses.hidden=!home||Boolean(load||regional)
    const now=load?load.course:regional?pending.course:route
    plot(load?.source??(regional?pending.source:home&&(!dispatchSite||quoted)?id:null),now)
    const eta=m.courses[route]
    terms.textContent=home?m.supply[id]+(m.supply[id]===1?' load':' loads')+' · '+m.loadCost+' to load':selected.role==='buyer'?m.stock+'/'+(m.capacity??4)+' racks · '+m.cured+' fish lots cured':selected.role==='pass'?passageSignal(v.interregions,'pass').reason:selected.role==='landing'?(slipBoard(m.towpath,v.tide)?.text??'Hoist from saddle to lighter.'):'Water for the next caravan stage.'
    let report=load?(r?.result==='waiting'?({yard:'Waiting for rack space',purse:'Waiting for the buyer’s purse',account:'Draw your balance to unload'}[r.reason]):(r?.factor?'Factor loaded at ':r?.result==='held'?(r.reason==='towpath'?'Towpath out · ':'Dust hold · '):'Cargo at ')+ochre.nodes[load.at].name):
      regional?(pending.type==='regional-factor'?'Retainer filed · T':'Filed for tide ')+(v.tide+1):r?.result==='sold'?'Sold for '+r.amount+' · account '+own.credit:
      r?.result==='unfilled'?'Another caravan took the load · no charge':r?.result==='drawn'?'Drew '+r.amount+' stores':
      home?(eta.towpath?'Towpath out · barge waits for T'+eta.tide:route==='ridge'?(eta.held?eta.held+' tides held by dust':'Pass open at crossing'):'Cistern stops · final leg by barge'):'Rose salt preserves the fish catch.'
    if(booked&&!load){
      const course=pending.course
      report=ochre.courses[course].name+' filed for T'+(v.tide+1)+' · '+ochre.nodes.market.name+' ETA T'+m.courses[course].tide
    }
    if(id==='rose'&&route==='ridge'&&!load&&!regional&&!r){
      report=eta.held?'Ridge arm down · '+eta.held+' dust '+(eta.held===1?'tide':'tides'):'Ridge arm up · clear at crossing'
    }
    if(paid&&r.good&&r.good!=='salt')report=(v.interregions.itemEdition?.items[r.good]?.label??r.good)+' sold for '+r.amount+' · account '+own.credit
    if(paid&&r.price>r.amount){
      const item=r.good&&r.good!=='salt'?(v.interregions.itemEdition?.items[r.good]?.label??r.good)+' · ':''
      report=item+'Bid '+r.price+' · paid '+r.amount+' · account limit '+tradeCreditLimit
    }
    if(id==='market'&&m.riverLots!=null){
      const stage=reedbankStages[m.riverLots].name
      terms.textContent=stage+' · '+m.stock+'/'+m.capacity+' racks'
      if(!load&&!regional&&r?.result!=='sold')report=[
        'First paid salt load lays the towpath.',
        'One more paid salt load opens a fifth rack.',
        'The fifth rack takes cargo from any captain.'
      ][m.riverLots]
    }
    if(id==='market'&&m.shore)terms.textContent=shoreNote(m.shore)+' · '+m.stock+'/'+m.capacity+' racks'
    const works=m.towpath,phase=towpathPhase(works,v.tide)
    const waiting=canCallForTow(works,own,v.tide)
    timber.hidden=!works||(id!=='market'&&!(id==='slip'&&waiting))
    const canSurvey=phase==='warning'&&works.braceCost&&v.tide+1<works.crest&&id==='market'&&pending?.type!=='river-timber'
    if(!canSurvey||!works.canBrace||braceReview!==v.tide)braceReview=null
    brace.hidden=!canSurvey
    if(canSurvey){
      brace.disabled=running||!works.canBrace
      brace.lastChild.textContent=(braceReview!=null?(pending?'Replace order · raise walk':'Confirm high walk'):'Raise towpath')+' · '+works.braceCost+' stores'
    }
    if(!timber.hidden){
      if(!regional&&!load&&r?.tide!==v.tide&&(phase==='broken'||phase==='warning'))report='Ridge carts can still unload.'
      const taking=works.used,canBook=phase==='broken'&&!taking&&v.tide+1<works.opens
      const receipt=own?.timberReceipt
      riverNote.textContent=phase==='warning'?'Surge T'+works.crest+' · barges wait until T'+works.opens:
        phase==='broken'?(taking==='sale'?'Timber sold · ':'Willow Cut timber · ')+(canBook?'1 store to haul · ':'')+'barges resume T'+works.opens:
        phase==='shored'?'High walk ready · surge T'+works.crest+' · barges keep passage':
        phase==='highwalk'?'High water · raised towpath open to every barge':
        phase==='patched'?'Towpath rebuilt · freight open to all':'Towpath dry · freight open to all'
      if(braceReview!=null)riverNote.textContent='Use the only raft. All barges can pass through the T'+works.crest+' surge. No later timber sale.'
      if(receipt?.tide===v.tide)riverNote.textContent+=receipt.accepted?(receipt.use==='sale'?' · earned '+works.bid:' · your raft laid the deck'):' · raft claimed, store kept'
      hoist.hidden=!waiting||Boolean(works.towSignal)
      if(works.towSignal)riverNote.textContent='Tow signal raised · barge needs timber. '+(waiting?'':'1 store to haul · ')+'opens T'+works.opens+' unaided.'
      else if(waiting)riverNote.textContent='Signal only that a barge is waiting. Opens T'+works.opens+' unaided.'
      sell.hidden=repair.hidden=!canBook||id!=='market'||waiting||pending?.type==='river-timber'
      sell.disabled=running||!works.canSell;repair.disabled=running||!works.canRepair
      const prefix=pending?'Replace · ':''
      sell.lastChild.textContent=prefix+'Sell · '+works.bid+' credits'
      repair.lastChild.textContent=prefix+'Reopen · T'+(v.tide+1)
      sell.title='Sell Willow Cut timber to the cooper for '+works.bid+' credits. Costs one store.'
      repair.title='Haul the timber for one store. Every barge may unload next tide.'
    }
    if(pending?.type==='river-timber')report=(pending.use==='brace'?'Raise public towpath':pending.use==='sale'?'Timber sale':'Public repair')+' filed for T'+(v.tide+1)
    const paidLanding=Boolean(watching&&paid&&id==='market')
    el.dataset.paidLanding=String(paidLanding)
    if(paidLanding){
      if(!moving.querySelector('svg'))moving.innerHTML=sign('bid')+'<span></span>'
      moving.lastChild.textContent=report
    }else if(moving.textContent!==report||moving.firstElementChild)moving.textContent=report
    button.hidden=false;button.disabled=running||!v.me
    if(regional){order=null;button.textContent='Withdraw order'}
    else if(load&&!(id==='market'&&own.credit)){button.hidden=true}
    else if(home){order={type:'regional-load',region:ochre.id,source:id,course:route,...(offer&&offer.good!=='salt'?{good:offer.good}:{})};button.disabled||=!m.supply[id]||Boolean(v.me?.cargo||own?.cargo)||(v.me?.stores??0)+(own?.credit??0)<m.loadCost}
    else if(id==='market'&&own?.credit){
      const available=Math.min(v.interregions.drawRoom,own.credit)
      order={type:'trade-draw',region:ochre.id}
      button.textContent=available?(pending?'Replace order · draw ':'Draw balance · ')+available:'Treasury full · credit held'
      button.disabled||=available===0
      if(paidLanding&&!available)button.hidden=true
    }
    else button.hidden=true

    const selling=home&&!load&&!regional
    el.dataset.stall=String(selling)
    docket.hidden=!selling
    if(!selling){quoted=null;stale=false}
    else if(quoted&&quoted!==quoteKey(v,id,route)){quoted=null;stale=true}
    const changed=stale?'Quote changed. Review a route before booking.':''
    if(changeNotice.textContent!==changed)changeNotice.textContent=changed
    el.dataset.quoted=String(Boolean(quoted))
    discard.hidden=!selling||!quoted
    signature.hidden=button.hidden&&discard.hidden
    button.removeAttribute('aria-label')
    button.classList.remove('salt-confirm')
    if(selling){
      stations.hidden=Boolean(quoted||quaySource||dispatchSite)
      const [stock,buyer]=docket.children
      const rack=id==='fennec'?fennecRack(m,v.tide):null
      stock.lastChild.lastChild.textContent=rack?.harvest?rack.label:m.supply[id]+' '+(salt?.unit??'load')+(m.supply[id]===1?'':'s')
      stock.title=m.supply[id]+' loads of '+(salt?.label??'rose salt')+' available at '+selected.name
      buyer.lastChild.lastChild.textContent='Bid now · '+price
      buyer.title=(salt?.trade?'Contract ceiling '+salt.trade.bidLimit+' credits. ':'')+'Galehaven currently offers '+price+' trade credits per load. Payment uses the bid and available credit space at delivery.'
      for(const [way,b] of lanes){
        const arrival=m.courses[way],course=ochre.courses[way]
        const crossing=ochre.nodes[way==='ridge'?'pass':'slip'].name
        const delay=arrival.towpath?'Towpath +'+arrival.held:
          way==='barge'?'By sea':arrival.held?'Dust +'+arrival.held:'No delay'
        b.lastChild.textContent=crossing+'\nT'+arrival.tide+' · '+delay
        const wait=arrival.held+(arrival.held===1?' tide':' tides')
        const reason=arrival.towpath?'Towpath delays unloading by '+wait:
          way==='ridge'?(arrival.held?'Dust delays this crossing by '+wait:'No dust delay at crossing'):'Transfer from cart to barge'
        b.setAttribute('aria-label',course.name+' · T'+arrival.tide+' · '+crossing+' · '+reason)
      }
      const credit=Math.min(own?.credit??0,m.loadCost),stores=m.loadCost-credit
      const cost=[stores?stores+(stores===1?' store':' stores'):'',credit?credit+(credit===1?' credit':' credits'):''].filter(Boolean).join(' + ')
      const room=creditRoomAfterLoading(own?.credit??0,m.loadCost)
      const ceiling=Math.min(ochre.nodes.market.scarceBid,salt?.trade?.bidLimit??Infinity)
      const space=room<ceiling?' · room for '+room+(room===1?' credit':' credits'):''
      button.classList.add('salt-confirm')
      if(!button.contains(face))button.replaceChildren(seal,face)
      faceLabel.textContent=quoted?(pending?'Confirm replacement':'Confirm booking'):stale?'Quote changed':'Review load'
      costLine.textContent=quoted?cost+' on loading'+space:''
      costLine.hidden=!quoted
      button.setAttribute('aria-label',quoted?(pending?'Confirm replacement':'Confirm')+' · '+cost+' if loaded':
        stale?'Quote changed. Review current terms':'Review '+(salt?.label??'salt')+' loading quote')
      button.title=quoted?ochre.courses[route].name+' to Galehaven, expected tide '+m.courses[route].tide+'. Charged only when loaded. The bid can change before sale.':'Review the current load and route before filing.'
      if(quoted){
        if(space)button.title+=' After loading, your account has room for '+room+(room===1?' credit.':' credits.')
        button.setAttribute('aria-description',button.title)
      }
      else button.removeAttribute('aria-description')
      if(dispatchSite){
        fee.textContent=cost+' to load'
        explore.setAttribute('aria-label','Explore '+selected.name+' yard')
        instruction.firstChild.nodeValue=quoted?'Review passage':stale?'Terms changed':'Choose passage'
      }
      if(quaySource||dispatchSite){
        buyer.lastChild.lastChild.textContent='Spot bid · '+price
        for(const [way,b] of lanes)b.setAttribute('aria-pressed',String(Boolean(quoted)&&route===way))
        if(!quoted){button.hidden=true;signature.hidden=true}
        else costLine.textContent=cost+' to load'+(space||' · paid at sale')
      }
    }else{
      button.title='';button.removeAttribute('aria-description')
      for(const [,b] of lanes)b.removeAttribute('aria-label')
    }
  }
  return {update:sync,openDispatch(){
    if(ochre.nodes[site]?.role!=='producer'||lastView?.me?.order)return
    dispatchSite=site;quoted=null;stale=false;sync(lastView,site);onCourse?.()
  },review:()=>review(route),discard:()=>{quoted=null;stale=false;quaySource=null;dispatchSite=null;ticket.close()},get course(){return route},chooseCourse(key){if(ochre.courses[key])route=key}}
}

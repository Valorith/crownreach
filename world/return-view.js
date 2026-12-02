import {alderBearing} from '/foothold.js'
import {greatSites as tiles} from '/geography.js'
const $=id=>document.getElementById(id)
const name=id=>tiles[id]?.name.split(' · ')[0] ?? 'the coast'
const list=ids=>ids.slice(0,3).map(name).join(', ')+(ids.length>3?' and '+(ids.length-3)+' more':'')
const label=a=>a.kind==='policy'?a.goal:a.goal+' · '+name(a.tile)
export function showDispatch(v) {
  const report=v.homecoming, charter=v.me?.mooring!=null
  const visible=Boolean(report || (charter && v.me.supplied.length===0))
  $('return-panel').hidden=!visible
  document.body.classList.toggle('has-return',Boolean(report))
  if(visible && charter && v.me.seat!==0)$('coast-report').hidden=true
  if(!visible)return
  $('return-title').textContent=report?'While you were away · '+report.elapsed+(report.elapsed===1?' tide':' tides'):'Your free-port charter'
  $('ack-return').hidden=!report
  const lines=[]
  if(report){
    const approach=alderBearing(v)
    if(approach)lines.push(approach.label+'. '+approach.detail+'.')
    if(report.handedBack?.length)lines.push(list(report.handedBack)+' returned to common use.')
    if(report.lost.length)lines.push('Lost '+list(report.lost)+'.')
    if(report.gained.length)lines.push('Gained '+list(report.gained)+'.')
    if(report.isolated.length)lines.push('Cut off: '+list(report.isolated)+'.')
    if(report.restored.length)lines.push('Supply restored to '+list(report.restored)+'.')
    if(!approach&&!report.handedBack?.length&&!report.lost.length&&!report.gained.length&&!report.isolated.length&&!report.restored.length)
      lines.push('Your holdings and supply links are as you left them.')
    const receipt=report.delivery
    if(receipt){
      const result=receipt.sale==null?receipt.label:(v.interregions?.itemEdition?.items[receipt.good??'salt']?.label??'Salt')+' sold for '+receipt.sale+(receipt.sale===1?' credit':' credits')
      lines.push(result+' on tide '+receipt.tide+'.')
    }
    if(report.ferryService)lines.push('Your public ferry load was accepted on tide '+report.ferryService+'.')
    if(report.ferry)lines.push('Alder Ferry '+(report.ferry.kind==='ferry-open'?'reopened':'washed out')+' on tide '+report.ferry.tide+'.')
    lines.push(report.seals+' service seals earned.')
    const event=report.battles.at(-1)
    $('return-battle').textContent=event?'Tide '+event.tide+' · '+v.kingdoms[event.raider].name+' raided '+name(event.tile)+'. '+v.kingdoms[event.winner].name+' held it at settlement.':''
  }else{
    if(v.queue && v.me.order)lines.push('Destination: '+tiles[v.me.order.to].name+'. Your stores stay in the treasury until departure. Replotting at this quay keeps your place.')
    else lines.push('Based at '+name(v.me.home)+'. A paid landing establishes your first holding. This quay can send one shared departure each tide.')
    $('return-battle').textContent=v.queue?'Departure queue · '+v.queue:'Unfiled charters reserve no departure.'
  }
  $('return-summary').textContent=lines.join(' ')
  $('return-actions').replaceChildren(...v.nextMoves.map((a,i)=>{
    const button=document.createElement('button')
    button.type='button';button.dataset.returnIndex=i
    button.textContent=(i+1)+'　'+label(a)
    if(a.kind==='sail'){
      const r=v.routes.find(r=>r.to===a.tile)
      button.textContent+=' · '+(r.fee+a.effort)+' stores'
    }
    return button
  }))
}
export function returnPins(v) {
  if($('return-panel').hidden)return ''
  return v.nextMoves.map((a,i)=>{
    const [x,y]=tiles[a.tile].xy
    const dx=i && a.tile===v.nextMoves[0].tile?13:-12
    return '<g class="return-pin" role="button" tabindex="0" aria-label="'+label(a)+'" data-return-index="'+i+'" transform="translate('+(x+dx)+' '+(y-14)+')"><circle class="pin-hit" r="15"/><circle r="9"/><text y="3.8">'+(i+1)+'</text></g>'
  }).join('')
}
export function ports(v) {
  const choices=!v.me && v.entrance?v.entrance.ports:v.moorings??[]
  const landing=$('landfall')
  const change=$('shift-port')
  $('landfall-field').hidden=Boolean(v.me)||!choices.length||Boolean(v.entrance && !$('merchant-path').checked)
  $('relocate').hidden=!(v.me?.mooring!=null && choices.length)
  const select=v.me?change:landing
  const previous=select.value
  const available=choices.filter(p=>p.home!==v.me?.mooring)
  select.replaceChildren(...available.map(p=>new Option(name(p.home)+' · '+p.open+' open · '+p.waiting+' queued',p.home)))
  if(available.some(p=>String(p.home)===previous))select.value=previous
  $('confirm-moor').disabled=!available.length || v.me?.shifted===v.tide || v.me?.stores<1
}

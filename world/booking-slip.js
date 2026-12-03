import {bookingTerms} from './booking-terms.js'
import {lastDelivery} from './freight-receipts.js'
import {markSvg} from './item-marks.js'
import {sign} from './regional-instrument.js'

// One local review per desk. A seal carries the reviewed tide back to the authoritative order endpoint.
export function bookingSlip(el,{readChart,file,reload,planArt}){
  const panel=document.createElement('section')
  panel.className='regional-booking';panel.hidden=true;panel.setAttribute('aria-label','Review booking')
  panel.innerHTML='<div class="booking-head"><i></i><div><b></b><small></small></div></div><strong></strong><p></p><p class="booking-change" role="status"></p><div class="booking-tools"><button type="button" class="booking-confirm"></button><button type="button" class="booking-back" aria-label="Back to route choices"></button></div>'
  const receipt=document.createElement('details')
  receipt.className='regional-receipt';receipt.hidden=true
  receipt.innerHTML='<summary></summary><span></span>';el.append(panel,receipt)
  const [head,route,result,message,tools]=panel.children,[confirm,back]=tools.children
  confirm.innerHTML=sign('seal')+'<span><b></b><small></small></span>';back.innerHTML=sign('back')+'<span>Review choices</span>'
  let current=null,site=null
  function close(focus=false){
    const origin=current?.origin,fallback=current?.fallback;current=null;panel.hidden=true;delete el.dataset.reviewing
    if(!focus)return
    if(origin?.getClientRects().length&&!origin.disabled){
      origin.focus({preventScroll:true})
      return
    }
    const target=typeof fallback==='function'?fallback():fallback
    target?.focus({preventScroll:true})
  }
  function changed(){
    if(!current)return
    current.expired=true
    back.setAttribute('aria-label','Review choices')
    if(panel.contains(document.activeElement))back.focus({preventScroll:true})
    panel.dataset.expired='true';confirm.disabled=true
    message.textContent='Terms changed. Review the route again.'
  }
  function sync(v,id){
    if(site!==id)close()
    site=id
    const own=v.interregions?.own
    const paid=lastDelivery(own,id)
    receipt.hidden=!paid
    if(paid){
      const winter=paid.at==='loft'||paid.at==='fennec',item=v.interregions.itemEdition?.items[winter?'pitch':'raincord']
      const amount=paid.amount??2*paid.coils
      const summary=receipt.firstChild,icon=item?.icon??(winter?'resin':'coil')
      if(summary.firstElementChild?.dataset.mark!==icon)summary.innerHTML=markSvg(icon)+'<span></span>'
      summary.lastChild.textContent='Your sale · +'+amount+' cr · T'+paid.tide
      receipt.lastChild.textContent=(item?.label??(winter?'Rimepine pitch':'Crownleaf hawser'))+' · +'+amount+(amount===1?' credit':' credits')
    }
    if(current&&!current.filing&&!current.expired&&current.signature!==JSON.stringify(bookingTerms(v,current.cmd)))changed()
  }
  function review(v,cmd,origin,fallback){
    const quote=bookingTerms(v,cmd)
    if(!quote?.available)return
    current={cmd,origin,fallback,signature:JSON.stringify(quote),quote}
    panel.hidden=false;el.dataset.reviewing='true'
    const drawing=planArt?.(cmd)
    head.firstChild.innerHTML=drawing??markSvg(quote.mark);head.querySelector('b').textContent=drawing?'Plan · '+quote.name:quote.name
    head.querySelector('small').textContent=quote.stock;route.textContent=quote.route;result.textContent=quote.result
    const confirmLabel=quote.prior?'Confirm replacement':cmd.type==='well-build'?'Confirm build':cmd.type==='winter-transfer'?'Confirm transfer':'Confirm booking'
    confirm.querySelector('b').textContent=confirmLabel
    confirm.querySelector('small').textContent=quote.cost
    confirm.setAttribute('aria-label',confirmLabel+' · '+quote.cost)
    delete panel.dataset.expired;back.setAttribute('aria-label','Back to route choices')
    message.textContent='';confirm.disabled=false;confirm.removeAttribute('aria-disabled');confirm.focus({preventScroll:true})
  }
  back.onclick=()=>close(true)
  panel.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true)}}
  confirm.onclick=async()=>{
    const ticket=current
    if(!ticket||ticket.expired||ticket.busy)return
    ticket.busy=true;confirm.setAttribute('aria-disabled','true')
    try{
      const fresh=await readChart()
      if(current!==ticket||ticket.expired||!panel.getClientRects().length)return
      if(ticket.signature!==JSON.stringify(bookingTerms(fresh,ticket.cmd))){
        changed();await reload();return
      }
      ticket.filing=true
      await file(ticket.cmd,ticket.quote.tide,ticket.quote.policy)
      if(current===ticket)close(true)
    }catch(error){
      if(current===ticket){
        changed()
        message.textContent=ticket.filing?error.message:'Could not verify these terms. No order was sent.'
        await reload()
      }
    }finally{ticket.busy=false;if(current===ticket&&!ticket.expired)confirm.removeAttribute('aria-disabled')}
  }
  return {review,sync,close}
}

import {quay} from '/packet-view.js'
import {greatSites as tiles} from '/geography.js'
const $=id=>document.getElementById(id)
export const portName=id=>quay[id]??tiles[id]?.name.split(' · ')[0]??'Harbour'
const drawings={
  load:'<path fill="#ce965c" d="M3 9 12 4l9 5v10l-9 4-9-4z"/><path fill="#f1c985" d="m3 9 9-5 9 5-9 5z"/><path d="M12 14v8m-5-11 9-5"/>',
  outside:'<path fill="#f6dfa8" d="M11 3 5 14l6-2zm2 1 7 9-7-1z"/><path fill="#92623f" d="M2 16h20l-5 5H6z"/>',
  sheltered:'<path fill="#c59a6f" d="M4 11h16v4H4zM6 15h2v6H6zm10 0h2v6h-2z"/><path d="M3 10c5 1 5-5 9-5s5 4 9 3"/>',
  meridian:'<path fill="#d3aa70" d="m7 20 2-11h6l2 11z"/><path fill="#f3ce68" d="M8 6h8v4H8z"/><path fill="#58847d" d="m7 6 5-4 5 4z"/><path d="M4 21h16"/>',
  slate:'<path fill="#739379" d="M4 17 12 5l8 12z"/><path fill="#d7b783" d="M8 18v-7l4-3 4 3v7z"/><path d="M3 20h18m-9-3v-4"/>',
  seal:'<path fill="#ac684c" d="m7 13-2 9 5-3 3 2 2-8z"/><path fill="#d4a653" d="m12 2 3 2 3 1 1 4-1 3-3 3-4 1-4-2-2-4 1-4 3-2z"/><path d="m9 9 2 2 4-4"/>',
  tick:'<path fill="none" d="m4 12 5 5L20 6"/>',clock:'<circle fill="#ead5a3" cx="12" cy="12" r="8"/><path d="M12 6v6l4 2"/>',
  track:'<circle cx="12" cy="12" r="7" fill="none"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/>',wait:'<path d="M2 10q3-4 6 0t6 0 7 0m-19 5q3-4 6 0t6 0 7 0"/>'
}
export const stamp=s=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">'+drawings[s]+'</svg>'
export const packetUnit=name=>['Harbour cutter','Relief packet','Packet caravan','Packet landing','Receiving quay'].includes(name)
export function manifest({submit,paint,plot,selectPort}){
  const holder=$('packet-instrument'),rows=$('packet-choices'),courses=$('packet-lanes')
  let port=null,source=null,course='outside',signature='',chord=null
  const receiptTokens=Array.from($('deck-packet-receipt').children)
  for(const [index,glyph] of ['load','seal'].entries())receiptTokens[index].innerHTML=stamp(glyph)+'<b></b>'
  const choice=(name,glyph,text,value,pressed,small='')=>{
    const b=document.createElement('button');b.type='button';b.value=value;b.setAttribute('aria-label',name);b.title=name
    b.setAttribute('aria-pressed',String(pressed));b.innerHTML=stamp(glyph)+'<b></b>'+(small?'<small></small>':'')
    b.querySelector('b').textContent=text;if(small)b.querySelector('small').textContent=small;return b
  }
  rows.onclick=e=>{const b=e.target.closest('button');if(!b)return;port=Number(b.value);source=null;course='outside';paint()}
  courses.onclick=e=>{const b=e.target.closest('button');if(!b)return;course=b.value;paint()}
  $('packet-freight-origin').onchange=e=>{source=Number(e.target.value);paint()}
  $('packet-watch').innerHTML=stamp('meridian')
  $('packet-track').innerHTML=stamp('track')
  $('packet-track').onclick=()=>{if(chord)plot(chord)}
  function update(v,object,id,action){
    holder.hidden=true;chord=null
    if(!packetUnit(object)||!v.me||!v.relief||v.interregions?.own?.cargo)return false
    const {quotes,cargo,receipt}=v.relief,order=v.me.order
    const lookout=object==='Receiving quay'&&!cargo&&!order&&receipt?.tide!==v.tide&&
      !quotes.some(q=>q.port===id)&&v.relief.fronts?.some(f=>f.port===id)
    if(lookout){
      const front=v.relief.fronts.find(f=>f.port===id)
      const offer=quotes.filter(q=>!q.barred).sort((a,b)=>a.arrival-b.arrival)[0]
      holder.hidden=false;holder.classList.remove('paid');signature=''
      for(const el of [rows,courses,$('packet-freight-origin'),$('packet-track'),$('packet-watch'),$('deck-packet-receipt'),$('deck-detail'),$('deck-effort')])el.hidden=true
      $('deck-name').textContent=portName(id)
      $('deck-caption').textContent='Coastal relief'
      $('packet-freight-route').textContent='Storm forecast T'+front.tide+' · no sailing here'
      $('packet-freight-terms').textContent=offer?'Open commission at '+portName(offer.port):'A shortfall can open a commission. Check Bearings after the tide.'
      if(offer)action('Inspect '+portName(offer.port),'scope',()=>selectPort(offer.port,'Receiving quay',offer))
      else action('',null,null)
      return true
    }
    if(!cargo && !quotes.length && order?.type!=='packet' && !(receipt?.tide===v.tide&&['delivered','unfilled','cargo landed'].includes(receipt.result)))return false
    holder.hidden=false
    const filed=order?.type==='packet'?order:null
    const paid=!cargo && !filed && receipt?.result==='delivered' && receipt.tide===v.tide
    const waiting=Boolean(cargo||filed||paid)
    const calls=[...new Map(quotes.map(q=>[q.port,q])).values()]
    const desired=port??(object==='Receiving quay'?id:null)
    const qPort=calls.some(c=>c.port===desired)?desired:calls[0]?.port
    const atPort=quotes.filter(q=>q.port===qPort)
    const depots=[...new Set(atPort.map(q=>q.from))]
    const from=depots.includes(source)?source:depots[0]
    const pair=atPort.filter(q=>q.from===from)
    const q=filed?quotes.find(q=>q.call===filed.call&&q.from===filed.from&&q.course===filed.course):pair.find(q=>q.course===course)??pair[0]
    const slip=paid?null:cargo??q
    chord=slip
    const destination=paid?receipt.tile:slip?.port??qPort
    const heading=cargo?'Relief packet':filed?'Sailing filed':paid?'Cargo received':'Packet charter'
    $('deck-packet-receipt').hidden=!paid;holder.classList.toggle('paid',Boolean(paid))
    if(paid){
      receiptTokens[0].lastChild.textContent='+'+receipt.credited+' stores'
      receiptTokens[1].lastChild.textContent='+'+receipt.standing+' standing'
    }
    $('deck-caption').textContent=paid?'Received · Tide '+receipt.tide:heading
    $('deck-name').textContent=waiting?portName(destination):'Relief sailings'
    $('deck-detail').hidden=true;$('deck-effort').hidden=true
    rows.hidden=waiting||!calls.length;courses.hidden=waiting||!pair.length
    const originSelect=$('packet-freight-origin');originSelect.hidden=waiting||depots.length<2
    const sig=JSON.stringify([waiting,qPort,from,calls.map(c=>c.port),depots,pair.map(c=>[c.course,c.arrival,c.wait]),q?.course])
    if(signature!==sig){
      signature=sig
      const focus=document.activeElement,root=focus?.parentNode,value=focus?.value
      rows.replaceChildren(...calls.map(c=>choice('Deliver to '+portName(c.port),c.sponsor===3?'meridian':'slate',portName(c.port),c.port,c.port===qPort)))
      courses.replaceChildren(...pair.map(c=>choice(c.course==='outside'?'Choose outer waters':'Choose sheltered course',c.course,c.course==='outside'?'Outer':'Sheltered',c.course,c===q,'T'+c.arrival+(c.wait?' · '+c.wait+' held':''))))
      originSelect.replaceChildren(...depots.map(n=>new Option(portName(n),String(n))));originSelect.value=String(from)
      if([rows,courses].includes(root))Array.from(root.children).find(b=>b.value===value)?.focus({preventScroll:true})
    }
    const route=$('packet-freight-route')
    route.textContent=paid?'Tide '+receipt.tide+' · '+receipt.credited+' stores received':cargo?'At '+portName(cargo.at):
      q?portName(q.from)+' → '+portName(q.port):'Commission closed'
    const terms=$('packet-freight-terms')
    const obstruction=receipt?.tide===v.tide?{swell:'Waiting for the swell',washout:'Ferry washed out','camp held':'Blockade at the landing'}[receipt.result]:null
    if(cargo)terms.textContent=(obstruction??(cargo.legs[0]?.wait?'Holding for '+cargo.legs[0].wait+' tide(s)':'Under way'))+' · Due T'+cargo.arrival
    else if(filed)terms.textContent='Berth settles on tide '+(v.tide+1)
    else if(paid)terms.textContent='0 trade credits'+(v.me.mooring!=null&&!v.owners.includes(v.me.seat)&&v.relief.standing===receipt.standing&&receipt.standing>0?' · bonded storage open':'')
    else terms.textContent=receipt?.tide===v.tide && receipt.result==='unfilled'?'Berth taken · stores retained':receipt?.tide===v.tide && receipt.result==='cargo landed'?'Blockade · cargo unloaded unpaid':q?(q.barred?'Blockaded landing · cargo at risk':'1 store to load · ETA T'+q.arrival+' · up to 3 stores + '+q.standing+' standing · 0 credits'):'No open berth'
    const landing=$('packet-watch');landing.hidden=!cargo
    if(cargo){landing.onclick=()=>selectPort(cargo.port,'Receiving quay');landing.innerHTML=stamp(cargo.sponsor===3?'meridian':'slate')}
    const watch=$('packet-track');watch.hidden=!slip
    watch.title=watch.getAttribute('aria-label')
    if(filed)action('Withdraw sailing','x',()=>submit(null))
    else if(cargo)action('Locate cargo','scope',()=>selectPort(cargo.at,'Relief packet'))
    else if(paid)action('',null,null)
    else if(q){
      const command={type:'packet',call:q.call,from:q.from,course:q.course}
      action(order?'Replace order · file sailing':'File sailing · 1 store','ship',()=>submit(command))
    }else action('',null,null)
    return true
  }
  return {update,reset:(target=null,quote=null)=>{port=target;source=quote?.from??null;course=quote?.course??'outside';signature='';holder.hidden=true;chord=null},
    route:()=>chord}
}

import {ochre} from '/regional-catalog.js'
import {markSvg} from '/item-marks.js'

// The ferry ticket reads the same public board and personal account as the regional desks.
export function crestTicket(box,{saltIcon,ropeIcon,visit}){
  box.classList.add('crest-ticket')
  box.setAttribute('aria-label','Compare work at the flood crest')
  function entry(title,icon){
    const button=document.createElement('button')
    button.type='button'
    button.innerHTML=icon+'<span><b></b><small></small></span><i aria-hidden="true">›</i>'
    button.querySelector('b').textContent=title
    box.append(button)
    return button
  }
  const salt=entry('Rose salt',saltIcon),rope=entry('Ferry hawser',ropeIcon)
  const saltNote=salt.querySelector('small'),ropeNote=rope.querySelector('small')
  const footer=document.createElement('p')
  box.append(footer)
  let saltSite,ropeSite
  salt.onclick=()=>visit(saltSite)
  rope.onclick=()=>visit(ropeSite)
  return function update(v,visible){
    const f=v.freshet,a=v.interregions,m=a?.regions.find(r=>r.id==='ochre')
    box.hidden=!(visible&&f&&m&&a.jungle&&v.me&&a.own)
    if(box.hidden)return
    const credit=a.own.credit,fromWallet=Math.min(m.loadCost,credit),fromStores=m.loadCost-fromWallet
    saltSite=Object.keys(m.supply).sort((x,y)=>m.supply[y]-m.supply[x])[0]
    const offer=m.offers?.[saltSite],price=offer?.price??m.price
    const item=a.itemEdition?.items[offer?.good??'salt']
    if(item&&salt.dataset.good!==item.id){
      salt.firstElementChild.outerHTML=markSvg(item.icon);salt.dataset.good=item.id
      salt.querySelector('b').textContent=item.label
    }
    const hawser=a.itemEdition?.items.raincord
    if(hawser&&rope.dataset.mark!==hawser.icon){
      rope.firstElementChild.outerHTML=markSvg(hawser.icon);rope.dataset.mark=hawser.icon
      rope.querySelector('b').textContent=hawser.label
    }
    const space=8-credit+fromWallet
    const bid='bid now '+price+' cr'+(space<price?' (wallet fits '+space+')':'')
    const cost=[fromWallet&&fromWallet+' cr',fromStores&&fromStores+(fromStores===1?' store':' stores')].filter(Boolean).join(' + ')
    let term='Load '+cost+' · '+bid
    if(a.own.cargo||v.me.cargo)term='Hold occupied · '+bid
    else if(!m.supply[saltSite])term='Pans empty · '+bid
    else if(v.me.stores<fromStores)term='Need '+cost+' · '+bid
    else if(m.stock>=(m.capacity??ochre.nodes.market.capacity)||m.price===0)term='Buyer waiting · load '+cost
    saltNote.textContent=term
    const inbound=a.own.cargo?.region==='rainward'?a.own.cargo:null
    ropeSite=f.loads||a.jungle.rack?'winch':inbound?.at??a.own.braid?.site??'loom'
    ropeNote.textContent=f.loads===f.required?'Lift complete · opens T'+f.opens:
      !f.canFile?'Works closed · opens T'+f.opens:
      f.loads?'One timber load needed · '+f.price+' stores':
      !f.rigReady?(inbound?'Your rope is en route':a.own.braid?'Your rope is at the loom':'None staged · commission from 1 store'):
      '1 public hawser + '+(f.price+1)+' stores · 0 cr'
    if(f.canFile&&f.loads)ropeSite='timber'
    const opening=f.canFile&&(f.rigReady||f.loads)?'With repairs T'+f.earliest+' · unassisted T'+f.opens:
      'Crossing '+(v.tide>=f.opens?'open':'opens T'+f.opens)
    footer.textContent=opening+' · Supply and relief packets for all captains.'
    salt.title='Inspect salt routes. Your clearing price is set on delivery.'
    rope.title='Inspect ferry work. Timber and hawser service pay no credits.'
  }
}

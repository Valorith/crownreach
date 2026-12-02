import {markSvg as sign} from '/item-marks.js'
import {ochre} from '/regional-catalog.js'
const ledger=document.querySelector('#edition-ledger'),list=ledger.querySelector('div')
ledger.addEventListener('toggle',async()=>{
  if(!ledger.open)return
  try{
    const response=await fetch('/state'),world=await response.json(),release=world.interregions?.itemEdition
    if(!release){list.textContent='This coast uses its original goods and buildings.';return}
    const rows=document.createDocumentFragment()
    for(const item of Object.values(release.items)){
      const row=document.createElement('p'),stamp=document.createElement('span'),name=document.createElement('strong')
      row.dataset.itemId=item.id;stamp.innerHTML=sign(item.icon);stamp.firstChild.setAttribute('width','25');stamp.firstChild.setAttribute('height','25')
      name.textContent=item.label
      const held=world.interregions.own?.cargo
      const amount=held?.good===item.id?' · '+(held.coils??1)+' aboard':''
      row.append(stamp,' ',name,' · '+(item.type==='structure'?item.footprint+' tile, '+item.stages.length+' build stage'+(item.stages.length>1?'s':''):item.unit)+amount)
      if(item.site)row.append(' · Amber Dye Gardens · one public rack per stage')
      if(item.trade)row.append(' · '+ochre.nodes[item.trade.supplier].name+' → '+ochre.nodes[item.trade.outlet].name+' · up to '+item.trade.bidLimit+' credits')
      rows.append(row)
    }
    const caption=document.createElement('small');caption.textContent='Pinned edition '+release.edition
    list.replaceChildren(caption,rows)
  }catch{list.textContent='Cannot read the register. Close and reopen to retry.'}
})

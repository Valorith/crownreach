import {ochre,producers} from '/regional-catalog.js'
const draw={
 salt:'<path fill="#f4c9ae" d="m2 18 5-10 5 3 4-8 6 15-10 4z"/><path d="m7 8 2 9 7-14m-4 19 3-11"/>',
 cart:'<path fill="#b48a55" d="M3 8h13l2 7H5z"/><circle cx="7" cy="18" r="2"/><circle cx="16" cy="18" r="2"/><path d="m17 11 5-4"/>',
 barge:'<path fill="#a76d4e" d="M2 15h20l-5 6H6z"/><path fill="#ebdbaf" d="M11 4v9H4z"/>',
 mesa:'<path fill="#c08767" d="m2 19 4-8 2-8h7l2 8 5 8z"/><path d="M6 11h10M4 16h15"/>',
 fish:'<path fill="#86a599" d="M2 12q7-10 15-2l5-4-1 12-4-4q-8 8-15-2z"/><circle cx="7" cy="11" r="1"/>'
}
export const sign=key=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">'+draw[key]+'</svg>'
export function regionalDesk(el,{file,pick,plot}){
  el.innerHTML='<div class="march-stations"></div><div class="march-courses"></div><p class="march-terms"></p><p class="march-moving"></p><button class="march-file" type="button"></button>'
  const stations=el.children[0],courses=el.children[1],terms=el.children[2],moving=el.children[3],button=el.children[4]
  let route='ridge',order=null,running=false
  const add=(parent,name,symbol,fn)=>{
    const b=document.createElement('button');b.type='button';b.innerHTML=sign(symbol)+'<span></span>';b.lastChild.textContent=name;b.title=name;b.onclick=fn;parent.append(b);return b
  }
  let lastView,lastKey
  const nav=[...producers(ochre),'market'].map(id=>[id,add(stations,ochre.nodes[id].name,id==='market'?'fish':'salt',()=>pick(id))])
  const lanes=Object.entries(ochre.courses).map(([id,c])=>[id,add(courses,c.name,id==='ridge'?'cart':'barge',()=>{route=id;update(lastView,lastKey)})])
  button.onclick=async()=>{if(running||button.disabled)return;running=true;button.disabled=true
    let failure
    try{await file(order)}catch(e){failure=e.message}finally{running=false;button.disabled=false;if(lastView)update(lastView,lastKey);if(failure)moving.textContent=failure}}
  function update(v,id){
    lastView=v;lastKey=id
    const m=v.interregions?.regions.find(r=>r.id===ochre.id);if(!m)return
    const {own}=v.interregions,load=own?.cargo,r=own?.receipt,selected=ochre.nodes[id],home=selected.role==='producer'
    const pending=v.me?.order,regional=pending?.type==='regional-load' || pending?.type==='trade-draw'
    for(const [key,b] of nav){b.setAttribute('aria-pressed',String(key===id));b.setAttribute('aria-label','Visit '+ochre.nodes[key].name)}
    for(const [key,b] of lanes){b.setAttribute('aria-pressed',String(key===route));b.lastChild.textContent=ochre.courses[key].name+' · T'+m.courses[key].tide}
    courses.hidden=!home||Boolean(load||regional)
    const now=load?load.course:regional?pending.course:route
    plot(load?.source??(regional?pending.source:home?id:null),now)
    const eta=m.courses[route]
    terms.textContent=home?m.supply[id]+(m.supply[id]===1?' load':' loads')+' · 2 to buy · coast bids '+m.price:selected.role==='buyer'?m.stock+'/4 salt · bids '+m.price+' · '+m.cured+' fish lots cured':selected.role==='pass'?'Dust closes the ridge on tide '+m.nextDust:'The well road leads to the coastal barge.'
    moving.textContent=load?(r?.result==='waiting'?({yard:'Waiting for rack space',purse:'Waiting for the buyer’s purse',account:'Draw your balance to unload'}[r.reason]):(r?.result==='held'?'Dust hold · ':'Cargo at ')+ochre.nodes[load.at].name):
      regional?'Filed for tide '+(v.tide+1):r?.result==='sold'?'Sold for '+r.amount+' · account '+own.credit:
      r?.result==='unfilled'?'Another caravan took the load · no charge':r?.result==='drawn'?'Drew '+r.amount+' stores':
      home?(route==='ridge'?(eta.held?eta.held+' tides held by dust':'Pass open at crossing'):'Cistern stops · final leg by barge'):'Rose salt preserves the fish catch.'
    button.hidden=false;button.disabled=running||!v.me
    if(regional){order=null;button.textContent='Withdraw order'}
    else if(load&&!(id==='market'&&own.credit)){button.hidden=true}
    else if(home){order={type:'regional-load',region:ochre.id,source:id,course:route};button.textContent=(pending?'Replace order':'Load rose salt')+' · 2';button.disabled||=!m.supply[id]||Boolean(v.me?.cargo)||(v.me?.stores??0)+(own?.credit??0)<2}
    else if(id==='market'&&own?.credit){
      const available=Math.min(v.interregions.drawRoom,own.credit)
      order={type:'trade-draw',region:ochre.id}
      button.textContent=available?(pending?'Replace order · draw ':'Draw balance · ')+available:'Treasury full · credit held'
      button.disabled||=available===0
    }
    else button.hidden=true
  }
  return {update}
}

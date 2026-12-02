// A spring tide coincides with the Alder watershed surge once per 36 tides.
const firstCrest=15, cycle=36, closure=5, notice=3, required=2, price=2
const enabled=w=>w?.coast?.revision>=4 && Boolean(w.relief)
const crestBefore=tide=>firstCrest+cycle*Math.floor((tide-firstCrest)/cycle)
function account(w,crest){
  return w.ferryWorks?.crest===crest?w.ferryWorks:null
}
export function ferryClosed(w,tide){
  if(!enabled(w))return false
  const crest=crestBefore(tide)
  return crest>=firstCrest && tide<(account(w,crest)?.opens??crest+closure)
}
export function freshetView(w){
  if(!enabled(w))return null
  const crest=crestBefore(w.tide+notice)
  if(crest<firstCrest || w.tide>crest+closure)return null
  const works=account(w,crest),loads=works?.loads??0,opens=works?.opens??crest+closure
  if(w.tide>opens)return null
  return {...(w.interregions?.jungle?{rigReady:loads===0&&w.interregions.jungle.rack>0}:{}),crest,opens,loads,required,price,closed:ferryClosed(w,w.tide+1),
    canFile:loads<required && w.tide+2<opens,
    earliest:Math.max(crest+1,w.tide+2)}
}
// The last completed public repair remains legible after the forecast panel expires.
export function ferryOpening(w){
  const works=w.ferryWorks
  if(!enabled(w)||!works||works.loads!==required||works.opens>w.tide||crestBefore(w.tide)!==works.crest)return null
  const early=works.crest+closure-works.opens
  return early>0?{crest:works.crest,tide:works.opens,early}:null
}
export function worksOrder(w,k,cmd){
  const view=freshetView(w)
  if(Object.hasOwn(cmd,'rig')&&(cmd.rig!==true||!view?.rigReady||k.stores<price+1))throw Error('A twin lift needs a delivered hawser, two open timber positions and three stores.')
  if(!view?.canFile || cmd.crest!==view.crest || k.stores<price ||
      Object.keys(cmd).some(key=>!['type','crest','rig'].includes(key)))throw Error('Choose the current ferry works with two stores before the water recedes.')
  return {type:'timber',crest:view.crest,...(cmd.rig?{rig:true}:{})}
}
export function settleFerry(w,seats,tide,events){
  if(!enabled(w))return
  const view=freshetView(w)
  if(!view)return
  if(tide===view.crest)events.push({kind:'ferry-flood',tile:58,tide})
  if(tide===view.opens)events.push({kind:'ferry-open',tile:58,tide})
  const filers=seats.filter(k=>k.order?.type==='timber')
  // When there are surplus tenders, rotate priority. Only accepted loads cost stores.
  const offset=filers.length?tide%filers.length:0
  for(const k of [...filers.slice(offset),...filers.slice(0,offset)]){
    const cmd=k.order;k.order=null
    const current=freshetView(w)
    const accepted=current.canFile && cmd.crest===current.crest && k.stores>=price
    k.ferryReceipt={tide,crest:view.crest,accepted}
    if(!accepted)continue
    const twin=cmd.rig&&current.rigReady&&k.stores>=price+1
    if(twin){w.interregions.jungle.rack--;w.interregions.jungle.used++;k.ferryReceipt.rig=true}
    k.stores-=twin?price+1:price
    const loads=current.loads+(twin?2:1)
    w.ferryWorks={crest:view.crest,loads,opens:loads===required?current.earliest:view.opens}
    events.push({kind:'ferry-timber',tile:58,seat:k.seat,loads,opens:w.ferryWorks.opens})
  }
}

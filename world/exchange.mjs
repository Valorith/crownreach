const issuers=[3,4]
export const hasExchange=w=>w.coast?.revision>=6 && Boolean(w.relief)

export function mayUseWarrant(w,k,call){
  const stamp=k.exchange?.stamp
  return hasExchange(w) && issuers.includes(stamp) && issuers.includes(call.sponsor) &&
    stamp!==call.sponsor && !k.cargo && k.stores>=2
}

export function nextBook(w,sponsor){
  return w.relief.exchangeTurns?.[sponsor]==='ordinary'?'warrant':'ordinary'
}

export function takeBerth(w,k,call,underWarrant){
  if(!hasExchange(w))return
  w.relief.exchangeTurns??={}
  w.relief.exchangeTurns[call.sponsor]=underWarrant?'warrant':'ordinary'
  if(underWarrant)k.exchange.stamp=null
}

export function endorse(w,k,sponsor,sealed){
  if(!hasExchange(w) || sealed)return
  k.exchange??={completed:0,stamp:null}
  k.exchange.completed=Math.min(2,k.exchange.completed+1)
  if(k.exchange.completed===2)k.exchange.stamp=sponsor
}

export function exchangeView(w,k){
  if(!hasExchange(w) || !k)return null
  return {completed:k.exchange?.completed??0,stamp:k.exchange?.stamp??null,
    next:Object.fromEntries(issuers.map(s=>[s,nextBook(w,s)]))}
}

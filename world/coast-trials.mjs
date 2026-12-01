import { createCoast, chart, found, routes, setOrders, tick } from './engine.mjs'

export function defenderBook(world,seat,age,style) {
  const info=chart(world,seat)
  const relief=style==='relief' && world.coast.revision>=2
  const candidates=age===0 ? [52] : age===1 ? [58] : age<6 || style==='absent' ? [] :
    relief ? [35,58,36,59,52] : [52,58,36]
  const options=routes(world,seat)
  const route=candidates.map(id=>options.find(r=>r.to===id && r.fee+(r.holding===null?2:3)<=info.me.stores)).find(Boolean)
  const post=relief && age>=6 && info.me.supplied.includes(58) ? 58 : info.me.estate
  return { tide:world.tide, policy:'watch',
    ...(relief && info.me.supplied.includes(post) ? {watchAt:post} : {}),
    order:route ? {to:route.to,effort:route.holding===null?2:3} : null }
}
export function trial({revision=2,style='relief',offset=0,length=22}={}) {
  const w=createCoast(0);w.coast.revision=revision
  for(let i=0;i<offset;i++)tick(w)
  const seat=found(w,'Tern Charter')
  const samples=[]
  for(let age=0;age<length;age++){
    if(age<2 || (age>=6 && style!=='absent'))setOrders(w,seat,defenderBook(w,seat,age,style))
    tick(w)
    const v=chart(w,seat)
    samples.push({tide:w.tide, harbour:w.owners[58]===seat, linked:v.me.supplied.includes(58),
      main:w.owners[52]===seat, relief:w.owners[35]===seat, estate:w.owners[36]===seat, capital:w.owners[0]===seat,
      watch:v.watchPost,stores:v.me.stores,raids:w.journal.at(-1).events.filter(e=>e.kind==='raid'),
      actions:w.journal.at(-1).events.filter(e=>e.kind==='claim')})
  }
  return samples
}
export function measures(samples) {
  const raids=samples.flatMap(s=>s.raids).filter(r=>r.defender===0)
  return { harbourSupplied:samples.filter(s=>s.linked).length,
    isolated:samples.filter(s=>s.harbour&&!s.linked).length,
    estateHeld:samples.filter(s=>s.estate).length,
    raids:raids.length, attackers:[...new Set(raids.map(r=>r.seat))].sort(),
    firstRelief:samples.find(s=>s.linked&&!s.main)?.tide??null,
    closingStores:samples.at(-1).stores }
}

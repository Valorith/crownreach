// Both landings adjoin the sponsoring capital. The outlying approach and the
// landing are contestable hexes. These stretches are terminal branches.
export const camps=[
  {sponsor:3,home:60,primary:65,port:61,approach:66,inland:39,tile:62,region:5},
  {sponsor:4,home:16,primary:108,port:81,approach:70,inland:70,tile:80,region:4}
]
export const campFor=(w,seat)=>w?.coast?.revision>=5 && w.relief && w.kingdoms[seat]?.npc && camps.find(c=>c.sponsor===seat)
export const occupied=(w,c)=>w.owners[c.primary]!=null && w.owners[c.primary]!==c.sponsor
export const campHeld=(w,c)=>w.owners[c.home]===c.sponsor && w.owners[c.port]===c.sponsor
export function barred(w,call,carrier,course,leg=null,at=null){
  if(!call.camp)return false
  const c=campFor(w,call.sponsor),gate=course==='sheltered'?c.inland:c.approach,guard=w.owners[gate]
  const destination=leg && (leg.points[0]===at?leg.points.at(-1):leg.points[0])
  return ((!leg || destination===c.port) && !campHeld(w,c)) ||
    ((!leg || leg.points.includes(gate)) && guard!=null && guard!==c.sponsor && guard!==carrier)
}

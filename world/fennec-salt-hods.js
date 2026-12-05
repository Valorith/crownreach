// Fennec's paired carrying baskets sit in a low saddle. Only the public pan lots fill them.
export function fennecSaltLots(market){
  const count=market?.supply?.fennec
  if(market?.offers && market.offers.fennec?.good!=='salt')return null
  return Number.isInteger(count)&&count>=0&&count<=2?count:null
}

export function drawSaltHods(tri,lots){
  function rings(x,z,sections,colors,edges=8,cap=true){
    const circle=([w,h,d])=>Array.from({length:edges},(_,i)=>{
      const a=-2*Math.PI*i/edges
      return [x+w*Math.cos(a),h,z+d*Math.sin(a)]
    })
    let prev=circle(sections[0])
    for(let k=1;k<sections.length;k++){
      const next=circle(sections[k])
      for(let i=0;i<edges;i++){
        const j=(i+1)%edges
        tri(prev[i],prev[j],next[j],colors[k-1]);tri(prev[i],next[j],next[i],colors[k-1])
      }
      prev=next
    }
    if(cap)for(let i=1;i<edges-1;i++)tri(prev[0],prev[i],prev[i+1],colors.at(-1))
  }
  for(const x of [-.225,.225]){
    rings(x,0,[[.215,0,.16],[.234,.055,.18],[.205,.095,.155]],['#9b6950','#ce9b6d'])
    // Flare, woven rim, then an inset dark floor. The open mouth remains visible when empty.
    rings(x,0,[[.112,.085,.096],[.151,.16,.128],[.185,.294,.162],[.193,.31,.17],
      [.186,.333,.163],[.159,.331,.137],[.105,.15,.086]],['#916344','#c2985f','#90664c','#e4b877','#d8af74','#825c46'])
    rings(x,0,[[.157,.185,.134],[.162,.20,.14]],['#936d4e'],8,false)
  }
  // A solid carry handle above the dividing cheek, with daylight below its grip.
  for(const z of [-.154,.154])rings(0,z,[[.036,.012,.034],[.029,.398,.03]],['#866349'],6)
  rings(0,0,[[.045,.387,.192],[.042,.428,.185]],['#b28759'],8)
  for(let i=0;i<lots;i++){
    const x=i===0?-.225:.225
    rings(x,0,[[.151,.324,.132],[.114,.383,.097],[.052,.427,.044]],['#ddccac','#f6e8ca'],7)
    rings(x-.035,.042,[[.060,.363,.046],[.037,.416,.032],[.017,.44,.018]],['#ebe0be','#fff0cd'],5)
  }
}

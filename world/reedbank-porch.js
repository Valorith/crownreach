// Street furniture attached to the settled ward. The upper gallery keeps the original stone steps.
export function drawWardPorch(triangle,stage){
  if(stage!==1&&stage!==2)return
  const quad=(a,b,c,d,color)=>{triangle(a,b,c,color);triangle(a,c,d,color)}
  // Sections run along X. The top can be pitched and the stone ends are chamfered in plan.
  function slab(x,y,z,w,d,h,bevel,color,edge,fall=0){
    const loop=[[-w/2+bevel,-d/2],[-w/2,-d/2+bevel],[-w/2,d/2-bevel],[-w/2+bevel,d/2],
      [w/2-bevel,d/2],[w/2,d/2-bevel],[w/2,-d/2+bevel],[w/2-bevel,-d/2]]
    const lower=loop.map(([u,v])=>[x+u,y+v*fall,z+v]), upper=lower.map(([u,v,t])=>[u,v+h,t])
    for(let i=0;i<8;i++){
      const j=(i+1)%8
      if(lower[i][0]===lower[j][0]&&lower[i][2]===lower[j][2])continue
      quad(lower[i],lower[j],upper[j],upper[i],edge)
      triangle([x,y+h,z],upper[i],upper[j],color)
    }
  }
  const flag='#c3b59a',ash='#8d8776',oak='#916b4c',end='#b48a5d'
  slab(0,0,.055,.58,.34,.042,.035,flag,ash)
  slab(.012,.042,.01,.51,.27,.048,.028,'#d8c8a7',ash)
  slab(0,.09,-.045,.46,.18,.054,.019,flag,ash)
  // Solid stone cheeks follow the two outer ends of the top step.
  for(const x of [-.25,.25])slab(x,.04,-.025,.078,.225,.12,.014,'#c5ae86','#a39276')
  if(stage===1)return
  const timber=(x,y,z,w,d,h)=>slab(x,y,z,w,d,h,0,end,oak)
  for(const x of [-.265,0,.265]){
    timber(x,.12,-.045,.033,.033,.225)
    timber(x,.286,-.043,.076,.042,.027)
  }
  timber(0,.327,-.045,.63,.043,.027)
  // Keep the middle entrance open; a short bench and turned-back wind screen shelter one end.
  timber(-.172,.175,-.072,.15,.084,.02)
  timber(-.236,.117,-.07,.026,.05,.06)
  timber(-.11,.117,-.07,.026,.05,.06)
  for(const z of [-.115,-.07,-.025])timber(-.266,.20,z,.026,.028,.086)
  const tile=['#557c78','#68908a','#70978c']
  for(let i=0;i<7;i++)
    slab(-.276+i*.092,.363,-.082,.094,.242,.024,.013,tile[i%3],'#456a67',-.25)
  timber(0,.394,-.204,.675,.035,.025)
}

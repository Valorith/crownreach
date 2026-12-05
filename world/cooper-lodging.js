// Reedbank's cooper works downstairs and lives under the dormer. Ground origin, front at +Z.
export function drawCooperLodging(tri){
  const plaster='#edcea0',lime='#f0dec2',oak='#936744',end='#b08b60'
  const tile='#567b73',darkTile='#496862',window='#344f53',stone='#aaa18b'
  const quad=(a,b,c,d,ink)=>{tri(a,b,c,ink);tri(a,c,d,ink)}
  function box(x,y,z,w,h,d,ink){
    const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2,t=y+h
    quad([a,y,e],[b,y,e],[b,t,e],[a,t,e],ink)
    quad([b,y,c],[a,y,c],[a,t,c],[b,t,c],ink)
    quad([b,y,e],[b,y,c],[b,t,c],[b,t,e],ink)
    quad([a,y,c],[a,y,e],[a,t,e],[a,t,c],ink)
    quad([a,t,e],[b,t,e],[b,t,c],[a,t,c],ink)
  }
  // A narrow work bay lies between the two supporting stone walls.
  box(-.36,0,0,.12,.36,.59,stone)
  box(.215,0,0,.12,.36,.59,stone)
  box(-.07,0,-.19,.51,.34,.15,oak)
  box(-.07,.34,0,.74,.075,.63,end)
  box(-.07,.415,-.015,.7,.24,.56,plaster)
  for(const x of [-.36,.005,.222])box(x,.42,.273,.031,.221,.026,oak)
  box(-.19,.46,.271,.107,.137,.029,window)
  const left=-.508,right=.369,near=.354,far=-.388,peak=-.016
  quad([left,.646,near],[right,.646,near],[right,.949,peak],[left,.949,peak],tile)
  quad([right,.646,far],[left,.646,far],[left,.949,peak],[right,.949,peak],darkTile)
  for(const x of [-.42,.28]){
    const face=[[x,.645,-.30],[x,.645,.269],[x,.935,peak]]
    if(x>0)face.reverse()
    tri(...face,plaster)
  }
  // Front-facing dormer breaks the long roofline; its timber face sits under a short cross ridge.
  const dx=.078,dw=.128,front=.328,back=.032
  box(dx,.654,.18,.236,.16,.283,lime)
  box(dx,.674,front-.003,.082,.10,.012,window)
  tri([dx-dw,.807,front],[dx+dw,.807,front],[dx,.978,front],lime)
  quad([dx-dw,.805,front+.018],[dx,.989,front+.018],[dx,.989,back],[dx-dw,.805,back],darkTile)
  quad([dx,.989,front+.018],[dx+dw,.805,front+.018],[dx+dw,.805,back],[dx,.989,back],tile)
  // A low sloping side shed and open wooden hoop identify the original cooper's yard.
  box(.422,0,-.028,.025,.284,.034,oak)
  box(.422,0,.219,.025,.284,.034,oak)
  quad([.263,.409,.264],[.495,.277,.264],[.495,.277,-.102],[.263,.409,-.102],'#ae7654')
  const ring=(i,r)=>[-.07+Math.cos(i*Math.PI/6)*r,.17+Math.sin(i*Math.PI/6)*r,.251]
  for(let i=0;i<12;i++)quad(ring(i,.15),ring(i+1,.15),ring(i+1,.119),ring(i,.119),'#c49655')
}

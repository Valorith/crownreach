// Two independent coils occupy the two bays. The workshop can show its empty
// trestle as well as a stock lot that really reached the ferry's public rack.
export function publicRackLoads(rack){
  return Number.isInteger(rack)&&rack>=0&&rack<=2?rack:null
}
export function drawFlakingHorse(tri,count=0){
  const quad=(a,b,c,d,ink)=>{tri(a,b,c,ink);tri(a,c,d,ink)}
  function timber(a,b,width,depth,ink,top=ink){
    // A square beam between arbitrary points. The basis keeps the top face
    // distinct, including on the long rail and the raked trestle feet.
    const delta=b.map((v,i)=>v-a[i]),length=Math.hypot(...delta)
    const axis=delta.map(v=>v/length)
    const ref=Math.abs(axis[1])>.91?[0,0,1]:[0,1,0]
    const cross=(x,y)=>[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]]
    const side=cross(axis,ref),n=Math.hypot(...side)
    const u=side.map(v=>v/n),v=cross(axis,u)
    const corners=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>p.map((q,i)=>q+x*u[i]*width/2+y*v[i]*depth/2))
    const lo=corners(a),hi=corners(b)
    for(let i=0;i<4;i++)quad(lo[i],lo[(i+1)%4],hi[(i+1)%4],hi[i],ink)
    quad(...hi,top);quad(...lo.reverse(),ink)
  }
  // Hex-section cord along a mostly vertical loop. Each bend keeps a round
  // edge at chart zoom; the crossover changes depth instead of intersecting.
  function rope(path,r,ink,closed=false){
    const ring=path.map((p,i)=>{
      const prev=path[i===0?(closed?path.length-1:0):i-1]
      const next=path[i===path.length-1?(closed?0:i):i+1]
      const dx=next[0]-prev[0],dy=next[1]-prev[1],len=Math.hypot(dx,dy)||1
      return Array.from({length:6},(_,j)=>{
        const a=2*Math.PI*j/6,w=r*Math.cos(a)
        return [p[0]-dy*w/len,p[1]+dx*w/len,p[2]+r*Math.sin(a)]
      })
    })
    for(let i=0;i<ring.length-(closed?0:1);i++){
      const a=ring[i],b=ring[(i+1)%ring.length]
      for(let j=0;j<6;j++)quad(a[j],a[(j+1)%6],b[(j+1)%6],b[j],ink)
    }
    if(!closed){
      for(let j=1;j<5;j++){tri(ring[0][0],ring[0][j+1],ring[0][j],ink);tri(ring.at(-1)[0],ring.at(-1)[j],ring.at(-1)[j+1],ink)}
    }
  }
  for(const x of [-.54,.54]){
    for(const side of [-1,1]){
      timber([x,.027,.215*side],[x,.49,.025*side],.09,.105,'#755339','#ae8960')
    }
    timber([x,.14,-.155],[x,.14,.155],.05,.065,'#677a74')
  }
  timber([-.64,.43,0],[.64,.43,0],.14,.14,'#6c837c','#ac9973')
  for(const bay of [-.32,.32]){
    for(const side of [-1,1]){
      const x=bay+side*.18
      timber([x-side*.025,.425,.015],[x+side*.034,.646,.067],.095,.095,'#9c7650','#d0b78a')
    }
  }
  const strand=[[-.17,.64,.072],[-.232,.619,.102],[-.241,.554,.128],[-.207,.489,.154],[-.13,.475,.167],
    [0,.544,.19],[.15,.628,.13],[.205,.638,.085],[.239,.594,.06],[.237,.532,.072],[.201,.477,.098],
    [.127,.466,.108],[0,.536,.07],[-.13,.622,.045]]
  for(let i=0;i<(publicRackLoads(count)??0);i++){
    const x=i===0?-.32:.32
    for(let layer=0;layer<2;layer++){
      rope(strand.map(([px,y,z])=>[x+px,y-.034*layer,z+.048*layer]),.031,layer?'#dfb65f':'#b8914e',true)
    }
    rope([[x+.15,.56,.18],[x+.133,.441,.20],[x+.144,.312,.20],[x+.187,.233,.18]],.025,'#d8a95b')
    timber([x-.035,.516,.192],[x-.002,.566,.206],.033,.084,'#ae684e')
  }
}

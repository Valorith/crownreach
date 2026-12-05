// Hollow cork collar with a two-pronged copper sight. The cistern's fixed sounding rod
// passes through its centre. The dry parcel specimen uses the same faces as the reserve.
export function drawBrineFloat(tri) {
  const section = (radius,height,i) => {
    const angle = i * Math.PI / 4
    return [Math.cos(angle)*radius,height,-Math.sin(angle)*radius]
  }
  const bands = [[.078,0],[.22,.018],[.27,.085],[.237,.13],[.238,.15],[.18,.178],[.078,.17],[.078,0]]
  const dyes = ['#936848','#ba8051','#daa365','#386f71','#ebbd74','#d8a76a','#785840']
  for(let j=1;j<bands.length;j++)for(let i=0;i<8;i++){
    const a=section(...bands[j-1],i), b=section(...bands[j-1],i+1)
    const c=section(...bands[j],i+1), d=section(...bands[j],i)
    tri(a,b,c,dyes[j-1]);tri(a,c,d,dyes[j-1])
  }
  for(const side of [-1,1]){
    const profile=[[.11,.15],[.17,.15],[.21,.42],[.246,.49],[.178,.475],[.139,.37]]
    const row=z=>profile.map(([x,y])=>[side*x,y,z])
    const front=row(.031),rear=row(-.031)
    const face=(a,b,c,col)=>side>0?tri(a,b,c,col):tri(c,b,a,col)
    for(let i=1;i<profile.length-1;i++){
      face(front[0],front[i],front[i+1],'#b96d45');face(rear[0],rear[i+1],rear[i],'#955a3c')
    }
    for(let i=0;i<profile.length;i++){
      const j=(i+1)%profile.length
      face(rear[i],rear[j],front[j],'#e5b466');face(rear[i],front[j],front[i],'#e5b466')
    }
  }
}

// The collar and liquid share one draw. Their transform pivots about the sounding
// rod so the bore stays concentric at every depth of the tapered tank.
export function seatBrineReserve(mesh,well,fill){
  const scale=.95+.05*fill
  mesh.position.set(well.x+.51-.11*(1-scale),well.y+.075+.165*fill,well.z-.14+.01*(1-scale))
  mesh.scale.set(scale,1,scale)
}

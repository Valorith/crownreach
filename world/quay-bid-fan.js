// The standard public salt bid at Galehaven ranges from zero to five credits.
// A known zero leaves the parked frame visible. Unknown or out-of-range data shows no signal.
export function drawQuayBidFan(triangle,bid){
  if(!Number.isInteger(bid)||bid<0||bid>5)return
  const quad=(a,b,c,d,ink)=>{triangle(a,b,c,ink);triangle(a,c,d,ink)}
  function block(x,y,z,w,h,d,inks){
    const row=v=>[[-w,-d],[-w,d],[w,d],[w,-d]].map(([u,t])=>[x+u/2,v,z+t/2])
    const lo=row(y),hi=row(y+h)
    for(let i=0;i<4;i++){const j=(i+1)%4;quad(lo[i],lo[j],hi[j],hi[i],inks[i%inks.length])}
    quad(...hi,inks[0]);quad(...lo.reverse(),inks[0])
  }
  function cut(profile,z,depth,front,edge){
    const face=profile.map(([x,y])=>[x,y,z+depth]),back=profile.map(([x,y])=>[x,y,z])
    for(let i=1;i<profile.length-1;i++){
      triangle(face[0],face[i],face[i+1],front)
      triangle(back[0],back[i+1],back[i],edge)
    }
    for(let i=0;i<profile.length;i++){
      const j=(i+1)%profile.length;quad(back[i],back[j],face[j],face[i],edge)
    }
  }
  block(0,0,0,.50,.054,.26,['#8b7458','#a18d71'])
  block(0,.052,0,.354,.044,.164,['#bb956a','#ae895c'])
  cut([[-.128,.093],[.128,.093],[.074,.235],[.058,.293],[-.058,.293],[-.074,.235]],-.061,.075,'#53776d','#45675f')
  // Individual copper leaves nest behind the plinth. Each exposed tip is a single light-catching face.
  const angles=[0,-.53,.53,-1.05,1.05]
  for(let i=0;i<bid;i++){
    const a=angles[i],cs=Math.cos(a),sn=Math.sin(a),z=-.016-i*.01
    const local=(u,v)=>[u*cs+v*sn,.283-u*sn+v*cs]
    const leaf=[[-.011,-.013],[.011,-.013],[.034,.192],[.043,.281],[0,.365],[-.043,.281],[-.034,.192]].map(([u,v])=>local(u,v))
    cut(leaf,z,.013,'#bf8057','#915b40')
    const point=(u,v)=>[...local(u,v),z+.014]
    triangle(point(-.040,.28),point(.040,.28),point(0,.362),'#e1b575')
  }
  cut([[-.103,.242],[.103,.242],[.088,.301],[.038,.326],[-.038,.326],[-.088,.301]],.022,.045,'#54847c','#426c65')
  cut([[-.027,.270],[0,.251],[.027,.270],[.027,.298],[0,.313],[-.027,.298]],.069,.009,'#dbb47b','#ae8259')
}

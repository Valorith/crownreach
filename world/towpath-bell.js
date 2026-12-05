// Open timber belfry on the outer landing. Both the board and the Register use these faces.
export function drawTowpathBell(tri, raised=false){
  const quad=(a,b,c,d,ink)=>{tri(a,b,c,ink);tri(a,c,d,ink)}
  function timber(x,y,z,w,h,d,ink){
    const l=x-w/2,r=x+w/2,f=z+d/2,b=z-d/2,t=y+h
    quad([l,y,f],[r,y,f],[r,t,f],[l,t,f],ink)
    quad([r,y,b],[l,y,b],[l,t,b],[r,t,b],ink)
    quad([l,y,b],[l,y,f],[l,t,f],[l,t,b],ink)
    quad([r,y,f],[r,y,b],[r,t,b],[r,t,f],ink)
    quad([l,t,f],[r,t,f],[r,t,b],[l,t,b],ink)
  }
  for(const x of [-.29,.29]){
    timber(x,0,0,.15,.10,.36,'#9b9b87')
    timber(x,.10,0,.087,.61,.10,'#765837')
  }
  timber(0,.66,0,.72,.095,.125,'#ac8655')
  for(const [near,far,ink] of [[.19,0,'#547b74'],[0,-.19,'#47685e']]){
    const height=z=>.85-Math.abs(z)*.55
    quad([-.38,height(near),near],[.38,height(near),near],[.38,height(far),far],[-.38,height(far),far],ink)
  }
  const rings=[[.195,.29],[.20,.32],[.146,.35],[.116,.41],[.097,.56],[.064,.59],[.031,.62]]
  const point=([r,y],i)=>[r*Math.cos(i*Math.PI/5),y,r*Math.sin(i*Math.PI/5)]
  for(let i=0;i<10;i++){
    for(let j=1;j<rings.length;j++){
      const lo=rings[j-1],hi=rings[j]
      quad(point(lo,i+1),point(lo,i),point(hi,i),point(hi,i+1),j===1?'#ead18d':i%3===0?'#bf9858':'#cdaa62')
    }
    tri(point(rings[0],i),point(rings[0],i+1),[0,.345,0],'#725436')
  }
  timber(0,.575,0,.039,.09,.04,'#674832')
  timber(0,.236,0,.065,.090,.065,'#735638')
  if(raised){
    timber(.29,.71,0,.037,.47,.040,'#70553a')
    quad([.29,1.17,0],[.60,1.11,.025],[.47,1.045,.035],[.29,1.01,0],'#e6c47d')
  }
}

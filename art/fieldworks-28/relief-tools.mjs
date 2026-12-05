// Heights and distances are in developer-parcel units. Sections run from sole to crest.
export const steps=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i))
export const tau=Math.PI*2
export const palette={rock:'#777f79',chalk:'#dfd9be',kelp:'#879774',clay:'#b28365',sand:'#d8ad70',rust:'#a76550',cinder:'#72676a',fern:'#85986b',loam:'#7e7459',jade:'#6c9993',slate:'#7a8e9c',ice:'#a8ced3',snow:'#e9eee5'}

// Following the contours inward after reaching the rim gives a basin a true hollow.
export function contours(b,n,layers,shape){
  const rings=layers.map(([ratio,h],level)=>Array.from({length:n},(_,i)=>{
    const a=-tau*i/n
    return shape(a,ratio,h,level,i)
  }))
  for(let j=1;j<rings.length;j++){
    // Join rings without placing caps inside the hollow.
    const prev=rings[j-1],next=rings[j]
    for(let i=0;i<n;i++){const k=(i+1)%n;b.face(prev[i],prev[k],next[k],layers[j][2]);b.face(prev[i],next[k],next[i],layers[j][2])}
  }
  const cap=rings.at(-1)
  for(let i=1;i<n-1;i++)b.face(cap[0],cap[i],cap[i+1],layers.at(-1)[2])
}
export function bed(b,x,z,rx,rz,layers,n=9,angle=0){
  contours(b,n,layers,(a,r,h,k,i)=>{
    const v=a+angle,w=1+.055*Math.sin(i*2.17+angle)
    return [x+rx*r*w*Math.cos(v),h,z+rz*r*w*Math.sin(v)]
  })
}
export function cobble(b,x,z,rx,rz,h,ink){
  bed(b,x,z,rx,rz,[[.90,0],[1,h*.43,ink],[.70,h*.86,ink],[.38,h,ink]],7,x+z)
}
// Cross-sections are transverse to a curved spine, from left foot over crest to right foot.
export function spine(b,path,ink){
  const rows=path.map(([x,z,w,h,y=0],i)=>{
    const prev=path[Math.max(i-1,0)],next=path[Math.min(path.length-1,i+1)]
    const dx=next[0]-prev[0],dz=next[1]-prev[1],len=Math.hypot(dx,dz)
    const pt=(o,v)=>[x-o*dz/len,y+v,z+o*dx/len]
    return [pt(-w,0),pt(-w*.68,h*.64),pt(-w*.04,h),pt(w*.56,h*.78),pt(w,0)]
  })
  b.hull(rows,ink)
}

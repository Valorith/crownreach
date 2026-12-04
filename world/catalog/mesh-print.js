import {readMiniature} from '/fieldworks-glb.js'
// Match the board's Y-up axes and four-unit hex width. No animation loop in the desk.
export function drawPrint(canvas,model){
  const ctx=canvas.getContext('2d'),s=canvas.width/4.7
  const point=(x,y,z)=>[canvas.width*.5+(x-z)*.707*s,canvas.height*.60+((x+z)*.31-y*.87)*s]
  const fill=(ps,color)=>{ctx.beginPath();ps.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](x,y));ctx.closePath();ctx.fillStyle=color;ctx.fill()}
  ctx.clearRect(0,0,canvas.width,canvas.height)
  fill(Array.from({length:6},(_,i)=>point(2*Math.sin(i*Math.PI/3),0,2*Math.cos(i*Math.PI/3))),'#cbd0ac')
  const faces=[],srgb=v=>Math.round(255*(v<=.0031308?12.92*v:1.055*Math.pow(v,1/2.4)-.055))
  for(const p of model.parts){
    const points=[],depth=[]
    for(let i=0;i<p.position.length;i+=3){
      const x=p.position[i]+p.origin[0],y=p.position[i+1]+p.origin[1],z=p.position[i+2]+p.origin[2]
      points.push(point(x,y,z));depth.push(x*.62+y*.44+z*.62)
    }
    for(let i=0;i<p.index.length;i+=3){
      const a=p.index[i],b=p.index[i+1],c=p.index[i+2]
      const light=.77+.24*Math.max(0,-.3*p.normal[3*a]+.84*p.normal[3*a+1]+.44*p.normal[3*a+2])
      const rgb=[0,1,2].map(k=>srgb(p.color[4*a+k]/255*light))
      faces.push({z:depth[a]+depth[b]+depth[c],shape:[points[a],points[b],points[c]],color:'rgb('+rgb.join(',')+')'})
    }
  }
  faces.sort((a,b)=>a.z-b.z).forEach(face=>fill(face.shape,face.color))
  canvas.dataset.triangles=String(model.triangles)
}
export async function loadPrint(canvas,digest){
  const r=await fetch('/catalog/mesh/'+digest);if(!r.ok)throw Error('Model unavailable.')
  drawPrint(canvas,readMiniature(new Uint8Array(await r.arrayBuffer())))
}

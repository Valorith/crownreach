// Draw the actual model triangles once per selection. The editor never starts a game renderer.
import * as T from '/three.module.min.js'
export async function specimen(canvas,model){
  const [file,entry]=model.builder.split('#'),build=(await import('/'+file))[entry]
  const object=model.ward?build(2,'clear',null,false,model.ward,model.style):entry==='estateGranary'?build({tile:48,kind:'parish',keeper:0,...(model.fitting==='packet-mill'?{mill:36}:{})}):entry==='winterCarrier'?build(false):build()
  const eyes=new T.Vector3(1,.7,1).normalize(),right=new T.Vector3(1,0,-1).normalize(),up=eyes.clone().cross(right)
  const lamp=new T.Vector3(-.4,1,.8).normalize(),faces=[]
  object.updateMatrixWorld(true)
  object.traverse(part=>{
    const g=part.geometry;if(!g)return
    const p=g.getAttribute('position'),c=g.getAttribute('color')
    for(let n=0;n<(g.index?.count??p.count);n+=3){
      if(model.ward&&part.userData.tiles?.[n/3]!==48)continue
      const indices=[n,n+1,n+2].map(i=>g.index?g.index.getX(i):i)
      const v=indices.map(i=>new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(part.matrixWorld))
      const normal=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).normalize()
      const tint=c?new T.Color().fromBufferAttribute(c,indices[0]):new T.Color(0x9b8162)
      tint.multiplyScalar(.75+.30*Math.max(0,normal.dot(lamp)))
      faces.push({points:v.map(q=>[q.dot(right),-q.dot(up)]),depth:v.reduce((d,q)=>d+q.dot(eyes),0),color:tint.getStyle()})
    }
    g.dispose()
  })
  if(!faces.length)throw Error('The model has no visible triangles.')
  let left=Infinity,top=Infinity,bottom=-Infinity,end=-Infinity
  for(const f of faces)for(const [x,y] of f.points){left=Math.min(left,x);end=Math.max(end,x);top=Math.min(top,y);bottom=Math.max(bottom,y)}
  const ctx=canvas.getContext('2d'),scale=Math.min((canvas.width-16)/(end-left),(canvas.height-14)/(bottom-top))
  ctx.clearRect(0,0,canvas.width,canvas.height)
  for(const f of faces.sort((a,b)=>a.depth-b.depth)){
    ctx.beginPath()
    f.points.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](canvas.width/2+(x-(left+end)/2)*scale,canvas.height/2+(y-(top+bottom)/2)*scale))
    ctx.closePath();ctx.fillStyle=ctx.strokeStyle=f.color;ctx.lineWidth=.5;ctx.fill();ctx.stroke()
  }
  canvas.dataset.triangles=faces.length
}

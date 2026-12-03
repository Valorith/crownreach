// Draw the actual model triangles once per selection. The editor never starts a game renderer.
import * as T from '/three.module.min.js'
import {reedbankWard} from '/regional-catalog.js'
const parcelTile=reedbankWard.estate
export async function specimen(canvas,model){
  const [file,entry]=model.builder.split('#'),module=await import('/'+file),build=module[entry]
  const object=model.ward?build(2,'clear',null,false,model.ward,model.style):entry==='estateGranary'?build({tile:parcelTile,kind:'parish',keeper:0,...(model.fitting==='packet-mill'?{mill:36}:{})}):entry==='winterCarrier'?build(false):build()
  const eyes=new T.Vector3(1,.7,1).normalize(),right=new T.Vector3(1,0,-1).normalize(),up=eyes.clone().cross(right)
  const lamp=new T.Vector3(-.4,1,.8).normalize(),faces=[]
  const project=q=>[q.dot(right),-q.dot(up)]
  const parcel=model.kind==='structure'?module.geography[parcelTile]:null
  object.updateMatrixWorld(true)
  object.traverse(part=>{
    const g=part.geometry;if(!g)return
    const p=g.getAttribute('position'),c=g.getAttribute('color')
    for(let n=0;n<(g.index?.count??p.count);n+=3){
      if(model.ward&&part.userData.tiles?.[n/3]!==parcelTile)continue
      const indices=[n,n+1,n+2].map(i=>g.index?g.index.getX(i):i)
      const v=indices.map(i=>new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(part.matrixWorld))
      const normal=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).normalize()
      const tint=c?new T.Color().fromBufferAttribute(c,indices[0]):new T.Color(0x9b8162)
      tint.multiplyScalar(.75+.30*Math.max(0,normal.dot(lamp)))
      faces.push({points:v.map(project),depth:v.reduce((d,q)=>d+q.dot(eyes),0),color:tint.getStyle()})
    }
    g.dispose();part.material?.dispose()
  })
  if(!faces.length)throw Error('The model has no visible triangles.')
  const edge=parcel?Array.from({length:6},(_,i)=>project(new T.Vector3(...module.perimeter(parcel,i)))):null
  // A structure is compared against its ground parcel. Keep the same room for
  // a roof in every stage, so a bare floor and finished loft share one scale.
  const frame=edge??faces.flatMap(f=>f.points)
  let left=Infinity,top=Infinity,bottom=-Infinity,end=-Infinity
  for(const [x,y] of frame){left=Math.min(left,x);end=Math.max(end,x);top=Math.min(top,y);bottom=Math.max(bottom,y)}
  if(edge)top-=(bottom-top)*.45
  const ctx=canvas.getContext('2d')
  const scale=Math.min((canvas.width-16)/(end-left),(canvas.height-14)/(bottom-top))
  const cx=(left+end)/2,cy=(top+bottom)/2
  function path(points){
    ctx.beginPath()
    points.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](canvas.width/2+(x-cx)*scale,canvas.height/2+(y-cy)*scale))
    ctx.closePath()
  }
  ctx.clearRect(0,0,canvas.width,canvas.height)
  if(parcel){
    const centre=project(new T.Vector3(parcel.x,parcel.y,parcel.z))
    for(let i=0;i<6;i++){
      path([centre,edge[i],edge[(i+1)%6]])
      ctx.fillStyle=ctx.strokeStyle=['#c7c594','#bdbb8c','#c4c498','#cecc9b','#d0cf9f','#c8c99a'][i]
      ctx.lineWidth=1;ctx.fill();ctx.stroke()
    }
    path(edge);ctx.strokeStyle='#817c56';ctx.lineWidth=2;ctx.stroke()
    canvas.dataset.parcel=String(parcelTile)
  }
  for(const f of faces.sort((a,b)=>a.depth-b.depth)){
    path(f.points);ctx.fillStyle=ctx.strokeStyle=f.color;ctx.lineWidth=.5;ctx.fill();ctx.stroke()
  }
  canvas.dataset.triangles=faces.length
}

import assert from 'node:assert/strict'

function measurePiece(key){
  const {scene,camera,canvas}=window.proofScene
  const mesh=scene.children.find(o=>o.visible&&o.userData[key])
  if(!mesh)return null
  const verts=mesh.geometry.attributes.position,rect=canvas.getBoundingClientRect(),bounds=[Infinity,Infinity,-Infinity,-Infinity]
  const piece=mesh.userData[key],start=(piece.firstFace??0)*3,end=(piece.endFace??verts.count/3)*3
  const face=[]
  for(let i=start;i<end;i+=3){
    const triangle=[]
    for(let n=0;n<3;n++){
      const p=mesh.position.clone().fromBufferAttribute(verts,i+n)
      mesh.localToWorld(p);p.project(camera)
      const x=rect.left+(1+p.x)*rect.width/2,y=rect.top+(1-p.y)*rect.height/2
      bounds[0]=Math.min(bounds[0],x);bounds[1]=Math.min(bounds[1],y)
      bounds[2]=Math.max(bounds[2],x);bounds[3]=Math.max(bounds[3],y)
      triangle.push([x,y,p.z])
    }
    const [a,b,c]=triangle,area=Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/2
    if(area>2)face.push({x:(a[0]+b[0]+c[0])/3,y:(a[1]+b[1]+c[1])/3,depth:(a[2]+b[2]+c[2])/3})
  }
  return {state:piece.loads??piece,bounds,pick:face.sort((a,b)=>a.depth-b.depth)[0],
    triangles:(end-start)/3,camera:[camera.left,camera.top,...camera.matrixWorld.elements]}
}
export async function stablePiece(page,key){
  let old,current,count=0
  for(let frame=0;frame<120&&count<3;frame++){
    await page.evaluate(()=>new Promise(requestAnimationFrame));current=await page.evaluate(measurePiece,key)
    if(!current)continue
    const signature=JSON.stringify(current.camera)
    count=signature===old?count+1:0;old=signature
  }
  assert.equal(count,3);return current
}

import assert from 'node:assert/strict'

// Check segments against finite triangles, in world space, irrespective of the viewing angle.
function porchClearance(){
  const {scene}=window.proofScene,works=scene.children.find(m=>m.userData.wardPorch)
  const ground=scene.children.find(n=>n.isGroup&&n.children.some(m=>m.userData.tiles?.includes(48)))
  const parcel=ground.children.find(m=>m.userData.tiles.includes(48))
  const face=(m,i)=>[0,1,2].map(n=>m.localToWorld(m.position.clone().fromBufferAttribute(m.geometry.attributes.position,i*3+n)))
  const rise=.22*(1.19-.8),colors=parcel.geometry.attributes.color
  const roof=[]
  parcel.userData.tiles.forEach((id,i)=>{
    if(id!==48||colors.getX(i*3)<1.35*colors.getY(i*3))return
    const h=face(parcel,i).map(v=>v.y)
    if(Math.abs(Math.max(...h)-Math.min(...h)-rise)<.00001)roof.push(i)
  })
  if(roof.length!==4)throw Error('Expected four pitched roof faces on the original farmhouse')
  // home(): eight wall, two door, fourteen roof/gable/window faces.
  const cottage=Array.from({length:24},(_,i)=>face(parcel,roof[0]-10+i))
  const {firstFace,endFace}=works.userData.wardPorch
  const steps=Array.from({length:endFace-firstFace},(_,i)=>face(works,firstFace+i))
  function cuts(a,b,[c,d,e]){
    const dir=b.clone().sub(a),u=d.clone().sub(c),v=e.clone().sub(c)
    const h=dir.clone().cross(v),det=u.dot(h)
    if(Math.abs(det)<1e-9)return false
    const s=a.clone().sub(c),m=s.dot(h)/det,q=s.cross(u),n=dir.dot(q)/det,t=v.dot(q)/det
    return m>=0&&n>=0&&m+n<=1&&t>=0&&t<=1
  }
  const crosses=(tri,other)=>tri.some((a,i)=>cuts(a,tri[(i+1)%3],other))
  let contacts=0
  for(const a of cottage)for(const b of steps)if(crosses(a,b)||crosses(b,a))contacts++
  return {contacts,porchFaces:steps.length,cottageFaces:cottage.length}
}
export async function inspectPorchClearance(page,before){
  const result=await page.evaluate(porchClearance)
  console.log('Original cottage / public porch',result)
  if(!before)assert.equal(result.contacts,0,'The original cottage intersects the settled works')
}

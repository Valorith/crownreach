// Installed by the local browser check after the measured voyage. All coordinates
// and pixel readbacks use the game's renderer, canvas, lighting and current camera.
export function reviewTerrain({T,built,renderer,scene,camera,geography,go,wake},reference){
  const old=reference.ground.geometry,oldIds=reference.ground.userData.tiles
  const next=new Map(),expected=new Map(),patches=[]
  for(let i=0;i<oldIds.length;i++){
    const tile=oldIds[i]
    if(!next.has(tile))next.set(tile,i)
    expected.set(tile,i+1)
  }
  built.ground.traverse(m=>{if(m.isMesh)patches.push(m)})
  const attributes=['position','normal','color']
  let faces=0
  for(const m of patches){
    const ids=m.userData.tiles
    if(ids.length*3!==m.geometry.attributes.position.count)throw Error('Missing tile face')
    for(let i=0;i<ids.length;i++){
      const id=ids[i],original=next.get(id)
      if(oldIds[original]!==id)throw Error('Ground face assigned to wrong hex: '+id)
      for(const name of attributes){
        const a=m.geometry.attributes[name].array,b=old.attributes[name].array
        for(let j=0;j<9;j++)if(a[i*9+j]!==b[original*9+j])throw Error('Changed '+name+' on hex '+id)
      }
      next.set(id,original+1);faces++
    }
  }
  for(const [id,end] of expected)if(next.get(id)!==end)throw Error('Missing faces on hex '+id)
  if(faces!==oldIds.length)throw Error('Missing original ground')
  const extremes=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([dx,dz])=>geography.reduce((best,p,i)=>
    p.x*dx+p.z*dz>geography[best].x*dx+geography[best].z*dz?i:best,0))
  const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
  const a=new Uint8Array(w*h*4),b=new Uint8Array(a.length)
  const ray=new T.Raycaster(),coord=new T.Vector2()
  function hit(o){
    const h=ray.intersectObject(o,true)[0]
    return h?h.object.userData.tiles[h.faceIndex]:null
  }
  function inspect(pose=camera){
    const ids=new Set()
    // Include near-screen boundaries and centre, plus real hex-centre sightlines.
    const pts=[]
    for(const x of [-.995,-.77,-.33,0,.33,.77,.995])for(const y of [-.995,-.77,-.33,0,.33,.77,.995])pts.push([x,y])
    for(const p of geography){
      const v=new T.Vector3(p.x,p.y,p.z).project(pose)
      if(Math.abs(v.x)<1&&Math.abs(v.y)<1)pts.push([v.x,v.y])
    }
    for(const [x,y] of pts){
      ray.setFromCamera(coord.set(x,y),pose)
      const actual=hit(built.ground),prior=hit(reference.ground)
      if(actual!==prior)throw Error('Picking disagrees at '+x+', '+y+': '+actual+' vs '+prior)
      if(actual!==null)ids.add(actual)
    }
    const render=bytes=>{
      renderer.shadowMap.needsUpdate=true
      renderer.render(scene,pose)
      gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
    }
    render(a)
    // Separate omissions caused by culling from coplanar draw-order differences
    // introduced by splitting the original opaque mesh.
    for(const patch of patches)patch.frustumCulled=false
    try{render(b)}finally{for(const patch of patches)patch.frustumCulled=true}
    let omitted=0
    for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])omitted++
    scene.remove(built.ground);scene.add(reference.ground)
    try{render(b)}finally{
      scene.remove(reference.ground);scene.add(built.ground)
      renderer.shadowMap.needsUpdate=true;renderer.render(scene,camera)
    }
    let changed=0,visible=0,maxChannel=0
    for(let i=0;i<a.length;i+=4){
      const delta=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))
      changed+=Number(delta>0);visible+=Number(delta>8);maxChannel=Math.max(maxChannel,delta)
    }
    return {rays:pts.length,tiles:[...ids],pixels:w*h,omitted,changed,visible,maxChannel}
  }
  const poses=[]
  let recording=false
  function record(){
    if(!recording||poses.length>=100)return
    const last=poses.at(-1)
    if(!last||!last.matrixWorld.equals(camera.matrixWorld)||last.top!==camera.top)poses.push(camera.clone())
  }
  return {
    faces,tiles:next.size,patches:patches.length,extremes,inspect,record,
    beginSweep:()=>{poses.length=0;recording=true},
    endSweep:()=>{recording=false;return poses.length},
    inspectSweep:index=>inspect(poses[index]),
    pose:()=>[...camera.position.toArray(),camera.top],
    centre:id=>{go(id);wake()}
  }
}

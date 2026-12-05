// Run inside the rendered Worker client. Probe detached geometry; the player's scene,
// server state and camera stay untouched.
export async function measureTamarisk(){
  const [{regionalPosition,tamariskTrack,wellSaltCart},{ochre},{seatBrineReserve},T]=await Promise.all([
    import('/world-assets/coast-mesh.js'),import('/world-assets/regional-catalog.js'),
    import('/world-assets/brine-float.js'),import('/world-assets/three.module.min.js')])
  const {scene,camera,canvas}=window.proofScene,well=regionalPosition(ochre.nodes.well)
  const tank={x:well.x+.51,y:well.y,z:well.z-.14},rod={x:tank.x-.11,z:tank.z+.01}
  const actual=scene.children.find(n=>n.userData.plan==='cistern'),model=actual.clone()
  const pos=model.geometry.attributes.position,points=[]
  for(let i=0;i<pos.count;i++)if(pos.getY(i)>.01401)points.push(new T.Vector3().fromBufferAttribute(pos,i))
  const rect=canvas.getBoundingClientRect()
  const projected=p=>{p.project(camera);return [(p.x+1)*rect.width/2,(1-p.y)*rect.height/2]}
  const v=new T.Vector3(),pixel=points.map(p=>projected(actual.localToWorld(p.clone())))
  const xs=pixel.map(p=>p[0]),ys=pixel.map(p=>p[1])
  // The small octagonal opening has vertical sides. Find its vertices at the
  // upper lip; apothem is the smallest opening measured in any direction.
  const topBore=points.filter(p=>Math.abs(p.y-(.014+.17*.48))<1e-5)
  if(topBore.length<8)throw Error('Missing bore lip')
  const radius=Math.min(...topBore.map(p=>Math.hypot(p.x+.11,p.z-.01)))
  const boreApothem=radius*Math.cos(Math.PI/8)
  const cart=wellSaltCart(),cartVertices=cart.geometry.attributes.position
  let boreGap=Infinity,rimGap=Infinity,tickGap=Infinity,trackingError=0,cartGap=Infinity
  for(let step=0;step<=100;step++){
    const fraction=step/100
    seatBrineReserve(model,well,fraction);model.updateMatrixWorld()
    const center=model.localToWorld(new T.Vector3(-.11,.014,.01))
    const error=Math.hypot(center.x-rod.x,center.z-rod.z)
    trackingError=Math.max(trackingError,error)
    const hole=boreApothem*model.scale.x-error
    boreGap=Math.min(boreGap,hole-.016)
    // The rectangular extremities of every fixed graduation fit in this radius.
    if([.24,.38,.50].some(y=>y+.009>=center.y-well.y&&y-.009<=center.y-well.y+.178*.48))
      tickGap=Math.min(tickGap,hole-Math.hypot(.030,.009))
    for(const local of points){
      const p=model.localToWorld(v.copy(local))
      // Conservative inner wall: use the narrower bottom section at every
      // height, with the same twelve real rim edges and angular registration.
      for(let edge=0;edge<12;edge++){
        const a=.10+edge*Math.PI/6,b=a+Math.PI/6
        const x1=.29*Math.cos(a),z1=.215*Math.sin(a)
        const dx=.29*Math.cos(b)-x1,dz=.215*Math.sin(b)-z1
        rimGap=Math.min(rimGap,(dx*(p.z-tank.z-z1)-dz*(p.x-tank.x-x1))/Math.hypot(dx,dz))
      }
    }
    const u=1.38-.98*fraction,path=tamariskTrack(u)
    cart.position.set(path.x,path.y,path.z)
    cart.rotation.set(Math.atan2(tamariskTrack(u,-.18).y-tamariskTrack(u,.18).y,.36),Math.atan(.12),
      Math.atan2(tamariskTrack(u+.04).y-tamariskTrack(u-.50).y,.54),'YXZ')
    cart.updateMatrixWorld()
    for(let i=0;i<cartVertices.count;i++){
      cart.localToWorld(v.fromBufferAttribute(cartVertices,i))
      cartGap=Math.min(cartGap,v.z-(tank.z+.32))
    }
  }
  cart.geometry.dispose();cart.material.dispose()
  const oldScale=.25*2.4,oldAxisError=Math.hypot(.11,.01)*(1-oldScale)
  return {poses:101,trackingError,boreGap,tickGap,rimGap,cartGap,oldAxisError,
    oldBoreGap:boreApothem*oldScale-oldAxisError-.016,
    widthPx:Math.max(...xs)-Math.min(...xs),heightPx:Math.max(...ys)-Math.min(...ys)}
}

export async function neighboringLanding(){
  const [{regionalPosition},{ochre},T]=await Promise.all([import('/world-assets/coast-mesh.js'),
    import('/world-assets/regional-catalog.js'),import('/world-assets/three.module.min.js')])
  const {camera,canvas}=window.proofScene,r=canvas.getBoundingClientRect()
  for(const id of ['pass','fennec','rose','slip']){
    const p=regionalPosition(ochre.nodes[id]),v=new T.Vector3(p.x,p.y+.03,p.z).project(camera)
    const x=r.left+(1+v.x)*r.width/2,y=r.top+(1-v.y)*r.height/2
    if(x>12&&x<r.right-12&&y>12&&y<r.bottom-12&&document.elementFromPoint(x,y)===canvas)return {id,x,y}
  }
  throw Error('No neighboring location is exposed at this camera')
}

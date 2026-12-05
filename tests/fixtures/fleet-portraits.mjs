// Crop equal windows from the actual authorized board camera. No scene or camera transforms are injected.
import assert from 'node:assert/strict'
export function observeBoard(){
  window.__THREE_DEVTOOLS__=new EventTarget()
  window.__THREE_DEVTOOLS__.addEventListener('observe',({detail:r})=>{
    if(!r.isWebGLRenderer)return
    const draw=r.render
    r.render=function(scene,camera){
      const result=draw.call(this,scene,camera)
      if(camera.isOrthographicCamera)window.proofScene={scene,camera,canvas:r.domElement}
      return result
    }
  })
}
export async function boardPortrait(page,model,out){
  // The preview creates a single indexed child at its documented water mooring.
  for(let i=0;i<14;i++)await page.locator('#deck-plus').press('Enter')
  for(let i=0;i<2;i++)await page.locator('#deck-minus').press('Enter')
  const pose=await page.evaluate(async triangles=>{
    let last='',same=0,pose
    for(let i=0;i<180;i++){
      await new Promise(requestAnimationFrame)
      const frame=window.proofScene
      if(!frame)continue
      const {scene,camera,canvas}=frame
      const mesh=scene.children.find(o=>o.isGroup&&o.position.y===-.022&&o.children.length===1&&o.children[0].geometry?.index?.count===triangles*3)?.children[0]
      if(!mesh)continue
      const v=mesh.position.clone().set(0,0,0);mesh.localToWorld(v);v.project(camera)
      const r=canvas.getBoundingClientRect(),x=r.x+(1+v.x)*r.width/2,y=r.y+(1-v.y)*r.height/2
      pose={x:Math.round(x),y:Math.round(y),span:camera.top-camera.bottom,scale:mesh.parent.scale.x}
      const key=JSON.stringify(pose)
      same=last===key?same+1:0;last=key
      if(same>=6)return pose
    }
    throw Error('Board camera did not finish framing the selected hull '+JSON.stringify(pose))
  },model.triangles)
  assert.equal(pose.scale,1)
  const clip={x:pose.x-175,y:pose.y-170,width:350,height:226}
  await page.screenshot({path:out+'/'+model.id+'-board.png',clip})
  return pose
}

import assert from 'node:assert/strict'

// Read the actual rendered terrain and preview, then select a clear patch beside it.
export async function checkWildlifeParcel(page, model, width){
  const measurements=await page.evaluate(async ({triangles})=>{
    const {Raycaster,Vector3,Box3}=await import('/world-assets/three.module.min.js')
    const {scene,camera,canvas}=window.proofScene
    const {position,parcel}=JSON.parse(document.querySelector('#catalog-proof').dataset.preview)
    const preview=scene.children.find(child=>child.isGroup && child.position.distanceTo(new Vector3(...position))<.00001 &&
      child.children.some(mesh=>mesh.geometry?.index?.count===triangles*3))
    const land=scene.children.find(child=>child.isGroup && child.children.some(mesh=>mesh.userData.tiles?.includes(parcel)))
    if(!preview||!land)throw Error('Cannot locate the rendered specimen or its terrain')
    const bounds=new Box3().setFromObject(preview)
    const ray=new Raycaster()
    function landAt(x,z){
      ray.set(new Vector3(x,5,z),new Vector3(0,-1,0))
      const hit=ray.intersectObject(land,true)[0]
      return {point:hit.point,id:hit.object.userData.tiles[hit.faceIndex]}
    }
    const origin=landAt(position[0],position[2])
    const corners=[]
    for(const x of [bounds.min.x,bounds.max.x])for(const z of [bounds.min.z,bounds.max.z])corners.push(landAt(x,z).id)
    const rect=canvas.getBoundingClientRect()
    let target=null
    for(const [dx,dz] of [[0,.25],[-.25,.12],[.32,.1],[-.4,.31],[.1,.46]]){
      const hit=landAt(position[0]+dx,position[2]+dz)
      if(hit.id!==parcel||bounds.containsPoint(hit.point))continue
      const projected=hit.point.clone().project(camera)
      const x=rect.left+(1+projected.x)*rect.width/2,y=rect.top+(1-projected.y)*rect.height/2
      if(document.elementFromPoint(x,y)!==canvas)continue
      ray.setFromCamera(projected,camera)
      const front=ray.intersectObjects([preview,land],true)[0]
      if(front.object.userData.tiles?.[front.faceIndex]===parcel){target={x,y};break}
    }
    return {parcel,corners,groundGap:bounds.min.y-origin.point.y,target}
  },model)
  assert.ok(Math.abs(measurements.groundGap)<.002,JSON.stringify(measurements))
  assert.deepEqual(measurements.corners,Array(4).fill(measurements.parcel))
  assert.ok(measurements.target,'Exposed nearby ground should be pickable')
  const {x,y}=measurements.target
  if(width===390)await page.touchscreen.tap(x,y)
  else await page.mouse.click(x,y)
  await page.locator('#deck-context').waitFor({state:'visible'})
  const name=await page.locator('#deck-name').innerText()
  await page.locator('#deck-view').press('Enter')
  const selected=page.getByLabel('Select a place on the strategic map')
  assert.equal(await selected.inputValue(),'tile-'+measurements.parcel)
  await page.locator('#deck-view').press('Enter')
  assert.equal(await page.locator('#deck-name').innerText(),name)
  console.log('Wildlife preview parcel',width,JSON.stringify(measurements),name)
}

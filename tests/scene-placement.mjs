import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'

const baseline=process.argv.includes('--placement-before')
const out='outputs/scene-placement/'+(baseline?'before':'after')

async function pose(page){
  return page.evaluate(async()=>{
    let last='',same=0
    for(let i=0;i<180;i++){
      await new Promise(requestAnimationFrame)
      const c=window.proofScene?.camera
      if(!c)continue
      const value=[c.top,...c.matrixWorld.elements]
      const key=value.join(',')
      same=key===last?same+1:0
      if(same>=5)return value
      last=key
    }
    throw Error('Camera did not settle')
  })
}

function selectionPoint(tile){
  const {scene,camera,canvas}=window.proofScene
  let target
  scene.traverse(m=>{
    if(tile===24&&m.userData.apron)target=m.userData.apron.clone()
    if(tile!==52||!m.userData.tiles?.includes(52))return
    const {position,color}=m.geometry.attributes
    for(let i=0;i<m.userData.tiles.length;i++){
      if(m.userData.tiles[i]!==52||color.getX(i*3)<1.35*color.getY(i*3))continue
      const [a,b,c]=[0,1,2].map(n=>m.position.clone().fromBufferAttribute(position,i*3+n))
      const rise=Math.max(a.y,b.y,c.y)-Math.min(a.y,b.y,c.y)
      if(Math.abs(rise-.39*.18)<.00001){target=a.add(b).add(c).multiplyScalar(1/3);break}
    }
  })
  const r=canvas.getBoundingClientRect(),p=target.project(camera)
  return {x:r.left+(1+p.x)*r.width/2,y:r.top+(1-p.y)*r.height/2}
}

// Compare the geometry of the public gate's cartway with the underlying parcel mesh.
// All dimensions are renderer world units. Test projected triangles from above so
// a canopy merely drawn in front of the gate from the normal camera is excluded.
function gateSamples(){
  const {scene}=window.proofScene,gate=scene.children.find(m=>m.userData.apron&&m.userData.tile===24)
  if(!gate)throw Error('Missing public Alder Downs gate')
  const verts=(mesh,i)=>[0,1,2].map(n=>mesh.position.clone().fromBufferAttribute(mesh.geometry.attributes.position,i*3+n))
  const trees=[]
  scene.traverse(m=>{
    const ids=m.userData.tiles
    if(!ids||m===gate||!ids.includes(24))return
    const colors=m.geometry.attributes.color
    for(let i=0;i<ids.length;i++)if(ids[i]===24&&colors.getY(i*3)>colors.getX(i*3)*1.15){
      trees.push(verts(m,i))
    }
  })
  function height([a,b,c],x,z){
    const dx=b.x-a.x,dz=b.z-a.z,ex=c.x-a.x,ez=c.z-a.z,d=dx*ez-dz*ex
    if(Math.abs(d)<1e-8)return -Infinity
    const u=((x-a.x)*ez-(z-a.z)*ex)/d,v=(dx*(z-a.z)-dz*(x-a.x))/d
    return Math.min(u,v,1-u-v)>=0?a.y+u*(b.y-a.y)+v*(c.y-a.y):-Infinity
  }
  let intruding=0,maxHeight=0,checked=0
  // The first ten triangles are the actual cartway surface between both gate states.
  for(let i=0;i<10;i++){
    const [a,b,c]=verts(gate,i)
    for(let u=1;u<12;u++)for(let v=1;u+v<13;v++){
      const p=a.clone().lerp(b,u/13).addScaledVector(c.clone().sub(a),v/13)
      const above=Math.max(...trees.map(t=>height(t,p.x,p.z)))-p.y
      checked++;if(above>.08){intruding++;maxHeight=Math.max(maxHeight,above)}
    }
  }
  return {checked,intruding,maxHeight:Number(maxHeight.toFixed(3))}
}

// Measure the two actual cottage roofs twice: true vertical canopy clearance
// and how much roof the standard oblique camera loses behind a nearer crown.
function roofSamples(){
  const {scene,camera}=window.proofScene,foliage=[],roofs=[]
  scene.traverse(m=>{
    const ids=m.userData.tiles
    if(!ids?.includes(52))return
    const {position,color}=m.geometry.attributes
    for(let i=0;i<ids.length;i++){
      if(ids[i]!==52)continue
      const face=[0,1,2].map(n=>m.position.clone().fromBufferAttribute(position,i*3+n))
      const red=color.getX(i*3),green=color.getY(i*3)
      if(green>1.15*red)foliage.push(face)
      else if(red>1.35*green){
        const ys=face.map(v=>v.y),rise=Math.max(...ys)-Math.min(...ys)
        if([.18,.23].some(size=>Math.abs(rise-.39*size)<.00001))roofs.push(face)
      }
    }
  })
  function mask(top){
    const project=v=>top?[v.x,v.z,-v.y]:v.clone().project(camera).toArray()
    const leaves=foliage.map(t=>t.map(project))
    let hits=0,total=0
    for(const face of roofs){
      const [a,b,c]=face.map(project)
      for(let i=1;i<7;i++)for(let j=1;i+j<8;j++){
        const p=a.map((v,k)=>v+(b[k]-v)*i/8+(c[k]-v)*j/8)
        total++
        if(leaves.some(([a,b,c])=>{
          const x=b[0]-a[0],y=b[1]-a[1],u=c[0]-a[0],v=c[1]-a[1],det=x*v-y*u
          if(Math.abs(det)<1e-12)return false
          const m=((p[0]-a[0])*v-(p[1]-a[1])*u)/det,n=(x*(p[1]-a[1])-y*(p[0]-a[0]))/det
          return m>=0&&n>=0&&m+n<=1&&a[2]+m*(b[2]-a[2])+n*(c[2]-a[2])<p[2]-1e-6
        }))hits++
      }
    }
    return {hits,total}
  }
  return {faces:roofs.length,overhead:mask(true),camera:mask(false)}
}

export async function checkPlacement({person,withChart,snapshot}){
  await mkdir(out,{recursive:true})
  const before=await snapshot(),report=[]
  for(const width of [1120,390]){
    const writes=await withChart(person,width,async(page)=>{
      const act=control=>width===390?control.tap():control.click()
      const toggle=page.locator('#deck-view'),index=page.getByLabel('Select a place on the strategic map')
      for(const [key,name] of [['tile-24','alder'],['tile-52','cottages'],['fennec','pans'],['bend','bend'],['gate','ice'],['tile-58','ferry']]){
        if(!await index.isVisible())await act(toggle)
        await index.selectOption(key)
        await act(toggle)
        await page.locator('#coast-canvas:visible').waitFor()
        const title=await page.locator('#deck-name').innerText()
        await act(page.locator('#deck-close'))
        const normal=await pose(page)
        await page.screenshot({path:out+'/'+name+'-'+width+'.png'})
        await act(page.locator('#deck-plus'))
        let close=await pose(page)
        // The portrait ice overview frames both shores; continue through the actual zoom controls.
        for(let i=0;key==='gate'&&close[0]>3&&i<6;i++){
          await act(page.locator('#deck-plus'));close=await pose(page)
        }
        assert.ok(close[0]<normal[0])
        if(width===1120||name==='alder'||name==='ice')await page.screenshot({path:out+'/'+name+'-close-'+width+'.png'})
        const samples=name==='alder'?await page.evaluate(gateSamples):undefined
        const roofs=name==='cottages'?await page.evaluate(roofSamples):undefined
        if(roofs){assert.equal(roofs.faces,8);if(!baseline)assert.equal(roofs.camera.hits,0)}
        if(samples){assert.equal(samples.checked,660);if(!baseline)assert.equal(samples.intruding,0)}
        if(samples||roofs){
          const {x,y}=await page.evaluate(selectionPoint,samples?24:52)
          assert.equal(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,{x,y}),'coast-canvas')
          if(width===390)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y)
          assert.equal(await page.locator('#deck-name').innerText(),title)
          await act(toggle);assert.equal(await index.inputValue(),key);await act(toggle)
          await act(page.locator('#deck-close'))
        }
        await act(page.locator('#deck-wide'))
        const overview=await pose(page)
        assert.ok(overview[0]>normal[0])
        if(name==='ice')await page.screenshot({path:out+'/overview-'+width+'.png'})
        report.push({width,key,title,normal,close,overview,samples,roofs})
        console.log(width,key,title,samples??roofs??'')
      }
      // Return from the overview, then pan across the wharf without selecting its buildings.
      await act(page.locator('#deck-wide'))
      const start=await pose(page),y=305,x=width/2
      assert.equal(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,{x,y}),'coast-canvas')
      if(width===390){
        const touch=await page.context().newCDPSession(page)
        try{
          for(const [type,dx] of [['touchStart',0],['touchMove',14],['touchMove',62],['touchEnd',0]]){
            await touch.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+dx,y}]})
          }
        }finally{await touch.detach()}
      }else{
        await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+62,y,{steps:5});await page.mouse.up()
      }
      const end=await pose(page)
      assert.notDeepEqual(end,start)
      assert.equal(await page.locator('#deck-close').isVisible(),false,'Drag opened an inspector')
    })
    assert.deepEqual(writes,[])
  }
  assert.equal((await snapshot()).state,before.state)
  await writeFile(out+'/measurements.json',JSON.stringify(report,null,2)+'\n')
}

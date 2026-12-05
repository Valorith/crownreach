// Build the Site Worker, then run node tests/buyers-quay-trade.mjs --shoreline.
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'

async function sampleWater(){
  const T=await import('/world-assets/three.module.min.js')
  const {regionalPosition,hexRadius}=await import('/world-assets/coast-mesh.js')
  const {scene}=window.proofScene
  const source=scene.children.find(m=>m.material?.uniforms?.shoals)
  const tex=source.material.uniforms.shoals.value
  const {data,width,height}=tex.image
  const border=[]
  for(let x=0;x<width;x++)border.push(data[x],data[(height-1)*width+x])
  for(let y=1;y<height-1;y++)border.push(data[y*width],data[(y+1)*width-1])
  // Run the actual water material twice at identical world coordinates. Removing the
  // depth field must change real shore pixels and leave offshore pixels byte-identical.
  const gpu=new T.WebGLRenderer(),target=new T.WebGLRenderTarget(32,32)
  const sea=new T.Scene(),mat=source.material.clone(),plane=new T.Mesh(source.geometry,mat)
  plane.rotation.copy(source.rotation);sea.add(plane)
  const blank=new T.DataTexture(new Uint8Array([0]),1,1,T.RedFormat);blank.needsUpdate=true
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,20)
  camera.up.set(0,0,-1)
  const pole=regionalPosition({col:10,row:-7})
  const areas={north:[pole.x,-100],south:[pole.x,100],west:[-100,0],east:[100,0],
    arcticSurf:[pole.x,pole.z-1.35*hexRadius]}
  const pixels={}
  try{
    gpu.setRenderTarget(target)
    for(const [key,[x,z]] of Object.entries(areas)){
      camera.position.set(x,10,z);camera.lookAt(x,0,z)
      const draw=texture=>{
        mat.uniforms.shoals.value=texture;gpu.render(sea,camera)
        const rgba=new Uint8Array(32*32*4)
        gpu.readRenderTargetPixels(target,0,0,32,32,rgba)
        return rgba
      }
      const a=draw(tex),b=draw(blank)
      let changed=0
      for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])changed++
      pixels[key]=changed
    }
  }finally{target.dispose();blank.dispose();mat.dispose();gpu.dispose();gpu.forceContextLoss()}
  return {texture:[width,height],nonzeroBorder:border.filter(Boolean).length,pixels}
}

async function paint(page){
  return page.evaluate(async()=>{
    let previous='',steady=0
    for(let i=0;i<120;i++){
      await new Promise(requestAnimationFrame)
      const c=window.proofScene?.camera
      if(!c)continue
      const current=[c.top,...c.matrixWorld.elements].join(',')
      steady=current===previous?steady+1:0;previous=current
      if(steady>=4)return current
    }
    throw Error('Board camera did not settle')
  })
}

export async function checkShoreline({person,withChart,snapshot}){
  const out=process.env.CROWNREACH_SHORE_OUTPUT??'outputs/shoreline'
  await mkdir(out,{recursive:true})
  const initial=await snapshot(),reports=[]
  for(const width of [892,390]){
    const writes=await withChart(person,width,async(page)=>{
      await page.setViewportSize({width,height:width===892?996:844})
      const cdp=await page.context().newCDPSession(page)
      const btn=id=>page.locator('#'+id)
      const use=button=>width===390?button.tap():button.click()
      const view=async flat=>{
        const target=flat?page.locator('#paper-chart select'):btn('coast-canvas')
        if(!await target.isVisible())await use(btn('deck-view'))
        await target.waitFor({state:'visible'})
      }
      const shot=async name=>{await btn('coast-canvas').waitFor({state:'visible'});await paint(page);await page.screenshot({path:out+'/'+name+'-'+width+'.png'})}
      for(const id of ['tile-58','slip','bend','frost']){
        await view(true);await page.locator('#paper-chart select').selectOption(id)
        await view(false);await view(true)
        assert.equal(await page.locator('#paper-chart select').inputValue(),id)
        await view(false);await use(btn('deck-close'))
        await shot(id+'-close')
        if(id==='frost'){
          for(let i=0;i<5;i++)await use(btn('deck-minus'))
          await paint(page)
          // Pan from Cairnwick toward the open sea, retaining the north coast near the bottom.
          const canvas=await btn('coast-canvas').boundingBox()
          const from={x:Math.round(canvas.x+canvas.width*.52),y:Math.round(canvas.y+canvas.height*.35)}
          const to={x:from.x-Math.round(canvas.height*.13),y:from.y+Math.round(canvas.height*.42)}
          if(width===390){
            for(const [type,point] of [['touchStart',from],['touchMove',to],['touchEnd',null]])
              await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]})
          }else{
            await page.mouse.move(from.x,from.y);await page.mouse.down()
            await page.mouse.move(to.x,to.y,{steps:6});await page.mouse.up()
          }
          const pose=await paint(page)
          await shot('white-reach-north')
          reports.push({width,pose,water:await page.evaluate(sampleWater)})
        }
        await use(btn('deck-wide'));await shot(id+'-strategic')
      }
    })
    assert.deepEqual(writes,[])
  }
  assert.deepEqual(await snapshot(),initial)
  await writeFile(out+'/water.json',JSON.stringify(reports,null,2))
  for(const {width,water} of reports){
    console.log(width,water)
    assert.equal(water.nonzeroBorder,0,'clamped depth texture repeats its painted edge into the sea')
    const {arcticSurf,...offshore}=water.pixels
    assert.ok(arcticSurf>512,'the northern shore must retain its real shoals')
    assert.ok(Object.values(offshore).every(n=>n===0),'far sea must match native open-water shader')
  }
}

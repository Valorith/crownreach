// Offline import and rendering proof. Run from the repository with Chrome installed.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {chromium} from 'playwright-core'
const base=new URL('./',import.meta.url),root=new URL('../../node_modules/three/',base)
const manifest=JSON.parse(await readFile(new URL('manifest.json',base)))
const ids=['linen','salt','resin','coil'],marks=['Sailcloth','Salt','Rimepine pitch','Crownleaf hawser']
const regions=['Coast','Ochre March','White Reach','Rainward']
const body=regions.map((r,i)=>{
  const models=manifest.models.filter(m=>m.region===r)
  return '<section><h2>'+r+'</h2>'+models.map(m=>'<figure><canvas data-id="'+m.id+'"></canvas><figcaption>'+m.name+'</figcaption></figure>').join('')+
    '<aside><img width="32" height="32" src="/icons/'+ids[i]+'.svg"><span>'+marks[i]+'</span><img width="24" height="24" src="/icons/'+ids[i]+'.svg"></aside></section>'
}).join('')
const html=`<!doctype html><meta charset="utf-8"><style>
*{box-sizing:border-box}body{margin:0;background:#ede8dc;color:#253e39;font:16px Georgia,serif;padding:22px 28px 20px}
header{display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #5d7164;padding-bottom:10px}
h1{margin:0;font-weight:normal;letter-spacing:-1px;font-size:34px}header span{font:13px system-ui;color:#516359}
main{display:grid;grid-template-columns:repeat(4,1fr);margin-top:13px}section{padding:0 12px;border-right:1px solid #c5bfac}section:first-child{padding-left:0}section:last-child{border:0}
h2{font:600 13px system-ui;letter-spacing:2px;text-transform:uppercase;margin:0 0 5px;color:#566956}
figure{margin:0 0 12px}canvas{display:block;width:100%;height:212px}figcaption{font-size:18px;text-align:center}
aside{display:flex;align-items:center;gap:9px;border-top:1px solid #c5bfac;margin-top:10px;padding:10px 3px 0;font:14px system-ui}aside img:last-child{margin-left:auto}
</style><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script>
<header><h1>Crownreach Fieldworks</h1><span>Original asset library &nbsp; / &nbsp; Plate 01</span></header><main>${body}</main>`
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe'})
try{
  const page=await browser.newPage({viewport:{width:1200,height:670},deviceScaleFactor:1.25})
  await page.route('**/*',async r=>{
    const u=new URL(r.request().url());assert.equal(u.origin,'http://fieldworks.invalid')
    const p=u.pathname.slice(1)
    if(!p)return r.fulfill({contentType:'text/html',body:html})
    const dir=p.startsWith('three/')?root:base
    const data=await readFile(new URL(dir===root?p.slice(6):p,dir))
    return r.fulfill({contentType:p.endsWith('.js')?'text/javascript':p.endsWith('.svg')?'image/svg+xml':'model/gltf-binary',body:data})
  })
  await page.goto('http://fieldworks.invalid/')
  const proof=await page.evaluate(async models=>{
    const T=await import('three'),{GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
    const loader=new GLTFLoader(),proof=[]
    const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
    renderer.setPixelRatio(1.6);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
    for(const m of models){
      const {scene:asset}=await loader.loadAsync('/'+m.file)
      const world=new T.Scene(),bounds=new T.Box3().setFromObject(asset),extent=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3())
      let tris=0
      asset.traverse(o=>{if(o.isMesh){tris+=o.geometry.index.count/3;o.castShadow=true;o.receiveShadow=true}})
      if(tris!==m.triangles||!Number.isFinite(extent.length()))throw Error('Invalid geometry: '+m.id)
      world.add(asset,new T.HemisphereLight(0xfff6df,0xadada0,1.75))
      const light=new T.DirectionalLight(0xffedcf,2.45)
      light.position.set(-2,7,2);light.castShadow=true;light.shadow.mapSize.set(1024,1024)
      Object.assign(light.shadow.camera,{left:-1.8,right:1.8,top:1.8,bottom:-1.8,near:.1,far:14});light.shadow.normalBias=.007
      world.add(light)
      const ground=new T.Mesh(new T.PlaneGeometry(20,20),new T.ShadowMaterial({opacity:.19}))
      ground.rotation.x=-Math.PI/2;ground.position.y=bounds.min.y-.009;ground.receiveShadow=true;world.add(ground)
      const output=document.querySelector('[data-id="'+m.id+'"]')
      const w=output.clientWidth,h=output.clientHeight,aspect=w/h
      const camera=new T.OrthographicCamera(-aspect,aspect,1,-1,.01,40)
      camera.position.copy(center).add(new T.Vector3(2.15,1.45,3.1));camera.lookAt(center);camera.updateMatrixWorld()
      const coords=[];asset.traverse(o=>{if(!o.isMesh)return;const a=o.geometry.attributes.position;for(let i=0;i<a.count;i++)coords.push(new T.Vector3().fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld).applyMatrix4(camera.matrixWorldInverse))})
      const box=new T.Box3().setFromPoints(coords),size=box.getSize(new T.Vector3()),mid=box.getCenter(new T.Vector3())
      const half=Math.max(size.y/1.55,size.x/(1.65*aspect))
      camera.left=mid.x-half*aspect;camera.right=mid.x+half*aspect;camera.top=mid.y+half;camera.bottom=mid.y-half;camera.updateProjectionMatrix()
      renderer.setSize(w,h,false);renderer.render(world,camera)
      output.width=renderer.domElement.width;output.height=renderer.domElement.height
      const ctx=output.getContext('2d');ctx.drawImage(renderer.domElement,0,0)
      const pixels=ctx.getImageData(0,0,output.width,output.height).data
      let opaque=0;for(let j=3;j<pixels.length;j+=4)if(pixels[j]>245)opaque++
      if(opaque<output.width*output.height*.035)throw Error('Empty render '+m.id)
      proof.push({id:m.id,triangles:tris,coverage:Math.round(400*opaque/pixels.length)+'%'})
      world.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});light.dispose()
    }
    renderer.dispose()
    await Promise.all([...document.images].map(i=>i.decode()))
    return proof
  },manifest.models)
  await page.locator('body').screenshot({path:fileURLToPath(new URL('fieldworks-01.png',base))})
  console.table(proof)
}finally{await browser.close()}

// Offline import and rendering proof. Run from the repository with Chrome installed.
import assert from 'node:assert/strict'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {chromium} from 'playwright-core'
const base=new URL('./',import.meta.url),root=new URL('../../node_modules/three/',base)
const earlier=process.argv.includes('--previous')
const landing=process.argv.includes('--landing')
const pilotage=process.argv.includes('--pilotage')
const husbandry=process.argv.includes('--husbandry')
const farmstead=process.argv.includes('--farmstead')
const soundings=process.argv.includes('--soundings')
const roadstead=process.argv.includes('--roadstead')
const marketDay=process.argv.includes('--market-day')
const openwater=marketDay||husbandry||farmstead||soundings||roadstead||process.argv.includes('--openwater')
const waterfront=openwater||pilotage||landing||process.argv.includes('--waterfront')
const source=marketDay?new URL('../fieldworks-11/',base):husbandry?new URL('../fieldworks-10/',base):farmstead?new URL('../fieldworks-09/',base):soundings?new URL('../fieldworks-08/',base):roadstead?new URL('../fieldworks-07/',base):openwater?new URL('../fieldworks-06/',base):pilotage?new URL('../fieldworks-05/',base):landing?new URL('../fieldworks-04/',base):waterfront?new URL('../fieldworks-03/',base):earlier?new URL('../fieldworks-01/',base):base
const manifest=JSON.parse(await readFile(new URL('manifest.json',source)))
const body=manifest.models.map(m=>'<figure><canvas data-id="'+m.id+'"></canvas><figcaption>'+m.name+'<small>'+m.region+' · '+m.kind+'</small></figcaption></figure>').join('')
const html='<!doctype html><meta charset=utf-8><style>*{box-sizing:border-box}body{margin:0;background:#f0ebdd;color:#24443f;padding:24px 32px;font:18px Georgia}header{display:flex;align-items:baseline;justify-content:space-between;border-bottom:2px solid #55736a}h1{font-weight:normal;margin:0 0 8px}main{display:grid;grid-template-columns:repeat(3,1fr);gap:5px 24px}figure{margin:0;text-align:center}canvas{width:100%;height:193px;display:block}small,header span{display:block;font:12px system-ui;color:#5c695f;letter-spacing:.06em}figcaption{padding:4px 0 12px;border-bottom:1px solid #cbc4ab}small{margin-top:3px}</style><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><header><h1>Crownreach Fieldworks</h1><span>QUAY &amp; HINTERLAND · PLATE 02</span></header><main>'+body+'</main>'
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe'})
try{
  const page=await browser.newPage({viewport:{width:1200,height:670},deviceScaleFactor:1.25})
  await page.route('**/*',async r=>{
    const u=new URL(r.request().url());assert.equal(u.origin,'http://fieldworks.invalid')
    const p=u.pathname.slice(1)
    if(!p){
      const plate=waterfront?html.replace('QUAY &amp; HINTERLAND · PLATE 02','WORKING WATERFRONT · PLATE 03')
        .replace('</style>','main{grid-template-columns:repeat(4,1fr)}canvas{height:153px}figcaption img{width:24px;height:24px;vertical-align:middle;margin-right:6px}</style>')
        .replace(/<canvas data-id="([^"]+)"><\/canvas><figcaption>/g,'<canvas data-id="$1"></canvas><figcaption><img src="/icons/$1.svg" alt="">'):html
      return r.fulfill({contentType:'text/html',body:marketDay?plate.replace('WORKING WATERFRONT','MARKET DAY').replace('PLATE 03','PLATE 11'):husbandry?plate.replace('WORKING WATERFRONT','PASTURE &amp; MILL').replace('PLATE 03','PLATE 10'):farmstead?plate.replace('WORKING WATERFRONT','FIELD &amp; FOLD').replace('PLATE 03','PLATE 09'):soundings?plate.replace('WORKING WATERFRONT','SOUNDINGS FLEET').replace('PLATE 03','PLATE 08'):roadstead?plate.replace('WORKING WATERFRONT','ROADSTEAD FLOTILLA').replace('PLATE 03','PLATE 07'):openwater?plate.replace('WORKING WATERFRONT','OPEN WATER FLEET').replace('PLATE 03','PLATE 06'):pilotage?plate.replace('WORKING WATERFRONT','PILOTAGE &amp; BOATYARD').replace('PLATE 03','PLATE 05'):landing?plate.replace('WORKING WATERFRONT','FREIGHT LANDING').replace('PLATE 03','PLATE 04'):plate})
    }
    const dir=p.startsWith('three/')?root:source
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
  if(waterfront){
    const output=new URL(marketDay?'../../outputs/fieldworks-11/':husbandry?'../../outputs/fieldworks-10/':farmstead?'../../outputs/fieldworks-09/':soundings?'../../outputs/fieldworks-08/':roadstead?'../../outputs/fieldworks-07/':openwater?'../../outputs/fieldworks-06/':pilotage?'../../outputs/fieldworks-05/':landing?'../../outputs/fieldworks-04/':'../../outputs/fieldworks-03/',base)
    await mkdir(output,{recursive:true})
    if(openwater){
      const previews=await page.locator('canvas[data-id]').evaluateAll(canvases=>Object.fromEntries(canvases.map(canvas=>{
        const thumb=document.createElement('canvas')
        thumb.width=200;thumb.height=Math.round(200*canvas.height/canvas.width)
        thumb.getContext('2d').drawImage(canvas,0,0,thumb.width,thumb.height)
        return [canvas.dataset.id,thumb.toDataURL('image/webp',.84)]
      })))
      await writeFile(new URL('gallery-previews.json',output),JSON.stringify(previews))
    }
    if(soundings){
      const png=await page.evaluate(async models=>{
        const c=document.createElement('canvas');c.width=520;c.height=164
        const g=c.getContext('2d');g.fillStyle='#f0ebdd';g.fillRect(0,0,c.width,c.height)
        g.fillStyle='#24443f';g.font='20px Georgia';g.fillText('Fleet marks at inventory size',16,27)
        for(const [index,model] of models.slice(0,3).entries()){
          const img=document.querySelector('figure:has([data-id="'+model.id+'"]) img')
          await img.decode();const x=16+index*172
          g.font='15px Georgia';g.fillText(['Ship of the line','Frigate','Sloop'][index],x,59)
          for(const [offset,size] of [[0,24],[65,32]]){
            const mark=document.createElement('canvas');mark.width=mark.height=size
            const ctx=mark.getContext('2d');ctx.drawImage(img,0,0,size,size)
            ctx.globalCompositeOperation='source-in';ctx.fillStyle='#34443f';ctx.fillRect(0,0,size,size)
            g.drawImage(mark,x+offset,101-size);g.font='12px system-ui';g.fillText(size+' px',x+offset,122)
          }
        }
        return c.toDataURL('image/png').split(',')[1]
      },manifest.models)
      await writeFile(new URL('fleet-marks-native.png',output),Buffer.from(png,'base64'))
    }
    await page.locator('body').screenshot({path:fileURLToPath(new URL(marketDay?'market-day.png':husbandry?'pasture-and-mill.png':farmstead?'field-and-fold.png':soundings?'soundings-fleet.png':roadstead?'roadstead-flotilla.png':openwater?'open-water.png':pilotage?'harbour-pilotage.png':landing?'freight-landing.png':'working-waterfront.png',output))})
  }else{
    for(const m of manifest.models) await page.locator('[data-id='+m.id+']').screenshot({path:fileURLToPath(new URL('previews/'+m.id+'.png',base))})
    if(!earlier) await page.locator('body').screenshot({path:fileURLToPath(new URL('fieldworks-02.png',base))})
  }
  console.table(proof)
}finally{await browser.close()}

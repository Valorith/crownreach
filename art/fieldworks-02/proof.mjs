// Offline import and rendering proof. Run from the repository with Chrome installed.
import assert from 'node:assert/strict'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {chromium} from 'playwright-core'
const base=new URL('./',import.meta.url),root=new URL('../../node_modules/three/',base)
const plates=[
  ['--castleyard',36,'LAND MILITARY AND FORTIFICATIONS','castleyard-shelf'],
  ['--watchyard',35,'CAMP AND CASTLE YARD','watchyard-shelf'],
  ['--traditions',34,'CULTURE, FAITH AND FESTIVALS','traditions-shelf'],
  ['--festivals',33,'CULTURE, FAITH AND FESTIVALS','festival-shelf'],
  ['--recovery',32,'WEATHER, DISASTERS AND RECOVERY','recovery-shelf'],
  ['--weather',31,'WEATHER, DISASTERS AND RECOVERY','weather-shelf'],
  ['--habitats',30,'FLORA AND WILDLIFE','habitats-shelf'],
  ['--wildlife',29,'FLORA AND WILDLIFE','wildlife-shelf'],
  ['--reliefs',28,'TERRAIN AND LANDMARKS','terrain-shelf'],
  ['--landforms',27,'TERRAIN AND LANDMARKS','landforms'],
  ['--expeditions',26,'EXPLORATION, DIPLOMACY AND FRONTIERS','frontiers'],
  ['--frontiers',25,'EXPLORATION, DIPLOMACY AND FRONTIERS','frontiers'],
  ['--headworks',24,'CIVIL ENGINEERING AND WATERWORKS','headworks'],
  ['--waterworks',23,'CIVIL ENGINEERING AND WATERWORKS','watercourses'],
  ['--waybills',22,'OVERLAND TRANSPORT AND LOGISTICS','waybills'],
  ['--road-train',21,'OVERLAND TRANSPORT AND LOGISTICS','road-train'],
  ['--headwaters',20,'MINING, QUARRYING AND FORESTRY','headwaters-and-highcuts'],
  ['--extraction',19,'MINING, QUARRYING AND FORESTRY','cut-and-coppice'],
  ['--guilds',18,'CRAFTING AND INDUSTRY','guild-workshops'],
  ['--workshops',17,'CRAFTING AND INDUSTRY','workshops'],
  ['--assembly',16,'CIVIC SERVICES AND GOVERNANCE','civic-assembly'],
  ['--commons',15,'THE CIVIC COMMONS','civic-commons'],
  ['--quarters',14,'COURTS AND QUARTERS','courts-and-quarters'],
  ['--hearths',13,'HEARTHS AND LANES','hearths-and-lanes'],
  ['--buyers-quay',12,'BUYERS’ QUAY','buyers-quay'],
  ['--market-day',11,'MARKET DAY','market-day'],
  ['--husbandry',10,'PASTURE &amp; MILL','pasture-and-mill'],
  ['--farmstead',9,'FIELD &amp; FOLD','field-and-fold'],
  ['--soundings',8,'SOUNDINGS FLEET','soundings-fleet'],
  ['--roadstead',7,'ROADSTEAD FLOTILLA','roadstead-flotilla'],
  ['--openwater',6,'OPEN WATER FLEET','open-water'],
  ['--pilotage',5,'PILOTAGE &amp; BOATYARD','harbour-pilotage'],
  ['--landing',4,'FREIGHT LANDING','freight-landing'],
  ['--waterfront',3,'WORKING WATERFRONT','working-waterfront'],
  ['--previous',1,'',''],
]
const [,number,title,slug]=plates.find(([flag])=>process.argv.includes(flag))??['',2,'','']
const plateNo=String(number).padStart(2,'0'),folder='fieldworks-'+plateNo
const waterfront=number>=3,openwater=number>=6,soundings=number===8
const source=new URL('../'+folder+'/',base)
const manifest=JSON.parse(await readFile(new URL('manifest.json',source)))
// A completion plate renders both collections under the same camera convention.
let models=manifest.models
const earlierMedia=new Map()
if(number===24||number===36){
  const previous=[]
  const earlier=number===36?[['fieldworks-03',4],['fieldworks-35',20]]:[['fieldworks-04',2],['fieldworks-23',20]]
  for(const [dir,count] of earlier){
    const from=new URL('../'+dir+'/',base)
    const rows=JSON.parse(await readFile(new URL('manifest.json',from))).models.filter(m=>m.primaryPack===(number===36?'land-military':'civil-waterworks'))
    assert.equal(rows.length,count)
    for(const item of rows)for(const path of [item.file,item.iconFile])earlierMedia.set(path,from)
    previous.push(...rows)
  }
  models=[...previous,...models]
  assert.equal(models.length,50)
  assert.equal(new Set(models.map(m=>m.id)).size,50)
}
if(number===22){
  assert.equal(models.length,26)
  assert.equal(new Set(models.map(m=>m.id)).size,26)
  assert.ok(models.every(m=>m.primaryPack==='overland-logistics'))
}
if(number===17){
  assert.equal(models.length,22)
  assert.equal(new Set(models.map(m=>m.id)).size,22)
}
if(number===16||number===18||number===20||number===26||number===28||number===30||number===32||number===34){
  const guilds=number===18
  assert.equal(models.length,guilds?28:30)
  const previous=new URL(number===34?'../fieldworks-33/':number===32?'../fieldworks-31/':number===30?'../fieldworks-29/':number===28?'../fieldworks-27/':number===26?'../fieldworks-25/':number===20?'../fieldworks-19/':guilds?'../fieldworks-17/':'../fieldworks-15/',base)
  const commons=JSON.parse(await readFile(new URL('manifest.json',previous))).models
  assert.equal(commons.length,guilds?22:20)
  for(const item of commons){
    for(const path of [item.file,item.iconFile])earlierMedia.set(path,previous)
  }
  models=[...commons,...models]
  assert.equal(new Set(models.map(m=>m.id)).size,50)
  assert.ok(models.every(m=>m.primaryPack===(number===34?'culture-faith-festivals':number===32?'weather-recovery':number===30?'flora-wildlife':number===28?'terrain-landmarks':number===26?'exploration-diplomacy-frontiers':number===20?'mining-quarrying-forestry':guilds?'crafting-industry':'civic-services-governance')))
}
const body=models.map(m=>'<figure><canvas data-id="'+m.id+'"></canvas><figcaption>'+m.name+'<small>'+m.region+' · '+m.kind+'</small></figcaption></figure>').join('')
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
      return r.fulfill({contentType:'text/html',body:waterfront?plate.replace('WORKING WATERFRONT',title).replace('PLATE 03',number===18?'PLATES 17 + 18':number===16?'PLATES 15 + 16':'PLATE '+plateNo):plate})
    }
    const dir=p.startsWith('three/')?root:(earlierMedia.get(p)??source)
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
  },models)
  if(waterfront){
    const output=new URL('../../outputs/'+folder+'/',base)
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
    await page.locator('body').screenshot({path:fileURLToPath(new URL(slug+'.png',output))})
  }else{
    for(const m of manifest.models) await page.locator('[data-id='+m.id+']').screenshot({path:fileURLToPath(new URL('previews/'+m.id+'.png',base))})
    if(number!==1) await page.locator('body').screenshot({path:fileURLToPath(new URL('fieldworks-02.png',base))})
  }
  console.table(proof)
}finally{await browser.close()}

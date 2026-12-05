// Two widths, one retained synthetic charter and only GETs after founding.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {fixture,captain,origin} from './fixtures/site-world.mjs'
import {observeBoard} from './fixtures/fleet-portraits.mjs'

const baseline=process.argv.includes('--before'),stage=baseline?'before':'after'
const inspector=process.argv.includes('--inspector'),audit=inspector&&process.argv.includes('--audit')
const caption=audit?'inspector-before':stage
const out=inspector?'outputs/fieldworks-28':'outputs/fieldworks-27'
mkdirSync(out,{recursive:true})
const f=fixture({legacy:false})
let browser
try{
  f.migrate()
  const user=captain(f)
  await user.login('pass-walker')
  assert.equal((await user.request('/found',{name:'Headland walkers',path:'merchant',mooring:0})).status,201)
  const saved=()=>f.sql.prepare('SELECT revision,state FROM crw_sea').get()
  const prior=saved()
  const rows=[]
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args:['--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
  for(const width of [1120,390]){
    const ctx=await browser.newContext({viewport:{width,height:width===390?844:740},hasTouch:width===390,reducedMotion:'reduce',serviceWorkers:'block'})
    try{
      await ctx.addInitScript(observeBoard)
      await ctx.route('**/*',async route=>{
        const url=new URL(route.request().url())
        assert.equal(url.origin,origin);assert.equal(route.request().method(),'GET')
        assert.ok(!url.pathname.startsWith('/catalog'))
        const res=await user.request(url.pathname+url.search)
        await route.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:Buffer.from(await res.arrayBuffer())})
      })
      const page=await ctx.newPage(),act=el=>width===390?el.tap():el.press('Enter')
      await page.goto(origin+'/')
      await page.waitForFunction(()=>Number(document.querySelector('#coast-canvas')?.dataset.draws)>0)
      const selectSite=async id=>{
        await act(page.locator('#deck-view'))
        await page.getByLabel('Select a place on the strategic map').selectOption('tile-'+id)
        await act(page.locator('#deck-view'))
      }
      await selectSite(40)
      assert.equal(await page.locator('#deck-name').innerText(),'Kingshollow Pass')
      for(const scale of ['close','district','overview']){
        if(scale==='district'){
          const priorTop=await page.evaluate(()=>window.proofScene.camera.top)
          await act(page.locator('#deck-minus'));await act(page.locator('#deck-minus'))
          await page.waitForFunction(top=>window.proofScene.camera.top>top*1.9,priorTop)
        }
        if(scale==='overview')await act(page.locator('#deck-wide'))
        const result=await page.evaluate(async ({scale,baseline})=>{
          const {scene,camera,canvas}=window.proofScene
          const {geography}=await import('/world-assets/coast-mesh.js')
          const {Raycaster,Vector3}=await import('/world-assets/three.module.min.js')
          let last='',stable=0
          for(let n=0;n<300;n++){
            await new Promise(requestAnimationFrame)
            const key=[camera.top,...camera.matrixWorld.elements].map(v=>v.toFixed(4)).join(',')
            stable=key===last?stable+1:0;last=key
            if(stable>=6)break
          }
          if(stable<6)throw Error('Camera did not settle')
          const group=scene.children.find(o=>o.isGroup&&o.children.some(m=>m.userData.tiles?.includes(40)))
          const parcel=group.children.find(m=>m.userData.tiles.includes(40))
          const p=geography[40],rect=canvas.getBoundingClientRect()
          const screen=v=>{const a=v.clone().project(camera);return {x:rect.left+(.5+.5*a.x)*rect.width,y:rect.top+(.5-.5*a.y)*rect.height}}
          const ray=new Raycaster(),points=[],triangles=[]
          for(let i=0;i<parcel.userData.tiles.length;i++){
            if(parcel.userData.tiles[i]!==40)continue
            const face=[];triangles.push(face)
            for(let k=0;k<3;k++){
              const v=new Vector3().fromBufferAttribute(parcel.geometry.attributes.position,i*3+k)
              face.push(v);if(v.y>p.y+.18)points.push(v)
            }
          }
          const proj=points.map(screen),xs=proj.map(p=>p.x),ys=proj.map(p=>p.y)
          const hits=[]
          for(const [dx,dz] of [[-.43,0],[0,0],[.44,0]]){
            ray.set(new Vector3(p.x+dx,4,p.z+dz),new Vector3(0,-1,0))
            const hit=ray.intersectObject(group,true)[0],pt=screen(hit.point)
            hits.push({x:Math.round(pt.x),y:Math.round(pt.y),aboveCentre:+(hit.point.y-p.y).toFixed(3),tile:hit.object.userData.tiles[hit.faceIndex],clear:document.elementFromPoint(pt.x,pt.y)===canvas})
          }
          // Find a neighboring patch through the actual visible land mesh and UI hit layer.
          let neighbor=null
          if(scale==='district'){
            for(let y=Math.round(rect.height*.26);!neighbor && y<rect.height*.72;y+=18){
              for(let x=Math.round(rect.width*.16);x<rect.width*.85;x+=18){
                if(document.elementFromPoint(rect.left+x,rect.top+y)!==canvas)continue
                ray.setFromCamera({x:2*x/rect.width-1,y:1-2*y/rect.height},camera)
                const hit=ray.intersectObject(group,true)[0],id=hit?.object.userData.tiles[hit.faceIndex]
                if(!Number.isInteger(id)||id===40||!geography[id])continue
                if(Math.hypot(geography[id].x-p.x,geography[id].z-p.z)>3.55)continue
                neighbor={x:Math.round(rect.left+x),y:Math.round(rect.top+y),id};break
              }
            }
          }
          const throat=[-.30,0,.30].map(offset=>{
            ray.set(new Vector3(p.x,4,p.z+offset),new Vector3(0,-1,0))
            const ground=ray.intersectObject(parcel)[0].point,pt=screen(ground)
            const element=document.elementFromPoint(pt.x,pt.y)
            ray.setFromCamera({x:2*(pt.x-rect.left)/rect.width-1,y:1-2*(pt.y-rect.top)/rect.height},camera)
            const front=ray.intersectObject(group,true)[0]
            return {x:Math.round(pt.x),y:Math.round(pt.y),exposed:element===canvas,
              tile:front?.object.userData.tiles[front.faceIndex],surfaceGap:+ground.distanceTo(front.point).toFixed(3)}
          })
          let contact=null
          if(!baseline && scale==='close'){
            const {passShoulders}=await import('/world-assets/pass-shoulders.js')
            const base=new Map()
            passShoulders((...args)=>{for(const v of args.slice(0,3))if(v[1]===0)base.set(v.join(','),v)})
            const errors=[],radii=[]
            for(const [u,,v] of base.values()){
              const x=p.x+u*2.05,z=p.z+v*2.05
              const vs=triangles.flat().filter(pt=>Math.abs(pt.x-x)<.00001&&Math.abs(pt.z-z)<.00001)
              if(!vs.length)throw Error('Missing landmark base vertex')
              const foot=Math.min(...vs.map(pt=>pt.y))
              ray.set(new Vector3(x,foot+.012,z),new Vector3(0,-1,0))
              const ground=ray.intersectObject(parcel)[0]
              if(!ground || ground.object.userData.tiles[ground.faceIndex]!==40)throw Error('Foot off parcel')
              errors.push(Math.abs(ground.point.y-foot-.004))
              radii.push(Math.hypot(x-p.x,z-p.z))
            }
            contact={bases:base.size,seatError:Math.max(...errors),radius:Math.max(...radii)}
          }
          return {neighbor,contact,throat,triangles:triangles.length,span:+(camera.top*2).toFixed(2),box:[Math.floor(Math.min(...xs)),Math.floor(Math.min(...ys)),Math.ceil(Math.max(...xs)),Math.ceil(Math.max(...ys))],hits}
        },{scale,baseline})
        assert.ok(result.hits.every(h=>h.tile===40))
        if(!baseline){
          assert.ok(result.hits[0].aboveCentre>.3 && result.hits[2].aboveCentre>.23)
          assert.ok(Math.abs(result.hits[1].aboveCentre)<.03)
        }
        if(result.contact){
          assert.equal(result.contact.bases,14)
          assert.ok(result.contact.seatError<.00001 && result.contact.radius<1.10)
        }
        if(inspector && scale!=='overview'){
          assert.ok(await page.locator('#deck-close').isVisible())
          if(!audit)assert.ok(result.throat.every(pt=>pt.exposed && pt.tile===40),'Inspector covers the passage: '+JSON.stringify(result.throat))
          for(const pt of result.throat.filter(hit=>hit.exposed)){
            assert.ok(pt.surfaceGap<.01,'A shoulder visually covers the sampled ground')
            if(width===390)await page.touchscreen.tap(pt.x,pt.y);else await page.mouse.click(pt.x,pt.y)
            assert.equal(await page.locator('#deck-name').innerText(),'Kingshollow Pass')
          }
        }
        rows.push({width,scale,...result})
        await page.screenshot({path:out+'/'+caption+'-'+scale+'-'+width+'.png'})
        if(scale==='district' && !baseline){
          const n=result.neighbor;assert.ok(n,'No exposed adjacent ground at district distance')
          if(width===390)await page.touchscreen.tap(n.x,n.y);else await page.mouse.click(n.x,n.y)
          assert.notEqual(await page.locator('#deck-name').innerText(),'Kingshollow Pass')
          await act(page.locator('#deck-view'))
          assert.equal(await page.getByLabel('Select a place on the strategic map').inputValue(),'tile-'+n.id)
          await page.getByLabel('Select a place on the strategic map').selectOption('tile-40')
          await act(page.locator('#deck-view'))
        }
        if(scale!=='overview' && (baseline || scale==='close')){
          const pt=result.hits.find(h=>h.clear)
          assert.ok(pt,'No exposed pick target')
          if(width===390)await page.touchscreen.tap(pt.x,pt.y);else await page.mouse.click(pt.x,pt.y)
          assert.match(await page.locator('#deck-name').innerText(),/Kingshollow Pass/)
        }
      }
      await act(page.locator('#deck-view'))
      assert.equal(await page.getByLabel('Select a place on the strategic map').inputValue(),'tile-40')
    }finally{await ctx.close()}
  }
  assert.deepEqual(saved(),prior)
  writeFileSync(out+'/'+caption+'-terrain.json',JSON.stringify(rows,null,2)+'\n')
  console.log(JSON.stringify(rows))
}finally{await browser?.close();f.close()}

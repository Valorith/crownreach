// Compare two synthetic saved ownership layouts. The browser sees only the
// Worker projection. Neither branch files an order or edits a deadline.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {fixture,captain,origin} from './fixtures/site-world.mjs'
import {observeBoard} from './fixtures/fleet-portraits.mjs'
import {drawMooringSight} from '../world/mooring-sight.js'

const threeScales=process.argv.includes('--expeditions')
const out=threeScales?'outputs/fieldworks-26':'outputs/fieldworks-25'
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-networking','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const results=[]
try{
  for(const occupied of [false,true]){
    const f=fixture({legacy:false})
    try{
      f.migrate()
      const owner=captain(f),visitor=captain(f)
      await owner.login('survey-holder');await visitor.login('survey-visitor')
      const founded=await(await owner.request('/found',{name:'Coastal survey',path:'merchant',mooring:0})).json()
      if(occupied){
        const world=JSON.parse(f.sql.prepare('SELECT state FROM crw_sea').get().state)
        for(const id of [24,35])world.owners[id]=founded.me.seat
        f.sql.prepare('UPDATE crw_sea SET state=?').run(JSON.stringify(world))
      }
      const stored=()=>f.sql.prepare('SELECT revision,state FROM crw_sea').get()
      const prior=stored()
      const view=await(await visitor.request('/state')).json()
      const facts=view.entrance.ports.find(p=>p.home===0)
      assert.equal(facts.open,occupied?0:2)
      assert.equal(facts.held,occupied?2:0)
      assert.ok(!view.kingdoms[founded.me.seat].order)
      let vertices=0
      drawMooringSight(()=>vertices+=24,occupied)
      for(const width of [1120,390]){
        const ctx=await browser.newContext({viewport:{width,height:width===390?844:740},hasTouch:width===390,reducedMotion:'reduce',serviceWorkers:'block'})
        try{
          await ctx.addInitScript(observeBoard)
          await ctx.route('**/*',async route=>{
            const u=new URL(route.request().url())
            assert.equal(u.origin,origin);assert.equal(route.request().method(),'GET')
            assert.ok(!u.pathname.startsWith('/catalog'))
            const res=await visitor.request(u.pathname+u.search)
            await route.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:Buffer.from(await res.arrayBuffer())})
          })
          const page=await ctx.newPage()
          const use=el=>width===390?el.tap():el.press('Enter')
          await page.goto(origin+'/')
          await page.waitForFunction(()=>Number(document.querySelector('#coast-canvas')?.dataset.draws)>0)
          await use(page.getByRole('button',{name:'Choose a charter',exact:true}))
          await page.locator('#deck-merchant').check()
          await use(page.locator('#moor-found-open'))
          for(let step=0;step<view.entrance.ports.length && await page.locator('#coast-canvas').getAttribute('data-mooring')!=='0';step++)await use(page.locator('#moor-next'))
          assert.equal(await page.locator('#deck-name').innerText(),'Hearth Quay')
          await page.locator('#coast-canvas[data-mooring="0"]').waitFor({timeout:4000})
          assert.match(await page.locator('#deck-detail').innerText(),new RegExp(facts.open+' open landing'))
          for(const scale of (threeScales?['close','middle','wide']:['close','wide'])){
            if(scale==='middle'){
              const closeSpan=await page.evaluate(()=>window.proofScene.camera.top)
              await use(page.locator('#deck-minus'))
              await page.waitForFunction(close=>window.proofScene.camera.top>=close*1.41,closeSpan,{timeout:8000})
            }
            if(scale==='wide')await use(page.locator('#deck-wide'))
            await page.waitForFunction(({vertices,scale})=>{
              const f=window.proofScene
              if(!f||document.querySelector('#deck-wide').getAttribute('aria-pressed')!==String(scale==='wide'))return false
              const obj=f.scene.children.find(o=>o.userData.tiles?.every(id=>id===0)&&o.geometry?.attributes.position.count===vertices)
              if(!obj)return false
              const pos=obj.geometry.attributes.position,r=f.canvas.getBoundingClientRect(),v=obj.position.clone()
              const xs=[],ys=[]
              for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(obj.matrixWorld).project(f.camera);xs.push(r.left+(1+v.x)*r.width/2);ys.push(r.top+(1-v.y)*r.height/2)}
              const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys)
              const box={x:Math.round(left),y:Math.round(top),w:Math.round(right-left),h:Math.round(bottom-top)}
              const key=scale+JSON.stringify(box)
              const stable=window.frontierPose?.key===key?(window.frontierPose.stable+1):0
              const centre=document.elementFromPoint((left+right)/2,(top+bottom)/2)
              window.frontierPose={key,stable,box,centreIsCanvas:centre===f.canvas}
              return stable>=4
            },{vertices,scale},{polling:'raf',timeout:8000})
            const {box,centreIsCanvas}=await page.evaluate(()=>window.frontierPose)
            assert.ok(centreIsCanvas && box.x>=4 && box.x+box.w<=width-4)
            assert.ok(box.w>1&&box.h>1)
            let footDepths
            if(threeScales&&scale==='close'){
              footDepths=await page.evaluate(async vertices=>{
                const {Raycaster,Vector3}=await import('/world-assets/three.module.min.js')
                const {scene}=window.proofScene
                const sight=scene.children.find(o=>o.userData.tiles?.every(id=>id===0)&&o.geometry?.attributes.position.count===vertices)
                const land=scene.children.find(o=>o.isGroup&&o.children.some(m=>m.userData.tiles?.includes(0)))
                const depths=[]
                // Each square leg starts with four side quads. Average the four
                // lower corners and raycast against the real land and buildings.
                for(let foot=0;foot<4;foot++){
                  const pos=sight.geometry.attributes.position,centre=new Vector3()
                  for(let side=0;side<4;side++)centre.add(new Vector3().fromBufferAttribute(pos,(foot*4+side)*6))
                  sight.localToWorld(centre.multiplyScalar(.25))
                  const ray=new Raycaster(new Vector3(centre.x,centre.y+2,centre.z),new Vector3(0,-1,0))
                  const hit=ray.intersectObject(land,true)[0]
                  if(!hit)throw Error('Sight leg misses the parcel')
                  depths.push(Number((hit.point.y-centre.y).toFixed(4)))
                }
                return depths
              },vertices)
              assert.ok(footDepths.every(d=>d>=-.002&&d<.018),'Sight feet must meet exposed ground: '+footDepths)
            }
            results.push({occupied,width,scale,vertices,box,centreIsCanvas,footDepths})
            await page.screenshot({path:out+'/'+(occupied?'held':'open')+'-'+scale+'-'+width+'.png'})
          }
        }finally{await ctx.close()}
      }
      assert.deepEqual(stored(),prior)
    }finally{f.close()}
  }
}finally{await browser.close()}
writeFileSync(out+'/survey-views.json',JSON.stringify(results,null,2)+'\n')
console.table(results.map(({box,...r})=>({...r,...box})))

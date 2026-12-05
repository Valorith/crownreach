// Compare two synthetic saved ownership layouts. The browser sees only the
// Worker projection. Neither branch files an order or edits a deadline.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {fixture,captain,origin} from './fixtures/site-world.mjs'
import {observeBoard} from './fixtures/fleet-portraits.mjs'
import {drawMooringSight} from '../world/mooring-sight.js'

const out='outputs/fieldworks-25'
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
          for(const scale of ['close','wide']){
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
              const key=JSON.stringify(box)
              const stable=window.frontierPose?.key===key?(window.frontierPose.stable+1):0
              const centre=document.elementFromPoint((left+right)/2,(top+bottom)/2)
              window.frontierPose={key,stable,box,centreIsCanvas:centre===f.canvas}
              return stable>=4
            },{vertices,scale},{polling:'raf',timeout:8000})
            const {box,centreIsCanvas}=await page.evaluate(()=>window.frontierPose)
            assert.ok(centreIsCanvas && box.x>=4 && box.x+box.w<=width-4)
            assert.ok(box.w>1&&box.h>1)
            results.push({occupied,width,scale,vertices,box,centreIsCanvas})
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

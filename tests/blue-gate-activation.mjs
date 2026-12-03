// Run the real deck on read-only chart projections. The application bootstrap never starts.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {assets} from '../world/assets.mjs'

const chrome=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium'].find(p=>p&&existsSync(p))
const browser=await chromium.launch({executablePath:chrome})
try{
  for(const input of ['keyboard','mouse','touch']){
    const touch=input==='touch'
    const context=await browser.newContext({viewport:touch?{width:390,height:844}:{width:1120,height:760},
      hasTouch:touch,reducedMotion:input==='mouse'?'no-preference':'reduce',serviceWorkers:'block'})
    try{
      const errors=[],unexpected=[]
      await context.route('**/*',async route=>{
        const req=route.request(),url=new URL(req.url()),asset=assets.get(url.pathname)
        if(req.method()!=='GET'||url.origin!=='http://atlas.invalid'||!asset){
          unexpected.push(req.method()+' '+url.pathname);return route.abort()
        }
        let body=await readFile(asset[0])
        if(url.pathname==='/')body=body.toString().replace(/<script type="module" src="\/pilot.js">[\s\S]*?<\/script>/,'')
        return route.fulfill({body,contentType:asset[1]})
      })
      const page=await context.newPage()
      page.on('pageerror',e=>errors.push(e.message))
      await page.goto('http://atlas.invalid/')
      await page.evaluate(async()=>{
        // Save genuine browser records so one round can exercise Chromium's batched delivery
        // deterministically, regardless of how quickly the machine completes the two clicks.
        window.records=[];window.batchCanvas=false
        const Observer=window.IntersectionObserver
        window.IntersectionObserver=class extends Observer{
          constructor(callback,options){
            super((entries,observer)=>{
              if(window.batchCanvas&&entries[0].target.id==='coast-canvas'){
                window.records.push(...entries)
                window.deliver=()=>{window.batchCanvas=false;callback(window.records.splice(0),observer)}
              }else callback(entries,observer)
            },options)
          }
        }
        const {deck}=await import('/deck.js'),{ochre,arrival}=await import('/regional-catalog.js')
        const {whiteReach,hardIce}=await import('/winter-catalog.js')
        let snapshot
        window.writes=[];window.activations=[]
        document.addEventListener('click',e=>{
          if(e.target.closest('[data-site="gate"]'))window.activations.push(e.detail)
        })
        const blocked=()=>{window.writes.push('unexpected operation');throw Error('Read-only deck')}
        const paint=deck({submit:blocked,found:blocked,moveMooring:blocked,standWatch:blocked,signalTow:blocked,
          readChart:()=>snapshot,reload:blocked,acknowledge:blocked})
        window.showIce=tide=>{
          const course=(region,way)=>arrival(region,way,0,tide+2)
          const me={seat:0,name:'Reader',home:4,mooring:4,stores:6,seals:0,burden:1,policy:'harvest',order:null,supplied:[]}
          const winter={hard:hardIce(tide),changes:hardIce(tide)?18:23,stock:{frost:2,drift:2},berths:2,purse:4,pitch:0,
            nets:4,extraCatch:0,gathering:{},catchShare:0,courses:{runners:course(whiteReach,'runners'),cutter:course(whiteReach,'cutter')}}
          const ochreView={id:'ochre',price:3,loadCost:1,stock:0,supply:{rose:2,fennec:1},
            courses:{ridge:course(ochre,'ridge'),barge:course(ochre,'barge')}}
          snapshot={tide,forecast:[{region:0}],regions:['Coast'],routes:[],contacts:[],moorings:[],journal:[],
            kingdoms:[{name:me.name,seat:0,home:4}],owners:Array(120).fill(null),entrance:{capital:4},me,
            interregions:{own:{credit:0},regions:[ochreView],winter,fishery:{tile:48}}}
          paint(snapshot)
        }
        window.showIce(16)
      })
      const use=b=>input==='keyboard'?b.press('Enter'):touch?b.tap():b.click()
      const gate=page.locator('#strategic-atlas [data-site="gate"]'),wide=page.locator('#deck-wide'),toggle=page.locator('#deck-view')
      const approach=async()=>{
        await gate.waitFor({state:'visible'})
        const before=await page.evaluate(()=>activations.length)
        await use(gate)
        await page.waitForFunction(()=>document.querySelector('#strategic-atlas').hidden&&
          document.activeElement.id==='deck-name'&&document.activeElement.textContent==='Blue Gate',null,{timeout:5000})
        assert.equal(await page.evaluate(()=>activations.length),before+1)
      }
      await page.locator('.bridge-ready').waitFor()
      await use(wide);await approach()
      for(let round=0;round<(input==='keyboard'?4:2);round++){
        await use(wide);await gate.waitFor({state:'visible'})
        for(const [tide,road] of [[15,'firm'],[18,'broken'],[16,'last-ice']]){
          await page.evaluate(t=>window.showIce(t),tide)
          assert.equal(await page.locator('#coast-canvas').getAttribute('data-ice-road'),road)
        }
        const batch=round%2===0
        if(batch)await page.evaluate(()=>{window.batchCanvas=true})
        await use(toggle)
        assert.equal(await page.locator('#paper-chart select').inputValue(),'gate')
        if(batch)await page.waitForFunction(()=>records.some(e=>e.intersectionRatio===0))
        await use(toggle)
        if(batch){
          await page.waitForFunction(()=>records.at(-1)?.intersectionRatio>.002)
          await page.evaluate(()=>deliver())
        }
        assert.equal(await toggle.evaluate(b=>b===document.activeElement),true)
        await approach()
      }
      const canvas=page.locator('#coast-canvas'),places=page.locator('#paper-chart select')
      const banner=page.locator('#bridge-status'),resume=page.locator('#back-bridge')
      const beacon=page.locator('#paper-chart button[data-inspect="gate"]')
      // Loss can interrupt the 3D inspector or a chart that already works without WebGL.
      if(input!=='mouse'){
        await use(toggle)
        if(touch)await places.focus();else await beacon.focus()
      }
      await page.evaluate(()=>{
        const c=document.querySelector('#coast-canvas')
        window.graphics={extension:c.getContext('webgl2').getExtension('WEBGL_lose_context'),frames:0,restores:0}
        const schedule=window.requestAnimationFrame.bind(window)
        window.requestAnimationFrame=cb=>{graphics.frames++;return schedule(cb)}
        c.addEventListener('webglcontextrestored',()=>graphics.restores++)
        graphics.extension.loseContext()
      })
      await banner.waitFor()
      if(input==='mouse'){
        assert.ok(await banner.evaluate(b=>b===document.activeElement))
        await use(page.locator('#paper-fallback'))
      }else{
        assert.ok(await places.isVisible(),'Graphics loss must leave the open chart available')
        assert.ok(await (touch?places:beacon).evaluate(b=>b===document.activeElement))
      }
      assert.equal(await places.inputValue(),'gate')
      assert.equal(await page.locator('#deck-name').textContent(),'Blue Gate')
      await places.selectOption('frost');await places.focus()
      assert.equal(await page.locator('#deck-name').textContent(),'Cairnwick Station')
      const idle=async stage=>{
        const frames=await page.evaluate(()=>graphics.frames),draws=await canvas.getAttribute('data-draws')
        await page.waitForTimeout(350) // Measure idle work with no input.
        assert.equal(await page.evaluate(()=>graphics.frames),frames,stage+' scheduled a frame')
        assert.equal(await canvas.getAttribute('data-draws'),draws,stage+' drew another frame')
      }
      await idle('lost context')
      await page.evaluate(()=>graphics.extension.restoreContext())
      await resume.waitFor()
      assert.ok(await places.evaluate(b=>b===document.activeElement))
      assert.equal(await places.inputValue(),'frost')
      await idle('chart after graphics restoration')
      await page.evaluate(()=>{
        window.redrawn=false
        const monitor=new MutationObserver(()=>{window.redrawn=true;monitor.disconnect()})
        monitor.observe(document.querySelector('#coast-canvas'),{attributes:true,attributeFilter:['data-draws']})
      })
      await use(resume);await page.waitForFunction(()=>window.redrawn)
      assert.ok(await canvas.evaluate(c=>c===document.activeElement&&!c.getContext('webgl2').isContextLost()))
      assert.equal(await page.locator('#deck-name').textContent(),'Cairnwick Station')
      assert.equal(await page.evaluate(()=>graphics.restores),1)
      if(input!=='mouse')await idle('resumed reduced-motion scene')
      console.log(input+' recovered Cairnwick Station after one graphics restoration')
      assert.deepEqual(await page.evaluate(()=>writes),[]);assert.deepEqual(unexpected,[]);assert.deepEqual(errors,[])
      console.log(input+' completed '+(input==='keyboard'?4:2)+' chart returns with a single activation and focus on Blue Gate')
    }finally{await context.close()}
  }
}finally{await browser.close()}

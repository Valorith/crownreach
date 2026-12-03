// Fixed overview projections from the opening terrain. This checks the actual atlas
// labels without opening a world, advancing a tide or running a local service.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {assets} from '../world/assets.mjs'

const chrome=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium'].find(p=>p&&existsSync(p))
const cases=[
  {width:390,height:844,anchors:[[92,196],[327,375],[252,488],[304,633],[288,586],[270,393],[97,255]]},
  {width:1120,height:760,anchors:[[134,355],[598,173],[711,368],[977,411],[892,396],[579,267],[228,396]]}
]
const browser=await chromium.launch({executablePath:chrome})
try{
  for(const {width,height,anchors} of cases){
    const touch=width===390
    const ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,reducedMotion:'reduce',serviceWorkers:'block'})
    try{
      const unexpected=[]
      await ctx.route('**/*',async route=>{
        const url=new URL(route.request().url()),asset=assets.get(url.pathname)
        if(url.origin!=='http://atlas.invalid'||route.request().method()!=='GET'||!asset){
          unexpected.push(url.pathname);return route.abort()
        }
        if(url.pathname==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/deck.css"><div id="voyage" style="display:block;position:fixed;inset:0"><nav id="strategic-atlas"></nav></div><aside></aside>'})
        return route.fulfill({body:await readFile(asset[0]),contentType:asset[1]})
      })
      const p=await ctx.newPage()
      await p.goto('http://atlas.invalid/')
      await p.evaluate(async coords=>{
        const {strategicAtlas}=await import('/strategic-atlas.js')
        const sites=['loom','frost','market','rose','pass','gate','bend']
        window.visits=[]
        const atlas=strategicAtlas(document.querySelector('nav'),document.querySelector('aside'),{name:id=>id,visit:id=>{
          window.visits.push(id)
          if(id==='frost'){atlas.select(id,id,null,null,null);atlas.draw(true,camera)}
        }})
        atlas.sync(null,true,false,{name:'Pearl Narrows',glyph:'quay'},null,null)
        atlas.boundary({interregions:{winter:{courses:{runners:{held:0}}},jungle:{seine:'open'},regions:[{id:'ochre',courses:{ridge:{held:0}}}]}})
        const camera={revision:1,chartLanes(){},marchPin(id){const [x,y]=coords[sites.indexOf(id)];return {x,y}}}
        atlas.draw(true,camera)
      },anchors)
      const rects=await p.locator('nav button:visible').evaluateAll(buttons=>buttons.map(b=>b.getBoundingClientRect().toJSON()))
      assert.equal(rects.length,7)
      for(const [i,a] of rects.entries()){
        assert.ok(a.width>=44&&a.height>=44)
        for(const b of rects.slice(i+1))assert.ok(a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top,'Overview controls must not share tap area')
      }
      const white=p.getByRole('button',{name:'White Reach',exact:true}),gate=p.locator('[data-site="gate"]')
      if(touch)await p.touchscreen.tap(272,415) // Formerly landed on the passage inside the region name.
      else await white.press('Enter')
      if(touch)await gate.tap();else await gate.press('Enter')
      assert.deepEqual(await p.evaluate(()=>window.visits),['frost','gate'])
      // Keyboard focus must still move visibly when a marker is already selected.
      await white.press('Enter')
      assert.equal(await white.getAttribute('aria-pressed'),'true')
      const ring=()=>white.evaluate(b=>{const s=getComputedStyle(b);return [s.outline,s.outlineOffset,s.boxShadow]})
      const focused=await ring()
      await p.keyboard.press('Tab')
      assert.notDeepEqual(await ring(),focused,'Selected landmark needs its own keyboard focus indicator')
      await p.keyboard.press('Shift+Tab')
      assert.deepEqual(await ring(),focused)
      assert.equal(await white.evaluate(b=>b===document.activeElement),true)
      const selected=await p.evaluate(()=>window.visits.at(-1))
      await p.evaluate(async key=>{
        const {paperChart}=await import('/paper-chart.js')
        const box=document.createElement('section')
        box.id='paper-chart'
        box.innerHTML='<div class="paper-scroll"><svg></svg></div><label>Chart index <select></select></label><button type="button" hidden>Close inspection</button>'
        document.querySelector('#voyage').append(box)
        document.querySelector('nav').hidden=true
        const close=box.querySelector('button'),view={owners:[],interregions:{regions:[],winter:{}}}
        const chart=paperChart(box,{canInspect:()=>false,pickStop:id=>chart.draw(view,id),inspect:()=>{close.hidden=false;close.focus()}})
        chart.draw(view,key)
        close.onclick=()=>{close.hidden=true;chart.draw(view,null);chart.focusMap()}
      },selected)
      const named=p.getByRole('button',{name:'Inspect Cairnwick Station on chart, White Reach'})
      assert.equal(await p.locator('#paper-chart select').inputValue(),'frost')
      const onLandmark=()=>named.evaluate(b=>b===document.activeElement&&b.matches(':focus-visible'))
      for(let step=0;step<12&&!await onLandmark();step++)await p.keyboard.press('Tab')
      assert.equal(await onLandmark(),true,'Named chart landmark must be in keyboard tab order')
      await p.keyboard.press('Enter')
      assert.equal(await p.evaluate(()=>document.activeElement.textContent),'Close inspection')
      await p.keyboard.press('Enter')
      assert.equal(await onLandmark(),true,'Closing inspection must restore its opener')
      assert.deepEqual(unexpected,[])
      console.log(width+'px: seven separate targets, visible selected focus, chart landmark focus restored')
    }finally{await ctx.close()}
  }
}finally{await browser.close()}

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
        const atlas=strategicAtlas(document.querySelector('nav'),document.querySelector('aside'),{name:id=>id,visit:id=>window.visits.push(id)})
        atlas.sync(null,true,false,{name:'Pearl Narrows',glyph:'quay'},null,null)
        atlas.boundary({interregions:{winter:{courses:{runners:{held:0}}},jungle:{seine:'open'},regions:[{id:'ochre',courses:{ridge:{held:0}}}]}})
        atlas.draw(true,{revision:1,chartLanes(){},marchPin(id){const [x,y]=coords[sites.indexOf(id)];return {x,y}}})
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
      assert.deepEqual(unexpected,[])
      console.log(width+'px: seven distinct controls, White Reach and Blue Gate inspect independently')
    }finally{await ctx.close()}
  }
}finally{await browser.close()}

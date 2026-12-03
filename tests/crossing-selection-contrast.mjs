// Render the regional controls against immutable display facts. All browser requests are fulfilled locally.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {existsSync} from 'node:fs'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {assets} from '../world/assets.mjs'

const chrome=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium'].find(path=>path&&existsSync(path))
const modes=[
  {name:'desktop',width:1280,height:850},
  {name:'zoom',width:1280,height:850,zoom:true,forced:true},
  {name:'landscape',width:667,height:375,forced:true,touch:true}
]
for(const mode of modes){
  const ctx=await chromium.launchPersistentContext('',{executablePath:chrome,viewport:mode.zoom?null:{width:mode.width,height:mode.height},hasTouch:!!mode.touch,serviceWorkers:'block',args:['--window-size='+mode.width+','+mode.height]})
  try{
    const p=ctx.pages()[0]
    p.setDefaultTimeout(7000)
    const baseDpr=await p.evaluate(()=>devicePixelRatio)
    if(mode.zoom){
      const prefs=await ctx.newPage()
      await prefs.goto('chrome://settings/appearance')
      await prefs.locator('#zoomLevel').selectOption({label:'200%'})
      await prefs.close()
    }
    const unexpected=[]
    await ctx.route('**/*',async route=>{
      const url=new URL(route.request().url()),asset=assets.get(url.pathname)
      if(url.origin!=='http://atlas.invalid'||route.request().method()!=='GET'||!asset){
        unexpected.push(url.pathname);return route.abort()
      }
      if(url.pathname==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/deck.css"><main id="voyage" style="display:block"><aside id="deck-context" class="march-desk"><div id="march-slip"></div></aside></main>'})
      return route.fulfill({contentType:asset[1],body:await readFile(asset[0])})
    })
    await p.emulateMedia({forcedColors:mode.forced?'active':'none',reducedMotion:'reduce'})
    await p.goto('http://atlas.invalid/')
    const display=await p.evaluate(async()=>{
      const {regionalDesk}=await import('/regional-instrument.js')
      const market={id:'ochre',price:3,stock:1,till:5,loadCost:1,nextDust:8,capacity:4,supply:{rose:2,fennec:1},courses:{ridge:{tide:8,held:1},barge:{tide:9,held:0}},wellWorks:null}
      const snapshot={tide:4,me:{stores:3,policy:'harvest'},interregions:{regions:[market],own:{credit:0}}}
      window.filings=0
      const desk=regionalDesk(document.querySelector('#march-slip'),{file:()=>{window.filings++;throw Error('Inspection attempted to file')},plot:()=>{},readChart:()=>snapshot})
      window.visit=id=>desk.update(snapshot,id)
      window.visit('well')
      return {width:innerWidth,height:innerHeight,dpr:devicePixelRatio}
    })
    if(mode.zoom)assert.ok(display.dpr/baseDpr>=1.99&&display.width<=mode.width*.51)
    const plan=p.locator('[data-design=cistern]')
    if(mode.touch)await plan.tap();else await plan.press('Enter')
    const confirmBuild=p.getByRole('button',{name:/Confirm build/})
    assert.ok(await confirmBuild.evaluate(el=>el===document.activeElement))
    assert.ok(await confirmBuild.evaluate(el=>{
      const r=el.getBoundingClientRect()
      return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    }),'Build confirmation must be reachable')
    await confirmBuild.press('Escape')
    assert.ok(await plan.evaluate(el=>el===document.activeElement))
    await p.evaluate(()=>window.visit('rose'))
    const lanes=p.locator('.march-courses button')
    for(const index of [0,1]){
      const lane=lanes.nth(index)
      if(mode.touch)await lane.tap();else await lane.press('Enter')
      const confirm=p.locator('.salt-confirm')
      if(mode.touch)await confirm.focus()
      else for(let tab=0;tab<8&&!await confirm.evaluate(el=>el===document.activeElement);tab++)await p.keyboard.press('Tab')
      assert.ok(await confirm.evaluate(el=>el===document.activeElement),'Confirmation is reachable from either crossing')
      assert.equal(await lane.getAttribute('aria-pressed'),'true')
      const marks=await lanes.evaluateAll(buttons=>buttons.map(b=>{
        const style=getComputedStyle(b.lastElementChild)
        return [style.textDecorationLine,style.textDecorationStyle]
      }))
      if(mode.forced){
        assert.deepEqual(marks[index],['underline','double'],'Keep the selection visible away from keyboard focus')
        const palette=await lane.evaluate(b=>[getComputedStyle(b).backgroundColor,getComputedStyle(b.lastElementChild).color])
        assert.notEqual(palette[0],palette[1],'The selected route name and ETA must contrast with the selection background')
        if(mode.touch){
          // Chromium can paint a solid native button even when the computed text color has contrast.
          const visible=await lane.screenshot()
          const hideLabel=await p.addStyleTag({content:'.march-courses button[aria-pressed=true]>span{visibility:hidden}'})
          try{assert.notDeepEqual(await lane.screenshot(),visible,'Selected text must paint pixels')}
          finally{await hideLabel.evaluate(el=>el.remove())}
        }
      }
      assert.equal(marks[1-index][0],'none')
    }
    assert.equal(await p.evaluate(()=>window.filings),0)
    assert.deepEqual(unexpected,[])
    const image=mode.zoom?await p.screenshot():await p.locator('#deck-context').screenshot()
    console.log(mode.name,JSON.stringify(display),createHash('sha256').update(image).digest('hex'))
  }finally{await ctx.close()}
}

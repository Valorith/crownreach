import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {openPackagedGame} from './fixtures/playtest-worker.mjs'
import {openMapInContext} from './fixtures/captain-map.mjs'

const baseline=process.argv.includes('--baseline')
const out='outputs/navigation-landfall/'+(baseline?'before':'after')
const chrome=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium'].find(p=>p&&existsSync(p))
await mkdir(out,{recursive:true})
const game=await openPackagedGame()
let browser
try{
  browser=await chromium.launch({executablePath:chrome})
  for(const touch of [false,true]){
    const profile=touch?'touch':'desktop',writes=[],errors=[]
    const ctx=await browser.newContext({viewport:touch?{width:390,height:844}:{width:1120,height:760},hasTouch:touch,reducedMotion:'reduce'})
    try{
      const cookie=await game.captain(profile)
      const p=await openMapInContext(ctx,()=>game,cookie,errors,'.bridge-ready',async page=>{
        page.on('request',r=>{if(!['GET','HEAD'].includes(r.method()))writes.push(new URL(r.url()).pathname)})
      })
      const board=p.locator('#voyage'),canvas=p.locator('#coast-canvas'),view=p.locator('#deck-view')
      const opening=await board.innerText(),home=board.getByRole('button',{name:'Centre on home harbour'})
      const homeText=await home.innerText()
      console.log(profile,JSON.stringify({opening,homeText,cursor:await canvas.evaluate(c=>getComputedStyle(c).cursor)}))
      await p.screenshot({path:out+'/'+profile+'.png'})
      if(!baseline){
        assert.match(opening,touch?/Drag to pan.*pinch to zoom/i:/Drag to pan.*zoom at pointer/i)
        assert.equal(homeText,'Home')
        const cue=p.locator('#landfall-controls'),line=await cue.boundingBox()
        const tide=await p.locator('.deck-tide').boundingBox(),target=await home.boundingBox()
        assert.ok(line.x+line.width<tide.x,'Cue fits beside the tide forecast')
        assert.ok(target.width>=44&&target.height>=44)
        if(!touch){
          await canvas.focus();await p.keyboard.press('Shift+ArrowRight')
          assert.match(await cue.innerText(),/Shift \+ arrows pan/)
        }
      }
      const use=async button=>touch?button.tap():button.press('Enter')
      await use(view)
      if(!baseline)assert.equal(await p.locator('#landfall-controls').isVisible(),false)
      const index=p.locator('#paper-chart select')
      await index.selectOption('rose')
      await use(view)
      await p.locator('#deck-name').getByText('Rose Steps',{exact:true}).waitFor()
      await use(home)
      const homePlace=await p.locator('#deck-name').innerText()
      assert.notEqual(homePlace,'Rose Steps')
      await use(view)
      assert.equal(await index.inputValue(),'tile-0')
      await use(view)
      assert.equal(await p.locator('#deck-name').innerText(),homePlace)
      console.log(profile,'Home returned to',homePlace)
      assert.deepEqual(writes,[]);assert.deepEqual(errors,[])
    }finally{await ctx.close()}
  }
}finally{await browser?.close();await game.close()}

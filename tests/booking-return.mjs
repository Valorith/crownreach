import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'
import {openCaptainMap} from './fixtures/captain-map.mjs'
import {PERIOD} from '../world/engine.mjs'

const baseline=process.argv.includes('--baseline'),capture=process.argv.includes('--capture')
const out='outputs/booking-return'
for(const paper of [false,true]){
  const game=await openPackagedGame(),errors=[]
  let browser
  try{
    const cookie=await game.captain('North')
    async function request(route,body){
      const res=await game.dispatch(route,{method:body?'POST':'GET',headers:{cookie,origin:playOrigin,'content-type':'application/json'},body:body&&JSON.stringify(body)})
      assert.ok(res.ok,await res.clone().text());return res.json()
    }
    async function settle(to){
      const v=await request('/state')
      assert.ok(to>v.tide)
      await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-(to-v.tide-1)*PERIOD-100).run()
      const settled=await request('/state');assert.equal(settled.tide,to)
    }
    await request('/found',{name:'Hawser Pilot',mooring:0,path:'merchant'})
    await request('/orders',{tide:4,policy:'harvest',order:{type:'braid',region:'rainward',site:'loom',pattern:'quick'}})
    await settle(5)
    await request('/orders',{tide:5,policy:'harvest',order:{type:'braid-ship',region:'rainward',course:'chute'}})
    await settle(12)
    browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe',args:paper?['--disable-webgl']:[]})
    for(const [site,action] of [['winch','.reed-file'],['plait','.reed-file'],['frost','.winter-file']]){
      const page=await openCaptainMap(browser,()=>game,cookie,true,errors,paper?'#paper-fallback':'.bridge-ready')
      const input=async b=>paper?b.press('Enter'):b.tap()
      await input(page.locator(paper?'#paper-fallback':'#deck-view'))
      await page.locator('#paper-chart select').selectOption(site)
      if(!paper)await page.locator('#deck-view').press('Enter')
      const desk=page.locator(site==='frost'?'#winter-slip':'#jungle-slip'),origin=desk.locator(action)
      const panel=desk.locator('.regional-booking'),back=panel.locator('.booking-back'),seal=panel.locator('.booking-confirm')
      await input(origin);await seal.waitFor()
      await seal.press('Escape')
      assert.ok(await origin.evaluate(b=>b===document.activeElement),'ordinary Escape restores origin')
      await input(origin);await seal.waitFor()
      const v=await request('/state');await settle(v.tide+1)
      // The quote on this screen predates the due tide. Re-read through the real seal.
      await input(seal)
      await panel.locator('.booking-change').filter({hasText:'Terms changed'}).waitFor()
      const focused=await page.evaluate(()=>document.activeElement.className||document.activeElement.tagName)
      const size=await back.boundingBox()
      console.log(paper?'no WebGL, keyboard':'3D, touch',site,'focus',focused,'back',Math.round(size.width)+'x'+Math.round(size.height))
      if(capture&&site==='plait'&&!paper){
        await mkdir(out,{recursive:true});await page.screenshot({path:out+'/'+(baseline?'before':'after')+'-390.png'})
      }
      if(!baseline){
        assert.equal(focused,'booking-back')
        const row=await panel.locator('.booking-tools').boundingBox()
        assert.ok(size.width>=row.width-1&&size.height>=44)
        assert.equal(await back.innerText(),'Review choices')
        await input(back)
        assert.ok(await origin.evaluate(b=>b===document.activeElement))
      }
      assert.equal((await request('/state')).me.order,null)
      if(!baseline&&site==='frost'){
        await input(origin);await input(seal);await panel.waitFor({state:'hidden'})
        assert.equal((await request('/state')).me.order?.type,'winter-run')
      }
      await page.context().close()
    }
    assert.deepEqual(errors,[])
  }finally{try{await browser?.close()}finally{await game.close()}}
}

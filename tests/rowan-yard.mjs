import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {mkdtemp,rm} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {openCaptainMap} from './fixtures/captain-map.mjs'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'

const out=await mkdtemp(path.resolve('outputs','rowan-yard-'))
const chrome=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium'].find(p=>p&&existsSync(p))
const browser=await chromium.launch({executablePath:chrome})
try{
  for(const stage of ['floor','empty','stocked']){
    const store=await mkdtemp(path.join(os.tmpdir(),'crownreach-rowan-yard-'))
    let game
    try{
      game=await openPackagedGame({storage:store})
      const cookies=[]
      async function read(i,route='/state',body){
        const r=await game.dispatch(route,{method:body?'POST':'GET',headers:{cookie:cookies[i],origin:playOrigin,'content-type':'application/json'},body:body&&JSON.stringify(body)})
        assert.ok(r.ok,await r.clone().text());return r.json()
      }
      async function reach(t){
        let v=await read(0)
        while(v.tide<t){
          await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-100).run()
          v=await read(0)
        }
      }
      const place=(i,tide,order)=>read(i,'/orders',{tide,policy:'harvest',order})
      const barge=source=>({type:'regional-load',region:'ochre',source,course:'barge'})
      const build=level=>({type:'ward-build',region:'ochre',tile:48,level})
      for(const [i,name] of ['Builder','Carrier'].entries()){
        cookies.push(await game.captain(name));await read(i,'/found',{name,path:'merchant',mooring:i?4:0})
        await place(i,4,barge(i?'rose':'fennec'))
      }
      await reach(9);await place(0,9,build(1));await reach(10)
      if(stage!=='floor')await place(0,10,build(2))
      await reach(11)
      if(stage!=='empty')await place(1,11,barge('rose'))
      await reach(15)
      const m=(await read(0)).interregions.regions[0]
      assert.equal(m.uplandRack,stage==='floor'?1:2)
      assert.equal(m.stock,stage==='empty'?0:1)
      if(stage!=='empty')assert.equal((await read(1)).interregions.own.receipt.result,'sold')
      await game.close();game=null
      game=await openPackagedGame({storage:store,first:false})
      const errors=[]
      for(const [i,cookie] of cookies.entries()){
        const before=await read(i)
        assert.deepEqual(before.interregions.regions[0],m)
        const p=await openCaptainMap(browser,()=>game,cookie,Boolean(i),errors)
        try{
          const writes=[]
          p.on('request',r=>{if(r.method()==='POST')writes.push(new URL(r.url()).pathname)})
          const use=b=>i?b.tap():b.press('Enter'),view=p.locator('#deck-view'),canvas=p.locator('#coast-canvas')
          await use(view);await p.locator('#paper-chart select').selectOption('tile-48');await use(view)
          await use(p.getByRole('button',{name:stage==='floor'?'Survey Rowan Roads':'Visit Rowan weighhouse'}))
          await use(p.locator('#deck-close'))
          assert.equal(await canvas.getAttribute('data-rowan-work'),stage==='floor'?'unbuilt':'settled')
          assert.equal(await canvas.getAttribute('data-rowan-salt'),stage==='stocked'?'stored':'empty')
          await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(done)))))
          await p.screenshot({path:path.join(out,stage+'-'+(i?'390':'1120')+'.png')})
          if(stage==='stocked'){
            // Same district camera as the saved shot. The trade sign selects the building.
            if(i)await p.touchscreen.tap(170,428);else await p.mouse.click(540,385)
            await use(view)
            assert.equal(await p.locator('#paper-chart select').inputValue(),'Cart road')
          }
          assert.deepEqual(writes,[]);assert.deepEqual(await read(i),before)
        }finally{await p.context().close()}
      }
      assert.deepEqual(errors,[])
      console.log(stage,'T15','rack stage',m.uplandRack,'public stock',m.stock,'capacity',m.capacity)
    }finally{try{await game?.close()}finally{await rm(store,{recursive:true,force:true,maxRetries:3})}}
  }
  console.log(out)
}finally{await browser.close()}

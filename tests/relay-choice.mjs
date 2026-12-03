import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'
import {openMapInContext} from './fixtures/captain-map.mjs'
import {observeRelay} from './fixtures/relay-observer.mjs'

const baseline=process.argv.includes('--baseline')
const out='outputs/relay-choice/'+(baseline?'before':'after')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe'})
try{
  for(const course of ['meander','seine']){
    const meander=course==='meander',dest=meander?'winch':'loft'
    const phone=meander,game=await openPackagedGame()
    const ctx=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1120,height:760},hasTouch:phone})
    try{
      const early=await game.captain('Incumbent'),late=await game.captain('Late')
      async function read(cookie=late,path='/state',body){
        const r=await game.dispatch(path,{method:body?'POST':'GET',headers:{cookie,origin:playOrigin,'content-type':'application/json'},body:body&&JSON.stringify(body)})
        assert.ok(r.ok,await r.clone().text());return r.json()
      }
      const due=()=>game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-100).run()
      await read(early,'/found',{name:'Incumbent',path:'merchant',mooring:4})
      await due();await read(early)
      const first=await read(late,'/found',{name:'Late',path:'merchant',mooring:0})
      assert.equal(first.tide,5)
      await ctx.addInitScript(observeRelay)
      const errors=[],p=await openMapInContext(ctx,()=>game,late,errors)
      const use=b=>phone?b.tap():b.press('Enter')
      const yard=p.locator('#jungle-slip')
      if(!await p.locator('#deck-jungle').isVisible())await use(p.locator('#region-index'))
      await use(p.locator('#deck-jungle'));await use(yard.getByRole('button',{name:'Visit Sedge House'}))
      const orders=[]
      p.on('request',r=>{if(r.method()==='POST')orders.push(new URL(r.url()).pathname)})
      async function book(){
        await use(yard.locator('.reed-file'))
        const slip=yard.locator('.regional-booking')
        const terms=(await slip.innerText()).replace(/\s+/g,' ')
        await use(yard.locator('.booking-confirm'))
        await yard.getByText('Withdraw order',{exact:true}).waitFor()
        return terms
      }
      async function next(){
        await due()
        const res=p.waitForResponse(r=>new URL(r.url()).pathname==='/state')
        await use(p.locator('#deck-refresh'))
        const v=await(await res).json()
        await p.locator('#deck-age').getByText('Tide '+v.tide,{exact:true}).waitFor()
        return v
      }
      const craft=await book();const woven=await next()
      const options=yard.locator('.jungle-choices')
      const passages=await options.innerText()
      for(const key of ['meander','seine']){
        await use(options.locator('[data-key='+key+']'))
        await use(yard.locator('.reed-file'))
        console.log(key,'preview',(await yard.locator('.regional-booking').innerText()).replace(/\s+/g,' '))
        await use(yard.locator('.booking-back'))
      }
      assert.equal((await read()).me.order,null)
      await use(options.locator('[data-key='+course+']'))
      const terms=await book()
      assert.equal((await read()).me.order.course,course)
      assert.equal((await read(early)).interregions.own.cargo,null)
      const loaded=await next();assert.equal(loaded.interregions.own.cargo.at,'plait')
      await p.waitForFunction(()=>window.inspectBoat?.()?.node==='plait')
      const source=await p.evaluate(()=>window.inspectBoat())
      const sourceHits=await p.evaluate(s=>window.inspectBank([s],'plait'),source)
      console.log(course,'source hull intersections',sourceHits)
      {
        await use(yard.getByRole('button',{name:'Visit Sedge House'}))
        await use(p.locator('#deck-close'))
        // Let the camera finish before taking the same authored Sedge inspection on each build.
        const sample=()=>p.evaluate(()=>window.inspectBoat())
        let previous=await sample()
        for(let i=0;i<30;i++){
          await p.waitForTimeout(70);const now=await sample()
          if(Math.hypot(now.x-previous.x,now.y-previous.y)<.15)break
          previous=now
        }
        if(phone)await p.screenshot({path:out+'/sedge-loaded-390.png'})
      }
      await p.evaluate(()=>{window.track=[];window.collect=true})
      const relay=await next();assert.equal(relay.interregions.own.cargo.at,'bend')
      if(!baseline){
        await p.waitForFunction(()=>window.track.some(s=>s.node==='bend'))
        const casting=await p.evaluate(()=>window.inspectBoat())
        assert.equal(casting?.node,'bend')
        if(phone)await p.touchscreen.tap(casting.x,casting.y);else await p.mouse.click(casting.x,casting.y)
        await p.locator('#deck-name').getByText('Kingfisher Bend',{exact:true}).waitFor()
      }
      await p.waitForFunction(()=>window.track.some(s=>s.node==='bend')&&document.querySelector('#coast-canvas').dataset.jungleTravel==='settled')
      const inbound=await p.evaluate(()=>window.track.filter(s=>s.node==='bend'))
      const arrivalHits=await p.evaluate(s=>window.inspectBank(s,null),inbound)
      if(arrivalHits)console.log('inbound contacts',await p.evaluate(()=>[bankContacts[0],bankContacts.at(-1)]))
      const dock=await p.evaluate(()=>window.inspectBoat())
      assert.ok(Math.abs(Math.sin(dock.yaw)-1)<.001)
      if(!await yard.isVisible()){
        if(!await p.locator('#deck-jungle').isVisible())await use(p.locator('#region-index'))
        await use(p.locator('#deck-jungle'))
      }
      await use(yard.getByRole('button',{name:'Visit Kingfisher Bend'}))
      await use(p.locator('#deck-close'))
      await p.waitForFunction(()=>window.inspectBoat().x>20&&window.inspectBoat().x<innerWidth-20&&document.elementFromPoint(window.inspectBoat().x,window.inspectBoat().y)?.id==='coast-canvas')
      await p.evaluate(({dest,z})=>{window.receivingSite=dest;window.track=[];window.dockedZ=z;window.departureImage=null}, {dest,z:dock.point[2]})
      const delivered=await next()
      await p.waitForFunction(()=>window.departureImage)
      const moving=await p.evaluate(()=>window.inspectBoat())
      if(phone)await p.touchscreen.tap(moving.x,moving.y);else await p.mouse.click(moving.x,moving.y)
      await p.locator('#deck-name').getByText(meander?'Alder Rope Stage':'Marsh Net Loft',{exact:true}).waitFor()
      await p.waitForFunction(()=>window.inspectBoat()===null)
      const depart=await p.evaluate(id=>window.track.filter(s=>s.node===id),dest)
      const departHits=await p.evaluate(s=>window.inspectBank(s,null),depart)
      if(departHits)console.log('outbound contacts',await p.evaluate(()=>[bankContacts[0],bankContacts.at(-1)]),depart.at(-1))
      const rack=delivered.interregions.jungle.rack,net=delivered.interregions.jungle.seine
      assert.deepEqual([rack,net],meander?[1,'open']:[0,'drying'])
      assert.equal(delivered.interregions.own.credit,meander?2:1)
      const seen=(await read(early)).interregions
      assert.deepEqual([seen.jungle.rack,seen.jungle.seine,seen.own.credit],[rack,net,0])
      assert.match(terms,/T9/);assert.match(terms,/No stores/);assert.ok(craft.includes('1 store + 1 local bast'))
      assert.deepEqual([loaded.tide,relay.tide,delivered.tide],[7,8,9])
      assert.equal(delivered.interregions.own.cargo,null)
      assert.equal((await read(early)).interregions.own.cargo,null)
      assert.deepEqual(orders,['/orders','/orders']);assert.deepEqual(errors,[])
      console.log(JSON.stringify({course,craft,terms,passages,water:[woven,loaded,relay,delivered].map(v=>v.interregions.jungle.high),stores:[first.me.stores,woven.me.stores,loaded.me.stores],fiber:[first.interregions.jungle.fiber.plait,woven.interregions.jungle.fiber.plait],credit:delivered.interregions.own.credit,tide:delivered.tide,rack,net,sourceHits,arrivalHits,departHits,arrivalFrames:inbound.length,departFrames:depart.length}))
      if(!baseline){assert.equal(sourceHits,0);assert.equal(arrivalHits,0);assert.equal(departHits,0)}
    } finally {await ctx.close();await game.close()}
  }
}finally{await browser.close()}

import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'
import {openCaptainMap} from './fixtures/captain-map.mjs'

const baseline=process.argv.includes('--baseline')
const output=process.env.CROWNREACH_QA_OUTPUT??'outputs/landing-stakes/'+(baseline?'before':'after')
await mkdir(output,{recursive:true})
const chrome=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium'].find(f=>f&&existsSync(f))
const browser=await chromium.launch({executablePath:chrome})
try{
  for(const [target,crew,phone] of [[70,2,true],[58,1,false],[70,3,false]]){
    const game=await openPackagedGame(),contexts=[],errors=[]
    try{
      const first=await game.captain('first'),late=await game.captain('late')
      async function request(cookie,endpoint='/state',body){
        const res=await game.dispatch(endpoint,{method:body?'POST':'GET',headers:{cookie,origin:playOrigin,'content-type':'application/json'},body:body&&JSON.stringify(body)})
        assert.ok(res.ok,await res.clone().text());return res.json()
      }
      // Move only the due time in disposable D1. The packaged visitor settles each tide.
      async function next(cookie){
        await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-100).run()
        return request(cookie)
      }
      let v=await request(first,'/found',{name:'First',path:'merchant',mooring:0})
      while(v.tide<10)v=await next(first)
      v=await request(late,'/found',{name:'Late',path:'merchant',mooring:0})
      for(const to of [24,35,52]){
        await request(late,'/orders',{tide:v.tide,policy:'harvest',order:{to,effort:1}})
        v=await next(late)
      }
      assert.equal(v.tide,13);assert.equal(v.me.stores,7)
      const faction=v.kingdoms[v.owners[70]]
      assert.equal(faction.npc,true);assert.equal(faction.name,'Heather League');assert.equal(v.owners[58],null)
      const p=await openCaptainMap(browser,()=>game,late,phone,errors)
      contexts.push(p.context())
      const inspect=button=>phone?button.tap():button.press('Enter')
      const toggle=p.locator('#deck-view'),paper=p.locator('#paper-chart'),detail=p.locator('#deck-detail'),bid=p.locator('#deck-action')
      assert.ok(await p.locator('#coast-canvas').isVisible())
      const writes=[]
      p.on('request',r=>{if(r.method()==='POST')writes.push(new URL(r.url()).pathname)})
      await inspect(toggle)
      for(const id of [58,70,target]){
        await paper.locator('select').selectOption('tile-'+id)
        if(id===70)assert.match(await detail.innerText(),/Heather League/)
        else assert.match(await detail.innerText(),/Open ground/)
      }
      await inspect(toggle)
      assert.ok(await p.locator('#coast-canvas').isVisible())
      const route=v.routes.find(r=>r.to===target),cost=crew+route.fee
      await inspect(p.locator('#deck-effort button[value="'+crew+'"]'))
      const signed=await detail.innerText()
      const status=new RegExp(route.fee+' fare.*'+crew+' crew, paid even if '+(target===58?'outbid':'repelled'),'i')
      assert.equal(status.test(signed),!baseline,signed)
      assert.match(await bid.innerText(),new RegExp(cost+' stores'))
      await inspect(toggle)
      assert.equal(await paper.locator('select').inputValue(),'tile-'+target)
      assert.equal(await detail.innerText(),signed)
      await inspect(toggle)
      assert.equal(await detail.innerText(),signed)
      if(phone)await p.screenshot({path:output+'/heather-390.png'})
      if(!phone&&target===58)await p.screenshot({path:output+'/neutral-desktop.png'})
      assert.deepEqual(writes,[])
      const before=await request(first)
      await inspect(bid)
      await bid.getByText('Withdraw order').waitFor()
      assert.deepEqual((await request(late)).me.order,{to:target,effort:crew})
      assert.deepEqual(await request(first),before,'sealed landing visible to other captain')
      assert.deepEqual(writes,['/orders'])
      const result=await next(late),won=target===58||crew===3
      assert.equal(result.me.supplied.includes(target),won)
      assert.equal(result.me.stores,target===58?7:crew===2?5:3)
      const spectator=await request(first)
      assert.equal(spectator.owners[target],won?v.me.seat:faction.seat)
      if(phone){
        const other=await openCaptainMap(browser,()=>game,first,false,errors);contexts.push(other.context())
        await other.locator('#deck-view').press('Enter')
        await other.locator('#paper-chart select').selectOption('tile-70')
        assert.match(await other.locator('#deck-detail').innerText(),/Heather League/)
      }
      console.log(JSON.stringify({target,crew,cost,detail:signed,won,stores:result.me.stores,upkeep:result.me.burden,inspectionWrites:0}))
      assert.deepEqual(errors,[])
    }finally{try{for(const ctx of contexts)await ctx.close()}finally{await game.close()}}
  }
}finally{await browser.close()}

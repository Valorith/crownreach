import assert from 'node:assert/strict'
import {mkdir,mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'
import {openMapInContext} from './fixtures/captain-map.mjs'

const baseline=process.argv.includes('--baseline'),out='outputs/marsh-return'
const storage=await mkdtemp(path.join(tmpdir(),'crownreach-marsh-return-'))
let game,browser
const cookies=[],errors=[]
async function request(i,route='/state',body){
  const res=await game.dispatch(route,{method:body?'POST':'GET',headers:{cookie:cookies[i],origin:playOrigin,'content-type':'application/json'},body:body&&JSON.stringify(body)})
  assert.ok(res.ok,await res.clone().text());return res.json()
}
async function advance(tide){
  await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-100).run()
  const v=await request(0);assert.equal(v.tide,tide);return v
}
const states=()=>Promise.all(cookies.map((_,i)=>request(i)))
const regional=views=>views.map(v=>v.interregions)
try{
  game=await openPackagedGame({storage})
  for(const [i,name] of ['Net Carrier','Salt Supplier','Observer'].entries()){
    cookies.push(await game.captain(name))
    await request(i,'/found',{name,path:'merchant'})
  }
  const file=(i,tide,order)=>request(i,'/orders',{tide,policy:'harvest',order})
  await file(0,4,{type:'braid',region:'rainward',site:'loom',pattern:'quick'})
  await advance(5)
  const before=await states()
  await file(0,5,{type:'braid-ship',region:'rainward',course:'seine'})
  assert.deepEqual((await request(1)).interregions,before[1].interregions)
  await file(1,5,{type:'regional-load',region:'ochre',source:'rose',course:'barge'})
  const sealed=await states()
  assert.deepEqual(sealed.map(v=>v.me.order?.type??null),['braid-ship','regional-load',null])
  assert.deepEqual(sealed[2].interregions,before[2].interregions)
  for(const tide of [6,7,8])await advance(tide)
  const landed=await states()
  assert.deepEqual(landed.map(v=>v.interregions.own.credit),[1,0,0])
  assert.ok(landed.every(v=>v.interregions.fishery.stamp===null))
  assert.equal(landed[0].interregions.own.reedReceipt.amount,1)
  await advance(9)
  const paid=await states(),sale=paid[1].interregions.own.receipt
  assert.equal(sale.result,'sold');assert.equal(sale.good,'salt');assert.equal(sale.tide,9)
  assert.ok(sale.amount>0)
  await advance(10)
  const fished=await states()
  assert.deepEqual(fished.map(v=>v.interregions.fishery.stamp?.kind??null),['nets','salt',null])
  assert.deepEqual(fished.map(v=>v.interregions.own.credit),[1,sale.amount,0])
  assert.ok(fished.every(v=>v.interregions.jungle.worked===10&&v.interregions.winter.extraCatch===1))
  await advance(11)
  const beforeClose=regional(await states())
  await game.close();game=null
  game=await openPackagedGame({storage,first:false})
  assert.deepEqual(regional(await states()),beforeClose)
  assert.deepEqual(beforeClose.map(a=>a.own?.reedReceipt?.course??null),['seine',null,null])
  assert.deepEqual(beforeClose.map(a=>a.own?.receipt?.good??null),[null,'salt',null])
  await mkdir(out,{recursive:true})
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe'})
  for(const [i,cookie] of cookies.entries()){
    const phone=i===0,ctx=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1120,height:760},hasTouch:phone,reducedMotion:phone?'reduce':'no-preference'})
    try{
      await ctx.addInitScript(()=>{
        window.fisheryReplays=[]
        new MutationObserver(records=>{
          for(const {target,attributeName,oldValue} of records){
            const transient=attributeName==='data-reed-frame'?'strung':'canoe'
            if(target.id==='coast-canvas'&&[oldValue,target.getAttribute(attributeName)].includes(transient))window.fisheryReplays.push(transient)
          }
        }).observe(document,{subtree:true,attributes:true,attributeOldValue:true,attributeFilter:['data-reed-frame','data-jungle-travel']})
      })
      const posts=[]
      ctx.on('request',r=>{if(r.method()==='POST')posts.push(new URL(r.url()).pathname)})
      const p=await openMapInContext(ctx,()=>game,cookie,errors),act=b=>phone?b.tap():b.press('Enter')
      const slip=p.locator('#berth-slip'),view=p.locator('#deck-view')
      for(const reopen of [false,true]){
        if(reopen){await p.reload();await p.locator('.bridge-ready').waitFor()}
        await act(view);await p.locator('#paper-chart select').selectOption('loft')
        const chartText=await slip.innerText()
        await act(view);await slip.waitFor()
        const boardText=await slip.innerText()
        assert.equal(chartText,boardText)
        if(!baseline){
          const stamp=slip.locator('.berth-stub')
          assert.equal(await stamp.isVisible(),i<2)
          if(i<2){
            assert.match(boardText,/Berth stamp · T10/)
            assert.match(boardText,i===0?/Your net landed a catch/:/Your salt cured fish/)
            await act(slip.locator('.berth-key'))
            assert.match(await slip.locator('.loft-terms').innerText(),/Stamp valid through T18/)
            await act(slip.locator('.berth-key'))
            assert.equal(await stamp.evaluate(el=>el.getAnimations({subtree:true}).length),0)
          }
          if(i===1)assert.match(boardText,/Last salt sale · \+5 cr · T9/)
          else assert.doesNotMatch(boardText,/Last salt sale/)
          if(i===0){
            assert.match(await p.locator('#deck-context').innerText(),/Your sale · \+1 cr · T8/)
            assert.doesNotMatch(await p.locator('#deck-context').innerText(),/One keg dresses/)
          }
          if(i===2)assert.doesNotMatch(boardText,/Your net|Your salt|Berth stamp|Apply/)
          assert.equal(await p.locator('#coast-canvas').getAttribute('data-reed-frame'),'clear')
        }
        assert.deepEqual(await p.evaluate(()=>window.fisheryReplays),[],'cold return replayed a spent net or sailing')
        if(!reopen)console.log(i,JSON.stringify(boardText))
        if(phone&&!reopen)await p.screenshot({path:out+'/'+(baseline?'before':'after')+'-carrier-390.png'})
      }
      assert.deepEqual(posts,[])
    }finally{await ctx.close()}
  }
  assert.deepEqual(regional(await states()),beforeClose)
  assert.deepEqual(errors,[])
  console.log('T8 carrier +1; T9 supplier +'+sale.amount+'; T10 first net and salt stamps; T11 cold reopen ×3; inspection POSTs 0.')
}finally{
  await browser?.close();await game?.close();await rm(storage,{recursive:true,force:true})
}

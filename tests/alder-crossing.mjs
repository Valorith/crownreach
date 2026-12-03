import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'
import {createCoast,tick} from '../world/engine.mjs'
import {openCaptainMap} from './fixtures/captain-map.mjs'

const baseline=process.argv.includes('--baseline')
const output='outputs/alder-crossing/'+(baseline?'before':'after')
await mkdir(output,{recursive:true})
const chrome=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium'].find(f=>f&&existsSync(f))
const game=await openPackagedGame()
let browser
try{
  browser=await chromium.launch({executablePath:chrome})
  const cookies=[],pages=[],writes=[],errors=[]
  async function state(i=0){return (await game.dispatch('/state',{headers:{cookie:cookies[i]}})).json()}
  for(const who of ['Tern','Gull']){
    const cookie=await game.captain(who)
    cookies.push(cookie)
    const res=await game.dispatch('/found',{method:'POST',headers:{cookie,origin:playOrigin,'content-type':'application/json'},body:JSON.stringify({name:who,path:'merchant',mooring:who==='Tern'?0:4})})
    assert.ok(res.ok)
  }
  async function reach(tide){
    let v=await state()
    while(v.tide<tide){
      await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-100).run()
      v=await state()
    }
    assert.equal(v.tide,tide)
    return v
  }
  await reach(13)
  for(const [i,cookie] of cookies.entries()){
    const p=await openCaptainMap(browser,()=>game,cookie,Boolean(i),errors)
    pages.push(p)
    p.on('request',r=>{if(!['GET','HEAD'].includes(r.method()))writes.push(new URL(r.url()).pathname)})
    const flood=p.locator('#deck-flood')
    if(i)await flood.tap();else await flood.press('Enter')
    await p.locator('#deck-name').getByText('Alder ferry',{exact:false}).waitFor()
    await p.locator('#coast-canvas').press('Escape')
    await p.locator('#deck-context').waitFor({state:'hidden'})
  }
  for(const tide of [14,15,20]){
    const v=await reach(tide)
    assert.equal(v.freshet.crest,15);assert.equal(v.freshet.opens,20)
    assert.deepEqual((await state(1)).freshet,v.freshet)
    for(const [i,p] of pages.entries()){
      await p.locator('#deck-refresh').press('Enter')
      await p.locator('#deck-age').getByText('Tide '+tide,{exact:true}).waitFor()
      if(await p.locator('#deck-context').isVisible())await p.locator('#coast-canvas').press('Escape')
      const signal=p.locator('#deck-flood')
      if(!baseline)assert.match(await signal.getAttribute('aria-label'),new RegExp(tide===14?'open now.*crest at tide 15':tide===15?'closed now.*reopen.*tide 20':'open now','i'))
      if(!i||tide===15)await p.screenshot({path:output+'/'+(i?'touch':'desktop')+'-t'+tide+'.png'})
      console.log(i?'phone':'desktop',tide,await signal.getAttribute('aria-label'))
      if(tide===15&&!baseline){
        await p.locator('#deck-wide').press('Enter')
        await p.locator('#voyage[data-wide=true]').waitFor()
        assert.match(await signal.getAttribute('aria-label'),/closed now/)
        if(i)await signal.tap();else await signal.press('Enter')
        await p.locator('#voyage[data-wide=false]').waitFor()
        await p.locator('#coast-canvas').press('Escape')
      }
    }
  }
  for(const p of pages){
    await p.locator('#deck-wide').press('Enter')
    await p.locator('#voyage[data-wide=true]').waitFor()
    assert.ok(await p.locator('#deck-flood').isVisible())
  }
  if(!baseline){
    // Reopen a serialized pre-freshet coast in its own disposable installation.
    const legacy=await openPackagedGame()
    try{
      const old=createCoast(Date.now(),true)
      while(old.tide<15)tick(old)
      assert.equal(old.coast.revision,2)
      await legacy.coast.prepare('INSERT INTO preview_sea(id,revision,state) VALUES(1,1,?)').bind(JSON.stringify(old)).run()
      const cookie=await legacy.captain('Legacy')
      const oldPage=await openCaptainMap(browser,()=>legacy,cookie,true,errors)
      const historic=await (await legacy.dispatch('/state',{headers:{cookie}})).json()
      assert.equal(historic.tide,15);assert.ok(historic.freshet==null)
      assert.equal(await oldPage.locator('#deck-flood').isVisible(),false)
      assert.match(await oldPage.locator('#deck-ferry').getAttribute('aria-label'),/open now/)
      const dockCounts=await oldPage.evaluate(async()=>{
        const source=performance.getEntriesByType('resource').find(r=>new URL(r.name).pathname.endsWith('/coast-mesh.js'))
        if(!source)throw Error('Loaded board mesh module missing')
        const {ferryPiece}=await import(source.name)
        return ['open','warning','closed'].map(stage=>{
          const piece=ferryPiece(stage,0)
          const count={meshes:piece.children.length,triangles:piece.children[0].geometry.attributes.position.count/3}
          piece.children.forEach(m=>{m.geometry.dispose();m.material.dispose()})
          return count
        })
      })
      assert.deepEqual(dockCounts.map(c=>c.meshes),[2,2,2])
      assert.equal(dockCounts[1].triangles-dockCounts[0].triangles,80)
      console.log('Dock geometry, open / warned / closed',dockCounts)
      await oldPage.context().close()
    }finally{await legacy.close()}
  }
  assert.deepEqual(writes,[]);assert.deepEqual(errors,[])
}finally{await browser?.close();await game.close()}

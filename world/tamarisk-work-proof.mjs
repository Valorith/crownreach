import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import path from 'node:path'
import {recordViewport} from './viewport-recording.mjs'

// Measure actual submitted geometry in the disposable browser, without a shipping debug API.
export function wellProof(open,out,plan){
  const before=process.argv.includes('--before')
  const frames=page=>page.evaluate(()=>window.wellFrames)
  async function profile(i){
    return open(i,{reducedMotion:i?'no-preference':'reduce',beforeNavigation:async page=>{
      for(const file of before?['coast-mesh.js','coast-camera.js']:['coast-camera.js']){
        await page.route('**/'+file,async route=>{
          const response=await route.fetch()
          let body=before?execFileSync('git',['show','8bd9737:world/'+file],{encoding:'utf8'}):await response.text()
          if(file==='coast-camera.js'){
            const call='renderer.render(scene,camera)'
            assert.ok(body.includes(call))
            body=body.replace(call,call+`;window.wellDraw=[renderer.info.render.calls,renderer.info.render.triangles];window.wellFrames??={};{const k=canvas.dataset.wellReserve??'baseline';window.wellFrames[k]=(window.wellFrames[k]??0)+1}`)
          }
          await route.fulfill({response,body})
        })
      }
    }})
  }
  async function shot(page,label,save=true){
    await page.waitForTimeout(1050)
    const draw=await page.evaluate(()=>window.wellDraw)
    console.log(plan,label,JSON.stringify(draw))
    if(save)await page.screenshot({path:path.join(out,plan+'-'+label+'.png')})
  }
  async function receive(page,next){
    const film=!before&&process.argv.includes('--film')
    const stop=film?await recordViewport(page.context(),page,path.join(out,plan+'-harvest.webm'),{everyNthFrame:1,frameLimit:150}):null
    try{
      await page.waitForTimeout(550);await next();await page.waitForTimeout(1600)
      if(!before){
        const seen=await frames(page)
        assert.ok(seen.receiving>=2&&seen.stored>0,JSON.stringify(seen))
        await next();await page.waitForTimeout(260)
        assert.equal((await frames(page)).receiving,seen.receiving)
      }
    }finally{if(stop)await stop()}
  }
  async function cold(page){
    await page.waitForTimeout(400)
    if(!before){const seen=await frames(page);assert.ok(seen.stored>0&&!seen.receiving&&!seen.releasing)}
  }
  async function release(page){
    await page.waitForTimeout(1300)
    if(!before){const seen=await frames(page);assert.ok(seen.releasing>=2&&seen.empty>0,JSON.stringify(seen))}
  }
  async function reduced(page){
    if(before)return
    const sample=()=>page.locator('canvas[data-well-reserve]').evaluate(c=>[c.dataset.draws,c.dataset.wellReserve])
    await page.waitForTimeout(600)
    const a=await sample();assert.equal(a[1],'stored')
    await page.waitForTimeout(350);assert.deepEqual(await sample(),a)
  }
  return {profile,shot,receive,cold,release,reduced}
}

import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'

// Measure the composed, unmodified Worker page. Draw samples correspond to real WebGL submissions.
export async function tourHarbour(page){
  const client=await page.context().newCDPSession(page)
  const canvas=page.locator('#coast-canvas'),toggle=page.locator('#deck-view'),chart=page.locator('#paper-chart select')
  async function selectPlace(key){
    await toggle.press('Enter')
    await chart.selectOption(key)
    await toggle.press('Enter')
  }
  async function getMetrics(){
    const {metrics}=await client.send('Performance.getMetrics')
    return Object.fromEntries(metrics.map(({name,value})=>[name,value]))
  }
  const touch=(type,points)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id}))})
  try{
    await page.bringToFront()
    await client.send('Emulation.setCPUThrottlingRate',{rate:4})
    await client.send('Performance.enable')
    await page.emulateMedia({reducedMotion:'no-preference'})
    await selectPlace('tile-36')
    await toggle.press('Enter');assert.equal(await chart.inputValue(),'tile-36')
    await chart.selectOption('market');await toggle.press('Enter')
    const name=await page.locator('#deck-name').textContent()
    const measured=[]
    for(let lap=0;lap<3;lap++){
      await page.locator('#deck-wide').press('Enter')
      await page.waitForFunction(()=>document.querySelector('#voyage').dataset.wide==='true')
      await page.waitForTimeout(750)
      const before=await getMetrics()
      await page.evaluate(()=>{
        const c=document.querySelector('#coast-canvas'),frames=[]
        const observer=new MutationObserver(()=>frames.push(performance.now()))
        observer.observe(c,{attributes:true,attributeFilter:['data-draws']})
        window.endHarbourSample=()=>{observer.disconnect();return frames}
      })
      await page.locator('#deck-wide').press('Enter') // return from overview to the working quay
      await page.waitForFunction(()=>document.querySelector('#voyage').dataset.wide==='false')
      await page.waitForTimeout(1150)
      const times=await page.evaluate(()=>window.endHarbourSample()),after=await getMetrics()
      const gaps=times.slice(1).map((v,i)=>v-times[i]).sort((a,b)=>a-b)
      assert.ok(gaps.length>=4,'enough submitted frames')
      measured.push({draws:times.length,layouts:after.LayoutCount-before.LayoutCount,
        layoutMs:Math.round(1000*(after.LayoutDuration-before.LayoutDuration)),
        medianMs:Math.round(gaps[Math.floor(gaps.length*.5)]),p90Ms:Math.round(gaps[Math.floor(gaps.length*.9)])})
    }
    const [x,y]=await canvas.evaluate(c=>{
      const r=c.getBoundingClientRect()
      for(const dy of [.35,.62,.74,.26])for(const dx of [.56,.42,.60]){
        const x=Math.round(r.left+dx*r.width),y=Math.round(r.top+dy*r.height)
        if([-48,0,48].every(i=>document.elementFromPoint(x+i,y)===c))return [x,y]
      }
      throw Error('No clear gesture area at quay')
    })
    await page.mouse.move(x,y);await page.mouse.wheel(0,-60)
    await touch('touchStart',[[x-22,y],[x+22,y]])
    for(let n=1;n<=5;n++)await touch('touchMove',[[x-22-2*n,y+n],[x+22+4*n,y+n]])
    await touch('touchEnd',[])
    await touch('touchStart',[[x,y]])
    for(let n=1;n<=5;n++)await touch('touchMove',[[x+n*5,y+n]])
    await touch('touchEnd',[])
    assert.equal(await page.locator('#deck-name').textContent(),name)
    await page.locator('#deck-wide').press('Enter')
    await page.waitForFunction(()=>document.querySelector('#voyage').dataset.wide==='true')
    await page.waitForTimeout(600)
    const leaders=()=>page.locator('#strategic-atlas svg').first().locator(':scope > path').nth(2).getAttribute('d')
    const pins=async()=>[...(await leaders()).matchAll(/M(-?[\d.]+) (-?[\d.]+)L/g)].map(m=>[Number(m[1]),Number(m[2])])
    const visibility=async()=>{
      const anchors=await pins()
      return {visible:anchors.filter(([x,y])=>x>=0&&x<390&&y>=88&&y<772).length,total:anchors.length}
    }
    const drift=(a,b)=>Math.max(...a.map(([x,y],i)=>Math.hypot(x-b[i][0],y-b[i][1])))
    const centred=await visibility()
    for(let n=0;n<32;n++)await canvas.press('Shift+ArrowRight')
    const edge=await pins();assert.ok(edge.length)
    for(let n=0;n<3;n++)await canvas.press('Shift+ArrowRight')
    assert.ok(drift(await pins(),edge)<1,'far pan reaches a stable map boundary')
    const east=await visibility()
    const proof=process.argv.includes('--baseline-proof')?'before':process.argv.includes('--candidate-proof')?'after':null
    if(proof){
      await mkdir('outputs/harbour-navigation',{recursive:true})
      await page.screenshot({path:'outputs/harbour-navigation/'+proof+'-edge.png'})
    }
    for(let n=0;n<32;n++)await canvas.press('Shift+ArrowUp')
    const corner=await visibility()
    const stopped=await pins();await page.waitForTimeout(240)
    assert.ok(drift(await pins(),stopped)<1,'camera keeps drifting after input ends')
    console.log('Chart landmarks inside the playable area',JSON.stringify({centred,east,corner}))
    if(proof!=='before'){
      assert.ok(east.visible>=6 && corner.visible>=5,'most landmarks stay in the usable chart')
    }
    await toggle.press('Enter');assert.equal(await chart.inputValue(),'market')
    await chart.selectOption('slip');await toggle.press('Enter')
    assert.equal(await page.locator('#deck-name').textContent(),'Sirocco Slip')
    console.log('Harbour itinerary',JSON.stringify({chrome:await page.context().browser().version(),viewport:page.viewportSize(),cpu:4,measured}))
  }finally{
    await page.emulateMedia({reducedMotion:'reduce'})
    await client.send('Emulation.setCPUThrottlingRate',{rate:1});await client.detach()
  }
}

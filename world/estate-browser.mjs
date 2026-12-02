import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {mkdir,mkdtemp,rm} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {serve} from './server.mjs'
import {greatSites} from '../public/great-chart.js'

const tmp=await mkdtemp(path.join(os.tmpdir(),'crownreach-estate-'))
const out=path.join('outputs','estate-charter')
const executablePath=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(s=>s&&existsSync(s))
let browser
async function campaign(develop){
  let time=Date.UTC(2024,4,10),host,profile
  const file=path.join(tmp,develop?'parish.sqlite':'rush.sqlite')
  const launch=(port=0)=>serve({regions:'play',port,file,now:()=>time})
  try{
    host=await launch()
    profile=await browser.newContext({viewport:{width:1120,height:760},reducedMotion:'reduce',hasTouch:true})
    const p=await profile.newPage(),errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.setDefaultTimeout(6000)
    // Fixed camera for matched photographs; all selection, orders and settlement use the live app.
    await p.route('**/coast-camera.js',async route=>{
      const res=await route.fetch(),source=await res.text(),mark='scene.add(built.ground,built.shallows)'
      assert.ok(source.includes(mark))
      await route.fulfill({response:res,body:source.replace(mark,mark+';window.estateView={frame:id=>{go(id);zoom(.74);wake()},point:id=>project(id,.06),pose:()=>camera.position.toArray()}')})
    })
    const read=async()=>await (await p.request.get(host.url+'/state')).json()
    const closeCard=async()=>{if(await p.locator('#deck-close').isVisible())await p.locator('#deck-close').click()}
    const focusEstate=async(id)=>{
      await closeCard()
      await p.waitForFunction(()=>window.estateView)
      await p.evaluate(id=>window.estateView.frame(id),id)
      await p.waitForTimeout(300)
      const {x,y}=await p.evaluate(id=>window.estateView.point(id),id)
      const canvas=await p.locator('#coast-canvas').boundingBox()
      await p.touchscreen.tap(canvas.x+x,canvas.y+y)
      await p.locator('#deck-name').getByText(greatSites[id].name.split(' · ')[0],{exact:true}).waitFor()
    }
    await p.goto(host.url)
    await p.locator('#deck-found').click()
    await p.locator('#deck-charter-name').fill('Alder Crown')
    await p.locator('#deck-crown').check()
    await p.locator('#deck-founder button[type=submit]').click()
    await p.locator('#deck-nav').waitFor()
    const start=await read(),estate=start.me.estate
    assert.equal(estate,36)
    const second=await browser.newContext()
    try{
      const call=async(url,data)=>{const res=await second.request.post(host.url+url,{headers:{Origin:host.url},data});assert.ok(res.ok(),await res.text());return res.json()}
      await second.request.get(host.url+'/state')
      const other=await call('/found',{name:'Bend Packet',mooring:0,path:'merchant'})
      await call('/orders',{tide:other.tide,policy:'harvest',order:{to:35,effort:1}})
      if(develop){
        await p.setViewportSize({width:390,height:844})
        await focusEstate(estate)
        const desk=p.locator('#estate-granary')
        if(!(await desk.evaluate(el=>el.open)))await desk.locator('summary').press('Enter')
        await desk.getByRole('button',{name:'Build · 5 stores'}).tap()
        await desk.getByRole('button',{name:'Withdraw granary charter'}).waitFor()
        assert.deepEqual((await read()).me.order,{type:'build',tile:estate})
      }else{
        await focusEstate(9)
        await p.getByRole('button',{name:'Commit two crew'}).click()
        await p.locator('#deck-action').click()
        await p.getByRole('button',{name:'Withdraw order'}).waitFor()
        assert.equal((await read()).me.order.to,9)
      }
      assert.equal((await (await second.request.get(host.url+'/state')).json()).houses.sites.length,0)
      const port=Number(new URL(host.url).port)
      await p.goto('about:blank');await host.close();host=null
      time=start.due+3*(start.due-Date.UTC(2024,4,10))
      host=await launch(port)
      await p.setViewportSize({width:1120,height:760})
      await p.goto(host.url);await p.locator('#deck-nav').waitFor()
      const settled=await read(),otherView=await (await second.request.get(host.url+'/state')).json()
      assert.equal(settled.tide,8);assert.equal(settled.me.name,'Alder Crown')
      assert.equal(settled.owners.filter(x=>x===settled.me.seat).length,develop?2:3)
      assert.equal(settled.houses.sites.length,develop?1:0)
      assert.equal(otherView.owners[35],otherView.me.seat)
      assert.equal(otherView.routes.length,5)
      if(develop){assert.equal(settled.houses.sites[0].stock,1);assert.equal(otherView.houses.sites[0].stock,undefined)}
      await focusEstate(estate)
      const desk=p.locator('#estate-granary')
      if(!(await desk.evaluate(el=>el.open)))await desk.locator('summary').press('Enter')
      if(develop){
        assert.match(await p.locator('#deck-caption').innerText(),/granary/i)
        assert.match(await desk.innerText(),/Supplied Tern Spice Gardens on T8/)
      }
      const pose=await p.evaluate(()=>window.estateView.pose())
      await p.screenshot({path:path.join(out,develop?'parish-t8.png':'expansion-t8.png')})
      if(develop){
        await p.addInitScript(()=>{
          const get=HTMLCanvasElement.prototype.getContext
          HTMLCanvasElement.prototype.getContext=function(type,...args){
            return type.startsWith('webgl')?null:get.call(this,type,...args)
          }
        })
        await p.reload()
        await p.locator('#works-mode').press('Enter')
        await p.locator('#works-site').selectOption(String(estate))
        assert.match(await p.locator('#works-stock').innerText(),/1 \/ 3 barrels/)
      }
      assert.deepEqual(errors,[])
      return pose
    }finally{await second.close()}
  }finally{await profile?.close();await host?.close()}
}
try{
  await mkdir(out,{recursive:true})
  browser=await chromium.launch({executablePath,headless:true})
  assert.deepEqual(await campaign(false),await campaign(true))
  console.log('Two matched tide-8 camera views; legal expansion and phone granary filing; cold rejoin, second charter, private stock and keyboard inspection verified.')
}finally{await browser?.close();await rm(tmp,{force:true,recursive:true})}

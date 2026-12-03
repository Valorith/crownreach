import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {mkdir, mkdtemp, rm} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {localPreview} from '../world/preview/local.mjs'

const baseline=process.argv.includes('--baseline')
const proof=path.resolve('outputs/register-footprint',baseline?'before':'after')
const temp=await mkdtemp(path.join(os.tmpdir(),'crownreach-register-frame-'))
const now=Date.now()
let host,browser
try{
  await mkdir(proof,{recursive:true})
  host=await localPreview(path.join(temp,'world'),{fixtureAccounts:true,regions:'play',now:()=>now,registerDirectory:path.join(temp,'register')})
  const executablePath=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium'].find(f=>f&&existsSync(f))
  browser=await chromium.launch({executablePath,headless:true})
  async function signIn(name){
    const ctx=await browser.newContext({viewport:{width:1100,height:844},hasTouch:true,reducedMotion:'reduce'})
    const page=await ctx.newPage()
    page.setDefaultTimeout(12000)
    await page.goto(host.url)
    await page.getByRole('link',{name:'Use a local test account'}).click()
    await page.getByRole('button',{name}).click()
    await page.locator('.bridge-ready').waitFor()
    return page
  }
  const admin=await signIn('Cairn captain'),captain=await signIn('Lantern captain')
  await admin.goto(host.url+'/catalog/access')
  await admin.getByRole('button',{name:'Request access'}).click()
  const token=(await admin.getByText(/At the terminal/).innerText()).match(/[a-f0-9]{8}$/)[0]
  assert.ok(host.approveRegister(token))
  await admin.getByRole('link',{name:/Open register/}).click()
  const writes=[]
  for(const page of [admin,captain])page.context().on('request',req=>{
    if(!['GET','HEAD','OPTIONS'].includes(req.method()))writes.push(req.method()+' '+new URL(req.url()).pathname)
  })
  for(const route of ['/catalog','/catalog/items','/catalog/specimen.js']){
    assert.equal((await captain.request.get(host.url+route)).status(),403,route)
  }
  const readItems=async()=>(await(await admin.request.get(host.url+'/catalog/items')).json()).items
  const initial=await readItems()
  await captain.getByRole('button',{name:'Open logbook'}).click()
  await captain.locator('#edition-ledger summary').press('Enter')
  for(const width of [1100,390]){
    await admin.setViewportSize({width,height:844})
    for(const id of ['salt','reedbank-rack']){
      const item=initial.find(i=>i.id===id).active
      await admin.locator('#search').fill(id)
      const pick=admin.locator('#shelf button').filter({hasText:item.label})
      if(width===390)await pick.tap();else await pick.press('Enter')
      assert.equal(await admin.locator('#kind').inputValue(),item.type)
      assert.equal(await admin.locator('#stamp svg').getAttribute('data-mark'),item.icon)
      await admin.locator('#mark-picker summary').press('Enter')
      assert.equal(await admin.locator('#icons [aria-pressed=true]').getAttribute('data-mark'),item.icon)
      await admin.keyboard.press('Escape')
      assert.ok(await admin.locator('#mark-picker summary').evaluate(el=>document.activeElement===el))
      const row=captain.locator('#edition-ledger [data-item-id="'+id+'"]')
      await row.waitFor()
      assert.equal(await row.locator('strong').innerText(),item.label)
      assert.equal(await row.locator('svg').getAttribute('data-mark'),item.icon)
      if(id==='salt'){
        assert.equal(await admin.locator('#model').inputValue(),item.model)
        await admin.locator('#models canvas[data-triangles]').waitFor()
        continue
      }
      assert.deepEqual(await Promise.all(['built','upgrade'].map(key=>admin.locator('#'+key).inputValue())),item.stages)
      assert.equal(await admin.locator('#foot').inputValue(),'1')
      assert.match(await row.innerText(),/1 tile, 2 build stages/)
      const canvases=admin.locator('#models canvas[data-parcel="48"][data-triangles]')
      await canvases.nth(1).waitFor()
      const views=await canvases.evaluateAll(els=>els.map(el=>{
        const {width:w,height:h}=el,pixels=el.getContext('2d').getImageData(0,0,w,h).data
        let left=w,right=-1,top=h,bottom=-1
        for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(pixels[4*(y*w+x)+3]){
          left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)
        }
        const rect=el.getBoundingClientRect()
        return {triangles:Number(el.dataset.triangles),margins:[left,w-1-right,top,h-1-bottom],fits:rect.left>=0&&rect.right<=innerWidth}
      }))
      assert.ok(views[1].triangles>views[0].triangles&&views[0].triangles>0)
      assert.ok(views.every(view=>view.fits))
      console.log(width+' px',JSON.stringify(views))
      await admin.locator('#models').screenshot({path:path.join(proof,width+'.png')})
      for(const {margins} of views){
        if(baseline)assert.equal(Math.min(...margins),0)
        else assert.ok(Math.min(...margins)>=5,'Entire painted specimen fits: '+margins)
      }
    }
  }
  assert.deepEqual(await readItems(),initial)
  assert.deepEqual(writes,[])
  console.log('Both catalog marks match player ledger. Three access denials. Zero inspection writes.')
}finally{
  try{await browser?.close()}finally{try{await host?.close()}finally{await rm(temp,{recursive:true,force:true})}}
}

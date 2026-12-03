import assert from 'node:assert/strict'
import {existsSync,mkdirSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {emptyRelief} from '../world/relief.mjs'
import {fixture,origin} from './fixtures/site-world.mjs'

if(!process.argv.includes('--rehearse'))throw Error('Pass --rehearse to open the disposable browser.')
const errors=[], contexts=[], fixtures=[]
const output='outputs/first-player-v8'
mkdirSync(output,{recursive:true})
const executablePath=process.env.CHROME_PATH||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync)
let browser
try{
  browser=await chromium.launch({executablePath,headless:true,args:['--disable-background-networking','--disable-component-update','--disable-sync','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
  for(const [i,name] of ['desktop','phone'].entries()){
    const f=fixture({legacy:false});fixtures.push(f);f.migrate();f.seed();f.protectLegacy()
    // Enable the regular regional opening on the existing timeless fixture.
    const world=JSON.parse(f.sql.prepare('SELECT state FROM crw_sea').get().state)
    world.relief=emptyRelief();world.coast={name:'The Pearl Narrows',revision:6,estateStewardship:1,downsCharter:1,pearlPilotage:1,pilotTreaty:1}
    f.sql.prepare('UPDATE crw_sea SET state=?').run(JSON.stringify(world))
    const writes=[]
    const context=await browser.newContext({viewport:i?{width:390,height:844}:{width:1200,height:800},hasTouch:!!i,reducedMotion:'reduce',serviceWorkers:'block'})
    contexts.push(context)
    const page=await context.newPage()
    const session=await context.newCDPSession(page)
    page.on('pageerror',e=>errors.push(e.message))
    await session.send('Fetch.enable',{patterns:[{urlPattern:'*'}]})
    session.on('Fetch.requestPaused',async({requestId,request})=>{
      try{
        const url=new URL(request.url)
        let response
        if(url.origin==='https://accounts.google.com'&&url.pathname==='/authorize'){
          assert.ok(!new Headers(request.headers).get('Cookie')?.includes('__Host-crw_'))
          response=new Response(null,{status:303,headers:{Location:f.provider.issue(url.searchParams,name,'Shared Fixture Name').href}})
        }else{
          assert.equal(url.origin,origin)
          response=await f.dispatch(new Request(url,{method:request.method,headers:request.headers,...(request.method==='POST'?{body:request.postData??''}:{})}))
          if(request.method==='POST')writes.push([url.pathname,response.status])
        }
        const responseHeaders=[...response.headers].filter(([key])=>key!=='set-cookie').map(([name,value])=>({name,value}))
        for(const value of response.headers.getSetCookie())responseHeaders.push({name:'set-cookie',value})
        await session.send('Fetch.fulfillRequest',{requestId,responseCode:response.status,responseHeaders,body:Buffer.from(await response.arrayBuffer()).toString('base64')})
      }catch(error){
        errors.push(error.message)
        await session.send('Fetch.failRequest',{requestId,errorReason:'BlockedByClient'}).catch(()=>{})
      }
    })
    async function ready(){
      await page.locator('body.bridge-ready #coast-canvas:visible').waitFor()
      await page.getByRole('button',{name:'Show 2D strategic chart'}).waitFor()
      assert.ok(await page.locator('#coast-canvas').evaluate(canvas=>{const gl=canvas.getContext('webgl2');return gl&&!gl.isContextLost()&&gl.drawingBufferWidth>0}))
    }
    async function view(){return page.evaluate(async()=>{const {me,owners}=await(await fetch('/state')).json();return {seat:me.seat,order:me.order,owners}})}
    await page.goto(origin+'/');await page.getByRole('link',{name:'Sign in with Google'}).click()
    await ready()
    const button=label=>page.getByRole('button',{name:label,exact:true})
    const act=async loc=>i?loc.tap():loc.click()
    await act(button('Choose a charter'))
    await page.getByRole('textbox',{name:'Charter name',exact:true}).fill('Heron')
    await act(page.getByRole('radio',{name:'Free merchant',exact:true}))
    await act(button('Found charter'))
    await act(button('Carry rose salt Galehaven bids 5 · 2 to load · stamp when smoked'))
    const ridge=button('Ridge road · T3 · Red Notch · No dust delay at crossing')
    assert.ok(await button('Well & barge · T4 · Sirocco Slip · Transfer from cart to barge').isVisible())
    await act(ridge)
    const confirm=button('Confirm · 2 stores if loaded')
    assert.ok(await confirm.isVisible())
    assert.deepEqual(writes,[['/found',201]])
    if(!i)await page.screenshot({path:output+'/desktop-route.png'})
    await act(confirm)
    const receipt=page.getByRole('status').filter({hasText:'Ridge road filed for T1 · Galehaven Smokehouse ETA T3'})
    await receipt.waitFor()
    await page.reload();await ready();await receipt.waitFor()
    assert.ok(await page.getByText('Red Notch closed now',{exact:true}).first().isVisible())
    if(i)await page.screenshot({path:output+'/mobile-filed.png'})
    await act(button('Show 2D strategic chart'))
    await page.locator('#paper-chart:visible svg').first().waitFor();await receipt.waitFor()
    const order=(await view()).order
    assert.deepEqual(order,{type:'regional-load',region:'ochre',source:'rose',course:'ridge'})
    await act(button('Show 3D world'));await ready();await receipt.waitFor()
    assert.deepEqual((await view()).order,order)
    assert.deepEqual(writes,[['/found',201],['/orders',200]])
    console.log('PASS '+name+': visible charter, salt bid 5, 2 stores on loading, ridge T3 vs barge T4, one accepted order, same receipt after reload and in both views')
  }
  assert.deepEqual(errors,[])
  console.log('PASS Chrome '+browser.version()+', exact compiled Worker, no listening socket or remote traffic for the game')
}finally{
  for(const context of contexts)await context.close()
  if(browser)await browser.close()
  for(const f of fixtures.reverse())f.close()
}

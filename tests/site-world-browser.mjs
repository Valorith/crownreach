import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {fixture,captain,foundAndOrder,origin} from './fixtures/site-world.mjs'

if(!process.argv.includes('--rehearse'))throw Error('Pass --rehearse to open the disposable browser.')
const f=fixture(), errors=[], contexts=[]
const executablePath=process.env.CHROME_PATH||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync)
let browser
try{
  f.migrate();if(!process.argv.includes('--desks'))f.seed();f.protectLegacy()
  if(process.argv.includes('--desks')){
    f.sql.exec(readFileSync('dist/.openai/drizzle/0004_harbour_register.sql','utf8'))
    Object.assign(f.env,{CROWNREACH_HARBOUR_REGISTER:'enabled',CROWNREACH_DEVELOPER_SUBJECTS:'panel-maker'})
    const developer=captain(f);await developer.login('panel-maker')
    const html=await (await developer.request('/')).text()
    assert.match(html.slice(html.indexOf('id="desk-account"'),html.indexOf('</dialog>')),/href="\/catalog"/)
    assert.equal((await developer.request('/catalog')).status,200)
  }
  const captains=[]
  for(const [i,name] of ['North','South'].entries()){
    const player=captain(f);await player.login(name);captains.push(await foundAndOrder(player,name,i+1))
  }
  browser=await chromium.launch({executablePath,headless:true,args:['--disable-background-networking','--disable-component-update','--disable-sync','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
  for(const [i,name] of ['North','South'].entries()){
    const context=await browser.newContext({viewport:i?{width:390,height:844}:{width:1100,height:750},hasTouch:!!i,reducedMotion:'reduce',serviceWorkers:'block'})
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
    const cookie=(await context.cookies(origin)).find(c=>c.name==='__Host-crw_session')
    assert.ok(cookie?.httpOnly&&cookie.secure&&cookie.sameSite==='Lax')
    assert.equal(await page.evaluate(()=>document.cookie.includes('__Host-crw_session')),false)
    const before=await view();assert.equal(before.seat,captains[i].seat);assert.deepEqual(before.order,captains[i].order)
    await page.getByRole('button',{name:'Show 2D strategic chart'}).click()
    await page.locator('#paper-chart:visible svg').first().waitFor()
    assert.deepEqual(await view(),before)
    await page.getByRole('button',{name:'Show 3D world'}).click();await ready()
    await page.reload();await ready();assert.deepEqual(await view(),before)
    if(process.argv.includes('--desks')){
      const {checkDesks}=await import('./fixtures/viewport-desks.mjs')
      await checkDesks(page,!!i)
      assert.deepEqual(await view(),before)
    }
    console.log('PASS '+name+' '+(i?'390x844':'1100x750')+': signed-out root, synthetic consent, WebGL2, 2D chart, 3D return, reload and private charter')
  }
  if(!process.argv.includes('--desks'))assert.equal(f.sql.prepare('SELECT revision FROM crw_sea').get().revision,4)
  assert.deepEqual(errors,[])
  console.log('PASS Chrome '+browser.version()+', exact compiled Worker, no listening socket or remote traffic for the game')
}finally{
  for(const context of contexts)await context.close()
  if(browser)await browser.close()
  f.close()
}

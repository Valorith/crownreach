import {playOrigin} from './playtest-worker.mjs'

export async function openCaptainMap(browser,game,cookie,phone,errors,ready='.bridge-ready'){
  const ctx=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1120,height:760},hasTouch:phone,reducedMotion:'reduce'})
  return openMapInContext(ctx,game,cookie,errors,ready)
}

export async function openMapInContext(ctx,game,cookie,errors,ready='.bridge-ready',beforeNavigate){
  const [name,value]=cookie.split('=')
  await ctx.addCookies([{name,value,url:playOrigin,secure:true,httpOnly:true}])
  await ctx.route('**/*',async route=>{
    const req=route.request(),url=new URL(req.url())
    if(url.origin!==playOrigin)return route.abort()
    const res=await game().dispatch(url.pathname+url.search,{method:req.method(),headers:await req.allHeaders(),body:req.postDataBuffer()??undefined})
    await route.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:Buffer.from(await res.arrayBuffer())})
  })
  const p=await ctx.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message))
  if(beforeNavigate)await beforeNavigate(p)
  await p.goto(playOrigin);await p.locator(ready).waitFor();return p
}

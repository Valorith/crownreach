import assets from 'soundings:preview-assets'
import {requireWorldStorage} from './storage-boundary.mjs'
import {visit,ChartError} from './sea.mjs'

import {currentUser,digest,googleEnabled,googleConfig,googleLogin,logout} from '../../worker/google.js'
import {legacyKey,legacyName,linkLegacy,signInPage,claimPage,clearLegacy} from './accounts.mjs'

const responses={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin'}
const reply=(status,body,other={})=>Response.json(body,{status,headers:{...responses,...other}})
async function orderBody(request){
  const reader=request.body?.getReader()
  if(!reader)throw new ChartError(400,'Missing order.')
  const decoder=new TextDecoder()
  let size=0,body=''
  for(;;){
    const {value,done}=await reader.read()
    if(done)break
    size+=value.length
    if(size>2048){await reader.cancel();throw new ChartError(413,'Order is too large.')}
    body+=decoder.decode(value,{stream:true})
  }
  try{
    const input=JSON.parse(body+decoder.decode())
    if(!input || typeof input!=='object' || Array.isArray(input))throw Error()
    return input
  }catch{throw new ChartError(400,'Send a JSON order object.')}
}
export async function handle(request,env,now=Date.now){
  const url=new URL(request.url)
  const owner=request.headers.get('oai-authenticated-user-id')
  if(!owner || owner!==env.PREVIEW_OWNER_ID || url.origin!==env.PREVIEW_ORIGIN || url.protocol!=='https:')
    return reply(403,{error:'The private playtest requires its owner.'})
  const route=url.pathname.slice(1),db=env.WORLD_DB
  const html=body=>new Response(body,{headers:{...responses,'Content-Type':'text/html; charset=utf-8'}})
  const redirect=(cookie)=>new Response(null,{status:303,headers:{...responses,Location:'/',...(cookie?{'Set-Cookie':cookie}:{})}})
  if(request.method==='POST' && request.headers.get('Origin')!==url.origin)return reply(403,{error:'File orders from this chart.'})
  try{
    const asset=Object.hasOwn(assets,url.pathname)?assets[url.pathname]:null
    if(request.method==='GET' && asset && route!=='')return new Response(asset[1],{headers:{...responses,'Content-Type':asset[0]+'; charset=utf-8'}})
    await requireWorldStorage(db)
    const config={CROWNREACH_ORIGIN:env.PREVIEW_ORIGIN,GOOGLE_CLIENT_ID:env.PREVIEW_GOOGLE_CLIENT_ID,GOOGLE_CLIENT_SECRET:env.PREVIEW_GOOGLE_CLIENT_SECRET}
    const available=googleEnabled(config,url.origin)
    if(request.method==='GET' && ['auth/google','auth/google/callback'].includes(route)){
      if(!available)return reply(503,{error:'Google sign-in is unavailable.'})
      return googleLogin(request,db,await googleConfig(config))
    }
    if(route==='auth/logout' && request.method==='POST'){
      const result=await logout(request,db)
      return redirect(result.headers.get('Set-Cookie'))
    }
    const reading=route==='state' && request.method==='GET',home=route==='' && request.method==='GET'
    if(!home && !reading && !(request.method==='POST' && ['found','orders','moor','ack','account/link'].includes(route)))return reply(404,{error:'Unknown chart route.'})
    const user=await currentUser(request,db)
    if(!user)return home?html(signInPage(available,url.searchParams.get('signin')==='failed')):reply(401,{error:'Sign in to recover your charter.'})
    const key='account:'+await digest(user.id)
    if(home){
      if(!url.searchParams.has('found')){
        const name=await legacyName(db,owner,await legacyKey(request),key)
        if(name)return html(claimPage(name,user.name))
      }
      return html(asset[1])
    }
    if(route==='account/link'){
      if(await linkLegacy(db,owner,await legacyKey(request),key))return redirect(clearLegacy)
      return reply(409,{error:'This earlier charter is unavailable or your account already holds a charter. Reopen the chart.'})
    }
    if(!reading && request.headers.get('Content-Type')?.split(';')[0].trim()!=='application/json')return reply(403,{error:'File orders from this chart.'})
    const input=reading?{visit:url.searchParams.get('visit')==='1'}:await orderBody(request)
    const result=await visit(db,owner,key,route,input,now,['winter','rainward','play'].includes(env.LOCAL_REGIONAL_ATLAS)?env.LOCAL_REGIONAL_ATLAS:env.LOCAL_REGIONAL_ATLAS==='ochre')
    return reply(result.status,result.body)
  }catch(error){
    return error instanceof ChartError?reply(error.status,{error:error.message}):reply(503,{error:'The private chart is unavailable. Reopen it to try again.'})
  }
}
export default {fetch:(request,env)=>handle(request,env)}

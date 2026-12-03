import assets from 'crownreach:assets'
import expectedSchema from 'crownreach:site-schema'
import {target, schemaQuery, signature} from './site-target.js'
import {googleSessions, googleEnabled, googleConfig, digest, getCookie} from './google-protocol.js'
import {charterRepository, ChartError} from '../world/preview/charter-repository.mjs'
import {orderBody} from '../world/preview/order-body.mjs'

const sessionCookie='__Host-crw_session'
const {googleLogin,logout}=googleSessions({transactions:'crw_login_requests',sessions:'crw_sessions'},
  '__Host-crw_login',sessionCookie)
async function requireSiteStorage(db){
  if(signature((await db.prepare(schemaQuery).all()).results)!==expectedSchema)
    throw Error('Incompatible Crownreach world schema.')
}
const {visit}=charterRepository({sea:'crw_sea',charters:'crw_charters',tides:'crw_tides'},requireSiteStorage)
const actions=new Set(['/found','/moor','/ack','/orders'])
const headers={'Cache-Control':'no-store','Referrer-Policy':'same-origin','X-Content-Type-Options':'nosniff'}
const json=(status,error)=>Response.json({error},{status,headers})
const html=(body,status=200)=>new Response(body,{status,headers:{...headers,'Content-Type':'text/html; charset=utf-8'}})
function landing(content,status=200){
  return html('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Crownreach · The Shared Soundings</title><link rel="icon" href="/mark.svg"><link rel="stylesheet" href="/world-assets/style.css"><header><b>Crownreach</b></header><main class="signing-desk"><article><h1>The Shared Soundings</h1>'+content+'</article></main></html>',status)
}
const types={css:'text/css',js:'text/javascript',svg:'image/svg+xml',txt:'text/plain'}
export default {
  async fetch(request,env){
    const url=new URL(request.url), path=url.pathname
    if(url.origin!==target.origin || env.CROWNREACH_ORIGIN!==target.origin)
      return json(403,'Open the Crownreach Site directly.')
    const file=path!=='/' && Object.hasOwn(assets,path)
    const login=path==='/auth/google'||path==='/auth/google/callback'
    const post=actions.has(path)||path==='/auth/logout'
    if(!file&&!login&&!post&&path!=='/'&&path!=='/state')return json(404,'Unknown game route.')
    if(request.method!==(post?'POST':'GET'))return json(405,'Wrong method.')
    if(post&&request.headers.get('Origin')!==target.origin)return json(403,'File orders from this chart.')
    if(file)return new Response(assets[path],{headers:{...headers,'Content-Type':types[path.split('.').at(-1)]+'; charset=utf-8'}})
    try{
      const db=env.DB
      await requireSiteStorage(db)
      if(login){
        if(!googleEnabled(env,url.origin))return json(503,'Google sign-in is unavailable.')
        return await googleLogin(request,db,await googleConfig(env))
      }
      if(path==='/auth/logout'){
        const result=await logout(request,db)
        return new Response(null,{status:303,headers:{...headers,Location:'/','Set-Cookie':result.headers.get('Set-Cookie')}})
      }
      const token=getCookie(request,sessionCookie)
      const user=token && await db.prepare('SELECT subject FROM crw_sessions WHERE digest=? AND expires>?').bind(await digest(token),Date.now()).first()
      if(!user){
        if(path!=='/')return json(401,'Sign in to recover your charter.')
        const error=url.searchParams.get('signin')==='failed'?'<p role="alert">Sign-in was unsuccessful. Try again.</p>':''
        return landing(error+'<p>Found a charter or return to your kingdom.</p>'+
          (googleEnabled(env,url.origin)?'<a href="/auth/google" target="_top">Sign in with Google</a>':'<p>Google sign-in is unavailable.</p>'))
      }
      if(path==='/')return html(assets['/'])
      if(post&&request.headers.get('Content-Type')?.split(';')[0].trim()!=='application/json')return json(415,'Send a JSON order.')
      const input=post?await orderBody(request):{visit:url.searchParams.get('visit')==='1'}
      const result=await visit(db,'shared-soundings','account:'+await digest('google:'+user.subject),path.slice(1),input,Date.now,'play')
      return Response.json(result.body,{status:result.status,headers})
    } catch(error){
      if(error instanceof ChartError)return json(error.status,error.message)
      return path==='/'?landing('<p>The shared world is unavailable.</p><p><a href="/">Retry shared world</a></p>',503):json(503,'The game service is unavailable.')
    }
  }
}

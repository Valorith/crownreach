import tables from './index.js'
import assets from 'crownreach:assets'
import {currentUser,digest,googleEnabled,logout} from './google.js'
import {requireTableStorage,requireWorldStorage} from '../world/preview/storage-boundary.mjs'
import {orderBody} from '../world/preview/order-body.mjs'
import {visit,ChartError} from '../world/preview/sea.mjs'

const worldRoutes=new Set(['/','/state','/found','/orders','/moor','/ack'])
const headers={'Cache-Control':'no-store','Referrer-Policy':'same-origin','X-Content-Type-Options':'nosniff'}
const json=(status,error)=>Response.json({error},{status,headers})
const html=body=>new Response(body,{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}})
const legacyLinks='<nav aria-label="Earlier games"><a href="/tables/">Match tables</a> · <a href="/soundings/">Saved solo practice</a></nav>'

function welcome(available,failed){
  return html('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Crownreach · The Shared Soundings</title><link rel="icon" href="/mark.svg"><link rel="stylesheet" href="/world-assets/style.css"><header><b>Crownreach</b></header><main class="signing-desk"><article><h1>The Shared Soundings</h1><p>Sign in to found a charter or return to your kingdom.</p>'+
    (failed?'<p role="alert">Sign-in was unsuccessful. You can try again.</p>':'')+
    (available?'<a href="/auth/google" target="_top">Sign in with Google</a>':'<p>Google sign-in is unavailable.</p>')+
    legacyLinks+'</article></main></html>')
}

export default {
  async fetch(request,env){
    const url=new URL(request.url),path=url.pathname
    if(path==='/tables'&&request.method==='GET')return Response.redirect(url.origin+'/tables/',308)
    if(path!=='/'&&Object.hasOwn(assets,path))return tables.fetch(request,env)
    const world=worldRoutes.has(path),formLogout=path==='/auth/logout'&&request.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded')
    const account=path.startsWith('/auth/')||path.startsWith('/api/')
    if(!world&&!account)return json(404,'Unknown chart route.')
    if(url.origin!==env.CROWNREACH_ORIGIN||url.protocol!=='https:')return json(403,'Open the Crownreach site directly.')
    if(request.method==='POST'&&request.headers.get('Origin')!==url.origin)return json(403,'File orders from this chart.')
    try{
      await requireTableStorage(env.DB)
      if(formLogout&&request.method==='POST'){
        const signedOut=await logout(request,env.DB)
        return new Response(null,{status:303,headers:{...headers,Location:'/','Set-Cookie':signedOut.headers.get('Set-Cookie')}})
      }
      if(!world)return tables.fetch(request,env)
      const reading=path==='/state',home=path==='/'
      if(request.method!==(reading||home?'GET':'POST'))return json(405,'Wrong method.')
      const user=await currentUser(request,env.DB)
      if(!user)return home?welcome(googleEnabled(env,url.origin),url.searchParams.get('signin')==='failed'):json(401,'Sign in to recover your charter.')
      await requireWorldStorage(env.WORLD_DB)
      if(home)return html(assets['/'])
      if(!reading&&request.headers.get('Content-Type')?.split(';')[0].trim()!=='application/json')return json(415,'Send a JSON order.')
      const input=reading?{visit:url.searchParams.get('visit')==='1'}:await orderBody(request)
      const result=await visit(env.WORLD_DB,'shared-soundings', 'account:'+await digest(user.id),path.slice(1),input,Date.now,'play')
      return Response.json(result.body,{status:result.status,headers})
    }catch(e){
      if(e instanceof ChartError)return json(e.status,e.message)
      if(path==='/')return new Response('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Shared world unavailable · Crownreach</title><link rel="stylesheet" href="/world-assets/style.css"><main class="signing-desk"><article><h1>The shared world is unavailable</h1><p>Try again to open your charter.</p><p><a href="/">Retry shared world</a></p>'+legacyLinks+'</article></main></html>',{status:503,headers:{...headers,'Content-Type':'text/html; charset=utf-8'}})
      return json(503,'The game storage is unavailable.')
    }
  }
}

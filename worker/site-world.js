import {catalogFile} from './catalog-file.js'
import assets from 'crownreach:assets'
import desk from 'crownreach:desk'
import {operator,enabled,publishedEdition,registerData} from './harbour-register.js'
import expectedSchema from 'crownreach:site-schema'
import {target, schemaQuery, signature} from './site-target.js'
import {googleSessions, googleEnabled, googleConfig, digest, getCookie} from './google-protocol.js'
import {charterRepository, ChartError} from '../world/preview/charter-repository.mjs'
import {orderBody} from '../world/preview/order-body.mjs'

// Shelf metadata and display location are curated. Uploaded specimens keep the standard parcel.
let waterSpecimens
function usesPreviewBerth(original){
  waterSpecimens??=new Set(JSON.parse(desk['/catalog/miniatures'][1])
    .filter(row=>row.kind==='vehicle'&&row.subfleet&&row.subfleet!=='harbor').map(row=>row.id))
  return waterSpecimens.has(original)
}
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
  return html('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Crownreach · Kingdoms of the Tide</title><link rel="icon" href="/mark.svg"><link rel="stylesheet" href="/world-assets/style.css"><header><b>Crownreach</b></header><main class="signing-desk"><article><h1>Kingdoms of the Tide</h1>'+content+'</article></main></html>',status)
}
const types={css:'text/css',js:'text/javascript',svg:'image/svg+xml',txt:'text/plain'}
export default {
  async fetch(request,env){
    const url=new URL(request.url), path=url.pathname
    if(url.origin!==target.origin || env.CROWNREACH_ORIGIN!==target.origin)
      return json(403,'Open the Crownreach Site directly.')
    const file=path!=='/' && Object.hasOwn(assets,path)
    const login=path==='/auth/google'||path==='/auth/google/callback'
    const meshFile=/^\/catalog\/mesh\/([a-f0-9]{64})$/.exec(path)
    const catalog=enabled(env)&&(path==='/catalog/items'||path==='/catalog/mesh'||meshFile||Object.hasOwn(desk,path))
    const post=actions.has(path)||path==='/auth/logout'||(catalog&&(path==='/catalog/mesh'||(path==='/catalog/items'&&request.method==='POST')))
    if(!catalog&&!file&&!login&&!post&&path!=='/'&&path!=='/state')return json(404,'Unknown game route.')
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
      if(catalog){
        if(!operator(env,user.subject))return json(403,'Developer access required.')
        if(path==='/catalog/items'||path==='/catalog/mesh')return Response.json(await registerData(request,db),{headers})
        if(meshFile){
          const row=await db.prepare('SELECT mesh FROM crownreach_harbour_mesh WHERE digest=?').bind(meshFile[1]).first()
          return row?new Response(new Uint8Array(row.mesh),{headers:{...headers,'Content-Type':'model/gltf-binary'}}):json(404,'Unknown model version.')
        }
        return await catalogFile(desk[path],headers,env,path,desk)
      }
      if(path==='/'){
        const admin=operator(env,user.subject),mesh=url.searchParams.get('specimen')??''
        if(!admin)return html(assets['/'])
        const original=url.searchParams.get('original')??''
        const known=/^[a-z][a-z0-9-]{0,39}$/.test(original)&&Object.hasOwn(desk,'/catalog/originals/'+original+'.glb')
        const preview=known||/^[a-f0-9]{64}$/.test(mesh)
        const berth=known&&usesPreviewBerth(original)?'data-display="afloat" ':''
        const brand='<a class="workshop-brand" '+(preview?'id="catalog-proof" '+berth+'data-mesh="'+(known?'original:'+original:mesh)+'" ':'')+'href="/catalog"><b>Crownreach</b><small>'+(preview?'Model preview · back to register':'Harbour register')+'</small></a>'
        return html(assets['/'].replace('<b class="shared-brand">Crownreach</b>',brand).replace('</header>','<a href="/catalog">Harbour register</a></header>'))
      }
      if(post&&request.headers.get('Content-Type')?.split(';')[0].trim()!=='application/json')return json(415,'Send a JSON order.')
      const input=post?await orderBody(request):{visit:url.searchParams.get('visit')==='1'}
      const result=await visit(db,'shared-soundings','account:'+await digest('google:'+user.subject),path.slice(1),input,Date.now,'play',enabled(env)?publishedEdition:null)
      return Response.json(result.body,{status:result.status,headers})
    } catch(error){
      if(error instanceof ChartError)return json(error.status,error.message)
      return path==='/'?landing('<p>The shared world is unavailable.</p><p><a href="/">Retry shared world</a></p>',503):json(503,'The game service is unavailable.')
    }
  }
}

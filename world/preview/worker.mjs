import assets from 'soundings:preview-assets'
import {visit,ChartError} from './sea.mjs'

const cookie='__Host-soundings_preview'
const hex=bytes=>Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('')
const digest=async key=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key)))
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
  const asset=Object.hasOwn(assets,url.pathname)?assets[url.pathname]:null
  if(request.method==='GET' && asset)return new Response(asset[1],{headers:{...responses,'Content-Type':asset[0]+'; charset=utf-8'}})
  const route=url.pathname.slice(1),reading=route==='state' && request.method==='GET'
  if(!reading && !(request.method==='POST' && ['found','orders','moor','ack'].includes(route)))return reply(404,{error:'Unknown chart route.'})
  if(!reading && (request.headers.get('Origin')!==url.origin || request.headers.get('Content-Type')?.split(';')[0].trim()!=='application/json'))
    return reply(403,{error:'File orders from this chart.'})
  try{
    const headers={}
    const token=(request.headers.get('cookie')??'').split(';').map(s=>s.trim()).find(s=>s.startsWith(cookie+'='))?.slice(cookie.length+1)
    let keyDigest
    if(!token && reading){
      const key=hex(crypto.getRandomValues(new Uint8Array(32)))
      keyDigest=await digest(key)
      await env.WORLD_DB.prepare('INSERT INTO preview_charters(digest,owner) VALUES(?,?)').bind(keyDigest,owner).run()
      headers['Set-Cookie']=cookie+'='+key+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=31536000'
    }else{
      if(!/^[0-9a-f]{64}$/.test(token??''))throw new ChartError(403,'Open the chart before filing.')
      keyDigest=await digest(token)
    }
    const input=reading?{visit:url.searchParams.get('visit')==='1'}:await orderBody(request)
    const result=await visit(env.WORLD_DB,owner,keyDigest,route,input,now)
    return reply(result.status,result.body,headers)
  }catch(error){
    return error instanceof ChartError?reply(error.status,{error:error.message}):reply(503,{error:'The preview database is unavailable. Retry your chart.'})
  }
}
export default {fetch:(request,env)=>handle(request,env)}

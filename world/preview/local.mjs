import http from 'node:http'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {readFile,readdir} from 'node:fs/promises'
import {Miniflare} from 'miniflare'
import {bundle} from './build.mjs'

const here=path.dirname(fileURLToPath(import.meta.url))
export const origin='https://soundings-preview.invalid',owner='local-preview-owner'
export async function emulator(dir,{script,now}={}){
  const mf=new Miniflare({host:'127.0.0.1',modules:true,script:script??await bundle({clockFixture:Boolean(now)}),
    compatibilityDate:'2026-05-15',d1Persist:dir,d1Databases:['WORLD_DB'],
    bindings:{PREVIEW_ORIGIN:origin,PREVIEW_OWNER_ID:owner},
    ...(now?{serviceBindings:{FIXTURE_TIME:()=>new Response(String(now()))}}:{})})
  try{
    const db=await mf.getD1Database('WORLD_DB')
    await db.prepare('CREATE TABLE IF NOT EXISTS preview_local_migrations(name TEXT PRIMARY KEY)').run()
    for(const file of (await readdir(path.join(here,'drizzle'))).filter(s=>s.endsWith('.sql')).sort()){
      if(await db.prepare('SELECT 1 FROM preview_local_migrations WHERE name=?').bind(file).first())continue
      const sql=await readFile(path.join(here,'drizzle',file),'utf8')
      await db.batch([...sql.split('--> statement-breakpoint').map(q=>db.prepare(q.trim())),
        db.prepare('INSERT INTO preview_local_migrations VALUES(?)').bind(file)])
    }
    return {mf,db}
  }catch(e){await mf.dispose();throw e}
}

// This loopback-only front door emulates the private dispatch. The release
// bundle above has no local account, forwarding proxy or controllable clock.
export async function localPreview(dir,{port=0,now}={}){
  const script=await bundle({clockFixture:Boolean(now)})
  let active=await emulator(dir,{script,now})
  const server=http.createServer(async(req,res)=>{
    try{
      const host='127.0.0.1:'+server.address().port
      if(req.headers.host!==host || !req.url.startsWith('/') || req.url.startsWith('//')){
        res.writeHead(403);return res.end()
      }
      const headers={'oai-authenticated-user-id':owner}
      if(req.headers.origin==='http://'+host)headers.origin=origin
      for(const key of ['cookie','content-type'])if(req.headers[key])headers[key]=req.headers[key]
      const parts=[]
      let size=0
      for await(const piece of req){
        size+=piece.length
        if(size>2048){res.writeHead(413);return res.end()}
        parts.push(piece)
      }
      const result=await active.mf.dispatchFetch(origin+req.url,{method:req.method,headers,...(size?{body:Buffer.concat(parts,size)}:{})})
      res.writeHead(result.status,Object.fromEntries(result.headers))
      res.end(Buffer.from(await result.arrayBuffer()))
    }catch{res.writeHead(503);res.end('The local preview is unavailable.')}
  })
  try{
    await new Promise((ok,fail)=>{server.once('error',fail);server.listen(port,'127.0.0.1',ok)})
  }catch(e){await active.mf.dispose();throw e}
  return {url:'http://127.0.0.1:'+server.address().port,
    restart:async()=>{await active.mf.dispose();active=await emulator(dir,{script,now})},
    database:()=>active.db,
    close:async()=>{await new Promise(resolve=>server.close(resolve));await active.mf.dispose()}}
}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const app=await localPreview(path.resolve(here,'../../.crownreach/private-world-preview/d1'),{port:4190})
  console.log('Private-world Worker on local D1: '+app.url+' (separate browser profiles hold separate charters).')
  process.once('SIGINT',()=>app.close())
}

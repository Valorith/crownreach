import http from 'node:http'
import path from 'node:path'
import os from 'node:os'
import {fileURLToPath} from 'node:url'
import {readFile,readdir,mkdtemp,rm} from 'node:fs/promises'
import {Miniflare} from 'miniflare'
import {bundle} from './build.mjs'
import {requireWorldStorage} from './storage-boundary.mjs'

const here=path.dirname(fileURLToPath(import.meta.url))
export const origin='https://soundings-preview.invalid',owner='local-preview-owner'
export async function applyLocalPreviewMigrations(db){
  await requireWorldStorage(db,{beforeMigration:true})
  await db.prepare('CREATE TABLE IF NOT EXISTS preview_local_migrations(name TEXT PRIMARY KEY)').run()
  for(const file of (await readdir(path.join(here,'drizzle'))).filter(s=>s.endsWith('.sql')).sort()){
    if(await db.prepare('SELECT 1 FROM preview_local_migrations WHERE name=?').bind(file).first())continue
    const sql=await readFile(path.join(here,'drizzle',file),'utf8')
    await db.batch([...sql.split('--> statement-breakpoint').map(q=>db.prepare(q.trim())),
      db.prepare('INSERT INTO preview_local_migrations VALUES(?)').bind(file)])
  }
}
export async function emulator(dir,{script,now,regions=false}={}){
  const mf=new Miniflare({host:'127.0.0.1',cf:false,modules:true,script:script??await bundle({clockFixture:Boolean(now)}),
    compatibilityDate:'2026-05-15',d1Persist:dir,d1Databases:['WORLD_DB'],
    bindings:{PREVIEW_ORIGIN:origin,PREVIEW_OWNER_ID:owner,...(regions?{LOCAL_REGIONAL_ATLAS:typeof regions==='string'?regions:'ochre'}:{})},
    ...(now?{serviceBindings:{FIXTURE_TIME:()=>new Response(String(now()))}}:{})})
  try{
    const db=await mf.getD1Database('WORLD_DB')
    await applyLocalPreviewMigrations(db)
    return {mf,db}
  }catch(e){await mf.dispose();throw e}
}

// This loopback-only front door emulates the private dispatch. The release
// bundle above has no local account, forwarding proxy or controllable clock.
export async function localPreview(dir,{port=0,now,fixtureAccounts=false,regions=false}={}){
  const script=await bundle({clockFixture:Boolean(now)})
  let active=await emulator(dir,{script,now,regions})
  const localCookie='__Host-soundings_local_session'
  const fixture=fixtureAccounts?(await import('./local-accounts.mjs')).fixtureAccounts(origin,localCookie):null
  const server=http.createServer(async(req,res)=>{
    try{
      const host='127.0.0.1:'+server.address().port
      if(req.headers.host!==host || !req.url.startsWith('/') || req.url.startsWith('//')){
        res.writeHead(403);return res.end()
      }
      if(fixture && req.url==='/_local/accounts')return await fixture(req,res,host,active.db)
      const headers={'oai-authenticated-user-id':owner}
      if(req.headers.origin==='http://'+host)headers.origin=origin
      // Host cookies also span loopback ports. Forward only this lab's cookies.
      headers.cookie=(req.headers.cookie??'').split(';').map(s=>s.trim())
        .filter(s=>s.startsWith(localCookie+'=')||s.startsWith('__Host-soundings_preview='))
        .map(s=>s.replace(localCookie+'=','__Host-cr_session=')).join('; ')
      if(req.headers['content-type'])headers['content-type']=req.headers['content-type']
      const parts=[]
      let size=0
      for await(const piece of req){
        size+=piece.length
        if(size>2048){res.writeHead(413);return res.end()}
        parts.push(piece)
      }
      const result=await active.mf.dispatchFetch(origin+req.url,{method:req.method,redirect:'manual',headers,...(size?{body:Buffer.concat(parts,size)}:{})})
      const responseHeaders=Object.fromEntries(result.headers)
      if(responseHeaders['set-cookie'])responseHeaders['set-cookie']=responseHeaders['set-cookie'].replace('__Host-cr_session=',localCookie+'=')
      res.writeHead(result.status,responseHeaders)
      if(fixture && req.url.split('?')[0]==='/' && result.headers.get('content-type')?.startsWith('text/html')){
        res.end((await result.text()).replace('<!--local-signin-->','<a href="/_local/accounts">Use a local test account</a>'))
      }else res.end(Buffer.from(await result.arrayBuffer()))
    }catch{res.writeHead(503);res.end('The local preview is unavailable.')}
  })
  try{
    await new Promise((ok,fail)=>{server.once('error',fail);server.listen(port,'127.0.0.1',ok)})
  }catch(e){await active.mf.dispose();throw e}
  return {url:'http://127.0.0.1:'+server.address().port,
    restart:async()=>{await active.mf.dispose();active=await emulator(dir,{script,now,regions})},
    database:()=>active.db,
    close:async()=>{await new Promise(resolve=>server.close(resolve));await active.mf.dispose()}}
}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const fixtureAccounts=process.argv.includes('--fixture-accounts')
  const folder=fixtureAccounts?'private-world-fixture-accounts':'private-world-preview'
  const scratch=process.argv.includes('--temporary')?await mkdtemp(path.join(os.tmpdir(),'crownreach-local-world-')):null
  const dir=scratch??path.resolve(here,'../../.crownreach',folder,'d1')
  let app
  try{
    app=await localPreview(dir,{port:scratch?0:4190,fixtureAccounts,regions:process.argv.includes('--play')?'play':process.argv.includes('--regions')})
  }catch(error){
    if(scratch)await rm(scratch,{recursive:true,force:true})
    throw error
  }
  console.log('Private-world Worker on local D1: '+app.url+'.')
  if(scratch)console.log('Disposable world directory: '+scratch)
  if(!fixtureAccounts)console.log('For two offline test captains, start with npm.cmd start -- --fixture-accounts.')
  process.once('SIGINT',async()=>{
    await app.close()
    if(scratch)await rm(scratch,{recursive:true,force:true,maxRetries:4,retryDelay:150})
  })
}

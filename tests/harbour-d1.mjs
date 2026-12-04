import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {Miniflare} from 'miniflare'
import {target} from '../worker/site-target.js'
import {issuerFixture} from './fixtures/issuer.mjs'
import {captain,migration,origin} from './fixtures/site-world.mjs'
const provider=issuerFixture('https://accounts.google.com')
const mf=new Miniflare({host:'127.0.0.1',port:0,cf:false,modules:true,compatibilityDate:'2026-06-01',
  scriptPath:fileURLToPath(new URL('../dist/server/index.js',import.meta.url)),d1Databases:{DB:'local-art-d1'},d1Persist:false,
  bindings:{CROWNREACH_ORIGIN:target.origin,CROWNREACH_HARBOUR_REGISTER:'enabled',CROWNREACH_DEVELOPER_SUBJECTS:'steward',GOOGLE_CLIENT_ID:'crownreach-test',GOOGLE_CLIENT_SECRET:'dummy'},
  outboundService:request=>provider.respond(request)})
try{
  await mf.ready
  const db=await mf.getD1Database('DB'),dispatch=r=>mf.dispatchFetch(r.url,{method:r.method,headers:r.headers,body:r.body??undefined,duplex:'half',redirect:'manual'})
  await db.batch(migration('0003_shared_world.sql').split('--> statement-breakpoint').map(s=>db.prepare(s.trim())))
  const a=captain({dispatch,provider}),b=captain({dispatch,provider})
  const login=await a.login('steward');await b.login('other')
  assert.equal((await a.request('/catalog/items')).status,503)
  await db.batch(readFileSync('dist/.openai/drizzle/0004_harbour_register.sql','utf8').split('--> statement-breakpoint').map(s=>db.prepare(s.trim())))
  assert.equal((await a.request('/catalog/items')).status,200)
  assert.equal((await b.request('/catalog/items')).status,403)
  const cookie=login.headers.getSetCookie().find(c=>c.startsWith('__Host-crw_session=')).split(';')[0]
  const bytes=readFileSync('art/fieldworks-02/models/quay-ward.glb'),hash=createHash('sha256').update(bytes).digest('hex')
  const r=await dispatch(new Request(origin+'/catalog/mesh?id=painted-ward&name=Painted+ward&revision=0',{method:'POST',headers:{Cookie:cookie,Origin:origin,'Content-Type':'model/gltf-binary'},body:bytes}))
  assert.equal(r.status,200,await r.text())
  assert.deepEqual(Buffer.from(await(await a.request('/catalog/mesh/'+hash)).arrayBuffer()),bytes)
  assert.equal((await b.request('/catalog/mesh/'+hash)).status,403)
  console.log('PASS workerd + disposable D1: optional tables fail closed, synthetic verified roles, atomic GLB/register insert and byte-for-byte authenticated readback.')
}finally{await mf.dispose()}

import assert from 'node:assert/strict'
import {Buffer} from 'node:buffer'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {Miniflare} from 'miniflare'
import {issuerFixture} from '../fixtures/issuer.mjs'
import {captain,migration,origin} from '../fixtures/site-world.mjs'
import {mediaKey,mediaEditionId,readEditionMedia,sha256} from './delivery.mjs'
import {installPrototypeSchema,operatorStore} from './staging.mjs'

const dir=await mkdtemp(path.join(tmpdir(),'crownreach-media-'))
const root=fileURLToPath(new URL('../../',import.meta.url))
const provider=issuerFixture('https://accounts.google.com')
const options={host:'127.0.0.1',port:0,cf:false,modules:true,compatibilityDate:'2026-06-01',scriptPath:path.join(root,'dist/server/index.js'),
  d1Databases:{DB:'local-media-test-world'},d1Persist:path.join(dir,'d1'),r2Buckets:['BUCKET'],r2Persist:path.join(dir,'r2'),
  bindings:{CROWNREACH_ORIGIN:origin,CROWNREACH_HARBOUR_REGISTER:'enabled',CROWNREACH_DEVELOPER_SUBJECTS:'pilot-fixture',GOOGLE_CLIENT_ID:'crownreach-test',GOOGLE_CLIENT_SECRET:'dummy'},
  outboundService:req=>provider.respond(req)}
const load=rel=>readFile(path.join(root,rel))
async function sample(path,type,source){
  const bytes=await load(source)
  return {record:{path,type,bytes:bytes.length,sha256:await sha256(bytes)},bytes}
}
const src='art/fieldworks-04/'
const vessel=await sample('/catalog/originals/shoal-scow.glb','model/gltf-binary',src+'models/shoal-scow.glb')
const icon=await sample('/catalog/miniatures/shoal-scow.svg','image/svg+xml',src+'icons/shoal-scow.svg')
const other=await sample(vessel.record.path,vessel.record.type,src+'models/quay-barrow.glb')
const png=await sample('/catalog/miniatures/quay-ward.png','image/png','art/fieldworks-02/previews/quay-ward.png')
const readSource=({sha256})=>[vessel,icon,other,png].find(x=>x.record.sha256===sha256).bytes
const base=[vessel.record,icon.record,png.record],revised=[other.record,icon.record,png.record]
let mf
const start=async()=>{
  mf=new Miniflare(options);await mf.ready
  return {DB:await mf.getD1Database('DB'),BUCKET:await mf.getR2Bucket('BUCKET')}
}
async function login(subject){
  const dispatch=r=>mf.dispatchFetch(r.url,{method:r.method,headers:r.headers,body:r.body??undefined,duplex:'half',redirect:'manual'})
  const account=captain({dispatch,provider})
  const resp=await account.login(subject)
  return resp.headers.getSetCookie().find(c=>c.startsWith('__Host-crw_session=')).split(';')[0]
}
try{
  let env=await start()
  for(const name of ['0003_shared_world.sql','0004_harbour_register.sql'])
    await env.DB.batch(migration(name).split('--> statement-breakpoint').map(sql=>env.DB.prepare(sql.trim())))
  await installPrototypeSchema(env.DB)
  const admin=await login('pilot-fixture'),player=await login('carrier-fixture')
  const store=operatorStore(mf,admin)
  const baseId=await mediaEditionId(base)
  const file=(id,record)=>readEditionMedia(env,id,record.path)
  assert.equal((await file(baseId,vessel.record)).status,503)
  for(const cookie of [player,'']){
    const denied=operatorStore(mf,cookie)
    await assert.rejects(denied.stage(base,readSource),/operator required/)
    await assert.rejects(denied.activate(baseId,0),/operator required/)
  }
  assert.equal((await env.BUCKET.list()).objects.length,0)
  await assert.rejects(store.stage(base,()=>new Uint8Array([0])),/Source differs/)
  // Reject active or unrecognized SVG syntax even if its supplied checksum is internally consistent.
  const unsupported=new TextEncoder().encode('<svg><foreignObject/></svg>')
  await assert.rejects(store.stage([{...icon.record,bytes:unsupported.length,sha256:await sha256(unsupported)}],()=>unsupported),/SVG/)
  assert.equal(await store.stage(base,readSource),baseId)
  assert.equal((await file(baseId,vessel.record)).status,503)
  const version=(await env.BUCKET.head(mediaKey(vessel.record))).version
  assert.equal(await store.stage(base,readSource),baseId)
  assert.equal((await env.BUCKET.head(mediaKey(vessel.record))).version,version)
  assert.equal(await store.activate(baseId,0),1)
  assert.deepEqual(Buffer.from(await(await file(baseId,vessel.record)).arrayBuffer()),vessel.bytes)
  const newId=await store.stage(revised,readSource)
  assert.notEqual(newId,baseId)
  const attempts=await Promise.allSettled([store.activate(newId,1),store.activate(newId,1)])
  assert.equal(attempts.filter(r=>r.status==='fulfilled').length,1)
  assert.match(attempts.find(r=>r.status==='rejected').reason.message,/Media revision changed/)
  assert.deepEqual(Buffer.from(await(await file(newId,other.record)).arrayBuffer()),other.bytes)
  assert.deepEqual(Buffer.from(await(await file(baseId,vessel.record)).arrayBuffer()),vessel.bytes)
  assert.equal((await file(newId,{path:'/catalog/originals/unregistered.glb'})).status,503)
  // Deliberately simulate object-store damage using privileged test apparatus, never app routes.
  const damaged=Buffer.from(other.bytes);damaged[damaged.length-1]^=1
  await env.BUCKET.put(mediaKey(other.record),damaged)
  assert.equal((await file(newId,other.record)).status,503)
  await assert.rejects(store.stage(revised,readSource),/digest/)
  await assert.rejects(store.activate(newId,2),/digest/)
  assert.equal(await store.activate(baseId,2),3)
  assert.deepEqual(Buffer.from(await(await file(baseId,vessel.record)).arrayBuffer()),vessel.bytes)
  await env.BUCKET.delete(mediaKey(icon.record))
  const thumb=await file(baseId,icon.record)
  assert.equal(thumb.headers.get('X-Crownreach-Preview'),'unavailable')
  assert.match(thumb.headers.get('Cache-Control'),/no-store/)
  assert.match(await thumb.text(),/<title>Artwork unavailable<\/title>/)
  await assert.rejects(store.activate(baseId,3),/Missing/)
  await store.stage(base,readSource)
  assert.equal((await file(baseId,icon.record)).headers.get('ETag'),'"'+icon.record.sha256+'"')
  await mf.dispose();mf=null
  env=await start()
  assert.deepEqual(await env.DB.prepare('SELECT revision,edition FROM fw_media_publications ORDER BY revision DESC LIMIT 1').first(),{revision:3,edition:baseId})
  assert.deepEqual(Buffer.from(await(await file(baseId,png.record)).arrayBuffer()),png.bytes)
  assert.equal((await mf.dispatchFetch(origin+'/catalog',{headers:{Cookie:admin}})).status,200)
  assert.equal((await mf.dispatchFetch(origin+'/catalog',{headers:{Cookie:player}})).status,403)
  assert.equal((await env.DB.prepare('SELECT COUNT(*) AS n FROM crw_sea').first()).n,0)
  console.log('PASS local workerd/Miniflare D1+R2: verified synthetic operators; stage before activation; 3 MIME types; conditional immutable writes; CAS race; edition-pinned versions; missing preview fallback; corrupt model failure; rollback and cold reopen. Zero world writes.')
}finally{
  await mf?.dispose()
  await rm(dir,{recursive:true,force:true})
}

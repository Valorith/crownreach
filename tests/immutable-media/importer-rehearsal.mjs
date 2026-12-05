import assert from 'node:assert/strict'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {Miniflare} from 'miniflare'
import {captain,migration,origin} from '../fixtures/site-world.mjs'
import {issuerFixture} from '../fixtures/issuer.mjs'
import {mediaEditionId,mediaKey,sha256} from './delivery.mjs'
import {installImporterSchema} from './importer-worker.mjs'
import {installPrototypeSchema} from './staging.mjs'

const root=fileURLToPath(new URL('../../',import.meta.url)),full=process.argv.includes('--all')
const get=file=>readFile(path.join(root,file))
const logical='/catalog/originals/shoal-scow.glb'
assert.ok(!(await get('dist/server/index.js')).includes('/__local-media/'),'Prototype route leaked into production build.')
async function examples(){
  const files=[]
  for(const [pack,name] of [['04','shoal-scow'],['04','quay-barrow'],['13','ward-street-gallery'],['14','cooper-yard-lodging']]){
    for(const [folder,local,ext,type] of [['originals','models','glb','model/gltf-binary'],['miniatures','icons','svg','image/svg+xml']]){
      files.push(['/catalog/'+folder+'/'+name+'.'+ext,type,'art/fieldworks-'+pack+'/'+local+'/'+name+'.'+ext])
    }
  }
  files.push(['/catalog/miniatures/quay-ward.png','image/png','art/fieldworks-02/previews/quay-ward.png'])
  const entries=[],bytes=new Map()
  for(const [path,type,file] of files){
    const source=await get(file)
    entries.push({path,type,bytes:source.length,sha256:await sha256(source)})
    bytes.set(path,source)
  }
  return {script:await get('dist/server/index.js'),entries,readBytes:r=>bytes.get(r.path)}
}
const {script,entries,readBytes}=full?await (await import('../pilotage-prototype-build.mjs')).prototypeBundle():await examples()
const current=await mediaEditionId(entries),ship=entries.find(r=>r.path===logical)
const replacement=entries.find(r=>r.path==='/catalog/originals/quay-barrow.glb')
const oldRecord={...replacement,path:logical},prior=await mediaEditionId([oldRecord])
assert.ok(ship&&replacement&&ship.sha256!==oldRecord.sha256)
const trusted={[prior]:[oldRecord],[current]:entries}
const wrapper=await build({stdin:{contents:"import app from './game.mjs'; import {localImporter} from './tests/immutable-media/importer-worker.mjs';export default localImporter(app,"+JSON.stringify(trusted)+")",
  resolveDir:root},external:['./game.mjs'],bundle:true,write:false,format:'esm',platform:'browser',target:'es2022'})
const dir=await mkdtemp(path.join(tmpdir(),'crownreach-importer-')),provider=issuerFixture('https://accounts.google.com')
let mf,db,bucket
async function boot(){
  mf=new Miniflare({modules:[{type:'ESModule',path:'entry.mjs',contents:wrapper.outputFiles[0].text},{type:'ESModule',path:'game.mjs',contents:script.toString()}],
    host:'127.0.0.1',port:0,cf:false,compatibilityDate:'2026-06-01',d1Databases:{DB:'fixture-catalog'},r2Buckets:['BUCKET'],
    d1Persist:path.join(dir,'db'),r2Persist:path.join(dir,'objects'),bindings:{CROWNREACH_ORIGIN:origin,CROWNREACH_HARBOUR_REGISTER:'enabled',
      CROWNREACH_DEVELOPER_SUBJECTS:'curator-fixture',GOOGLE_CLIENT_ID:'crownreach-test',GOOGLE_CLIENT_SECRET:'dummy'},outboundService:req=>provider.respond(req)})
  await mf.ready;db=await mf.getD1Database('DB');bucket=await mf.getR2Bucket('BUCKET')
}
async function login(subject){
  const dispatch=req=>mf.dispatchFetch(req.url,{method:req.method,body:req.body??undefined,duplex:'half',headers:req.headers,redirect:'manual'})
  const user=captain({dispatch,provider})
  const res=await user.login(subject)
  return res.headers.getSetCookie().find(c=>c.startsWith('__Host-crw_session=')).split(';')[0]
}
const url=(id,suffix)=>origin+'/__local-media/'+id+suffix
const expect=async(promise,status)=>{const r=await promise;assert.equal(r.status,status,await r.text())}
const upload=(cookie,id,r,body,headers={})=>mf.dispatchFetch(url(id,r.path),{method:'PUT',headers:{Origin:origin,Cookie:cookie,'Content-Type':r.type,...headers},body})
const step=(cookie,id,route,rev)=>mf.dispatchFetch(url(id,route),{method:'POST',headers:{Origin:origin,Cookie:cookie,'If-Match':'"'+rev+'"'}})
const read=(cookie,id,r)=>mf.dispatchFetch(url(id,r.path),{headers:{Cookie:cookie}})
const latest=()=>db.prepare('SELECT edition,revision FROM fw_media_publications ORDER BY revision DESC LIMIT 1').first()
try{
  await boot()
  for(const migrationName of ['0003_shared_world.sql','0004_harbour_register.sql'])
    await db.batch(migration(migrationName).split('--> statement-breakpoint').map(s=>db.prepare(s.trim())))
  await installPrototypeSchema(db);await installImporterSchema(db)
  const curator=await login('curator-fixture'),player=await login('player-fixture')
  for(const [cookie,status] of [['',401],[player,403]]){
    await expect(upload(cookie,current,ship,readBytes(ship)),status)
    await expect(step(cookie,current,'/verify/0',0),status)
    await expect(step(cookie,current,'/activate',0),status)
    await expect(read(cookie,current,ship),status)
  }
  await expect(upload(curator,current,ship,readBytes(ship),{Origin:'https://wrong.invalid'}),403)
  await expect(mf.dispatchFetch(url(current,'/activate'),{method:'POST',headers:{Cookie:curator,'If-Match':'"0"'}}),403)
  await expect(mf.dispatchFetch(url(current,'/activate'),{method:'POST',headers:{Cookie:curator,Origin:origin}}),400)
  await expect(mf.dispatchFetch(url(current,'/activate'),{method:'POST',headers:{Cookie:curator,Origin:origin,'If-Match':'"0"'},body:'x'}),400)
  await expect(mf.dispatchFetch(url(current,ship.path),{headers:{'oai-authenticated-user-id':'curator-fixture'}}),401)
  await expect(upload(curator,current,ship,readBytes(ship),{'Content-Type':'text/plain'}),415)
  await expect(upload(curator,current,{...ship,path:'/catalog/originals/unlisted.glb'},readBytes(ship)),404)
  await expect(upload(curator,'0'.repeat(64),ship,readBytes(ship)),404)
  await expect(upload(curator,current,ship,new Uint8Array(ship.bytes+1)),422)
  await expect(upload(curator,current,ship,new Uint8Array(ship.bytes)),422)
  assert.equal((await bucket.list()).objects.length,0);assert.equal(await latest(),null)
  await expect(read(curator,prior,oldRecord),503)
  await expect(upload(curator,prior,oldRecord,readBytes(replacement)),200)
  await expect(step(curator,prior,'/verify/0',0),200)
  await expect(step(curator,prior,'/activate',0),200)
  await expect(upload(curator,current,ship,readBytes(ship)),200)
  const version=(await bucket.head(mediaKey(ship))).version
  await expect(upload(curator,current,ship,readBytes(ship)),200)
  assert.equal((await bucket.head(mediaKey(ship))).version,version)
  await expect(step(curator,current,'/verify/0',1),409)
  await expect(step(curator,current,'/activate',1),409)
  await expect(read(curator,current,ship),503)
  for(const record of entries)await expect(upload(curator,current,record,readBytes(record)),200)
  const pages=Math.ceil(entries.length/8)
  for(let i=0;i<pages;i++)await expect(step(curator,current,'/verify/'+i,1),200)
  await expect(step(curator,current,'/verify/'+pages,1),404)
  const verifyPage=Math.floor([...entries].sort((a,b)=>a.path<b.path?-1:1).findIndex(r=>r.path===ship.path)/8)
  // Privileged corruption simulation on this temporary bucket; rechecking revokes that page.
  await bucket.put(mediaKey(ship),new Uint8Array(ship.bytes))
  await expect(step(curator,current,'/verify/'+verifyPage,1),409)
  await expect(step(curator,current,'/activate',1),409)
  await expect(upload(curator,current,ship,readBytes(ship)),422)
  await bucket.delete(mediaKey(ship))
  await expect(upload(curator,current,ship,readBytes(ship)),200)
  await expect(step(curator,current,'/verify/'+verifyPage,1),200)
  const race=await Promise.all([step(curator,current,'/activate',1),step(curator,current,'/activate',1)])
  assert.deepEqual(race.map(r=>r.status).sort(),[200,409])
  for(const r of race)await r.arrayBuffer()
  assert.equal(await sha256(await (await read(curator,current,ship)).arrayBuffer()),ship.sha256)
  assert.equal(await sha256(await (await read(curator,prior,oldRecord)).arrayBuffer()),oldRecord.sha256)
  if(full){
    const appFile=await mf.dispatchFetch(origin+logical,{headers:{Cookie:curator}})
    assert.equal(appFile.status,200);assert.equal(await sha256(await appFile.arrayBuffer()),ship.sha256)
    await expect(mf.dispatchFetch(origin+logical,{headers:{Cookie:player}}),403)
  }
  await expect(step(curator,prior,'/activate',2),409)
  await expect(step(curator,prior,'/verify/0',2),200)
  await expect(step(curator,prior,'/activate',2),200)
  await mf.dispose();mf=null;await boot()
  assert.deepEqual(await latest(),{revision:3,edition:prior})
  assert.equal(await sha256(await (await read(curator,current,ship)).arrayBuffer()),ship.sha256)
  assert.equal(await sha256(await (await read(curator,prior,oldRecord)).arrayBuffer()),oldRecord.sha256)
  await expect(read(player,prior,oldRecord),403)
  assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM crw_sea').first()).n,0)
  console.log('PASS local importer',JSON.stringify({objects:entries.length,pageSize:8,pages,bytes:entries.reduce((s,r)=>s+r.bytes,0),current,prior,coldRevision:3}))
}finally{await mf?.dispose();await rm(dir,{recursive:true,force:true,maxRetries:4})}

import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdtempSync,rmSync,readFileSync} from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {fixture,captain,origin} from './fixtures/site-world.mjs'
const dir=mkdtempSync(path.join(os.tmpdir(),'crownreach-harbour-')),filename=path.join(dir,'fixture.sqlite')
const open=()=>{const f=fixture({legacy:false,filename});Object.assign(f.env,{CROWNREACH_HARBOUR_REGISTER:'enabled',CROWNREACH_DEVELOPER_SUBJECTS:'steward'});return f}
const mesh=readFileSync('art/fieldworks-02/models/quay-ward.glb'),digest=createHash('sha256').update(mesh).digest('hex')
let f=open()
try{
  f.migrate();f.sql.exec(readFileSync('dist/.openai/drizzle/0004_harbour_register.sql','utf8'))
  const admin=captain(f),other=captain(f)
  const cookie=async client=>(await client).headers.getSetCookie().find(c=>c.startsWith('__Host-crw_session=')).split(';')[0]
  const a=await cookie(admin.login('steward')),b=await cookie(other.login('captain'))
  const submit=(actor,body,revision=0)=>f.dispatch(new Request(origin+'/catalog/mesh?id=quay-proof&name=Quay+ward&revision='+revision,{method:'POST',headers:{Origin:origin,Cookie:actor,'Content-Type':'model/gltf-binary'},body}))
  assert.equal((await submit(b,mesh)).status,403)
  assert.equal((await submit(a,mesh.subarray(0,35))).status,400)
  assert.equal((await submit(a,mesh)).status,200)
  assert.equal((await submit(a,mesh,0)).status,409)
  assert.equal((await submit(a,mesh,1)).status,200)
  assert.equal(f.sql.prepare('SELECT count(*) AS n FROM crownreach_harbour_mesh').get().n,1)
  const salt=(await(await admin.request('/catalog/items')).json()).items.find(i=>i.id==='salt')
  const change={action:'draft',revision:salt.rev,id:'salt',item:{...salt.active,icon:'fieldworks-salt'}}
  assert.equal((await admin.request('/catalog/items',change)).status,200)
  assert.equal((await admin.request('/catalog/items',{id:'salt',revision:2,action:'activate'})).status,200)
  const good={id:'wharf-marker',label:'Wharf marker',type:'goods',unit:'load',icon:'fieldworks-salt',model:'custom-quay-proof-v2'}
  assert.equal((await admin.request('/catalog/items',{action:'draft',id:good.id,revision:0,item:good})).status,200)
  assert.equal((await admin.request('/catalog/items',{action:'activate',id:good.id,revision:1})).status,200)
  const projected=await(await other.request('/state')).json()
  assert.equal(projected.interregions.itemEdition.items.salt.icon,'fieldworks-salt')
  assert.equal(projected.interregions.itemEdition.art['custom-quay-proof-v2'],undefined)
  assert.ok(!JSON.stringify(projected).includes(digest))
  const original=f.sql.prepare('SELECT state FROM crw_sea').get().state
  assert.equal((await admin.request('/catalog/items',{id:'quay-proof',revision:2,action:'retire-asset'})).status,200)
  f.close();f=open()
  const get=(route,actor)=>f.dispatch(new Request(origin+route,{headers:{Cookie:actor}}))
  const register=await(await get('/catalog/items',a)).json()
  assert.equal(register.assets[0].retired,true);assert.equal(register.assets[0].versions.length,2)
  assert.equal((await get('/catalog/items',b)).status,403)
  const restored=await(await get('/catalog/mesh/'+digest,a)).arrayBuffer()
  assert.deepEqual(Buffer.from(restored),mesh)
  assert.equal((await get('/catalog/mesh/'+digest,b)).status,403)
  assert.equal((await get('/state',b)).status,200)
  assert.equal(f.sql.prepare('SELECT state FROM crw_sea').get().state,original)
  console.log('PASS disk-backed SQLite close/reopen, two existing sessions, published icon pinned, retired GLB versions recover exact bytes, duplicate content stored once; denied user reads and writes.')
}finally{f.close();rmSync(dir,{recursive:true,force:true})}

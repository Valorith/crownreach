import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdtemp,readFile,readdir,rm} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import {Miniflare} from 'miniflare'
import {issuerFixture} from '../../tests/fixtures/issuer.mjs'
import {fixtureLogin} from '../../tests/fixtures/google-session.mjs'
import {bundle} from './build.mjs'
import {applyLocalPreviewMigrations,origin,owner} from './local.mjs'
import {initialize,advanceDue} from './sea.mjs'
import {snapshot,restore} from './rehearsal-snapshot.mjs'
import {requireWorldStorage} from './storage-boundary.mjs'

const tableOrigin='https://table-isolation.invalid'
const wrongOrigin='https://misbound-isolation.invalid'
const missingOrigin='https://unbound-isolation.invalid'
const scope={origin,owner}
const tableNames=['rooms','sessions','account_links','login_requests','link_requests']
const worldNames=['preview_sea','preview_charters','preview_tides','sessions','account_links','login_requests']
// LF-normalized SQL from public v6 Sites source 92af7b6d. Later migrations must not change this fixture.
const v6Migrations={
  '0000_sour_wiccan.sql':'d9f99a456357981f68d86d4fe30437a302622557c5ab433de1969261f7cf1954',
  '0001_google_link_request.sql':'5511c8440e6b679f069de82ba0b895c6cc1bd91f4119787ba21adc6ce9d2fe7a',
  '0002_independent_google_sessions.sql':'8f51f8577140362473aacb9c01b15ef42e4fac8f394619d69f66c7abe5d945a0'
}
const wrongStorage=/not a dedicated Shared Soundings world database/

async function migrate(db,folder,pinned){
  const files=pinned?Object.keys(pinned):(await readdir(folder)).filter(f=>f.endsWith('.sql')).sort()
  for(const file of files){
    const sql=await readFile(new URL(file,folder),'utf8')
    if(pinned)assert.equal(createHash('sha256').update(sql.replaceAll('\r\n','\n')).digest('hex'),pinned[file],file)
    await db.batch(sql.split('--> statement-breakpoint').map(s=>db.prepare(s.trim())))
  }
}
// Names are fixed test constants. Compare all synthetic rows without logging session or order contents.
async function fingerprint(db,names){
  const hash=createHash('sha256')
  const statements=[db.prepare('SELECT type,name,sql FROM sqlite_schema ORDER BY type,name'),
    ...names.map(name=>db.prepare('SELECT * FROM '+name+' ORDER BY 1'))]
  for(const result of await db.batch(statements))hash.update(JSON.stringify(result.results))
  return hash.digest('hex')
}
function send(worker,base,route,cookie,body){
  const headers={'content-type':'application/json',origin:base,...(cookie?{cookie}:{})}
  if(base!==tableOrigin)headers['oai-authenticated-user-id']=owner
  else headers['x-crownreach-atlas']='5'
  return worker.dispatchFetch(base+route,{method:body?'POST':'GET',headers,redirect:'manual',body:body?JSON.stringify(body):undefined})
}
async function accepted(response,status=200){
  const r=await response
  const result=await r.json()
  assert.equal(r.status,status,result.error)
  return result
}
async function checkRejected(runtime,base,db,names,fixtureCookie,archive){
  const before=await fingerprint(db,names)
  await assert.rejects(applyLocalPreviewMigrations(db),wrongStorage)
  for(const [route,body] of [['/'],['/state'],['/found',{name:'Fixture',path:'merchant'}],
    ['/orders',{tide:4,order:null,policy:'harvest'}],['/account/link',{}],['/auth/logout',{}],['/auth/google']]){
    const r=await send(runtime,base,route,fixtureCookie,body)
    assert.equal(r.status,503,route)
    assert.deepEqual(await r.json(),{error:'The private chart is unavailable. Reopen it to try again.'})
    assert.equal(r.headers.get('set-cookie'),null)
  }
  await assert.rejects(advanceDue(db,Date.now()),wrongStorage)
  await assert.rejects(snapshot(db,scope),wrongStorage)
  await assert.rejects(restore(db,archive,scope),wrongStorage)
  const saved=JSON.parse(archive.document).tables.preview_sea[0]
  await assert.rejects(initialize(db,JSON.parse(saved.state)),wrongStorage)
  assert.equal(await fingerprint(db,names),before)
}

test('dedicated world storage admits normal play and refuses multiplayer or mixed ledgers before account and tide operations',async()=>{
  const release=await readFile(new URL('../../dist/server/index.js',import.meta.url),'utf8'),preview=await bundle()
  const issuer=issuerFixture(),bindings={PREVIEW_OWNER_ID:owner,PREVIEW_ORIGIN:origin,LOCAL_REGIONAL_ATLAS:'play'}
  const directory=await mkdtemp(path.join(os.tmpdir(),'crownreach-isolation-'))
  const config={host:'127.0.0.1',cf:false,d1Persist:directory,workers:[
    {name:'tables',routes:[new URL(tableOrigin).host+'/*'],modules:true,compatibilityDate:'2026-05-15',script:release,d1Databases:{DB:'synthetic-matches'}},
    {name:'unbound',routes:[new URL(missingOrigin).host+'/*'],modules:true,compatibilityDate:'2026-05-15',script:preview,
      bindings:{...bindings,PREVIEW_ORIGIN:missingOrigin}},
    ...[['world','synthetic-world',origin],['wrong','synthetic-matches',wrongOrigin]].map(([name,id,host])=>({
      name,modules:true,compatibilityDate:'2026-05-15',script:preview,routes:[new URL(host).host+'/*'],d1Databases:{WORLD_DB:id},bindings:{...bindings,PREVIEW_ORIGIN:host}
    }))
  ]}
  let runtime
  try{
    runtime=new Miniflare(config)
    for(const [route,body] of [['/'],['/state'],['/orders',{tide:19,order:null,policy:'harvest'}]]){
      const denied=await send(runtime,missingOrigin,route,null,body)
      assert.equal(denied.status,503)
      assert.deepEqual(await denied.json(),{error:'The private chart is unavailable. Reopen it to try again.'})
      assert.equal(denied.headers.get('set-cookie'),null)
    }
    const tdb=await runtime.getD1Database('DB','tables'),wdb=await runtime.getD1Database('WORLD_DB','world')
    await migrate(tdb,new URL('../../drizzle/',import.meta.url),v6Migrations)
    await requireWorldStorage(wdb,{beforeMigration:true})
    await migrate(wdb,new URL('./drizzle/',import.meta.url))
    await requireWorldStorage(wdb)
    // The same synthetic captain signs into each app through its own verified test session.
    const first=await fixtureLogin(tdb,issuer,'isolation-first','',tableOrigin)
    const second=await fixtureLogin(tdb,issuer,'isolation-second','',tableOrigin)
    await tdb.prepare('INSERT INTO account_links(site_user_id,google_subject) VALUES(?,?)')
      .bind('historical-fixture-seat','isolation-first').run()
    const created=await accepted(send(runtime,tableOrigin,'/api/create',first,{name:'Fixture Crown',chart:'soundings'}),201)
    const code=created.state.code
    await accepted(send(runtime,tableOrigin,'/api/join',second,{code,name:'Fixture Harbour'}),201)
    await accepted(send(runtime,tableOrigin,'/api/start',first,{code}))
    await accepted(send(runtime,tableOrigin,'/api/seal',first,{code,round:1,orders:[{type:'research',tech:'banking'}]}))
    const roomBefore=await fingerprint(tdb,tableNames)

    const captain=await fixtureLogin(wdb,issuer,'isolation-first','',origin)
    const merchant=await accepted(send(runtime,origin,'/found',captain,{name:'Fixture Ferry',path:'merchant'}),201)
    assert.ok(merchant.interregions.jungle&&merchant.interregions.winter&&merchant.interregions.fishery)
    const order={type:'regional-load',region:'ochre',source:'rose',course:'barge'}
    const filed=await accepted(send(runtime,origin,'/orders',captain,{tide:merchant.tide,policy:'harvest',order}))
    assert.deepEqual(filed.me.order,order)
    const archive=await snapshot(wdb,scope)
    // Dedicated stores keep the same synthetic subject's two legitimate sessions independent.
    assert.equal((await send(runtime,origin,'/state',first)).status,401)
    assert.equal((await send(runtime,origin,'/api/state?code='+code,captain)).status,404)
    assert.equal(await fingerprint(tdb,tableNames),roomBefore)
    await checkRejected(runtime,wrongOrigin,tdb,tableNames,first,archive)
    assert.equal(await fingerprint(tdb,tableNames),roomBefore)

    // Rehearse an interrupted/incorrect co-install: a complete world plus the actual foreign room table definition.
    const {sql}=await tdb.prepare("SELECT sql FROM sqlite_schema WHERE name='rooms' AND type='table'").first()
    await wdb.prepare(sql).run()
    const match=await tdb.prepare('SELECT code,revision,expires,snapshot,guest FROM rooms WHERE code=?').bind(code).first()
    await wdb.prepare('INSERT INTO rooms(code,revision,expires,snapshot,guest) VALUES(?,?,?,?,?)')
      .bind(match.code,match.revision,match.expires,match.snapshot,match.guest).run()
    await checkRejected(runtime,origin,wdb,[...worldNames,'rooms'],captain,archive)
    assert.equal(await fingerprint(tdb,tableNames),roomBefore)
    await runtime.dispose();runtime=new Miniflare(config)
    const coldDb=await runtime.getD1Database('DB','tables')
    const view=await accepted(send(runtime,tableOrigin,'/api/state?code='+code,first))
    const peer=await accepted(send(runtime,tableOrigin,'/api/state?code='+code,second))
    assert.equal(view.game.plan[0].tech,'banking');assert.equal(peer.game.plan,null)
    assert.equal(await fingerprint(coldDb,tableNames),roomBefore)
  }finally{try{await runtime?.dispose()}finally{await rm(directory,{recursive:true,force:true})}}
})

import assert from 'node:assert/strict'
import {Miniflare} from 'miniflare'
import {fileURLToPath} from 'node:url'
import {greatSites} from '../public/great-chart.js'
import {target} from '../worker/site-target.js'
import {issuerFixture} from './fixtures/issuer.mjs'
import {captain,foundAndOrder,migration,oldMigrations} from './fixtures/site-world.mjs'

const provider=issuerFixture('https://accounts.google.com')
const mf=new Miniflare({host:'127.0.0.1',port:0,cf:false,modules:true,compatibilityDate:'2026-06-01',
  scriptPath:fileURLToPath(new URL('../dist/server/index.js',import.meta.url)),d1Databases:{DB:'disposable-test'},d1Persist:false,
  bindings:{CROWNREACH_ORIGIN:target.origin,GOOGLE_CLIENT_ID:'crownreach-test',GOOGLE_CLIENT_SECRET:'dummy'},
  outboundService:request=>provider.respond(request)})
try{
  await mf.ready
  const db=await mf.getD1Database('DB')
  const dispatch=request=>mf.dispatchFetch(request.url,{method:request.method,headers:request.headers,body:request.body??undefined,duplex:'half',redirect:'manual'})
  const a=captain({dispatch,provider}),b=captain({dispatch,provider})
  async function apply(file){await db.batch(migration(file).split('--> statement-breakpoint').map(statement=>db.prepare(statement.trim())))}
  for(const file of oldMigrations)await apply(file)
  assert.equal((await a.request('/')).status,503)
  await apply('0003_shared_world.sql')
  assert.equal((await a.request('/')).status,200)
  const world={version:1,tide:0,owners:greatSites.map(()=>null),respite:greatSites.map(()=>0),kingdoms:Array(6).fill(null),journal:[]}
  await db.prepare('INSERT INTO crw_sea VALUES(1,0,?)').bind(JSON.stringify(world)).run()
  for(const [player,subject] of [[a,'one'],[b,'two']])assert.equal((await player.login(subject)).headers.get('Location'),'/')
  const [north,south]=await Promise.all([foundAndOrder(a,'North',1),foundAndOrder(b,'South',2)])
  assert.notEqual(north.seat,south.seat)
  for(const [player,own] of [[a,north],[b,south]])assert.deepEqual((await(await player.request('/state')).json()).me.order,own.order)
  assert.equal((await db.prepare('SELECT revision FROM crw_sea').first()).revision,4)
  console.log('PASS local workerd and D1, fail-closed pre-migration, packaged migration, synthetic signed sessions, simultaneous founding and private orders at revision 4')
}finally{await mf.dispose()}

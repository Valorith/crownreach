import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {fixture,captain,foundAndOrder,origin,checksum} from './fixtures/site-world.mjs'
import worker from '../dist/server/index.js'
const f=fixture()
const req=(path,opts)=>new Request(new URL(path,origin),opts)
try{
  assert.deepEqual(Object.keys(worker),['fetch'])
  assert.equal((await f.dispatch(req('/'))).status,503)
  f.migrate()
  const prior=JSON.stringify(f.sql.prepare('SELECT * FROM sessions').all())
  const rollback=process.argv[2]
  let v7
  if(rollback){
    assert.equal(checksum(readFileSync(rollback)),'959f5b2935ccc48231433f262b478df5be0d7d9404d8fbffb00125443727a159')
    v7=(await import(pathToFileURL(rollback))).default
  }
  f.protectLegacy();f.seed()
  const a=captain(f),b=captain(f),third=captain(f)
  assert.equal((await f.dispatch(req('/'),{DB:undefined})).status,503)
  assert.equal((await f.dispatch(req('https://elsewhere.invalid/'))).status,403)
  assert.equal((await f.dispatch(req('/'),{CROWNREACH_ORIGIN:'https://elsewhere.invalid'})).status,403)
  assert.equal((await f.dispatch(req('/state',{headers:{Cookie:'__Host-cr_session=old-fixture-token','X-OpenAI-User-ID':'unused'}}))).status,401)
  for(const route of ['/api/state','/tables/','/soundings/','/clock','/admin'])assert.equal((await a.request(route)).status,404)
  const landing=await (await a.request('/')).text();assert.match(landing,/Sign in with Google/)
  for(const bad of ['nonce','state'])assert.equal((await third.login('third',bad)).headers.get('Location'),'/?signin=failed')
  assert.equal((await third.request('/state')).status,401)
  for(const [player,sub] of [[a,'one'],[b,'two']])assert.equal((await player.login(sub)).headers.get('Location'),'/')
  const html=await (await a.request('/')).text();assert.match(html,/id="coast-canvas"/);assert.match(html,/id="paper-chart"/)
  assert.doesNotMatch(html,/href="\/(?:soundings|tables)\//)
  for(const url of [...new Set(html.match(/\/world-assets\/[\w.-]+/g))])assert.equal((await a.request(url)).status,200)
  const alpha=await foundAndOrder(a,'North',1),beta=await foundAndOrder(b,'South',2)
  assert.notEqual(alpha.seat,beta.seat)
  const rev=()=>f.sql.prepare('SELECT revision FROM crw_sea').get().revision
  assert.equal(rev(),4)
  const views=[]
  for(const [player,own,other] of [[a,alpha,beta],[b,beta,alpha]]){
    const view=await (await player.request('/state')).json()
    const chart=await (await player.request('/state?view=chart&seat='+other.seat)).json()
    assert.deepEqual(view,chart);assert.equal(view.me.seat,own.seat);assert.deepEqual(view.me.order,own.order)
    assert.ok(view.kingdoms.filter(Boolean).every(k=>!('order' in k)))
    assert.ok(!JSON.stringify(view).includes(JSON.stringify(other.order)));views.push(view)
  }
  assert.deepEqual(views[0].owners,views[1].owners);assert.deepEqual(views[0].kingdoms,views[1].kingdoms)
  assert.equal((await f.dispatch(req('/orders',{method:'POST',headers:{Origin:'https://elsewhere.invalid'}}))).status,403)
  assert.equal((await a.request('/auth/logout',{})).status,303)
  assert.equal((await a.request('/state')).status,401);assert.equal((await b.request('/state')).status,200)
  assert.equal((await a.login('one')).headers.get('Location'),'/')
  assert.deepEqual((await (await a.request('/state')).json()).me.order,alpha.order)
  assert.equal(rev(),4)
  f.sql.exec('CREATE TRIGGER unrelated_name AFTER UPDATE ON crw_sea BEGIN SELECT 1; END')
  assert.equal((await b.request('/state')).status,503)
  f.sql.exec('DROP TRIGGER unrelated_name; DROP INDEX crw_charters_seat_unique')
  assert.equal((await b.request('/state')).status,503)
  f.sql.setAuthorizer(null)
  assert.equal(JSON.stringify(f.sql.prepare('SELECT * FROM sessions').all()),prior)
  if(v7){
    const me=await v7.fetch(req('/auth/me',{headers:{Cookie:'__Host-cr_session=old-fixture-token'}}),f.env)
    assert.equal(me.status,200);assert.equal((await me.json()).name,'Legacy Fixture')
    assert.equal((await v7.fetch(req('/'),f.env)).status,200)
    console.log('PASS archived v7 rollback root and original synthetic session')
  }
  assert.ok(f.provider.stats.pkce>=3&&f.provider.stats.jwks>0)
  console.log('PASS packaged single-binding schema/origin, Google-only callback and cookies, private orders, two foundings, independent logout and rejoin at revision 4, zero legacy SQL access')
}finally{f.close()}
const fresh=fixture({legacy:false})
try{fresh.migrate();assert.equal((await fresh.dispatch(req('/'))).status,200);console.log('PASS no legacy schema prerequisite')}
finally{fresh.close()}

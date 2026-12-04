import {DatabaseSync,constants} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {issuerFixture} from './issuer.mjs'
import {greatSites} from '../../public/great-chart.js'
import {target} from '../../worker/site-target.js'
import worker from '../../dist/server/index.js'

export const origin=target.origin
export const migration=name=>readFileSync(new URL('../../dist/.openai/drizzle/'+name,import.meta.url),'utf8')
export const oldNames=['rooms','account_links','link_requests','login_requests','sessions']
export const oldMigrations=['0000_sour_wiccan.sql','0001_google_link_request.sql','0002_independent_google_sessions.sql']
export const checksum=x=>createHash('sha256').update(x).digest('hex')
export function fixture({legacy=true,filename=':memory:'}={}){
  const sql=new DatabaseSync(filename)
  if(legacy){
    for(const f of oldMigrations)sql.exec(migration(f))
    sql.prepare('INSERT INTO sessions VALUES(?,?,?,?)').run(checksum('old-fixture-token'),'one','Legacy Fixture',Number.MAX_SAFE_INTEGER)
  }
  const db={prepare(query){
    const statement=sql.prepare(query)
    function bound(args){
      return {bind:(...v)=>bound(v.map(x=>x instanceof ArrayBuffer?new Uint8Array(x):x)),first:async()=>statement.get(...args)??null,
        all:async()=>({results:statement.all(...args)}),run:()=>({meta:{changes:statement.run(...args).changes}})}
    }
    return bound([])
  },async batch(ops){
    sql.exec('BEGIN')
    try{const rows=ops.map(op=>op.run());sql.exec('COMMIT');return rows}
    catch(error){sql.exec('ROLLBACK');throw error}
  }}
  const provider=issuerFixture('https://accounts.google.com')
  const env={DB:db,CROWNREACH_ORIGIN:origin,GOOGLE_CLIENT_ID:'crownreach-test',GOOGLE_CLIENT_SECRET:'dummy'}
  const original=globalThis.fetch
  globalThis.fetch=(input,init)=>provider.respond(new Request(input,init))
  const forbidden=[]
  return {sql,env,provider,dispatch:(req,overrides)=>worker.fetch(req,{...env,...overrides}),
    migrate(){sql.exec(migration('0003_shared_world.sql'))},
    protectLegacy(){sql.setAuthorizer((code,table)=>{
      if(oldNames.includes(table)&&[constants.SQLITE_READ,constants.SQLITE_UPDATE,constants.SQLITE_DELETE,constants.SQLITE_INSERT].includes(code)){
        forbidden.push(table);return constants.SQLITE_DENY
      }
      return constants.SQLITE_OK
    })},
    seed(){// A timeless, unclaimed synthetic board. Exercise the ordinary founding and order APIs.
      const world={version:1,tide:0,owners:greatSites.map(()=>null),respite:greatSites.map(()=>0),kingdoms:Array(6).fill(null),journal:[]}
      sql.prepare('INSERT INTO crw_sea VALUES(1,0,?)').run(JSON.stringify(world))
    },
    close(){globalThis.fetch=original;sql.close();assert.deepEqual(forbidden,[])}
  }
}
export function captain(f){
  const cookies=new Map()
  async function request(path,body){
    const headers={Origin:origin,Cookie:[...cookies].map(([k,v])=>k+'='+v).join('; ')}
    const opts=body?{method:'POST',body:JSON.stringify(body)}:{}
    if(body)headers['Content-Type']='application/json'
    const r=await f.dispatch(new Request(new URL(path,origin),{...opts,headers}))
    for(const c of r.headers.getSetCookie()){
      assert.match(c,/; Path=\/; Secure; HttpOnly; SameSite=Lax;/)
      const [n,v]=c.split(';')[0].split('=')
      if(v)cookies.set(n,v);else cookies.delete(n)
    }
    return r
  }
  async function login(subject,alter=''){
    const r=await request('/auth/google');assert.equal(r.status,303)
    const loc=new URL(r.headers.get('Location'))
    assert.equal(loc.origin,'https://accounts.google.com')
    assert.equal(loc.searchParams.get('redirect_uri'),origin+'/auth/google/callback')
    return request(f.provider.issue(loc.searchParams,subject,'Shared Fixture Name',alter))
  }
  return {request,login}
}
export async function foundAndOrder(player,name,effort){
  const created=await player.request('/found',{name})
  assert.equal(created.status,201)
  const view=await created.json(),order={to:view.routes[0].to,effort}
  const filed=await player.request('/orders',{tide:view.tide,policy:'watch',order})
  assert.equal(filed.status,200)
  assert.deepEqual((await filed.json()).me.order,order)
  return {order,seat:view.me.seat}
}

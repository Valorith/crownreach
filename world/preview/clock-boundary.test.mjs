import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdtemp,readFile,readdir,rm} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {Miniflare} from 'miniflare'
import {fixtureLogin} from '../../tests/fixtures/google-session.mjs'
import {issuerFixture} from '../../tests/fixtures/issuer.mjs'
import {PERIOD} from '../engine.mjs'
import {snapshot,restore} from './rehearsal-snapshot.mjs'
import {advanceDue} from './sea.mjs'

const dist=fileURLToPath(new URL('./dist/',import.meta.url))
const scriptPath=path.join(dist,'server','index.js')
const origin='https://clock-gate.invalid',owner='synthetic-owner',scope={origin,owner}
const perimeter={'oai-authenticated-user-id':owner}
const dbRow=db=>db.prepare('SELECT revision,state FROM preview_sea WHERE id=1').first()
const log=db=>db.prepare('SELECT tide,record FROM preview_tides ORDER BY tide').all().then(r=>r.results)
const records=(db,table)=>db.prepare('SELECT * FROM '+table+' ORDER BY 1').all().then(r=>r.results)

test('packaged clock boundary: packaged visitor and existing operator settlement converge across six-hour cutoffs',async t=>{
  const temp=await mkdtemp(path.join(os.tmpdir(),'crownreach-clock-boundary-'))
  const script=await readFile(scriptPath)
  const issuer=issuerFixture()
  let mf,db
  async function close(){
    await mf?.dispose();mf=null;db=null
  }
  async function open(name,{migrate=false}={}){
    await close()
    mf=new Miniflare({scriptPath,modules:true,host:'127.0.0.1',port:0,cf:false,compatibilityDate:'2026-05-15',
      d1Databases:['WORLD_DB'],d1Persist:path.join(temp,name),
      bindings:{PREVIEW_ORIGIN:origin,PREVIEW_OWNER_ID:owner,LOCAL_REGIONAL_ATLAS:'play'},
      outboundService:()=>{throw Error('Unexpected external request')}})
    db=await mf.getD1Database('WORLD_DB')
    if(migrate){
      const dir=path.join(dist,'.openai','drizzle')
      for(const f of (await readdir(dir)).filter(f=>f.endsWith('.sql')).sort()){
        const sql=await readFile(path.join(dir,f),'utf8')
        await db.batch(sql.split('--> statement-breakpoint').map(s=>db.prepare(s.trim())))
      }
    }
  }
  const request=(route,headers={},options={})=>mf.dispatchFetch(origin+route,{headers,...options})
  const signIn=async()=>({...perimeter,cookie:await fixtureLogin(db,issuer,'rose-carrier','',origin)})
  const file=(route,headers,body)=>request(route,{...headers,Origin:origin,'Content-Type':'application/json'},
    {method:'POST',body:JSON.stringify(body)})
  try{
    assert.deepEqual(Object.keys((await import(pathToFileURL(scriptPath))).default),['fetch'])
    await open('historical',{migrate:true})
    await assert.rejects(advanceDue(db,Date.now()),/world is missing/)
    const signed=await signIn()
    const founded=await file('/found',signed,{name:'Rose Carrier',path:'merchant'})
    assert.equal(founded.status,201)
    const captain=await founded.json()
    const order={type:'regional-load',region:'ochre',source:'rose',course:'barge'}
    const response=await file('/orders',signed,{tide:captain.tide,policy:captain.me.policy,order})
    assert.equal(response.status,200);assert.deepEqual((await response.json()).me.order,order)
    const start=await dbRow(db)
    // Place the original cutoff in the past on this sealed fixture only. Leave the
    // production six-hour period and all simulation, stock and account data intact.
    const missed=29,cutoff=Date.now(),first=cutoff-(missed-1)*PERIOD-1000
    await db.prepare("UPDATE preview_sea SET revision=revision+1,state=json_set(state,'$.due',?) WHERE id=1 AND revision=?")
      .bind(first,start.revision).run()
    const sealed=await dbRow(db)
    const fakeService={'OAI-Sites-Authorization':'Bearer synthetic-transport-only'}
    for(const [headers,status] of [[{},403],[fakeService,403],[{...signed,Origin:origin},404]]){
      assert.equal((await request('/clock/wake',headers,{method:'POST'})).status,status)
    }
    assert.equal((await request('/state',perimeter)).status,401)
    assert.deepEqual(await dbRow(db),sealed,'Rejected requests must leave overdue tides pending')
    const archive=await snapshot(db,scope)

    // This is an in-process call to the existing operator library. There is no
    // HTTP clock wrapper, browser, polling client, scheduled task or visitor here.
    await open('closed',{migrate:true});await restore(db,archive,scope)
    const privateTables=['preview_charters','account_links','sessions','login_requests']
    const privateBefore=await Promise.all(privateTables.map(table=>records(db,table)))
    const firstBatch=await advanceDue(db,cutoff)
    assert.deepEqual(firstBatch,{ticks:24,tide:28,behind:true})
    const duplicate=await Promise.all([advanceDue(db,cutoff),advanceDue(db,cutoff)])
    assert.deepEqual(duplicate.map(r=>r.ticks).sort((a,b)=>a-b),[0,5])
    assert.ok(duplicate.every(r=>!r.behind&&r.tide===33))
    await open('closed')
    const persisted=await dbRow(db),world=JSON.parse(persisted.state),journal=await log(db)
    assert.equal(world.tide,33);assert.equal(world.due,first+missed*PERIOD)
    const trader=world.interregions.traders[captain.me.seat]
    assert.equal(trader.receipt.result,'sold');assert.equal(trader.receipt.tide,8)
    assert.equal(trader.credit,5);assert.equal(trader.receipt.amount,5);assert.equal(trader.cargo,null)
    assert.deepEqual(journal.map(r=>r.tide),Array.from({length:33},(_,i)=>i+1))
    assert.deepEqual(await advanceDue(db,cutoff),{ticks:0,tide:33,behind:false})
    assert.deepEqual(await dbRow(db),persisted)
    assert.deepEqual(await Promise.all(privateTables.map(table=>records(db,table))),privateBefore)

    await open('race',{migrate:true});await restore(db,archive,scope)
    const returning=await signIn()
    const [player,operator]=await Promise.all([request('/state',returning),advanceDue(db,cutoff)])
    assert.ok([200,202].includes(player.status))
    const view=await (await request('/state',returning)).json()
    assert.equal(view.tide,33);assert.equal(view.me.seat,captain.me.seat)
    assert.deepEqual(view.interregions.own.receipt,trader.receipt)
    assert.equal((await dbRow(db)).state,persisted.state)
    assert.deepEqual(await log(db),journal)
    await open('wrong-db')
    await db.prepare('CREATE TABLE rooms(id TEXT PRIMARY KEY)').run()
    await db.prepare("INSERT INTO rooms VALUES('synthetic-room')").run()
    await assert.rejects(advanceDue(db,cutoff),/dedicated Shared Soundings/)
    assert.equal((await request('/state',returning)).status,503)
    assert.deepEqual(await records(db,'rooms'),[{id:'synthetic-room'}])
    assert.equal((await db.prepare("SELECT count(*) AS n FROM sqlite_schema WHERE name LIKE 'preview_%'").first()).n,0)
    t.diagnostic(JSON.stringify({packageSHA256:createHash('sha256').update(script).digest('hex'),
      missed,firstBatch,duplicates:duplicate.map(r=>r.ticks),concurrentVisitor:player.status,concurrentOperator:operator.ticks,
      paidAt:trader.receipt.tide,credit:trader.credit,finalTide:world.tide}))
  }finally{try{await close()}finally{await rm(temp,{recursive:true,force:true,maxRetries:4,retryDelay:100})}}
})

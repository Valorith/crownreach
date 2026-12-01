import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash,randomBytes} from 'node:crypto'
import {readFile,readdir} from 'node:fs/promises'
import {build} from 'esbuild'
import {Miniflare} from 'miniflare'
import {restoreTerminal} from './restore.mjs'
import {brief,makeTrial,order,advance} from './model.mjs'

test('the terminal fixture admits separate books, immutable cutoffs, a bounded service writer, and a restore into empty D1',async()=>{
  const url='https://fixture.test',keys=[randomBytes(32).toString('hex'),randomBytes(32).toString('hex')]
  const checks=keys.map(k=>createHash('sha256').update(k).digest('hex'))
  const worker=(await build({entryPoints:['world/clock-trial/worker.mjs'],write:false,bundle:true,format:'esm',platform:'browser'})).outputFiles[0].text
  const config={modules:true,script:worker,compatibilityDate:'2026-05-15',d1Databases:['TRIAL'],bindings:{TRIAL_ORIGIN:url,WREN_DIGEST:checks[0],IBIS_DIGEST:checks[1]}}
  const dir=new URL('./drizzle/',import.meta.url)
  const sql=await readFile(new URL((await readdir(dir)).find(x=>x.endsWith('.sql')),dir),'utf8')
  const empty=async()=>{const mf=new Miniflare(config),db=await mf.getD1Database('TRIAL');await db.batch(sql.split('--> statement-breakpoint').map(q=>db.prepare(q.trim())));return {mf,db}}
  let a,b
  try{
    a=await empty()
    let active=a
    const call=async(path,method='GET',headers={},body)=>active.mf.dispatchFetch(url+path,{method,headers,...(body===undefined?{}:{body})})
    const seat=i=>({cookie:'cr_trial='+keys[i],origin:url})
    const read=i=>call('/fixture/brief','GET',seat(i)).then(r=>r.json())
    const permits=async()=>Object.fromEntries((await active.db.prepare('SELECT * FROM fixture_clock_permits').all()).results.map(x=>[x.action,x.permit]))
    const submit=(i,q,tide)=>call('/fixture/order','POST',seat(i),JSON.stringify({tide,order:{type:'packet',call:q.call,from:q.from,course:q.course}}))
    assert.equal((await call('/fixture/brief')).status,403)
    assert.equal((await call('/fixture/start','POST',seat(0),'')).status,200)
    const initial=await read(0),q0=initial.quotes.find(q=>q.port===108 && q.course==='outside'),q1=initial.quotes.find(q=>q.port===65 && q.course==='sheltered')
    assert.deepEqual(await Promise.all([submit(0,q0,4),submit(1,q1,4)].map(p=>p.then(r=>r.status))),[200,200])
    assert.equal((await read(0)).order.call,q0.call);assert.equal((await read(1)).order.call,q1.call)
    assert.equal((await call('/clock/scheduled','POST',seat(0))).status,403)
    const permitsByAction=await permits()
    const run=(id,key=permitsByAction[id])=>call('/clock/'+id,'POST',{'X-Fixture-Permit':key})
    assert.equal((await run('scheduled',permitsByAction.finish)).status,403)
    assert.equal((await (await run('preflight')).json()).ticks,0)
    assert.equal((await run('scheduled')).status,425)
    // Move only the local fixture's wall-clock origin back before the missed cutoffs.
    const row=await a.db.prepare('SELECT document FROM fixture_clock').first()
    const doc=JSON.parse(row.document);doc.firstDue=Date.now()-10000;doc.interval=1000;doc.world.due=doc.firstDue
    await a.db.prepare('UPDATE fixture_clock SET revision=revision+1,deadline=?,document=?').bind(doc.firstDue,JSON.stringify(doc)).run()
    assert.equal((await submit(1,q0,4)).status,409);assert.equal((await read(1)).order.call,q1.call)
    const duo=await Promise.all([run('scheduled'),run('scheduled')].map(p=>p.then(r=>r.json())))
    assert.equal(duo.filter(r=>!r.replayed).length,1);assert.ok(duo.every(r=>r.end===5 && r.ticks===1))
    assert.equal((await (await run('catchup')).json()).ticks,2);assert.equal((await (await run('finish')).json()).ticks,1)
    const before=await Promise.all([read(0),read(1)])
    assert.deepEqual(before.map(v=>[v.tide,v.receipt.tide,v.receipt.result,v.seals]),[[8,7,'delivered',2],[8,8,'delivered',2]])
    const backup=await a.db.prepare('SELECT * FROM fixture_clock').first(),saved=JSON.parse(backup.document)
    assert.deepEqual(saved.receipts.map(e=>e.cutoff),[0,1,2,3].map(n=>doc.firstDue+n*1000))
    assert.equal(saved.receipts.flatMap(t=>t.events).filter(e=>e.kind==='relief').length,2)
    assert.equal((await call('/fixture/recovery','POST',seat(0))).status,403)
    assert.equal((await call('/fixture/recovery','POST',{...seat(0),'X-Recovery-Coauthor':keys[0]})).status,403)
    const exported=await (await call('/fixture/recovery','POST',{...seat(0),'X-Recovery-Coauthor':keys[1]})).json()
    b=await empty();active=b
    await assert.rejects(restoreTerminal(b.db,{...exported,sha256:'invalid'}))
    const restored=await restoreTerminal(b.db,exported)
    assert.deepEqual(restored.tides,[5,6,7,8])
    await assert.rejects(restoreTerminal(b.db,exported))
    const newPermits=await permits()
    assert.notEqual(permitsByAction.scheduled,newPermits.scheduled)
    assert.deepEqual(await Promise.all([read(0),read(1)]),before)
    assert.equal((await (await run('scheduled',newPermits.scheduled)).json()).replayed,true)
    assert.equal((await b.db.prepare('SELECT revision FROM fixture_clock').first()).revision,backup.revision)
  }finally{await b?.mf.dispose();await a?.mf.dispose()}
})

test('authorization and replay target only the fixture interval; orders at the original deadline fail even with no clock invocation',()=>{
  const t=makeTrial(1000,10),q=brief(t,0).quotes[0]
  const input={tide:4,order:{type:'packet',call:q.call,from:q.from,course:q.course}}
  order(t,0,input,1019);assert.throws(()=>order(t,1,input,1020),/cutoff/)
  advance(t,'scheduled',3110);advance(t,'catchup',4110);advance(t,'finish',5110)
  assert.deepEqual(t.receipts.map(r=>r.cutoff),[1020,1030,1040,1050])
  assert.deepEqual([t.world.tide,t.receipts.length],[8,4])
})

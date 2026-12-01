import test from 'node:test'
import assert from 'node:assert/strict'
import path from 'node:path'
import os from 'node:os'
import {mkdtemp,rm} from 'node:fs/promises'
import {Miniflare} from 'miniflare'
import {initializeClock,advanceClock} from './d1-clock.mjs'
import {createWorld,tick,PERIOD} from './engine.mjs'

test('concurrent local D1 clock writers settle a due tide once and a cold runtime resumes its exact history',async()=>{
  const dir=await mkdtemp(path.join(os.tmpdir(),'crownreach-world-d1-'))
  const options={modules:true,script:'export default { fetch() { return new Response(null,{status:404}) } }',
    compatibilityDate:'2026-05-15',d1Databases:['PILOT'],d1Persist:dir}
  let mf=new Miniflare(options)
  try{
    let db=await mf.getD1Database('PILOT')
    await initializeClock(db,1)
    const results=await Promise.all(Array.from({length:4},()=>advanceClock(db,PERIOD)))
    assert.equal(results.reduce((n,r)=>n+r.ticks,0),1)
    await mf.dispose();mf=new Miniflare(options);db=await mf.getD1Database('PILOT')
    assert.equal((await advanceClock(db,PERIOD)).ticks,0)
    const late=await advanceClock(db,PERIOD*28)
    assert.deepEqual(late,{ticks:24,tide:25,behind:true})
    assert.equal((await advanceClock(db,PERIOD*28)).ticks,3)
    const expected=createWorld(1)
    for(let i=0;i<28;i++)tick(expected)
    const row=await db.prepare('SELECT state FROM pilot_ocean').first()
    assert.deepEqual(JSON.parse(row.state),expected)
    const journal=await db.prepare('SELECT tide FROM pilot_tides ORDER BY tide').all()
    assert.deepEqual(journal.results.map(r=>r.tide),Array.from({length:28},(_,i)=>i+1))
  }finally{await mf.dispose();await rm(dir,{recursive:true,force:true})}
})

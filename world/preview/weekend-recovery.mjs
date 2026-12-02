import assert from 'node:assert/strict'
import path from 'node:path'
import {emulator,owner,origin} from './local.mjs'
import {snapshot,restore} from './rehearsal-snapshot.mjs'
import {advanceDue} from './sea.mjs'
import {PERIOD} from '../engine.mjs'

const scope={owner,origin}
export async function sameRecoveredCoast(db,expected){
  const got=JSON.parse((await snapshot(db,scope)).document).tables
  // Revision counts committed transactions; one 24-tide batch uses one revision.
  assert.equal(got.preview_sea[0].state,expected.preview_sea[0].state)
  for(const table of ['preview_tides','preview_charters','account_links'])assert.deepEqual(got[table],expected[table],table)
}
async function reopenedCopy(root,name,archive,check){
  const dir=path.join(root,name)
  let runtime=await emulator(dir)
  try{await restore(runtime.db,archive,scope)}finally{await runtime.mf.dispose()}
  runtime=await emulator(dir)
  try{return await check(runtime.db)}finally{await runtime.mf.dispose()}
}
export async function rehearseGapCopies(root,archive,carrier){
  const base=JSON.parse(JSON.parse(archive.document).tables.preview_sea[0].state)
  assert.equal(base.tide,19);assert.equal(base.tideLength,undefined)
  const at=n=>base.due+(n-1)*PERIOD,expected=new Map(),single=[]
  let held=0,paid=0,restocked=0,league=0
  await reopenedCopy(root,'incremental',archive,async db=>{
    let previous=base.interregions.markets.ochre.supply.rose
    for(let n=1;n<=54;n++){
      const begin=performance.now(),r=await advanceDue(db,at(n))
      single.push(performance.now()-begin)
      assert.deepEqual(r,{ticks:1,tide:base.tide+n,behind:false})
      const {state}=await db.prepare('SELECT state FROM preview_sea WHERE id=1').first()
      const a=JSON.parse(state).interregions,t=a.traders[carrier].receipt
      if(t?.tide===r.tide&&t.reason==='towpath'&&t.result==='held')held++
      if(t?.tide===r.tide&&t.result==='sold'){assert.equal(t.tide,26);paid++}
      const stock=a.markets.ochre.supply.rose
      restocked+=Number(stock>previous);previous=stock
      const npc=a.traders[4]?.winterReceipt
      league+=Number(npc?.tide===r.tide&&npc.result==='loaded')
      if([12,53,54].includes(n))expected.set(n,JSON.parse((await snapshot(db,scope)).document).tables)
    }
  })
  assert.ok(held>0&&restocked>0&&league>0);assert.equal(paid,1)
  console.log('Reference: 54 individual six-hour tides; towpath holds',held,'one salt sale at T26; Rose replenishments',restocked,'League cutter loads',league)
  for(const n of [12,53]){
    await reopenedCopy(root,'cold-'+n,archive,async db=>{
      const started=performance.now(),calls=[]
      const wake=async()=>{
        const mark=performance.now(),r=await advanceDue(db,at(n))
        calls.push({...r,ms:Math.round(performance.now()-mark)});return r
      }
      const first=await Promise.all([wake(),wake()])
      if(first.some(r=>r.behind))await wake()
      assert.equal(calls.reduce((sum,r)=>sum+r.ticks,0),n)
      assert.deepEqual(calls.map(r=>r.ticks).sort((a,b)=>a-b),n===12?[0,12]:[5,24,24])
      for(const r of calls)assert.equal(r.behind,r.tide<base.tide+n)
      const elapsed=Math.round(performance.now()-started)
      await sameRecoveredCoast(db,expected.get(n))
      const saved=await snapshot(db,scope)
      assert.equal((await advanceDue(db,at(n))).ticks,0)
      assert.equal((await advanceDue(db,at(n)-PERIOD)).ticks,0)
      assert.equal((await snapshot(db,scope)).sha256,saved.sha256)
      if(n===53){
        assert.equal((await advanceDue(db,at(54)-1)).ticks,0)
        assert.equal((await advanceDue(db,at(54))).ticks,1)
        await sameRecoveredCoast(db,expected.get(54))
      }
      console.log('Cold',n,'tides:',JSON.stringify(calls),'wall ms',elapsed)
    })
  }
  single.sort((a,b)=>a-b)
  console.log('Individual callback ms median / p95',Math.round(single[27]),Math.round(single[51]))
  return {weekend:{cutoff:at(12),expected:expected.get(12)},cutoff:at(53),expected:expected.get(53)}
}

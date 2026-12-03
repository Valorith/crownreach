// Both editions start empty inside loopback workerd. Only fixture deadlines are
// moved forward between visits. All founding, orders and settlements go through fetch.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {mkdtemp,rm} from 'node:fs/promises'
import path from 'node:path'
import {buildRevision} from './build-revision.mjs'
import {candidate,openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'
import {snapshot as archiveWorld,restore} from '../world/preview/rehearsal-snapshot.mjs'
import {PERIOD} from '../world/engine.mjs'

const previous='0f8e4ee'
const temp=await mkdtemp(path.resolve('.crownreach/morning-playtest-'))
async function run(edition,old){
  const storage=path.join(temp,old?'earlier-world':'new-world')
  let game=await openPackagedGame({release:edition,storage})
  try{
    const snapshot=async()=>JSON.parse(await game.coast.prepare('SELECT state FROM preview_sea WHERE id=1').first('state'))
    async function request(cookie,route,body,status=200){
      const result=await game.dispatch(route,{method:body?'POST':'GET',
        headers:{cookie,origin:playOrigin,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined})
      const view=await result.json()
      assert.equal(result.status,status,route+' '+JSON.stringify(view.error));return view
    }
    async function restart(){
      await game.close();game=await openPackagedGame({storage,first:false})
    }
    const pilot=await game.captain('North'),carrier=await game.captain('South')
    const chart=()=>request(pilot,'/state')
    const pilotSeat=(await request(pilot,'/found',{name:'Sunport Pilot',mooring:4,path:'merchant'},201)).me.seat
    const carrierSeat=(await request(carrier,'/found',{name:'Reedbank Barge',mooring:0,path:'merchant'},201)).me.seat
    const order=(cookie,tide,order,policy='harvest',status=200)=>request(cookie,'/orders',{tide,policy,order},status)
    async function tide(target){
      const w=await snapshot()
      assert.ok(target>w.tide)
      const due=Date.now()-(target-w.tide-1)*PERIOD-150
      await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(due).run()
      const settled=await Promise.all([chart(),request(carrier,'/state')])
      assert.deepEqual(settled.map(v=>v.tide),[target,target])
    }
    const load=source=>({type:'regional-load',region:'ochre',source,course:'barge'})
    const brace={type:'river-timber',region:'ochre',crest:21,use:'brace'}
    const genesis=await snapshot()
    assert.equal(genesis.tide,4)
    assert.equal(Boolean(genesis.interregions.jungle.shellStair),!old)
    assert.equal(Boolean(genesis.coast.pilotTreaty),!old)
    assert.equal(Boolean(genesis.interregions.markets.ochre.highWalk),!old)
    await order(carrier,4,load('fennec'))
    for(const [i,to] of [28,43,68].entries()){
      await order(pilot,4+i,{to,effort:1},'shelter');await tide(5+i)
    }
    await tide(10)
    await order(pilot,10,{to:65,effort:3},'shelter')
    const prior=(await chart()).me
    await restart()
    const restored=(await chart()).me
    assert.equal(Boolean((await snapshot()).interregions.jungle.shellStair),!old)
    assert.equal(restored.seat,pilotSeat);assert.deepEqual(restored.order,prior.order)
    await tide(11)
    const offer=(await snapshot()).coast.pilotOffer
    if(old)assert.equal(offer,undefined)
    else assert.deepEqual(offer,{seller:pilotSeat,due:12,stores:4})
    await order(pilot,11,{type:'pilot-deed',due:12},'harvest',old?409:200)
    await tide(12)
    const deed=await snapshot()
    assert.equal(deed.owners[65],old?pilotSeat:3)
    const sales=deed.journal.at(-1).events.filter(e=>e.kind==='pilot-sale')
    assert.deepEqual(sales,old?[]:[{kind:'pilot-sale',tile:65,seat:pilotSeat,stores:4}])
    await tide(18)
    const helper=await game.captain('Late')
    await request(helper,'/found',{name:'Reedbank Joiner',mooring:0,path:'merchant'},201)
    await order(carrier,18,load('rose'))
    await order(helper,18,brace,'harvest',old?409:200)
    await restart()
    assert.equal((await request(carrier,'/state')).me.order.source,'rose')
    await tide(19)
    const pathState=(await snapshot()).interregions.markets.ochre.towpath
    assert.equal(pathState.used==='brace',!old)
    if(!old)assert.equal(pathState.opens,21)
    const scope={origin:playOrigin,owner:'shared-soundings'}
    const archive=await archiveWorld(game.coast,scope)
    const empty=await openPackagedGame()
    try{
      if(!old){
        for(const invalidate of [yard=>{delete yard.highWalk},yard=>{yard.towpath.opens++}]){
          const packet=JSON.parse(archive.document),row=packet.tables.preview_sea[0],w=JSON.parse(row.state)
          invalidate(w.interregions.markets.ochre);row.state=JSON.stringify(w)
          const document=JSON.stringify(packet),sha256=createHash('sha256').update(document).digest('hex')
          await assert.rejects(restore(empty.coast,{document,sha256},scope),/braced towpath/)
          assert.equal(await empty.coast.prepare('SELECT id FROM preview_sea').first(),null)
        }
      }
      assert.equal((await restore(empty.coast,archive,scope)).tide,19)
      assert.equal((await archiveWorld(empty.coast,scope)).sha256,archive.sha256)
    }finally{await empty.close()}
    await tide(26)
    const paid=await snapshot(),receipt=paid.interregions.traders[carrierSeat].receipt
    assert.deepEqual([receipt.result,receipt.tide,receipt.amount],['sold',old?26:22,5])
    assert.equal(paid.interregions.markets.ochre.riverLots,2)
    await chart();await request(carrier,'/state')
    assert.deepEqual(await snapshot(),paid)
    assert.equal((await game.coast.prepare('SELECT count(*) AS n FROM preview_tides WHERE tide BETWEEN 5 AND 26').first()).n,22)
    console.log((old?'Upgraded '+previous:'Fresh candidate')+' | Pearl sale '+(old?'unavailable':'settled T12 for 4 stores')+' | Rose salt paid '+receipt.amount+' at T'+receipt.tide+' | 22 distinct tide records.')
  }finally{await game.close()}
}
try{
  await run(candidate,false)
  const checkout=await buildRevision(path.resolve('.'),temp,previous,'historical','public')
  execFileSync(process.execPath,['scripts/build-sites.mjs','--unified'],{cwd:checkout,stdio:'pipe'})
  await run(path.join(checkout,'.crownreach/unified-release'),true)
}finally{await rm(temp,{recursive:true,force:true,maxRetries:4,retryDelay:150})}

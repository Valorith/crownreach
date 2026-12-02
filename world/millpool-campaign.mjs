// Deterministic scenario seeds select the entry tide and lead, never the rules or combat.
import assert from 'node:assert/strict'
import {decide,frontierEpisode} from './frontier-campaign.mjs'
import {landingTerms} from './foothold.js'
import {greatSites as tiles,millpoolBanks as banks,rillwaterMill as mill} from '../public/merehaven-chart.js'

const tides=72
const batches={pilot:[41,77,123],held:[227,391,607]}
const tables=[
  ['river','ridge',false],['ridge','mixed',false],['patrol','mixed',false],
  ['patrol','mixed',true],['mixed','river',true]
]
function entry(seed){
  let n=seed
  const draw=max=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return (n>>>8)%max}
  return {start:3+draw(24),lead:14+draw(15)}
}
function episode(cfg,[first,late,fortify,freight=false],reverse,mode){
  const m={builtBy:null,both:0,atBank:0,cableAvailable:0,cableTaken:0,storm:0,stormLand:0,stormRoad:0}
  const select=(v,captain,side)=>{
    const action=decide(v,captain)
    if(v.millpool.permits.length&&(mode==='both'||mode===['founder','challenger'][side])){
      captain.chosen=null
      return {...action,order:{type:'pool-ferry',bank:v.millpool.permits[0]}}
    }
    // A territorial adversary gives up a closer mill race to fortify the two banks.
    // Never use another player's sealed order, stores, or actual watch assignment.
    if(fortify&&side===0){
      const claim=v.routes.find(r=>banks.includes(r.to)&&!((captain.retry.get(r.to)??0)>v.tide)&&landingTerms(r,v.me.stores).viable)
      if(claim){
        const {crew}=landingTerms(claim,v.me.stores)
        captain.chosen=claim.to
        return {...action,order:{to:claim.to,effort:crew}}
      }
    }
    return action
  }
  const observe=(views,acts,w)=>{
    const rig=w.journal.at(-1).events.find(e=>e.kind==='pool-rigged')
    if(rig)m.builtBy=views.findIndex(v=>v.me.seat===rig.seat)
    if(views.length<2)return
    const [f,v]=views,affordable=v.routes.filter(r=>r.to>=120&&landingTerms(r,v.me.stores).viable)
    if(banks.every(id=>w.owners[id]===f.me.seat))m.both++
    if(v.me.supplied.some(id=>banks.includes(id)))m.atBank++
    if(affordable.some(r=>r.viaPool))m.cableAvailable++
    const take=acts[1].order?.to
    if(v.routes.some(r=>r.viaPool&&r.to===take)&&w.owners[take]===v.me.seat)m.cableTaken++
    if(v.millpool.surge){
      m.storm++
      if(affordable.length)m.stormLand++
      if(affordable.some(r=>tiles[r.to].landmark==='ridge'))m.stormRoad++
    }
  }
  return {...frontierEpisode(cfg,first,late,reverse,{guardRoot:late==='mixed',freight,tides,select,observe}),...m}
}
const results=[]
for(const [batch,seeds] of Object.entries(batches))for(const seed of seeds)for(const table of tables)for(const reverse of [false,true]){
  const cfg=entry(seed),base=episode(cfg,table,reverse,'none')
  assert.equal(base.builtBy,null)
  for(const mode of ['none','founder','challenger','both']){
    const r=mode==='none'?base:episode(cfg,table,reverse,mode)
    assert.equal(r.firstMill+r.lateMill+r.emptyMill,tides)
    assert.ok(r.lateFirst!=null&&r.lateFirst<=tides,'A late charter must reach at least one supplied foothold')
    assert.ok(r.surges>=6&&r.surges===r.storm)
    results.push({batch,seed,...cfg,table:table.join('/'),reverse,mode,...r,
      founderDelta:r.firstMill-base.firstMill,lateDelta:r.lateMill-base.lateMill,paidDelta:r.firstPaid-base.firstPaid})
  }
}
// Is holding both ramps for the entire contest also a lock on paying work?
const freight=[]
for(const seed of batches.held)for(const reverse of [false,true])for(const mode of ['none','founder']){
  const r=episode(entry(seed),['mixed','mixed',true,true],reverse,mode)
  freight.push({seed,reverse,mode,bothBanks:r.both,lateMill:r.lateMill,lateLand:r.lateLand,
    lateSales:r.sales,netFares:r.fares-r.loadCost,stormSales:r.stormSales,lateGrain:r.latePaid})
}
// Signal a changed strategic result for review; do not freeze the measured percentages.
const held=results.filter(r=>r.batch==='held'&&r.mode==='founder')
assert.ok(held.some(r=>r.founderDelta<0),'Check whether immediate construction ever costs mill control')
assert.ok(held.some(r=>r.cableTaken>0)&&held.some(r=>r.both===tides),'Exercise a public crossing and a real two-bank blockade')
assert.ok(freight.filter(r=>r.mode==='founder').every(r=>r.lateMill>0&&r.lateSales>0&&r.netFares>0),'Check the late mixed route against the same bank-holder')
if(process.argv.includes('--json'))console.log(JSON.stringify({results,freight}))
else{
  console.log('72 contested tides; start/lead by seed:',Object.values(batches).flat().map(s=>[s,entry(s)]))
  for(const batch of Object.keys(batches)){
    const report=['none','founder','challenger','both'].map(mode=>{
      const rows=results.filter(r=>r.batch===batch&&r.mode===mode)
      const sum=k=>rows.reduce((n,r)=>n+r[k],0)
      const span=k=>[Math.min(...rows.map(r=>r[k])),Math.max(...rows.map(r=>r[k]))].join('..')
      const contest=rows.filter(r=>r.builtBy!=null)
      return {mode,episodes:rows.length,builders:[0,1].map(s=>rows.filter(r=>r.builtBy===s).length).join('/'),
        founderBetterSameWorse: [1,0,-1].map(n=>contest.filter(r=>Math.sign(r.founderDelta)===n).length).join('/'),
        founderMillDelta:span('founderDelta'),founderPaidDelta:span('paidDelta'),lateMill:span('lateMill'),latePaid:span('latePaid'),
        lateFirst:span('lateFirst'),dryMax:Math.max(...rows.map(r=>r.longestDry)),bothBanks:span('both'),
        lateCrossings:sum('cableTaken')+'/'+sum('cableAvailable'),surgeWithLand:sum('stormLand')+'/'+sum('storm'),surgeWithHighRoad:sum('stormRoad')}
    })
    console.log(batch);console.table(report)
  }
  const locks=results.filter(r=>r.batch==='held'&&r.mode==='founder'&&r.both===tides)
  console.log('Full-episode control of both banks:');console.table(locks.filter(r=>!r.reverse).map(({seed,table,firstMill,latePaid,lateLand,lateSupply})=>({seed,table,firstMill,latePaid,lateLand,meanLateSupply:(lateSupply/tides).toFixed(1)})))
  console.log('Same mixed bank-holder versus an adaptive land and freight challenger');console.table(freight)
}

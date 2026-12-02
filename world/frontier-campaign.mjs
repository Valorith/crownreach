// Local matchup rehearsal. Policies read only their charter's chart and the public geography.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {chart,createFrontierCoast,found,setOrders,tick} from './engine.mjs'
import {openAtlas} from './regional-trade.mjs'
import {greatSites as tiles,greatGraph as graph,merehaven,rillwaterMill as mill,millpoolBanks} from '../public/merehaven-chart.js'

const lanes=Object.fromEntries(['river','ridge'].map(lane=>[lane,tiles.filter(t=>t.landmark===lane).sort((a,b)=>a.step-b.step).map(t=>t.id)]))
const mouths=[lanes.river[0],lanes.ridge[0]]
const plans=['river','ridge','mixed']
const duration=48
const settings=[
  {name:'pilot',start:4,lead:7},
  {name:'contrast',start:17,lead:13},
  {name:'reserve',start:26,lead:16},
  {name:'confirmation',start:31,lead:19}
]
const productive=id=>tiles[id].estate||tiles[id].kind===5
const surge=(id,front)=>tiles[id].isle===front.region&&(tiles[id].estate||tiles[id].kind===3)
function frontierLinks(at,cable){
  return cable&&millpoolBanks.includes(at)?[...graph[at],millpoolBanks.find(id=>id!==at)]:graph[at]
}
function distanceFrom(id,cable=false){
  const dist=new Map([[id,0]])
  for(const [at,d] of dist)for(const next of frontierLinks(at,cable))
    if(next>=120&&next!==merehaven&&!dist.has(next))dist.set(next,d+1)
  return dist
}
const distance=distanceFrom(mill),cableDistance=distanceFrom(mill,true)
function coastalSupply(v,seat,skip,add){
  const seen=new Set([merehaven])
  for(const at of seen)for(const next of frontierLinks(at,v.millpool?.open))
    if(next!==skip&&(next===add||v.owners[next]===seat))seen.add(next)
  return seen
}
function cutsMillSupply(v,id){
  const owner=v.owners[mill]
  if(owner==null||owner===v.me.seat||id===mill||v.owners[id]!==owner)return false
  return coastalSupply(v,owner).has(mill)&&!coastalSupply(v,owner,id).has(mill)
}
export function captain(seat,plan){
  return {seat,plan,retry:new Map(),chosen:null}
}
export function decide(v,c){
  const k=v.me,front=v.forecast[0],hasMill=k.supplied.includes(mill),homeOnly=k.supplied.length===0
  const patrol=c.plan==='patrol'
  const blockade=patrol||c.plan==='blockade'
  // Estimate supply from public titles on this shared harbour. Rival watch assignments stay private.
  let watched=patrol&&hasMill&&k.supplied.includes(mouths[0])&&
    !coastalSupply(v,k.seat,mouths[0]).has(mill)?mouths[0]:mill
  const deliberate=c.plan==='mixed'&&!c.spendLoose
  let policy=hasMill?'watch':'harvest'
  if(c.guardRoot&&!hasMill){
    const threat=v.contacts.filter(contact=>k.supplied.includes(contact.tile)&&
      contact.approaches.some(a=>a.earliest<=v.tide+2)).sort((a,b)=>b.cut.length-a.cut.length||a.tile-b.tile)[0]
    if(threat){watched=threat.tile;policy='watch'}
  }
  let best=null
  for(const r of v.routes){
    const id=r.to
    if(id<120||(c.retry.get(id)??0)>v.tide)continue
    const enemy=r.holding!==null,effort=enemy?3:1,cost=r.fee+effort
    // The reserve comparison waits for a decisive cut rather than spending the purse on a cheaper bank.
    if(cost>k.stores&&!(deliberate&&cost<=12))continue
    const lane=tiles[id].landmark,d=(v.millpool?.open?cableDistance:distance).get(id)??20
    const cut=cutsMillSupply(v,id)
    let score
    if(hasMill){
      // A compact owner keeps stores and watches the mill. A blockade deliberately occupies both mouths.
      if(blockade&&mouths.includes(id))score=50
      else if(patrol&&enemy){
        const owner=v.owners[id]
        const severed=coastalSupply(v,owner).size-coastalSupply(v,owner,id).size
        if(severed<1||k.stores<cost+1)continue
        score=20+12*severed
      }
      else if(!k.supplied.includes(lanes.river[1])&&lane==='river'&&enemy)score=10
      else continue
    }else if(c.plan==='mixed'){
      score=38-8*d+9*Number(productive(id))+152*Number(cut)-6*Number(enemy)-3*Number(surge(id,front))
    }else{
      const preferred=lanes[blockade?'river':c.plan]
      score=preferred.includes(id)?45+tiles[id].step:7-3*d
      if(enemy&&!preferred.includes(id))score-=5
      if(blockade&&mouths.includes(id))score+=12
      if(homeOnly&&productive(id))score+=3
      if(cut)score+=17
    }
    if(id===mill)score+=90
    if(v.owners[mill]===k.seat&&!hasMill&&coastalSupply(v,k.seat,null,id).has(mill))score+=160
    if(deliberate&&homeOnly&&enemy&&cost>6)continue
    if(deliberate&&k.supplied.length===1&&mouths.every(id=>v.owners[id]!==k.seat&&v.owners[id]!=null)&&
      v.tide<k.founded+2&&!cut)continue
    if(!hasMill&&!homeOnly&&k.supplied.length>=4&&id!==mill&&!cut&&!enemy&&lane!==c.plan&&d>1)continue
    if(!best||score>best.score||(score===best.score&&id<best.to))best={to:id,effort,score,cost}
  }
  if(best&&best.cost>k.stores)best=null
  if(best&&surge(best.to,front))policy='shelter'
  c.chosen=best?.to??null
  let order=best?{to:best.to,effort:best.effort}:null
  if(!order&&c.freight&&policy==='watch'&&k.supplied.length){
    const trade=v.interregions.own,yard=v.interregions.regions.find(region=>region.id==='ochre')
    const source=Object.keys(yard.supply).find(site=>yard.supply[site]>0)
    if(source&&!k.cargo&&!trade?.cargo&&k.stores+(trade?.credit??0)>=yard.loadCost&&yard.price>yard.loadCost){
      const course=yard.courses.ridge.tide<=yard.courses.barge.tide?'ridge':'barge'
      order={type:'regional-load',region:'ochre',source,course}
    }
  }
  return {tide:v.tide,policy,...(policy==='watch'?{watchAt:watched}:{}),order}
}
export function frontierEpisode({start,lead},firstPlan,latePlan,lateFilesFirst,{spendLoose=false,guardRoot=false,freight=false,tides=duration,select=decide,observe}={}){
  const w=createFrontierCoast(0);openAtlas(w)
  while(w.tide<start)tick(w)
  const join=plan=>captain(found(w,plan+' '+w.tide,merehaven,'merchant'),plan)
  const first=join(firstPlan),players=[first]
  const stats={firstMill:0,lateMill:0,emptyMill:0,lateLand:0,lateSupply:0,lateFirst:null,lateDry:0,longestDry:0,
    doubleGate:0,noAffordableEntry:0,surges:0,lateStormWork:0,latePaid:0,loads:0,loadCost:0,sales:0,fares:0,stormSales:0,firstPaid:0,lateTookMill:0,firstAtJoin:false,lateEnd:0,firstEnd:0}
  while(w.tide<start+lead+tides){
    if(w.tide===start+lead){players.push(join(latePlan));Object.assign(players[1],{spendLoose,guardRoot,freight});stats.firstAtJoin=w.owners[mill]===first.seat}
    const views=players.map(c=>chart(w,c.seat))
    const actions=views.map((v,i)=>select(v,players[i],i))
    const before=w.owners[mill]
    const previousSeals=players.length===2?w.kingdoms[players[1].seat].seals:0
    const order=lateFilesFirst&&players.length===2?[1,0]:players.map((_,i)=>i)
    for(const i of order)setOrders(w,players[i].seat,actions[i])
    tick(w)
    observe?.(views,actions,w)
    for(const c of players)if(c.chosen!=null&&w.owners[c.chosen]!==c.seat&&!w.kingdoms[c.seat].order)
      c.retry.set(c.chosen,w.tide+4)
    if(players.length===1)continue
    const late=players[1],v=chart(w,late.seat)
    const owner=w.owners[mill],n=v.me.supplied.length
    if(owner===late.seat)stats.lateMill++;else if(owner===first.seat)stats.firstMill++;else stats.emptyMill++
    if(n){stats.lateLand++;stats.lateFirst??=w.tide-start-lead}
    stats.lateSupply+=n;stats.lateDry=n?0:stats.lateDry+1;stats.longestDry=Math.max(stats.longestDry,stats.lateDry)
    if(mouths.every(id=>w.owners[id]===first.seat))stats.doubleGate++
    if(!n&&!v.routes.some(r=>r.to>=120&&r.fee+(r.holding==null?1:3)<=v.me.stores))stats.noAffordableEntry++
    if(w.journal.at(-1).front===tiles[mill].isle){
      stats.surges++
      if(v.me.seals>previousSeals)stats.lateStormWork++
    }
    const receipt=v.interregions.own?.receipt
    if(receipt?.tide===w.tide&&receipt.result==='loaded'){
      stats.loads++;stats.loadCost+=v.interregions.regions[0].loadCost
    }
    if(receipt?.tide===w.tide&&receipt.result==='sold'){
      stats.sales++;stats.fares+=receipt.amount
      if(w.journal.at(-1).front===tiles[mill].isle)stats.stormSales++
    }
    if(v.me.millReceipt?.tide===w.tide)stats.latePaid++
    if(w.kingdoms[first.seat].millReceipt?.tide===w.tide)stats.firstPaid++
    if(before===first.seat&&owner===late.seat)stats.lateTookMill++
    stats.lateEnd=v.me.stores;stats.firstEnd=w.kingdoms[first.seat].stores
    assert.equal(w.owners[merehaven],null)
  }
  return stats
}
function study(){
  const results=[]
  for(const cfg of settings)for(const inc of [...plans,'blockade','patrol'])for(const late of plans)for(const priority of [false,true]){
    const r=frontierEpisode(cfg,inc,late,priority);results.push({batch:cfg.name,inc,late,priority,...r})
  }
  // Change only the mixed challenger's spending rule against the same double-mouth incumbent.
  for(const cfg of settings)for(const priority of [false,true]){
    const loose=frontierEpisode(cfg,'blockade','mixed',priority,{spendLoose:true})
    results.push({batch:cfg.name,inc:'blockade',late:'mixed-spend',priority,...loose})
    const guarded=frontierEpisode(cfg,'patrol','mixed',priority,{guardRoot:true})
    results.push({batch:cfg.name,inc:'patrol',late:'mixed-watch',priority,...guarded})
    const freight=frontierEpisode(cfg,'patrol','mixed',priority,{guardRoot:true,freight:true})
    results.push({batch:cfg.name,inc:'patrol',late:'mixed-freight',priority,...freight})
  }
  for(const row of results){
    assert.equal(row.firstMill+row.lateMill+row.emptyMill,duration)
    assert.ok(row.surges>=6)
    assert.ok(row.lateFirst!==null&&row.longestDry<duration,'The late charter must get a supplied foothold')
  }
  const cfg=settings[0]
  for(const priority of [false,true]){
    const select=(inc,late)=>results.find(r=>r.batch===cfg.name&&r.inc===inc&&r.late===late&&r.priority===priority)
    const rush=select('blockade','river'),saved=select('blockade','mixed'),spent=select('blockade','mixed-spend')
    assert.ok(rush.firstAtJoin&&rush.firstMill>duration/2&&rush.doubleGate>duration/2,'Test needs a durable incumbent')
    assert.ok(saved.lateTookMill>0&&saved.latePaid>0&&saved.lateMill>spent.lateMill,'A paid cut should turn into working grain')
    assert.ok(select('patrol','mixed-watch').longestDry<select('patrol','mixed').longestDry,'A root watch should protect a real foothold against the patrol')
    assert.ok(select('river','ridge').lateStormWork>0,'High ground should produce during the surge')
  }
  if(process.argv.includes('--json'))console.log(JSON.stringify(results))
  else{
    console.log('48 contested tides per episode; values paired over both filing orders. Each cell shows min–max.')
    const range=(rows,key)=>{const values=rows.map(r=>r[key]);return [...new Set([Math.min(...values),Math.max(...values)])].join('–')}
    for(const cfg of settings){
      console.log(cfg.name,'first/late entries',cfg.start,cfg.start+cfg.lead)
      console.table(results.filter(r=>r.batch===cfg.name&&!r.priority).map(row=>{
        const pair=results.filter(r=>r.batch===row.batch&&r.inc===row.inc&&r.late===row.late)
        return {inc:row.inc,late:row.late,incMill:range(pair,'firstMill'),lateMill:range(pair,'lateMill'),bothMouths:range(pair,'doubleGate'),lateLand:range(pair,'lateLand'),noMove:range(pair,'noAffordableEntry'),stormWork:range(pair,'lateStormWork'),lateReceipts:range(pair,'latePaid'),sales:range(pair,'sales')}
      }))
    }
  }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)study()

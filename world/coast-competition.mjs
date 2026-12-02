import assert from 'node:assert/strict'
import {execFileSync,fork} from 'node:child_process'
import {once} from 'node:events'
import {mkdtemp,rm} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {serve} from './server.mjs'
import {createReliefCoast} from './engine.mjs'
import {openAtlas} from './regional-trade.mjs'
import {braidOrders} from './jungle-catalog.js'
import {leads as currentLeads} from './foothold.js'
import {greatGraph as originalGraph} from '../public/great-chart.js'
import {greatSites as sites,greatGraph as frontierGraph,isFrontier} from '../public/merehaven-chart.js'

const self=fileURLToPath(import.meta.url),calendar=Date.UTC(2030,0,1),duration=56
// The earlier menu is loaded from the reviewed, immutable local revision only on request.
const direct=Boolean(process.argv[1])&&path.resolve(process.argv[1])===self
const baseline=direct&&process.argv.includes('--baseline')
const leads=baseline?(await import('data:text/javascript;base64,'+execFileSync('git',['show','e641808:world/foothold.js'],{cwd:path.dirname(self)}).toString('base64'))).leads:currentLeads
// The ordinary loopback server owns SQLite. Only the parent controls the fixture clock via IPC.
async function serveFixture(){
  let world,now=calendar
  function legacyLedger(time){
    const w=createReliefCoast(time);openAtlas(w)
    delete w.interregions.winter.catchFund
    return w
  }
  async function close(){const server=world;world=null;if(server)await server.close()}
  process.once('disconnect',()=>close().catch(error=>{console.error(error);process.exitCode=1}))
  process.on('message',async msg=>{
    try{
      now=msg.now??now
      if(msg.type==='start'){world=await serve({regions:'play',port:0,file:process.argv[3],now:()=>now,initial:process.argv.includes('--legacy-pitch')?legacyLedger:undefined});process.send({url:world.url})}
      else if(msg.type==='stop'){await close();process.disconnect()}
      else process.send({now})
    }catch(e){console.error(e);process.exitCode=1;process.disconnect()}
  })
}
async function openHost(file,now){
  const child=fork(self,['--fixture',file,...(process.argv.includes('--legacy-pitch')?['--legacy-pitch']:[])],{stdio:['ignore','ignore','inherit','ipc'],windowsHide:true,execArgv:['--no-warnings']})
  const tell=async msg=>{
    const controller=new AbortController(),reply=once(child,'message',{signal:controller.signal})
    const deadline=setTimeout(()=>controller.abort(),15000)
    try{
      const exitFailure=once(child,'exit',{signal:controller.signal}).then(([code])=>{throw Error('Fixture exited '+code)})
      child.send(msg)
      return (await Promise.race([reply,exitFailure]))[0]
    }finally{clearTimeout(deadline);controller.abort()}
  }
  let url,closed=false
  try{({url}=await tell({type:'start',now}))}catch(error){child.kill();throw error}
  return {url,at:now=>tell({type:'at',now}),async close(){
    if(closed)return
    closed=true
    if(child.exitCode!==null||child.signalCode!==null)return
    const end=once(child,'exit'),timeout=setTimeout(()=>child.kill(),10000)
    try{if(child.connected)child.send({type:'stop'});const [code]=await end;assert.equal(code,0)}
    finally{clearTimeout(timeout)}
  }}
}

const names={crown:'Tamarack Crown',guided:'Harbour Guild',ranger:'Crossriver Company'}
const own=v=>v.interregions.own
const landCount=v=>v.owners.filter(k=>k===v.me.seat).length
const randomKey=(t,id,seed)=>{let x=Math.imul(t+1,2654435761)^Math.imul(id+11,1597334677)^seed;x=Math.imul(x^(x>>>16),2246822519);return (x>>>0)/4294967296}
export function landing(v,seed,aggressive){
  const graph=isFrontier(v)?frontierGraph:originalGraph
  const score=r=>{
    const owner=v.kingdoms[r.holding],adjacent=graph[r.to].filter(id=>v.owners[id]===v.me.seat).length
    return (aggressive&&owner&&!owner.npc?7:0)+(r.holding==null?3:0)+(sites[r.to].estate||sites[r.to].kind===5?3:0)+Math.min(2,adjacent)-r.fee+randomKey(v.tide,r.to,seed)
  }
  const opts=v.routes.map(r=>({...r,effort:r.holding==null?1:3})).filter(r=>r.fee+r.effort<=v.me.stores)
  opts.sort((a,b)=>score(b)-score(a))
  const r=opts.find(r=>r.fishery)??opts[0]
  return r&&{to:r.to,effort:r.effort}
}
// Both merchants know the same costs and use only their own chart. A navigator opens all three regional desks.
export function offers(v){
  const a=v.interregions,t=own(v),o=a.regions[0],w=a.winter,j=a.jungle,items=[]
  if(t.cargo||v.me.cargo||t.braid)return items
  for(const src of Object.keys(o.supply))if(o.supply[src]&&v.me.stores+t.credit>=2&&o.stock<(o.capacity??4)&&o.price>0){
    const course=o.courses.ridge.tide<=o.courses.barge.tide?'ridge':'barge'
    items.push({site:src,kind:'salt',value:(Math.min(o.price,8-Math.max(0,t.credit-2))-2)/(o.courses[course].tide-v.tide),
      order:{type:'regional-load',region:'ochre',source:src,course}})
  }
  for(const yard of Object.keys(w.stock))if(w.stock[yard]&&w.berths)for(const [course,fee,cost] of [['runners',2,1],['cutter',1,0]]){
    const quoted=fee+(w.catchShare??0)
    if(w.purse>=fee&&v.me.stores>=cost&&t.credit+quoted<=8)
      items.push({site:yard,kind:'pitch',value:(quoted-cost)/(w.courses[course].tide-v.tide),order:{type:'winter-run',region:'white',source:yard,course}})
  }
  const loom=['loom','plait'].find(id=>j.available[id]&&j.fiber[id]>0)
  if(loom&&j.space&&t.credit<=6&&v.me.stores>=1)items.push({site:loom,kind:'rope',value:1/4,
    order:{type:'braid',region:'rainward',site:loom,pattern:'quick'}})
  return items.sort((a,b)=>b.value-a.value||a.site.localeCompare(b.site))
}
function choose(v,role,seed,serviceFirst){
  const a=v.interregions,t=own(v),f=a.fishery,k=v.me,plots=landCount(v),r=landing(v,seed,role==='crown')
  if(f.canFile&&role!=='crown')return {type:'loft-berth'}
  if(f.berth?.seat===k.seat&&r?.to===f.tile)return r
  if(v.freshet?.canFile&&v.freshet.rigReady&&k.stores>=3)return {type:'timber',crest:v.freshet.crest,rig:true}
  if(role==='crown')return r??null
  if(a.drawRoom>=2&&t.credit>=2)return {type:'trade-draw',region:'ochre'}
  if(t.braid){
    const j=t.braid
    if(j.ready<=v.tide+1&&a.jungle.space>=j.coils&&!t.cargo&&!k.cargo&&t.credit+2*j.coils<=8){
      const course=a.jungle.chute?'chute':j.site==='loom'&&k.stores>=3?'carry':'meander'
      return {type:'braid-ship',region:'rainward',course}
    }
  }
  const desk=offers(v)
  if(role==='ranger'){
    const rope=desk.find(q=>q.kind==='rope'&&a.jungle.rack===0&&(v.freshet?.canFile||serviceFirst))
    const pitch=serviceFirst&&a.regions[0].stock>0&&!a.winter.pitch&&a.winter.nets<=1&&desk.find(q=>q.kind==='pitch')
    const specialist=process.argv.includes('--pitch-career')&&desk.find(q=>q.kind==='pitch'&&q.value>0)
    const job=specialist||rope||pitch||desk[0]
    if(job&&job.value>0)return job.order
  }else{
    const lead=leads(v).find(l=>l.kind==='trade'&&desk.some(o=>o.site===l.site))
    const job=lead&&desk.find(o=>o.site===lead.site&&(o.kind!=='pitch'||o.order.course==='cutter'))
    if(job)return job.order
  }
  if(plots<3||r&&v.owners[r.to]!=null&&!v.kingdoms[v.owners[r.to]].npc)return r??null
  return null
}
function digest(v){return {tide:v.tide,due:v.due,me:v.me,freight:own(v),works:v.freshet,owners:v.owners,berth:v.interregions.fishery,log:v.journal}}
export function stance(v,order){
  if(order?.to!=null&&sites[order.to].isle===v.forecast[0].region)return {policy:'shelter'}
  const post=!order&&v.contacts.filter(c=>c.tile!==v.me.home&&v.me.supplied.includes(c.tile)&&c.cut.length)
    .sort((a,b)=>b.cut.length-a.cut.length)[0]
  return post?{policy:'watch',watchAt:post.tile}:{policy:'harvest'}
}
function record(v,plan,prior){
  const ownTrade=own(v),at=v.tide,receipts=[ownTrade.receipt,ownTrade.winterReceipt,ownTrade.reedReceipt].filter(r=>r?.tide===at)
  const sale=receipts.find(r=>['sold','delivered'].includes(r.result))
  const earned=sale?(sale.amount??sale.coils*2):0
  const loaded=receipts.some(r=>r.result==='loaded')
  let outlay=0
  if(loaded&&plan?.type==='regional-load')outlay=2
  if(loaded&&plan?.type==='winter-run'&&plan.course==='runners')outlay=1
  if(loaded&&plan?.type==='braid-ship'&&plan.course==='carry')outlay=1
  if(plan?.type==='braid'&&receipts.some(r=>r.result==='commissioned'))outlay=braidOrders[plan.pattern].cost
  const lost=prior.owners.filter((seat,i)=>seat===v.me.seat&&v.owners[i]!==seat).length
  const difference=prior.freight.credit+earned-ownTrade.credit
  assert.ok(difference>=0,'unaccounted credit income')
  return {outlay,lost,land:landCount(v),supply:v.me.supplied.length,stores:v.me.stores,credit:ownTrade.credit,
    earned,route:sale?.course,drawn:plan?.type==='trade-draw'?difference:0,spent:plan?.type==='trade-draw'?0:difference,
    delay:receipts.find(r=>['held','waiting','missed','unfilled'].includes(r.result))?.result,
    lease:Number(v.interregions.fishery.berth?.seat===v.me.seat),book:plan?.course??plan?.type??(plan?'landing':'rest')}
}

async function play({offset,seed,reverse=false,restart=true,serviceFirst=false}){
  const temp=await mkdtemp(path.join(os.tmpdir(),'crownreach-coast-campaign-')),file=path.join(temp,'trial.sqlite')
  let now=calendar,host
  const tickets={},rows=[],stats={raids:0,humanAttacks:0,npcAttacks:0,npcLeaseTides:0,lifts:[],closures:0,closedTides:0,cold:0,omitted:{}},starts={}
  const early=reverse?'ranger':'guided',late=reverse?'guided':'ranger'
  try{
    host=await openHost(file,now)
    async function request(role,route,body){
      const headers={origin:host.url,'content-type':'application/json'};if(tickets[role])headers.cookie=tickets[role]
      const res=await fetch(host.url+route,{headers,method:body?'POST':'GET',body:body?JSON.stringify(body):undefined})
      const cookie=res.headers.getSetCookie()[0];if(cookie)tickets[role]=cookie.split(';')[0]
      const result=await res.json();assert.ok(res.ok,JSON.stringify({route,role,body,error:result.error}));return result
    }
    const home=await fetch(host.url);assert.ok((await home.text()).includes('Crownreach'))
    let world=await request('visitor','/state')
    for(let i=0;i<offset;i++){now=world.due;await host.at(now);world=await request('visitor','/state')}
    const first=world.tide,crew=[],startingCatch=world.interregions.winter.extraCatch,startingRigs=world.interregions.jungle.used
    for(let age=0;age<duration;age++){
      if([0,7,21].includes(age)){
        const role=age===0?'crown':age===7?early:late
        await request(role,'/state');await request(role,'/found',{name:names[role],path:role==='crown'?'crown':'merchant'})
        starts[role]=world.tide;crew.push(role)
      }
      const snapshots={},plans={},seats={}
      for(const role of crew){
        const v=await request(role,'/state');seats[v.me.seat]=role
        const order=choose(v,role,seed,serviceFirst)
        const potential=offers(v).filter(q=>q.value>0),leadsNow=leads(v)
        if(role==='guided'&&potential.length&&!leadsNow.some(l=>l.kind==='trade'&&potential.some(q=>q.site===l.site))&&!v.interregions.fishery.canFile){
          const berth=v.interregions.fishery.berth
          const reason=leadsNow.some(l=>l.kind==='berth')?(berth?.seat===v.me.seat?'own lease':berth?'rival lease':'stamp'):own(v).credit===8?'full account':'other'
          stats.omitted[reason]=(stats.omitted[reason]??0)+1
        }
        plans[role]=order
        const filed=await request(role,'/orders',{tide:v.tide,...stance(v,order),order});snapshots[role]=digest(filed)
      }
      if(restart&&[15,38].includes(age)){
        await host.close();host=await openHost(file,now)
        for(const role of crew)assert.deepEqual(digest(await request(role,'/state')),snapshots[role])
        stats.cold++
      }
      const prior=world
      now=world.due;await host.at(now);world=await request('visitor','/state')
      if(world.interregions.jungle.used>prior.interregions.jungle.used){
        stats.lifts.push({tide:world.tide,crest:world.freshet.crest,reopens:world.freshet.opens})
      }
      assert.equal(world.tide,first+age+1)
      const holder=world.interregions.fishery.berth?.seat
      if(world.kingdoms[holder]?.npc)stats.npcLeaseTides++
      if(world.freshet?.closed)stats.closedTides++
      for(const e of world.journal.at(-1).events){
        if(e.kind==='ferry-flood')stats.closures++
        if(e.kind==='raid'){
          stats.raids++
          if(seats[e.seat]&&seats[e.defender])stats.humanAttacks++
          if(!seats[e.seat]&&seats[e.defender])stats.npcAttacks++
        }
      }
      const round={tide:world.tide}
      for(const role of crew)round[role]=record(await request(role,'/state'),plans[role],snapshots[role])
      if(restart&&[15,38].includes(age))for(const role of crew)assert.deepEqual(record(await request(role,'/state'),plans[role],snapshots[role]),round[role])
      rows.push(round)
    }
    stats.extraCatch=world.interregions.winter.extraCatch-startingCatch
    stats.hawsersUsed=world.interregions.jungle.used-startingRigs
    assert.ok(stats.closures>0&&stats.raids>0&&rows.length===duration)
    return {offset,seed,early,late,starts,stats,rows}
  }finally{try{if(host)await host.close()}finally{await rm(temp,{recursive:true,force:true})}}
}
function summary(run){
  const results={}
  for(const key of Object.keys(names)){
    const records=run.rows.map(r=>r[key]).filter(Boolean),final=records.at(-1),first=records.findIndex(r=>r.earned>0)
    const total=k=>records.reduce((n,r)=>n+r[k],0)
    const receipts={},routes={},delays={},firstLand=records.findIndex(r=>r.land>0)
    for(const r of records){
      if(r.route){
        routes[r.route]=(routes[r.route]??0)+1
        receipts[r.route]=(receipts[r.route]??0)+r.earned
      }
      if(r.delay)delays[r.delay]=(delays[r.delay]??0)+1
    }
    assert.equal(total('earned')-total('spent')-total('drawn'),final.credit)
    results[key]={active:records.length,firstPay:first<0?null:first+1,earned:total('earned'),drawn:total('drawn'),spent:total('spent'),wallet:final.credit,stores:final.stores,land:final.land,
      supply:final.supply,unsupplied:total('land')-total('supply'),leaseTides:total('lease'),
      receipts,first30FreightMargin:records.slice(0,30).reduce((n,r)=>n+r.earned-r.outlay,0),
      first30:records.slice(0,30).reduce((n,r)=>n+r.earned,0),firstLand:firstLand<0?null:firstLand+1,peak:Math.max(...records.map(r=>r.land)),lost:total('lost'),delays,routes}
  }
  return {start:run.starts,cases:results,...run.stats}
}
if(direct&&process.argv.includes('--fixture'))await serveFixture()
else if(direct){
  if(process.argv.includes('--sensitivity')){
    for(const serviceFirst of [false,true]){
      const trial=await play({offset:17,seed:2603,serviceFirst})
      console.log(JSON.stringify({offset:17,seed:2603,serviceFirst,early:trial.early,...summary(trial)}))
    }
  }else await compareRotations()
}
async function compareRotations(){
  const phases=process.argv.includes('--held-out')?[[17,2603],[23,7057]]:process.argv.includes('--quick')?[[0,143]]:[[0,143],[5,911],[11,3871]]
  for(const [offset,seed] of phases){
    for(const reverse of [false,true]){
      const trial=await play({offset,seed,reverse});console.log(JSON.stringify({offset,seed,early:trial.early,...summary(trial)}))
      if(process.argv.includes('--trace'))console.log(JSON.stringify({offset,seed,early:trial.early,tides:trial.rows}))
      if(offset===0&&!reverse){
        const continuous=await play({offset,seed,reverse,restart:false});assert.deepEqual(trial.rows,continuous.rows)
      }
    }
  }
}

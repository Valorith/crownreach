import assert from 'node:assert/strict'
import test from 'node:test'
import {chart,createReliefCoast,found,setOrders,tick} from './engine.mjs'
import {openAtlas} from './regional-trade.mjs'
import {landing,stance} from './coast-competition.mjs'
import {braidOrders} from './jungle-catalog.js'
import {whiteReach} from './winter-catalog.js'
import {preferences,openings,plan} from './freight-study-policy.mjs'
const tables=[
  {seed:311,phase:0,late:24,opponent:'salt'},
  {seed:967,phase:9,late:35,opponent:'pitch'},
  {seed:1277,phase:22,late:43,opponent:'salt'},
  {seed:5219,phase:37,late:29,opponent:'rope'},
  {seed:3011,phase:15,late:33,opponent:'salt',invest:true},
  {seed:7723,phase:31,late:38,opponent:'rope',invest:true}
]

function book(w,seat,order){
  const v=chart(w,seat)
  setOrders(w,seat,{tide:w.tide,...stance(v,order),order})
}
function opposition(w,table,land,merchant){
  book(w,land,landing(chart(w,land),table.seed,true)??null)
  const v=chart(w,merchant)
  book(w,merchant,plan(v,table.opponent,openings(v)))
}
function snapshot(table,late){
  const w=createReliefCoast(0);openAtlas(w)
  for(let i=0;i<table.phase;i++)tick(w)
  const land=found(w,'Quay Crown',undefined,'crown'),merchant=found(w,'Freight House',undefined,'merchant')
  for(let i=0;i<(late?table.late:0);i++){opposition(w,table,land,merchant);tick(w)}
  const seat=found(w,'Guest House',undefined,'merchant')
  return {w,land,merchant,seat}
}

function run(start,table,career,sideJobs=true){
  const {land,merchant,seat}=start,w=structuredClone(start.w)
  const row={gross:0,cost:0,first:0,settled:{salt:0,pitch:0,rope:0},routes:{},noJob:0,landOrders:0,capped:0,maxWait:0}
  let dry=0
  for(let age=1;age<=48;age++){
    opposition(w,table,land,merchant)
    const v=chart(w,seat),own=v.interregions.own,jobs=openings(v,sideJobs)
    const free=!own.braid&&!own.cargo&&!v.me.cargo
    if(free&&!jobs.length){
      if(own.credit>=7&&!v.interregions.drawRoom){row.capped++;dry=0}
      else{row.noJob++;dry++;row.maxWait=Math.max(row.maxWait,dry)}
    }else dry=0
    const order=plan(v,career,jobs,table.invest&&table.seed)
    if(order?.to!=null)row.landOrders++
    book(w,seat,order);tick(w)
    const t=chart(w,seat).interregions.own
    for(const [kind,r] of [['salt',t.receipt],['pitch',t.winterReceipt],['rope',t.reedReceipt]]){
      if(!r||r.tide!==w.tide)continue
      if(r.result==='sold'||r.result==='delivered'){
        row.gross+=r.amount??2*r.coils;row.first||=age;row.settled[kind]++
        row.routes[r.course]=(row.routes[r.course]??0)+1
      }
      if(r.result==='commissioned')row.cost+=braidOrders[order.pattern].cost
      if(r.result==='loaded'){
        if(kind==='salt')row.cost+=v.interregions.regions[0].loadCost
        if(kind==='pitch')row.cost+=whiteReach.courses[order.course].provisions
        if(kind==='rope'&&order.course==='carry')row.cost++
      }
    }
    if(age===30)row.net30=row.gross-row.cost
  }
  return row
}

test('matched freight preferences on the canonical coast with established competitors',()=>{
  const routes={salt:new Set(),pitch:new Set(),rope:new Set()},marginLeaders=new Set()
  for(const table of tables)for(const late of [false,true]){
    const start=snapshot(table,late)
    const results=Object.fromEntries(Object.keys(preferences).map(p=>[p,run(start,table,p)]))
    if(process.env.CROWNREACH_FREIGHT_REPORT==='1')console.log(table.seed,late?'late':'early',JSON.stringify(results))
    for(const r of Object.values(results)){
      assert.ok(r.first>0&&r.first<=16,'A new merchant must receive a real first payment')
      assert.ok(r.net30>0,'Freight revenue covers its material costs')
    }
    if(late)assert.ok(Object.values(results).every(r=>r.first<=8))
    assert.ok(results.pitch.settled.pitch>0)
    for(const [career,r] of Object.entries(results))for(const route of Object.keys(r.routes))routes[career].add(route)
    if(table.invest){
      assert.ok(Object.values(results).some(r=>r.landOrders>0))
      if(results.salt.net30!==results.pitch.net30)marginLeaders.add(results.salt.net30>results.pitch.net30?'salt':'pitch')
    }
    if(table.seed===5219&&!late){
      const waiting=run(start,table,'rope',false)
      console.log('Two-coil race: wait versus taking available freight',waiting.first,results.rope.first)
      assert.equal(waiting.first,15)
      assert.ok(results.rope.first<=8)
      assert.equal(results.rope.net30,waiting.net30,'The earlier side job should not grant a windfall')
    }
  }
  assert.deepEqual(marginLeaders,new Set(['salt','pitch']))
  for(const [career,expected] of Object.entries({salt:['ridge','barge'],pitch:['runners','cutter','pans'],rope:['chute','meander','seine']}))
    for(const course of expected)assert.ok(routes[career].has(course),career+' must clear a sale on '+course)
})

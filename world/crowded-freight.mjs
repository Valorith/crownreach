import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {chart,createReliefCoast,found,setOrders,tick} from './engine.mjs'
import {openAtlas} from './regional-trade.mjs'
import {landing,stance} from './coast-competition.mjs'
import {preferences,openings,plan} from './freight-study-policy.mjs'
import {bookingTerms} from './booking-terms.js'
import {ochre,dustAt} from './regional-catalog.js'
import {leads} from './foothold.js'

const careers=Object.keys(preferences)
const tables=[
  {phase:0,lead:26,seed:311},{phase:9,lead:32,seed:967},{phase:22,lead:33,seed:1277},
  {phase:3,lead:31,seed:9119},{phase:13,lead:38,seed:2047},{phase:27,lead:42,seed:6823}
]
function receipts(v){
  const t=v.interregions.own
  return [t.receipt,t.winterReceipt,t.reedReceipt].filter(r=>r?.tide===v.tide&&['delivered','sold'].includes(r.result))
}
function file(w,seat,order,v){
  setOrders(w,seat,{tide:w.tide,...stance(v,order),order:order??null})
}
function fleet(w,seats,style,seed,active){
  for(const [i,seat] of seats.entries()){
    const v=chart(w,seat)
    if(i===0&&!active)continue
    const order=i===3?landing(v,seed,true):plan(v,[style,'pitch','rope'][i],openings(v,true),seed+seat)
    file(w,seat,order,v)
  }
}
export function crowdedStart(table,style,quiet=false){
  const w=createReliefCoast(0);openAtlas(w)
  for(let i=0;i<table.phase;i++)tick(w)
  const seats=['Freight Guild','Winter Company','River Company','Border Crown'].map((name,i)=>found(w,name,undefined,i===3?'crown':'merchant'))
  let first=null,paid=0
  for(let age=1;age<=table.lead;age++){
    if(!quiet)fleet(w,seats,style,table.seed,true)
    tick(w)
    for(const r of receipts(chart(w,seats[0]))){first??=age;paid+=r.amount??2*r.coils}
  }
  return {w,seats,first,paid}
}
function trial(start,style,career,seed,active,tryRelief=false){
  const w=structuredClone(start.w),seat=found(w,'Late captain',undefined,'merchant')
  const row={first:null,kind:null,gross:0,misses:0,closed:0,hiddenPan:0,empty:0,incumbentPay:0,reliefFirst:null,reliefStores:0,standing:0}
  for(let age=1;age<=24;age++){
    fleet(w,start.seats,style,seed,active)
    const v=chart(w,seat),jobs=openings(v,true),t=v.interregions.own
    if(!t.cargo&&!t.braid&&!v.me.cargo&&!row.first){
      if(!jobs.length)row.empty++
      const terms=course=>Object.keys(v.interregions.winter.stock).some(source=>bookingTerms(v,{type:'winter-run',source,course})?.available)
      if(terms('pans')&&!terms('cutter')){
        row.closed++
        if(!leads(v).some(q=>q.review==='pans'))row.hiddenPan++
      }
    }
    let order=plan(v,career,jobs,seed+seat)
    if(tryRelief&&!order&&!t.braid&&!t.cargo&&!v.me.cargo){
      const call=v.relief.quotes.filter(q=>!q.barred).sort((a,b)=>a.arrival-b.arrival)[0]
      if(call)order={type:'packet',from:call.from,call:call.call,course:call.course}
    }
    file(w,seat,order,v);tick(w)
    const returned=chart(w,seat)
    for(const r of receipts(returned)){
      row.first??=age;row.kind??=r.course;row.gross+=r.amount??2*r.coils
    }
    const packet=returned.me.lastDelivery
    if(packet?.result==='delivered'&&packet.tide===w.tide){
      row.reliefFirst??=age;row.reliefStores+=packet.credited;row.standing+=packet.standing
    }
    const own=returned.interregions.own
    row.misses+=[own.receipt,own.winterReceipt,own.reedReceipt].filter(r=>r?.tide===w.tide&&r.result==='missed').length
    for(const r of receipts(chart(w,start.seats[0])))row.incumbentPay+=r.amount??2*r.coils
  }
  return row
}

export function study(){
  const rows=[]
  for(const [index,table] of tables.entries())for(const style of careers){
    const start=crowdedStart(table,style),v=chart(start.w,start.seats[0])
    const quiet=crowdedStart(table,style,true)
    for(const career of careers){
      const active=trial(start,style,career,table.seed,true)
      rows.push({index,entry:start.w.tide,style,career,early:start.first,priorGross:start.paid,
        hard:v.interregions.winter.hard,chute:v.interregions.jungle.chute,dust:dustAt(ochre,v.tide),active,idle:trial(start,style,career,table.seed,false),
        quiet:trial(quiet,style,career,table.seed,true),
        service:active.first>8?trial(start,style,career,table.seed,true,true):null})
    }
  }
  return rows
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const rows=study()
  if(process.argv.includes('--rows'))console.log(JSON.stringify(rows))
  for(const career of careers){
    const group=rows.filter(r=>r.career===career)
    const sample=key=>group.map(r=>r[key].first).sort((a,b)=>a-b)
    console.log(career,JSON.stringify({active:sample('active'),idle:sample('idle'),gross:group.map(r=>r.active.gross),routes:[...new Set(group.map(r=>r.active.kind))]}))
  }
  console.log('Early first payments',rows.filter(r=>r.career==='salt').map(r=>r.early))
  for(const group of [rows.slice(0,27),rows.slice(27)]){
    console.log('27 paired entrants',JSON.stringify({paidByEight:group.filter(r=>r.active.first<=8).length,
      leaderDelayedFirst:group.filter(r=>r.active.first>r.idle.first).length,historyDelayedFirst:group.filter(r=>r.active.first>r.quiet.first).length,
      leaderReducedGross:group.filter(r=>r.active.gross<r.idle.gross).length,maxEmptyReads:Math.max(...group.map(r=>r.active.empty)),
      earlierRelief:group.filter(r=>r.service?.reliefFirst&&r.service.reliefFirst<r.active.first).length}))
  }
  assert.ok(rows.every(r=>r.active.first>0&&r.active.first<=24&&r.idle.first>0))
  assert.ok(rows.some(r=>r.active.closed>0));assert.ok(rows.every(r=>!r.active.hiddenPan))
  const useful=rows.map(r=>Math.min(r.service?.first??r.active.first,r.service?.reliefFirst??Infinity))
  console.log('First measured market or service receipt',JSON.stringify({byEight:useful.filter(t=>t<=8).length,latest:Math.max(...useful)}))
  const worst=rows.filter(r=>r.entry===73&&r.style==='rope')
  assert.equal(worst.length,3)
  assert.ok(worst.every(r=>r.active.first===14&&r.service.first===14&&r.service.reliefFirst===5))
  assert.equal(rows.length,54)
}

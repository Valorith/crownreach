import {makeTrial,brief,order,advance,actions,LAST} from './model.mjs'
import {page} from './ui.mjs'

const json=(v,status=200)=>Response.json(v,{status,headers:{'cache-control':'no-store'}})
const fail=(message,code)=>json({error:message},code)
const clockSQL="CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)"
const random=()=>crypto.randomUUID()+crypto.randomUUID()
async function digest(value){const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));return Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')}
async function fixture(req,env){
  const token=(req.headers.get('Cookie')??'').split(';').map(p=>p.trim()).find(p=>p.startsWith('cr_trial='))?.slice(9)
  if(!token||!/^[a-f0-9]{64}$/.test(token))return -1
  const value=await digest(token)
  return [env.WREN_DIGEST,env.IBIS_DIGEST].indexOf(value)
}
async function start(db){
  // Each insert is idempotent and the whole seed batch commits atomically.
  const now=Date.now(),doc=makeTrial(now)
  await db.batch([db.prepare('INSERT OR IGNORE INTO fixture_clock VALUES(1,0,?,?)').bind(doc.world.due,JSON.stringify(doc)),
    ...actions.map(a=>db.prepare('INSERT OR IGNORE INTO fixture_clock_permits VALUES(?,?)').bind(a,random()))])
}
async function load(db){
  const row=await db.prepare('SELECT revision,document FROM fixture_clock WHERE id=1').first()
  return row && {rev:row.revision,doc:JSON.parse(row.document)}
}
async function write(db,rev,doc,deadlineGuard=false){
  const sql='UPDATE fixture_clock SET revision=revision+1, deadline=?,document=? WHERE id=1 AND revision=?'+(deadlineGuard?' AND deadline>'+clockSQL:'')
  return (await db.prepare(sql).bind(doc.world.due,JSON.stringify(doc),rev).run()).meta.changes===1
}
export default {async fetch(req,env){
  const u=new URL(req.url),p=u.pathname,db=env.TRIAL
  if(!db || u.origin!==env.TRIAL_ORIGIN)return fail('Fixture unavailable.',404)
  if(req.method==='GET' && p==='/')return new Response(page,{headers:{'content-type':'text/html;charset=utf-8','cache-control':'no-store','referrer-policy':'no-referrer'}})
  if(p.startsWith('/clock/')){
    // Native private Site service access and a separately provisioned, action-bound D1 permit.
    // No operation here can set a cutoff, choose a seat, or return a kingdom's order.
    const action=p.slice(7)
    if(req.method!=='POST'||!actions.includes(action)||req.headers.has('Origin')||req.headers.has('Cookie')||
       req.headers.has('oai-authenticated-user-id')||u.search || (await req.text())!=='')return fail('Clock permit required.',403)
    const token=req.headers.get('X-Fixture-Permit')
    if(!token || token.length!==72)return fail('Clock permit required.',403)
    const match=await db.prepare('SELECT action FROM fixture_clock_permits WHERE action=? AND permit=?').bind(action,token).first()
    if(!match)return fail('Clock permit required.',403)
    for(let i=0;i<6;i++){
      const state=await load(db)
      if(!state)return fail('Awaiting fixture enrolment.',409)
      const {rev,doc}=state
      if(!doc.runs[action] && Date.now()>doc.firstDue+86400000)return fail('Fixture authorization expired.',410)
      if(!doc.runs[action] && action!=='preflight' && doc.world.tide<LAST && Date.now()<doc.world.due)return fail('The original cutoff is still ahead.',425)
      const result=advance(doc,action,Date.now())
      if(result.replayed || await write(db,rev,doc))return json(result)
    }
    return fail('Retry the same invocation.',409)
  }
  const seat=await fixture(req,env)
  if(seat<0)return fail('Private fixture profile required.',403)
  if(req.method==='POST' && req.headers.get('Origin')!==u.origin)return fail('Use the fixture chart.',403)
  if(req.method==='POST' && p==='/fixture/start'){await start(db);return json({ready:true})}
  const state=await load(db)
  if(!state)return fail('Fixture has not started.',409)
  if(req.method==='POST' && p==='/fixture/recovery'){
    const other=req.headers.get('X-Recovery-Coauthor')??''
    if(state.doc.world.tide!==LAST || !/^[a-f0-9]{64}$/.test(other) ||
       await digest(other)!==[env.WREN_DIGEST,env.IBIS_DIGEST][1-seat])return fail('Both fixture charters must approve a terminal backup.',403)
    const document=JSON.stringify(state.doc)
    return json({format:'soundings-terminal-v1',revision:state.rev,deadline:state.doc.world.due,sha256:await digest(document),document})
  }
  if(req.method==='GET' && p==='/fixture/brief')return json(brief(state.doc,seat))
  if(req.method==='POST' && p==='/fixture/order'){
    const body=await req.text()
    if(body.length>512)return fail('Order too large.',413)
    let input
    try{input=JSON.parse(body)
      if(!input || Object.keys(input).some(k=>!['tide','order'].includes(k)))throw Error()
    }catch{return fail('Invalid fixture order.',400)}
    let current=state
    for(let i=0;i<6;i++){
      try{order(current.doc,seat,input,Date.now())}catch(e){return fail(e.message,409)}
      if(await write(db,current.rev,current.doc,true))return json(brief(current.doc,seat))
      current=await load(db)
    }
    return fail('The order book changed. Read the current tide.',409)
  }
  return fail('Unknown fixture route.',404)
}}

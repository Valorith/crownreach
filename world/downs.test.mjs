import test from 'node:test'
import assert from 'node:assert/strict'
import {createReliefCoast,found,chart,setOrders,tick} from './engine.mjs'
import {checkpoint,homecoming} from './homecoming.mjs'
import {openAtlas} from './regional-trade.mjs'
import {landingTerms} from './foothold.js'

const gate=24,handback={type:'open-common',tile:gate}
function wardAtDowns(){
  const w=createReliefCoast(0);openAtlas(w)
  const ward=found(w,'Alder Ward',0,'merchant')
  for(const to of [24,35,52]){
    setOrders(w,ward,{tide:w.tide,policy:'harvest',order:{to,effort:1}});tick(w)
  }
  return {w,ward}
}
function approaches(){
  const {w,ward}=wardAtDowns()
  const late=found(w,'Second Standard',0,'merchant')
  return {w,ward,late}
}
const watch=(w,seat,order)=>setOrders(w,seat,{tide:w.tide,policy:'watch',watchAt:gate,order})
const land=(w,seat,effort)=>setOrders(w,seat,{tide:w.tide,policy:'harvest',order:{to:gate,effort}})
test('keep Alder Downs under watch or give up the title and upkeep; late entry stays contested',()=>{
  const {w,ward,late}=approaches(),held=structuredClone(w)
  assert.deepEqual(chart(w,ward).downs.release,{upkeep:1,cut:[]})
  const stranger=chart(w,late);assert.equal(stranger.downs.release,undefined)
  assert.throws(()=>watch(w,late,handback));watch(w,ward,handback)
  assert.deepEqual(chart(w,late),stranger)
  const previous=checkpoint(chart(w,ward)),cold=JSON.parse(JSON.stringify(w))
  tick(w);tick(cold);assert.deepEqual(w,cold)
  watch(held,ward,null);tick(held)
  assert.deepEqual([w.owners[gate],w.kingdoms[ward].stores],[null,10])
  assert.deepEqual([held.owners[gate],held.kingdoms[ward].stores],[ward,9])
  const back=homecoming(chart(w,ward),previous,w.journal)
  assert.deepEqual(back.handedBack,[gate]);assert.deepEqual(back.lost,[])
  assert.equal(chart(w,late).routes.find(r=>r.to===gate).fee,1)
  land(w,late,1);tick(w);tick(held)
  assert.equal(w.owners[gate],late);assert.ok(chart(w,late).me.supplied.includes(gate))
  land(held,late,3);tick(held);assert.equal(held.owners[gate],ward)
  assert.equal(held.kingdoms[late].stores,3)
  const contests=[]
  while(held.tide<17){
    if(held.kingdoms[late].stores>=5){
      setOrders(held,late,{tide:held.tide,policy:'harvest',order:{to:35,effort:3}})
      contests.push(held.tide+1)
    }
    tick(held)
  }
  assert.deepEqual(contests,[12,15,17]);assert.equal(held.owners[gate],ward)
  assert.equal(held.owners[35],late);assert.ok(chart(held,late).me.supplied.includes(35))
  assert.equal(w.journal.flatMap(x=>x.events).filter(e=>e.kind==='common-opened').length,1)
})
test('a staffed Downs granary discloses its stock to the holder and closes under ordinary title loss',()=>{
  const {w,ward,late}=approaches()
  setOrders(w,ward,{tide:w.tide,policy:'harvest',order:{type:'build',tile:gate}})
  tick(w)
  assert.equal(w.storehouses[gate].keeper,ward)
  assert.ok(w.storehouses[gate].stock>0)
  assert.equal(chart(w,ward).downs.release.grain,w.storehouses[gate].stock)
  assert.equal(chart(w,late).downs.release,undefined)
  watch(w,ward,handback);tick(w)
  assert.equal(w.storehouses[gate].keeper,null);assert.equal(w.storehouses[gate].stock,0)
})
test('the sealed handback cannot also defend a live bid, transfer directly, or alter an old charter',()=>{
  const {w,ward,late}=approaches();tick(w);tick(w)
  const old=structuredClone(w);delete old.coast.downsCharter
  assert.equal(chart(old,ward).downs,undefined)
  assert.throws(()=>watch(old,ward,handback),/holder/)
  const ordinary=structuredClone(w)
  for(const s of [old,ordinary])land(s,late,3)
  const restored=JSON.parse(JSON.stringify(old))
  for(const s of [old,restored,ordinary]){tick(s);tick(s)}
  assert.deepEqual(old,restored);delete ordinary.coast.downsCharter
  assert.deepEqual(old,ordinary)
  assert.throws(()=>watch(w,ward,{...handback,to:late}),/holder/)
  assert.throws(()=>watch(w,ward,{...handback,tile:35}),/holder/)
  assert.throws(()=>setOrders(w,late,{tide:w.tide,policy:'harvest',order:handback}),/holder/)
  land(w,late,1);watch(w,ward,handback);tick(w)
  assert.equal(w.owners[gate],late)
  assert.deepEqual(w.journal.at(-1).events.filter(e=>e.tile===gate).map(e=>e.kind),['common-opened','claim'])
  const grace=w.respite[gate];setOrders(w,late,{tide:w.tide,policy:'harvest',order:handback});tick(w)
  assert.equal(w.owners[gate],null);assert.equal(w.respite[gate],grace);assert.equal(chart(w,ward).downs.fileFrom,grace)
})

test('Alder bearings distinguish settled public events from quiet, missing and sealed information',()=>{
  const {w,ward,late}=approaches()
  setOrders(w,ward,{tide:w.tide,policy:'watch',watchAt:35,order:null})
  while(w.tide<9)tick(w)
  const before=checkpoint(chart(w,late))
  tick(w);tick(w)
  const v=chart(w,late),log=()=>homecoming(v,before,w.journal)
  assert.equal(log().alder.kind,'steady')
  assert.equal(homecoming(v,before,w.journal.slice(-1)).alder,undefined)
  assert.equal(homecoming(v,before,[w.journal.at(-1),w.journal.at(-1)]).alder,undefined)
  const prior=log()
  setOrders(w,ward,{tide:w.tide,policy:'watch',watchAt:35,order:handback})
  assert.deepEqual(homecoming(chart(w,late),before,w.journal),prior)
  assert.deepEqual(chart(w,late),v)
  const unopened=structuredClone(w)
  setOrders(unopened,ward,{tide:w.tide,policy:'watch',watchAt:35,order:null})
  tick(unopened);tick(w)
  const defended=homecoming(chart(unopened,late),before,unopened.journal).alder
  assert.equal(defended.kind,'repelled');assert.equal(defended.tile,35)
  assert.equal(defended.move.tile,gate);assert.equal(defended.move.effort,3)
  const open=homecoming(chart(w,late),before,w.journal).alder
  assert.equal(open.kind,'opened');assert.equal(open.who,ward);assert.equal(open.move.effort,1)
  const observer=chart(w,late)
  assert.equal(homecoming({...observer,downs:null},before,w.journal).alder,undefined)
  assert.equal(homecoming({...observer,routes:[]},before,w.journal).alder,undefined)
  assert.equal(homecoming({...observer,me:{...observer.me,stores:0}},before,w.journal).alder,undefined)
  setOrders(w,late,{tide:w.tide,policy:'harvest',order:{to:gate,effort:1}})
  assert.equal(homecoming(chart(w,late),before,w.journal).alder,undefined)
})

test('a watched Downs leaves a supplied landing reachable from each advertised starting quay',()=>{
  const {w:baseline,ward}=wardAtDowns()
  watch(baseline,ward,null)
  const ports=chart(baseline,null).entrance.ports
  assert.ok(ports.length>1)
  for(const {home} of ports){
    const w=structuredClone(baseline),seat=found(w,'Late contender',home,'merchant'),attempts=new Map()
    let v=chart(w,seat)
    while(!v.me.supplied.length&&v.tide<baseline.tide+16){
      const bids=v.routes.filter(r=>r.to!==gate).map(r=>({r,terms:landingTerms(r,v.me.stores)}))
        .filter(b=>b.terms.viable)
        .sort((a,b)=>(attempts.get(a.r.to)??0)-(attempts.get(b.r.to)??0)||a.terms.cost-b.terms.cost||a.r.to-b.r.to)
      if(bids.length){
        const {r,terms}=bids[0]
        setOrders(w,seat,{tide:v.tide,policy:'harvest',order:{to:r.to,effort:terms.crew}})
        attempts.set(r.to,1+(attempts.get(r.to)??0))
      }
      tick(w);v=chart(w,seat)
    }
    assert.ok(v.me.supplied.length,'No alternate foothold from quay '+home)
    assert.equal(w.owners[gate],ward)
    console.log('quay',home,'first supplied holding',v.me.supplied[0],'tide',v.tide)
  }
})

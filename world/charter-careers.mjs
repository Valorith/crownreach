// Compare the starting charter independently from the captain's decisions.
import assert from 'node:assert/strict'
import {createReliefCoast,found,chart,setOrders,tick} from './engine.mjs'
import {openAtlas} from './regional-trade.mjs'
import {coastOrder} from './combined-coast.mjs'
import {landing,stance} from './coast-competition.mjs'

function choose(v,policy,seed){
  if(policy==='steward')return landing(v,seed,true)??null
  if(policy==='freight')return coastOrder(v,'carrier',seed)
  const foothold=landing(v,seed,false),f=v.interregions.fishery
  if(f.canFile)return {type:'loft-berth'}
  if(foothold&&(v.me.supplied.length<2||foothold.to===f.tile&&f.berth?.seat===v.me.seat))return foothold
  return coastOrder(v,'carrier',seed)??foothold??null
}
function family(o){
  if(!o)return 'wait'
  if(o.to!=null)return 'land'
  if(o.type==='loft-berth')return 'berth'
  if(o.type==='trade-draw')return 'draw'
  return 'freight'
}
function run(charter,policy,offset,seed){
  let w=createReliefCoast(0);openAtlas(w)
  for(let n=0;n<offset;n++)tick(w)
  const seat=found(w,'Test captain',0,charter)
  const initial=chart(w,seat)
  assert.equal(initial.me.home,0);assert.equal(initial.owners.length,120)
  const actions=[{},{},{}],underwayWaits=[0,0,0],stages=[],claims=new Set(),sales={},berths=new Set()
  let gross=0,reliefDeliveries=0
  for(let age=0;age<48;age++){
    const v=chart(w,seat)
    if(age<24||age>=32){
      const order=choose(v,policy,seed),period=age<8?0:age<24?1:2,key=family(order)
      actions[period][key]=(actions[period][key]??0)+1
      if(!order&&(v.me.cargo||v.interregions.own.cargo))underwayWaits[period]++
      setOrders(w,seat,{tide:v.tide,...stance(v,order),order})
    }
    tick(w)
    if(age===31)w=JSON.parse(JSON.stringify(w))
    const after=chart(w,seat),a=after.interregions,f=a.fishery
    for(const event of after.journal.at(-1).events)if(event.kind==='claim'&&event.seat===seat)claims.add(event.tile)
    for(const r of [a.own.receipt,a.own.winterReceipt,a.own.reedReceipt]){
      if(r?.tide!==after.tide||!['delivered','sold'].includes(r.result))continue
      sales[r.course]=(sales[r.course]??0)+1
      gross+=r.amount??2*r.coils
    }
    if(after.me.lastDelivery?.tide===after.tide&&after.me.lastDelivery.result==='delivered')reliefDeliveries++
    if(f.berth?.seat===seat)berths.add(f.berth.issued)
    if([7,23,31,47].includes(age))stages.push({age:age+1,linked:after.me.supplied.length,land:after.owners.filter(o=>o===seat).length,gross})
  }
  return {offset,seed,charter,policy,actions,underwayWaits,stages,claims:claims.size,sales,reliefDeliveries,berths:berths.size}
}
for(const [offset,seed] of [[0,311],[11,967],[23,1277]]){
  for(const policy of ['steward','freight','mixed']){
    for(const charter of ['crown','merchant']){
      const row=run(charter,policy,offset,seed)
      assert.deepEqual(row.actions.map(group=>Object.values(group).reduce((sum,n)=>sum+n,0)),[8,16,16])
      if(policy==='mixed'){
        assert.ok(row.claims>0&&row.stages.at(-1).gross>0&&row.berths>0,'Both starts can earn land, freight and working access')
      }
      console.log(JSON.stringify(row))
    }
  }
}

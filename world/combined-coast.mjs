import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {createReliefCoast,chart,found,setOrders,tick} from './engine.mjs'
import {openAtlas} from './regional-trade.mjs'
import {offers,landing,stance} from './coast-competition.mjs'

const duration=144
const roles=['incumbent','carrier','newcomer']
export const pilotTables=[{offset:0,late:24,port:0,seed:311},{offset:9,late:35,port:4,seed:967}]
export const reserveTables=[{offset:22,late:43,port:8,seed:1277},{offset:37,late:29,port:20,seed:5219}]

export function coastOrder(v,role,seed){
  const k=v.me,a=v.interregions,t=a.own,j=a.jungle,f=a.fishery,m=a.regions[0]
  const land=landing(v,seed,role==='incumbent')
  if(role==='incumbent')return land??null
  const mixed=role==='newcomer'
  if(mixed&&f.canFile)return {type:'loft-berth'}
  if(mixed&&land&&(land.to===f.tile||k.supplied.length<2)&&k.stores>=land.fee+land.effort)return land
  if(mixed&&v.freshet?.canFile&&v.freshet.rigReady&&k.stores>=3)return {type:'timber',crest:v.freshet.crest,rig:true}
  if(t.credit>=3&&a.drawRoom>=2)return {type:'trade-draw',region:'ochre'}
  if(t.cargo||k.cargo)return mixed&&v.tide%3===0?land??null:null
  if(t.braid){
    if(t.braid.ready>v.tide+1)return null
    const coast=j.seine==='open'&&t.credit<8
    const ferry=j.space>0&&t.credit<=6
    const priority=coast&&(!ferry||!mixed&&(!a.winter.nets||m.stock>0))
    const course=priority?'seine':ferry?(j.chute?'chute':'meander'):coast?'seine':null
    return course?{type:'braid-ship',region:'rainward',course}:null
  }
  const jobs=offers(v)
  const salt=jobs.find(o=>o.kind==='salt'&&o.value>0)
  const pitch=jobs.find(o=>o.kind==='pitch'&&o.value>0)
  const yard=Object.keys(j.fiber).find(id=>j.available[id]&&j.fiber[id])
  if(yard&&k.stores&&((j.seine==='open'&&t.credit<8&&(!a.winter.nets||!salt))||
    (mixed&&v.freshet?.canFile&&!j.rack&&j.space&&t.credit<=6)))
    return {type:'braid',region:'rainward',site:yard,pattern:'quick'}
  if(salt&&m.stock===0&&a.winter.nets)return salt.order
  if(pitch&&(a.winter.catchShare||!salt))return pitch.order
  if(salt)return salt.order
  if(mixed&&land)return land
  if(m.towpath?.canSell)return {type:'river-timber',region:'ochre',crest:m.towpath.crest,use:'sale'}
  const packet=v.relief.quotes.find(q=>!q.barred&&k.stores>0)
  return packet?{type:'packet',call:packet.call,course:packet.course,from:packet.from}:null
}

function account(){
  return {earn:0,firstPay:null,firstLand:null,land:0,supplied:0,credit:0,fullWalletAndStores:0,relief:0,sales:{},dry:0,longestDry:0}
}
function observe(row,v,age){
  const trade=v.interregions.own,r=[trade.receipt,trade.winterReceipt,trade.reedReceipt].find(r=>r?.tide===v.tide&&['delivered','sold'].includes(r.result))
  if(r){row.earn+=r.amount??2*r.coils;row.sales[r.course]=(row.sales[r.course]??0)+1;row.firstPay??=age}
  if(v.me.lastDelivery?.tide===v.tide&&v.me.lastDelivery.result==='delivered'){row.relief++;row.firstPay??=age}
  row.land=v.owners.filter(s=>s===v.me.seat).length
  if(row.land)row.firstLand??=age
  row.supplied=v.me.supplied.length;row.credit=trade.credit
  row.fullWalletAndStores+=Number(trade.credit===8&&v.interregions.drawRoom===0)
  row.dry=r||v.me.lastDelivery?.tide===v.tide&&v.me.lastDelivery.result==='delivered'?0:row.dry+1
  row.longestDry=Math.max(row.longestDry,row.dry)
}

export function runCoast({offset,late,port,seed},{legacy=false,replay=false,onFirstDraw,orderFor,create=createReliefCoast,carrierPort}={}){
  let w=create(0);openAtlas(w)
  if(legacy)w.interregions.fishery.version=3
  for(let i=0;i<offset;i++)tick(w)
  const seats=[],result={storms:0,closedTides:0,freightHolds:0,leagueDepartures:0,leagueLast:0,ceilingTides:0,ceilingWithRoom:0,
    maxCeiling:0,lateLeague:0,leagueDraws:0,raids:0,catches:0,reedCatches:0,profiles:roles.map(account)}
  let streak=0,mirror
  for(let age=0;age<duration;age++){
    const role=age===0?0:age===4?1:age===late?2:null
    if(role!=null){
      const join=world=>found(world,roles[role],role===2?port:role===1?carrierPort:undefined,role===0?'crown':'merchant')
      seats.push(join(w));if(mirror)join(mirror)
    }
    for(const [index,seat] of seats.entries()){
      const v=chart(w,seat),ordinary=coastOrder(v,roles[index],seed)
      const order=orderFor?orderFor({world:w,view:v,role:roles[index],ordinary,age}):ordinary
      // An absent charter files nothing and keeps its last standing policy.
      if(order===undefined)continue
      const filing={tide:v.tide,...stance(v,order),order}
      const other=seats.find(s=>s!==seat)
      const before=other!=null?chart(w,other).interregions:null
      setOrders(w,seat,filing);if(mirror)setOrders(mirror,seat,filing)
      if(before)assert.deepEqual(chart(w,other).interregions,before)
    }
    if(replay&&age===60)mirror=JSON.parse(JSON.stringify(w))
    const npc=chart(w,4),winter=npc.interregions.winter,t=npc.interregions.own
    const atSea=Object.values(w.interregions.traders).filter(x=>x.cargo?.region==='white').length
    const loftApproach=npc.interregions.fishery.berth?.seat===4&&npc.routes.find(r=>r.to===npc.interregions.fishery.tile)
    const berthFirst=loftApproach&&npc.me.stores>=loftApproach.fee+(loftApproach.holding==null?1:3)
    const otherwiseReady=!berthFirst&&!npc.me.cargo&&!t.cargo&&!npc.interregions.fishery.canFile&&winter.berths>0&&
      (winter.stock.frost||winter.stock.drift)&&winter.nets+2*(winter.pitch+atSea)<3
    const capped=Boolean(otherwiseReady&&t.credit+1+winter.catchShare>8)
    result.ceilingTides+=Number(capped);result.ceilingWithRoom+=Number(capped&&npc.interregions.drawRoom>0)
    streak=capped?streak+1:0;result.maxCeiling=Math.max(result.maxCeiling,streak)
    const catches=w.interregions.winter.extraCatch
    const checkpoint=onFirstDraw&&capped&&!result.leagueDraws?structuredClone(w):null
    tick(w);if(mirror){tick(mirror);assert.deepEqual(w,mirror)}
    const now=chart(w,-1),account=w.interregions.traders[4]
    if(account?.receipt?.result==='drawn'&&account.receipt.tide===w.tide){
      result.leagueDraws++;if(checkpoint)onFirstDraw(checkpoint)
    }
    if(account?.winterReceipt?.result==='loaded'&&account.winterReceipt.tide===w.tide){result.leagueDepartures++;result.leagueLast=age+1;if(age>=duration/2)result.lateLeague++}
    result.catches+=w.interregions.winter.extraCatch-catches
    result.reedCatches+=Number(now.interregions.jungle.worked===w.tide)
    result.storms+=now.journal.at(-1).events.filter(e=>e.kind==='ferry-flood').length
    result.closedTides+=Number(Boolean(now.freshet?.closed))
    result.raids+=now.journal.at(-1).events.filter(e=>e.kind==='raid').length
    for(const [i,s] of seats.entries()){
      const v=chart(w,s);observe(result.profiles[i],v,age-[0,4,late][i]+1)
      for(const receipt of [v.interregions.own.receipt,v.interregions.own.winterReceipt])
        if(receipt?.result==='held'&&receipt.tide===w.tide)result.freightHolds++
    }
  }
  return result
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const tables=process.argv.includes('--holdout')?reserveTables:pilotTables
  for(const table of tables)console.log(JSON.stringify({table,...runCoast(table,{legacy:process.argv.includes('--legacy'),replay:true})}))
}

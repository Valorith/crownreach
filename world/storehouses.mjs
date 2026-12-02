import {greatGraph as original} from '../public/great-chart.js'

import {greatGraph as extended,greatSites as tiles,isFrontier} from '../public/merehaven-chart.js'
import {forecast} from './weather.mjs'

export function district(tile,w){
  const graph=isFrontier(w)?extended:original
  const seen=new Set([tile])
  let edge=[tile]
  for(let step=0;step<2;step++){
    const next=[]
    for(const id of edge)for(const n of graph[id]){
      if(seen.has(n)||tiles[n].isle!==tiles[tile].isle||Math.hypot(tiles[n].xy[0]-tiles[id].xy[0],tiles[n].xy[1]-tiles[id].xy[1])>60)continue
      seen.add(n);next.push(n)
    }
    edge=next
  }
  return seen
}
function floodLand(id){
  const t=tiles[id]
  const producer=t.estate||t.kind===5||id===58||id===65
  return producer&&(t.port>=0||t.kind===3||t.kind===6||id===65)
}
function nextSurge(w,reach){
  if(!reach.length)return null
  for(let t=w.tide+1;t<=w.tide+13;t++){
    const tile=reach.find(id=>tiles[id].isle===forecast(t).region)
    if(tile!=null)return {tide:t,tile}
  }
  return null
}
const districts=[new Map(),new Map()]
function crops(tile,w){
  const nearby=districts[Number(isFrontier(w))]
  if(!nearby.has(tile))nearby.set(tile,[...district(tile,w)].filter(floodLand))
  return nearby.get(tile)
}
const capacity=house=>house.kind==='crown'?2:3
const houseAt=(w,tile)=>w.storehouses?.[tile]
export function siteQuote(w,k,tile,home,link){
  if(!w.relief || !Number.isInteger(tile) || w.owners[tile]!==k.seat || !link.has(tile))return null
  const site=houseAt(w,tile)
  if(site?.keeper===k.seat)return null
  const kind=k.mooring==null && tile===home?'crown':'parish'
  const reach=kind==='crown'?[...link].filter(floodLand):crops(tile,w)
  if(kind==='parish' && !reach.length)return null
  return {tile,kind,cost:site?3:5,capacity:kind==='crown'?2:3,reach,next:nextSurge(w,reach)}
}
export function buildingOrder(w,k,cmd,home,link){
  const q=siteQuote(w,k,cmd.tile,home,link)
  if(Object.keys(cmd).some(key=>!['type','tile'].includes(key))||!q||q.cost>k.stores)throw Error('Choose a supplied holding your kingdom owns and can afford.')
  return {type:'build',tile:q.tile}
}
function close(h,tide,events,reason){
  events.push({kind:'house-closed',tile:h.tile,keeper:h.keeper,tide,reason})
  h.keeper=null;h.stock=0
}
export function closeLost(w,tide,events){
  for(const h of Object.values(w.storehouses??{}))if(h.keeper!=null && w.owners[h.tile]!==h.keeper)close(h,tide,events,'title lost')
}
export function build(w,k,cmd,home,link,tide,events){
  const q=siteQuote(w,k,cmd.tile,home,link)
  if(!q || k.stores<q.cost){k.buildNotice={tide,tile:cmd.tile,built:false};return}
  w.storehouses??={}
  const old=Object.values(w.storehouses).find(h=>h.keeper===k.seat)
  if(old)close(old,tide,events,'crew moved')
  k.stores-=q.cost
  w.storehouses[q.tile]={tile:q.tile,kind:q.kind,keeper:k.seat,stock:1,commissioned:tide}
  k.buildNotice={tide,tile:q.tile,built:true,cost:q.cost}
  events.push({kind:'house-built',tile:q.tile,keeper:k.seat,house:q.kind})
}
export function distribute(w,economies,tide,events){
  const houses=Object.values(w.storehouses??{}).filter(h=>h.keeper!=null)
  // A private reserve has first claim on its own crop. Rotate overlapping parish grants.
  const parishes=houses.filter(h=>h.kind==='parish').sort((a,b)=>a.tile-b.tile)
  const first=parishes.length?tide%parishes.length:0
  const order=[...houses.filter(h=>h.kind==='crown'),...parishes.slice(first),...parishes.slice(0,first)]
  for(const h of order){
    if(h.stock===0)continue
    const local=h.kind==='parish'?district(h.tile,w):null
    const candidates=[]
    for(const [seat,e] of economies){
      if((!local && seat!==h.keeper)||e.working.length>=3)continue
      for(const id of e.productive)if(!e.working.includes(id) && (!local || local.has(id)))candidates.push({seat,id})
    }
    candidates.sort((a,b)=>Number(a.seat===h.keeper)-Number(b.seat===h.keeper)||Number(b.id===h.tile)-Number(a.id===h.tile)||a.id-b.id)
    const pick=candidates[0]
    if(!pick)continue
    h.stock--
    economies.get(pick.seat).working.push(pick.id)
    const foreign=pick.seat!==h.keeper
    if(foreign)w.kingdoms[h.keeper].seals++
    events.push({kind:'grain-issued',keeper:h.keeper,seat:pick.seat,tile:pick.id,houseTile:h.tile,foreign})
  }
}
export function restock(w,k,tide,link,natural,events){
  if(tide%3!==0 || !natural || k.stores<1)return
  const h=Object.values(w.storehouses??{}).find(h=>h.keeper===k.seat)
  if(!h||h.commissioned===tide||!link.has(h.tile)||h.stock>=capacity(h))return
  h.stock++;k.stores--
  events.push({kind:'grain-bought',keeper:k.seat,tile:h.tile})
}
export function visibleHouseEvent(e,seat){
  if(e.kind==='grain-issued')return e.keeper===seat || e.seat===seat
  if(e.kind==='grain-bought')return e.keeper===seat
  return true
}
export function houseView(w,k,home,link){
  if(!w.relief)return null
  const sites=Object.values(w.storehouses??{}).map(h=>{
    const site={tile:h.tile,kind:h.kind,keeper:h.keeper}
    if(h.kind==='parish')site.reach=crops(h.tile,w)
    if(k && h.keeper===k.seat){
      const reach=h.kind==='crown'?[...link].filter(floodLand):site.reach
      Object.assign(site,{stock:h.stock,capacity:capacity(h),linked:link.has(h.tile),reach,next:nextSurge(w,reach)})
    }
    return site
  })
  const quotes=k?[...link].map(id=>siteQuote(w,k,id,home,link)).filter(Boolean):[]
  return {sites,quotes}
}

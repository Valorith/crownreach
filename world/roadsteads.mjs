import {campFor,camps,occupied} from './camps.mjs'
// Each station directly adjoins its issuer's capital. Its one licensed anchorage
// is an actual neighbouring hex; the pilotage does not transfer title or troops.
const stations=[
  {sponsor:3,home:60,port:65,tile:68},
  {sponsor:4,home:16,port:108,tile:107}
]
const fee=2,term=3
const enabled=w=>Boolean(w.relief && w.coast?.revision>=3)
const station=(w,sponsor,port)=>{
  const camp=campFor(w,sponsor)
  if(camp && port===camp.port)return camp
  return enabled(w) && stations.find(p=>p.sponsor===sponsor && w.kingdoms[sponsor]?.npc)
}
const open=(w,p)=>w.owners[p.home]===p.sponsor && w.owners[p.port]===p.sponsor
export function warrant(w,k){
  const a=k?.articles,p=a && station(w,a.sponsor,a.port)
  return p && a.issued<=w.tide && a.until>w.tide?{...p,...a,open:open(w,p)}:null
}
export function roadsteadOffer(w,k){
  const receipt=k?.lastDelivery,p=receipt && station(w,receipt.sponsor,receipt.tile)
  if(!p || receipt.result!=='delivered' || receipt.tile!==p.port || receipt.tide+2<w.tide ||
    w.owners[p.tile]===p.sponsor || k.seat===p.sponsor || k.articles?.service===receipt.tide || warrant(w,k) || !open(w,p))return null
  return {...p,service:receipt.tide,fee,first:w.tide+2,until:w.tide+1+term}
}
export function articlesOrder(w,k,cmd){
  const q=roadsteadOffer(w,k)
  if(!q || k.stores<fee || cmd.service!==q.service || cmd.sponsor!==q.sponsor ||
    Object.keys(cmd).some(x=>!['type','service','sponsor'].includes(x)))throw Error('These harbour articles require your recent delivery, an open station and two stores.')
  return {type:'articles',service:q.service,sponsor:q.sponsor}
}
export function ratify(w,k,cmd,tide,events){
  const q=roadsteadOffer(w,k)
  if(!q || q.service!==cmd.service || q.sponsor!==cmd.sponsor || k.stores<fee){
    k.articlesNotice={tide,accepted:false};return
  }
  k.stores-=fee
  k.articles={sponsor:q.sponsor,...(q.primary?{port:q.port}:{}),service:q.service,issued:tide,until:tide+term}
  k.articlesNotice={tide,accepted:true}
  events.push({kind:'articles',seat:k.seat,sponsor:q.sponsor,tile:q.tile,fee,until:tide+term})
}
export function roadsteadView(w,k){
  if(!enabled(w))return null
  const campsInUse=camps.filter(c=>campFor(w,c.sponsor) && (occupied(w,c) || w.relief.calls.some(q=>q.port===c.port)))
  return {...(campsInUse.length?{camps:campsInUse.map(c=>({...c,open:open(w,c)}))}:{}),stations:stations.filter(p=>station(w,p.sponsor)).map(p=>({...p,open:open(w,p)})),fee,term,
    offer:roadsteadOffer(w,k),active:warrant(w,k),
    public:w.kingdoms.flatMap(other=>{
      const a=warrant(w,other)
      return a?[{seat:other.seat,sponsor:a.sponsor,...(a.primary?{port:a.port}:{}),tile:a.tile,until:a.until}]:[]
    })}
}

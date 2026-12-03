import {bookingTerms} from './booking-terms.js'
import {rainward,braidOrders} from './jungle-catalog.js'
import {landing} from './coast-competition.mjs'
import {whiteReach} from './winter-catalog.js'
import {leads} from './foothold.js'

export const preferences={salt:['salt','pitch','rope'],pitch:['pitch','salt','rope'],rope:['rope','salt','pitch']}
// All captains see the same public stock and their own cleared cargo. A quote is an estimate.
// Each specialist tries their preferred good first, then uses the same alternative quotes.
export function openings(v,sideJobs=false){
  const a=v.interregions,t=a.own,m=a.regions[0],w=a.winter,j=a.jungle
  const jobs=[]
  if(t.cargo||v.me.cargo)return jobs
  const sideSites=t.braid&&sideJobs?leads(v).filter(l=>l.kind==='trade'&&l.site!==t.braid.site).map(l=>l.site):[]
  if(t.braid&&!sideSites.length)return jobs
  const pan=Object.keys(m.supply).sort((x,y)=>m.supply[y]-m.supply[x])[0]
  if(m.supply[pan]&&m.stock<m.capacity&&m.till>=m.price&&m.price>m.loadCost&&v.me.stores+t.credit>=m.loadCost){
    const [course]=Object.entries(m.courses).sort((x,y)=>x[1].tide-y[1].tide)[0]
    const headroom=8-Math.max(0,t.credit-m.loadCost)
    if(Math.min(headroom,m.price)>m.loadCost)
      jobs.push({kind:'salt',order:{type:'regional-load',region:'ochre',source:pan,course}})
  }
  const winter=[]
  for(const source of Object.keys(w.stock))for(const [course,spec] of Object.entries(whiteReach.courses)){
    const order={type:'winter-run',region:'white',source,course}
    if(!bookingTerms(v,order)?.available)continue
    const net=spec.fee+(course==='pans'?0:w.catchShare)-spec.provisions
    winter.push({order,rate:net/(w.courses[course].tide-v.tide)})
  }
  winter.sort((a,b)=>b.rate-a.rate)
  if(winter.length)jobs.push({kind:'pitch',order:winter[0].order})
  if(t.braid)return jobs.filter(job=>sideSites.includes(job.order.source))
  for(const pattern of ['double','quick']){
    const coils=braidOrders[pattern].coils
    if(!(j.space>=coils&&t.credit+2*coils<=8)&&!(coils===1&&j.seine==='open'&&t.credit<8))continue
    const site=Object.keys(j.fiber).find(site=>bookingTerms(v,{type:'braid',region:'rainward',site,pattern})?.available)
    if(site){jobs.push({kind:'rope',order:{type:'braid',region:'rainward',site,pattern}});break}
  }
  return jobs
}

export function plan(v,career,jobs,investSeed){
  const a=v.interregions,t=a.own
  if(t.braid&&!t.cargo){
    // Prefer the paying ferry rack. Among equal net fees use the earlier navigable course.
    const options=[]
    for(const [course,spec] of Object.entries(rainward.courses)){
      const order={type:'braid-ship',region:'rainward',course}
      if(!bookingTerms(v,order)?.available)continue
      options.push({order,net:course==='seine'?1:2*t.braid.coils-Number(course==='carry'),legs:spec.stops.length})
    }
    options.sort((a,b)=>b.net-a.net||a.legs-b.legs)
    if(options.length)return options[0].order
  }
  if(investSeed&&a.drawRoom<2&&t.credit>=5&&v.me.stores>=4){
    const plot=landing(v,investSeed,false)
    if(plot)return plot
  }
  if(t.credit>=3&&a.drawRoom>=2)return {type:'trade-draw',region:'ochre'}
  for(const kind of preferences[career]){
    const job=jobs.find(j=>j.kind===kind)
    if(job)return job.order
  }
  return null
}

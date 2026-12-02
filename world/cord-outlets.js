import {rainward} from './jungle-catalog.js'

// Only a captain's commissioned cord has two outlets. Quotes describe filing for the next tide.
export function cordOutlets(v,{includeSingleOutlet=false}={}){
  const a=v?.interregions,job=a?.own?.braid,j=a?.jungle
  if(!v?.me||!job||!j||(!includeSingleOutlet&&!j.seine)||v.me.cargo||a.own.cargo)return null
  const cutoff=v.tide+1
  const common=job.ready>cutoff?'On loom until T'+job.ready:job.expires<cutoff?'Collection expired':''
  const alderCourse=j.chute?'chute':'meander'
  const marshClosed={booked:'Net boat underway',drying:'Net on frame',unfunded:'Purse too low'}
  const quote=(course,pay,reason,work,crossing)=>{
    const arrival=cutoff+rainward.courses[course].stops.length
    return {course,pay,reason:common||reason,work,crossing,arrival,
      load:{region:'rainward',source:job.site,course,step:0}}
  }
  const alderPay=2*job.coils
  const rack=j.space+' free rack '+(j.space===1?'space':'spaces')
  let alderLimit=a.own.credit+alderPay>8?'Draw credit first':''
  if(j.space<job.coils)alderLimit=j.space?'Needs '+job.coils+' spaces · '+j.space+' free':'Rack full'
  const marshLimit=job.coils!==1?'Single coil only':marshClosed[j.seine]||(a.own.credit>=8?'Draw credit first':'')
  return {source:job.site,ends:{
    winch:quote(alderCourse,alderPay,alderLimit,rack,j.chute?'Flood chute':'Reed ferries'),
    ...(j.seine?{loft:quote('seine',1,marshLimit,'Stamp when fished','Kingfisher Bend')}:{})
  }}
}

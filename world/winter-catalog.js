import {arrival} from './regional-catalog.js'

// Authored in the same odd-row coordinates as the coast and Ochre March.
export const whiteReach={
  id:'white',name:'The White Reach',goods:{pitch:{name:'Rimepine pitch',use:'Dresses the winter fishery’s nets'}},
  weather:{key:'breakup',name:'Broken ice',cycle:9,closed:[0,1,2,3,4]},
  rows:[{row:-7,col:9,shape:'^^^^'},{row:-6,col:7,shape:'^t^^^tt'},{row:-5,col:7,shape:'ttt^ttt'},{row:-4,col:8,shape:'ttttt'},{row:-3,col:8,shape:'t'},{row:-2,col:7,shape:'s'},{row:-1,col:10,shape:'g'}],
  nodes:{
    frost:{name:'Cairnwick Station',col:10,row:-5,role:'producer',good:'pitch',gather:{cycle:4,phases:[0]}},
    drift:{name:'Amber Strand',col:8,row:-4,role:'producer',good:'pitch',gather:{cycle:9,phases:[3,4]}},
    gate:{name:'Blue Gate',col:10,row:-1,role:'ice'},
    steps:{name:'Warden Steps',col:8,row:-3,role:'landing'},
    skerry:{name:'Bell Skerry',col:7,row:-2,role:'shelter'},
    loft:{name:'Marsh Net Loft',tile:3,offset:[-1.32,.23],elevation:.235,role:'works'}
  },
  courses:{
    runners:{name:'Ice runners',provisions:1,fee:2,stops:['gate','loft'],legs:['sled','sled'],hazards:['breakup',null],
      via:[[[10,-4],[10,-3],[10,-2]],[]]},
    cutter:{name:'Lee cutter',provisions:0,fee:1,stops:['steps','skerry','loft'],legs:['sled','cutter','cutter'],hazards:[null,null,null],
      via:[[],[[7,-3]],[[8,-2],[8,-1],[9,-1],[9,0]]]},
    pans:{name:'Ochre packet',provisions:0,fee:2,stops:['steps','skerry','slip','fennec'],legs:['sled','cutter','cutter','cart'],hazards:[null,null,null,null],
      via:[[],[[7,-3]],[[8,-2],[9,-2],[10,-2],[11,-2],[12,-2],[13,-2],[14,-2],[15,-2],[16,-2],[17,-2],[18,-2],[19,-2],[19,-1],[20,-1],[21,-1]],[[20,1],[20,2],[20,3],[21,3],[22,4],[23,4],[24,4],[25,4]]]}
  }
}
export const hardIce=tide=>!whiteReach.weather.closed.includes(tide%whiteReach.weather.cycle)

// Public crossing signal. Firm ice today can still close before the next load arrives.
export function iceRoadState(winter){
  if(!winter.hard)return 'broken'
  return winter.courses.runners.held>0?'last-ice':'firm'
}

// A loaded runner can leave by the winter mail while it is still at its yard.
export function leePassage(winter,cargo,tide){
  if(!winter?.leeTransfer||cargo?.region!=='white'||cargo.course!=='runners'||cargo.step!==0||
    cargo.at!==cargo.source||whiteReach.nodes[cargo.source]?.role!=='producer')return null
  const sled=arrival(whiteReach,'runners',0,tide+1),cutter=arrival(whiteReach,'cutter',0,tide+1)
  if(!sled.held||cutter.tide>=sled.tide)return null
  const share=cargo.catchShare??0
  return {sled:sled.tide,cutter:cutter.tide,keep:whiteReach.courses.runners.fee+share,transfer:whiteReach.courses.cutter.fee+share}
}

export const loftBerths=(winter,underway)=>Math.max(0,Math.min(2-winter.pitch-underway,winter.purse))

// Split only money already set aside from smoked catches between the advertised berths.
export function catchShare(winter,berths){
  return berths>0?Math.min(2,Math.floor((winter.catchFund??0)/berths)):0
}

export function dispatchModel(winter){
  if(!winter.catchShare||!winter.berths)return null
  // A tie goes to the provisioning-free boat; the runner needs a funded private load.
  return winter.purse>=2&&winter.courses.runners.tide<winter.courses.cutter.tide?'runners':'cutter'
}

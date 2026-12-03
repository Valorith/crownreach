import {stageMarks} from './item-marks.js'

// Map locations, supply sites and routes use stable keys independent of coast hex IDs.
export const tradeCreditLimit=8
export const ochre={
  id:'ochre',name:'The Ochre March',biome:'salt-desert',
  goods:{salt:{name:'Rose salt',use:'Cures the Galehaven fish catch'}},
  weather:{key:'dust',name:'Dust wall',cycle:8,closed:[6,7,0]},
  // Western lip meets the Mist Downs shoreline. X = mesas, s = salt flats, o = oasis.
  rows:[
    {row:-1,col:23,shape:'XXxx'}, {row:0,col:21,shape:'xxXsXxx'}, {row:1,col:20,shape:'xxsssXxx'},
    {row:2,col:20,shape:'xxxsssXxx'}, {row:3,col:20,shape:'xXxoxxsxx'}, {row:4,col:21,shape:'xoxXosx'},
    {row:5,col:22,shape:'xxoXxx'}, {row:6,col:23,shape:'Xxxx'}
  ],
  nodes:{
    'rose':{name:'Rose Steps',col:25,row:2,role:'producer',good:'salt',restock:5,phase:0},
    'fennec':{name:'Fennec Pans',col:26,row:4,role:'producer',good:'salt',restock:5,phase:2},
    'pass':{name:'Red Notch',col:22,row:2,role:'pass'},
    'well':{name:'Tamarisk Well',col:22,row:4,role:'well'},
    'slip':{name:'Sirocco Slip',col:21,row:0,role:'landing'},
    'market':{name:'Galehaven Smokehouse',tile:8,offset:[-.55,.28],role:'buyer',good:'salt',capacity:4,consume:3,substitute:10,scarceBid:5}
  },
  courses:{
    ridge:{name:'Ridge road',stops:['pass','market'],legs:['cart','cart'],hazards:['dust',null],via:[[],[[21,2],[20,2],[19,2],[18,2],[17,3],[16,3]]]},
    barge:{name:'Well & barge',stops:['well','slip','market'],legs:['cart','cart','barge'],hazards:[null,null,null],via:[[],[],[[21,-1],[20,-1],[19,-1],[18,-1],[17,-1],[16,-1],[16,0],[15,1],[15,2]]]}
  }
}
// The civic rack stands at the inland end of Galehaven's existing estate road.
export const reedbankWard={quay:8,estate:48,timber:47,weighhouse:56,names:['Amber Dye Gardens','Amber drying floor','Reedbank salt loft']}
// The roof opens a receiving bench. Display the first stored lot there and the next on the drying floor.
export function rowanBay(m){
  if(m?.uplandRack!==2)return null
  return m.stock>0?'occupied':'open'
}
// Two paid loads and the public floor establish the dispatch yard on Brass Downs.
export function hasTimberYard(lots,ward){return lots>=2&&ward>=1}
// An empty parcel can offer the ordinary plan and one edition-specific alternative.
export function wardPlans(edition,market){
  const ordinary='reedbank-rack'
  if(!edition)return [ordinary]
  if(market.uplandRack)return [market.wardItem??ordinary].filter(id=>Object.hasOwn(edition.items,id))
  const alternate=Object.values(edition.items).find(item=>item.site==='reedbank-public-rack')
  const offered=edition.items[ordinary]?[ordinary]:[]
  if(alternate)offered.push(alternate.id)
  return offered
}
export function wardPermit(m,k,own){
  const level=(m.uplandRack??0)+1
  return level<=2&&m.riverLots>=level&&k?.stores>=1&&own?.credit>=level&&!k.cargo&&!own.cargo?level:null
}
export const reedbankStages=[
  {name:'Reedbank landing',glyph:'barge'},
  {name:'Reedbank cooperage',glyph:'keg'},
  {name:'Reedbank market',glyph:'awning'}
]
export const wellPlans={
  cistern:{name:'Brine cistern',mark:'keg',target:'fennec',window:'dust',effect:'Refill empty Fennec Pans during dust.'},
  shed:{name:'Pack shed',mark:'trestles',target:'rose',window:'clear',effect:'Send a lot to empty Rose Steps in clear weather.'}
}
// Both fittings occupy the one loading bay beside the existing public shed.
export const wellFittings={
  gallery:{name:'Storm gallery',cue:'Empty rack in dust',mark:'canvasHall',target:'rose',effect:'Send the reserve to empty Rose Steps even during dust.'},
  derrick:{name:'Loading derrick',cue:'Half rack in clear weather',mark:'trestles',target:'rose',effect:'In clear weather, top up Rose Steps with one lot still on its rack.'}
}
export function wellBlueprint(m,key){
  if(m?.wellWorks===null&&Object.hasOwn(wellPlans,key))return wellPlans[key]
  if(m?.shedBay===true&&m.wellWorks?.plan==='shed'&&!m.wellWorks.fit&&Object.hasOwn(wellFittings,key))return wellFittings[key]
  return null
}
export const wellCost=2
export const regionalCatalog={ochre}
export const producers=region=>Object.keys(region.nodes).filter(id=>region.nodes[id].role==='producer')
export const dustAt=(region,tide)=>region.weather.closed.includes(tide%region.weather.cycle)
export function liftWindow(tide){
  const pan=ochre.nodes.fennec
  return !dustAt(ochre,tide)&&tide%pan.restock!==pan.phase
}
export function nextLiftWindow(landed){
  let tide=landed+1
  while(!liftWindow(tide))tide++
  return tide
}
export const passageClosed=(region,hazard,tide)=>hazard===region.weather.key&&dustAt(region,tide)
export function towpathPhase(works,tide){
  if(!works)return 'clear'
  if(works.used==='brace')return tide<works.crest?'shored':tide<works.crest+5?'highwalk':'clear'
  if(tide<works.crest)return 'warning'
  if(tide<works.opens)return 'broken'
  return works.used==='repair'?'patched':'clear'
}
// Relay the public Reedbank decision to the upstream loading slip.
export function slipBoard(works,tide){
  const phase=towpathPhase(works,tide)
  if(phase==='broken'){
    if(works.used==='sale')return {mark:'sold',text:'Raft sold to the cooper. Barges resume T'+works.opens+'.'}
    if(works.towSignal)return {mark:'call',text:'Tow signal raised. Timber can still reopen the landing.'}
    return {mark:'barred',text:'Towpath blocked. Unaided opening T'+works.opens+'.'}
  }
  if(phase==='patched')return {mark:'pass',text:'Timber laid at Reedbank. All barges can pass.'}
  if(phase==='highwalk')return {mark:'pass',text:'Raised towpath. All barges can pass through high water.'}
  return null
}
// Only a barge already held at the boom can ask the public for a timber haul.
export function canCallForTow(works,trader,tide){
  const load=trader?.cargo,receipt=trader?.receipt
  return towpathPhase(works,tide)==='broken'&&!works.used&&tide+1<works.opens&&
    load?.region==='ochre'&&load.course==='barge'&&load.at==='slip'&&
    receipt?.result==='held'&&receipt.reason==='towpath'&&receipt.tide===tide
}
export function reedbankMark(m,tide,edition){
  const mark=reedbankStages[m?.riverLots]
  if(!mark)return null
  const phase=towpathPhase(m.towpath,tide)
  if(phase==='broken'&&m.towpath.towSignal)return {name:'Reedbank · barge requests timber',glyph:'towSignal'}
  if(phase==='shored'||phase==='highwalk')return {name:phase==='shored'?'Reedbank · raised towpath ready for T'+m.towpath.crest:'Reedbank · barges using the high walk',glyph:'timber'}
  if(phase==='patched')return {name:'Reedbank · timber laid, towpath open',glyph:'timber'}
  if(phase==='broken')return {name:mark.name+' · towpath out until T'+m.towpath.opens,glyph:'break'}
  if(phase==='warning')return {name:mark.name+' · surge T'+m.towpath.crest,glyph:'wind'}
  const item=edition?.items[m.wardItem]
  if(item?.site)return {name:item.label+' · '+(m.uplandRack===1?'trestles':'roofed hall'),glyph:stageMarks[item.stages[m.uplandRack-1]]??item.icon}
  if(m.uplandRack===2)return {name:reedbankWard.names[2],glyph:'saltLoft'}
  if(m.uplandRack===1)return {name:reedbankWard.names[1],glyph:'dryingFloor'}
  return mark
}
export function arrival(region,course,index,tide,works){
  const route=region.courses[course];let held=0
  for(let step=index;step<route.stops.length;step++,tide++){
    while(passageClosed(region,route.hazards[step],tide)){held++;tide++}
  }
  const landing=tide-1
  if(course==='barge'&&towpathPhase(works,landing)==='broken')
    return {tide:works.opens,held:works.opens-landing,towpath:true}
  return {tide:landing,held}
}

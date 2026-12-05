import {headwaterMarks} from './headwater-marks.js'
import {castleyardMarks} from './castleyard-marks.js'
import {watchyardMarks} from './watchyard-marks.js'
import {traditionMarks} from './tradition-marks.js'
import {festivalMarks} from './festival-marks.js'
import {recoveryMarks} from './recovery-marks.js'
import {stormMarks} from './storm-marks.js'
import {habitatMarks} from './habitat-marks.js'
import {wildlifeMarks} from './wildlife-marks.js'
import {reliefMarks} from './relief-marks.js'
import {landformMarks} from './landform-marks.js'
import {expeditionMarks} from './expedition-marks.js'
import {frontierMarks} from './frontier-marks.js'
import {headworksMarks} from './headworks-marks.js'
import {watercourseMarks} from './watercourse-marks.js'
import {dryRoadMarks} from './dry-road-marks.js'
import {wetRoadMarks} from './wet-road-marks.js'
import {roadTrainMarks} from './road-train-marks.js'
import {extractionMarks} from './extraction-marks.js'
import {uplandGuildMarks} from './upland-guild-marks.js'
import {watersideGuildMarks} from './waterside-guild-marks.js'
import {finishingGuildMarks} from './finishing-guild-marks.js'
import {uplandWorkshopMarks} from './upland-workshop-marks.js'
import {watersideWorkshopMarks} from './waterside-workshop-marks.js'
import {finishingWorkshopMarks} from './finishing-workshop-marks.js'
import {workshopMarks} from './workshop-marks.js'
import {prints} from './fieldworks-marks.js'
import {inlandHomeMarks} from './inland-home-marks.js'
import {riverHomeMarks} from './river-home-marks.js'
import {uplandAssemblyMarks} from './upland-assembly-marks.js'
import {watersideAssemblyMarks} from './waterside-assembly-marks.js'
import {serviceAssemblyMarks} from './service-assembly-marks.js'
import {uplandCivicMarks} from './upland-civic-marks.js'
import {watersideCivicMarks} from './waterside-civic-marks.js'
import {uplandLaneMarks} from './upland-lane-marks.js'
import {watersideLaneMarks} from './waterside-lane-marks.js'
import {wardHomeMarks} from './ward-home-marks.js'
import {exchangeMarks} from './exchange-marks.js'
import {receivingMarks} from './receiving-marks.js'
import {marketRowMarks} from './market-row-marks.js'
import {countingHouseMarks} from './counting-house-marks.js'
import {pastureMarks} from './pasture-marks.js'
import {croftMarks} from './croft-marks.js'
import {farmsteadMarks} from './farmstead-marks.js'
import {soundingsMarks} from './soundings-marks.js'
import {roadsteadMarks} from './roadstead-marks.js'
import {combatMarks} from './openwater-combat-marks.js'
import {fishMarks} from './openwater-fish-marks.js'
import {transportMarks} from './openwater-transport-marks.js'
import {pilotageMarks} from './pilotage-marks.js'
import {landingMarks} from './landing-marks.js'
import {waterfrontMarks} from './waterfront-marks.js'
import {importedMark} from './asset-recipe.js'
// Original Crownreach inventory and worksite marks share a 24-unit engraved outline.
export const marks = {
  stock: {name:"Salt crate", group:"Freight", art:'<path fill="#c58a58" d="m3 10 9-3 9 3-1 10-8 2-8-3z"/><path fill="#ebc7ac" d="m4 10 4-6 3 3 4-5 5 8-8 3z"/><path d="m4 14 8 3 8-3m-8-1v9"/>'},
  salt: {name:"Salt crystals", group:"Freight", art:'<path fill="#f4c9ae" d="m2 18 5-10 5 3 4-8 6 15-10 4z"/><path d="m7 8 2 9 7-14m-4 19 3-11"/>'},
  juniper: {name:"Juniper cure", group:"Freight", art:'<path fill="#dcc092" d="m5 11 4-4-1-4 7 1-1 4 5 4 2 7-5 3-11-2z"/><path d="m8 8 7 1m-7 7 8-5"/><path fill="#74937b" d="m12 13-2-4 4 2 3-1-1 4z"/><circle fill="#596d88" cx="12" cy="16" r="2"/><circle fill="#72849a" cx="16" cy="15" r="2"/>'},
  resin: {name:"Rimepine pitch", group:"Freight", art:'<path fill="#bd9061" d="m3 7 8-4 6 3-1 7-6 5-7-3z"/><path fill="#f3bc5e" d="m9 6 5 1-1 3-3 2-3-1z"/><path fill="#bb7340" d="M17 10c-1 4-5 6-5 9a4 4 0 0 0 8 0c0-3-2-5-3-9z"/><path stroke="#f7cf78" d="m16 17-1 2"/>'},
  coil: {name:"Hawser coil", group:"Freight", art:'<path fill="#ddba79" fill-rule="evenodd" d="M3 17C0 11 9 2 15 3c6 0 8 6 5 11-3 5-13 10-17 3zm4-3c0 3 7 0 10-4 1-3-5-3-10 4z"/><path d="M4 16c3 5 13-2 15-6m-2 8 4 3 1-3"/><path fill="#aa6851" d="m7 5 4-2 4 5-4 2zm1 12 4-2 3 4-4 2z"/>'},
  keg: {name:"Storage keg", group:"Materials & stores", art:'<path fill="#be8e5c" d="M7 3q5-2 10 0 5 9 0 18-5 2-10 0-5-9 0-18z"/><path d="m6 7 12 .2M5 16l14 .2M11 4q-3 8 0 16"/>'},
  bast: {name:"Bast fibre", group:"Materials & stores", art:'<path fill="#c7b780" d="M4 18 9 6l3-4-1 7 6-6-3 8 6-5-4 9-7 6z"/><path d="m6 17 5-8m-2 9 6-9"/><path fill="#97724d" d="m4 15 8 3-2 3-7-3z"/>'},
  timber: {name:"Repair timber", group:"Materials & stores", art:'<path fill="#c49a63" d="m3 14 12-9 5 3-12 9z"/><path fill="#a07851" d="m8 17 12-9v4L8 21z"/><path fill="#e8c78a" d="m3 14 5 3v4l-5-3z"/>'},
  linen: {name:"Sailcloth roll", group:"Materials & stores", art:'<path fill="#e9dbb9" d="m4 8 9-5q4-2 6 2l2 4-5 3 3 5-11 4-5-8z"/><path fill="#b3bea3" d="M4 8q4-3 6 2t-2 6q-4 2-5-3T4 8z"/><path d="m5 11 2-1 1 3-2 1m4 2 8-4m-7 6 3-1"/>'},
  net: {name:"Fishing net", group:"Materials & stores", art:'<path fill="#96ad94" d="M2 7q10 4 20 0l-5 12-7 2-5-6z"/><path d="m5 10 9 10m-4-10 8 7m0-7L9 19m4-9-7 6"/><path fill="#d3a85f" d="M2 5h4v4H2zm8 2h4v4h-4zm8-2h4v4h-4z"/>'},
  fish: {name:"Fish catch", group:"Materials & stores", art:'<path fill="#86a599" d="M2 12q7-10 15-2l5-4-1 12-4-4q-8 8-15-2z"/><circle cx="7" cy="11" r="1"/>'},
  packetMill: {name:"Packet mill",group:"Buildings & stages",art:'<path fill="#bf9664" d="m5 20 2-12 6-3 4 15z"/><path fill="#6c8882" d="m4 9 5-7 6 2 4 5z"/><path stroke="#634e3b" d="m4 3 15 14m-1-14L4 18"/><path fill="#ebcf8f" d="m3 2 6 3-2 3-5-4zm13 0 4 1-5 6-2-2zM2 16l5-5 2 2-5 6zm12-4 6 4-2 3-5-6z"/><circle cx="11" cy="10" r="2" fill="#af754d"/>'},
  granary: {name:"Granary", group:"Buildings & stages", art:'<path fill="#c69b64" d="M2 10 12 3l10 7-2 2H4z"/><path fill="#7d9580" d="M5 12h14v7H5z"/><path d="M7 19v3m10-3v3M9 14h6v5"/>'},
  dryingFloor: {name:"Drying floor", group:"Buildings & stages", art:'<path fill="#d1aa73" d="m2 12 12-6 8 5-12 7z"/><path d="m5 12 9-4m-5 6 9-5m-8 9v4m10-10v5M4 14v4"/><path stroke="#8d6247" d="m5 10 3-1m2-3 4-2"/>'},
  saltLoft: {name:"Salt loft", group:"Buildings & stages", art:'<path fill="#b87350" d="m2 10 4-4h4V4h5v2h3l4 4z"/><path fill="#79a291" d="M5 11h14v7H5z"/><path d="M7 13h10m-10 2h10M4 19h16m-14 0v3m12-3v3"/>'},
  trestles: {name:"Sail trestles", group:"Buildings & stages", art:'<path fill="#bc996a" d="m2 18 4-10 3 1 4 10-3 1-3-8-2 7zm11-4 3-9 3 1 3 9-3 1-2-6-2 6z"/><path fill="#86a59b" d="m6 8 11-5 2 8-11 5z"/><path d="m5 9 12-6"/>'},
  canvasHall: {name:"Canvas hall", group:"Buildings & stages", art:'<path d="M5 11v10m14-11v9M6 19l12-2"/><path fill="#e5cfa4" d="M2 13 8 4l9-2 5 10-11 4z"/><path fill="#628b80" d="m8 4 3-.6 4 10-3 1z"/><path d="m3 13 2 2 2-1 3 2 2-1m3-1 2 1 2-3"/>'},
  awning: {name:"Market stall", group:"Buildings & stages", art:'<path fill="#ca8c61" d="M3 9l3-5h12l3 5-1 3-3-1-3 1-3-1-3 1-3-1z"/><path d="M5 12v8h14v-8M4 16h16M9 5 8 9m6-4v4"/><path fill="#ebce91" d="M7 16h4v3H7z"/>'},
}
Object.assign(marks,workshopMarks,prints,waterfrontMarks,landingMarks,pilotageMarks,combatMarks,fishMarks,transportMarks,roadsteadMarks,soundingsMarks,farmsteadMarks,pastureMarks,croftMarks,marketRowMarks,countingHouseMarks,exchangeMarks,receivingMarks,inlandHomeMarks,riverHomeMarks,wardHomeMarks,uplandLaneMarks,watersideLaneMarks,uplandCivicMarks,watersideCivicMarks,uplandAssemblyMarks,watersideAssemblyMarks,serviceAssemblyMarks,uplandWorkshopMarks,watersideWorkshopMarks,finishingWorkshopMarks)
Object.assign(marks,castleyardMarks,watchyardMarks,traditionMarks,festivalMarks,recoveryMarks,stormMarks,habitatMarks,wildlifeMarks,reliefMarks,landformMarks,expeditionMarks,frontierMarks,headworksMarks,watercourseMarks,dryRoadMarks,wetRoadMarks,roadTrainMarks,headwaterMarks,extractionMarks,uplandGuildMarks,watersideGuildMarks,finishingGuildMarks)
export const markIds=Object.keys(marks)
export function readEditionMarks(art){
  for(const [id,recipe] of Object.entries(art??{}))if(recipe.kind==='icon'&&!Object.hasOwn(marks,id))marks[id]=importedMark(id,recipe)
}
const fallback='<path fill="#dbceaa" d="m3 10 8-7h8l2 3-1 8-8 8z"/><circle cx="16" cy="7" r="1.5"/><path d="m8 14 5-3"/>'
export function markSvg(id){
  const known=typeof id==='string'&&Object.hasOwn(marks,id)
  return '<svg data-mark="'+(known?id:'unregistered')+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+(known?marks[id].art:fallback)+'</svg>'
}
export const stageMarks={'estate-granary':'granary','estate-packet-mill':'packetMill','reedbank-floor':'dryingFloor','reedbank-loft':'saltLoft','sail-rack':'trestles','sail-hall':'canvasHall'}

// Stock rows keep the quantity and name as text. Marks have no independent tab stop.
export function supplyRow(row,parts){
  const key=JSON.stringify(parts)
  if(row.dataset.supplies===key&&row.childElementCount===parts.length)return
  const cells=parts.map(([mark,text])=>{
    const cell=document.createElement('span')
    cell.className='supply-count'
    if(mark)cell.innerHTML=markSvg(mark)
    cell.append(document.createTextNode(text))
    return cell
  })
  row.replaceChildren(...cells.flatMap((cell,index)=>index?[' · ',cell]:[cell]))
  row.dataset.supplies=key
}

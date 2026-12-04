// Historical pack manifests are retained exactly as released.
const earlierCraft={
  'reed-coracle':'transport','shoal-scow':'transport','outrigger-ferry':'transport',
  'pilot-gig':'utility'
}
const fleetNames={
  combat:'Fictional combat ships',fishing:'Fishing and harvesting boats',transport:'Cargo and passenger transport',
  utility:'Utility and support vessels',harbor:'Harbor and navigation equipment'
}
// Keep the original school of shore studies available. Only twelve distinct functions fill the shore quota.
const shoreQuota=new Set(['spar-buoy','quay-capstan','fog-bell','slipway-cradle','tide-staff','sail-loft-frame',
  'float-stage','mooring-dolphin','sheer-legs','sector-light','chart-house','rescue-station'])
export function navalFleet(model){
  if(model.primaryPack!=='naval-harbors')return {}
  const subfleet=model.subfleet??earlierCraft[model.id]??'harbor'
  if(!Object.hasOwn(fleetNames,subfleet))throw Error('Unknown naval subfleet for '+model.id)
  if(subfleet!=='harbor'&&model.kind!=='vehicle')throw Error('Only vessels count toward '+subfleet)
  return {subfleet,fleetLabel:fleetNames[subfleet],fleetCredit:subfleet!=='harbor'||shoreQuota.has(model.id)}
}

const lowerChannel=[[-2,7],[-1,6],[0,6],[1,6],[2,6]]
export const rainward={
  id:'rainward',name:'The Rainward Weald',
  // Broad upland ridge, with the tidal cut left open between its two banks.
  rows:[{row:4,col:-6,shape:'HHf'},{row:5,col:-7,shape:'fHHff'},
    {row:6,col:-7,shape:'fHHu'},{row:7,col:-7,shape:'ffuf'},{row:7,col:-1,shape:'s'},
    {row:8,col:-6,shape:'fff'},{row:8,col:-2,shape:'ss'},{row:9,col:-6,shape:'fsfsu'},
    {row:10,col:-5,shape:'ffss'},{row:11,col:-4,shape:'ss'}],
  nodes:{loom:{name:'Crownleaf Loomhouse',col:-4,row:6,role:'loom',cycle:3,phase:0},
    plait:{name:'Sedge House',col:-2,row:9,role:'loom',cycle:4,phase:1},
    sill:{name:'The Heron Sill',col:-3,row:7,role:'gauge'},
    bend:{name:'Kingfisher Bend',col:-1,row:7,role:'relay'},
    winch:{name:'Alder Rope Stage',tile:58,offset:[-1.21,.62],elevation:.20,role:'works'}},
  courses:{chute:{name:'Flood chute',stops:['winch'],via:[[[-3,7],...lowerChannel]]},
    carry:{name:'Gravel portage',embark:'sill',stops:['winch'],via:[lowerChannel]},
    seine:{name:'Marsh net boat',stops:['bend','loft'],via:[[[-3,8],[-2,7]],[[-1,6],[0,5],[1,4],[1,3],[1,2],[1,1],[2,0],[3,-1],[4,-1],[5,-1],[6,-1],[7,-1],[8,-1],[9,-1],[9,0]]]},
    meander:{name:'Reed ferries',stops:['bend','winch'],via:[[[-3,8],[-2,7]],[[0,7],[1,7],[2,7],[2,6]]]}}
}
export const highWater=tide=>[6,7,0].includes(tide%8)
export const braidOrders={quick:{name:'Hand lay',cost:1,coils:1,tides:1},double:{name:'Paired lay',cost:2,coils:2,tides:2}}

// A booking is checked at pickup. Both direct passages then take one more tide to Alder.
export const shellStairDry=tide=>tide%8===2||tide%8===3
export function sillPassages(firstBoarding,shellStair=false){
  let dry=firstBoarding,flood=firstBoarding
  while(shellStair ? !shellStairDry(dry) : highWater(dry))dry++
  while(!highWater(flood))flood++
  return {carry:{boards:dry,arrives:dry+1},chute:{boards:flood,arrives:flood+1}}
}
export function portageLimit(job,flood,stores,sedgeDry=null){
  if(job.site!=='loom'){
    if(job.site!=='plait'||sedgeDry==null)return 'Starts at Crownleaf'
    if(!sedgeDry)return 'Shell Stair under water at boarding'
  }
  if(job.coils!==1)return 'One coil per carrier'
  if(flood)return 'Footpath floods at boarding'
  if(stores<1)return 'Needs 1 store for the carrier'
  return ''
}

// One public plot beside the existing Sedge loom. Only new commissions see the fit.
export const sedgePlans={
  wheel:{name:'Twisting wheel',mark:'packetMill',effect:'Paired coils ready one tide earlier'},
  loft:{name:'Drying loft',mark:'saltLoft',effect:'Finished coils keep four tides longer'}
}
export const sedgeCost={stores:2,bast:1}
export function canFitSedge(m,stores){
  return m.sedgeFit===null&&stores>=sedgeCost.stores&&m.fiber.plait>=sedgeCost.bast
}
export function braidDates(site,pattern,fit,tide){
  const ready=tide+braidOrders[pattern].tides-Number(site==='plait'&&fit==='wheel'&&pattern==='double')
  return {ready,expires:ready+(site==='plait'&&fit==='loft'?10:6)}
}

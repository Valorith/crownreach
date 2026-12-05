import {hull,splitHull,plank,spar,hut,canvas,drum} from './shipyard.mjs'

// Fleet craft portray ceremonial and watch duties. None grants a combat order.
function veilScout(b){
  hull(b,[[-.63,.018,.147],[-.41,.099,.118],[.02,.113,.108],[.40,.088,.13],[.66,.012,.23]],'deep','slate')
  for(const x of [-.21,.22])spar(b,[x,.12,0],[x-.05,.36,0],.012,'tar')
  b.hull([-.34,.27].map(x=>[[x,.153,-.084],[x,.357,0],[x,.153,.084]]),'mint')
  spar(b,[.38,.15,0],[.42,.42,0],.011,'wood')
  canvas(b,[[.417,.424,0],[.316,.394,0],[.408,.359,0]],'ochre')
}
function rookTender(b){
  hull(b,[[-.56,.075,.188],[-.39,.19,.153],[.26,.186,.161],[.45,.104,.194],[.58,.025,.241]],'slate','brass')
  for(const z of [-.105,.105])for(const x of [-.31,-.07])spar(b,[x,.17,z],[x,.50,z],.014,'rind')
  for(const z of [-.101,0,.101])plank(b,-.19,.39,z,.26,.023,.046,'wood')
  b.hull([-.352,-.023].map(x=>[[x,.48,-.15],[x,.59,0],[x,.48,.15]]),'brick')
  // Stylised messenger bird on a bow perch.
  spar(b,[.24,.18,0],[.24,.39,0],.017);b.orb([.24,.419,0],[.063,.036,.033],'ink')
  b.orb([.283,.455,0],[.026,.027,.022],'slate')
}
function pennonWing(b){
  splitHull(b,1.18,.083,.145,.163,'slate')
  for(const s of [-1,1]){
    spar(b,[.14,.17,s*.14],[.12,.59,s*.29],.014,'rind')
    canvas(b,[[.12,.591,s*.29],[-.31,.362,s*.226],[.127,.231,s*.156]],s===1?'ochre':'flax')
  }
  plank(b,-.31,.201,0,.20,.039,.27,'mint')
}
function bellWatch(b){
  hull(b,[[-.51,.129,.182],[-.36,.208,.16],[.26,.199,.16],[.43,.147,.19],[.53,.037,.214]],'brick','flax')
  for(const z of [-.131,.131])spar(b,[.09,.17,z],[.09,.59,z],.028,'wood')
  spar(b,[.09,.59,-.169],[.09,.59,.169],.032,'end')
  b.pot([.09,.315,0],[[.102,0],[.103,.022],[.082,.04],[.048,.151],[.016,.187],[0,.192]],'brass',12)
  b.orb([.09,.316,0],[.027,.038,.027],'ink')
  hut(b,-.29,.173,0,.208,.104,.237,'deep','slate')
}
function paradeArk(b){
  hull(b,[[-.64,.041,.24],[-.47,.195,.165],[.22,.203,.153],[.46,.134,.183],[.64,.023,.268]],'deep','brass')
  for(const x of [-.35,.20])for(const z of [-.104,.104])spar(b,[x,.169,z],[x,.47,z],.018,'ochre')
  // Scalloped canopy rises in the centre, with two open balconies.
  b.hull([[-.421,.432],[-.12,.552],[.265,.429]].map(([x,y])=>[[x,y,-.159],[x,y+.047,0],[x,y,.159],[x,y-.028,.159],[x,y-.028,-.159]]),'brick')
  for(const x of [-.33,-.15,.03,.20])for(const z of [-.153,.153])b.orb([x,.402+(1-Math.abs(x+.07)*3)*.067,z],[.022,.042,.022],'flax')
  for(const x of [-.46,.38])plank(b,x,.213,0,.125,.038,.24,'sand')
}
function trapRack(b){
  hull(b,[[-.54,.10,.15],[-.38,.18,.125],[.31,.169,.136],[.53,.032,.217]],'wood','sea')
  for(const z of [-.107,.107])for(const x of [-.37,-.13])spar(b,[x,.14,z],[x,.40,z],.014,'wood')
  for(const y of [.212,.368]){
    plank(b,-.24,y,0,.33,.023,.254,'end')
    for(const z of [-.054,.054]){spar(b,[-.35,y+.053,z],[-.12,y+.053,z],.048,'ochre');b.hoop([-.113,y+.053,z],.034,.007,'rind',[0,Math.PI/2,0])}
  }
}
function weedRake(b){
  splitHull(b,1.12,.082,.122,.173,'kelp')
  for(const z of [-.14,.14])spar(b,[-.14,.19,z],[.52,.30,z],.019,'wood')
  spar(b,[.53,.299,-.245],[.53,.299,.245],.023,'end')
  for(let i=-3;i<=3;i++)spar(b,[.53,.299,i*.069],[.62,.14,i*.069],.012,'brass',.005)
  for(const x of [-.29,-.16])b.orb([x,.212,0],[.10,.072,.11],'leaf')
}
function driftWeir(b){
  hull(b,[[-.63,.025,.185],[-.43,.148,.142],[.19,.162,.137],[.42,.101,.165],[.61,.015,.212]],'sea','sand')
  for(const x of [-.36,.21])spar(b,[x,.146,-.09],[x,.56,-.09],.016,'wood')
  spar(b,[-.39,.56,-.09],[.245,.56,-.09],.013)
  for(let i=0;i<=5;i++){
    const x=-.34+i*.105
    spar(b,[x,.548,-.085],[x+.04,.258,-.083],.008,'mint')
    if(i<5)spar(b,[x,.26,-.081],[x+.14,.548,-.081],.006,'kelp')
    b.orb([x,.555,-.09],[.024,.017,.022],'clay')
  }
  drum(b,.37,.222,0,.047,.143,'flax')
}
function stairFerry(b){
  splitHull(b,1.24,.115,.15,.192,'sea')
  for(let i=0;i<5;i++)plank(b,-.37+i*.092,.172+i*.036,0,.102,.029,.275,'sand')
  for(const z of [-.155,.155]){spar(b,[-.39,.303,z],[.055,.463,z],.013,'wood');spar(b,[.035,.297,z],[.035,.463,z],.011)}
  plank(b,.239,.331,0,.37,.041,.323,'end')
  for(const z of [-.16,.16])spar(b,[.39,.16,z],[.39,.337,z],.019,'rind')
}
function hiveFerry(b){
  hull(b,[[-.60,.062,.19],[-.45,.189,.152],[.22,.191,.157],[.45,.133,.185],[.57,.028,.226]],'rind','ochre')
  for(const [x,z] of [[-.26,-.085],[-.26,.085],[-.062,0],[.143,-.087],[.143,.087]]){
    b.pot([x,.165,z],[[.081,0],[.085,.047],[.075,.098],[.055,.14],[.022,.161],[0,.164]],'ochre',8)
    for(const [y,r] of [[.21,.085],[.253,.075]])b.pot([x,y,z],[[r-.003,0],[r+.004,.004],[r,.009]],'end',8)
  }
  spar(b,[.36,.17,0],[.36,.49,0],.014);canvas(b,[[.36,.49,0],[.22,.424,0],[.36,.395,0]],'snow')
}
export const specialistPieces=[
  ['mist-veil-scout','White Reach','low profile scout canvas ridge',veilScout,'combat'],
  ['rookery-dispatch-boat','Coast','messenger rook roost fleet signals',rookTender,'combat'],
  ['twin-pennon-screen','Ochre March','screen scouts twin outward sails',pennonWing,'combat'],
  ['bronze-bell-watch','Coast','fleet alarm suspended bronze bell',bellWatch,'combat'],
  ['baldachin-muster-ark','Rainward','muster ceremony curved canopy balconies',paradeArk,'combat'],
  ['funnel-trap-skiff','Rainward','fish trap funnel rack',trapRack,'fishing'],
  ['ribbonweed-rake','White Reach','weed harvest rake twin hull',weedRake,'fishing'],
  ['corkline-net-drifter','Coast','drift net cork headrope',driftWeir,'fishing'],
  ['high-quay-stair-ferry','Coast','passenger steps high quay transfer',stairFerry,'transport'],
  ['orchard-hive-ferry','Rainward','beekeeper skep beehive orchard ferry',hiveFerry,'transport']
]

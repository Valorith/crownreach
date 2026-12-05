// Original parcel-scale sections. Channels and walks have actual clear openings.
import {tools} from '../fieldworks-20/terrain-tools.mjs'

const coast='Tern March', desert='Ochre March', rain='Rainward Weald', ice='White Reach'
const beam=(t,a,b,r=.026,ink='wood')=>t.leg(a,b,r,ink,r,8)
const post=(t,x,z,h,r=.04,ink='wood')=>t.leg([x,0,z],[x,h,z],r,ink,r*.91,8)
const shelf=(t,x,y,z,w,d,ink)=>t.box(x,y,z,w,.045,d,ink)
const foot=(t,x,z,r,h,ink='slate')=>t.block(x,0,z,r,h,r*.83,ink)
const curb=(t,x,z,w,d,h,ink)=>t.box(x,h/2,z,w,h,d,ink)
const pipe=(t,points,r,ink)=>points.slice(1).forEach((p,i)=>beam(t,points[i],p,r,ink))
const drum=(t,x,z,r,y,h,ink)=>t.lathe(x,z,[[0,y],[r,y],[r,y+h],[0,y+h]],ink,10)
function bascule(t){
  for(const z of [-.13,.13]){
    foot(t,-.18,z,.11,.17);post(t,-.18,z,.62)
    beam(t,[-.34,.64,z],[.19,.58,z],.033,'rind')
    beam(t,[.19,.58,z],[.24,.39,z],.012,'tar')
  }
  t.box(.036,.29,0,.59,.056,.32,'end',.48)
  t.box(-.31,.59,0,.13,.15,.33,'slate');shelf(t,-.32,.145,0,.22,.36,'wood')
}
function mitre(t){
  for(const side of [-1,1]){
    const end=[side*.35,.18,-.11],tip=[0,.18,.13]
    post(t,end[0],end[2],.42,.06);foot(t,end[0],end[2],.105,.12)
    for(const y of [.075,.15,.225,.30])beam(t,[end[0],y,end[2]],[0,y,.13],.047,'wood')
    beam(t,[end[0],.34,end[2]],tip,.025,'end')
    beam(t,[side*.43,.38,-.19],[side*.18,.38,.01],.032,'tar')
  }
}
function crib(t){
  for(let n=0;n<4;n++){
    const y=.045+n*.062
    if(n%2===0)for(const z of [-.17,.17])beam(t,[-.38,y,z],[.37,y,z],.05,'wood')
    else for(const x of [-.29,0,.29])beam(t,[x,y,-.24],[x,y,.24],.052,'rind')
  }
  for(const [x,z,r,h] of [[-.21,0,.14,.25],[.01,-.045,.15,.31],[.21,.04,.14,.26],[-.08,.10,.09,.235]])t.block(x,0,z,r,h,r*.8,'slate',x)
}
function fishway(t){
  shelf(t,0,.028,0,.86,.45,'sea')
  for(const z of [-.23,.23])curb(t,0,z,.89,.046,.16,'slate')
  for(let i=0;i<4;i++)t.box(-.29+i*.19,.095,i%2?.065:-.065,.048,.14,.32,'sand',0,i%2?.28:-.28)
}
function screw(t){
  const start=[-.30,.135,0],end=[.30,.445,0]
  beam(t,start,end,.06,'wood')
  // A continuous clay flight winds around the central spindle.
  const row=(a,f)=>[.06,.107,.107,.06].map((radius,i)=>{
    const offset=i>1?.026:0
    return [-.30+f*.60-.46*radius*Math.sin(a)+offset,.135+f*.31+.89*radius*Math.sin(a),radius*Math.cos(a)]
  })
  const coils=[]
  for(let i=0;i<=33;i++){
    const f=i/33;coils.push(row(f*Math.PI*5.6,f))
  }
  t.hull(coils,'clay')
  foot(t,-.31,0,.12,.13)
  for(const z of [-.13,.13])beam(t,[.32,0,z],[.30,.45,0],.035)
  beam(t,end,[.4,.50,0],.024,'brass');beam(t,[.4,.50,0],[.40,.50,.12],.022,'wood')
}
function caisson(t){
  // Open end lets the gallery show the excavated cell and internal spreaders.
  for(const x of [-.27,.27])for(let i=0;i<5;i++)post(t,x,-.19+i*.085,.34+(i%3)*.035,.057,'end')
  for(let i=0;i<5;i++)post(t,-.20+i*.10,-.205,.34,.061,'wood')
  for(const z of [-.13,.095])beam(t,[-.27,.23,z],[.27,.23,z],.031,'rind')
  for(const x of [-.27,.27])beam(t,[x,.15,-.26],[x,.15,.24],.032,'tar')
}
function tideWell(t){
  t.lathe(-.07,0,[[.16,0],[.18,.05],[.105,.10],[.105,.43],[.15,.45],[.14,.48],[.083,.48],[.083,.12]],'sea',10)
  pipe(t,[[.22,.05,0],[.22,.23,0],[-.01,.23,0]],.046,'brass')
  post(t,-.07,0,.60,.018,'end');t.box(-.025,.60,0,.13,.044,.046,'flax')
  for(const y of [.14,.22,.30,.38])t.box(-.065,y,.102,.08,.014,.013,'flax')
}
function fogNet(t){
  for(const x of [-.33,.33]){post(t,x,0,.64,.034,'rind');beam(t,[x,.55,0],[x*1.21,0,.155],.015,'flax')}
  const strand=(x,y)=>[x,y,.07*(1-(x/.33)**2)]
  for(let i=0;i<7;i++){let x=-.305+i*.10;beam(t,strand(x,.22),strand(x,.54),.013,'mint')}
  for(const y of [.23,.33,.43,.53])pipe(t,[strand(-.33,y),strand(0,y-.025),strand(.33,y)],.014,'sea')
  t.sheet([[-.37,.18],[.32,.11],[.32,.16],[-.37,.23]],-.01,.12,'clay')
  drum(t,.31,.045,.075,0,.09,'sand')
}
function aqueduct(t){
  t.sheet([[-.44,0],[-.44,.46],[.44,.46],[.44,0],[.32,0],[.31,.21],[.24,.30],[.14,.31],[.07,.23],[.06,0],[-.06,0],[-.07,.23],[-.14,.31],[-.24,.30],[-.31,.21],[-.32,0]],-.09,.18,'clay')
  for(const z of [-.095,.095])t.box(0,.48,z,.92,.08,.047,'sand')
  shelf(t,0,.454,0,.88,.14,'sea')
}
function wheel(t){
  t.wheel(0,.31,0,.254,'wood')
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,x=.25*Math.cos(a),y=.31+.25*Math.sin(a)
    t.lathe(x,.045,[[.029,y-.038],[.051,y-.018],[.051,y+.027],[.042,y+.048],[.028,y+.048],[.026,y+.017]],'clay',8)
  }
  beam(t,[0,.31,-.16],[0,.31,.16],.037,'brass')
  for(const z of [-.14,.14])for(const x of [-.145,.145])beam(t,[x,0,z],[0,.32,z],.035)
  shelf(t,.24,.50,-.105,.30,.09,'sand')
}
function pipeBed(t){
  for(const x of [-.25,.025,.30]){
    t.leg([x-.115,.145,0],[x+.115,.145,0],.112,'clay',.102,10)
    t.leg([x-.14,.145,0],[x-.09,.145,0],.13,'sand',.13,10)
    foot(t,x,0,.15,.115,'ochre')
  }
  t.leg([.417,.145,0],[.420,.145,0],.082,'rind',.082,10)
}
function sill(t){
  // Crescent bund follows the contour; a low stone notch is the overflow.
  for(let i=0;i<7;i++){
    const f=(i-3)/3,x=f*.35,z=.18*(1-f*f)
    t.block(x,0,z,.096,i===3?.073:.13+.055*Math.abs(f),.11,'sand',f)
  }
  for(const z of [-.08,.03])foot(t,0,z,.063,.045,'slate')
}
function corbel(t){
  for(const s of [-1,1]){
    curb(t,s*.32,0,.22,.34,.13,'brick')
    for(let i=0;i<3;i++)t.box(s*(.29-.049*i),.163+i*.066,0,.246,.067,.31,'sand')
  }
  shelf(t,0,.341,0,.47,.28,'clay')
}
function settling(t){
  t.lathe(-.075,0,[[.245,0],[.255,.12],[.228,.26],[.193,.26],[.155,.065],[0,.065]],'clay',12)
  t.sheet([[-.065,.18],[.10,.17],[.41,.10],[.41,.14],[-.065,.236]],-.037,.09,'sand')
  t.box(-.12,.18,0,.042,.17,.36,'sea',0,.31)
}
function flush(t){
  for(const z of [-.12,.12]){post(t,-.035,z,.37,.038);foot(t,-.035,z,.08,.055)}
  beam(t,[-.29,.43,0],[.27,.24,0],.067,'leaf')
  beam(t,[-.31,.43,0],[-.26,.42,0],.083,'end')
  beam(t,[-.035,.365,-.15],[-.035,.365,.15],.027,'rind')
  foot(t,.31,0,.12,.11,'slate');post(t,-.34,-.10,.54,.038,'kelp')
}
function conduit(t){
  for(const x of [-.29,.29]){beam(t,[x,0,-.12],[x,.29,.07],.03);beam(t,[x,0,.13],[x,.29,-.06],.03)}
  for(const z of [-.045,.045]){
    beam(t,[-.42,.28,z],[.40,.245,z],.045,'kelp')
    for(const x of [-.29,0,.29])beam(t,[x,.26-.04*x,z],[x+.026,.259-.04*x,z],.053,'flax')
  }
  beam(t,[.20,.255,.045],[.32,.16,.19],.035,'leaf')
}
function pontoon(t){
  for(const x of [-.265,.26]){
    t.lathe(x,0,[[.105,0],[.15,.05],[.153,.095],[.110,.14],[0,.14]],'sea')
    t.box(x,.148,0,.108,.047,.35,'wood')
  }
  for(let i=0;i<7;i++)shelf(t,-.35+i*.115,.186,0,.10,.29,i%3?'end':'wood')
  for(const x of [-.37,.36])post(t,x,-.12,.37,.019)
  pipe(t,[[-.37,.36,-.12],[0,.30,-.12],[.36,.36,-.12]],.014,'flax')
}
function mattress(t){
  for(let i=0;i<5;i++)beam(t,[-.33,.063,-.17+i*.083],[.34,.074,-.155+i*.083],.045,'wood')
  for(const x of [-.24,0,.23])beam(t,[x,.113,-.23],[x,.113,.22],.022,'flax')
  for(const x of [-.238,.025,.218]){post(t,x,-.14,.205,.024,'kelp');t.stalk(x,-.14,.28,x*.15)}
}
function ladder(t){
  const p=(x,y)=>[x,y,.18-y*.36]
  for(const x of [-.11,.11])beam(t,p(x,.01),p(x,.58),.027,'wood')
  for(let i=1;i<=5;i++)beam(t,p(-.11,i*.091),p(.11,i*.091),.021,'end')
  shelf(t,0,.51,-.115,.38,.29,'leaf')
  for(const x of [-.135,.135])post(t,x,-.215,.55,.031,'rind')
}
function sandbag(t){
  for(let k=0;k<3;k++)for(let i=0;i<4-k;i++){
    const x=(i-(3-k)/2)*.19
    const z=.052*k+.48*x*x,y=.057+k*.088
    t.sack([x,y,z],[.121,.062,.114],k%2?'flax':'sand',[0,.16*(i%2),.07])
    beam(t,[x+.094,y+.013,z+.058],[x+.132,y+.031,z+.060],.025,'rind')
  }
  t.box(0,.27,.11,.25,.038,.14,'kelp',0,.12)
}
function spoon(t){
  // Lash a single side scoop to the bank post, the intake lip facing upstream.
  post(t,-.19,.03,.52,.05,'rind')
  beam(t,[-.32,.10,.05],[.19,.45,.04],.038,'end')
  t.lathe(.20,.04,[[.043,.38],[.115,.45],[.132,.50],[.103,.50],[.045,.426],[0,.426]],'sea',9)
  t.box(-.29,.13,.05,.105,.16,.12,'slate',.45)
  for(const y of [.285,.32])drum(t,-.19,.03,.062,y,.02,'flax')
}
function gallery(t){
  shelf(t,0,.085,0,.83,.315,'wood')
  for(const x of [-.34,0,.34]){post(t,x,-.145,.44,.025);post(t,x,.145,.29,.025)}
  for(const x of [-.30,-.10,.10,.30])
    t.plank([x,.374,0],[.198,.046,.48],'snow',[.414,0,0])
  beam(t,[-.42,.266,.21],[.42,.266,.21],.026,'wood')
  beam(t,[-.40,.39,-.15],[.4,.39,-.15],.03,'slate')
}
function tower(t){
  for(const x of [-.115,.115])for(const z of [-.115,.115])beam(t,[x*1.35,0,z*1.35],[x,.35,z],.027,'rind')
  t.lathe(0,0,[[.164,.32],[.194,.38],[.20,.63],[.205,.65],[.09,.72],[0,.735]],'sea',10)
  for(const y of [.4,.59])drum(t,0,0,.201,y,.023,'ice')
  pipe(t,[[.15,.37,0],[.26,.32,0],[.26,.10,0]],.027,'slate')
}
function iceHatch(t){
  for(const z of [-.145,.145])t.box(0,.07,z,.58,.13,.075,'slate')
  for(const x of [-.255,.255])t.box(x,.07,0,.073,.13,.28,'slate')
  t.box(-.11,.216,0,.31,.045,.31,'sea',-.66)
  beam(t,[.013,.127,-.16],[.013,.127,.16],.022,'brass')
  t.box(-.15,.255,.004,.057,.055,.10,'snow',-.67)
}
function avalanche(t){
  for(const x of [-.28,.24]){
    beam(t,[x,0,-.22],[x,.45,-.03],.052,'slate');beam(t,[x,0,.21],[x,.36,-.08],.042,'wood')
  }
  for(let i=0;i<4;i++)beam(t,[-.41,.11+i*.096,-.174+i*.04],[.40,.11+i*.096,-.174+i*.04],.041,i===3?'snow':'end')
}
function stepping(t){
  for(const [x,z,h,r] of [[-.35,.065,.105,.13],[-.14,-.055,.17,.13],[.073,.025,.21,.13],[.29,-.09,.14,.135]]){
    t.block(x,0,z,r,h,r*.84,'slate',x);t.block(x,h-.008,z,r*.96,.025,r*.82,'ice',x)
  }
}
function beacon(t){
  foot(t,0,0,.18,.09)
  const tri=[[0,-.14],[.14,.09],[-.14,.09]]
  for(const [x,z] of tri)beam(t,[x,.035,z],[0,.53,0],.04,'wood')
  t.sheet([[-.16,.55],[0,.70],[.16,.55],[0,.48]],-.032,.064,'ochre')
  t.box(0,.56,.036,.14,.034,.016,'tar')
}
function drain(t){
  for(const z of [-.14,.14])t.sheet([[-.40,.03],[-.33,.17],[.17,.25],[.39,.31],[.39,.17],[.10,.105],[-.34,0]],z-.035,.07,'slate')
  for(const x of [-.29,-.12,.05,.22])t.box(x,.12+(x+.30)*.20,0,.088,.047,.27,'snow',.19)
  for(const x of [-.25,.26])foot(t,x,0,.138,x<0?.068:.172)
}
export const pieces=[
 ['balance-beam-footbridge',coast,'structure','bascule span balance counterweight',bascule],
 ['mitre-lock-leaves',coast,'structure','paired lock gate headworks',mitre],
 ['ballasted-sea-crib',coast,'structure','revetment crib ballast stone',crib],
 ['baffle-fish-pass',coast,'structure','fish passage pool baffles',fishway],
 ['estuary-drainage-screw',coast,'structure','drainage lift screw',screw],
 ['sheet-pile-cofferdam',coast,'structure','excavation dry cell braced',caisson],
 ['stilling-tube-gauge',coast,'prop','gauge tide stilling well',tideWell],
 ['dew-mesh-trap',desert,'structure','fog dew collection mesh',fogNet],
 ['twin-arch-watercourse',desert,'structure','aqueduct arches raised channel',aqueduct],
 ['jug-rim-noria',desert,'structure','irrigation lift wheel pots',wheel],
 ['collared-tile-main',desert,'structure','clay pipeline trench conduit',pipeBed],
 ['crescent-runoff-bund',desert,'scenery','contour runoff notch diversion',sill],
 ['wadi-corbel-walk',desert,'structure','cantilever masonry crossing',corbel],
 ['silt-decant-bowl',desert,'prop','clarifier separator settling skimmer',settling],
 ['tipping-flush-bamboo',rain,'prop','scour flush tipping rocker',flush],
 ['lashed-twin-main',rain,'structure','culm conduit branch pipe',conduit],
 ['twin-float-boardwalk',rain,'structure','pontoon crossing drums',pontoon],
 ['living-fascine-mat',rain,'scenery','bank roots bank protection willow',mattress],
 ['high-water-refuge-step',rain,'structure','ladder refuge flood landing',ladder],
 ['woven-sack-breach-plug',rain,'structure','temporary flood control sandbags',sandbag],
 ['bank-dipping-sweep',rain,'prop','counterpoise scoop lift intake',spoon],
 ['snow-shed-crossing',ice,'structure','covered crossing avalanche roof',gallery],
 ['raised-thaw-tank',ice,'structure','raised tank storage gravity',tower],
 ['insulated-intake-hatch',ice,'prop','inspection ice intake lid',iceHatch],
 ['snow-load-deflector',ice,'structure','snow retention inclined barrier',avalanche],
 ['moraine-paver-ford',ice,'scenery','stepping stones ford crossing',stepping],
 ['winter-ford-tripod',ice,'prop','crossing survey alignment beacon',beacon],
 ['slotted-thaw-gutter',ice,'structure','deck drain grate thaw gutter',drain],
].map(([id,region,kind,tags,build])=>[id,region,kind,tags,bench=>build({...tools(bench),hull:bench.hull.bind(bench),sack:bench.orb.bind(bench),plank:bench.box.bind(bench)})])

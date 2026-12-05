// Original parcel-scale silhouettes. X is across the front and Y is vertical.
import {tools} from '../fieldworks-20/terrain-tools.mjs'

const coast='Tern March', sand='Ochre March', marsh='Rainward Weald', ice='White Reach'
const beam=(b,a,c,r=.025,ink='wood',tip=r)=>b.rod(a,c,r,ink,tip,8)
const upright=(b,x,z,h,r=.03,ink='wood')=>beam(b,[x,0,z],[x,h,z],r,ink)
const plank=(b,x,y,z,w,h,d,ink,rot=[0,0,0])=>b.box([x,y,z],[w,h,d],ink,rot,.006)
const ring=(b,x,y,z,r,t,ink,rot)=>b.hoop([x,y,z],r,t,ink,rot)
const flat=[Math.PI/2,0,0]
function tripod(b,h,r,ink='wood'){
  for(const [x,z] of [[-.88,.5],[.88,.5],[0,-1]])beam(b,[x*r,0,z*r],[0,h,0],.028,ink)
}
function bench(b,x,z,w,ink='end'){
  for(const dx of [-w*.34,w*.34])upright(b,x+dx,z,.14,.038)
  plank(b,x,.16,z,w,.045,.15,ink)
}
function drum(b,x,z,y,r,h,ink){b.pot([x,y,z],[[r*.84,0],[r,h*.18],[r,h*.85],[r*.85,h]],ink,10)}
function face(b,pts,z,d,ink){tools(b).sheet(pts,z,d,ink)}
export const pieces=[
 ['coast-mapping-wheel',coast,'prop','survey paced distance counter',(b)=>{
   tools(b).wheel(-.09,.21,.06,.2,'sea')
   beam(b,[-.09,.21,.01],[.26,.55,-.04],.032);beam(b,[.19,.51,-.04],[.30,.53,.03],.026,'end')
   beam(b,[.10,0,-.16],[.04,.34,0],.022);plank(b,.12,.40,-.006,.105,.07,.08,'brass')
 }],
 ['sealed-letter-tree',coast,'prop','envoys message tubes exchange',(b)=>{
   b.pot([0,0,0],[[.18,0],[.15,.055],[.06,.10],[.05,.50]],'wood',7)
   for(const [x,y,z] of [[-.18,.33,.02],[.16,.45,0],[.01,.57,-.09]]){
     beam(b,[0,y-.16,0],[x,y,z],.028)
     beam(b,[x-.055,y-.018,z],[x+.05,y+.077,z],.055,'flax');b.orb([x,y+.013,z+.045],[.029,.028,.012],'brick')
   }
 }],
 ['headland-observation-chair',coast,'structure','headland observer high seat',(b)=>{
   for(const x of [-.14,.14])for(const z of [-.13,.14])beam(b,[x*1.45,0,z*1.4],[x,.49,z],.027)
   plank(b,0,.48,0,.41,.055,.36,'sea');plank(b,0,.61,-.15,.40,.23,.046,'end')
   for(const x of [-.16,.16])beam(b,[x,.49,.14],[x,.01,.34],.021)
   for(let i=0;i<3;i++)beam(b,[-.16,.11+i*.13,.30-i*.052],[.16,.11+i*.13,.30-i*.052],.019,'end')
 }],
 ['folding-quadrant',coast,'prop','survey plumb graduated quadrant',(b)=>{
   const arc=[[-.235,.42],[-.235,.09],[-.105,.112],[.011,.186],[.077,.294],[.095,.42]]
   face(b,arc,-.035,.07,'brass');beam(b,[-.27,.44,0],[.16,.44,0],.033,'tar')
   beam(b,[-.21,.42,.05],[-.21,.13,.05],.009,'flax');b.orb([-.21,.118,.05],[.031,.042,.026],'slate')
   plank(b,-.06,.044,0,.42,.06,.22,'wood');beam(b,[-.06,.05,0],[-.06,.27,0],.038)
 }],
 ['parley-circle',coast,'scenery','negotiation equal seats tide stone',(b)=>{
   for(let i=0;i<5;i++){const a=i*2*Math.PI/5;tools(b).block(.25*Math.cos(a),0,.25*Math.sin(a),.106,.14,.086,'slate',a)}
   b.pot([0,0,0],[[.07,0],[.085,.10],[.144,.14],[.14,.17]],'sand',10)
   ring(b,0,.18,0,.068,.014,'sea',flat)
 }],
 ['sealed-chart-quiver',coast,'prop','map rolls oilskin portfolio',(b)=>{
   for(const [x,z,h] of [[-.095,.07,.32],[.08,.07,.40],[0,-.08,.52]]){
     drum(b,x,z,0,.084,h,'sea');drum(b,x,z,h,.087,.035,'end')
     ring(b,x,h*.56,z,.086,.013,'flax',flat)
   }
   beam(b,[-.13,.25,0],[0,.47,-.03],.022,'rind');beam(b,[0,.47,-.03],[.13,.24,0],.022,'rind')
 }],
 ['flotsam-drift-study',coast,'prop','drift experiment floats sampling shore',(b)=>{
   for(const x of [-.20,.20])for(const z of [-.10,.10])upright(b,x,z,.16)
   plank(b,0,.18,0,.58,.046,.31,'wood')
   for(const [x,z,h] of [[-.16,.04,.33],[.01,-.04,.43],[.16,.04,.36]]){
     b.orb([x,.24,z],[.068,.068,.068],'brass');beam(b,[x,.235,z],[x,h,z],.012,'rind')
     face(b,[[x,h-.055],[x+.09,h-.034],[x,h+.012]],z,.016,'sea')
   }
 }],
 ['sworn-witness-desk',coast,'structure','compact witness sealing pledge',(b)=>{
   bench(b,-.19,.12,.23)
   for(const x of [.035,.26])upright(b,x,-.07,.32,.046)
   plank(b,.15,.33,-.07,.45,.055,.28,'wood');plank(b,.10,.368,-.08,.20,.013,.18,'flax')
   drum(b,.25,-.03,.36,.045,.045,'brick');beam(b,[.25,.397,-.03],[.25,.49,-.03],.024,'brass')
 }],
 ['dune-gradient-frame',sand,'prop','survey grade plummet A frame',(b)=>{
   for(const x of [-.27,.27])beam(b,[x,0,.015],[0,.61,0],.037,'rind')
   beam(b,[-.18,.225,.02],[.18,.225,.02],.029,'end')
   beam(b,[0,.55,.04],[0,.20,.04],.01,'flax');b.orb([0,.18,.04],[.038,.056,.03],'brass')
   for(const x of [-.27,.27])plank(b,x,.022,0,.11,.04,.17,'sand')
 }],
 ['salt-pan-scale-map',sand,'prop','relief mapping tactile dunes contour',(b)=>{
   plank(b,0,.045,0,.66,.09,.46,'rind')
   for(const [x,z,w,h] of [[-.16,-.06,.15,.13],[.13,-.07,.13,.09],[.06,.12,.105,.065]]){
     tools(b).block(x,.087,z,w,h,w*.72,'sand');tools(b).block(x,.087+h,z,w*.62,h*.6,w*.45,'clay')
   }
   beam(b,[-.26,.10,.16],[-.14,.12,.08],.013,'sea')
 }],
 ['caravan-guest-arch',sand,'structure','hospitality shade gateway tassels',(b)=>{
   for(const x of [-.26,.26]){tools(b).block(x,0,0,.113,.15,.13,'clay');upright(b,x,0,.56,.033,'rind')}
   face(b,[[-.32,.58],[0,.66],[.31,.58],[.29,.44],[.16,.49],[0,.45],[-.17,.50],[-.30,.44]],-.065,.15,'ochre')
   for(const x of [-.23,.23]){beam(b,[x,.49,.081],[x,.35,.081],.012,'flax');b.orb([x,.34,.081],[.022,.034,.019],'sea')}
 }],
 ['wadi-tracing-sledge',sand,'prop','field survey marking runner',(b)=>{
   for(const x of [-.14,.14]){beam(b,[x,.04,-.22],[x,.04,.17],.031,'rind');beam(b,[x,.04,.17],[x,.12,.26],.031,'rind')}
   plank(b,0,.11,-.04,.36,.048,.31,'wood')
   for(const x of [-.13,.13])beam(b,[x,.13,-.13],[0,.36,.13],.023)
   beam(b,[0,.36,.13],[0,.10,.29],.021,'brass');drum(b,0,-.10,.14,.072,.104,'clay')
 }],
 ['echo-bowl-station',sand,'prop','acoustic observation canyon listening',(b)=>{
   tripod(b,.27,.23);b.pot([0,.25,0],[[.046,0],[.064,.06],[.14,.10],[.241,.22],[.226,.23],[.135,.12],[.054,.08]],'clay',12)
   beam(b,[.06,.295,0],[.23,.275,.095],.029,'brass')
 }],
 ['desert-interpreter',sand,'unit','envoy translation tablet gesture',(b)=>{
   tools(b).worker(-.04,0,1,'ochre');plank(b,.13,.29,.065,.17,.2,.04,'clay',[0,-.26,-.10])
   beam(b,[.02,.31,0],[.15,.24,.085],.032,'ochre');beam(b,[-.12,.31,0],[-.22,.408,.085],.032,'ochre')
   b.orb([-.225,.42,.085],[.035,.041,.03],'skin');plank(b,.13,.32,.092,.10,.012,.013,'flax')
 }],
 ['star-sleeping-platform',sand,'structure','expedition stargazing recliner wind mat',(b)=>{
   for(const x of [-.24,.24]){upright(b,x,-.13,.11);upright(b,x,.13,.11)}
   plank(b,0,.13,0,.64,.05,.34,'wood');plank(b,-.06,.17,0,.42,.035,.29,'clay')
   plank(b,.204,.235,0,.20,.054,.30,'flax',[0,0,.58]);beam(b,[-.29,.21,-.13],[-.29,.21,.13],.05,'sea')
 }],
 ['oasis-depth-bobbin',sand,'prop','water prospect sounding frame reel',(b)=>{
   for(const x of [-.145,.145]){upright(b,x,0,.38,.028);plank(b,x,.023,0,.09,.047,.27,'rind')}
   beam(b,[-.21,.355,0],[.22,.355,0],.026,'brass')
   beam(b,[-.10,.355,0],[.10,.355,0],.078,'flax')
   for(const x of [-.11,.11])beam(b,[x-.012,.355,0],[x+.012,.355,0],.115,'wood')
   beam(b,[.04,.35,.075],[.04,.11,.075],.01,'flax');b.orb([.04,.085,.075],[.045,.065,.04],'slate')
 }],
 ['rain-story-screen',marsh,'structure','diplomacy pictograph folding panels',(b)=>{
   for(const [x,z,a] of [[-.215,.025,-.48],[0,-.035,0],[.215,.025,.48]]){
     plank(b,x,.257,z,.235,.47,.04,'flax',[0,a,0]);upright(b,x-.09,z+.028,.54,.019,'kelp')
     b.orb([x,.31,z+.035],[.061,.082,.018],'sea');plank(b,x,.18,z+.038,.09,.027,.018,'ochre')
   }
 }],
 ['reed-moth-sheet',marsh,'prop','nocturnal specimen lamp field study',(b)=>{
   for(const x of [-.25,.25])upright(b,x,-.045,.53,.022,'kelp')
   face(b,[[-.23,.50],[0,.465],[.23,.50],[.20,.135],[-.19,.15]],-.046,.02,'flax')
   drum(b,0,.13,0,.078,.075,'tar');b.orb([0,.14,.13],[.052,.077,.054],'brass')
   ring(b,0,.161,.13,.072,.012,'tar')
 }],
 ['mangrove-sample-coracle',marsh,'prop','expedition bank sampling basket boat',(b)=>{
   b.pot([0,0,0],[[.19,0],[.31,.07],[.345,.18],[.305,.18],[.235,.076],[.16,.045]],'rind',12)
   plank(b,0,.17,-.05,.55,.035,.095,'end')
   for(const x of [-.09,.028,.14])drum(b,x,-.05,.19,.042,.086,'ice')
   beam(b,[-.27,.19,.10],[.27,.22,.18],.016,'kelp')
 }],
 ['forest-distance-chain',marsh,'unit','chain surveyor forest transect',(b)=>{
   tools(b).worker(-.12,0,1,'leaf')
   beam(b,[-.07,.31,.01],[.07,.34,.08],.028,'leaf')
   for(const [x,y] of [[.08,.30],[.12,.22],[.16,.14],[.22,.075]])ring(b,x,y,.08,.049,.012,'brass',[0,x*3,.36])
   beam(b,[-.20,.31,0],[-.265,.25,.08],.027,'leaf');upright(b,-.26,.085,.53,.014,'flax')
 }],
 ['backwater-letter-float',marsh,'prop','expedition floating message cache',(b)=>{
   for(let i=0;i<5;i++)beam(b,[-.25,.03,-.12+.06*i],[.25,.035,-.12+.06*i],.038,'kelp')
   drum(b,-.02,0,.076,.13,.20,'clay')
   b.pot([-.02,.275,0],[[.14,0],[.09,.044],[.034,.057]],'flax',8)
   upright(b,.19,-.07,.44,.015,'wood');face(b,[[.19,.44],[.31,.414],[.27,.36],[.19,.366]],-.07,.012,'sea')
 }],
 ['canopy-height-gauge',marsh,'prop','survey canopy vertical scale',(b)=>{
   for(const x of [-.11,.11])beam(b,[x,0,.13],[0,.39,-.04],.024,'kelp')
   beam(b,[0,0,-.09],[0,.71,-.09],.029,'end')
   for(let i=0;i<5;i++)beam(b,[0,.25+i*.084,-.09],[i%2?.103:.165,.25+i*.084,-.09],.015,'flax')
   beam(b,[-.19,.63,-.09],[.19,.63,-.09],.022,'kelp')
 }],
 ['envoy-gong-tree',marsh,'prop','arrival courtesy resonant wood slit drum',(b)=>{
   for(const x of [-.18,.18])upright(b,x,0,.43,.032,'kelp')
   beam(b,[-.23,.43,0],[.23,.43,0],.035)
   for(const x of [-.13,.13])beam(b,[x,.42,0],[x,.32,0],.014,'flax')
   beam(b,[-.19,.245,0],[.19,.245,0],.076,'end')
   plank(b,0,.26,.072,.26,.021,.014,'tar')
   beam(b,[.20,.39,.02],[.24,.17,.095],.016,'rind');b.orb([.24,.16,.095],[.037,.04,.033],'rind')
 }],
 ['snow-blind-hood',ice,'structure','sky observer wind hood open chair',(b)=>{
   for(const z of [-.17,.12])face(b,[[-.26,.06],[-.24,.35],[-.12,.51],[.21,.53],[.255,.46],[-.055,.41],[-.12,.28],[-.13,.05]],z,.038,'ice')
   plank(b,.036,.50,0,.36,.043,.34,'slate',[0,0,.06]);plank(b,-.185,.23,0,.05,.32,.32,'ice',[0,0,-.24])
   bench(b,.035,.025,.24)
 }],
 ['ice-lead-sampling-net',ice,'prop','under ice plankton sampling cone',(b)=>{
   tripod(b,.62,.25,'slate');ring(b,0,.345,0,.142,.015,'brass',flat)
   for(let i=0;i<8;i++){const a=i*Math.PI/4;beam(b,[.14*Math.cos(a),.345,.14*Math.sin(a)],[0,.10,0],.009,'flax')}
   for(const h of [.17,.24,.30])ring(b,0,h,0,(h-.10)*.57,.009,'sea',flat)
   drum(b,0,0,.043,.037,.072,'ice');beam(b,[0,.62,0],[0,.35,0],.012,'flax')
 }],
 ['winter-treaty-pair',ice,'scenery','boundary handshake split witness stones',(b)=>{
   face(b,[[-.28,0],[-.26,.32],[-.20,.41],[-.08,.42],[-.08,.30],[.045,.30],[.045,.22],[-.08,.22],[-.08,0]],-.08,.16,'slate')
   face(b,[[.0,0],[.0,.18],[.10,.18],[.10,.35],[-.026,.35],[-.026,.48],[.11,.55],[.22,.53],[.26,0]],-.09,.16,'ice')
   for(const x of [-.18,.16])ring(b,x,.14,.087,.04,.015,'brass')
 }],
 ['spindrift-vane',ice,'prop','wind direction expedition sock',(b)=>{
   for(const x of [-.17,.17])beam(b,[x,0,.09],[0,.31,0],.025,'slate')
   upright(b,0,0,.59,.025,'tar')
   beam(b,[-.09,.55,0],[.23,.48,.035],.112,'sea',.044)
   beam(b,[.23,.48,.035],[.32,.40,.045],.044,'flax',.021)
   ring(b,-.09,.55,0,.112,.013,'brass',[0,Math.PI/2,0])
 }],
 ['glacier-rubbing-station',ice,'prop','expedition tracing exposed striations',(b)=>{
   tools(b).block(0,0,0,.30,.15,.20,'slate',.4)
   plank(b,.015,.166,0,.34,.018,.19,'flax')
   for(const x of [-.17,.195])beam(b,[x,.18,-.11],[x,.18,.11],.027,'end')
   for(const x of [-.10,-.035,.04])beam(b,[x,.179,-.054],[x+.063,.179,.073],.007,'slate')
   b.orb([-.22,.12,.10],[.039,.03,.04],'tar')
 }],
 ['field-compass-sledge',ice,'prop','expedition navigation compass rose',(b)=>{
   for(const x of [-.13,.13])beam(b,[x,.03,-.19],[x,.06,.18],.029,'rind')
   drum(b,0,0,.07,.188,.09,'end');b.pot([0,.155,0],[[.169,0],[.15,.023],[0,.023]],'flax',12)
   plank(b,0,.19,0,.042,.021,.26,'sea',[0,.68,0])
   ring(b,0,.293,-.111,.137,.022,'brass',[.19,0,0]);beam(b,[0,.05,.18],[0,.085,.33],.02,'flax')
 }],
 ['firn-rope-surveyor',ice,'unit','crevasse survey coil probe',(b)=>{
   tools(b).worker(.034,0,-1,'slate')
   for(let i=0;i<3;i++)ring(b,.124,.249,.066+i*.023,.087,.016,'flax')
   beam(b,[-.048,.32,.02],[-.117,.30,.115],.029,'slate');beam(b,[-.20,0,.20],[-.09,.48,.086],.014,'brass')
   beam(b,[.09,.32,.01],[.13,.27,.103],.032,'slate')
 }],
]

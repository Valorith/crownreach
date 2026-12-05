import {tools} from '../fieldworks-20/terrain-tools.mjs'
import {drawMooringSight} from '../../world/mooring-sight.js'

const coast='Tern March', sand='Ochre March', fen='Rainward Weald', snow='White Reach'
const rod=(b,a,c,r=.023,ink='wood')=>b.rod(a,c,r,ink,r,8)
const panel=(b,p,size,ink,rot=[0,0,0])=>b.box(p,size,ink,rot,.007)
const peg=(b,x,z,h,r=.032,ink='wood')=>rod(b,[x,0,z],[x,h,z],r,ink)
const stool=(b,x,z,h=.15)=>{peg(b,x,z,h,.052);panel(b,[x,h,z],[.16,.037,.15],'end')}
function mooring(b){drawMooringSight((a,c,r,ink)=>rod(b,a,c,r,ink))}
function chartist(b){
  tools(b).worker(-.17,.07,1,'sea')
  for(const x of [.035,.27])for(const z of [-.19,.12])peg(b,x,z,.25,.022)
  panel(b,[.15,.27,-.03],[.34,.038,.36],'end')
  panel(b,[.16,.296,-.04],[.23,.012,.27],'flax',[0,.18,0])
  rod(b,[-.20,.32,.075],[.05,.31,.05],.025,'sea')
  rod(b,[-.11,.33,-.01],[-.012,.272,.07],.028,'sea')
  rod(b,[.075,.307,.10],[.20,.307,-.12],.013,'brass')
}
function parley(b){
  for(const x of [-.3,.3])peg(b,x,0,.49)
  for(const s of [-1,1])panel(b,[0,.45,s*.115],[.73,.034,.285],s<0?'mint':'flax',[s*.44,0,0])
  for(const x of [-.19,.19])stool(b,x,0)
  rod(b,[-.30,.50,0],[.30,.50,0],.024,'sea')
  for(const x of [-.285,.285]){
    rod(b,[x,.394,.235],[x*1.34,0,.31],.011,'flax');peg(b,x*1.34,.31,.049,.019)
  }
}
function soundingChest(b){
  panel(b,[0,.105,.03],[.55,.20,.29],'wood')
  panel(b,[0,.265,-.112],[.55,.24,.033],'end',[-.22,0,0])
  for(let i=0;i<4;i++)b.hoop([-.14,.215+i*.021,.02],.075,.013,'flax',[Math.PI/2,0,0])
  b.pot([.135,.21,.01],[[.055,0],[.055,.03],[.025,.14],[.012,.15]],'slate',8)
  for(const x of [-.20,.20])panel(b,[x,.11,.177],[.034,.16,.02],'brass')
}
function horizon(b){
  for(const x of [-.22,.22])peg(b,x,0,.32,.045)
  rod(b,[-.27,.30,0],[.27,.30,0],.045,'wood')
  b.hoop([0,.493,0],.185,.026,'brass')
  b.hoop([0,.493,0],.168,.016,'sea',[0,1.15,.27])
  rod(b,[-.148,.392,0],[.15,.596,0],.017,'end')
}
function shadowFan(b){
  b.pot([0,0,0],[[0,0],[.35,0],[.36,.053],[.31,.074],[0,.074]],'sand',12)
  tools(b).sheet([[-.21,.075],[.13,.075],[.13,.44]],-.018,.036,'clay')
  for(let i=0;i<7;i++){const a=i*Math.PI/8;rod(b,[.22*Math.cos(a),.08,.22*Math.sin(a)],[.30*Math.cos(a),.08,.30*Math.sin(a)],.012,'tar')}
}
function mirror(b){
  for(const [x,z] of [[-.20,.17],[.22,.13],[0,-.25]])rod(b,[x,0,z],[0,.48,0],.035,'rind')
  const t=tools(b)
  t.sheet([[-.17,.51],[0,.43],[.16,.53],[.12,.72],[-.09,.74]],-.04,.075,'brass')
  t.sheet([[-.12,.53],[0,.48],[.12,.55],[.09,.68],[-.065,.70]],.036,.015,'ice')
  rod(b,[0,.48,0],[.23,.42,0],.016,'tar')
}
function guestRug(b){
  panel(b,[0,.028,0],[.70,.051,.45],'brick')
  for(const x of [-.28,.28]){panel(b,[x,.062,0],[.04,.024,.45],'flax');b.orb([x,.11,-.09],[.073,.078,.126],'ochre')}
  b.pot([0,0,0],[[.085,.052],[.13,.09],[.082,.21],[.054,.24],[.074,.265]],'sea')
  b.hoop([.086,.176,0],.054,.014,'sea')
}
function ledgeTent(b){
  const t=tools(b)
  for(const z of [-.15,.15])t.block(-.23,0,z,.15,.28,.14,'clay')
  panel(b,[.07,.23,0],[.52,.029,.43],'flax',[0,0,-.43])
  for(const z of [-.19,.19])rod(b,[.30,0,z],[.30,.13,z],.024,'wood')
  panel(b,[.01,.035,0],[.31,.052,.18],'mint')
}
function horizonCairn(b){
  const t=tools(b)
  t.block(0,0,0,.267,.20,.18,'clay');t.block(-.025,.196,.012,.19,.15,.14,'sand',.4)
  for(const x of [-.095,.11])t.block(x,.335,0,.076,.19,.09,'rind')
  panel(b,[.012,.535,0],[.31,.057,.17],'sand')
}
function leafBlind(b){
  for(const x of [-.22,.22])peg(b,x,-.08,.40,.03,'kelp')
  const t=tools(b)
  t.sheet([[-.32,.10],[-.32,.49],[-.13,.55],[0,.49],[.13,.55],[.32,.48],[.32,.10],[.15,.10],[.15,.34],[-.15,.34],[-.15,.10]],-.14,.075,'leaf')
  for(const x of [-.24,0,.24])panel(b,[x,.50,-.055],[.12,.042,.22],'kelp',[-.24,0,0])
  for(const x of [-.24,.23])for(const y of [.17,.28,.39])
    t.sheet([[x-.075,y+.09],[x+.05,y+.07],[x+.03,y-.025],[x-.075,y]],-.059,.03,y===.28?'leaf':'kelp')
  stool(b,0,.12,.16)
}
function specimenPress(b){
  const t=tools(b)
  for(const x of [-.20,.20])peg(b,x,0,.44,.035)
  for(let i=0;i<5;i++) panel(b,[0,.062+i*.045,0],[.35,.030,.29],i%2?'flax':'end')
  rod(b,[-.24,.42,0],[.24,.42,0],.03,'wood')
  rod(b,[0,.26,0],[0,.52,0],.024,'tar');rod(b,[-.10,.52,0],[.10,.52,0],.022,'brass')
  t.sheet([[.13,.15],[.27,.16],[.32,.23],[.23,.21]],.105,.018,'leaf')
}
function cordMap(b){
  for(const x of [-.27,.27])peg(b,x,0,.58)
  for(const y of [.25,.54])rod(b,[-.29,y,0],[.29,y,0],.022,'end')
  const points=[[-.25,.34,0],[-.13,.46,.02],[.012,.37,.025],[.14,.48,.022],[.26,.39,0]]
  for(let i=1;i<points.length;i++)rod(b,points[i-1],points[i],.017,'flax')
  for(const [x,y,z] of points.slice(1,-1)){rod(b,[x,.54,0],[x,y,z],.009,'rind');b.orb([x,y,z],[.03,.028,.028],'brick')}
}
function hammock(b){
  const t=tools(b)
  for(const x of [-.34,.34])peg(b,x,0,.52,.035,'kelp')
  for(const side of [-1,1])rod(b,[side*.34,.50,0],[side*.22,.36,0],.018,'flax')
  t.sheet([[-.25,.39],[-.10,.285],[.08,.28],[.25,.39],[.18,.26],[.03,.20],[-.13,.23]],-.092,.184,'sea')
  panel(b,[-.07,.55,0],[.46,.03,.34],'leaf',[0,0,.13])
  rod(b,[-.32,.50,0],[-.28,.525,0],.021,'wood')
  rod(b,[.32,.50,0],[.14,.57,0],.014,'flax')
}
function envoy(b){
  tools(b).worker(.05,0,-1,'brick')
  rod(b,[-.055,.30,.03],[-.19,.31,.08],.029,'brick');peg(b,-.21,.09,.53,.018,'rind')
  for(let i=0;i<3;i++){rod(b,[-.21,.50-i*.06,.09],[-.27+i*.05,.43-i*.06,.10],.014,'flax');b.orb([-.27+i*.05,.42-i*.06,.10],[.032,.039,.026],['snow','brass','mint'][i])}
  rod(b,[.115,.314,0],[.145,.206,.055],.032,'brick')
  rod(b,[-.027,.341,.062],[.125,.213,.041],.016,'flax')
  panel(b,[.126,.22,-.07],[.095,.15,.098],'end',[0,0,.2])
}
function snowScreen(b){
  for(let i=0;i<7;i++){const a=.35+i*.41,x=.27*Math.cos(a),z=-.22*Math.sin(a)
    panel(b,[x,.13,z],[.146,.26,.12],'snow',[0,-a,0]);if(i>0&&i<6)panel(b,[x,.325,z],[.145,.135,.11],'ice',[0,-a,0])}
  panel(b,[0,.044,.095],[.35,.073,.20],'slate');b.orb([-.145,.09,.10],[.07,.075,.104],'flax')
}
function coreRack(b){
  for(const x of [-.24,.24]){peg(b,x,0,.36);panel(b,[x,.13,0],[.074,.26,.33],'end')}
  for(let i=0;i<3;i++){const z=-.10+.10*i;rod(b,[-.31,.30,z],[.26-.047*i,.30,z],.04,i===1?'snow':'ice')}
  panel(b,[0,.14,-.13],[.50,.055,.058],'wood')
}
function aurora(b){
  const t=tools(b)
  t.block(0,0,0,.19,.16,.16,'slate');peg(b,0,0,.36,.045)
  for(let i=0;i<=8;i++){const a=Math.PI*i/8,beta=Math.PI*(i+1)/8
    if(i<8)rod(b,[.26*Math.cos(a),.36+.26*Math.sin(a),0],[.26*Math.cos(beta),.36+.26*Math.sin(beta),0],.023,'sea')
    if(i%2===0)rod(b,[0,.36,0],[.245*Math.cos(a),.36+.245*Math.sin(a),0],.014,'brass')}
  rod(b,[-.25,.36,0],[.25,.36,0],.033,'wood')
}
function snowPennons(b){
  const t=tools(b)
  for(const [x,h,dir] of [[-.155,.67,1],[.18,.44,-1]]){
    t.block(x,0,0,.12,.13,.10,'snow');peg(b,x,0,h,.024)
    t.sheet([[x,h],[x+dir*.22,h-.035],[x+dir*.12,h-.10],[x+dir*.15,h-.145],[x,h-.115]],.005,.016,dir===1?'brick':'ochre')
  }
}
function samplePit(b){
  const t=tools(b)
  for(let i=0;i<4;i++)panel(b,[-.15,.045+i*.072,-.12],[.42,.078,.19],i%2?'ice':'snow')
  for(const x of [-.03,.095])rod(b,[x,.03,.23],[x,.38,-.07],.017,'wood')
  for(let i=0;i<4;i++)rod(b,[-.03,.07+i*.075,.19-i*.066],[.095,.07+i*.075,.19-i*.066],.012,'end')
  panel(b,[-.29,.34,-.12],[.08,.031,.09],'slate')
}
export const pieces=[
  ['harbour-diopter',coast,'prop','charter mooring aperture survey',mooring],
  ['tide-chart-drafter',coast,'unit','chartist parchment plane table',chartist],
  ['parley-fly',coast,'structure','meeting awning audience stools',parley],
  ['leadline-field-case',coast,'prop','case sampling coast sounding',soundingChest],
  ['horizon-armillary',coast,'prop','survey celestial rings meridian',horizon],
  ['shadow-fan-dial',sand,'prop','sun azimuth index stations',shadowFan],
  ['wadi-flash-mirror',sand,'prop','mirror rendezvous tripod sighting',mirror],
  ['guest-water-carpet',sand,'prop','hospitality audience jug cushions',guestRug],
  ['shale-ledge-bivouac',sand,'structure','expedition shelter awning rock',ledgeTent],
  ['window-cairn',sand,'scenery','sightline notch desert marker',horizonCairn],
  ['canopy-listening-hide',fen,'structure','wildlife field blind observation',leafBlind],
  ['botanist-field-press',fen,'prop','specimen botanical leaves press',specimenPress],
  ['river-knot-chart',fen,'prop','wayfinding cord map bends',cordMap],
  ['rainfly-hammock',fen,'structure','field camp suspended berth',hammock],
  ['shell-token-envoy',fen,'unit','diplomacy token messenger',envoy],
  ['crescent-snow-bivvy',snow,'structure','expedition shelter windbreak',snowScreen],
  ['ice-core-cradle',snow,'prop','research samples strata field',coreRack],
  ['polar-sky-fan',snow,'prop','observation survey quadrant sky',aurora],
  ['paired-fog-pennons',snow,'scenery','boundary flags winter visibility',snowPennons],
  ['snow-profile-trench',snow,'scenery','research snowpack sample section ladder',samplePit],
]

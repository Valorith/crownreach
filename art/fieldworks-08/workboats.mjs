import {keel,plank,spar,canvas,hut,splitHull,arch,crock,rack,sprit} from './yard.mjs'
import {drawCordCradle} from '../../world/cord-cradle.js'
import * as T from 'three'

function paddleCreel(b){
  keel(b,.85,.22,.135,'wood','round')
  for(const z of [-.11,.105]){b.pot([-.11,.14,z],[[.035,0],[.08,.04],[.068,.19],[.043,.21],[.04,.185]],'ochre',8)}
  spar(b,[.16,.17,-.13],[.44,.34,.18],.018)
}
function glassBottom(b){
  splitHull(b,.95,.074,.13,.20,'sea')
  for(const s of [-1,1])plank(b,0,.178,s*.118,.44,.08,.025,'wood')
  plank(b,0,.165,0,.42,.022,.22,'ice')
  for(const x of [-.225,.225])plank(b,x,.18,0,.03,.08,.25,'sand')
  arch(b,-.32,.14,.17,.30,'kelp')
}
function lineTub(b){
  keel(b,1.12,.185,.16,'slate','sharp')
  for(const [x,z] of [[-.25,-.052],[-.03,.065],[.19,-.037]]){
    b.pot([x,.15,z],[[.053,0],[.089,.09],[.081,.107],[.066,.102],[.057,.057]],'sand',10)
    b.hoop([x,.235,z],.050,.009,'rind',[Math.PI/2,0,0])}
  spar(b,[.29,.18,0],[.45,.51,0],.018)
}
function sailDryer(b){
  keel(b,1.22,.188,.145,'deep')
  for(const z of [-.105,.105]){
    for(const x of [-.30,.29])spar(b,[x,.15,z],[x,.51,z],.016,'rind')
    spar(b,[-.34,.49,z],[.33,.49,z],.016,'wood')
    for(let i=0;i<4;i++){const x=-.23+i*.146;b.orb([x,.376,z],[.036,.095,.019],i%2?'ice':'sand')
      canvas(b,[[x,.30,z],[x-.039,.25,z],[x+.035,.25,z]],'slate')}
  }
}
function scallop(b){
  keel(b,1.07,.217,.145,'clay','flat')
  // A slatted sorting chute pitches down toward the open working end.
  for(let i=0;i<7;i++)plank(b,-.31+i*.077,.255+i*.028,0,.051,.025,.28,'end')
  for(const z of [-.15,.15])spar(b,[-.38,.26,z],[.20,.46,z],.026,'wood')
  crock(b,.32,.15,0,.086,.13,'mint')
}
function reedSeed(b){
  keel(b,1.16,.14,.13,'kelp','crescent')
  for(const s of [-1,1]){
    spar(b,[-.15,.14,s*.09],[.32,.42,s*.30],.014)
    canvas(b,[[-.24,.16,s*.07],[.29,.40,s*.29],[.39,.29,s*.245],[.18,.18,s*.11]],'ochre')
  }
}
function cradle(b){
  const groups=new Map()
  drawCordCradle({tri(a,c,d,ink){if(!groups.has(ink))groups.set(ink,[]);groups.get(ink).push(...a,...c,...d)}})
  for(const [ink,positions] of groups){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.computeVertexNormals();b.add(g,ink)}
}
function heifer(b){
  keel(b,1.13,.25,.14,'wood','flat')
  for(const z of [-.184,.184]){
    for(const x of [-.34,-.12,.11,.33])spar(b,[x,.15,z],[x,.43,z],.017)
    for(const y of [.27,.40])spar(b,[-.36,y,z],[.36,y,z],.014,'ochre')}
  plank(b,.42,.17,0,.18,.026,.30,'sand',-.20)
}
function tileBoat(b){
  keel(b,1.19,.22,.15,'brick','flat')
  for(const x of [-.29,-.035,.22])for(const z of [-.082,.082])for(let j=0;j<3;j++)
    plank(b,x+(j%2)*.026,.17+j*.041,z,.211,.034,.142,'clay')
  rack(b,-.45,.155,0,.12,.18,.23)
}
function nightBerth(b){
  keel(b,1.40,.22,.185,'slate')
  hut(b,-.13,.19,0,.70,.21,.32,'wood','deep')
  for(const z of [-.171,.171])for(const x of [-.36,-.13,.10])plank(b,x,.30,z,.10,.07,.016,'ochre')
  for(const x of [-.41,.10])arch(b,x,.40,.17,.09,'sand')
}
function vellum(b){
  keel(b,.95,.14,.14,'deep','sharp');sprit(b,.17,.14,.43,-.31,'sand')
  for(const z of [-.075,.065]){spar(b,[-.30,.215,z],[.035,.215,z],.045,'flax')
    spar(b,[-.22,.215,z],[-.18,.215,z],.051,'brick')}
}
function kilnLoad(b){
  keel(b,1.07,.205,.16,'ochre','round')
  for(const [x,z,r,h] of [[-.25,-.06,.085,.18],[-.07,.071,.093,.24],[.14,-.06,.103,.29],[.29,.054,.071,.16]])
    crock(b,x,.16,z,r,h,'brick')
}
function rackGlass(b){
  splitHull(b,1.13,.079,.14,.20,'wood')
  for(const x of [-.25,.24])for(const s of [-1,1])spar(b,[x,.15,s*.16],[x,.49,0],.018,'rind')
  for(const s of [-1,1])b.hull([-.20,.20].map(x=>[[x,.185,s*.151],[x,.44,s*.034],[x,.44,s*.042],[x,.185,s*.16]]),'ice')
  spar(b,[-.3,.49,0],[.30,.49,0],.022)
}
function pilgrim(b){
  keel(b,1.24,.20,.16,'sea')
  for(const x of [-.32,-.10,.12]){plank(b,x,.222,0,.09,.044,.29,'sand');arch(b,x,.17,.15,.33,'wood')}
  b.hull([-.37,-.02].map(x=>[[x,.44,-.12],[x,.53,0],[x,.44,.12],[x,.425,.12],[x,.51,0],[x,.425,-.12]]),'flax')
}
function spool(b){
  keel(b,.95,.21,.155,'slate','flat')
  for(const [x,h] of [[-.18,.31],[.16,.23]]){
    spar(b,[x,.17,0],[x,.17+h,0],.106,'clay')
    for(const y of [.17,.17+h])spar(b,[x,y,0],[x,y+.018,0],.135,'wood')
    for(let i=1;i<4;i++)b.hoop([x,.17+i*h/4,0],.107,.009,'flax',[Math.PI/2,0,0])}
}
function plantBoat(b){
  keel(b,1.12,.20,.15,'wood','round')
  for(const [x,z,h] of [[-.27,-.055,.31],[-.06,.081,.42],[.18,-.021,.26]]){
    crock(b,x,.15,z,.078,.115,'clay');spar(b,[x,.25,z],[x,.25+h,z],.014)
    for(const s of [-1,1])b.orb([x+s*.056,.23+h*.77,z],[.083,.050,.055],s===1?'kelp':'leaf',[0,0,s*.45])}
}
export const workboats=[
 ['basket-creel-coble','Tideward Coast','shellfish paired-creels hand-paddle',paddleCreel],
 ['glass-well-gatherer','Rainward Weald','shellfish viewing-well catamaran',glassBottom],
 ['tubline-banker','White Reach','longline open-tubs offshore',lineTub],
 ['stockfish-rack-smack','White Reach','fish drying-racks catch',sailDryer],
 ['scallop-grading-punt','Tideward Coast','scallop sorting-chute shellfish',scallop],
 ['pollen-wing-skiff','Rainward Weald','wetland seed harvest canvas-catchers',reedSeed]
].map(row=>[...row,'fishing']).concat([
 ['cord-cradle-canoe','Rainward Weald','hawser freight open-cradle river',cradle],
 ['drovers-stock-flat','Tideward Coast','livestock pen roll-on ferry',heifer],
 ['roof-tile-gabbard','Ochre March','tiles ceramic bulk freight',tileBoat],
 ['lantern-sleeper','White Reach','passenger night cabin ferry',nightBerth],
 ['vellum-post-yawl','Tideward Coast','mail document tubes packet',vellum],
 ['amphora-wherry','Ochre March','pottery kiln fragile freight',kilnLoad],
 ['glaziers-twin-float','White Reach','glazing easel panes twin-hull',rackGlass],
 ['wayside-pilgrim-boat','Tideward Coast','passenger canopy benches',pilgrim],
 ['bolt-spindle-lighter','Ochre March','cloth vertical reels freight',spool],
 ['sapling-nursery-boat','Rainward Weald','orchard live trees transplant',plantBoat]
].map(row=>[...row,'transport']))

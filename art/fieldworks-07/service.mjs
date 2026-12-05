import {boarding,hull,plank,spar,hut,drum,tripod,splitHull,pegs} from './shipyard.mjs'

// The line boat's low foredeck passes under a bow; the broad transom carries the great reel.
function lineBoat(b){
  hull(b,[[-.49,.16,.20],[-.36,.205,.15],[.06,.20,.101],[.39,.119,.097],[.56,.018,.118]],'deep','brass')
  drum(b,-.22,.295,0,.135,.26,'flax');
  for(const z of [-.09,-.045,0,.045,.09])spar(b,[-.22,.295,z],[-.22,.295,z+.017],.14,'sand');
  pegs(b,.27,.11,.071)
  for(const z of [-.061,.061])spar(b,[.12,.132,z],[.435,.125,z],.019,'sand')
}
function yokeTow(b){
  splitHull(b,1.16,.092,.142,.177,'brick')
  for(const s of [-1,1])spar(b,[-.32,.18,s*.19],[.09,.47,s*.10],.03,'wood')
  spar(b,[.09,.47,-.14],[.09,.47,.14],.038,'brass')
  b.hoop([.09,.406,0],.054,.014,'tar')
  hut(b,.30,.16,0,.22,.142,.225,'mint','kelp')
}
function surfBoat(b){
  hull(b,[[-.59,.014,.28],[-.46,.111,.20],[-.15,.177,.146],[.28,.152,.16],[.51,.098,.221],[.61,.013,.29]],'brick','flax','sand')
  for(const x of [-.31,-.09,.14,.33])plank(b,x,.197,0,.066,.023,x>.30?.18:.26,'wood')
  for(const z of [-.17,.17]){b.orb([-.02,.16,z],[.30,.045,.038],'ochre');b.hoop([-.27,.223,z],.058,.018,'snow')}
  for(const x of [-.14,.10])spar(b,[x-.06,.23,.23],[x+.11,.19,-.23],.011,'end')
}
function litterBoat(b){
  hull(b,[[-.53,.090,.14],[-.40,.186,.135],[.27,.192,.136],[.44,.149,.157],[.55,.039,.175]],'slate','ice')
  for(const x of [-.36,.04])for(const z of [-.138,.138])spar(b,[x,.15,z],[x,.371,z],.012,'wood')
  b.hull([-.405,.101].map(x=>[[x,.359,-.163],[x,.444,-.092],[x,.463,.055],[x,.405,.154],[x,.366,.164]]),'snow')
  for(const z of [-.064,.064])spar(b,[-.44,.192,z],[.37,.192,z],.012,'ochre')
  plank(b,-.015,.199,0,.54,.018,.120,'mint')
  plank(b,-.25,.22,0,.086,.035,.114,'flax');pegs(b,.40,.16,.061)
}
function leadBoat(b){
  hull(b,[[-.58,.025,.158],[-.40,.117,.139],[.08,.151,.132],[.40,.105,.149],[.59,.018,.192]],'sea','sand')
  const t=tripod(b,-.215,.153,.36,.092)
  spar(b,t,[-.21,.578,.24],.013,'brass');spar(b,[-.21,.578,.24],[-.21,.154,.24],.005,'tar')
  b.pot([-.21,.09,.24],[[0,0],[.029,.052],[.019,.075],[0,.077]],'slate',8)
  plank(b,.17,.24,0,.185,.025,.20,'snow');spar(b,[.17,.13,0],[.17,.24,0],.028)
}
function beaconBoat(b){
  hull(b,[[-.53,.10,.184],[-.38,.213,.16],[.20,.203,.16],[.42,.143,.196],[.54,.049,.228]],'tar','brick')
  b.pot([.055,.172,0],[[.118,0],[.085,.084],[.052,.272],[.128,.284],[.128,.314],[.092,.333]],'brick',8)
  b.pot([.055,.498,0],[[.086,0],[.09,.135],[.116,.139],[.122,.16],[.024,.218],[0,.224]],'brass',8)
  for(const z of [-.072,.072])for(const x of [-.052,.052])spar(b,[.055+x,.5,z],[.055+x,.633,z],.009,'tar')
  hut(b,-.297,.169,0,.202,.087,.197,'sand','deep')
}
function caulker(b){
  hull(b,[[-.58,.14,.14],[-.43,.21,.137],[.32,.216,.135],[.51,.158,.145]],'rind','mint')
  hut(b,-.30,.155,0,.29,.16,.23,'end','deep')
  b.pot([.12,.154,0],[[.062,0],[.085,.041],[.105,.13],[.084,.158],[.074,.145]],'ink',10)
  for(const z of [-.139,.139])spar(b,[.055,.157,z],[.18,.43,0],.014,'rind')
  for(const x of [.29,.36,.43])plank(b,x,.18,0,.032,.034,.25,'clay')
}
function salvage(b){
  splitHull(b,1.24,.101,.16,.201,'deep')
  // A portal spans the clear centre well. Its slung timber cradle sits between the pontoons.
  for(const x of [-.18,.26]){
    for(const z of [-.194,.194]){
      spar(b,[x,.183,z],[x,.61,z],.026,'wood')
      spar(b,[x-.095,.192,z],[x,.35,z],.016,'end')
    }
    spar(b,[x,.61,-.235],[x,.61,.235],.031,'brass')
    for(const z of [-.081,.081])spar(b,[x,.599,z],[x,.254,z],.007,'tar')
  }
  for(const z of [-.083,.083])plank(b,.043,.245,z,.53,.043,.031,'rind')
  for(const x of [-.17,-.04,.105,.25])plank(b,x,.226,0,.042,.027,.192,'end')
  drum(b,-.392,.224,0,.054,.17,'wood')
}
function pumpFloat(b){
  hull(b,[[-.53,.13,.15],[-.34,.194,.134],[.26,.199,.126],[.47,.133,.15],[.52,.06,.17]],'kelp','flax')
  b.pot([-.18,.143,0],[[.12,0],[.12,.135],[.083,.195],[.038,.204],[.034,.261]],'clay',10)
  for(const z of [-.084,.084])spar(b,[.002,.168,z],[.24,.364,z],.021,'rind')
  spar(b,[.24,.364,-.15],[.24,.364,.15],.017,'brass')
  spar(b,[.1,.182,0],[.37,.24,.205],.032,'slate');spar(b,[.37,.24,.205],[.411,.077,.234],.029,'slate')
}
export const servicePieces=[
  ['boarding-cutter','Coast','pilot boarding steps sprit harbour charter',boarding],
  ['messenger-line-boat','Coast','tow line reel hawser low bow',lineBoat],
  ['bridle-tow-cat','Rainward','towage bridle yoke catamaran',yokeTow],
  ['surf-rescue-doubleender','Coast','surf rescue oars cork floats',surfBoat],
  ['awning-litter-launch','Rainward','first aid litter sheltered rescue',litterBoat],
  ['leadline-surveyor','Ochre March','hydrography sounding weight tripod',leadBoat],
  ['shoal-lightship','Coast','navigation lantern lightship anchored',beaconBoat],
  ['seam-caulk-punt','Rainward','hull repair caulking kettle workshop',caulker],
  ['wreck-sheer-float','Coast','salvage recovery sheer catamaran',salvage],
  ['bilge-pump-float','White Reach','dewatering pump hose support',pumpFloat]
].map(row=>[...row,'utility'])

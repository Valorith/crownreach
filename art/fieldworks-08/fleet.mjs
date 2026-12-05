import {keel,square,sprit,plank,spar,canvas,hut,splitHull,arch} from './yard.mjs'

// All three share the editor's world units. No armament is modelled.
function line(b){
  keel(b,1.86,.32,.29,'deep')
  for(const [x,y,l,w] of [[-.56,.285,.50,.47],[-.65,.385,.31,.40]]){
    plank(b,x,y+.045,0,l,.09,w,'brick')
    plank(b,x,y+.094,0,l+.025,.018,w+.026,'sand')
    for(const z of [-w/2,w/2])for(const dx of [-.28,0,.28])plank(b,x+l*dx,y+.05,z,.045,.038,.012,'ink')
  }
  for(const z of [-1,1])for(const h of [.13,.215]){
    for(const [a,c,za,zc] of [[-.74,-.50,.22,.29],[-.50,.20,.29,.30],[.20,.53,.30,.26],[.53,.74,.26,.16]])
      spar(b,[a,h,z*za],[c,h,z*zc],.016,'brass')
  }
  // Raised forward deck balances the tall stern; an open waist keeps the three masts separate.
  plank(b,.49,.295,0,.36,.068,.33,'deep')
  plank(b,.49,.334,0,.38,.025,.34,'end')
  for(const side of [-1,1]){
    for(const x of [-.77,-.62,-.48])spar(b,[x,.48,side*.19],[x,.55,side*.19],.009,'brass')
    spar(b,[-.80,.55,side*.19],[-.46,.55,side*.19],.012,'sand')
  }
  square(b,-.52,.44,.64,.235,2,'sand');square(b,-.04,.29,1.03,.32,3);square(b,.44,.29,.87,.275,2)
  spar(b,[.65,.31,0],[1.09,.51,0],.023,'wood')
  canvas(b,[[.44,1.02,0],[.99,.49,.008],[.55,.49,.02]],'sand')
}
function frigate(b){
  keel(b,1.55,.19,.18,'slate','sharp')
  plank(b,-.49,.195,0,.33,.09,.27,'deep')
  square(b,-.26,.20,.69,.213,2);square(b,.24,.18,.59,.17,1,'sand')
  spar(b,[.56,.18,0],[.99,.44,0],.022,'wood')
  canvas(b,[[.25,.68,0],[.93,.43,.018],[.51,.32,0]],'flax')
}
function sloop(b){
  keel(b,.89,.133,.121,'sea','sharp')
  sprit(b,-.14,.12,.42,.40,'flax');plank(b,-.28,.143,0,.12,.035,.18,'brass')
}
function brig(b){
  keel(b,1.21,.18,.164,'brick');square(b,-.29,.164,.61,.21,2,'sand');square(b,.255,.164,.61,.20,2)
  for(const x of [-.29,.255])canvas(b,[[x,.82,0],[x-.16,.78,.008],[x,.75,0]],'sea')
}
function corvette(b){
  keel(b,1.19,.165,.15,'deep','crescent')
  for(const [x,h,l] of [[-.38,.38,.225],[-.035,.52,.30],[.31,.36,.22]]){
    spar(b,[x,.15,0],[x-.07,.15+h,0],.012)
    canvas(b,[[x-.07,.15+h,0],[x+l,.24,.025],[x-.015,.21,0]],'mint')
  }
}
function galley(b){
  keel(b,1.58,.173,.13,'brick','crescent')
  for(let i=0;i<6;i++){const x=-.46+i*.155;plank(b,x,.155,0,.068,.028,.30,'flax')
    for(const s of [-1,1]){spar(b,[x,.18,s*.09],[x-.14,.052,s*.36],.012,'wood');plank(b,x-.14,.06,s*.35,.095,.018,.043,'sand')}}
  arch(b,-.56,.16,.12,.21,'brass')
}
function mirror(b){
  splitHull(b,1.06,.085,.14,.172,'slate')
  for(const [x,y,r] of [[-.19,.47,.141],[.18,.34,.09]]){
    spar(b,[x,.14,0],[x,y,0],.028,'wood')
    b.orb([x,y,0],[r,r,.031],'brass');b.orb([x,y,.025],[r*.78,r*.78,.015],'ice')
  }
}
function crescent(b){
  keel(b,1.04,.17,.15,'ice','crescent')
  for(const x of [-.36,.36])for(const s of [-1,1]){
    const mid=[x*1.22,.43,s*.05];spar(b,[x,.18,s*.09],mid,.051,'flax',.032)
    spar(b,mid,[x*.82,.58,s*.04],.032,'flax',.006)}
  plank(b,0,.17,0,.26,.035,.24,'slate')
}
function courier(b){
  keel(b,1.22,.13,.12,'ochre','sharp')
  for(const [x,y] of [[-.29,.18],[.10,.29]]){hut(b,x,.12,0,.22,y,.16,'wood','sea')}
  spar(b,[.35,.13,0],[.41,.53,0],.013);canvas(b,[[.41,.53,0],[.62,.45,0],[.396,.42,0]],'brick')
}
function sentinel(b){
  keel(b,.99,.26,.18,'deep','flat')
  for(const h of [0,1,2]){const side=.31-h*.067;plank(b,-.06,.22+h*.135,0,side,.125,side,'slate')
    plank(b,-.06,.29+h*.135,0,side+.07,.025,side+.07,'sand')}
  for(const x of [-.32,.25])arch(b,x,.18,.15,.115,'wood')
}
export const fleet=[
 ['three-crowns-line','Tideward Coast','ship-of-the-line flagship three-mast stepped-stern',line],
 ['needle-bow-frigate','White Reach','frigate patrol twin-mast fine-entry',frigate],
 ['wren-sloop','Rainward Weald','sloop dispatch single-mast spritsail',sloop],
 ['twin-yard-brig','Tideward Coast','brig square-rig convoy',brig],
 ['leafblade-corvette','Rainward Weald','corvette three-lateen patrol',corvette],
 ['sandbar-oar-galley','Ochre March','galley fleet shallow oared benches',galley],
 ['looking-glass-tender','Tideward Coast','mirror relay formation twin-hull',mirror],
 ['moonhorn-vigil','White Reach','vigil crescent ceremonial raised-stems',crescent],
 ['relay-house-packet','Ochre March','dispatch relay stepped-cabins',courier],
 ['cairn-standard-float','White Reach','standard tower muster broad-bottom',sentinel]
].map(row=>[...row,'combat'])

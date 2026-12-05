// Crownreach original farm models. X/Z ground plane, metres in local miniature space.
import * as THREE from 'three'
import {drawGristHopper} from '../../world/grist-hopper.js'

const beam=(b,a,c,r,ink='wood',tip=r,sides=7)=>b.rod(a,c,r,ink,tip,sides)
const board=(b,p,size,ink='wood',r=[0,0,0])=>b.box(p,size,ink,r,0)
const cylinder=(b,x,z,y,r,h,ink,rTop=r,n=10)=>beam(b,[x,y,z],[x,y+h,z],r,ink,rTop,n)
function foldedLeaf(b,stem,azimuth,length,width,rise,ink){
  const point=(u,h,v)=>[stem[0]+u*Math.cos(azimuth)-v*Math.sin(azimuth),stem[1]+h,stem[2]+u*Math.sin(azimuth)+v*Math.cos(azimuth)]
  const panel=(sign,paint)=>b.hull([-.003,.003].map(t=>[
    point(0,t,0),point(length*.40,rise+.023+t,0),point(length,rise*.76+t,0),
    point(length*.48,rise-.015+t,sign*width),point(length*.16,rise*.28+t,sign*width*.74)
  ]),paint)
  panel(1,ink);panel(-1,ink==='leaf'?'kelp':'mint')
}
function hopper(b){
  const groups=new Map()
  drawGristHopper((a,c,d,ink)=>{
    if(!groups.has(ink))groups.set(ink,[])
    groups.get(ink).push(...a,...c,...d)
  })
  for(const [paint,xyz] of groups){
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3))
    g.computeVertexNormals();b.add(g,paint)
  }
}
function quern(b){
  // Saddle table with two dressed millstones, feed eye and offset turning peg.
  for(const [x,z] of [[-.192,-.119],[.189,-.112],[-.135,.149],[.15,.15]])
    cylinder(b,x,z,0,.049,.235,'rind',.039,7)
  board(b,[0,.238,0],[.55,.055,.403],'end')
  b.pot([0,.265,0],[[0,0],[.208,0],[.223,.018],[.223,.093],[.20,.105],[0,.105]],'slate',14)
  b.pot([0,.37,0],[[.05,0],[.193,0],[.204,.018],[.178,.098],[.071,.129],[.044,.113],[.05,0]],'sand',14)
  cylinder(b,.122,.064,.439,.023,.144,'wood',.018,7)
  cylinder(b,.122,.064,.571,.029,.03,'end',.022,7)
  for(const a of [.52,1.52,2.65,3.36,4.65,5.51]){
    const at=(r,h)=>[Math.cos(a)*r,h,Math.sin(a)*r]
    beam(b,at(.083,.494),at(.171,.47),.005,'rind',.004,4)
  }
  const s=[.165,.278,.10],e=[.282,.267,.155]
  beam(b,s,e,.029,'end');b.pot([.295,0,.159],[[0,0],[.066,0],[.088,.082],[.092,.096],[.072,.096],[.048,.021],[0,.018]],'wood',9)
}
function oast(b){
  cylinder(b,0,0,0,.285,.052,'slate',.299,12)
  b.pot([0,.05,0],[[0,0],[.283,0],[.278,.34],[.252,.45],[0,.45]],'brick',12)
  b.pot([0,.49,0],[[0,0],[.315,0],[.322,.033],[.102,.290],[.078,.30],[0,.30]],'rind',13)
  for(const z of [-1,1])board(b,[0,.17,z*.275],[.115,.24,.026],'deep')
  cylinder(b,0,0,.776,.074,.146,'flax',.070,9)
  // The cowl is open to the right. A solid curved back and tail weather vane oppose the mouth.
  const mouth=x=>[[x,.839,-.085],[x,.902,-.084],[x,.956,-.038],[x,.971,.027],[x,.929,.082],[x,.838,.086]]
  b.hull([mouth(-.066),mouth(.084)],'flax')
  board(b,[.086,.89,0],[.008,.074,.104],'deep')
  beam(b,[-.058,.922,0],[-.189,.922,0],.009,'slate',.008,6)
  cloth(b,[[-.189,.923],[-.237,.96],[-.249,.883],[-.19,.903]],.008,'sea')
}
function cloth(b,poly,z,ink){
  b.hull([z-.004,z+.004].map(depth=>poly.map(([x,y])=>[x,y,depth])),ink)
}
function ripple(b){
  // A thick comb bed and row of tapered iron teeth; the coarse flax lies crosswise beside them.
  for(const x of [-.258,.242])for(const z of [-.114,.113])
    board(b,[x,.154,z],[.046,.309,.049],'rind')
  board(b,[0,.32,0],[.645,.064,.310],'end')
  board(b,[.067,.365,0],[.083,.037,.259],'slate')
  for(let j=0;j<7;j++){
    const z=-.110+j*.036
    beam(b,[.066,.38,z],[.077,.545+(j%2)*.031,z],.010,'ink',.0025,5)
  }
  for(let j=0;j<6;j++){
    const z=-.077+j*.023
    beam(b,[-.33,.37,z],[.006,.394,z*.5+.015],.009,'flax',.007,5)
    b.orb([-.326,.375,z],[.039,.017,.020],'ochre')
  }
  board(b,[-.152,.378,-.005],[.021,.026,.14],'sea',[0,-.11,0])
}
// Repeated small organic details keep softer vertex normals with a lighter silhouette mesh.
function bud(b,p,scale,paint,rot=[0,0,0]){
  b.add(new THREE.SphereGeometry(1,7,4),paint,p,rot,scale)
}
function saffron(b){
  b.pot([0,0,0],[[0,0],[.336,0],[.394,.035],[.337,.074],[0,.074]],'rind',12)
  // Goblet-shaped crocuses, three stigmas and narrow blade leaves in a shallow stone ring.
  for(const [x,z,h,twist] of [[-.16,.052,.21,.21],[.115,.109,.17,.77],[.041,-.13,.244,-.31],[.202,-.07,.132,-.6]]){
    beam(b,[x,.065,z],[x,h,z],.010,'kelp')
    for(let j=0;j<5;j++){
      const a=j*2*Math.PI/5+twist
      const c=[x+.041*Math.cos(a),h+.041,z+.041*Math.sin(a)]
      bud(b,c,[.051,.087,.031],j%2?'#987ba0':'#ae92b6',[.37*Math.sin(a),-a,-.37*Math.cos(a)])
    }
    for(const j of [-1,0,1])beam(b,[x,h+.027,z],[x+j*.018,h+.122,z+.009*j],.005,'ochre',.004,5)
    for(const a of [twist+1,twist+3.8])foldedLeaf(b,[x,.063,z],a,.132,.014,.116,'kelp')
  }
}
function cranberry(b){
  board(b,[0,.022,0],[.84,.044,.583],'rind')
  board(b,[0,.05,0],[.791,.017,.534],'sea')
  // Floating booms corral berries against one corner. Three low fruit mats have irregular outlines.
  for(const [a,d] of [[[-.357,.076,-.21],[-.282,.076,.158]],[[-.282,.076,.158],[.053,.076,.216]],[[.053,.076,.216],[.344,.076,.091]]])
    beam(b,a,d,.023,'flax',.022,7)
  for(const [x,z,rx,rz] of [[-.155,.02,.134,.096],[.057,.099,.121,.076],[.188,.018,.083,.072],[-.042,-.087,.085,.061]]){
    b.orb([x,.063,z],[rx,.023,rz],'brick')
    for(const [a,c] of [[-.47,.06],[.02,.47],[.42,-.22],[-.21,-.43],[.47,.36]])
      bud(b,[x+rx*a,.087,z+rz*c],[.020,.014,.019],'#c56c58')
  }
  for(const [x,z] of [[-.36,-.203],[.349,.081]])cylinder(b,x,z,.045,.018,.128,'rind',.014,7)
}
function sapMaple(b){
  const fork=[.015,.461,0],left=[-.159,.607,-.043],right=[.123,.675,-.065]
  beam(b,[-.038,0,.018],fork,.112,'rind',.076,9)
  beam(b,fork,left,.066,'wood',.033);beam(b,fork,right,.066,'wood',.026)
  beam(b,left,[-.233,.758,-.068],.028,'rind',.009)
  beam(b,right,[.226,.796,-.096],.024,'rind',.006)
  for(const [x,y,z,s] of [[-.18,.69,-.069,.174],[.137,.76,-.073,.164],[-.024,.767,-.128,.151]])
    b.orb([x,y,z],[s,s*.77,s*.84],x>0?'ochre':'clay')
  for(const [x,z,angle] of [[.025,.20,0],[-.173,.077,-.75]]){
    const at=y=>[x,y,z]
    beam(b,[x*.33,.36,z*.31],at(.342),.015,'slate')
    b.pot([x,.114,z],[[0,0],[.065,0],[.088,.131],[.093,.145],[.075,.145],[.049,.027],[0,.027]],'ice',10)
    b.hoop([x,.276,z],.072,.006,'slate',[0,angle,0])
  }
}
function turf(b,x,z,rx,rz,height,ink){
  const levels=[[1,0],[.96,.22],[.80,.53],[.52,.81],[.13,1]]
  b.hull(levels.map(([r,h])=>Array.from({length:12},(_,i)=>{
    const a=-i*Math.PI/6
    return [x+rx*r*Math.cos(a),h*height,z+rz*r*Math.sin(a)]
  })),ink)
}
function cellar(b){
  // Banked turf recedes into a stone portal; only the earth shoulder rises above the lane.
  turf(b,0,-.064,.469,.342,.355,'kelp')
  board(b,[0,.131,.217],[.384,.262,.191],'slate')
  for(const s of [-1,1]){
    for(const y of [.061,.164,.264])board(b,[s*.161,y,.311],[.099,.092,.079],y>.2?'sand':'slate')
    board(b,[s*.089,.143,.324],[.164,.247,.022],'wood')
  }
  b.hull([.256,.355].map(z=>[[-.218,.283,z],[-.163,.344,z],[.073,.366,z],[.201,.317,z],[.212,.279,z]]),'sand')
  for(const y of [.096,.201])board(b,[0,y,.343],[.238,.024,.018],'rind')
  board(b,[0,.032,.397],[.37,.064,.111],'slate')
  cylinder(b,.124,-.137,.233,.046,.18,'clay',.044,8)
  cylinder(b,.124,-.137,.402,.062,.028,'sand',.062,8)
}
function cornBraid(b){
  // Open rafters carry two vertical maize braids. Bracts overlap at the stem rather than the tip.
  for(const x of [-.27,.27]){
    board(b,[x,.304,0],[.050,.608,.052],'wood')
    board(b,[x,.028,0],[.086,.056,.273],'rind')
  }
  board(b,[0,.600,0],[.650,.045,.065],'end')
  for(const [x,top,seed] of [[-.115,.566,0],[.139,.565,1]]){
    beam(b,[x,.126,0],[x,top,0],.012,'rind')
    for(let k=0;k<4;k++){
      const y=top-.083-k*.099,s=(k+seed)%2===0?1:-1,z=.022*k
      bud(b,[x+s*.035,y,z],[.041,.077,.042],k%3?'ochre':'clay',[0,0,s*-.29])
      bud(b,[x+s*.017,y+.055,z-.009],[.029,.053,.025],'flax',[0,0,s*-.56])
    }
  }
}
function millet(b){
  // Dryland earth pockets, a continuous open grid of bunds retaining scarce rain.
  board(b,[0,.021,0],[.828,.042,.603],'rind')
  for(const z of [-.288,0,.288])beam(b,[-.395,.068,z],[.395,.068,z],.033,'sand',.033,6)
  for(const x of [-.396,-.131,.131,.396])beam(b,[x,.066,-.28],[x,.066,.28],.030,'clay',.03,6)
  for(const [x,z,h] of [[-.252,-.141,.255],[.01,.136,.303],[.254,-.135,.262],[-.243,.147,.185]]){
    beam(b,[x,.04,z],[x+.015,h,z],.009,'kelp')
    beam(b,[x+.015,h,z],[x+.053,h+.040,z],.009,'leaf')
    b.orb([x+.065,h+.011,z],[.026,.055,.025],'ochre',[0,0,.31])
    foldedLeaf(b,[x,.132,z],x*8+.5,.105,.022,.042,'leaf')
  }
}
function seedBank(b){
  // Low, freestanding masonry niche with divided cells and cold-sealed ceramic seed vessels.
  board(b,[0,.038,0],[.789,.076,.351],'sand')
  board(b,[0,.199,-.139],[.772,.312,.074],'clay')
  for(const x of [-.359,-.115,.115,.359])board(b,[x,.194,0],[.041,.292,.321],'wood')
  board(b,[0,.36,0],[.82,.064,.40],'rind')
  b.hull([-.42,.42].map(x=>[[x,.375,-.211],[x,.402,-.21],[x,.452,-.017],[x,.411,.21],[x,.378,.215]].reverse()),'ochre')
  for(const [x,ink] of [[-.236,'sea'],[0,'brick'],[.236,'slate']]){
    b.pot([x,.077,.057],[[0,0],[.056,0],[.085,.035],[.087,.108],[.061,.138],[.048,.145],[.054,.17],[0,.17]],ink,9)
    cylinder(b,x,.057,.244,.056,.019,'flax',.064,9)
  }
}
function taro(b){
  turf(b,0,0,.419,.226,.115,'rind')
  for(const [x,z,h,a] of [[-.18,-.01,.302,2.6],[-.144,.003,.342,-.88],[.053,.034,.354,.41],[.141,-.039,.295,2.17],[.19,.042,.255,-1.2]]){
    const stem=[x+.055*Math.cos(a),h,z+.063*Math.sin(a)]
    beam(b,[x,.10,z],stem,.015,'#929756',.013)
    // A broad, veined arrowhead has two basal lobes around a high centre and one long drooping tip.
    const at=(u,v,y)=>[stem[0]+u*Math.cos(a)-v*Math.sin(a),stem[1]+y,stem[2]+u*Math.sin(a)+v*Math.cos(a)]
    for(const s of [-1,1])b.hull([-.004,.004].map(h=>[at(-.035,0,h),at(-.10,s*.075,.007+h),at(-.048,s*.109,.027+h),at(.057,s*.111,.021+h),at(.186,0,-.053+h),at(.055,0,.052+h)]),s<0?'leaf':'kelp')
    beam(b,at(-.014,0,.019),at(.058,0,.058),.006,'mint');beam(b,at(.058,0,.058),at(.179,0,-.047),.005,'mint',.003)
  }
}
function grater(b){
  // Rasp bed inclined over a collecting dish, with an unpeeled cassava root left on the bed.
  for(const x of [-.116,.116]){
    board(b,[x,.158,-.134],[.037,.316,.045],'wood')
    board(b,[x,.053,.148],[.040,.106,.046],'wood')
    board(b,[x,.063,0],[.036,.034,.335],'rind')
  }
  const tilt=.60
  board(b,[0,.205,0],[.271,.047,.474],'end',[tilt,0,0])
  board(b,[0,.227,.011],[.189,.012,.322],'slate',[tilt,0,0])
  for(let i=0;i<5;i++)board(b,[0,.318-i*.036,-.103+i*.052],[.163,.012,.009],'ink',[tilt,0,0])
  b.orb([.056,.343,-.115],[.034,.04,.106],'rind',[tilt,.21,.2])
  b.pot([0,0,.236],[[0,0],[.079,0],[.119,.035],[.137,.079],[.12,.079],[.069,.025],[0,.025]],'clay',11)
}
export const croftRecipes=[
  ['grist-hopper','Tern March','structure','mill receiving grain grist taper chute gate',hopper],
  ['peg-quern','White Reach','prop','rotary grain hand quern millstone turning peg',quern],
  ['cowl-oast','Tern March','structure','hop oast drying kiln chimney cowl',oast],
  ['flax-ripple','Rainward Weald','prop','flax comb ripple seed separation fibre bench',ripple],
  ['saffron-bed','Ochre March','prop','crocus saffron flower stigma spice planting',saffron],
  ['cranberry-boom','White Reach','prop','berry bog cranberry floating boom harvest',cranberry],
  ['sap-yoke-maple','White Reach','prop','maple sap spile bucket spring sugar',sapMaple],
  ['earth-root-cellar','White Reach','structure','root cellar winter turf bank stone portal',cellar],
  ['husk-braid','Tern March','prop','maize drying husks braids rafters ears',cornBraid],
  ['millet-pockets','Ochre March','prop','dryland millet rain catchments earth bund pockets',millet],
  ['clay-seed-bank','Ochre March','structure','seed bank clay jars sealed alcove storage',seedBank],
  ['taro-ridge','Rainward Weald','prop','taro tubers arrowhead leaves shaded damp ridge',taro],
  ['cassava-grater','Rainward Weald','prop','cassava root rasp collecting dish processing',grater]
]

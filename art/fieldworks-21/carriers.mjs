import {tools} from '../fieldworks-20/terrain-tools.mjs'
import {BufferGeometry,Float32BufferAttribute} from 'three'
import {drawSaltLitterCart} from '../../world/salt-litter-cart.js'

const coast='Tern March',rain='Rainward Weald',ochre='Ochre March',snow='White Reach'

function rim(t,x,z,r){
  // Eight facets land on the tyre at six o'clock. The outside edge is the ground datum.
  const y=r+.014
  for(let i=0;i<8;i++){
    const end=(j,rad)=>[x+rad*Math.cos(j*Math.PI/4),y+rad*Math.sin(j*Math.PI/4),z]
    t.leg(end(i,r),end(i+1,r),.014,'tar',.014,6)
    if(i%2===0)t.leg([x,y,z],end(i,r),.012,'end')
  }
  t.leg([x,y,z-.024],[x,y,z+.024],.027,'brass')
}
function ski(t,z,len){
  t.sheet([[-len/2,.105],[-len/2+.09,.018],[len/2-.06,0],[len/2,.035],[-len/2+.09,.054]],z-.024,.048,'wood')
}
function roof(t,x,z,y,w,d,material){
  t.sheet([[x-w/2,y],[x-.04,y+w*.38],[x+w/2,y+.04],[x+w/2,y+.08],[x-.04,y+w*.38+.065],[x-w/2,y+.06]],z-d/2,d,material)
}
function posts(t,w,d,h){
  for(const x of [-w/2,w/2])for(const z of [-d/2,d/2])t.box(x,h/2,z,.055,h,.055,'wood')
}
function animal(b,x,z,s,coat,camel=false){
  const pt=(a,h,v)=>[x+a*s,h*s,z+v*s],limb=(a,c,r,color,tip=r)=>b.rod(pt(...a),pt(...c),r*s,color,tip*s,6)
  const egg=(a,h,v,rx,hy,rz,ink,tilt=0)=>b.orb(pt(a,h,v),[rx*s,hy*s,rz*s],ink,[0,0,tilt])
  const belly=camel?.36:.28
  egg(0,belly,0,.225,.115,.105,coat)
  for(const dx of [-.13,.135])for(const side of [-1,1]){
    const foot=dx+.038*side
    limb([dx,belly-.03,.065*side],[foot,.094,.073*side],.032,coat,.023)
    limb([foot,.094,.073*side],[foot-.026,.019,.075*side],.022,coat)
    egg(foot-.033,.024,.075*side,.042,.024,.027,'tar')
  }
  const head=camel?.66:.44
  limb([-.15,belly+.02,0],[-.25,head-.019,0],.076,coat,.044)
  egg(-.28,head,0,.096,.058,.05,coat,.12)
  for(const side of [-1,1])egg(-.23,head+.065,.031*side,.022,camel?.032:.068,.016,coat,-.18)
  limb([.20,belly+.02,0],[.24,belly-.11,.01],.018,coat,.012)
}
function pack(t,x,y,z,col){
  t.box(x,y,z,.18,.16,.093,col)
  t.box(x,y+.01,z,.029,.18,.101,'flax')
}
function saltCart(b){
  const faces=new Map()
  drawSaltLitterCart((a,c,d,ink)=>{
    if(!faces.has(ink))faces.set(ink,[])
    faces.get(ink).push(...a,...c,...d)
  })
  for(const [ink,p] of faces){
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(p,3));g.computeVertexNormals();b.add(g,ink)
  }
}
export const recipes=[
  ['salt-litter-cart',ochre,'vehicle','Fennec Tamarisk slung pack cart',saltCart],
  ['jar-train-camel',ochre,'animal','caravan dromedary amphora panniers',b=>{
    const t=tools(b);animal(b,0,0,1,'sand',true)
    b.orb([.045,.453,0],[.104,.091,.083],'sand');t.box(.014,.446,0,.22,.044,.25,'sea')
    for(const z of [-.145,.145])t.lathe(.02,z,[[.034,.196],[.071,.24],[.078,.34],[.047,.394],[.041,.404],[.044,.417],[0,.417]],'clay')
  }],
  ['caravan-water-bowser',ochre,'vehicle','water tank spigot wagon',b=>{
    const t=tools(b)
    for(const x of [-.225,.225])for(const z of [-.18,.18])rim(t,x,z,.13)
    t.box(0,.205,0,.63,.055,.32,'wood')
    b.rod([-.27,.37,0],[.27,.37,0],.148,'mint',.148,12)
    for(const x of [-.17,.16])b.rod([x,.37,0],[x+.035,.37,0],.153,'deep',.153,12)
    t.lathe(.08,0,[[.05,.506],[.05,.546],[0,.546]],'brass')
    t.leg([.266,.32,0],[.333,.32,0],.021,'brass');t.leg([.333,.32,0],[.333,.266,0],.019,'brass')
    t.box(-.385,.15,0,.28,.038,.043,'wood')
  }],
  ['saddle-rest',ochre,'prop','pack tack unloading trestle',b=>{
    const t=tools(b)
    for(const x of [-.20,.20])for(const z of [-.15,.15])t.leg([x,0,z],[x,.29,0],.028,'wood')
    t.leg([-.29,.29,0],[.29,.29,0],.036,'end')
    for(const z of [-.07,.07]){t.box(0,.254,z,.31,.075,.16,'brick',0,0);t.box(0,.211,z*1.85,.24,.11,.05,'clay')}
    for(const x of [-.15,.15])t.sheet([[x-.04,.30],[x-.035,.41],[x,.425],[x+.034,.30]],-.042,.084,'wood')
    b.hoop([.045,.141,.145],.049,.009,'brass')
  }],
  ['windcatcher-relay',ochre,'structure','desert waystation water shade chimney',b=>{
    const t=tools(b);t.box(-.16,.199,0,.29,.398,.40,'sand')
    t.box(-.16,.44,-.08,.19,.20,.19,'clay');t.box(-.16,.563,-.08,.24,.06,.22,'flax',-.17)
    t.box(-.16,.50,.021,.12,.061,.012,'deep')
    for(const z of [-.16,.16])t.leg([.32,0,z],[.32,.30,z],.024,'wood')
    t.sheet([[-.025,.38],[.34,.29],[.34,.325],[-.025,.42]],-.20,.40,'ochre')
    t.box(.14,.076,-.06,.24,.152,.105,'sand')
  }],
  ['post-chaise',coast,'vehicle','letter post passenger gig folding hood',b=>{
    const t=tools(b);for(const z of [-.168,.168])rim(t,.05,z,.187)
    t.box(.017,.218,0,.34,.065,.255,'brick');t.box(.11,.312,0,.09,.134,.26,'sea')
    t.sheet([[-.085,.53],[.012,.571],[.143,.538],[.20,.432],[.188,.32],[.153,.329],[.151,.430],[.106,.489],[-.073,.481]],-.151,.302,'deep')
    for(const z of [-.086,.086])t.leg([-.43,.151,z],[.08,.236,z],.016,'wood')
    t.box(-.112,.297,0,.155,.05,.245,'wood')
  }],
  ['cask-roll-cradle',coast,'prop','barrel downhill roll ramp stop',b=>{
    const t=tools(b)
    for(const z of [-.16,.16]){t.leg([-.35,.029,z],[.24,.18,z],.031,'wood');t.box(.20,.092,z,.07,.184,.06,'rind')}
    for(const x of [-.31,-.14,.055,.22])t.leg([x,.055+(x+.31)*.24,-.18],[x,.055+(x+.31)*.24,.18],.018,'end')
    b.rod([.09,.256,-.118],[.09,.256,.118],.120,'ochre',.120,10)
    for(const z of [-.09,.075])b.rod([.09,.256,z],[.09,.256,z+.018],.124,'tar',.124,10)
  }],
  ['milepost-messenger',coast,'unit','postal runner satchel letter dispatch',b=>{
    const t=tools(b);t.worker(-.095,.025,1,'sea')
    t.leg([-.14,.34,.08],[-.04,.242,.153],.027,'sea')
    t.box(-.045,.211,.13,.16,.105,.061,'brick',-.10)
    t.box(-.05,.242,.14,.14,.024,.068,'end',-.10)
    t.leg([.153,0,-.042],[.153,.55,-.042],.027,'wood')
    t.sheet([[.06,.48],[.233,.48],[.294,.518],[.236,.552],[.06,.552]],-.07,.05,'flax')
  }],
  ['roll-on-pontoon-ramp',coast,'prop','transfer hinged deck shore loading apron',b=>{
    const t=tools(b)
    for(const z of [-.17,.17]){t.leg([-.41,.02,z],[.33,.217,z],.027,'rind');t.box(.28,.096,z,.09,.192,.07,'wood')}
    for(let i=0;i<7;i++)t.box(-.32+i*.097,.063+i*.026,0,.091,.040,.37,'end',.25)
    for(const z of [-.192,.192]){t.leg([.08,.145,z],[.08,.292,z],.015,'deep');t.leg([.31,.20,z],[.31,.35,z],.015,'deep');t.leg([.08,.292,z],[.31,.35,z],.016,'deep')}
  }],
  ['parcel-locker-arcade',coast,'structure','street exchange parcel lockers pigeonholes',b=>{
    const t=tools(b);t.box(0,.22,-.085,.58,.44,.20,'wood')
    for(const x of [-.18,0,.18])for(const y of [.14,.31]){t.box(x,y,.025,.150,.137,.031,'sea');t.box(x+.042,y,.046,.025,.027,.013,'brass')}
    roof(t,0,-.016,.45,.68,.40,'brick');for(const x of [-.257,.257])t.box(x,.21,.151,.042,.42,.042,'end')
    t.box(0,.028,.11,.66,.056,.22,'slate')
  }],
  ['hammock-litter',rain,'vehicle','paired bearers woven folding litter',b=>{
    const t=tools(b)
    for(const z of [-.119,.119])t.leg([-.47,.316,z],[.47,.316,z],.020,'end')
    for(const x of [-.29,.29])for(const z of [-.11,.11])t.leg([x,0,z],[x,.32,z],.024,'wood')
    t.sheet([[-.28,.299],[-.105,.18],[.093,.169],[.28,.30],[.263,.322],[.08,.209],[-.098,.215],[-.267,.321]],-.095,.19,'sea')
    t.box(.175,.252,0,.10,.041,.17,'flax',.45)
  }],
  ['tumpline-letter-porter',rain,'unit','forest trail porter leaf cape tall sealed post case',b=>{
    const t=tools(b);t.worker(-.04,.04,-1,'kelp')
    b.rod([.097,.191,-.08],[.048,.55,-.096],.079,'ochre',.074,7)
    b.rod([.051,.514,-.096],[.047,.546,-.096],.081,'deep',.081,7)
    t.leg([.047,.434,-.095],[-.089,.44,.082],.013,'flax')
    t.leg([-.11,.305,.076],[-.212,.222,.116],.029,'kelp');t.leg([-.222,0,.13],[-.205,.36,.11],.014,'wood')
  }],
  ['gorge-transfer-chair',rain,'prop','ravine cable basket overhead transfer chair',b=>{
    const t=tools(b);for(const x of [-.32,.32]){t.leg([x,0,-.13],[x,.59,0],.031,'wood');t.leg([x,0,.13],[x,.59,0],.031,'wood')}
    t.leg([-.38,.58,0],[.38,.54,0],.015,'tar')
    b.hoop([.068,.546,0],.045,.012,'brass')
    for(const z of [-.10,.10])t.leg([.068,.514,0],[.068,.25,z],.012,'flax')
    t.lathe(.068,0,[[.077,.145],[.137,.19],[.148,.259],[.135,.26],[.08,.18]],'ochre',9)
  }],
  ['forest-pack-ass',rain,'animal','rain trail donkey paired covered packs',b=>{
    const t=tools(b);animal(b,0,0,1,'slate');t.box(.013,.384,0,.22,.05,.22,'kelp')
    for(const z of [-.121,.121]){pack(t,.022,.29,z,'brick');t.box(.02,.372,z,.208,.033,.121,'flax',-.075)}
  }],
  ['dry-foot-staging-halt',rain,'structure','monsoon dry rest elevated transfer platforms',b=>{
    const t=tools(b);posts(t,.53,.36,.56);t.box(0,.185,0,.62,.052,.42,'wood')
    roof(t,0,0,.51,.74,.54,'kelp')
    for(const x of [-.195,.135])t.box(x,.29,-.12,.19,.05,.103,'end')
    for(const x of [-.21,-.05])t.leg([x,0,.38],[x,.203,.162],.018,'wood')
    for(let i=0;i<3;i++)t.leg([-.22,.04+.059*i,.34-.061*i],[-.04,.04+.059*i,.34-.061*i],.016,'end')
  }],
  ['snow-post-skier',snow,'unit','winter messenger crossed poles ski courier',b=>{
    const t=tools(b);for(const z of [-.065,.065])ski(t,z,.66)
    t.worker(-.02,0,-1,'brick');pack(t,.014,.275,-.095,'deep')
    for(const [x,z] of [[-.21,.15],[.19,-.15]]){t.leg([x,.025,z],[x*.39,.368,z*.63],.012,'wood');t.lathe(x,z,[[.043,.045],[.046,.059]],'slate')}
  }],
  ['dog-team-mail-sled',snow,'vehicle','winter dog team braided traces mail bag',b=>{
    const t=tools(b)
    // Low trotting dog with a thick ruff, short ears and an upswept brush.
    b.orb([-.254,.185,0],[.15,.085,.071],'rind')
    b.orb([-.354,.229,0],[.086,.103,.074],'flax')
    b.orb([-.389,.288,0],[.073,.064,.055],'rind')
    t.leg([-.405,.275,.003],[-.486,.27,.003],.041,'tar',.024)
    for(const z of [-.034,.034])t.sheet([[-.411,.317],[-.368,.378],[-.359,.314]],z,.018,'rind')
    for(const [x,z,step] of [[-.33,-.046,-.027],[-.32,.047,.038],[-.16,-.043,.034],[-.157,.044,-.035]]){
      t.leg([x,.17,z],[x+step,.072,z],.021,'rind',.016)
      t.leg([x+step,.072,z],[x+step-.024,.015,z],.016,'flax')
      b.orb([x+step-.037,.016,z],[.033,.016,.019],'tar')
    }
    t.leg([-.13,.192,0],[-.066,.246,0],.027,'rind',.036)
    t.leg([-.066,.246,0],[-.049,.302,0],.036,'flax',.012)
    for(const z of [-.093,.093]){t.leg([-.13,.18,z*.60],[.16,.131,z],.010,'brick');t.leg([.12,.018,z],[.41,.018,z],.018,'wood');t.leg([.12,.018,z],[.078,.078,z],.017,'wood');t.leg([.39,.025,z],[.418,.27,z],.019,'wood')}
    t.box(.255,.097,0,.28,.046,.19,'wood');b.orb([.259,.173,0],[.109,.087,.085],'sea');t.leg([.418,.27,-.10],[.418,.27,.10],.019,'wood')
  }],
  ['winter-road-roller',snow,'vehicle','trail groomer packed snow fluted drum',b=>{
    const t=tools(b);b.rod([.078,.176,-.208],[.078,.176,.208],.168,'slate',.168,12)
    for(let i=0;i<8;i++){const a=i*Math.PI/4;let x=.078+.166*Math.cos(a),y=.176+.166*Math.sin(a);t.leg([x,y,-.202],[x,y,.202],.010,'mint')}
    for(const z of [-.229,.229])t.leg([.078,.176,z],[-.35,.174,z*.45],.022,'wood')
    t.leg([-.36,.174,-.105],[-.36,.174,.105],.024,'end')
  }],
  ['stove-cabin-sleigh',snow,'vehicle','passenger shelter cabin runners chimney',b=>{
    const t=tools(b);for(const z of [-.144,.144]){ski(t,z,.84);for(const x of [-.14,.21])t.leg([x,.038,z],[x,.141,z],.022,'wood')}
    t.box(.033,.238,0,.46,.22,.31,'deep');roof(t,.033,0,.34,.53,.36,'snow')
    t.box(.069,.262,.161,.156,.092,.018,'sand');t.box(.069,.262,.176,.015,.095,.012,'wood')
    t.leg([.172,.42,-.045],[.172,.558,-.045],.028,'tar');t.lathe(.172,-.045,[[.04,.544],[.04,.561],[0,.563]],'slate')
  }],
  ['bear-cache-tower',snow,'structure','raised trail resupply cache removable ladder',b=>{
    const t=tools(b);for(const x of [-.148,.148])for(const z of [-.111,.111]){t.leg([x*1.3,0,z*1.3],[x,.43,z],.031,'rind');t.lathe(x*1.1,z*1.1,[[.072,.252],[.042,.29]],'slate')}
    t.box(0,.475,0,.38,.156,.30,'end');roof(t,0,0,.54,.46,.38,'snow')
    for(const x of [.23,.35])t.leg([x,0,.13],[x-.044,.40,-.035],.014,'wood')
    for(let i=1;i<=4;i++)t.leg([.23-i*.008,i*.077,.13-i*.031],[.35-i*.008,i*.077,.13-i*.031],.012,'wood')
  }]
]

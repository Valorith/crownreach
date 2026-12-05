// Crownreach original homes. The front of each street-facing detail looks along +Z.
import {TorusGeometry} from 'three'
const block = (b, x, y, z, w, h, d, ink, yaw=0) => b.box([x,y,z],[w,h,d],ink,[0,yaw,0],0)
const beam = (b, a, c, r, ink, t=r) => b.rod(a,c,r,ink,t,5)
const post = (b, x, z, foot, crown, r, ink) => beam(b,[x,foot,z],[x,crown,z],r,ink)
function prism(b, face, back, front, ink) {
  b.hull([back,front].map(z=>face.map(([x,y])=>[x,y,z])),ink)
}
function pane(b,x,y,z,w,h) {
  block(b,x,y,z,w,h,.012,'deep')
  block(b,x,y,z+.008,w+.014,.013,.022,'end')
}
function ridge(b,x,back,front,half,eaves,peak,ink) {
  prism(b,[[x-half,eaves],[x,peak],[x+half,eaves],[x+half,eaves+.024],[x,peak+.027],[x-half,eaves+.024]],back,front,ink)
}
function lightStone(b,x,y,z,r,h,ink) {
  const pts=[[1,0],[.57,.85],[-.53,.88],[-1,-.09],[-.43,-.92],[.56,-.81]]
  b.hull([0,h].map((dy,i)=>pts.map(([a,c])=>[x+a*r*(1-i*.13),y+dy,z-c*r*.73*(1-i*.13)])),ink)
}
function windbreak(b) {
  // Pairs of staggered stones wrap the sleeper on three sides. The bed's foot is exposed.
  for (const [x,z,r] of [[-.38,.12,.127],[-.37,-.08,.139],[-.27,-.226,.143],[-.07,-.27,.14],[.14,-.25,.143],[.32,-.16,.128],[.38,.012,.116]]) {
    lightStone(b,x,0,z,r,.104,'slate')
    lightStone(b,x-.013,.092,z,r*.82,.066,'mint')
  }
  block(b,.009,.019,.033,.285,.038,.45,'sand',-.17)
  block(b,.014,.052,.051,.236,.049,.301,'sea',-.17)
  beam(b,[-.071,.095,-.127],[.154,.095,-.086],.046,'ochre')
  block(b,.237,.027,.231,.084,.054,.118,'rind',.29)
}
function bothy(b) {
  // An overturned retired hull has rising ends, dark bilges, a keel strip and clinker seams.
  block(b,0,.192,0,.58,.384,.612,'end')
  const roof=(z,w,rise)=>[[-w,.342+rise],[-w*.8,.429+rise],[-w*.39,.513+rise],[0,.54+rise],[w*.39,.513+rise],[w*.8,.429+rise],[w,.342+rise]].reverse().map(([x,y])=>[x,y,z])
  b.hull([roof(-.413,.14,.097),roof(-.262,.328,.012),roof(.084,.345,0),roof(.303,.296,.023),roof(.406,.102,.087)],'deep')
  const stations=[[-.413,.14,.097],[-.262,.328,.012],[.084,.345,0],[.303,.296,.023],[.406,.102,.087]]
  for (const [i,[z,w,y]] of stations.slice(1).entries()){
    const [pz,pw,py]=stations[i]
    beam(b,[0,.55+py,pz],[0,.55+y,z],.014,'wood')
    for (const side of [-1,1]) beam(b,[pw*.803*side,.431+py,pz],[w*.803*side,.431+y,z],.009,'sea')
  }
  block(b,-.064,.134,.312,.132,.26,.022,'rind')
  pane(b,.158,.192,.316,.091,.101)
  block(b,-.06,.021,.353,.188,.042,.068,'slate')
}
function saltbox(b) {
  // A long catslide drops toward the attached store; the masonry stack rises on the short slope.
  prism(b,[[-.364,0],[.348,0],[.348,.215],[-.077,.59],[-.364,.377]],-.292,.281,'flax')
  prism(b,[[-.41,.368],[-.079,.603],[.396,.197],[.396,.233],[-.076,.644],[-.41,.403]],-.337,.324,'brick')
  block(b,-.229,.49,-.083,.105,.341,.122,'rind')
  block(b,-.229,.672,-.083,.132,.037,.148,'clay')
  block(b,-.113,.13,.289,.132,.26,.019,'sea')
  pane(b,-.263,.219,.292,.091,.112); pane(b,.165,.139,.291,.09,.075)
  block(b,-.108,.021,.322,.182,.042,.079,'slate')
  block(b,-.084,.42,.287,.088,.095,.014,'deep')
}
function bunkRow(b) {
  // One lower brick terrace with three staggered transverse gables, doors and separate steps.
  block(b,0,.171,-.029,.888,.342,.412,'clay')
  for (const [i,x] of [-.295,0,.295].entries()) {
    const high=[.47,.513,.485][i],front=[.241,.282,.219][i]
    prism(b,[[x-.141,0],[x+.141,0],[x+.141,.348],[x,high],[x-.141,.348]],-.238,front,i===1?'flax':'sand')
    ridge(b,x,-.265,front+.032,.155,.343,high+.01,'slate')
    block(b,x-.049,.108,front+.008,.079,.216,.02,i===1?'sea':'rind')
    pane(b,x+.062,.183,front+.01,.064,.087)
    block(b,x-.045,.015,front+.041,.105,.03,.071,'slate')
  }
  for (const x of [-.137,.15]) {block(b,x,.409,-.159,.052,.174,.06,'brick');block(b,x,.499,-.159,.072,.021,.079,'rind')}
}
function clothesGreen(b) {
  for(const [x,z,h] of [[-.43,-.119,.60],[.424,-.033,.554]]) {
    lightStone(b,x,0,z,.071,.059,'slate')
    post(b,x,z,.033,h,.031,'wood')
    beam(b,[x-.048,h-.059,z],[x+.048,h-.059,z],.018,'end')
  }
  const line=[[-.43,.561,-.116],[-.18,.513,-.089],[.085,.496,-.064],[.424,.519,-.033]]
  for(let i=1;i<line.length;i++)beam(b,line[i-1],line[i],.008,'rind')
  for (const [x,y,z,w,h,ink] of [[-.277,.534,-.094,.194,.255,'flax'],[-.066,.499,-.075,.146,.184,'sea'],[.15,.505,-.052,.177,.243,'clay']]) {
    b.hull([0,.013].map(d=>[[x-w/2,y-h,z+d+.017],[x+w/2,y-h+.021,z+d+.031],[x+w*.45,y,z+d],[x-w*.45,y+.01,z+d]]),ink)
    block(b,x-.053,y+.003,z+.008,.011,.037,.017,'end')
  }
  b.pot([.257,0,.171],[[0,0],[.08,0],[.104,.064],[.109,.104],[.092,.104],[.077,.03],[0,.03]],'wood',8)
}
function bivouac(b) {
  // Bent ribs sweep into a low, open-sided palm shelter. Folded leaf bands are the roof itself.
  const profile=[[-.34,.068],[-.296,.233],[-.205,.367],[-.065,.443],[.091,.454],[.231,.424],[.32,.36]]
  for (const [i,[x,y]] of profile.slice(1).entries()) {
    const [px,py]=profile[i], over=i%2*.013
    prism(b,[[px-over,py],[x,y],[x,y+.016],[px-over,py+.018]],-.244-over,.221+over,i%2?'leaf':'kelp')
  }
  for (const z of [-.198,.174]) {
    beam(b,[-.346,.004,z],[-.296,.233,z],.016,'wood');beam(b,[.297,.001,z],[.311,.363,z],.013,'wood')
    beam(b,[.311,.363,z],[.229,.426,z],.016,'wood')
  }
  block(b,.016,.028,.044,.301,.056,.31,'ochre')
  block(b,.018,.064,-.067,.259,.037,.079,'sand')
}
function stiltHome(b) {
  for(const x of [-.208,.208])for(const z of [-.171,.169]){
    post(b,x,z,0,.271,.033,'rind')
    beam(b,[x,.07,z],[x*.44,.237,z],.014,'wood')
  }
  block(b,0,.246,0,.552,.052,.461,'end')
  prism(b,[[-.196,.27],[.196,.27],[.196,.493],[0,.654],[-.196,.493]],-.16,.127,'sand')
  ridge(b,0,-.214,.184,.268,.456,.672,'kelp')
  block(b,-.007,.361,.134,.107,.178,.02,'deep');pane(b,.126,.40,.134,.065,.08)
  for(let i=0;i<4;i++)block(b,-.018,.033+i*.055,.401-i*.05,.138,.05,.069,'wood')
  beam(b,[.079,.122,.425],[.079,.316,.238],.012,'end')
  post(b,.079,.414,0,.122,.012,'wood')
}
function longhouse(b) {
  // High ends and a low curved middle, with a woven sun screen at the open sleeping verandah.
  block(b,0,.089,0,.829,.178,.398,'rind')
  block(b,0,.197,0,.913,.04,.535,'end')
  block(b,0,.359,-.064,.801,.288,.26,'sand')
  for(const x of [-.382,-.129,.127,.382])post(b,x,.206,.211,.473,.02,'wood')
  const sections=[[-.486,.082],[-.329,.019],[.02,0],[.325,.014],[.482,.091]]
  const ring=(x,y)=>[[x,.432+y,-.299],[x,.457+y,-.299],[x,.645+y,-.013],[x,.459+y,.303],[x,.428+y,.303],[x,.609+y,-.012]]
  b.hull(sections.map(([x,y])=>ring(x,y)),'kelp')
  for (let i=1;i<sections.length;i++){
    const [a,h]=sections[i-1],[c,k]=sections[i]
    beam(b,[a,.658+h,-.014],[c,.658+k,-.014],.014,'ochre')
  }
  for(const x of [-.257,.262])block(b,x,.393,.211,.171,.114,.018,'flax')
  block(b,.01,.035,.307,.22,.07,.101,'wood');block(b,.01,.107,.263,.22,.074,.092,'wood')
}
function sistersGallery(b) {
  // Two households share a high open gallery spanning the ground-level passage.
  for(const [x,base,height,ink] of [[-.295,.186,.606,'sea'],[.282,.139,.461,'clay']]){
    const half=.151
    for(const dx of [-.124,.124])for(const z of [-.143,.144])post(b,x+dx,z,0,base,.022,'wood')
    block(b,x,(height+base)/2,0,.302,height-base,.337,ink)
    block(b,x,base,0,.338,.031,.363,'end')
    const slope=height+.114
    prism(b,[[x-half,height-.028],[x+half,height-.028],[x,slope]],-.171,.17,'sand')
    ridge(b,x,-.209,.204,.193,height-.036,slope,'rind')
    pane(b,x,height-.089,.175,.081,.081)
  }
  block(b,-.003,.262,.041,.299,.036,.169,'end')
  for(const z of [-.028,.113]){
    beam(b,[-.159,.371,z],[.148,.371,z],.014,'wood')
    for(const x of [-.117,.106])post(b,x,z,.274,.367,.011,'rind')
  }
  block(b,-.289,.239,.173,.109,.094,.015,'deep')
  for (const x of [-.14,.128])block(b,x,.332,.043,.015,.137,.08,'deep')
}
function washCourt(b) {
  // A tilted collection leaf feeds a hanging link chain over the broad communal washing basin.
  post(b,-.191,-.049,0,.442,.033,'wood')
  beam(b,[-.194,.365,-.045],[.168,.53,-.034],.022,'wood')
  const outline=[[-.32,.454,-.098],[-.207,.504,-.211],[-.017,.553,-.18],[.262,.546,-.055],[.202,.51,.025],[-.03,.482,.101],[-.233,.449,.042]]
  outline.reverse()
  b.hull([outline.map(([x,y,z])=>[x,y-.015,z]),outline],'leaf')
  beam(b,[-.247,.465,-.075],[.239,.553,-.052],.012,'kelp')
  for(let i=0;i<3;i++)b.add(new TorusGeometry(.031,.006,4,9),'brass',[.224,.462-i*.066,-.048],[0,i%2*1.3,0])
  b.pot([.217,0,-.051],[[0,0],[.115,0],[.149,.033],[.167,.162],[.159,.189],[.136,.19],[.121,.073],[0,.071]],'sea',10)
  block(b,-.104,.085,.187,.348,.17,.135,'slate')
  block(b,-.104,.185,.187,.379,.034,.154,'mint')
}
export const riverHomeRecipes=[
  ['bedroll-windbreak','Tern March','structure','camp rough sleeping stones bedroll shelter',windbreak],
  ['keel-roof-bothy','Tern March','structure','settled coast hut fisherman overturned retired hull roof',bothy],
  ['catslide-saltbox','Tern March','structure','house asymmetric roof chimney weatherboard family',saltbox],
  ['netters-bunk-row','Tern March','structure','terrace dense housing gables shore workers',bunkRow],
  ['pulley-clothes-green','Tern March','prop','neighborhood shared laundry washing drying line domestic',clothesGreen],
  ['palm-bend-bivouac','Rainward Weald','structure','camp leaf roof sleeping shelter open palm',bivouac],
  ['floodstep-stilt-home','Rainward Weald','structure','stilt dwelling steps flood raised house',stiltHome],
  ['raised-mat-longhouse','Rainward Weald','structure','communal house woven verandah saddle roof',longhouse],
  ['sisters-gallery','Rainward Weald','structure','dense houses paired high footbridge gallery passage',sistersGallery],
  ['rainchain-wash-court','Rainward Weald','prop','domestic neighborhood wash basin dipping stone rain chain',washCourt]
]

// Tern March and Rainward Weald public facilities. Fronts face +Z. Dimensions are parcel units.
import {TorusGeometry} from 'three'

const block=(b,x,y,z,w,h,d,ink,rot=[0,0,0])=>b.box([x,y,z],[w,h,d],ink,rot,0)
const strut=(b,a,c,r,ink,top=r,n=6)=>b.rod(a,c,r,ink,top,n)
const post=(b,x,z,low,high,r,ink,top=r)=>strut(b,[x,low,z],[x,high,z],r,ink,top)
const ring=(b,x,y,z,r,t,ink)=>b.add(new TorusGeometry(r,t,5,14),ink,[x,y,z])
function profile(b,points,back,front,ink){
  b.hull([back,front].map(z=>points.map(([x,y])=>[x,y,z])),ink)
}
function squareHip(b,x,y,z,w,d,ridge,h,ink){
  const row=(y,w,d)=>[[x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d],[x-w,y,z-d]]
  b.hull([row(y,w,d),row(y+.021,w,d),row(y+h,ridge,.018)],ink)
}
function cap(b,x,z,y,w,d,ink){
  profile(b,[[x-w,y],[x,y+.116],[x+w,y],[x+w,y+.023],[x,y+.142],[x-w,y+.023]],z-d,z+d,ink)
}
function openBook(b,x,y,z,size){
  for(const s of [-1,1]){
    block(b,x+s*.047*size,y,z,.098*size,.017*size,.126*size,'wood',[0,0,s*.17])
    block(b,x+s*.046*size,y+.012*size,z,.091*size,.014*size,.119*size,'flax',[0,0,s*.17])
  }
}
function rescueLocker(b) {
  // Two rescue oars flank the open-fronted locker. The slung buoy stays visible from the quay.
  block(b,0,.035,0,.528,.07,.301,'slate')
  block(b,0,.268,-.067,.44,.403,.065,'sea')
  for (const x of [-.206,.206])block(b,x,.252,.021,.034,.381,.167,'deep')
  cap(b,0,-.002,.441,.267,.146,'slate')
  ring(b,0,.305,.029,.101,.030,'flax')
  for(const a of [-.73,.76])block(b,Math.sin(a)*.1,.305+Math.cos(a)*.1,.03,.047,.052,.061,'brick',[0,0,-a])
  block(b,0,.112,-.007,.395,.037,.138,'end')
  for(const s of [-1,1]){
    const x=s*.257
    strut(b,[x*.9,.098,-.021],[x*1.32,.592,-.021],.012,'wood')
    block(b,x*1.28,.56,-.021,.045,.135,.022,'end',[0,0,-s*.206])
  }
  for(const x of [-.118,-.052,.014])ring(b,x,.139,.049,.034,.008,'ochre')
}
function lampDepot(b) {
  // A walled servicing bay with a high folding ladder and three unlit exchange lamps.
  block(b,-.035,.033,0,.556,.066,.365,'slate')
  block(b,-.024,.239,-.131,.465,.363,.058,'sand')
  block(b,.187,.244,-.026,.041,.356,.199,'clay')
  block(b,-.024,.159,.016,.423,.035,.175,'wood')
  for(const x of [-.168,-.026,.117]){
    b.pot([x,.177,.019],[[0,0],[.044,0],[.052,.012],[.037,.027],[.046,.101],[.036,.123],[0,.123]],'mint',6)
    b.pot([x,.28,.019],[[0,0],[.054,0],[.054,.014],[.025,.042],[.018,.057],[0,.058]],'deep',6)
    for(const s of [-1,1])strut(b,[x+s*.031,.196,.043],[x+s*.034,.281,.046],.005,'rind',.005,4)
  }
  squareHip(b,-.012,.416,-.038,.257,.16,.17,.093,'brick')
  for(const x of [-.34,-.237])strut(b,[x,.006,.17],[x+.071,.676,-.102],.014,'wood')
  for(let i=0;i<7;i++){const t=(i+.5)/7;strut(b,[-.341+.071*t,.006+.67*t,.17-.272*t],[-.236+.071*t,.006+.67*t,.17-.272*t],.01,'end')}
}
function readingRoom(b) {
  // The street gable follows the steps of the brickwork. An open book sits outside the glazed bay.
  block(b,0,.194,-.012,.508,.388,.407,'brick')
  cap(b,0,-.046,.375,.28,.196,'rind')
  const gable=[[-.277,.357],[.277,.357],[.277,.408],[.216,.408],[.216,.453],[.145,.453],[.145,.505],[.072,.505],[.072,.552],[-.072,.552],[-.072,.505],[-.145,.505],[-.145,.453],[-.216,.453],[-.216,.408],[-.277,.408]]
  profile(b,gable,.142,.197,'clay')
  block(b,-.064,.203,.201,.272,.216,.019,'deep')
  block(b,-.064,.201,.218,.267,.016,.019,'end')
  for(const x of [-.112,-.018])block(b,x,.202,.218,.013,.209,.021,'end')
  block(b,-.065,.094,.222,.298,.031,.064,'sand')
  block(b,.146,.136,.196,.099,.265,.014,'rind')
  post(b,-.11,.34,0,.172,.046,'slate',.033)
  block(b,-.11,.178,.341,.226,.022,.151,'rind')
  openBook(b,-.11,.202,.346,1)
}
function hearingLodge(b) {
  // The public can enter the open front; five short roof sectors follow the curved hearing bench.
  block(b,0,.025,-.019,.739,.05,.401,'slate')
  const arc=[[-.374,.099],[-.341,-.125],[-.177,-.248],[.177,-.248],[.341,-.125],[.374,.099]]
  for(let i=1;i<arc.length;i++){
    const [x,z]=arc[i-1],[u,v]=arc[i],yaw=-Math.atan2(v-z,u-x),w=Math.hypot(u-x,v-z)
    block(b,(x+u)/2,.164,(z+v)/2,w+.013,.316,.027,i%2?'wood':'end',[0,yaw,0])
    block(b,(x+u)*.443,.125,(z+v)*.443,w*.92,.039,.082,'sea',[0,yaw,0])
    post(b,x,z,.28,.439,.017,'rind')
    const sector=(h,s)=>[[x*s,h,z*s],[u*s,h,v*s],[u*.68,h+.095,v*.68],[x*.68,h+.095,z*.68]]
    // The curved, narrow canopy leaves the middle of the meeting open to daylight.
    b.hull([sector(.409,1.08).reverse(),sector(.43,1.08).reverse()],i%2?'kelp':'sea')
  }
  post(b,.374,.099,.28,.439,.017,'rind')
  block(b,0,.077,.167,.176,.057,.086,'sand')
  post(b,0,.16,.097,.24,.027,'wood')
  block(b,0,.248,.159,.134,.027,.087,'flax',[.15,0,0])
}
function slateSchool(b) {
  // A teaching slate has a short tally on its face; two paired desk-benches face it.
  block(b,0,.026,-.002,.621,.052,.566,'end')
  for(const x of [-.274,.274])for(const z of [-.227,.215])post(b,x,z,.045,z<0?.42:.537,.018,'wood')
  block(b,0,.483,-.002,.657,.032,.558,'leaf',[-.242,0,0])
  block(b,0,.262,-.18,.379,.219,.034,'wood')
  block(b,0,.264,-.157,.347,.188,.014,'deep')
  for(let i=0;i<4;i++)block(b,-.113+i*.039,.28,-.147,.009,.071,.008,'flax',[0,0,-.09])
  block(b,-.054,.28,-.14,.144,.009,.007,'flax',[0,0,.22])
  for(const z of [.009,.165]){
    block(b,.025,.119,z,.38,.033,.074,'wood')
    block(b,.025,.085,z+.069,.365,.022,.046,'end')
    for(const x of [-.114,.161])block(b,x,.079,z+.027,.029,.057,.104,'rind')
    for(const x of [-.061,.1])block(b,x,.141,z,.108,.012,.059,'slate')
  }
}
function aidPost(b) {
  // Folded wing awning, tethered stretcher and a bandage roll; the cleared front admits a carrier.
  for(const x of [-.26,.26])for(const z of [-.139,.104])post(b,x,z,0,z<0?.421:.449,.021,'wood')
  profile(b,[[-.337,.45],[-.124,.516],[.035,.482],[.119,.536],[.336,.457],[.337,.48],[.119,.561],[.035,.506],[-.124,.54],[-.337,.473]],-.203,.172,'flax')
  for(const x of [-.256,.256])block(b,x,.307,-.139,.035,.208,.051,'wood')
  block(b,0,.246,-.139,.521,.29,.021,'mint')
  for(const z of [.016,.168]) {
    strut(b,[-.252,.136,z],[.247,.136,z],.013,'wood')
    for(const s of [-1,1])strut(b,[s*.181,.003,z],[s*.147,.133,z],.012,'rind')
  }
  block(b,0,.14,.092,.374,.018,.158,'snow');block(b,-.127,.16,.092,.083,.027,.132,'mint')
  block(b,.199,.291,-.115,.08,.086,.037,'wood');strut(b,[.163,.294,-.088],[.218,.294,-.088],.028,'flax',.028,7)
}
function springKiosk(b) {
  // A public spring dispenses into a stone basin from two differently sized bamboo spouts.
  b.pot([0,0,.033],[[0,0],[.244,0],[.267,.045],[.264,.123],[.246,.143],[.216,.143],[.197,.065],[0,.064]],'slate',10)
  b.pot([0,.065,.033],[[0,0],[.198,0],[.202,.016],[0,.016]],'sea',10)
  for(const [x,h,l] of [[-.148,.463,.195],[.116,.375,.149]]) {
    post(b,x,-.149,.038,h,.035,'ochre')
    strut(b,[x,h-.055,-.143],[x,h-.099,l-.14],.030,'kelp',.027,7)
    strut(b,[x,h-.10,l-.151],[x,h-.104,l-.137],.019,'deep',.019,7)
  }
  // Arch over the two draw-points is an open lattice rather than another covered stall.
  const arc=[[-.269,.042],[-.256,.277],[-.177,.49],[-.035,.561],[.121,.528],[.229,.375],[.27,.045]]
  for(let i=1;i<arc.length;i++)strut(b,[...arc[i-1],-.154],[...arc[i],-.154],.019,'wood')
  for(const x of [-.27,.27])block(b,x,.033,-.154,.072,.066,.074,'slate')
}
function privyBlock(b) {
  block(b,0,.042,-.022,.514,.084,.368,'slate')
  block(b,0,.225,-.056,.468,.294,.272,'sand')
  block(b,0,.39,-.066,.53,.031,.339,'kelp',[.108,0,0])
  for(const x of [-.119,.122]){
    block(b,x,.213,.089,.115,.255,.021,'rind')
    block(b,x,.317,.103,.069,.029,.014,'tar')
  }
  for(const [x,h] of [[-.131,.595],[.108,.498]]){
    post(b,x,-.13,.375,h,.024,'clay')
    b.pot([x,h,-.13],[[0,0],[.027,0],[.038,.025],[.046,.028],[.046,.044],[.029,.052],[0,.052]],'rind',7)
  }
  block(b,-.131,.142,.219,.267,.284,.024,'ochre')
  block(b,.021,.142,.18,.035,.284,.115,'wood')
  for(const x of [-.211,-.128,-.042])block(b,x,.142,.233,.009,.248,.012,'end')
  block(b,.174,.019,.198,.14,.038,.114,'slate')
}
function dovecote(b) {
  // Raised clay nest tower with a spiral of landing ledges. A dispatch shelf stands under the eaves.
  b.pot([-.031,0,-.028],[[0,0],[.151,0],[.169,.041],[.119,.091],[.089,.22],[.153,.246],[.176,.281],[.153,.549],[.127,.637],[0,.637]],'clay',12)
  b.pot([-.031,.628,-.028],[[0,0],[.169,0],[.179,.025],[.075,.123],[.033,.164],[0,.17]],'leaf',12)
  for(const [a,y] of [[-.73,.379],[.34,.369],[1.49,.379],[2.8,.369],[-2.15,.379],[-.13,.492],[.91,.492],[2.1,.492],[-2.81,.492]]){
    const radius=.177-(y-.281)*.087,x=-.031+Math.sin(a)*radius,z=-.028+Math.cos(a)*radius
    block(b,x,y,z,.044,.057,.02,'tar',[0,a,0])
    block(b,x+Math.sin(a)*.017,y-.031,z+Math.cos(a)*.017,.057,.011,.055,'end',[0,a,0])
  }
  for(const x of [.113,.269])post(b,x,.113,0,.213,.015,'wood')
  block(b,.192,.216,.108,.217,.026,.112,'wood')
  block(b,.172,.237,.108,.071,.011,.068,'flax',[0,-.13,0])
  block(b,.25,.255,.112,.033,.055,.051,'deep')
}
export const watersideRecipes=[
  ['breakwater-rescue-locker','Tern March','structure','public shore rescue buoy locker oars rope safety',rescueLocker],
  ['lamplighters-depot','Tern March','structure','civic streets lighting unlit exchange lamps depot ladder',lampDepot],
  ['quayside-reading-room','Tern March','structure','public library book lectern reading stepped gable window',readingRoom],
  ['harbour-hearing-lodge','Tern March','structure','public hearing bench lodge governance petition speakers',hearingLodge],
  ['reed-slate-school','Rainward Weald','structure','village teaching school slate benches open classroom',slateSchool],
  ['canebrake-aid-post','Rainward Weald','structure','first aid stretcher cot linen roll canopy public',aidPost],
  ['spring-spout-kiosk','Rainward Weald','structure','public spring water bamboo spouts basin drinking',springKiosk],
  ['screened-privy-block','Rainward Weald','structure','public sanitation privacy toilets screens vents',privyBlock],
  ['ward-letter-dovecote','Rainward Weald','structure','ward correspondence public post letters pigeon ledges',dovecote]
]

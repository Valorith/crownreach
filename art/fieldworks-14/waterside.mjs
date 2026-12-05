// Original inhabited street and courtyard specimens. Street faces look along +Z.
import {SphereGeometry} from 'three'

const box=(b,x,y,z,w,h,d,c,rot=[0,0,0])=>b.box([x,y,z],[w,h,d],c,rot,0)
const stick=(b,a,z,r,c,t=r)=>b.rod(a,z,r,c,t,6)
const rise=(b,x,z,lo,hi,r,c,t=r)=>stick(b,[x,lo,z],[x,hi,z],r,c,t)
const oval=(b,p,s,c)=>b.add(new SphereGeometry(1,8,5),c,p,[0,0,0],s)
function section(b,outline,z0,z1,c) {
  b.hull([z0,z1].map(z=>outline.map(([x,y])=>[x,y,z])),c)
}
function hip(b,x,y,z,w,d,ridge,h,c) {
  const ring=(y,w,d)=>[[x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d],[x-w,y,z-d]]
  b.hull([ring(y,w,d),ring(y+.021,w,d),ring(y+h,ridge,.018)],c)
}
function casement(b,x,y,z,w=.071,h=.093) {
  box(b,x,y,z,w,h,.015,'deep')
  box(b,x,y-h*.49,z+.007,w+.028,.015,.032,'end')
}
function crock(b,x,z,s,c,y=0) {
  b.pot([x,y,z],[[0,0],[.058*s,0],[.082*s,.045*s],[.087*s,.098*s],[.067*s,.146*s],[.073*s,.151*s],[.054*s,.151*s],[.054*s,.128*s],[0,.128*s]],c,8)
}
function archTenement(b) {
  // Hollow masonry barrel passes right through the inhabited upper storey.
  const left=-.17,right=.17, spring=.164,crown=.288
  for (const sign of [-1,1])box(b,sign*.275,.164,0,.205,.328,.395,'sand')
  const arc=[]
  for(let i=0;i<=8;i++){
    const theta=Math.PI-i*Math.PI/8
    arc.push([Math.cos(theta)*right,spring+Math.sin(theta)*(crown-spring)])
  }
  for(let i=1;i<arc.length;i++) {
    const [a,c]=[arc[i-1],arc[i]]
    section(b,[a,c,[c[0],.336],[a[0],.336]],-.198,.198,'sand')
    section(b,[a,c,[c[0]*1.13,c[1]+.026],[a[0]*1.13,a[1]+.026]],.198,.211,i%2?'end':'flax')
  }
  for(const x of [left-.015,right+.015])box(b,x,.082,.203,.033,.164,.024,'end')
  box(b,0,.411,0,.756,.17,.394,'brick')
  hip(b,0,.494,0,.414,.226,.224,.147,'slate')
  for(const x of [-.24,0,.24])casement(b,x,.421,.201,.094,.094)
  for(const x of [-.27,.27])box(b,x,.13,.201,.069,.071,.013,'rind')
}
function lanternLodgings(b) {
  // An old round lookout has domestic shutters, an external door and a small belvedere.
  b.pot([0,0,0],[[0,0],[.248,0],[.254,.06],[.229,.396],[.213,.492],[.229,.508],[0,.508]],'sand',10)
  b.pot([0,.49,0],[[0,0],[.282,0],[.282,.028],[.238,.039],[0,.039]],'sea',10)
  for(let i=0;i<6;i++) {
    const a=i*Math.PI/3
    rise(b,.181*Math.sin(a),.181*Math.cos(a),.527,.672,.016,'wood')
  }
  b.pot([0,.665,0],[[0,0],[.247,0],[.247,.021],[.092,.106],[.029,.118],[.017,.15],[0,.154]],'sea',10)
  box(b,0,.13,.231,.109,.257,.021,'rind');casement(b,0,.35,.23,.084,.073)
  for(const sign of [-1,1])box(b,.093*sign,.348,.211,.049,.088,.019,'sea',[0,.36*sign,0])
  box(b,0,.022,.268,.148,.044,.074,'slate')
}
function orielHome(b) {
  // Projecting, three-sided window crosses the floor band. Corbels carry it above the alley.
  box(b,-.033,.188,-.02,.421,.376,.389,'clay')
  box(b,-.033,.512,-.007,.472,.277,.442,'flax')
  box(b,-.033,.381,-.007,.483,.027,.453,'rind')
  hip(b,-.032,.645,-.007,.262,.251,.087,.182,'brick')
  const ring=(y,w,z)=>[[-w,y,.177],[-w,y,z-.034],[-w*.63,y,z],[w*.63,y,z],[w,y,z-.034],[w,y,.177]]
  b.hull([ring(.316,.066,.257),ring(.391,.137,.34),ring(.551,.137,.34)],'end')
  b.hull([ring(.549,.15,.353),ring(.571,.15,.353),ring(.631,.041,.253)],'slate')
  casement(b,0,.478,.34,.115,.112)
  for(const side of [-1,1])box(b,side*.114,.479,.327,.061,.10,.012,'deep',[0,.59*side,0])
  box(b,-.098,.127,.184,.105,.254,.018,'deep')
  box(b,-.094,.02,.228,.163,.04,.083,'slate')
}
function stairFlat(b) {
  box(b,-.105,.258,-.045,.426,.516,.408,'brick')
  section(b,[[-.344,.514],[.131,.514],[.131,.595],[-.344,.668]],-.279,.184,'slate')
  box(b,.152,.249,.152,.133,.037,.162,'wood')
  for(let i=0;i<6;i++) {
    const h=.041+i*.038,z=.428-i*.047
    box(b,.157,h/2,z,.139,h,.05,'end')
  }
  for(const [y,z] of [[.056,.425],[.253,.185]])rise(b,.239,z,y,y+.128,.012,'wood')
  stick(b,[.239,.174,.438],[.239,.393,.18],.014,'wood')
  box(b,.108,.362,.098,.018,.187,.071,'deep')
  box(b,-.169,.105,.168,.095,.21,.018,'deep')
  casement(b,-.155,.392,.165,.099,.112);casement(b,.002,.377,.165,.067,.083)
  box(b,-.15,.637,-.124,.073,.116,.078,'clay')
}
function bakeClose(b) {
  // Open bake court with an earthen dome, brick arch, stored peel and a covered wood niche.
  box(b,-.089,.093,0,.504,.186,.406,'rind')
  b.add(new SphereGeometry(1,10,5,0,Math.PI*2,0,Math.PI/2),'clay',[-.089,.185,-.009],[0,0,0],[.248,.225,.207])
  section(b,[[-.213,.148],[.029,.148],[.029,.241],[-.026,.292],[-.154,.292],[-.213,.235]],.138,.229,'brick')
  section(b,[[-.179,.161],[-.006,.161],[-.006,.222],[-.044,.257],[-.138,.257],[-.179,.223]],.225,.232,'tar')
  box(b,-.09,.149,.238,.275,.029,.085,'slate')
  rise(b,-.17,-.117,.298,.471,.043,'wood');rise(b,-.17,-.117,.469,.496,.054,'clay')
  for(const z of [-.102,.161])rise(b,.34,z,0,.231,.021,'wood')
  box(b,.25,.223,.03,.256,.035,.339,'kelp',[0,0,-.16])
  for(const [x,y] of [[.2,.041],[.283,.041],[.246,.109]])stick(b,[x,y,-.108],[x,y,.138],.04,'end')
  stick(b,[-.324,.023,.206],[-.335,.423,.082],.011,'wood')
  oval(b,[-.335,.431,.077],[.042,.055,.016],'end')
}
function bootThreshold(b) {
  box(b,0,.037,0,.519,.074,.328,'slate')
  for(const x of [-.196,.196])rise(b,x,-.117,.064,.325,.018,'wood')
  stick(b,[-.224,.323,-.117],[.225,.323,-.117],.02,'wood')
  for(const [x,h] of [[-.09,.113],[.029,.095]]){
    box(b,x,.318-h/2,-.105,.067,h,.055,'rind')
    box(b,x,.316-h,-.073,.069,.045,.099,'wood')
  }
  for(const x of [-.094,.094])rise(b,x,.069,.071,.144,.014,'ink')
  box(b,0,.146,.069,.20,.032,.017,'slate')
  for(const x of [-.14,.14])box(b,x,.096,.118,.04,.044,.128,'ochre')
}
function raftCourt(b) {
  // Bamboo beams support an L-shaped deck and a low rounded cabin with an open water-side court.
  for(const x of [-.324,-.216,-.108,0,.108,.216,.324])stick(b,[x,.049,-.292],[x,.049,.289],.049,'ochre')
  box(b,0,.106,0,.78,.046,.55,'wood')
  box(b,-.147,.225,-.047,.354,.197,.324,'sand')
  const shell=z=>[[-.359,.308,z],[-.33,.407,z],[-.216,.479,z],[-.112,.487,z],[.002,.434,z],[.052,.31,z]].reverse()
  b.hull([shell(-.246),shell(.145)],'leaf')
  box(b,-.138,.208,.12,.095,.151,.018,'deep');casement(b,-.258,.237,.121,.069,.064)
  for(const [x,z] of [[.331,-.203],[.331,.193],[-.326,.19]])rise(b,x,z,.128,.231,.016,'wood')
  stick(b,[.331,.213,-.203],[.331,.213,.193],.008,'flax')
  box(b,.209,.144,.181,.174,.022,.073,'mint')
}
function screenDuplex(b) {
  // A V roof channels rain between the two rooms; freestanding angled screens shelter their doors.
  box(b,0,.037,-.041,.736,.074,.352,'rind')
  for(const s of [-1,1]) {
    const x=s*.186
    const l=x-.177,r=x+.177
    section(b,[[l,.069],[r,.069],[r,.391+Math.abs(r)*.399],[l,.391+Math.abs(l)*.399]],-.22,.058,'sand')
    box(b,x,.214,.065,.11,.264,.018,'deep')
    box(b,s*.274,.192,.167,.154,.235,.034,'ochre',[0,s*.56,0])
    for(const k of [-.04,0,.04])box(b,s*.274+k,.194,.192-k*s*.56,.011,.208,.014,'wood',[0,s*.56,0])
  }
  section(b,[[-.405,.559],[0,.389],[.405,.553],[.405,.582],[0,.426],[-.405,.59]],-.251,.175,'kelp')
  stick(b,[0,.424,-.25],[0,.424,.22],.015,'sea')
  crock(b,0,.211,.69,'sea')
}
function figLodge(b) {
  const root=[-.072,.08,-.039],fork=[-.034,.371,-.024]
  oval(b,[-.072,.04,-.039],[.116,.04,.115],'wood')
  for (const [x,z] of [[-.22,.152],[.141,.21],[.174,-.121],[-.181,-.143]])stick(b,[x,.032,z],root,.032,'wood',.061)
  stick(b,root,fork,.073,'wood',.056)
  stick(b,fork,[-.173,.71,-.027],.053,'wood',.027)
  stick(b,fork,[.211,.674,-.043],.049,'wood',.026)
  box(b,.017,.389,.028,.508,.047,.309,'end')
  box(b,.048,.493,.018,.273,.166,.234,'sand')
  hip(b,.051,.574,.023,.186,.164,.058,.104,'kelp')
  box(b,.05,.473,.14,.078,.123,.014,'rind')
  for(const x of [-.209,-.128])stick(b,[x,.006,.233],[x+.036,.398,.143],.012,'wood')
  for(let i=0;i<5;i++){const t=(i+.5)/5;stick(b,[-.211+.036*t,.006+.392*t,.233-.09*t],[-.125+.036*t,.006+.392*t,.233-.09*t],.009,'end')}
  oval(b,[-.183,.741,-.049],[.205,.107,.166],'kelp');oval(b,[.226,.72,-.069],[.173,.101,.157],'leaf')
}
function cookCourt(b) {
  // The ridge beam visibly carries both smoke hoods above the household hearths.
  box(b,-.063,.06,0,.552,.12,.311,'slate')
  for(const [x,w,h] of [[-.181,.142,.446],[.071,.113,.398]]) {
    b.pot([x,.119,.035],[[0,0],[w*.37,0],[w*.63,.038],[w*.6,.087],[w*.5,.10],[w*.61,.105],[w*.61,.119],[w*.44,.119],[w*.44,.097],[0,.097]],'tar',8)
    b.pot([x,h,-.002],[[0,0],[w,0],[w,.017],[.045,.117],[.043,.215],[.055,.224],[0,.224]],'clay',8)
    rise(b,x,-.002,h+.223,.685,.013,'rind')
  }
  for(const x of [-.295,.185]){rise(b,x,-.12,.115,.683,.019,'wood');stick(b,[x,.681,-.12],[x,.681,.012],.018,'wood')}
  stick(b,[-.295,.681,-.004],[.185,.681,-.004],.018,'wood')
  box(b,.287,.178,.01,.134,.03,.297,'end')
  for(const z of [-.104,.122])rise(b,.294,z,0,.169,.019,'wood')
  crock(b,.291,-.041,.45,'mint',.194)
}
function matRoofYard(b) {
  // A roof terrace with an outdoor mat frame rises over the family sleeping room.
  box(b,-.027,.234,-.023,.616,.468,.434,'sand')
  box(b,-.027,.48,-.023,.671,.032,.492,'wood')
  for(const x of [-.321,.267])rise(b,x,-.21,.49,.636,.018,'rind')
  stick(b,[-.321,.629,-.21],[.267,.629,-.21],.014,'wood')
  for(const [x,w,c] of [[-.196,.157,'ochre'],[.011,.127,'flax']]){
    box(b,x,.525,-.017,w,.027,.239,c);stick(b,[x-w*.5,.552,.084],[x+w*.5,.552,.084],.031,'end')
  }
  box(b,-.213,.153,.202,.118,.294,.021,'deep')
  casement(b,.023,.297,.2,.108,.094)
  for(const z of [.024,.121])stick(b,[.366,.006,z],[.292,.544,z],.012,'wood')
  for(let i=0;i<6;i++){const t=(i+.5)/6;stick(b,[.366-.074*t,.006+.538*t,.017],[.366-.074*t,.006+.538*t,.128],.01,'end')}
}
function cradleNook(b) {
  // Slung cradle under a folded cloth canopy. Both ends hang from the same forked timber.
  box(b,-.078,.027,-.077,.321,.054,.223,'slate')
  stick(b,[-.086,.05,-.099],[-.06,.507,-.073],.042,'wood',.03)
  for(const x of [-.264,.258])stick(b,[-.056,.414,-.073],[x,.544,.075],.028,'wood',.018)
  section(b,[[-.305,.54],[-.033,.617],[.302,.529],[.299,.555],[-.033,.643],[-.306,.562]],-.163,.126,'sand')
  for(const [x,y] of [[-.262,.529],[.253,.529]])stick(b,[x,y,.068],[x*.7,.265,.068],.008,'flax')
  const cradleSection=(z,w,y0)=>[[-w,.27,z],[-.11,.173+y0,z],[.009,.151+y0,z],[.109,.175+y0,z],[w,.268,z],[.077,.239+y0,z],[-.065,.237+y0,z]]
  b.hull([cradleSection(.005,.164,.005),cradleSection(.133,.166,0)],'sea')
  oval(b,[-.051,.227,.069],[.072,.026,.044],'flax')
}
function potGarden(b) {
  // A half-flight cut into the lane wall gives access to three planting ledges.
  for(let i=0;i<4;i++){
    const h=.09+i*.083,x=.255-i*.171
    box(b,x,h/2,0,.173,h,.312,'slate')
    box(b,x,h+.008,0,.186,.018,.333,'mint')
  }
  for(const [x,y,z,s,c] of [[-.263,.358,-.039,.91,'clay'],[-.087,.275,.019,.79,'ochre'],[.085,.192,-.038,.71,'sea']]) {
    crock(b,x,z,s,c,y)
    const base=y+.13*s
    for(const [dx,dz,dy] of [[.082,.035,.116],[-.064,.039,.086],[.017,-.062,.152],[-.041,-.027,.103]]) {
      const leaf=[[-.006,0],[.022,dy*.35],[.03,dy*.65],[.004,dy],[-.021,dy*.57]]
      const side=Math.atan2(dz,dx)
      const points=lift=>leaf.map(([w,h])=>[x+dx*(h/dy)-w*Math.sin(side),base+(h+lift)*s,z+dz*(h/dy)+w*Math.cos(side)])
      b.hull([points(0),points(.007)],dx<0?'kelp':'leaf')
    }
  }
}
export const watersideRecipes=[
  ['tide-arch-tenement','Tern March','structure','tenement apartment inhabited passage arch masonry lane',archTenement],
  ['lantern-top-lodgings','Tern March','structure','converted round lookout shutters home belvedere',lanternLodgings],
  ['oriel-merchant-home','Tern March','structure','merchant oriel bay window family street',orielHome],
  ['stair-entry-flat','Tern March','structure','lower upper flats separate entries stair handrail',stairFlat],
  ['bake-oven-close','Tern March','structure','communal bread oven court wood niche peel',bakeClose],
  ['boot-scrape-threshold','Tern March','prop','entrance household boots wet footwear scraper threshold',bootThreshold],
  ['raft-court-dwelling','Rainward Weald','structure','lashed float raft bamboo residential court domed cabin',raftCourt],
  ['bamboo-screen-duplex','Rainward Weald','structure','paired house butterfly roof woven screen doors',screenDuplex],
  ['fig-crutch-tree-lodge','Rainward Weald','structure','fig tree fork house family ladder foliage',figLodge],
  ['two-hearth-cook-court','Rainward Weald','structure','shared cooking hearth pots chimneys court',cookCourt],
  ['matmakers-roof-yard','Rainward Weald','structure','house mat weaving roll roof terrace ladder',matRoofYard],
  ['sling-cradle-nook','Rainward Weald','prop','cradle cloth sling infant sleeping canopy',cradleNook],
  ['stairwell-pot-garden','Rainward Weald','prop','domestic steps planting ledges pots garden lane',potGarden]
]

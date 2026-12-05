import {BufferGeometry,Float32BufferAttribute} from 'three'
import {steps,tau,palette as p,contours,bed,cobble,spine} from './relief-tools.mjs'
const coast='Tern March',desert='Ochre March',rain='Rainward Weald',ice='White Reach'
const pair=(id,region,tags,sculpt)=>[id,region,'scenery',tags,bench=>{
  // Collect triangles by pigment before adding the low-poly facets to the single mesh.
  const faces=new Map()
  const b=Object.create(bench)
  b.face=(a,c,d,ink)=>{if(!faces.has(ink))faces.set(ink,[]);faces.get(ink).push(...a,...c,...d)}
  sculpt(b)
  for(const [ink,vertices] of faces){const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(vertices,3));g.computeVertexNormals();bench.add(g,ink)}
}]
const bowl=(b,x,z,w,d,h,ink,lip,inside)=>bed(b,x,z,w,d,[[1,0],[.92,h*.55,ink],[.71,h,lip],[.47,h*.62,inside],[.27,h*.23,inside]],13)
export const pieces=[
 pair('gannet-spire',coast,'sea stack needle',b=>{
   contours(b,7,[[1,0],[.72,.12,p.rock],[.41,.38,p.chalk],[.24,.49,p.chalk],[.05,.61,p.rock]],(a,r,h)=>[.21*r*Math.cos(a)+h*.16,h,.20*r*Math.sin(a)-h*.09])
   cobble(b,-.21,.08,.13,.10,.091,p.rock)
 }),
 pair('twins-tombolo',coast,'isthmus islands sandbar',b=>{
   spine(b,[[-.36,-.08,.09,.08],[-.19,-.09,.074,.058],[0,.018,.045,.038],[.19,.11,.065,.05],[.35,.10,.12,.07]],p.sand)
   cobble(b,-.29,-.07,.145,.17,.23,p.rock);cobble(b,.28,.11,.12,.11,.15,p.kelp)
 }),
 pair('bellmouth-blowhole',coast,'marine chimney vent',b=>{
   contours(b,12,[[1,0],[.82,.13,p.rock],[.57,.17,p.kelp],[.47,.29,p.rock],[.40,.30,p.chalk],[.23,.23,p.rock],[.20,.035,'#405959']],(a,r,h)=>[.37*r*Math.cos(a)+h*.25,h,.30*r*Math.sin(a)])
 }),
 pair('tilted-slate-pages',coast,'outcrop dipping strata',b=>{
   for(let i=0;i<5;i++){const z=(i-2)*.093,h=.14+i*.036
     b.hull([-.34,.28].map((x,k)=>[[x,0,z-.046],[x,0,z+.043],[x+.02,h*(k?.83:1),z+.113],[x+.014,h*(k?.83:1)+.018,z+.06]]),i%2?p.rock:'#a8aea0')}
 }),
 pair('rounded-tafoni',coast,'honeycomb pockets rock',b=>{
   // Connected pockets with a lobed outline and a dark recessed floor in each eye.
   for(const [x,z,r,h] of [[-.17,-.08,.18,.19],[.11,-.11,.19,.23],[.01,.12,.16,.14],[.245,.10,.12,.12],[-.245,.14,.10,.09]])bowl(b,x,z,r,r*.85,h,p.rock,p.chalk,'#898571')
 }),
 pair('gloaming-grotto',coast,'sea cave hanging cliff',b=>{
   // Five radial sections leave a real mouth. A dark back wall terminates the recess.
   const outline=[[-1,0],[-.92,.60],[-.57,.96],[.07,1],[.68,.84],[1,.42],[1,0]]
   const inner=[[-.62,0],[-.61,.31],[-.37,.55],[.04,.61],[.41,.48],[.63,.24],[.65,0]]
   const pt=(v,z,w,h)=>[v[0]*w,v[1]*h,z]
   const face=(a,c,d,e,ink)=>{b.face(a,c,d,ink);b.face(a,d,e,ink)}
   for(let i=0;i<outline.length-1;i++){
     const j=i+1
     const a=pt(outline[i],.22,.355,.36),c=pt(outline[j],.22,.355,.36)
     const d=pt(inner[j],.22,.355,.36),e=pt(inner[i],.22,.355,.36)
     const back=pt(inner[i],-.13,.21,.20),next=pt(inner[j],-.13,.21,.20)
     face(a,e,d,c,i===2||i===3?p.kelp:'#a4a08b')
     face(e,back,next,d,'#696e65')
     face(a,c,pt(outline[j],-.22,.29,.29),pt(outline[i],-.22,.29,.29),p.rock)
     b.face(back,[0,0,-.15],next,'#434d49')
   }
   cobble(b,-.26,.23,.10,.12,.07,p.kelp)
 }),
 pair('raised-strandlines',coast,'uplift beach ridges',b=>{
   for(let i=0;i<3;i++)spine(b,steps(9,t=>[(t-.5)*(.76-i*.08),-.24+i*.17+.094*Math.sin(t*3.4+i*.37),.016+.054*Math.sin(t*Math.PI),(.040+.034*i)*(.32+.68*Math.sin(t*Math.PI))]),[p.sand,p.chalk,p.kelp][i])
   cobble(b,-.32,.19,.061,.048,.056,p.rock)
 }),
 pair('rotated-slump',coast,'landslip detached bench',b=>{
   for(const [x,z,w,h,tilt] of [[-.17,-.12,.19,.34,-.11],[.02,.08,.14,.18,-.06],[.20,.19,.12,.078,-.025]]){
     contours(b,7,[[1,0],[1,h*.65,p.rock],[.94,h,p.kelp]],(a,r,y,k)=>[x+w*r*Math.cos(a),y+(k?tilt*Math.sin(a):0),z+.17*r*Math.sin(a)])}
 }),
 pair('ochre-debris-fan',desert,'alluvial fan distributaries',b=>{
   for(let i=-3;i<=3;i++)spine(b,steps(6,t=>[t*.36*Math.sin(i*.30),-.29+t*.63*Math.cos(i*.30),.022+.037*t,.03+.10*(1-t)]),i%2?p.sand:'#cf9265')
   cobble(b,0,-.28,.10,.10,.17,p.rust)
 }),
 pair('wind-keels',desert,'yardang prow wind erosion',b=>{
   for(const [x,z,l] of [[-.24,.03,.28],[-.01,-.03,.34],[.235,.05,.23]])
     spine(b,[[x,z-l,.012,.024],[x-.035,z-l*.65,.040,.07],[x,z+l*.28,.087,.145],[x+.01,z+l*.67,.091,.25],[x+.02,z+l,.035,.20]],p.sand)
 }),
 pair('breached-cinder-cone',desert,'volcanic scoria breach',b=>{
   contours(b,16,[[1,0],[.68,.17,p.cinder],[.46,.35,p.rust],[.31,.31,p.cinder],[.13,.09,'#695552']],(a,r,h)=>{
     const notch=Math.max(.15,1-.92*Math.max(0,Math.cos(a-.7))**8)
     return [.36*r*Math.cos(a),h*notch,.36*r*Math.sin(a)]})
 }),
 pair('rope-lava-toe',desert,'lava folds basalt',b=>{
   for(let i=0;i<6;i++)spine(b,steps(9,t=>[(t-.5)*(.73-.047*i),-.29+i*.093+.085*Math.sin(t*Math.PI),.044,.060+.011*i]),i%2?p.cinder:'#8e7772')
 }),
 pair('star-dune',desert,'aeolian star sand summit',b=>{
   for(const [a,l] of [[0,.42],[1.64,.35],[3.18,.41],[4.86,.29]])spine(b,steps(6,t=>[l*t*Math.cos(a+t*.55),l*t*Math.sin(a+t*.55),.115*(1-t)+.014,.34*(1-t)+.015]),p.sand)
 }),
 pair('hanging-pouroff',desert,'dry waterfall lip plunge pool',b=>{
   for(const x of [-.23,.23])cobble(b,x,-.05,.16,.24,.29,p.rust)
   bed(b,0,-.18,.28,.13,[[1,0],[.91,.22,p.rust],[.98,.235,p.sand]],8)
   bowl(b,0,.22,.195,.16,.076,p.clay,p.sand,p.rust)
 }),
 pair('onionstone-dome',desert,'exfoliation dome peeling slab',b=>{
   bed(b,.025,0,.30,.25,[[1,0],[.98,.107,p.rust],[.80,.24,p.sand],[.46,.32,p.sand],[.14,.35,'#e0bb90']],12)
   for(let j=0;j<2;j++)spine(b,steps(10,t=>{const a=.8+t*2.9;return [(.35+.041*j)*Math.cos(a),(.28+.05*j)*Math.sin(a),.026,.067-.014*j]}),p.rust)
 }),
 pair('playa-shards',desert,'desiccation cracks polygon mud',b=>{
   for(const [x,z,r,h] of [[0,0,.126,.044],[-.215,0,.095,.06],[.217,.015,.085,.055],[.105,.177,.098,.044],[-.105,.17,.094,.065],[-.09,-.18,.10,.052],[.14,-.177,.12,.06]]){
     contours(b,5,[[1,0],[.94,h,p.clay],[.54,h*.68,p.sand]],(a,d,y)=>[x+r*d*Math.cos(a+.2),y,z+r*d*Math.sin(a+.2)])}
 }),
 pair('travertine-ladder',rain,'terraced mineral springs pools',b=>{
   for(let i=0;i<4;i++){const x=-.08+i*.043,z=-.24+i*.146,h=.28-i*.059
     bed(b,x,z,.20+i*.024,.11,[[1,0],[.97,h-.018,p.loam],[.94,h,p.chalk],[.72,h-.024,p.jade]],12)}
 }),
 pair('treefall-pit',rain,'windthrow root plate hollow',b=>{
   bowl(b,-.10,.07,.23,.19,.09,p.loam,p.fern,p.loam)
   b.orb([.11,.18,-.10],[.078,.235,.185],p.loam,[.12,0,-.28])
   for(let i=0;i<5;i++){const z=-.23+i*.065;b.rod([.13,.15,z],[.27+.022*Math.sin(i),.09+.04*i,z+.02],.019,'#a78a61',.005)}
 }),
 pair('grike-pavement',rain,'limestone pavement deep fissures',b=>{
   for(let i=0;i<3;i++)for(let j=0;j<3;j++){
     const x=(i-1)*.22+.021*Math.sin(j),z=(j-1)*.20
     bed(b,x,z,.147,.119,[[.87,0],[1,.10+.014*i,p.rock],[.90,.126+.014*i,p.chalk]],4,.72)}
 }),
 pair('rivers-meet',rain,'confluence sediment divide',b=>{
   spine(b,[[-.34,-.27,.045,.045],[-.23,-.12,.065,.085],[-.15,.03,.055,.075],[-.03,.31,.018,.026]],p.fern)
   spine(b,[[.33,-.28,.06,.05],[.26,-.12,.07,.08],[.15,.04,.065,.065],[.08,.29,.025,.025]],p.loam)
   spine(b,[[0,-.30,.12,.07],[0,-.10,.066,.054],[.02,.05,.009,.021]],p.sand)
 }),
 pair('forest-doline',rain,'sinkhole scalloped karst rim',b=>{
   contours(b,15,[[1,0],[.97,.15,p.loam],[.77,.19,p.fern],[.60,.17,p.fern],[.37,.045,p.rock],[.12,.016,'#455b4f']],(a,r,h)=>[(.34+.045*Math.cos(3*a))*r*Math.cos(a),h*(1+.18*Math.sin(a)),.31*r*Math.sin(a)])
 }),
 pair('bridal-veil-ledge',rain,'waterfall bedrock veil',b=>{
   bed(b,0,-.10,.34,.16,[[1,0],[.95,.29,p.rock],[.87,.34,p.fern]],8)
   for(const [x,w,h] of [[-.12,.042,.33],[-.015,.055,.335],[.11,.031,.315]]){
     spine(b,[[x,-.056,w,h],[x,.027,w,h],[x+.006,.068,w,h*.90],[x+.011,.119,w,.032],[x+.012,.205,w*.9,.016]],'#abccc1')}
 }),
 pair('scree-choke',rain,'boulder jam gorge chute',b=>{
   for(const [x,z,w,d,h] of [[-.22,-.09,.12,.22,.24],[.23,.08,.14,.23,.18],[-.08,.07,.11,.11,.10],[.105,-.02,.092,.11,.13],[-.07,-.20,.095,.08,.083],[.10,.23,.066,.08,.046]])cobble(b,x,z,w,d,h,p.rock)
   spine(b,[[-.29,-.11,.038,.05,.13],[-.06,-.04,.042,.05,.16],[.21,.07,.036,.046,.13]],'#8f7e62')
 }),
 pair('dark-nunatak',ice,'rock summit ice sheet',b=>{
   bed(b,0,0,.38,.27,[[1,0],[.90,.062,p.ice],[.75,.082,p.snow]],10)
   contours(b,6,[[1,.04],[.77,.22,p.slate],[.43,.37,p.rock],[.05,.54,p.rock]],(a,r,h)=>[.205*r*Math.cos(a)-h*.12,h,.18*r*Math.sin(a)+h*.12])
 }),
 pair('tundra-polygons',ice,'ice wedge tundra frost cells',b=>{
   for(const [x,z,r] of [[-.18,-.13,.151],[.10,-.15,.13],[-.26,.11,.12],[.00,.09,.135],[.25,.05,.115],[.15,.26,.09]]){
     bed(b,x,z,r*.96,r,[[1,0],[.96,.058,p.ice],[.82,.085,p.snow],[.60,.064,'#9a937d']],6,.24)}
 }),
 pair('hanging-icefall',ice,'glacier icefall tongue cliffs',b=>{
   // A stepped, dislocated block front descending to a broad foot.
   for(const [x,z,w,d,h,lean] of [[-.16,-.18,.145,.13,.32,-.028],[.08,-.19,.14,.14,.38,.02],[.25,-.10,.10,.10,.29,.032],
     [-.21,.005,.111,.095,.245,-.025],[.01,.005,.113,.105,.24,.024],[.20,.078,.09,.085,.17,.025],
     [-.13,.17,.123,.078,.128,-.014],[.078,.203,.12,.085,.093,.02],[.009,.31,.14,.057,.045,.01]]){
     contours(b,4,[[.96,0],[.92,h*.80,p.ice],[.83,h,p.snow]],(a,r,y,k)=>[
       x+w*r*Math.cos(a+.52)+lean*k/2,y+(k?.016*Math.sin(a):0),z+d*r*Math.sin(a+.52)])
   }
 }),
 pair('drumlin-flight',ice,'streamlined glacial hills',b=>{
   for(const [x,z,l,w,h] of [[-.21,.05,.25,.10,.10],[.02,-.025,.36,.12,.17],[.26,.09,.22,.073,.084]]){
     spine(b,steps(9,t=>[x+.05*(t-.5),z+l*(t*2-1),.01+w*Math.sin(Math.PI*t)**.75,h*Math.sin(Math.PI*t)**.72*(1.18-.58*t)+.008]),'#a5afa1')}
 }),
 pair('kettle-tarn',ice,'glacial lake kettle shore',b=>{
   bed(b,0,0,.36,.255,[[1,0],[.94,.09,p.slate],[.86,.105,p.snow],[.65,.065,p.ice],[.60,.061,'#5d919f']],14,.35)
   cobble(b,-.237,-.09,.106,.076,.14,p.slate)
 }),
 pair('ice-floe-lead',ice,'pack ice open water lead',b=>{
   for(const [x,z,w,d,a] of [[-.23,-.16,.18,.13,.2],[-.17,.12,.19,.15,.55],[.17,-.19,.16,.115,.60],[.26,.075,.13,.16,.36],[.09,.262,.087,.073,.1]]){
     bed(b,x,z,w,d,[[.92,0],[1,.047,p.ice],[.94,.071,p.snow]],6,a)}
 }),
 pair('avalanche-runout',ice,'avalanche debris levees runout',b=>{
   for(const side of [-1,1])spine(b,steps(7,t=>[side*(.076+t*.155),-.34+t*.51,.047,.098-.054*t]),p.snow)
   for(const [x,z,w,h] of [[-.12,.14,.096,.11],[.02,.13,.10,.12],[.17,.19,.088,.078],[-.215,.23,.087,.071],[-.035,.28,.102,.075],[.095,.30,.071,.055]])cobble(b,x,z,w,w*.78,h,p.ice)
 })
]

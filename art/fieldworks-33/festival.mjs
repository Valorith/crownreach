// Original festival miniatures. The empty stands and instruments are exhibition pieces.
const coast='Tern March', desert='Ochre March', marsh='Rainward Weald', ice='White Reach'
const flat=[Math.PI/2,0,0]
const slab=(b,x,y,z,w,h,d,m)=>b.box([x,y,z],[w,h,d],m)
const post=(b,x,z,h,r,m)=>b.rod([x,0,z],[x,h,z],r,m)
const rail=(b,points,r,m)=>points.slice(1).forEach((p,i)=>b.rod(points[i],p,r,m))
const plinth=(b,w,d,m='slate')=>slab(b,0,.035,0,w,.07,d,m)
const disk=(b,x,y,z,r,h,m)=>b.rod([x,y,z],[x,y+h,z],r,m,r,14)

export const pieces=[
 ['harbour-lyre',coast,'prop','music strings harbour',b=>{
   plinth(b,.32,.24,'wood')
   b.orb([0,.15,0],[.18,.11,.078],'end')
   for(const s of [-1,1])rail(b,[[s*.09,.16,0],[s*.21,.32,0],[s*.20,.49,0]],.031,'wood')
   b.rod([-.22,.48,0],[.22,.48,0],.028,'brass')
   for(const x of [-.14,-.07,0,.07,.14])b.rod([x*.7,.16,.048],[x,.48,.015],.008,'flax')
 }],
 ['tide-ring-quoits',coast,'prop','game quoits rings',b=>{
   b.orb([0,.035,0],[.32,.045,.22],'sand')
   for(const [x,z,h] of [[-.16,-.05,.18],[.13,-.055,.25],[0,.11,.14]])post(b,x,z,h,.024,'wood')
   b.hoop([.13,.081,-.055],.073,.018,'sea',flat)
   b.hoop([-.16,.079,-.05],.069,.018,'brick',flat)
   b.hoop([.08,.077,.12],.061,.016,'flax',flat)
 }],
 ['homecoming-keel-arch',coast,'structure','remembrance keel ribs',b=>{
   for(const s of [-1,1]){
     slab(b,s*.23,.05,0,.16,.10,.30,'slate')
     for(const z of [-.075,.075])rail(b,[[s*.23,.10,z],[s*.24,.27,z],[s*.15,.42,z],[s*.035,.50,z]],.032,'end')
   }
   slab(b,0,.50,0,.11,.076,.22,'sea')
   b.rod([0,.49,0],[0,.38,0],.01,'flax')
   b.hoop([0,.35,0],.034,.012,'brass')
 }],
 ['shell-light-litter',coast,'prop','procession lantern carried',b=>{
   for(const x of [-.085,.085])b.rod([x,.062,-.31],[x,.062,.31],.023,'wood')
   slab(b,0,.092,0,.25,.05,.31,'deep')
   b.pot([0,.11,0],[[0,0],[.1,.01],[.14,.16],[.078,.25],[0,.26]],'flax')
   for(let i=0;i<6;i++){
     const a=i*Math.PI/3,x=Math.cos(a),z=Math.sin(a)
     rail(b,[[x*.10,.12,z*.10],[x*.14,.27,z*.14],[x*.076,.36,z*.076]],.011,'brass')
   }
   b.hoop([0,.40,0],.04,.01,'wood')
 }],
 ['sailcloth-puppet-booth',coast,'structure','theatre puppets cloth',b=>{
   plinth(b,.56,.28,'wood')
   for(const x of [-.235,.235])post(b,x,-.035,.51,.021,'end')
   slab(b,0,.145,0,.50,.19,.22,'sea')
   slab(b,0,.245,.035,.54,.037,.20,'end')
   slab(b,0,.49,-.035,.55,.066,.18,'brick')
   for(const s of [-1,1])b.box([s*.207,.385,-.026],[.075,.16,.07],'flax',[0,0,-s*.11])
   for(const [x,h,m] of [[-.078,.32,'clay'],[.066,.345,'mint']]){
     b.rod([x,.235,.02],[x,h,.02],.021,m,.032)
     b.orb([x,h+.024,.02],[.029,.033,.027],'sand')
   }
 }],
 ['ochre-jar-drums',desert,'prop','music percussion ceramic',b=>{
   b.orb([0,.021,0],[.32,.025,.22],'ochre')
   for(const [x,z,h,r] of [[-.16,-.055,.19,.09],[.07,-.07,.31,.105],[.105,.105,.15,.084]]){
     b.pot([x,.027,z],[[0,0],[r*.52,.01],[r*.61,h*.32],[r,h*.72],[r*.91,h],[0,h]],'brick')
     disk(b,x,h+.014,z,r*.98,.028,'flax')
   }
 }],
 ['six-pit-seed-court',desert,'prop','game seeds board',b=>{
   slab(b,0,.04,0,.57,.08,.30,'rind')
   for(const x of [-.175,0,.175])for(const z of [-.077,.077]){
     b.pot([x,.073,z],[[.015,0],[.057,.003],[.068,.035],[.052,.028],[.013,.008]],'clay')
     for(const dx of [-.019,.013])b.orb([x+dx,.102,z+dx*.4],[.014,.012,.014],x===0?'flax':'leaf')
   }
 }],
 ['first-shade-crown',desert,'prop','procession ribbons sunshade',b=>{
   plinth(b,.22,.22,'clay')
   post(b,0,0,.44,.023,'wood')
   b.pot([0,.39,0],[[0,.115],[.10,.09],[.22,.027],[.227,.009],[.21,0],[0,.088]],'ochre')
   disk(b,0,.50,0,.023,.033,'brass')
   for(let i=0;i<8;i++){
     const a=i*Math.PI/4
     b.box([.20*Math.cos(a),.346,.20*Math.sin(a)],[.039,.124+(i%2)*.032,.015],i%2?'brick':'mint',[0,-a,0])
   }
 }],
 ['feast-carpet-trestle',desert,'prop','textile feast weaving',b=>{
   for(const x of [-.20,.20])for(const z of [-.095,.095])post(b,x,z,.20,.026,'wood')
   slab(b,0,.20,0,.57,.06,.30,'end')
   slab(b,-.03,.24,0,.38,.032,.34,'brick')
   slab(b,-.03,.168,.16,.38,.15,.032,'brick')
   for(const x of [-.16,-.097,.037,.10]){slab(b,x,.26,0,.021,.012,.34,'flax');slab(b,x,.169,.18,.021,.15,.012,'flax')}
   for(let i=0;i<9;i++)b.rod([-.20+i*.042,.10,.16],[-.20+i*.042,.064,.167],.009,'ochre')
 }],
 ['split-sun-door',desert,'structure','remembrance aperture masonry',b=>{
   plinth(b,.60,.29,'clay')
   for(const s of [-1,1]){
     b.box([s*.178,.22,0],[.15,.33,.19],'sand',[0,0,s*.09])
     b.box([s*.114,.403,0],[.16,.15,.19],'ochre',[0,0,s*.64])
   }
   disk(b,0,.075,.018,.083,.031,'brass')
 }],
 ['reedwing-pipes',marsh,'prop','music reeds aerophone',b=>{
   plinth(b,.36,.19,'wood')
   for(let i=0;i<7;i++){
     const x=(i-3)*.048,h=.18+i*.049
     b.rod([x*.78,.066,0],[x,h,0],.026,'end',.028)
     b.pot([x,h,0],[[.028,0],[.029,.013],[.019,.013],[.019,0]],'flax')
   }
   for(const y of [.13,.16])b.rod([-.13,y,.021],[.132,y+.025,.021],.014,'sea')
 }],
 ['fan-mask-rest',marsh,'prop','dance mask plumage',b=>{
   plinth(b,.25,.19,'wood');post(b,0,0,.31,.023,'rind')
   for(let i=-2;i<=2;i++)b.orb([i*.062,.421-Math.abs(i)*.023,-.015],[.039,.12,.024],i%2?'leaf':'sea',[0,0,-i*.31])
   b.orb([0,.294,.025],[.112,.123,.051],'clay')
   for(const s of [-1,1])b.orb([s*.048,.31,.065],[.025,.014,.01],'ink',[0,0,s*.19])
   b.orb([0,.274,.073],[.022,.041,.019],'ochre')
 }],
 ['leaf-light-steps',marsh,'structure','celebration leaf lanterns steps',b=>{
   for(let i=0;i<3;i++){
     const h=.063*(i+1),z=.17-i*.17
     slab(b,0,h/2,z,.54,h,.18,'wood')
     b.orb([(i-1)*.09,h+.021,z],[.108,.027,.051],'leaf',[0,i*.35,0])
     b.pot([(i-1)*.09,h+.038,z],[[0,0],[.03,.006],[.025,.055],[0,.065]],'flax')
   }
 }],
 ['vine-swing-portal',marsh,'structure','game swing timber',b=>{
   for(const s of [-1,1])for(const z of [-.145,.145])
     b.rod([s*.255,0,z],[s*.212,.48,0],.032,'end')
   b.rod([-.27,.48,0],[.27,.48,0],.042,'wood')
   for(const x of [-.104,.104])b.rod([x,.475,0],[x,.138,.023],.012,'kelp')
   slab(b,0,.128,.023,.252,.043,.126,'clay')
 }],
 ['four-rains-bowl-tree',marsh,'prop','tradition bowls offering',b=>{
   plinth(b,.24,.25,'slate')
   rail(b,[[0,.06,0],[-.025,.24,0],[.024,.45,0]],.033,'wood')
   for(const [x,y,z] of [[-.14,.24,.06],[.14,.28,.085],[-.07,.36,-.13],[.025,.462,0]]){
     b.rod([0,y-.095,0],[x,y,z],.018,'wood')
     b.pot([x,y,z],[[0,0],[.03,.006],[.074,.049],[.069,.057],[.057,.045],[.01,.015]],'sea')
   }
 }],
 ['fork-scroll-fiddle',ice,'prop','music fiddle bow',b=>{
   plinth(b,.30,.22,'slate')
   b.orb([-.045,.181,0],[.116,.118,.053],'end')
   b.orb([-.045,.295,0],[.081,.075,.049],'end')
   b.rod([-.045,.257,0],[-.045,.505,0],.022,'rind')
   for(const s of [-1,1])b.rod([-.045,.49,0],[-.045+s*.047,.55,0],.019,'flax',.011)
   b.rod([-.045,.11,.047],[-.045,.49,.021],.009,'flax')
   rail(b,[[.095,.07,.017],[.146,.29,.012],[.125,.48,.017]],.012,'wood')
   b.rod([.095,.07,.017],[.125,.48,.017],.006,'flax')
 }],
 ['pebble-slide-end',ice,'prop','game curling pebble',b=>{
   b.orb([0,.027,0],[.315,.028,.215],'ice')
   for(const [x,z,m] of [[-.122,-.022,'brick'],[.116,.07,'sea']]){
     b.orb([x,.082,z],[.10,.055,.087],'slate')
     rail(b,[[x-.046,.115,z],[x-.036,.155,z],[x+.04,.155,z]],.016,m)
   }
   b.rod([-.21,.07,.14],[.17,.084,-.13],.013,'wood')
   b.box([.18,.072,-.147],[.073,.035,.104],'flax',[0,.62,0])
 }],
 ['ice-light-window',ice,'structure','remembrance daylight ice',b=>{
   plinth(b,.55,.22,'slate')
   for(const s of [-1,1]){
     slab(b,s*.191,.25,0,.085,.38,.17,'slate')
     b.box([s*.107,.46,0],[.30,.073,.17],'snow',[0,0,-s*.49])
   }
   for(const [x,y,h] of [[-.107,.23,.28],[-.026,.27,.35],[.059,.19,.20],[.125,.16,.12]])
     b.box([x,y,0],[.062,h,.038],'ice',[0,0,-.08])
 }],
 ['story-cloak-keeper',ice,'unit','storyteller textile oral-history',b=>{
   for(const s of [-1,1])b.orb([s*.062,.046,.024],[.060,.046,.077],'rind')
   b.pot([0,.07,0],[[0,0],[.148,.008],[.157,.05],[.119,.215],[.071,.26],[0,.26]],'deep')
   b.orb([0,.368,0],[.089,.092,.078],'flax')
   b.orb([0,.37,.045],[.060,.060,.046],'skin')
   for(const s of [-1,1])b.rod([s*.085,.294,0],[s*.14,.178,.044],.037,'sea')
   for(const y of [.130,.159])b.pot([0,y,0],[[.15,.001],[.149,.012]],'ice')
   b.rod([.142,0,.056],[.142,.375,.056],.012,'wood')
 }],
 ['midwinter-spoon-chime',ice,'prop','music chime feast',b=>{
   for(const x of [-.205,.205]){slab(b,x,.026,0,.095,.052,.24,'wood');post(b,x,0,.43,.025,'wood')}
   b.rod([-.235,.432,0],[.235,.432,0],.032,'end')
   for(let i=0;i<5;i++){
     const x=(i-2)*.069,y=.145+i*.035
     b.rod([x,.424,0],[x,y+.036,0],.010,'flax')
     b.orb([x,y,0],[.027,.046,.015],i%2?'brass':'ice')
   }
 }]
]

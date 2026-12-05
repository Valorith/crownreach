// Parcel-sized field equipment. Coordinate Y is up; dimensions are in board units.
const coast='Tern March', ochre='Ochre March', rain='Rainward Weald', ice='White Reach'
const timber='wood', dark='tar', rope='flax', red='brick', green='sea', blue='slate'
const both=fn=>{for(const s of [-1,1])fn(s)}
function plank(b,a,dimensions,colour,tilt=0){b.box(a,dimensions,colour,[0,0,tilt],.009)}
function pole(b,x,z,h,r=.022){b.rod([x,0,z],[x,h,z],r,timber,r*.79)}
function footing(b,x,z){b.orb([x,.025,z],[.088,.046,.073],blue)}
function jar(b,p,r,h,c){
  b.pot(p,[[0,0],[r*.55,0],[r,.32*h],[r*.93,.62*h],[r*.43,.83*h],[r*.42,h],[r*.29,h],[r*.29,.85*h]],c)
}
function tether(b,points,r=.008,c=rope){for(let i=1;i<points.length;i++)b.rod(points[i-1],points[i],r,c,r,6)}
function tub(b,x,z,r,h,c){b.pot([x,0,z],[[0,0],[r*.7,0],[r,h],[r*.87,h],[r*.71,.17*h],[0,.16*h]],c)}
export const pieces=[
 ['double-cone-hoist',coast,'prop','warning gale harbour hoist signal',b=>{
   footing(b,-.13,0);pole(b,-.13,0,.62,.031)
   b.rod([-.17,.60,0],[.17,.60,0],.02,timber)
   tether(b,[[.12,.60,0],[.12,.24,0]])
   for(const [y,c] of [[.22,red],[.39,dark]])b.pot([.12,y,0],[[0,0],[.10,.02],[.008,.145]],c,8)
   b.rod([-.13,.34,0],[-.28,.03,.12],.016,timber)
 }],
 ['wrack-tooth-drag',coast,'prop','storm wrack clearance rake strand',b=>{
   b.rod([-.06,.10,-.21],[-.06,.10,.21],.030,'end')
   for(const z of [-.18,-.09,0,.09,.18])tether(b,[[-.06,.10,z],[.034,.064,z],[.084,.012,z]],.016,dark)
   b.rod([-.06,.10,0],[-.34,.27,0],.02,timber)
   tether(b,[[-.24,.21,0],[-.06,.11,-.17]],.011);tether(b,[[-.24,.21,0],[-.06,.11,.17]],.011)
 }],
 ['quay-breach-quilt',coast,'prop','leak patch storm quilt rolled canvas',b=>{
   plank(b,[.015,.027,0],[.42,.045,.34],'sea')
   b.rod([-.19,.089,-.185],[-.19,.089,.185],.079,'flax')
   for(const z of [-.13,.13]){b.hoop([-.19,.089,z],.081,.009,red);plank(b,[.018,.057,z],[.395,.012,.017],red)}
   for(const x of [.08,.18])plank(b,[x,.055,0],[.014,.015,.32],'mint')
   both(s=>b.hoop([.242,.025,s*.13],.027,.007,'brass',[Math.PI/2,0,0]))
 }],
 ['gale-boot-tree',coast,'prop','drying sea boots after storm',b=>{
   plank(b,[0,.025,0],[.40,.05,.13],timber);plank(b,[0,.023,0],[.12,.045,.34],timber)
   pole(b,0,0,.43);both(s=>{
     b.rod([0,.16,0],[s*.14,.36,0],.014,timber)
     const ankle=[s*.15,.354,0], toe=[s*.225,.345,-.035]
     b.rod([s*.097,.222,0],ankle,.048,green,.035)
     b.rod([s*.097,.222,0],[s*.104,.239,0],.052,'flax',.05)
     b.rod(ankle,toe,.043,green,.040)
     b.orb(toe,[.045,.035,.041],green)
     b.rod([s*.142,.384,.004],[s*.236,.374,-.040],.021,dark,.026)
     b.box([s*.144,.399,0],[.051,.024,.065],dark)
   });b.orb([0,.45,0],[.035,.032,.035],'brass')
 }],
 ['surge-witness-stones',coast,'scenery','high water datum surge notches stones',b=>{
   for(const [x,z,h] of [[-.16,.04,.16],[0,-.025,.29],[.16,.035,.42]]){
     b.rod([x,0,z],[x+.02,h,z],.093,blue,.069,5)
     for(let y=.09;y<h-.03;y+=.09)plank(b,[x+.012,y,z+.065],[.085,.021,.026],'snow')
   }b.orb([.177,.432,.035],[.048,.026,.044],red)
 }],
 ['evaporation-witness',ochre,'prop','drought evaporation pans reference sun shade',b=>{
   tub(b,.135,.015,.146,.068,'clay');tub(b,-.155,0,.099,.094,'brass')
   for(const x of [-.245,-.068])pole(b,x,-.042,.235,.012)
   plank(b,[-.155,.236,-.034],[.235,.026,.18],'flax',-.07)
   b.rod([.19,.02,.06],[.19,.145,.06],.009,'snow')
 }],
 ['folding-hide-trough',ochre,'prop','relief water herd collapsible hide trough',b=>{
   for(const x of [-.205,.205])both(s=>b.rod([x,0,s*.147],[x,.218,-s*.14],.02,timber))
   both(s=>{b.rod([-.24,.202,s*.134],[.24,.202,s*.134],.015,timber)
     b.box([0,.147,s*.063],[.406,.023,.179],'clay',[s*-.69,0,0],.013)})
   for(const x of [-.202,.202])b.box([x,.151,0],[.02,.093,.196],'rind')
 }],
 ['root-water-olla',ochre,'scenery','drought irrigation buried clay vessel collar',b=>{
   b.orb([0,.034,0],[.234,.046,.187],'sand')
   jar(b,[.042,.014,0],.113,.193,'clay')
   b.pot([.042,.19,0],[[.061,0],[.047,.022],[.013,.033],[0,.034]],'flax')
   b.rod([-.12,.016,-.014],[-.165,.223,-.014],.014,timber)
   both(s=>b.orb([-.152+s*.046,.175,.003],[.063,.014,.030],'leaf',[0,0,s*.44]))
 }],
 ['sirocco-veil-bench',ochre,'structure','dust refuge curved veil sheltered bench',b=>{
   both(s=>{
     tether(b,[[s*.22,.0,-.14],[s*.22,.28,-.10],[s*.22,.37,.025],[s*.22,.35,.16]],.019,timber)
     pole(b,s*.18,.07,.114)
   })
   for(const [y,z,a,d] of [[.14,-.12,1.43,.284],[.32,-.039,.61,.160],[.363,.091,-.12,.145]])
     b.box([0,y,z],[.452,.026,d],'ochre',[-a,0,0],.01)
   plank(b,[0,.12,.071],[.40,.028,.11],'wood');plank(b,[0,.363,.164],[.48,.031,.030],'sea')
 }],
 ['waterskin-yoke',ochre,'prop','relief drinking water skins carrier rest',b=>{
   both(s=>{pole(b,s*.176,0,.34);footing(b,s*.176,0)})
   b.rod([-.237,.335,0],[.237,.335,0],.023,'rind')
   for(const [x,h,c] of [[-.094,.20,'clay'],[.088,.164,'ochre']]){
     tether(b,[[x-.043,.242,0],[x,.34,0],[x+.043,.242,0]],.009)
     b.orb([x,.239-h*.48,0],[.07,h*.62,.042],c)
     plank(b,[x,.242,0],[.079,.027,.042],'rind')
   }
 }],
 ['slide-thread-witness',rain,'prop','landslide movement witness crack pointer',b=>{
   pole(b,-.20,-.006,.255);pole(b,.17,.018,.21)
   tether(b,[[-.20,.247,-.006],[.018,.191,.005],[.17,.199,.018]])
   plank(b,[.018,.141,.006],[.135,.093,.024],'flax')
   plank(b,[.024,.151,.022],[.018,.056,.01],red,.44)
   both(s=>b.orb([s*.16,.02,0],[.092,.035,.08],'rind'))
 }],
 ['brush-toe-wattle',rain,'scenery','slope recovery fascines contour brush bundles',b=>{
   for(const [i,z] of [[0,-.088],[1,.041],[2,.139]]){
     const shift=(i%2)*.055
     for(let j=0;j<4;j++)b.rod([-.235+shift,.047+(j%2)*.033,z+j*.013],[.169+shift,.085+(j%2)*.033,z+j*.013],.022,'rind',.009)
     for(const x of [-.113,.095])b.rod([x,.008,z+.048],[x-.013,.161,z+.045],.017,'wood',.012)
   }
 }],
 ['raft-seed-vault',rain,'structure','flood recovery seed raft buoyant granary',b=>{
   for(const z of [-.12,-.06,0,.06,.12])b.rod([-.221,.036,z],[.222,.036,z],.034,'end')
   both(s=>plank(b,[s*.119,.076,0],[.044,.032,.318],'wood'))
   b.pot([0,.09,0],[[0,0],[.105,.0],[.136,.055],[.130,.197],[.111,.208]],'ochre',10)
   for(const y of [.162,.245])b.hoop([0,y,0],.132,.011,'rind',[Math.PI/2,0,0])
   b.pot([0,.28,0],[[0,0],[.162,.0],[.098,.071],[.008,.105]],'leaf',10)
 }],
 ['reed-mud-pattens',rain,'prop','mud cleanup broad foot boards lashings',b=>{
   for(const [x,z] of [[-.10,-.015],[.10,.033]]){
     b.orb([x,.023,z],[.083,.022,.185],'end')
     for(const dz of [-.047,.052]){b.hoop([x,.046,z+dz],.051,.010,'sea');plank(b,[x,.043,z+dz],[.14,.011,.016],'rind')}
   }
 }],
 ['debris-wing-boom',rain,'prop','flood floating debris interception snag',b=>{
   for(const s of [-1,1]){
     const a=[0,.062,.125],c=[s*.26,.062,-.104]
     b.rod(a,c,.038,'wood');b.orb(c,[.060,.056,.059],'ochre')
     for(const f of [.28,.58,.86]){const x=c[0]*f,z=.125+(-.229)*f;b.rod([x,.046,z],[x,.144,z+.018],.016,'rind',.01)}
   }b.hoop([0,.083,.174],.043,.012,green)
 }],
 ['probe-fan-stand',ice,'prop','snow rescue search probes marker fan',b=>{
   plank(b,[0,.033,0],[.21,.065,.147],'slate')
   for(let i=-2;i<=2;i++){const x=i*.088,y=.51-Math.abs(i)*.041
     b.rod([i*.018,.02,0],[x,y,0],.01,'end');b.rod([x*.91,y*.91,0],[x,y,0],.014,red)
     b.hoop([x,y+.012,0],.016,.005,'brass')}
   plank(b,[0,.12,0],[.174,.02,.034],'sea')
 }],
 ['snow-crust-roller',ice,'vehicle','snow response trail compaction tow drum',b=>{
   b.rod([-.18,.13,0],[.18,.13,0],.125,'wood',.125,14)
   for(const x of [-.14,.0,.14])b.hoop([x,.13,0],.122,.009,blue,[0,Math.PI/2,0])
   both(s=>b.rod([s*.20,.13,0],[s*.074,.228,.262],.017,'end'))
   b.rod([-.083,.23,.265],[.083,.23,.265],.021,'rind')
 }],
 ['ice-edge-spreader',ice,'prop','ice rescue broad cleat portable ladder',b=>{
   both(s=>{b.rod([s*.095,.042,-.27],[s*.157,.065,.223],.021,'end')
     plank(b,[s*.15,.029,.193],[.089,.040,.135],green)})
   for(let i=0;i<5;i++){const z=-.232+i*.093;const x=.104+i*.011;b.rod([-x,.054+i*.005,z],[x,.054+i*.005,z],.018,'slate')}
 }],
 ['cornice-crossbuck',ice,'prop','snow cornice boundary folding barrier',b=>{
   for(const z of [-.064,.064])both(s=>b.rod([s*.192,.006,z*1.8],[-s*.177,.33,z],.021,timber))
   plank(b,[0,.244,.088],[.455,.076,.025],red)
   for(const x of [-.14,0,.14])plank(b,[x,.245,.104],[.036,.071,.008],'snow',-.48)
   b.orb([0,.176,.076],[.030,.030,.017],'brass')
 }],
 ['hotstone-hod',ice,'prop','recovery warming stones insulated felt basket',b=>{
   tub(b,0,0,.13,.116,'rind')
   for(const [x,z,c] of [[-.061,.026,'slate'],[.048,.046,'brick'],[.025,-.050,'tar']])b.orb([x,.117,z],[.054,.045,.049],c)
   tether(b,[[-.129,.094,0],[-.119,.216,0],[-.061,.286,0],[.038,.294,0],[.109,.235,0],[.128,.094,0]],.014,'flax')
   b.hoop([0,.070,0],.115,.009,'ice',[Math.PI/2,0,0])
 }]
]

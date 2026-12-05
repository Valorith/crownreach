// Original low-poly coastal, dryland, floodplain and alpine recovery equipment.
// Measurements are in parcel-local board units. Y is up.
const coast='Tern March', dry='Ochre March', wet='Rainward Weald', ice='White Reach'
const wood='wood', end='end', dark='rind', stone='slate', cloth='flax', sea='sea'
const both=fn=>{for(const side of [-1,1])fn(side)}
function post(b,x,z,h,r=.021,material=wood){b.rod([x,0,z],[x,h,z],r,material,r*.84)}
function board(b,at,size,mat,rot=[0,0,0]){b.box(at,size,mat,rot,.008)}
function bowl(b,p,r,h,mat){b.pot(p,[[0,0],[r*.54,0],[r,h],[r*.88,h],[r*.55,.024],[0,.024]],mat)}
function run(b,points,mat,r=.012){for(let k=1;k<points.length;k++)b.rod(points[k-1],points[k],r,mat)}
function trestle(b,x,h,z){both(s=>b.rod([x,0,s*z],[x,h,-s*z*.58],.023,wood))}
function bag(b,x,y,z,mat,a=0){b.orb([x,y,z],[.11,.046,.057],mat,[0,a,0])}

export const pieces=[
 ['shutter-cradle',coast,'prop','storm shutter spare boards glazing recovery',b=>{
   both(s=>{trestle(b,s*.17,.19,.147);b.rod([s*.17,.09,-.07],[s*.17,.38,-.14],.017,dark)})
   for(let i=0;i<5;i++) board(b,[.078*i-.156,.235,-.065],[.073,.30,.035],i%2?sea:'mint',[-.22,0,0])
   board(b,[0,.222,-.038],[.40,.022,.021],wood,[0,0,.37])
 }],
 ['quayside-bailing-wheel',coast,'prop','flood bilge bailing drum handwheel',b=>{
   both(s=>trestle(b,s*.12,.236,.13))
   b.rod([-.13,.236,0],[.17,.236,0],.021,dark)
   b.hoop([-.075,.236,0],.15,.017,wood,[0,Math.PI/2,0])
   for(let i=0;i<6;i++){const t=i*Math.PI/3,y=.236+.145*Math.cos(t),z=.145*Math.sin(t)
     b.rod([-.075,.236,0],[-.075,y,z],.01,end);board(b,[0,y,z],[.13,.05,.04],sea,[t,0,0])}
   run(b,[[.16,.236,0],[.16,.305,.035],[.215,.305,.035]],'brass')
 }],
 ['storm-glass-drying-cabinet',coast,'structure','lantern glazing storm drying cabinet louvres',b=>{
   board(b,[0,.19,0],[.26,.37,.19],sea)
   both(s=>board(b,[s*.073,.24,.101],[.105,.16,.012],'ice'))
   for(let k=0;k<3;k++)board(b,[0,.054+k*.033,.109],[.216,.014,.029],dark,[-.23,0,0])
   board(b,[0,.395,0],[.35,.044,.25],end,[0,0,-.08])
 }],
 ['reef-line-dryer',coast,'prop','storm rescue line upright winding swift',b=>{
   board(b,[0,.022,0],[.36,.045,.13],wood);board(b,[0,.022,0],[.11,.044,.26],wood)
   post(b,0,0,.42);for(let i=0;i<4;i++){const a=i*Math.PI/2,x=.16*Math.cos(a),z=.16*Math.sin(a)
     run(b,[[0,.14,0],[x,.22,z],[x,.34,z],[0,.40,0]],end,.014)
     const next=[.16*Math.cos(a+Math.PI/2),.16*Math.sin(a+Math.PI/2)]
     for(const y of [.245,.268,.291])b.rod([x,y,z],[next[0],y,next[1]],.009,cloth)}
 }],
 ['beach-scour-fascine',coast,'scenery','erosion dune brush sand fence storm',b=>{
   for(let i=0;i<9;i++){const x=(i-4)*.045,z=.09*Math.cos(i*.45)
     b.rod([x,0,z],[x+.024,.122+.035*Math.cos(i),z-.068],.024,'kelp',.009)
     b.rod([x,.047,z-.02],[x-.025,.13,z+.017],.012,wood,.004)}
   run(b,[[-.23,.047,.085],[0,.049,0],[.225,.047,-.075]],cloth)
   both(s=>post(b,s*.214,-s*.081,.18))
 }],
 ['breakwater-sandbag-step',coast,'scenery','temporary seawall breach ballast bag wall',b=>{
   for(const x of [-.19,0,.19])for(const z of [-.054,.054])bag(b,x,.039,z,cloth)
   for(const x of [-.15,.045])for(const z of [-.046,.052])bag(b,x,.103,z,'sand',.09)
   bag(b,-.08,.167,0,cloth,.25)
 }],
 ['saltwash-rinsing-sink',coast,'prop','spray salt rinse basin pump salvage',b=>{
   both(s=>{board(b,[s*.13,.092,0],[.053,.18,.18],stone)})
   bowl(b,[0,.155,0],.166,.084,'ice')
   run(b,[[-.19,0,-.04],[-.19,.31,-.04],[-.105,.31,-.04],[-.105,.264,-.04]],'brass',.015)
 }],
 ['sailcloth-roof-patch',coast,'prop','storm repair roof battens patch ladder',b=>{
   both(s=>trestle(b,s*.15,.148,.116))
   board(b,[0,.142,0],[.43,.035,.28],wood,[.15,0,0])
   board(b,[-.016,.169,0],[.31,.018,.21],cloth,[.15,0,.045])
   for(const x of [-.145,.107])board(b,[x,.187,-.005],[.020,.021,.25],sea,[.15,0,0])
 }],
 ['dune-sand-ladder',dry,'prop','dune soft ground wheel recovery mat',b=>{
   both(s=>run(b,[[-.28,.031,s*.086],[-.08,.026,s*.086],[.14,.047,s*.086],[.235,.124,s*.086]],dark,.014))
   for(const [x,y] of [[-.26,.028],[-.19,.027],[-.12,.026],[-.05,.029],[.02,.034],[.09,.041],[.155,.06],[.21,.10]])
     board(b,[x,y,0],[.041,.026,.208],end)
 }],
 ['clay-drip-tree',dry,'prop','drought watering tripod hanging clay drippers',b=>{
   for(const [x,z] of [[-.16,.10],[.16,.10],[0,-.18]])b.rod([x,0,z],[0,.39,0],.019,wood)
   for(const [x,y] of [[-.075,.17],[.075,.23]]){run(b,[[0,.365,0],[x,y+.094,.02]],cloth,.008)
     b.pot([x,y-.055,.02],[[.005,0],[.024,.027],[.068,.091],[.043,.139],[.036,.151]],'clay')}
   bowl(b,[0,0,.025],.12,.037,'sand')
 }],
 ['salt-crust-broadfork',dry,'prop','saline soil drought recovery broadfork',b=>{
   both(s=>b.rod([s*.106,.12,0],[s*.146,.42,-.03],.017,wood))
   b.rod([-.16,.126,0],[.16,.126,0],.024,dark)
   for(let i=-2;i<=2;i++)b.rod([i*.058,.126,0],[i*.058,.008,.052],.015,stone,.005)
 }],
 ['wind-sanded-door-scoop',dry,'prop','sand removal wide scoop debris door',b=>{
   b.pot([-.10,.014,0],[[0,0],[.104,0],[.14,.064],[.12,.064],[.095,.014],[0,.014]],'brass',8)
   b.rod([-.037,.045,0],[.238,.245,0],.015,wood)
   b.hoop([.246,.26,0],.044,.009,dark)
 }],
 ['shade-clay-cooler',dry,'structure','drought evaporative food cooler porous chest',b=>{
   board(b,[0,.054,0],[.30,.105,.26],stone)
   bowl(b,[0,.095,0],.138,.214,'clay')
   b.pot([0,.306,0],[[.146,0],[.119,.027],[.04,.045],[.018,.062],[0,.062]],cloth)
   both(s=>b.hoop([s*.131,.237,0],.032,.009,dark,[0,Math.PI/2,0]))
 }],
 ['well-mouth-shoring',dry,'structure','drought subsidence spare well curb crib timber',b=>{
   for(let i=0;i<3;i++)both(s=>{board(b,[0,.027+i*.073,s*.134],[.388,.053,.054],wood)
     board(b,[s*.143,.061+i*.073,0],[.055,.045,.35],end)})
   board(b,[0,.247,-.14],[.43,.032,.075],stone)
 }],
 ['fodder-drop-cage',dry,'prop','drought relief livestock forage feed basket',b=>{
   for(const x of [-.18,.18]){both(s=>b.rod([x,0,s*.115],[x,.27,-s*.12],.018,wood))}
   for(const x of [-.13,-.065,0,.065,.13])both(s=>b.rod([x,.102,0],[x,.244,s*.112],.012,dark))
   both(s=>b.rod([-.206,.253,s*.117],[.206,.253,s*.117],.017,end))
   b.orb([-.035,.181,0],[.138,.073,.073],'ochre')
 }],
 ['flood-loft-ladder',wet,'structure','refuge platform flood ladder escape landing',b=>{
   for(const x of [-.13,.13])for(const z of [-.11,.11])post(b,x,z,.32)
   for(let i=-2;i<=2;i++)board(b,[i*.066,.314,0],[.062,.035,.269],end)
   both(s=>b.rod([s*.068,0,.282],[s*.068,.32,.115],.012,dark))
   for(let i=1;i<5;i++)b.rod([-.071,i*.062,.282-i*.033],[.071,i*.062,.282-i*.033],.012,wood)
   both(s=>post(b,s*.15,-.113,.43));b.rod([-.15,.43,-.113],[.15,.43,-.113],.013,sea)
 }],
 ['mudbrick-airing-fan',wet,'prop','recovery masonry mud brick drying racks',b=>{
   for(let i=0;i<5;i++){const a=(i-2)*.40,x=.22*Math.sin(a),z=.22*Math.cos(a)
     board(b,[x,.046,z],[.09,.082,.14],'clay',[0,a,0])
     board(b,[x*.59,.046,z*.59],[.075,.082,.072],'brick',[0,a,0])}
   bowl(b,[0,0,-.064],.089,.055,dark)
 }],
 ['rain-blanket-mangle',wet,'prop','flood wringer hand crank textile relief',b=>{
   both(s=>board(b,[s*.16,.15,0],[.04,.30,.16],wood))
   for(const y of [.161,.244])b.rod([-.16,y,0],[.16,y,0],.043,'sand')
   run(b,[[.16,.24,0],[.216,.24,0],[.216,.31,.025],[.265,.31,.025]],dark,.014)
   board(b,[-.025,.164,.066],[.16,.019,.13],sea,[-.72,0,0])
 }],
 ['headspring-silt-box',wet,'prop','flood spring cleanout sediment baffles',b=>{
   board(b,[0,.026,0],[.44,.045,.22],stone)
   both(s=>board(b,[0,.095,s*.10],[.44,.15,.028],'kelp'))
   for(const [x,z] of [[-.13,-.025],[-.015,.026],[.105,-.025]])board(b,[x,.112,z],[.024,.155,.14],end)
   b.rod([.182,.068,0],[.29,.064,0],.037,'clay')
 }],
 ['mud-sample-auger',wet,'prop','landslip monitoring hand auger recovery soil',b=>{
   b.rod([0,.046,0],[0,.42,0],.017,stone)
   b.rod([-.14,.42,0],[.14,.42,0],.022,wood)
   const points=[];for(let i=0;i<=16;i++){const a=i*Math.PI/4;points.push([.052*Math.cos(a),.012+i*.009,.052*Math.sin(a)])}
   run(b,points,'brass',.014)
 }],
 ['banana-stem-litter',wet,'vehicle','flood relief hand carried patient stretcher canopy',b=>{
   both(s=>b.rod([-.29,.071,s*.079],[.29,.071,s*.079],.021,'kelp'))
   board(b,[0,.073,0],[.39,.035,.158],cloth)
   for(const x of [-.17,.17])board(b,[x,.036,0],[.05,.067,.17],wood)
   b.orb([-.131,.112,0],[.05,.031,.065],'leaf')
   for(const x of [-.011,.103])board(b,[x,.099,0],[.032,.012,.174],sea)
 }],
 ['rain-barrel-first-flush',wet,'prop','storm rain diverter covered drum overflow',b=>{
   b.pot([.064,0,0],[[0,0],[.094,0],[.106,.16],[.094,.235],[0,.235]],sea)
   for(const y of [.045,.193])b.hoop([.064,y,0],.098,.012,dark,[Math.PI/2,0,0])
   run(b,[[-.116,.032,0],[-.116,.36,0],[.063,.30,0],[.063,.234,0]],'clay',.025)
   bowl(b,[-.116,.353,0],.074,.047,cloth)
 }],
 ['bank-slip-gabion',wet,'scenery','slide recovery woven stone basket foot restraint',b=>{
   for(let i=0;i<6;i++){const a=i*Math.PI/3;b.orb([.109*Math.cos(a),.082,.106*Math.sin(a)],[.085,.077,.073],i%2?stone:'sand')}
   for(const y of [.039,.089,.139])b.hoop([0,y,0],.179,.010,wood,[Math.PI/2,0,0])
   for(let i=0;i<9;i++){const a=i*2*Math.PI/9;post(b,.179*Math.cos(a),.179*Math.sin(a),.157,.009,dark)}
 }],
 ['drift-block-mould',ice,'prop','snow block mould shelter repair frame',b=>{
   both(s=>{board(b,[0,.088,s*.087],[.36,.17,.021],end);board(b,[s*.171,.088,0],[.022,.17,.184],wood)})
   both(s=>b.hoop([s*.19,.132,0],.036,.010,'tar',[0,Math.PI/2,0]))
   board(b,[-.028,.047,0],[.24,.087,.146],'snow')
 }],
 ['ice-rescue-reel',ice,'prop','ice recovery throw line rescue drum',b=>{
   both(s=>{b.rod([s*.081,0,-.115],[s*.081,.15,0],.022,wood);b.rod([s*.081,0,.115],[s*.081,.15,0],.022,wood)})
   b.rod([-.081,.15,0],[.081,.15,0],.077,cloth)
   both(s=>b.rod([s*.073,.15,0],[s*.09,.15,0],.111,sea))
   run(b,[[0,.133,.074],[.015,.049,.12],[.087,.016,.16],[.174,.017,.139]],cloth)
   b.orb([.19,.029,.13],[.061,.027,.024],'brick')
 }],
 ['thaw-drain-steamer',ice,'prop','ice thaw frozen drain kettle hose',b=>{
   b.pot([-.059,0,0],[[0,0],[.099,0],[.108,.12],[.077,.188],[.034,.205],[0,.205]],'tar')
   b.hoop([-.059,.20,0],.071,.013,'brass')
   run(b,[[.021,.146,0],[.102,.173,0],[.178,.037,.047],[.255,.022,.063]],'clay',.021)
 }],
 ['snow-load-roof-prop',ice,'structure','sagging roof jack snow load relief',b=>{
   board(b,[0,.026,0],[.28,.045,.19],wood)
   board(b,[0,.221,0],[.061,.37,.061],end)
   both(s=>b.rod([s*.11,.039,0],[0,.165,0],.016,dark))
   board(b,[0,.427,0],[.30,.052,.10],wood,[0,0,.12])
   board(b,[.031,.364,0],[.094,.03,.083],'ochre',[0,0,-.18])
 }],
 ['snow-slip-beacon-basket',ice,'prop','whiteout route recovery marker open basket',b=>{
   for(let i=0;i<3;i++){const a=i*2*Math.PI/3;b.rod([.14*Math.cos(a),0,.14*Math.sin(a)],[0,.255,0],.018,wood)}
   for(let i=0;i<6;i++){const a=i*Math.PI/3;b.rod([.036*Math.cos(a),.23,.036*Math.sin(a)],[.093*Math.cos(a),.40,.093*Math.sin(a)],.01,'tar')}
   b.hoop([0,.397,0],.095,.012,'brick',[Math.PI/2,0,0])
 }],
 ['felt-thaw-boot',ice,'prop','frozen standpipe insulated winter jacket',b=>{
   b.pot([0,0,0],[[0,0],[.12,0],[.105,.08],[.076,.096],[.072,.24],[.036,.26],[0,.26]],cloth)
   for(const y of [.119,.205])b.hoop([0,y,0],.076,.011,'brick',[Math.PI/2,0,0])
   run(b,[[0,.249,0],[0,.307,0],[.076,.307,0],[.076,.276,0]],stone,.015)
 }],
 ['snowblind-refuge-porch',ice,'structure','whiteout shelter dogleg entrance refuge vestibule',b=>{
   board(b,[0,.028,0],[.44,.045,.32],stone)
   for(const x of [-.182,.182])board(b,[x,.142,-.008],[.046,.224,.28],'ice')
   board(b,[0,.144,-.13],[.35,.226,.04],'ice')
   board(b,[.09,.108,.136],[.18,.15,.042],'snow')
   board(b,[0,.265,-.047],[.427,.04,.227],'slate',[-.12,0,0])
   board(b,[-.095,.065,.163],[.122,.03,.116],wood)
 }]
]

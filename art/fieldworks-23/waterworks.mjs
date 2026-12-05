import {BufferGeometry,Float32BufferAttribute} from 'three'
import {tools} from '../fieldworks-20/terrain-tools.mjs'
import {drawBrineFloat} from '../../world/brine-float.js'

const tern='Tern March',ochre='Ochre March',rain='Rainward Weald',white='White Reach'
const basin=(t,x,z,r,h,color)=>t.lathe(x,z,[[0,0],[r*.72,0],[r,h*.87],[r,h],[r*.85,h],[r*.64,h*.20],[0,h*.20]],color,12)
const pipe=(t,points,r,color)=>points.slice(1).forEach((p,i)=>t.leg(points[i],p,r,color,r,8))
const pier=(t,x,z,h)=>t.block(x,0,z,.078,h,.095,'slate')
const cap=(t,x,y,z,w,d,color)=>t.box(x,y,z,w,.038,d,color)
function float(b){
  const groups=new Map()
  drawBrineFloat((a,c,d,color)=>{
    if(!groups.has(color))groups.set(color,[])
    groups.get(color).push(...a,...c,...d)
  })
  for(const [color,positions] of groups){
    const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(positions,3));g.computeVertexNormals();b.add(g,color)
  }
}
function outfall(b,t){
  for(const z of [-.22,.22])t.sheet([[-.38,0],[.37,0],[.34,.13],[.05,.24],[-.32,.42]],z-.033,.066,'slate')
  t.box(-.24,.2,0,.14,.40,.48,'sand')
  const x=-.135
  for(const z of [-.108,0,.108])t.box(x,.166,z,.045,.25,.101,'wood',-.14)
  t.leg([x-.03,.319,-.21],[x-.03,.319,.21],.032,'tar')
  cap(t,-.25,.42,0,.23,.62,'end')
}
function lock(b,t){
  for(const x of [-.27,.27]){pier(t,x,0,.50);t.box(x,.50,0,.12,.24,.12,'wood')}
  for(let i=0;i<4;i++)t.box(0,.08+i*.083,0,.5,.078,.065,i%2?'wood':'end')
  t.box(0,.62,0,.72,.06,.14,'rind');pipe(t,[[0,.34,0],[0,.71,0],[.12,.71,0],[.12,.67,0]],.02,'brass')
}
function dike(b,t){
  t.sheet([[-.46,0],[.46,0],[.27,.23],[.19,.28],[-.34,.25]],-.17,.35,'kelp')
  for(let i=0;i<5;i++)t.block(-.32+i*.15,.01,.19,.096,.11+(i%2)*.05,.066,'slate',i)
  for(const x of [-.22,.25])t.leg([x,.21,-.09],[x,.40,-.08],.022,'end')
  t.leg([-.22,.36,-.08],[.25,.36,-.08],.019,'wood')
}
function grating(b,t){
  for(const z of [-.21,.21])t.sheet([[-.37,0],[.34,0],[.28,.12],[-.25,.35]],z-.034,.068,'sand')
  for(let i=0;i<7;i++){const z=-.17+i*.057;t.leg([-.26,.34,z],[.23,.07,z],.018,'tar')}
  t.leg([-.23,.32,-.24],[-.23,.32,.24],.028,'brass')
}
function swing(b,t){
  t.lathe(-.17,0,[[.15,0],[.14,.18],[.095,.22]],'slate')
  for(let i=0;i<10;i++)t.box(-.38+i*.084,.248,0,.08,.054,.22,'end')
  for(const x of [-.32,.36])t.leg([x,.26,-.10],[x,.43,-.10],.018,'wood')
  t.leg([-.32,.42,-.1],[.36,.42,-.1],.021,'wood')
  t.box(-.33,.31,.004,.14,.10,.18,'slate')
}
function siphon(b,t){
  for(const x of [-.32,.32]){t.box(x,.19,0,.18,.38,.22,'clay');cap(t,x,.394,0,.22,.26,'sand')}
  pipe(t,[[-.32,.42,0],[-.20,.42,0],[-.13,.094,0],[.12,.094,0],[.21,.39,0],[.33,.39,0]],.056,'sea')
  for(const x of [-.11,.10])t.leg([x,.095,0],[x+.027,.095,0],.072,'brass')
}
function stair(b,t){
  for(let i=0;i<5;i++){
    const x=-.32+i*.16,h=.39-i*.072;t.box(x,h/2,0,.16,h,.36,'sand')
    cap(t,x,h+.014,0,.16,.16,'sea')
    for(const z of [-.16,.16])t.box(x,h+.047,z,.16,.095,.05,'clay')
  }
}
function qanat(b,t){
  t.lathe(0,0,[[.28,0],[.30,.055],[.24,.09],[.21,.29],[.16,.32],[.13,.32],[.13,.11]],'clay')
  for(const x of [-.13,.13])t.leg([x,.26,-.09],[x,.49,-.09],.023,'end')
  t.leg([-.18,.49,-.09],[.18,.49,-.09],.027,'rind')
  t.box(.25,.06,.13,.18,.12,.12,'sand')
}
function divider(b,t){
  basin(t,0,0,.21,.15,'sand')
  for(const a of [0,2.09,4.18]){
    const c=Math.cos(a),s=Math.sin(a)
    for(const side of [-1,1])t.leg([c*.14-s*side*.04,.12,s*.14+c*side*.04],[c*.40-s*side*.05,.052,s*.40+c*side*.05],.026,'clay')
  }
  t.lathe(0,0,[[.05,.036],[.045,.16],[.024,.24]],'sea')
}
function flume(b,t){
  for(const x of [-.28,.28])for(const z of [-.095,.095])t.leg([x,0,z*1.5],[x,.245-.06*x,z],.028,'rind')
  // A carved open half-log. Each stave has its own upward-facing cut surface.
  const trough=(i,r,x)=>{const a=Math.PI*i/6;return [x,.374-.06*x-r*Math.sin(a),-r*Math.cos(a)]}
  for(let i=0;i<6;i++){
    const section=x=>[trough(i,.086,x),trough(i,.12,x),trough(i+1,.12,x),trough(i+1,.086,x)]
    b.hull([section(-.44).reverse(),section(.44).reverse()],i===2||i===3?'rind':'end')
  }
  for(const x of [-.28,.28])t.leg([x,.238-.06*x,-.12],[x,.238-.06*x,.12],.021,'rind')
}
function weir(b,t){
  for(const side of [-1,1]){
    for(let i=0;i<7;i++){const x=-.35+i*.1,z=side*(.245-i*.03);t.leg([x,0,z],[x+.018,.27-.018*i,z],.026,i%2?'wood':'end')}
    t.leg([-.35,.16,side*.245],[.27,.09,side*.062],.022,'kelp')
  }
}
function saddle(b,t){
  for(const x of [-.35,.35])for(const z of [-.106,.106])t.leg([x,0,z],[x,.44,z],.028,'rind')
  for(let i=0;i<9;i++){const x=-.36+i*.09,y=.12+.90*x*x;t.box(x,y,0,.09,.034,.218,'end',Math.atan(1.8*x))}
  for(const z of [-.105,.105]){
    const points=Array.from({length:9},(_,i)=>{const x=-.36+i*.09;return [x,.31+x*x,z]})
    pipe(t,points,.014,'flax')
  }
}
function soak(b,t){
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)t.block(-.21+i*.21,0,-.10+j*.20,.13,.093+.035*((i+j)%2),.13,'slate',i+j)
  for(const [x,z,h] of [[-.19,-.05,.48],[.03,.05,.35],[.15,-.10,.42]])t.stalk(x,z,h,.07)
  t.box(.02,.059,.21,.56,.12,.047,'rind')
}
function rainhead(b,t){
  basin(t,0,0,.16,.155,'clay')
  for(const z of [-.10,.10])t.leg([-.13,0,z],[.015,.43,z*.2],.024,'wood')
  t.lathe(0,0,[[.032,.22],[.037,.38],[.27,.53],[.285,.56],[.242,.55],[.026,.40]],'sea',10)
  t.leg([.02,.25,0],[.13,.19,0],.023,'brass')
}
function snowcomb(b,t){
  for(let i=0;i<6;i++){
    const x=-.31+i*.12;t.leg([x,0,-.09],[x,.32+(i%3)*.054,.08],.032,i%2?'end':'wood')
  }
  for(const h of [.10,.23])t.leg([-.36,h,-.085+h*.45],[.34,h,-.085+h*.45],.026,'slate')
  for(const x of [-.28,.27])t.leg([x,.02,.22],[x,.27,.038],.025,'wood')
}
function collector(b,t){
  for(const x of [-.30,.30])pier(t,x,0,.12)
  for(const z of [-1,1]){
    const wing=x=>[[x,.115,0],[x,.14,0],[x,.32,z*.26],[x,.29,z*.26]]
    b.hull([-.36,.36].map(x=>z===1?wing(x):wing(x).reverse()),'slate')
  }
  pipe(t,[[-.39,.15,0],[.36,.13,0],[.44,.065,0]],.03,'ice')
  for(const x of [-.24,.06])t.leg([x,.27,-.20],[x,.17,-.05],.022,'snow')
}
function trestle(b,t){
  for(const x of [-.26,.26])for(const side of [-1,1])t.leg([x,0,side*.19],[x,.34,side*.085],.035,'wood')
  for(const side of [-1,1])t.leg([-.26,.06,.16*side],[.26,.32,.085*side],.024,'rind')
  for(const z of [-.085,0,.085])t.box(0,.36,z,.86,.07,.08,'end')
  t.box(0,.41,-.085,.84,.026,.055,'snow')
}
function wedge(b,t){
  for(const [h,k] of [[.14,1],[.12,.85],[.085,.68]]){
    const y=k===1?0:k===.85?.14:.26
    const row=a=>[[-.37*k,a,0],[.20*k,a,-.19*k],[.31*k,a,0],[.20*k,a,.19*k]]
    b.hull([row(y).reverse(),row(y+h).reverse()],k===1?'slate':k===.85?'sand':'ice')
  }
}
function bellmouth(b,t){
  basin(t,.06,0,.24,.18,'slate')
  pipe(t,[[.07,.12,0],[.07,.32,0],[-.08,.42,0],[-.24,.42,0]],.056,'sea')
  for(const x of [-.17,-.24])t.leg([x,.42,0],[x-.036,.42,0],.082,'ice')
  cap(t,.22,.16,0,.065,.34,'snow')
}
export const pieces=[
 ['tide-flap-outfall',tern,'structure','tide drainage flap',outfall],['oak-stoplog-gate',tern,'structure','sluice stoplogs',lock],
 ['turf-dike-section',tern,'scenery','dike embankment',dike],['wrack-interceptor',tern,'prop','wrack screen debris',grating],
 ['pivot-walk',tern,'structure','footbridge swing',swing],['siphon-saddle',ochre,'structure','aqueduct pipe',siphon],
 ['stair-spillway',ochre,'structure','stepped overflow',stair],['qanat-airshaft',ochre,'structure','well access ventilation',qanat],
 ['three-way-water-divider',ochre,'prop','distribution irrigation',divider],['forked-brine-float',ochre,'prop','Tamarisk cistern reserve',float],
 ['split-log-flume',rain,'structure','raised timber channel',flume],['chevron-brush-weir',rain,'structure','brush piles flow',weir],
 ['rope-saddle-crossing',rain,'structure','pedestrian suspension',saddle],['reed-soakaway',rain,'scenery','filtration drainage',soak],
 ['canopy-rainhead',rain,'prop','catchment funnel',rainhead],['drift-comb',white,'structure','snow fence drift',snowcomb],
 ['snowmelt-butterfly',white,'structure','catchment thaw',collector],['splayed-ice-trestle',white,'structure','bridge trestle',trestle],
 ['cutwater-nose',white,'structure','ice pier masonry',wedge],['frost-drain-bellmouth',white,'prop','drain outlet',bellmouth],
].map(([id,region,kind,tags,build])=>[id,region,kind,tags,b=>build(b,tools(b))])

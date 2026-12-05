import {BufferGeometry,Float32BufferAttribute} from 'three'
import {passShoulders} from '../../world/pass-shoulders.js'

const coast='Tern March',ochre='Ochre March',rain='Rainward Weald',polar='White Reach'
const chalk='#ddd3ad',shale='#717c76',silt='#bca47c',moss='#829966',sand='#dda76f',rust='#aa654e',ice='#a8cbd3',snow='#e4eeee'
const arc=(n,start,end,fn)=>Array.from({length:n},(_,i)=>fn(start+(end-start)*i/(n-1),i))
// Closed cross sections along a path. Left and right taper independently.
function ridge(b,path,ink){
  const sections=path.map(([x,z,y,w,h],i)=>{
    const prev=path[Math.max(0,i-1)],next=path[Math.min(path.length-1,i+1)]
    const dx=next[0]-prev[0],dz=next[1]-prev[1],len=Math.hypot(dx,dz)
    const point=(d,v)=>[x-d*dz/len,y+v,z+d*dx/len]
    return [point(-w,0),point(w,0),point(w*.52,h*.70),point(-w*.12,h),point(-w*.66,h*.60)]
  })
  b.hull(sections.map(section=>section.reverse()),ink)
}
// Angular stacked sediment strata, each with a slightly wandering weathered outline.
function stack(b,x,z,layers,n=7,angle=.14){
  const rings=layers.map(([y,rx,rz,dx=0,dz=0])=>Array.from({length:n},(_,i)=>{
    const a=angle-i*Math.PI*2/n,wear=1+.075*Math.sin(i*2.1+.6)
    return [x+dx+Math.cos(a)*rx*wear,y,z+dz+Math.sin(a)*rz*wear]
  }))
  for(let j=1;j<rings.length;j++)b.hull([rings[j-1],rings[j]],layers[j][5])
}
function pebble(b,x,z,rx,h,rz,ink){
  stack(b,x,z,[[0,rx*.8,rz*.72],[h*.40,rx,rz,0,0,ink],[h,rx*.48,rz*.44,rx*.08,0,ink]])
}
const piece=(id,region,tags,build)=>[id,region,'scenery',tags,build]
export const pieces=[
 piece('kingshollow-saddle',coast,'folded saddle summit',b=>passShoulders((a,c,d,ink)=>{
   const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute([...a,...c,...d],3));g.computeVertexNormals();b.add(g,ink)
 })),
 piece('chalk-eye',coast,'sea cliff arch',b=>{
   const rows=arc(11,Math.PI,0,t=>{
     const s=Math.sin(t),c=Math.cos(t),y=.41*s
     return [[.30*c-.085*c,y-.10*s,-.11],[.30*c+.095*c,y+.12*s,-.13],[.30*c+.10*c,y+.11*s,.12],[.30*c-.084*c,y-.11*s,.10]]
   });b.hull(rows,chalk);pebble(b,-.32,.025,.095,.11,.17,shale)
 }),
 piece('organ-headland',coast,'basalt columns headland',b=>{
   for(const [x,z,h] of [[-.29,.02,.17],[-.15,.04,.28],[0,.025,.41],[.15,.01,.45],[.29,-.02,.32],[-.05,-.13,.36],[.11,-.15,.49]]){
     stack(b,x,z,[[0,.10,.11],[h-.035,.091,.094,0,0,shale],[h,.083,.085,.008,0,'#a8b1a0']],6)
   }
 }),
 piece('shingle-crook',coast,'hook spit beach',b=>{
   ridge(b,arc(13,-2.6,1.85,(t,i)=>[.35*Math.cos(t),.28*Math.sin(t),0,.099-i*.006,.095-i*.005]),silt)
   for(let i=1;i<6;i++)pebble(b,-.32+i*.079,-.13-.018*i,.036,.036,.025,shale)
 }),
 piece('intertidal-bench',coast,'terrace rock pools',b=>{
   for(const [x,z,w,d,h] of [[-.17,-.12,.24,.12,.20],[.07,-.11,.31,.09,.16],[.17,.065,.21,.08,.10],[-.12,.18,.28,.045,.055]])
     stack(b,x,z,[[0,w,d],[h*.8,w*.95,d*.94,0,0,shale],[h,w*.87,d*.83,0,0,'#a1aa94']],8)
   b.orb([-.11,.028,.043],[.14,.026,.066],'#678e87')
 }),
 piece('wind-table',ochre,'undercut capstone pedestal',b=>{
   stack(b,.02,0,[[0,.28,.20],[.12,.16,.14,-.01,0,rust],[.31,.095,.09,-.035,0,sand],[.35,.33,.20,-.04,0,rust],[.44,.38,.22,-.035,0,sand],[.48,.27,.16,-.03,.01,'#edc599']])
 }),
 piece('crescent-slipface',ochre,'barchan dune horns',b=>{
   ridge(b,arc(13,-1,1,t=>[.40*t,.31*t*t-.16,0,.012+.125*(1-t*t),.021+.255*(1-t*t)]),sand)
 }),
 piece('amber-slot',ochre,'slot canyon crooked ravine',b=>{
   for(const side of [-1,1])ridge(b,arc(7,-1,1,(t,i)=>[side*(.17+.03*t)+.058*Math.sin(t*3),.38*t,0,.09+.018*Math.sin(i),.18+.11*(1-t*t)+(side+1)*.053]),side<0?rust:sand)
 }),
 piece('fluted-badlands',ochre,'weathered fins badlands',b=>{
   for(let i=0;i<5;i++){const x=(i-2)*.145
     ridge(b,[[x,-.20,0,.075,.22+.15*Math.sin(1+i*.55)],[x+.03,-.01,0,.078,.25],[x-.014,.20+.065*Math.cos(i),0,.045,.10],[x-.037,.28+.06*Math.cos(i),0,.014,.018]],i%2?sand:rust)}
 }),
 piece('desert-rose',ochre,'gypsum crystal rosette',b=>{
   for(let i=0;i<9;i++){const a=i*2.40,r=.12+.055*(i%3)
     b.orb([Math.cos(a)*r,.12,Math.sin(a)*r],[.072,.20,.037],i%3?sand:'#ecd3a5',[.6*Math.sin(a),a,-.66*Math.cos(a)])}
   pebble(b,0,0,.12,.16,.14,rust)
 }),
 piece('buttress-islet',rain,'root flares alluvial islet',b=>{
   stack(b,0,0,[[0,.15,.16],[.14,.13,.13,0,0,'#755b42'],[.40,.10,.095,.02,0,'#826b4c'],[.42,.084,.074,.04,0,moss]])
   for(let i=0;i<6;i++){const a=i*1.03,c=Math.cos(a),s=Math.sin(a)
     ridge(b,[[c*.06,s*.06,0,.055,.31],[c*.17,s*.18,0,.063,.19],[c*.30,s*.25,0,.035,.068],[c*.39,s*.31,0,.012,.02]],'#7f7853')}
 }),
 piece('oxbow-mudscroll',rain,'oxbow riverbank scroll',b=>{
   ridge(b,arc(14,-1.2,3.6,(t,i)=>[.29*Math.cos(t),.30*Math.sin(t),0,.067+.02*Math.sin(t),.096+.025*Math.cos(t)]),'#8d805e')
   // A low, asymmetric point bar inside the abandoned meander.
   stack(b,-.085,-.01,[[0,.17,.135],[.044,.16,.12,0,0,silt],[.072,.125,.083,-.019,0,moss]],9)
   ridge(b,arc(9,-.65,2.65,t=>[.29*Math.cos(t),.30*Math.sin(t),.078+.023*Math.cos(t),.030,.034]),moss)
 }),
 piece('karst-needles',rain,'limestone towers',b=>{
   for(const [x,z,h,r] of [[-.18,0,.52,.14],[.14,-.09,.37,.13],[.22,.14,.20,.09]]){
     stack(b,x,z,[[0,r*1.20,r],[.10,r,r*.83,0,0,shale],[h*.83,r*.75,r*.67,-.02,0,'#9b9c82'],[h,r*.44,r*.38,-.034,0,moss]])}
 }),
 piece('banded-cutbank',rain,'root mat exposed strata',b=>{
   const profile=[[0,.37,.19],[.07,.38,.185,0,0,'#86694d'],[.13,.36,.17,0,.012,'#d1aa76'],[.20,.35,.17,.018,0,'#a57751'],[.27,.37,.18,0,0,moss]]
   stack(b,0,0,profile,8,.30)
   for(const x of [-.23,-.14,.08,.19])b.rod([x,.254,.145],[x+.035,.12,.166],.014,'#635d43',.005)
 }),
 piece('braided-gravel-bars',rain,'braided river gravel shoals',b=>{
   for(const [x,z,len,twist] of [[-.20,.04,.29,.07],[.02,-.09,.26,-.09],[.22,.08,.22,.06]]){
     ridge(b,arc(7,-1,1,t=>[x+twist*Math.sin(t*2),z+len*t,0,.009+.073*(1-t*t),.018+.072*(1-t*t)]),x===.02?moss:'#b4a987')}
 }),
 piece('windlip-cornice',polar,'wind lip overhang',b=>{
   stack(b,-.08,0,[[0,.21,.22],[.15,.20,.22,-.02,0,'#849ba5'],[.27,.22,.23,0,0,ice],[.34,.31,.24,.12,0,snow],[.40,.24,.19,.11,0,snow]],8)
 }),
 piece('blue-serac',polar,'fractured pressure ridge crevasse',b=>{
   for(const [x,z,h,w,lean] of [[-.24,.04,.26,.10,-.075],[-.09,-.04,.42,.11,-.05],[.13,.01,.34,.096,.065],[.27,-.07,.25,.073,.07]]){
     stack(b,x,z,[[0,w,.17],[h*.84,w*.87,.14,lean,0,'#7eaabb'],[h,w*.48,.11,lean*1.17,.01,snow]],5)}
 }),
 piece('cirque-amphitheatre',polar,'cirque glacial bowl',b=>{
   ridge(b,arc(13,-.35,3.50,t=>[.34*Math.cos(t),.27*Math.sin(t),0,.082,.10+.22*Math.max(0,Math.sin(t))]),'#83929d')
   ridge(b,arc(10,.18,2.92,t=>[.34*Math.cos(t),.27*Math.sin(t),.085+.205*Math.sin(t),.036,.035]),snow)
 }),
 piece('perched-erratic',polar,'erratic glacial boulder',b=>{
   pebble(b,-.08,0,.32,.165,.24,'#98a4a6')
   stack(b,.07,.015,[[.12,.13,.11],[.21,.24,.18,.016,0,shale],[.34,.22,.16,.033,0,'#8b8d85'],[.38,.13,.10,.05,0,snow]],7)
 }),
 piece('ribbon-glacier',polar,'glacier tongue moraine',b=>{
   ridge(b,arc(10,-1,1,t=>[.15*Math.sin(t*2.7),.38*t,0,.075+.056*(1-t)/2,.07+.14*(1-t)/2]),ice)
   for(const side of [-1,1])ridge(b,arc(9,-.92,.94,t=>[.15*Math.sin(t*2.7)+side*.11,.38*t,0,.032,.055]),'#89939a')
 })
]

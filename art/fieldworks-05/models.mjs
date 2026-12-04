import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import * as T from 'three'
import {drawSectorLight} from '../../world/pilotage-light.js'
import {Bench,exportModel} from '../fieldworks-01/workshop.mjs'
import {watchPieces} from './fleet-watch.mjs'
import {tradePieces} from './fleet-trade.mjs'
import {pilotageMarks} from '../../world/pilotage-marks.js'

const root=new URL('./',import.meta.url)
for(const key of ['models','icons'])mkdirSync(new URL(key+'/',root),{recursive:true})
const spar=(b,a,c,r,mat='wood',top=r)=>b.rod(a,c,r,mat,top,8)
const timber=(b,p,size,mat='wood',angle=0)=>b.box(p,size,mat,[0,angle,0],.008)
const footing=(b,x,z,h,r,mat='slate')=>b.pot([x,0,z],[[0,0],[r,0],[r,h*.72],[r*.86,h],[0,h]],mat,8)
const band=(b,y,r,h,mat,sides=10)=>b.rod([0,y,0],[0,y+h,0],r,mat,r,sides)
const point=(a,r,y)=>[r*Math.cos(a),y,r*Math.sin(a)]
function sectorLight(b){
  const groups=new Map()
  drawSectorLight({tri(a,c,d,tint){
    if(!groups.has(tint))groups.set(tint,[])
    groups.get(tint).push(...a,...c,...d)
  }})
  for(const [tint,vertices] of groups){
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    geometry.computeVertexNormals()
    b.add(geometry,tint)
  }
}
function pilotGig(b){
  const stations=[[-.57,.009,.16],[-.42,.098,.116],[-.20,.144,.10],[.09,.15,.096],[.35,.111,.13],[.56,.009,.19]]
  // Open inside from the gunwales to the keel. Contrasting inner planks demarcate the rowing benches.
  const rib=(x,r,h)=>[[x,.025,0],[x,.065,-r*.69],[x,h,-r],[x,h+.022,-r],[x,h+.022,-r*.87],[x,.069,-r*.46],[x,.05,0],[x,.069,r*.46],[x,h+.022,r*.87],[x,h+.022,r],[x,h,r],[x,.065,r*.69]].reverse()
  b.hull(stations.map(s=>rib(...s)),'sea')
  for(let i=0;i<stations.length-1;i++){
    const [x,r,h]=stations[i],[xx,rr,hh]=stations[i+1]
    for(const s of [-1,1])spar(b,[x,h+.024,r*s],[xx,hh+.024,rr*s],.012,'flax')
  }
  for(const [x,r] of [[-.28,.115],[-.05,.14],[.19,.125]])timber(b,[x,.109,0],[.062,.019,r*1.84],'end')
  // The nested oars travel with the boat. Their broad ends flare at the stern.
  for(const s of [-1,1]){
    spar(b,[-.39,.153,s*.084],[.32,.147,s*.075],.011,'wood')
    b.orb([-.36,.156,s*.083],[.12,.017,.031],'ochre')
  }
  spar(b,[.36,.13,0],[.36,.31,0],.009,'ink')
  b.hull([-.009,.009].map(z=>[[.36,.31,z],[.21,.274,z],[.36,.247,z]]),'brick')
}
function binnacle(b){
  footing(b,0,0,.065,.208,'end')
  b.pot([0,.06,0],[[.16,0],[.135,.07],[.12,.24],[.156,.30],[0,.30]],'wood',8)
  // Construct the dial and rain hood in a common tilted plane to keep the face unobstructed.
  const face=(u,v,h)=>[u,.393+.80*v+.60*h,.018-.60*v+.80*h]
  b.rod(face(0,0,-.071),face(0,0,0),.152,'sea',.172,12)
  b.rod(face(0,0,0),face(0,0,.014),.17,'brass',.166,12)
  b.rod(face(0,0,.014),face(0,0,.017),.139,'flax',.139,12)
  for(let i=0;i<8;i++){
    const a=i*Math.PI/8,c=(i+1)*Math.PI/8
    b.hull([-.035,.05].map(h=>[[a,.17],[a,.187],[c,.187],[c,.17]].map(([t,r])=>face(r*Math.cos(t),r*Math.sin(t),h))),'sea')
  }
  const arrow=(vertices,ink)=>b.hull([.019,.023].map(h=>vertices.map(([u,v])=>face(u,v,h))),ink)
  arrow([[-.081,-.068],[.019,-.024],[-.015,.021]],'slate')
  arrow([[.082,.071],[-.015,.021],[.019,-.024]],'brick')
  timber(b,[0,.177,.119],[.132,.084,.026],'end')
  spar(b,[-.025,.175,.138],[.025,.175,.138],.01,'brass')
}
function chartHouse(b){
  for(const x of [-.34,.34])for(const z of [-.21,.21])footing(b,x,z,.122,.061)
  timber(b,[0,.151,0],[.84,.082,.55],'wood')
  timber(b,[0,.292,0],[.72,.22,.44],'flax')
  b.hull([-.235,.235].map(z=>[[-.36,.39,z],[.36,.39,z],[.36,.55,z],[-.36,.65,z]]),'wood')
  const roof=[[-.434,.648],[.406,.533],[.425,.566],[-.416,.691]]
  b.hull([-.292,.292].map(z=>roof.map(([x,y])=>[x,y,z])),'sea')
  for(const x of [-.24,-.01,.22])timber(b,[x,.45,.239],[.19,.108,.014],'deep')
  timber(b,[0,.379,.253],[.735,.034,.059],'end')
  timber(b,[-.365,.31,.036],[.015,.25,.13],'brick')
  b.box([.183,.315,.286],[.385,.028,.11],'flax',[-.21,0,0])
  for(const x of [.044,.315])spar(b,[x,.17,.20],[x,.30,.303],.016)
  b.pot([-.24,.60,-.04],[[.044,0],[.048,.205],[.063,.215],[.06,.235],[0,.235]],'ink',8)
}
function buoy(b){
  b.pot([0,0,0],[[.092,0],[.183,.045],[.245,.13],[.249,.186],[.132,.267],[.105,.29],[0,.29]],'brick',10)
  band(b,.118,.252,.052,'flax')
  for(let i=0;i<4;i++){
    const a=Math.PI/4+i*Math.PI/2
    spar(b,point(a,.115,.26),point(a,.103,.476),.017,'deep')
    spar(b,point(a,.103,.476),[0,.607,0],.018,'deep')
  }
  b.orb([0,.528,0],[.074,.075,.074],'ochre')
  b.hoop([0,.476,0],.105,.012,'end',[Math.PI/2,0,0])
}
function capstan(b){
  footing(b,0,0,.068,.283)
  b.pot([0,.066,0],[[.185,0],[.19,.04],[.115,.095],[.095,.21],[.175,.257],[.175,.299],[0,.299]],'wood',10)
  for(let i=0;i<5;i++){
    const a=2*Math.PI*i/5
    spar(b,point(a,.102,.236),point(a,.15,.128),.021,'end')
  }
  b.pot([0,.337,0],[[.186,0],[.19,.042],[.14,.061],[0,.061]],'sea')
  for(let i=0;i<4;i++){const a=.33+Math.PI*i/2;spar(b,point(a,.147,.351),point(a,.405,.342),.021,'end',.016)}
}
function kettle(b){
  footing(b,0,0,.042,.255)
  for(const x of [-.11,0,.11]){
    spar(b,[x,.079,-.107],[x+.02,.061,.114],.037,'brick')
    b.orb([x,.098,.025],[.047,.035,.063],'ochre')
  }
  for(let i=0;i<3;i++){const a=Math.PI/2+i*2*Math.PI/3;spar(b,point(a,.293,.027),point(a,.025,.604),.025,'wood')}
  b.pot([0,.157,0],[[0,0],[.11,.008],[.184,.081],[.173,.18],[.183,.209],[.155,.209],[.146,.169],[0,.156]],'tar',12)
  for(const z of [-.152,.152])spar(b,[0,.342,z],[0,.49,0],.012,'slate')
  spar(b,[0,.481,0],[0,.598,0],.012,'brass')
}
function steamChest(b){
  for(const x of [-.31,.29]){
    for(const z of [-.10,.10])spar(b,[x,.015,z*1.6],[x,.27,z*.8],.031)
    timber(b,[x,.23,0],[.086,.055,.26],'end')
  }
  b.box([0,.318,0],[.92,.18,.212],'wood',[0,0,0],.029)
  for(const x of [-.40,.03,.40])b.box([x,.32,0],[.034,.189,.224],'deep',[0,0,0],.028)
  b.box([-.468,.318,0],[.027,.184,.207],'end',[0,0,0],.02)
  b.pot([.26,0,.101],[[0,0],[.11,0],[.117,.105],[.068,.179],[.025,.189]],'slate',10)
  spar(b,[.26,.18,.101],[.26,.258,.083],.023,'brass')
  b.pot([.287,.38,0],[[.033,0],[.033,.16],[.048,.17],[.045,.188],[0,.188]],'tar',8)
  spar(b,[-.488,.314,-.07],[-.488,.314,.07],.014,'brass')
}
function frameLoft(b){
  timber(b,[0,.047,0],[.8,.085,.30],'wood')
  for(const z of [-.098,.098]){
    const p=[[-.37,.60],[-.36,.42],[-.28,.26],[-.10,.13],[0,.104],[.11,.13],[.28,.26],[.36,.425],[.37,.60]]
    for(let i=1;i<p.length;i++)spar(b,[p[i-1][0],p[i-1][1],z],[p[i][0],p[i][1],z],.035,'end')
  }
  for(const x of [-.34,0,.34]){const y=x===0 ? .11 : .40;spar(b,[x,y,-.126],[x,y,.126],.022,'brick')}
  spar(b,[-.35,.489,-.109],[.35,.489,-.109],.021,'wood')
}
function bowFender(b){
  const strands=10,sections=18
  // A single braided sleeve bends around the bow. The coloured yarns share their seams.
  const sample=(i,j)=>{
    const a=j*2*Math.PI/strands
    const t=-1.43+2.86*(i+(i===0||i===sections?0:.28*Math.cos(2*a)))/sections
    const r=.047+.039*Math.cos(t)
    return [(.32+r*Math.cos(a))*Math.sin(t),.286-(.25+r*Math.cos(a))*Math.cos(t),r*Math.sin(a)]
  }
  const faces=new Map()
  for(let i=0;i<sections;i++)for(let j=0;j<strands;j++){
    const a=sample(i,j),c=sample(i,j+1),d=sample(i+1,j),e=sample(i+1,j+1)
    const ink=(i+Math.floor((j+1)/2))%4===0?'end':(i+Math.floor(j/2))%4===2?'flax':'ochre'
    if(!faces.has(ink))faces.set(ink,[])
    faces.get(ink).push(...a,...d,...e,...a,...e,...c)
  }
  for(const [ink,xyz] of faces){
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geometry.computeVertexNormals()
    b.add(geometry,ink)
  }
  for(const sign of [-1,1]){
    spar(b,[sign*.315,.245,0],[sign*.322,.279,0],.049,'end',.039)
    b.hoop([sign*.324,.312,0],.041,.012,'flax',[0,sign*.32,0])
  }
}
function rescueStation(b){
  footing(b,0,0,.07,.206)
  for(const x of [-.105,.105])spar(b,[x,.06,0],[x,.62,0],.031,'wood')
  timber(b,[0,.472,0],[.289,.279,.052],'end')
  b.hull([-.122,.116].map(z=>[[-.215,.604,z],[.205,.604,z],[.026,.719,z],[-.027,.731,z]]),'sea')
  b.hoop([0,.444,.085],.109,.039,'brick')
  for(const a of [.55,2.12,3.69,5.26]){
    const x=.109*Math.cos(a),y=.444+.109*Math.sin(a)
    b.orb([x,y,.085],[.043,.026,.042],'flax',[0,0,a])
  }
  for(const x of [-.051,.047])b.hoop([x,.215,.037],.052,.009,'sand',[0,.15,0])
}
function chair(b){
  timber(b,[0,.047,0],[.38,.075,.215],'end')
  for(const x of [-.169,.169]){
    for(const z of [-.088,.088])spar(b,[x,.052,z],[0,.48,0],.012,'flax')
  }
  b.hull([-.006,.007].map(t=>[[-.166,.081,-.083+t],[.166,.081,-.083+t],[.129,.211,-.053+t],[-.122,.214,-.048+t]]),'sea')
  for(const z of [-.016,.013])b.orb([0,.49,z],[.042,.057,.021],'wood')
  b.hoop([0,.557,0],.028,.009,'brass')
}
const pieces=[
 ['sector-light','Coast','structure','navigation approach lighthouse shutters headland',sectorLight],
 ['pilot-gig','Coast','vehicle','crew water rowing pilot shoal',pilotGig],
 ['compass-binnacle','White Reach','prop','compass ice navigation instruments',binnacle],
 ['chart-house','Coast','structure','navigation chart plotting pilot station',chartHouse],
 ['channel-buoy','Rainward','prop','channel fairway pilot river cage float',buoy],
 ['yard-capstan','Coast','prop','capstan rope winding mooring hauling',capstan],
 ['caulk-kettle','White Reach','prop','pitch seam caulking boat repair',kettle],
 ['steam-chest','Rainward','structure','boatbuilding timber planking steaming',steamChest],
 ['frame-loft','Coast','structure','boatbuilding timber skeleton rib mould',frameLoft],
 ['bow-fender','Rainward','prop','rope berthing mooring woven protection',bowFender],
 ['rescue-station','Ochre March','structure','port rescue safety ring station',rescueStation],
 ['boatswain-chair','Ochre March','prop','rigging maintenance canvas seat',chair]
]
const hash=data=>createHash('sha256').update(data).digest('hex')
const models=[...pieces,...watchPieces,...tradePieces].map(([id,region,kind,tags,build,fleet])=>{
  const subfleet=fleet??(id==='pilot-gig'?'utility':'harbor')
  const {name,group:category,art}=pilotageMarks[id],b=new Bench()
  build(b)
  let bottom=Infinity
  for(const p of b.parts.values())for(let j=1;j<p.position.length;j+=3)bottom=Math.min(bottom,p.position[j]+p.origin[1])
  for(const p of b.parts.values())for(let j=1;j<p.position.length;j+=3)p.position[j]-=bottom
  const file='models/'+id+'.glb',iconFile='icons/'+id+'.svg'
  const stats=exportModel(b,id,new URL(file,root)),bytes=readFileSync(new URL(file,root))
  const iconData='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#453e35" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><title>'+name+'</title>'+art+'</svg>\n'
  writeFileSync(new URL(iconFile,root),iconData)
  return {id,name,category,primaryPack:'naval-harbors',subfleet,region,kind,icon:id,file,iconFile,version:1,tags:['pilotage',subfleet,...tags.split(' ')],placement:'Developer board specimen',playerUse:id==='sector-light'?'Galehaven approach beacon on tile 8':'Selectable item icon',footprint:1,variants:[],...stats,bytes:bytes.length,sha256:hash(bytes),iconSha256:hash(iconData)}
})
writeFileSync(new URL('manifest.json',root),JSON.stringify({collection:'fieldworks-05',source:'art/fieldworks-05/models.mjs',boardSource:'world/pilotage-light.js',iconSource:'world/pilotage-marks.js',provenance:'Original Crownreach geometry and marks. All rights reserved by the project owner.',models},null,2)+'\n')

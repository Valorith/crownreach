import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import * as T from 'three'
import {Bench,exportModel} from '../fieldworks-01/workshop.mjs'
import {drawShoalScow,drawQuayBarrow} from '../../world/landing-pieces.js'
import {landingMarks} from '../../world/landing-marks.js'

const root=new URL('./',import.meta.url)
for(const key of ['models','icons'])mkdirSync(new URL(key+'/',root),{recursive:true})
const beam=(b,a,c,r=.025,mat='wood')=>b.rod(a,c,r,mat,r,7)
const plank=(b,x,y,z,w,h,d,mat='wood')=>b.box([x,y,z],[w,h,d],mat)
const post=(b,x,z,h,mat='wood')=>beam(b,[x,0,z],[x,h,z],.038,mat)
const ring=(b,x,y,z,r,mat='brass')=>b.hoop([x,y,z],r,.012,mat,[Math.PI/2,0,0])
function boardRecipe(b,draw){
  const faces=new Map()
  draw({tri(a,c,d,tint){if(!faces.has(tint))faces.set(tint,[]);faces.get(tint).push(...a,...c,...d)}})
  for(const [tint,xyz] of faces){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.computeVertexNormals();b.add(g,tint)
  }
}
function outrigger(b){
  const body=(z,k,mat)=>b.hull([[-.59,.012,.18],[-.38,.125,.11],[.24,.13,.12],[.48,.065,.19],[.58,.009,.24]].map(([x,r,h])=>[[x,0,z],[x,.07*k,z+r*k],[x,h*k,z+r*k],[x,h*k,z-r*k],[x,.07*k,z-r*k]].reverse()),mat)
  body(-.12,1,'sea');body(.29,.45,'end')
  for(const x of [-.25,.22])beam(b,[x,.10,-.14],[x,.087,.29],.021,'wood')
  post(b,.02,-.12,.65);b.hull([-.125,-.108].map(z=>[[.015,.63,z],[.016,.20,z],[.36,.27,z]]),'flax')
}
function dredge(b){
  for(const side of [-1,1])beam(b,[-.30,.36,side*.18],[.27,.32,side*.11],.025,'end')
  for(let i=0;i<6;i++){
    const x=-.27+.095*i,r=.18-.012*i
    beam(b,[x,.35,r],[x,.035,r*.53],.017,'sea');beam(b,[x,.035,r*.53],[x,.035,-r*.53],.017,'sea');beam(b,[x,.035,-r*.53],[x,.35,-r],.017,'sea')
  }
  for(const z of [-.066,0,.066])beam(b,[-.28,.036,z],[.26,.036,z*.65],.014,'flax')
  for(const x of [-.27,.205])for(const z of [-.06,.06])beam(b,[x,.035,z],[x,.33,z*1.6],.013,'sea')
  for(const side of [-1,1])beam(b,[-.29,.10,side*.13],[.27,.09,side*.086],.017,'brass')
  beam(b,[-.30,.35,-.18],[-.30,.35,.18],.025,'end');beam(b,[.26,.32,-.12],[.26,.32,.12],.025,'end')
}
function creel(b){
  for(const x of [-.25,-.15,-.04,.08,.19,.27])for(let i=0;i<8;i++){
    const p=j=>[x,.035+.23*Math.sin(j*Math.PI/8),.19*Math.cos(j*Math.PI/8)]
    beam(b,p(i),p(i+1),.016,'end')
  }
  for(let i=0;i<=8;i++){
    const a=i*Math.PI/8;beam(b,[-.26,.034+.23*Math.sin(a),.19*Math.cos(a)],[.28,.034+.23*Math.sin(a),.19*Math.cos(a)],.011,'ochre')
  }
  plank(b,0,.025,0,.54,.05,.36,'wood');b.hoop([.27,.11,0],.076,.021,'sea',[0,Math.PI/2,0])
}
function reel(b){
  for(const x of [-.18,.18]){
    plank(b,x,.035,0,.105,.07,.38,'end');post(b,x,0,.38)
    b.rod([x-.018,.29,0],[x+.018,.29,0],.16,'sea',.16,12)
  }
  b.rod([-.16,.29,0],[.16,.29,0],.105,'flax',.105,12)
  beam(b,[.19,.29,0],[.31,.29,0],.018,'brass');beam(b,[.31,.29,0],[.31,.40,.02],.018,'brass')
  beam(b,[0,.29,.10],[0,.085,.14],.009,'flax')
  b.pot([0,.01,.14],[[0,0],[.039,.02],[.02,.08],[0,.08]],'slate')
}
function bell(b){
  for(const s of [-1,1]){for(const z of [-.14,.14])beam(b,[s*.30,0,z],[s*.21,.63,0],.034,'wood')}
  beam(b,[-.26,.61,0],[.26,.61,0],.041,'end')
  b.pot([0,.21,0],[[.16,0],[.17,.03],[.115,.09],[.085,.24],[.043,.27],[0,.27]],'brass')
  beam(b,[0,.47,0],[0,.61,0],.024,'tar');b.orb([0,.20,0],[.034,.049,.034],'tar')
}
function slipway(b){
  for(const s of [-1,1]){
    beam(b,[-.49,.05,s*.18],[.49,.235,s*.18],.043,'wood')
    for(const x of [-.32,0,.32])beam(b,[x,.15+x*.19,s*.18],[x,.26+x*.19,s*.28],.038,'brick')
  }
  for(const x of [-.38,-.06,.28])b.rod([x,.10+x*.19,-.21],[x,.10+x*.19,.21],.044,'end')
}
function staff(b){
  b.pot([0,0,0],[[.17,0],[.17,.08],[.12,.145],[0,.145]],'slate')
  plank(b,0,.56,0,.139,.91,.055,'flax')
  for(let i=0;i<8;i++)plank(b,-.024,.19+i*.098,.031,i%2?.049:.084,.028,.012,'brick')
  plank(b,0,1.028,0,.175,.044,.075,'sea')
}
function loftFrame(b){
  for(const s of [-1,1]){
    beam(b,[s*.45,0,-.15],[s*.39,.75,0],.034);beam(b,[s*.45,0,.19],[s*.39,.75,0],.034)
  }
  beam(b,[-.42,.73,0],[.43,.73,0],.035,'end')
  for(let i=0;i<4;i++){const x=-.36+i*.17,hem=.18+.1*Math.abs(i-1.6);b.hull([x,x+.17].map(u=>[[u,.70,.016],[u,hem,.10],[u-.02,hem+.04,.15],[u,.70,.031]].reverse()),i===3?'sand':'flax')}
}
function lantern(b){
  b.pot([0,0,0],[[.10,0],[.16,.045],[.13,.09],[0,.09]],'deep',6)
  b.pot([0,.09,0],[[.12,0],[.18,.26],[.14,.31],[0,.31]],'ochre',6)
  for(let i=0;i<6;i++){const a=i*Math.PI/3;beam(b,[.12*Math.cos(a),.085,.12*Math.sin(a)],[.18*Math.cos(a),.36,.18*Math.sin(a)],.018,'tar')}
  b.pot([0,.36,0],[[.185,0],[.19,.027],[.06,.12],[.043,.13],[0,.13]],'deep',6);b.hoop([0,.52,0],.048,.011,'brass')
}
function sweeps(b){
  for(const x of [-.26,.26]){post(b,x,0,.40);plank(b,x,.034,0,.12,.06,.35)}
  beam(b,[-.33,.33,0],[.33,.33,0],.035,'brick')
  for(const x of [-.20,-.04,.12,.26]){
    beam(b,[x-.09,0,.11],[x+.07,.72,-.04],.016,'end')
    b.orb([x+.05,.60,-.025],[.051,.13,.023],'sea',[0,0,-.22])
  }
}
function floatStage(b){
  for(const z of [-.21,.21])b.rod([-.43,.11,z],[.43,.11,z],.097,'deep',.097,10)
  for(let i=0;i<8;i++)plank(b,-.39+i*.11,.224,0,.106,.052,.62,i%3?'end':'wood')
  for(const x of [-.35,.35]){post(b,x,-.24,.52);ring(b,x,.40,-.24,.041,'flax')}
}
function dolphin(b){
  for(let i=0;i<3;i++){
    const a=i*2*Math.PI/3,x=Math.cos(a),z=Math.sin(a)
    beam(b,[x*.24,0,z*.24],[x*.045,.71,z*.045],.064,'wood')
  }
  for(const [r,y] of [[.145,.35],[.135,.39],[.126,.43]])ring(b,0,y,0,r,'flax')
}
function sheer(b){
  for(const s of [-1,1])beam(b,[s*.34,0,.13],[s*.006,.84,-.065],.045,'wood')
  beam(b,[.008,.80,-.065],[0,0,-.33],.023,'flax')
  b.hoop([0,.72,-.053],.059,.017,'brass')
  for(const x of [-.025,.025])beam(b,[x,.69,-.04],[x,.36,-.04],.012,'flax')
  b.hoop([0,.234,-.04],.040,.014,'brass')
  for(const y of [.018,.045,.071])ring(b,-.19,y,.02,.079,'flax')
  b.pot([0,.24,-.04],[[.043,0],[.065,.05],[.045,.11],[0,.12]],'tar',8)
}
function hampers(b){
  beam(b,[-.34,.50,0],[0,.55,0],.028,'end');beam(b,[0,.55,0],[.34,.50,0],.028,'end')
  for(const x of [-.26,.26]){
    b.pot([x,0,0],[[0,0],[.115,0],[.162,.207],[.151,.218],[.103,.045],[0,.045]],'ochre')
    for(const z of [-.12,.12])beam(b,[x,.209,z],[x,.50,0],.014,'flax')
    for(const [r,y] of [[.13,.08],[.145,.15]])ring(b,x,y,0,r,'end')
  }
}
function sledge(b){
  for(const z of [-.16,.16]){
    beam(b,[-.39,.045,z],[.27,.045,z],.037,'wood');beam(b,[.27,.045,z],[.43,.16,z],.033,'end')
    for(const x of [-.24,.18])beam(b,[x,.06,z],[x-.03,.19,z],.031,'deep')
  }
  for(const x of [-.25,-.10,.05,.20])plank(b,x,.19,0,.14,.044,.41,'end')
  b.box([-.11,.31,0],[.32,.19,.29],'flax',[0,0,0],.04)
  for(const x of [-.22,.01])b.box([x,.313,0],[.034,.20,.301],'sea')
}
function sling(b){
  for(const [x,z] of [[-.35,.20],[.35,.20],[0,-.30]])beam(b,[x,0,z],[0,.72,-.008],.034)
  for(const x of [-.18,.18])for(const z of [-.12,.12])beam(b,[x,.25,z],[0,.62,0],.011,'flax')
  b.box([0,.23,0],[.35,.17,.225],'sea',[0,.09,0],.04);b.hoop([0,.67,0],.029,.011,'brass')
}
function culvert(b){
  // Wedge-shaped arch stones, with the reveal chamfered at each ring face.
  for(const z of [-.21,0,.21])for(let i=0;i<9;i++){
    const point=(r,a,v)=>[r*Math.cos(a),.14+r*Math.sin(a),z+v]
    const row=(v,bevel)=>{
      const a=i*Math.PI/9+.004+bevel,c=(i+1)*Math.PI/9-.004-bevel
      return [point(.215+bevel,a,v),point(.355-bevel,a,v),point(.355-bevel,c,v),point(.215+bevel,c,v)]
    }
    b.hull([row(-.103,.009),row(-.092,0),row(.092,0),row(.103,.009)],i%3?'brick':'clay')
  }
  for(const sign of [-1,1]){
    // Fill the haunch behind the arch so the coping bears on the sidewalls.
    const profile=[[.11,.477],[.35,.215],[.36,.473]]
    b.hull([-.29,.29].map(z=>(sign>0?profile:[...profile].reverse()).map(([x,y])=>[x*sign,y,z])), 'clay')
  }
  for(const x of [-.29,.29])plank(b,x,.082,0,.15,.166,.62,'slate')
  for(const x of [-.28,0,.28])plank(b,x,.488,0,.27,.05,.64,'sand')
}
function chainLift(b){
  for(const z of [-.104,.104]){
    beam(b,[-.35,.10,z],[.28,.71,z],.026,'wood');beam(b,[.25,0,z],[.22,.64,z],.036,'wood')
  }
  for(let j=0;j<5;j++){
    const x=-.29+j*.13,y=.14+j*.126
    b.pot([x,y,.095],[[0,0],[.046,0],[.082,.088],[.078,.103],[.064,.103],[.038,.018],[0,.018]],'sea',8)
  }
  b.rod([.26,.68,-.15],[.26,.68,.15],.077,'brass')
}
const pieces=[
 ['shoal-scow','Coast','vehicle','shallow water cargo packet',b=>boardRecipe(b,drawShoalScow)],
 ['outrigger-ferry','Rainward','vehicle','river twin float sailing',outrigger],
 ['shell-dredge','Coast','prop','fishery seabed sorting basket',dredge],
 ['creel-pot','Coast','prop','fishery catch woven',creel],
 ['sounding-reel','White Reach','prop','navigation depth lead',reel],
 ['fog-bell','White Reach','structure','navigation warning fog',bell],
 ['slipway-cradle','Ochre March','structure','maintenance shore haul',slipway],
 ['tide-staff','Rainward','prop','waterworks flood gauge',staff],
 ['sail-loft-frame','Coast','structure','canvas rigging sailmaker',loftFrame],
 ['stern-lantern','White Reach','prop','navigation night light',lantern],
 ['sweep-rack','Rainward','prop','rowing oars crew',sweeps],
 ['float-stage','Rainward','structure','cargo floating transfer',floatStage],
 ['mooring-dolphin','Ochre March','structure','berthing rope tidal',dolphin],
 ['sheer-legs','Coast','structure','harbour lift tackle',sheer],
 ['quay-barrow','Coast','vehicle','shore handcart packet transfer',b=>boardRecipe(b,drawQuayBarrow)],
 ['hamper-yoke','Rainward','prop','panniers carrying woven',hampers],
 ['runner-sledge','White Reach','vehicle','snow haul baggage',sledge],
 ['parcel-sling','Ochre March','structure','quay lifting staging',sling],
 ['brick-culvert','Ochre March','structure','drainage arch road',culvert],
 ['chain-lift','Rainward','structure','irrigation buckets water',chainLift]
]
const hash=data=>createHash('sha256').update(data).digest('hex')
const packs={Naval:'naval-harbors','Overland Logistics':'overland-logistics',Waterworks:'civil-waterworks'}
const models=pieces.map(([id,region,kind,uses,build])=>{
  const {name,group:category,art}=landingMarks[id],b=new Bench();build(b)
  let bottom=Infinity
  for(const part of b.parts.values())for(let j=1;j<part.position.length;j+=3)bottom=Math.min(bottom,part.position[j]+part.origin[1])
  for(const part of b.parts.values())for(let j=1;j<part.position.length;j+=3)part.position[j]-=bottom
  const file='models/'+id+'.glb',iconFile='icons/'+id+'.svg',stats=exportModel(b,id,new URL(file,root))
  const iconData='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#453e35" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><title>'+name+'</title>'+art+'</svg>\n'
  writeFileSync(new URL(iconFile,root),iconData)
  const bytes=readFileSync(new URL(file,root)),packet=id==='shoal-scow'||id==='quay-barrow'
  return {id,name,category,primaryPack:packs[category],region,kind,icon:id,file,iconFile,version:1,tags:uses.split(' '),placement:'Developer board specimen',playerUse:packet?'Relief packet transport, loaded and discharged':'Selectable item icon',footprint:1,variants:packet?['loaded','discharged']:[],...stats,bytes:bytes.length,sha256:hash(bytes),iconSha256:hash(iconData)}
})
writeFileSync(new URL('manifest.json',root),JSON.stringify({collection:'fieldworks-04',source:'art/fieldworks-04/models.mjs',boardSource:'world/landing-pieces.js',iconSource:'world/landing-marks.js',provenance:'Original Crownreach geometry and marks. All rights reserved by the project owner.',models},null,2)+'\n')

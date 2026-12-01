import {rainward} from '/jungle-catalog.js'
import {Surface,noise,rings,color,beam,corner,regionalPosition} from '/coast-mesh.js'

function leaf(b,x,y,z,angle,length,width,tint){
  const dx=Math.cos(angle),dz=Math.sin(angle),mid=[x+dx*length*.46,y+length*.25,z+dz*length*.46]
  const a=[mid[0]-dz*width,mid[1]-.04,mid[2]+dx*width],d=[mid[0]+dz*width,mid[1]-.04,mid[2]-dx*width]
  const tip=[x+dx*length,y+length*.025,z+dz*length]
  b.tri([x,y,z],a,mid,tint);b.tri(a,tip,mid,tint);b.tri([x,y,z],mid,d,color(tint,.88));b.tri(mid,tip,d,color(tint,.88))
}
function canopy(b,x,y,z,h,seed){
  const lean=.115*h*Math.sin(seed),turn=noise(seed)*2.14
  rings(b,x,y,z,[[.145*h,0,.11*h],[.083*h,.29*h,.065*h],[.060*h,.72*h,.057*h,lean]],6,'#806650',seed)
  for(let i=0;i<3;i++){
    const a=turn+i*2.09,dx=Math.cos(a),dz=Math.sin(a)
    b.tri([x+.09*h*dx,y+.5*h,z+.09*h*dz],[x+.34*h*dx,y,z+.34*h*dz],[x-.06*h*dz,y,z+.06*h*dx],'#947856')
    const u=x+lean+dx*.21*h,v=z+dz*.21*h,yy=y+h*(.65+.10*noise(seed+i))
    beam(b,[x+lean,y+.58*h,z],[u,yy+.1*h,v],.042*h,'#6e6549')
    const tint=['#438264','#6b9a5f','#94aa60','#4b8d77'][(seed+i)%4]
    if(i===1&&h>1.10){
      const tail=[u+.19*h,yy+.12*h,v+.035*h]
      beam(b,tail,[tail[0]-.028*h,yy-.23*h,tail[2]+.018*h],.011*h,'#667b49')
      leaf(b,tail[0]-.02*h,yy-.12*h,tail[2],turn,.15*h,.044*h,'#a3ab5a')
    }
    rings(b,u,yy,v,[[.14*h,0,.16*h],[.34*h,.08*h,.27*h],[.40*h,.20*h,.30*h],[.25*h,.33*h,.24*h,.036*h],[.08*h,.39*h,.10*h]],7,tint,a,.19,seed+i)
  }
}
function fern(b,x,y,z,size,seed){
  for(let i=0;i<6;i++)leaf(b,x,y+.04,z,seed+i*1.05,size*(.6+.4*noise(i+seed)),size*.14,i%2?'#829c57':'#5d905f')
  if(seed%3===0)rings(b,x,y+.03,z,[[.029,0],[.04,.13],[.014,.20]],5,'#d28959',seed)
}
function hall(b,x,y,z){
  for(const dx of [-.40,.40])for(const dz of [-.30,.04])beam(b,[x+dx,y-.34,z+dz],[x+dx,y+.56,z+dz],.031,'#785c46')
  for(let i=0;i<8;i++){const u=x-.49+i*.124;b.quad([u,y,z-.37],[u+.12,y,z-.37],[u+.12,y,z+.39],[u,y,z+.39],i%2?'#b58d63':'#aa835b')}
  // The eaves rise away from the working side so the shuttle and warp stay visible.
  for(let i=0;i<7;i++){
    const u=x-.52+i*.15,t=i%2?'#567b76':'#72958a'
    b.quad([u,y+.53,z-.40],[u+.16,y+.53,z-.40],[u+.18,y+.77,z-.12],[u+.02,y+.77,z-.12],t)
    b.quad([u+.02,y+.77,z-.12],[u+.18,y+.77,z-.12],[u+.14,y+.55,z+.07],[u,y+.55,z+.07],t)
  }
  // A dark wooden beater makes the pale warp readable from overhead.
  b.quad([x-.30,y+.05,z+.12],[x+.30,y+.05,z+.12],[x+.30,y+.34,z+.27],[x-.30,y+.34,z+.27],'#654a41')
  for(const dx of [-.33,.33])beam(b,[x+dx,y+.03,z+.25],[x+dx,y+.39,z+.28],.026,'#6d4c3f')
  beam(b,[x-.33,y+.37,z+.28],[x+.33,y+.37,z+.28],.023,'#b38e5e')
}
function coil(b,x,y,z,size){
  for(let j=0;j<3;j++)for(let i=0;i<10;i++){
    const a=i*Math.PI/5,c=(i+1)*Math.PI/5
    beam(b,[x+Math.cos(a)*size,y+.02+j*.03,z+Math.sin(a)*size*.77],[x+Math.cos(c)*size,y+.02+j*.03,z+Math.sin(c)*size*.77],.022,'#d49a53')
  }
}
export function buildRainward(){
  const b=new Surface(),points=[],cells=new Set(),rimHeights=new Map(),sites=Object.entries(rainward.nodes).filter(([,n])=>n.col!=null)
  const rimKey=p=>[Math.round(p[0]*1000),Math.round(p[1]*1000)].join()
  for(const r of rainward.rows)for(let i=0;i<r.shape.length;i++){
    cells.add([r.col+i,r.row].join());const p=regionalPosition({col:r.col+i,row:r.row})
    for(let j=0;j<6;j++){const key=rimKey(corner(p,j)),a=rimHeights.get(key)??[0,0]
      a[0]+=r.shape[i]==='s' ? .15 : .33;a[1]++;rimHeights.set(key,a)}
  }
  const rim=p=>{const [sum,n]=rimHeights.get(rimKey(p));return sum/n}
  for(const r of rainward.rows)for(let i=0;i<r.shape.length;i++){
    const col=r.col+i,p=regionalPosition({col,row:r.row}),{x,z}=p,kind=r.shape[i],seed=177+col*6+r.row*13
    const nearest=sites.map(([id,n])=>[id,Math.hypot(col-n.col,r.row-n.row)]).sort((a,d)=>a[1]-d[1])[0]
    const named=nearest[1]===0;b.id=nearest[0];points.push(p)
    const y=kind==='H' ? .76+noise(seed)*.34:kind==='s' ? .17:kind==='u' ? .47:.38+noise(seed)*.13
    for(let j=0;j<6;j++){
      const a=corner(p,j),c=corner(p,j+1)
      const aa=[a[0],rim(a),a[1]],cc=[c[0],rim(c),c[1]]
      const tint=kind==='s'?'#a19765':kind==='H'?'#869361':kind==='u'?'#c1a875':'#9aa373'
      b.tri([x,y,z],cc,aa,color(tint,.96+.046*noise(seed+j)))
      const mx=a[0]+c[0]-x,mz=a[1]+c[1]-z,row=Math.round(mz/1.5+6.5),column=Math.round(mx/Math.sqrt(3)+10.5-Math.abs(row%2)*.5)
      if(!cells.has([column,row].join()))b.quad(aa,cc,[c[0]+(c[0]-x)*.09,-.03,c[1]+(c[1]-z)*.09],[a[0]+(a[0]-x)*.09,-.03,a[1]+(a[1]-z)*.09],kind==='s'?'#877e58':'#ad8860')
    }
    if(named){
      const id=b.id;if(id==='loom'||id==='plait'){
        hall(b,x,.69,z)
        const angle=id==='loom' ? .22 : -2.08,dx=Math.cos(angle),dz=Math.sin(angle)
        for(let j=0;j<7;j++){
          const d=.28+j*.12,u=x+dx*d,v=z+dz*d,h=.68-j*.071
          const board=(along,side)=>[u+dx*along-dz*side,h,v+dz*along+dx*side]
          b.quad(board(0,-.14),board(.117,-.14),board(.117,.14),board(0,.14),j%2?'#b99868':'#a68053')
        }
        canopy(b,x-.63,y,z-.48,1.06,seed)
        for(let j=0;j<4;j++)beam(b,[x+.56+j*.04,y,z-.29],[x+.55+j*.045,y+.39,z-.27],.018,'#c9aa68')
      }else if(id==='bend'){hall(b,x,.42,z);fern(b,x-.56,y,z+.16,.31,seed)}
    }else if(kind==='H'||kind==='f'&&noise(seed)>.28){
      canopy(b,x-.17,y,z-.12,kind==='H'?1.12+.76*noise(seed):.69+.4*noise(seed),seed)
      if(noise(seed+8)>.54)fern(b,x+.43,y,z+.21,.30,seed)
    }else{fern(b,x-.26,y,z-.19,.44,seed);fern(b,x+.24,y,z+.19,.31,seed+1)}
  }
  const p=regionalPosition(rainward.nodes.winch);b.id='winch'
  for(const dx of [-.35,.37])for(const dz of [-.21,.21])beam(b,[p.x+dx,-.07,p.z+dz],[p.x+dx,.22,p.z+dz],.040,'#7c6650')
  for(let i=0;i<8;i++){const u=p.x-.43+.106*i;b.quad([u,p.y,p.z-.27],[u+.103,p.y,p.z-.27],[u+.103,p.y,p.z+.30],[u,p.y,p.z+.30],'#ac936d')}
  rings(b,p.x+.20,p.y,p.z,[[.14,0],[.11,.09],[.09,.27],[.15,.30]],8,'#775946')
  beam(b,[p.x-.06,p.y+.28,p.z],[p.x+.46,p.y+.28,p.z],.021,'#c39a60')
  const mesh=b.mesh();mesh.userData.march=true;return {mesh,points}
}
// Coordinates shared by the gravel steps, the porter, and the two mooring piles.
export function sillWalk(){
  const l=regionalPosition(rainward.nodes.loom),g=regionalPosition(rainward.nodes.sill)
  return [[l.x+1.01,.16,l.z+.27],[l.x+1.28,.14,l.z+.32],[g.x-.85,.13,g.z-.82],[g.x-.66,.145,g.z-.45],
    [g.x-.30,.155,g.z-.21],[g.x+.07,.17,g.z-.10],[g.x+.39,.14,g.z+.03],[g.x+.60,.094,g.z+.14]]
}
export function floodSill(waterMaterial){
  const b=new Surface(),flood=new Surface(),foam=new Surface(),collar=new Surface();b.id=flood.id=foam.id=collar.id='sill'
  const g=regionalPosition(rainward.nodes.sill),walk=sillWalk(),sx=g.x+.13,sz=g.z-.53
  // A continuous lens of gravel rests between the two banks. Coarser pale
  // stones form a walkable crown; the wet shingle darkens toward the water.
  let last
  for(const [i,[x,h,z]] of walk.entries()){
    const taper=i===0 ? .40 : i===walk.length-1 ? .45 : 1,w=(.32+.055*Math.sin(i*2.2))*taper
    const rib=[[-1,-.018],[-.74,.037],[-.37,h-.032],[.20,h-.013],[.68,.067],[1,-.018]].map(([d,y])=>[x-w*.57*d,y,z+w*d])
    if(last)for(let j=0;j<5;j++)b.quad(last[j],rib[j],rib[j+1],last[j+1],['#726e58','#a88b62','#c7a273','#ba996e','#837657'][j])
    last=rib
    rings(b,x+.035,h-.044,z,[[.18,0,.115],[.14,.057,.090],[.066,.077,.053]],6,i%3?'#d5bb90':'#a59e7a',.39*i,.12,7+i)
    for(let j=0;j<3;j++){
      const dx=.27*Math.sin(i+j*2),dz=(j%2?-.27:.21)
      rings(b,x+dx,.016,z+dz,[[.098,0,.068],[.073,.06,.047],[.023,.075,.028]],5,j%2?'#7b7561':'#b7a17e',j+i)
    }
  }
  // The local tongue of river water tapers into the surrounding river at its edges.
  // Only its height changes: the stones and timber keep their physical positions.
  const sweep=[[-1.67,-1.27,.15],[-1.23,-.87,.53],[-.73,-.47,.72],[-.19,-.23,.81],[.38,-.03,.73],[.95,.20,.58],[1.43,.33,.19]]
  let prev
  for(const [i,[u,v,w]] of sweep.entries()){
    const h=i===0||i===sweep.length-1 ? .015 : .25
    const cross=[[-1,.005],[-.58,h*.83],[.04,h],[.55,h*.88],[1,.005]].map(([k,y])=>[g.x+u-.37*w*k,y,g.z+v+w*k])
    if(prev)for(let j=0;j<4;j++)flood.quad(prev[j],prev[j+1],cross[j+1],cross[j],'#ffffff')
    prev=cross
  }
  for(const [i,u] of [-1.01,-.43,.22,.69].entries()){
    const x=g.x+u,z=g.z+u*.44-.17
    beam(foam,[x,.253,z],[x+.20,.251,z+.035],.011,'#d0dbc0')
    beam(foam,[x+.20,.251,z+.035],[x+.30,.245,z+.007],.009,'#c0d6bb')
  }
  // The white heron weathercock can be read against the canopy in silhouette.
  rings(b,sx,-.03,sz,[[.115,0],[.12,.20],[.073,.25],[.068,.90],[.088,.95]],6,'#71513d')
  for(let i=1;i<=4;i++)beam(b,[sx-.09,.14*i+.04,sz],[sx+.09,.14*i+.04,sz],.024,i%2?'#f1c976':'#b86b50')
  beam(b,[sx,.91,sz],[sx,.998,sz],.027,'#705f48')
  rings(b,sx,1,sz,[[.10,0,.066],[.175,.074,.089],[.13,.128,.052]],6,'#e6dec3',.12)
  beam(b,[sx+.09,1.075,sz],[sx+.185,1.21,sz],.047,'#e3dfc6')
  rings(b,sx+.18,1.17,sz,[[.078,0,.058],[.083,.059,.064],[.042,.091,.047]],6,'#e5ddc1')
  b.tri([sx+.23,1.235,sz+.016],[sx+.45,1.205,sz],[sx+.23,1.185,sz-.017],'#bf8842')
  b.tri([sx-.22,1.16,sz],[sx+.025,1.095,sz+.08],[sx-.09,1.018,sz+.07],'#66817b')
  rings(collar,sx,.067,sz,[[.15,0],[.17,.038],[.15,.10],[.106,.12]],8,'#dfa64e')
  const [endX,,endZ]=walk.at(-1)
  for(const dz of [-.18,.18]){
    beam(b,[endX+.15,-.02,endZ+dz],[endX+.15,.32,endZ+dz],.044,'#705641')
    rings(b,endX+.15,.235,endZ+dz,[[.056,0],[.055,.062]],6,'#dbc497')
  }
  const mesh=b.mesh(),water=flood.mesh(),float=collar.mesh()
  const flecks=foam.mesh();flecks.castShadow=false;water.add(flecks)
  for(const part of [mesh,water,float,flecks])part.userData.march=true
  water.material.dispose();water.material=waterMaterial
  water.castShadow=false;mesh.add(water,float);mesh.userData.gauge={water,float}
  return mesh
}
export function setSillHeight(mesh,level){
  const {water,float}=mesh.userData.gauge
  water.visible=level>.025;water.scale.y=Math.max(.02,level);float.position.y=level*.42
}
export function coilCarrier(){
  const b=new Surface()
  rings(b,0,.19,0,[[.105,0,.096],[.128,.17,.108],[.073,.26,.063]],6,'#548375')
  rings(b,.02,.43,0,[[.067,0],[.087,.055],[.063,.13]],7,'#b67e58')
  rings(b,.02,.53,0,[[.15,0],[.102,.033],[.032,.088]],7,'#d4ad69')
  beam(b,[-.14,.39,0],[.21,.41,0],.022,'#8b683f')
  coil(b,-.135,.19,0,.094)
  beam(b,[-.095,.45,.066],[.08,.23,.084],.024,'#e0be78')
  const mesh=b.mesh(),legs=[]
  for(const [x,z] of [[-.063,.083],[.063,-.069]]){
    const leg=new Surface()
    beam(leg,[0,0,0],[.016,-.094,0],.041,'#705742')
    beam(leg,[.016,-.094,0],[-.052,-.17,0],.035,'#956c4d')
    rings(leg,-.025,-.20,0,[[.083,0,.042],[.081,.046,.044]],5,'#674a34')
    const limb=leg.mesh();limb.position.set(x,.22,z);mesh.add(limb);legs.push(limb)
  }
  mesh.userData.stride=legs
  return mesh
}
export function reedWorks(m,job,tide){
  const b=new Surface(),p=regionalPosition(rainward.nodes.winch);b.id='winch'
  for(let i=0;i<m.rack;i++)coil(b,p.x-.20+i*.18,p.y,p.z+.09,.090)
  if(m.used)beam(b,[p.x+.18,p.y+.18,p.z],[p.x+.56,p.y+.17,p.z-.32],.018,'#d49a53')
  if(job){
    const n=regionalPosition(rainward.nodes[job.site]);b.id=job.site
    if(tide<job.ready){
      const total=job.coils===1?6:10
      for(let i=0;i<total;i++){
        const x=n.x-.25+i*(.50/(total-1))
        beam(b,[x,.74,n.z+.143],[x+.015,1.043,n.z+.289],.017,i%2?'#eab961':'#ecd29b')
      }
      beam(b,[n.x-.21,.89,n.z+.225],[n.x+.12,.97,n.z+.27],.026,'#9b5343')
    }else for(let i=0;i<job.coils;i++)coil(b,n.x-.12+i*.24,.69,n.z+.26,.13)
  }
  const mesh=b.mesh();mesh.userData.march=true;return mesh
}
export function reedCanoe(count){
  const b=new Surface()
  rings(b,0,.022,0,[[.36,0,.048],[.53,.085,.12],[.56,.126,.12],[.48,.141,.079]],8,'#854f3d',0)
  for(const end of [-1,1])beam(b,[end*.43,.10,0],[end*.60,.23,0],.027,'#d2a15f')
  for(let i=0;i<count;i++)coil(b,i*.22-.04,.136,0,.091)
  rings(b,-.22,.13,0,[[.067,0],[.070,.11],[.042,.16]],7,'#57747b')
  rings(b,-.22,.28,0,[[.061,0],[.058,.065]],7,'#cb9d6d')
  const oar=new Surface()
  beam(oar,[0,.08,.04],[.17,-.19,-.22],.016,'#cfab75')
  oar.quad([.13,-.13,-.15],[.18,-.12,-.16],[.25,-.23,-.26],[.19,-.25,-.25],'#ae835a')
  const mesh=b.mesh(),paddle=oar.mesh();paddle.position.set(-.24,.24,-.03);mesh.add(paddle);mesh.userData.paddle=paddle
  return mesh
}

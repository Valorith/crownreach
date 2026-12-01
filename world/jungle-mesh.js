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
  const g=regionalPosition(rainward.nodes.sill);b.id='sill'
  beam(b,[g.x+.36,-.04,g.z],[g.x+.36,.82,g.z],.034,'#6c5845')
  for(let i=1;i<5;i++)beam(b,[g.x+.29,i*.145,g.z],[g.x+.44,i*.145,g.z],.021,i%2?'#f0ce82':'#aa634d')
  const p=regionalPosition(rainward.nodes.winch);b.id='winch'
  for(const dx of [-.35,.37])for(const dz of [-.21,.21])beam(b,[p.x+dx,-.07,p.z+dz],[p.x+dx,.22,p.z+dz],.040,'#7c6650')
  for(let i=0;i<8;i++){const u=p.x-.43+.106*i;b.quad([u,p.y,p.z-.27],[u+.103,p.y,p.z-.27],[u+.103,p.y,p.z+.30],[u,p.y,p.z+.30],'#ac936d')}
  rings(b,p.x+.20,p.y,p.z,[[.14,0],[.11,.09],[.09,.27],[.15,.30]],8,'#775946')
  beam(b,[p.x-.06,p.y+.28,p.z],[p.x+.46,p.y+.28,p.z],.021,'#c39a60')
  const mesh=b.mesh();mesh.userData.march=true;return {mesh,points}
}
export function floodSill(high){
  const b=new Surface(),p=regionalPosition(rainward.nodes.sill);b.id='sill'
  if(!high)rings(b,p.x,-.02,p.z,[[.96,0,.39],[.89,.055,.35],[.63,.10,.24]],7,'#aa956e',.16,.13,19)
  for(let i=0;i<7;i++){
    const x=p.x+(i-3)*.21,z=p.z+Math.sin(i*1.4)*.15
    if(!high)rings(b,x,-.02,z,[[.24,0,.23],[.21,.10,.17],[.11,.17,.11]],6,i%2?'#ac9366':'#94855d',i,.13,i)
    else for(let j=0;j<2;j++)beam(b,[x-.07,.038,z+j*.12],[x+.14,.039,z+j*.12-.07],.013,'#99c5b2')
  }
  rings(b,p.x+.36,high ? .42 : .10,p.z,[[.075,0],[.075,.06]],8,'#d99048')
  const mesh=b.mesh();mesh.userData.march=true;return mesh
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
  beam(b,[-.24,.24,-.03],[-.10,.02,-.25],.015,'#d4b581')
  const mesh=b.mesh();return mesh
}

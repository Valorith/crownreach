// Small cross-section tools for original land scenes. Models share pigment and parcel units.
import {ExtrudeGeometry,Shape} from 'three'

export function tools(b){
  const box=(x,y,z,w,h,d,ink,rz=0,ry=0)=>b.box([x,y,z],[w,h,d],ink,[0,ry,rz],0)
  const leg=(a,c,r,ink,tip=r,n=6)=>b.rod(a,c,r,ink,tip,n)
  const lathe=(x,z,profile,ink,n=8)=>b.pot([x,0,z],profile,ink,n)
  const block=(x,y,z,rx,h,rz,ink,turn=0)=>{
    const row=(yy,k,offset)=>Array.from({length:7},(_,i)=>{
      const a=-i*Math.PI*2/7+turn,r=1+.1*Math.sin(i*4.7+turn)
      return [x+Math.cos(a)*rx*k*r+offset,yy,z+Math.sin(a)*rz*k*r]
    })
    b.hull([row(y,1,0),row(y+h*.73,.94,.015),row(y+h,.75,0)],ink)
  }
  const sheet=(outline,z,depth,ink)=>{
    const face=new Shape()
    outline.forEach(([x,y],i)=>i?face.lineTo(x,y):face.moveTo(x,y))
    face.closePath()
    b.add(new ExtrudeGeometry(face,{depth,bevelEnabled:false}),ink,[0,0,z])
  }
  const stalk=(x,z,h,bend,ink='kelp')=>{
    leg([x,0,z],[x+bend,h,z+.025],.024,ink,.015)
    for(const side of [-1,1])sheet([[x+bend*.5,h*.5],[x+bend+side*.15,h*.75],[x+bend+side*.2,h*.92],[x+bend+side*.08,h*.82]],z,.023,'leaf')
  }
  const worker=(x,z,turn,coat)=>{
    box(x-.056,.098,z,.077,.197,.09,'rind',-.07);box(x+.062,.09,z+.03,.075,.18,.09,'tar',.08)
    lathe(x,z,[[.104,.17],[.111,.245],[.072,.345]],coat,7)
    lathe(x+turn*.023,z+.015,[[.045,.34],[.063,.36],[.063,.431],[.044,.449]],'skin',8)
    lathe(x+turn*.023,z+.015,[[.094,.428],[.061,.44],[.035,.497],[0,.505]],'flax',8)
  }
  const wheel=(x,y,z,r,ink)=>{b.hoop([x,y,z],r,.018,ink);for(let i=0;i<3;i++){
    const a=i*Math.PI/3,dx=Math.cos(a)*r,dy=Math.sin(a)*r
    leg([x-dx,y-dy,z],[x+dx,y+dy,z],.013,'wood')
  }}
  return {box,leg,lathe,block,sheet,stalk,worker,wheel}
}

// Original lofting templates. X is fore/aft, Z is across the deck. Dimensions are model units.
import * as T from 'three'
import {drawBoardingCutter} from '../../world/boarding-cutter.js'

export function boarding(b){
  const patches=new Map()
  drawBoardingCutter({tri(a,c,d,paint){
    if(!patches.has(paint))patches.set(paint,[])
    patches.get(paint).push(...a,...c,...d)
  }})
  for(const [paint,positions] of patches){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.computeVertexNormals();b.add(g,paint)
  }
}
export function hull(b,frames,topsides,rail='flax',deck='end',offset=0){
  const rings=frames.map(([x,w,h])=>[[x,0,offset-w*.40],[x,h*.55,offset-w*.85],
    [x,h*.87,offset-w],[x,h*.87,offset+w],[x,h*.55,offset+w*.85],[x,0,offset+w*.40]])
  b.hull(rings,topsides)
  b.hull(frames.map(([x,w,h])=>[[x,h*.87,offset-w],[x,h,offset-w],[x,h,offset+w],[x,h*.87,offset+w]]),rail)
  b.hull(frames.map(([x,w,h])=>[[x,h,offset-w*.94],[x,h+.012,offset-w*.94],[x,h+.012,offset+w*.94],[x,h,offset+w*.94]]),deck)
}
export function plank(b,x,y,z,l,h,w,paint='wood',roll=0){b.box([x,y,z],[l,h,w],paint,[0,0,roll],0)}
export function spar(b,a,c,r=.014,ink='wood',top=r){b.rod(a,c,r,ink,top,8)}
export function canvas(b,points,ink){
  const center=[0,0,0];for(const p of points)for(let j=0;j<3;j++)center[j]+=p[j]/points.length
  center[2]+=.046
  for(let i=0;i<points.length;i++){
    const a=points[i],c=points[(i+1)%points.length]
    b.hull([[a,c,center],[a,c,center].map(([x,y,z])=>[x,y,z+.005])],ink)
  }
}
export function hut(b,x,y,z,l,h,w,paint,roof){
  plank(b,x,y+h/2,z,l,h,w,paint)
  b.hull([x-l*.57,x+l*.57].map(u=>[[u,y+h-.01,z-w*.62],[u,y+h+.074,z],[u,y+h-.01,z+w*.62]]),roof)
  for(const side of [-1,1])for(const dx of [-.24,.23])plank(b,x+l*dx,y+h*.56,z+side*w*.505,l*.22,h*.38,.008,'deep')
}
export function drum(b,x,y,z,r,width,ink){
  spar(b,[x,y,z-width/2],[x,y,z+width/2],r,ink)
  for(const s of [-1,1]){
    spar(b,[x,y,z+s*width/2],[x,y,z+s*(width/2+.016)],r*1.22,'rind')
    plank(b,x,y*.65,z+s*(width/2+.026),.052,y*.66,.028,'wood')
  }
}
export function tripod(b,x,y,h,spread,mat='wood'){
  const top=[x,y+h,0]
  for(const [dx,z] of [[-.15,-spread],[-.15,spread],[.18,0]])spar(b,[x+dx,y,z],top,.019,mat,.012)
  return top
}
export function splitHull(b,length,width,height,gap,ink){
  for(const s of [-1,1])hull(b,[[-length*.5,width*.14,height*.92],[-length*.34,width,height],
    [length*.25,width,height*.91],[length*.49,width*.22,height*1.16]],ink,'sand','wood',s*gap)
  for(const x of [-.30,0,.29])plank(b,x,height+.022,0,.12,.044,gap*2+.064,'end')
}
export function pegs(b,x,y,w){
  for(const z of [-w,w]){spar(b,[x,y,z],[x,y+.12,z],.027,'rind');plank(b,x,y+.117,z,.084,.023,.06,'brass')}
}

// Crownreach original mesh tools. Coordinates are Y-up; palette values are sRGB.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {writeFileSync} from 'node:fs'

export const paint = {
  tar:'#443e3e', wood:'#96633f', end:'#cf965c', brass:'#d5a851', flax:'#ebd9a6',
  sea:'#377b76', deep:'#315655', mint:'#9bb5a0', kelp:'#627e52', leaf:'#91a75c',
  brick:'#b45e41', clay:'#d58b5e', sand:'#e5bb83', snow:'#e1ebe6', slate:'#596b79',
  ice:'#90b9c5', ink:'#353e47', rind:'#705344', ochre:'#c99a42', skin:'#ab7353'
}
const vec=p=>new T.Vector3(...p)
export class Bench {
  constructor(){this.parts=new Map();this.part('body')}
  part(name,origin=[0,0,0]){
    this.active=name
    if(!this.parts.has(name))this.parts.set(name,{origin,position:[],normal:[],color:[],indices:[]})
  }
  add(geometry,mat,p=[0,0,0],rotation=[0,0,0],scale=[1,1,1]){
    const q=rotation.isQuaternion?rotation:new T.Quaternion().setFromEuler(new T.Euler(...rotation))
    geometry.applyMatrix4(new T.Matrix4().compose(vec(p),q,vec(scale)))
    const part=this.parts.get(this.active),offset=part.position.length/3
    const pos=geometry.attributes.position,norm=geometry.attributes.normal
    const c=new T.Color(paint[mat]??mat)
    for(let i=0;i<pos.count;i++){
      part.position.push(pos.getX(i)-part.origin[0],pos.getY(i)-part.origin[1],pos.getZ(i)-part.origin[2])
      part.normal.push(norm.getX(i),norm.getY(i),norm.getZ(i))
      part.color.push(...[c.r,c.g,c.b].map(v=>Math.round(v*255)),255)
    }
    for(let i=0;i<(geometry.index?.count??pos.count);i++)part.indices.push(offset+(geometry.index?.getX(i)??i))
    geometry.dispose()
  }
  box(p,size,mat,rot=[0,0,0],bevel=.015){
    this.add(bevel?new RoundedBoxGeometry(...size,1,Math.min(bevel,Math.min(...size)/3)):new T.BoxGeometry(...size),mat,p,rot)
  }
  orb(p,size,mat,rot=[0,0,0]){this.add(new T.SphereGeometry(1,10,6),mat,p,rot,size)}
  pot(p,profile,mat,n=12){
    const curve=profile.map(([r,y])=>new T.Vector2(r,y))
    this.add(new T.LatheGeometry(curve,n),mat,p)
  }
  rod(a,b,r,mat,rTop=r,n=8){
    const d=vec(b).sub(vec(a)),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize())
    this.add(new T.CylinderGeometry(rTop,r,d.length(),n),mat,vec(a).lerp(vec(b),.5).toArray(),q)
  }
  hoop(p,r,t,mat,rot=[0,0,0]){
    this.add(new T.TorusGeometry(r,t,6,16),mat,p,rot)
  }
  // Closed cross sections along Z, joined with explicit outward winding.
  hull(rows,mat){
    const verts=[],idx=[],n=rows[0].length
    for(const row of rows)verts.push(...row.flat())
    for(let k=1;k<rows.length;k++)for(let i=0;i<n;i++){
      const a=(k-1)*n+i,b=(k-1)*n+(i+1)%n
      idx.push(a,b,b+n,a,b+n,a+n)
    }
    for(let i=1;i<n-1;i++)idx.push(0,i+1,i,(rows.length-1)*n,(rows.length-1)*n+i,(rows.length-1)*n+i+1)
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(idx)
    const flat=g.toNonIndexed();flat.computeVertexNormals();this.add(flat,mat);g.dispose()
  }
}

export function exportModel(b,id,path){
  const chunks=[],views=[],accessors=[],meshes=[],nodes=[]
  let bytes=0,triangles=0
  const bounds=[Array(3).fill(Infinity),Array(3).fill(-Infinity)]
  function accessor(data,type,componentType,target,extra={}){
    const buffer=Buffer.from(data.buffer,data.byteOffset,data.byteLength)
    views.push({buffer:0,byteOffset:bytes,byteLength:buffer.length,target});chunks.push(buffer)
    const pad=(4-buffer.length%4)%4;if(pad)chunks.push(Buffer.alloc(pad))
    bytes+=buffer.length+pad
    accessors.push({bufferView:views.length-1,componentType,count:data.length/({VEC3:3,VEC4:4,SCALAR:1}[type]),type,...extra})
    return accessors.length-1
  }
  for(const [name,p] of b.parts){
    if(!p.indices.length)continue
    if(p.position.length/3>65535)throw Error('Split oversized assembly '+name)
    const lo=[Infinity,Infinity,Infinity],hi=lo.map(()=>-Infinity)
    p.position.forEach((v,i)=>{const a=i%3;lo[a]=Math.min(lo[a],v);hi[a]=Math.max(hi[a],v)})
    for(let a=0;a<3;a++){
      bounds[0][a]=Math.min(bounds[0][a],lo[a]+p.origin[a]);bounds[1][a]=Math.max(bounds[1][a],hi[a]+p.origin[a])
    }
    const attr={POSITION:accessor(new Float32Array(p.position),'VEC3',5126,34962,{min:lo,max:hi}),
      NORMAL:accessor(new Float32Array(p.normal),'VEC3',5126,34962),
      COLOR_0:accessor(new Uint8Array(p.color),'VEC4',5121,34962,{normalized:true})}
    const indices=accessor(new Uint16Array(p.indices),'SCALAR',5123,34963)
    nodes.push({name,mesh:meshes.length,translation:p.origin})
    meshes.push({name,primitives:[{attributes:attr,indices,material:0}]})
    triangles+=p.indices.length/3
  }
  const root=nodes.length
  nodes.push({name:id,children:meshes.map((_,i)=>i)})
  const doc={asset:{version:'2.0',generator:'Crownreach Fieldworks'},scene:0,scenes:[{nodes:[root]}],nodes,meshes,
    materials:[{name:'Matte painted pigment',pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.93}}],
    buffers:[{byteLength:bytes}],bufferViews:views,accessors}
  const json=Buffer.from(JSON.stringify(doc)),padded=Buffer.alloc(Math.ceil(json.length/4)*4,32);json.copy(padded)
  const header=Buffer.alloc(20);header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(28+padded.length+bytes,8)
  header.writeUInt32LE(padded.length,12);header.write('JSON',16)
  const bin=Buffer.alloc(8);bin.writeUInt32LE(bytes);bin.write('BIN\0',4)
  writeFileSync(path,Buffer.concat([header,padded,bin,...chunks]))
  return {triangles,draws:meshes.length,bounds:bounds.map(row=>row.map(v=>+v.toFixed(3)))}
}

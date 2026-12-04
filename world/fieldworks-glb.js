// Indexed, static, vertex-painted Fieldworks profile. Imported bytes are never executed.
const limit=384*1024
const fields=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.includes(k))
const need=(ok,message)=>{if(!ok)throw Error(message)}
const array=(v,max)=>Array.isArray(v)&&v.length>0&&v.length<=max
const ints=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(Number.isInteger)
const range=(n,max)=>Number.isInteger(n)&&n>=0&&n<max

export function readMiniature(bytes){
  need(bytes instanceof Uint8Array&&bytes.length>=32&&bytes.length<=limit,'Choose a GLB under 384 KiB.')
  const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),u=i=>d.getUint32(i,true)
  need(u(0)===0x46546c67&&u(4)===2&&u(8)===bytes.length&&u(16)===0x4e4f534a,'Expected a complete glTF 2.0 binary.')
  const end=20+u(12)
  need(u(12)<=65536&&end%4===0&&end+8<=bytes.length&&u(end+4)===0x004e4942&&end+8+u(end)===bytes.length,'Expected one JSON chunk and one embedded buffer.')
  const g=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(20,end)))
  need(fields(g,['asset','scene','scenes','nodes','meshes','materials','buffers','bufferViews','accessors'])&&g.asset?.version==='2.0','Use a static mesh without textures, animations or extensions.')
  need(g.buffers?.length===1&&fields(g.buffers[0],['byteLength'])&&g.buffers[0].byteLength===u(end),'External or mismatched buffers are unsupported.')
  need(g.materials?.length===1&&fields(g.materials[0],['name','pbrMetallicRoughness'])&&fields(g.materials[0].pbrMetallicRoughness,['metallicFactor','roughnessFactor'])&&g.materials[0].pbrMetallicRoughness.metallicFactor===0&&g.materials[0].pbrMetallicRoughness.roughnessFactor>=.7&&g.materials[0].pbrMetallicRoughness.roughnessFactor<=1,'Use one matte vertex-painted material.')
  need(g.scene===0&&g.scenes?.length===1&&array(g.meshes,16)&&array(g.nodes,17)&&array(g.accessors,64)&&array(g.bufferViews,64),'Invalid scene or mesh budget.')
  const rootIndex=g.scenes[0].nodes?.[0],root=g.nodes[rootIndex]
  need(g.scenes[0].nodes?.length===1&&range(rootIndex,g.nodes.length)&&fields(root,['name','children'])&&ints(root.children,g.meshes.length)&&new Set(root.children).size===g.meshes.length&&g.nodes.length===g.meshes.length+1,'Use a root with one child per mesh.')
  need(fields(g.asset,['version','generator'])&&fields(g.scenes[0],['nodes']),'Unexpected asset or scene fields.')
  const used=new Set(),accessed=new Set(),views=new Set(),parts=[],lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
  let triangles=0,vertices=0
  function attribute(id,type,component,width,ArrayType){
    need(range(id,g.accessors.length),'Invalid mesh accessor.')
    const a=g.accessors[id],b=g.bufferViews[a.bufferView],offset=(b?.byteOffset??0)+(a.byteOffset??0),unit=ArrayType.BYTES_PER_ELEMENT
    need(fields(a,['bufferView','byteOffset','componentType','count','type','min','max','normalized'])&&a.type===type&&a.componentType===component&&Number.isInteger(a.count)&&a.count>0&&a.count<=24000&&
      fields(b,['buffer','byteOffset','byteLength','target'])&&b.buffer===0&&Number.isInteger(b.byteLength)&&Number.isInteger(b.byteOffset??0)&&(b.byteOffset??0)>=0&&Number.isInteger(a.byteOffset??0)&&(a.byteOffset??0)>=0&&offset%unit===0&&
      (b.byteOffset??0)+b.byteLength<=u(end)&&(a.byteOffset??0)+a.count*width*unit<=b.byteLength&&
      (component===5121?a.normalized===true:!a.normalized),'Invalid packed mesh attribute.')
    accessed.add(id);views.add(a.bufferView)
    return new ArrayType(Uint8Array.from(bytes.subarray(end+8+offset,end+8+offset+a.count*width*unit)).buffer)
  }
  for(const id of root.children){
    const n=g.nodes[id];need(range(id,g.nodes.length)&&fields(n,['name','translation','mesh'])&&range(n.mesh,g.meshes.length)&&!used.has(n.mesh),'Invalid or repeated mesh node.')
    used.add(n.mesh)
    const origin=n.translation??[0,0,0]
    need(Array.isArray(origin)&&origin.length===3&&origin.every(v=>Number.isFinite(v)&&Math.abs(v)<=4),'Invalid model origin.')
    const mesh=g.meshes[n.mesh],p=mesh.primitives?.[0]
    need(fields(mesh,['name','primitives'])&&mesh.primitives.length===1&&fields(p,['attributes','indices','material','mode'])&&(p.mode??4)===4&&p.material===0&&fields(p.attributes,['POSITION','NORMAL','COLOR_0']),'Use indexed, painted triangles.')
    const position=attribute(p.attributes.POSITION,'VEC3',5126,3,Float32Array),normal=attribute(p.attributes.NORMAL,'VEC3',5126,3,Float32Array),
      color=attribute(p.attributes.COLOR_0,'VEC4',5121,4,Uint8Array),index=attribute(p.indices,'SCALAR',5123,1,Uint16Array)
    const count=position.length/3
    need(normal.length===position.length&&color.length===4*count&&index.length%3===0&&index.every(v=>v<count)&&normal.every(v=>Number.isFinite(v)&&Math.abs(v)<=1.01)&&color.every((v,i)=>i%4!==3||v===255),'Invalid triangle indices, opacity or normals.')
    vertices+=count;triangles+=index.length/3
    need(vertices<=16000&&triangles<=8000,'Model exceeds the 16,000 vertex or 8,000 triangle budget.')
    for(let i=0;i<position.length;i++){const a=i%3,v=position[i]+origin[a];need(Number.isFinite(v)&&Math.abs(v)<=4,'Model extends outside the eight-unit workshop.');lo[a]=Math.min(lo[a],v);hi[a]=Math.max(hi[a],v)}
    parts.push({position,normal,color,index,origin})
  }
  need(accessed.size===g.accessors.length&&views.size===g.bufferViews.length,'Remove unused mesh data.')
  need(hi.some((v,i)=>v-lo[i]>.02),'Empty model bounds.')
  return {parts,triangles,bounds:[lo,hi]}
}
export function modelGroup(T,parsed){
  const group=new T.Group()
  for(const p of parsed.parts){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.BufferAttribute(p.position,3));g.setAttribute('normal',new T.BufferAttribute(p.normal,3))
    g.setAttribute('color',new T.BufferAttribute(p.color,4,true));g.setIndex(new T.BufferAttribute(p.index,1))
    const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.93,metalness:0}))
    mesh.position.fromArray(p.origin);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh)
  }
  return group
}

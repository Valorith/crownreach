// Build-time only. Preserve every exported bit while compressing repeated geometry.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {gunzipSync,gzipSync} from 'node:zlib'
import {marks} from '../world/item-marks.js'
import {readMiniature} from '../world/fieldworks-glb.js'

function packCoordinates(bytes,start,count){
  const axes=[]
  for(let axis=0;axis<3;axis++){
    const last=new Map(),literals=[],low=Buffer.alloc(count),high=Buffer.alloc(count)
    for(let i=0;i<count;i++){
      const bits=bytes.readUInt32LE(start+12*i+4*axis)
      const previous=last.get(bits)
      if(previous===undefined)literals.push(bits)
      else{
        const distance=i-previous
        low[i]=distance&255
        high[i]=distance>>>8
      }
      last.set(bits,i)
    }
    // A zero distance introduces one exact IEEE-754 word. Byte planes keep
    // unrelated exponent and mantissa bytes out of each other's gzip history.
    const words=Buffer.alloc(4+4*literals.length)
    words.writeUInt32LE(literals.length)
    for(let plane=0;plane<4;plane++){
      for(let i=0;i<literals.length;i++)words[4+plane*literals.length+i]=(literals[i]>>>(8*plane))&255
    }
    axes.push(words,low,high)
  }
  return Buffer.concat(axes)
}

export function compactCatalogModels(desk){
  const pageCuts=new Map()
  const cards=JSON.parse(desk['/catalog/miniatures'][1])
  for(const card of cards){
    // Reuse an existing registered mark only when it reconstructs the exact exported SVG.
    // An older illustration with different artwork stays embedded in full.
    const thumb=desk[card.thumb],mark=marks[card.icon]
    if(thumb?.[0]==='image/svg+xml'&&mark?.art){
      const svg=thumb[1],start=svg.indexOf(mark.art)
      if(start!==-1 && svg.slice(start+mark.art.length)==='</svg>\n'){
        desk[card.thumb]=[thumb[0],card.icon,'registered-svg',svg.slice(0,start)]
      }
    }
    const [type,body,encoding]=desk[card.original]
    assert.equal(type,'model/gltf-binary')
    assert.equal(encoding,'gzip')
    const bytes=gunzipSync(Buffer.from(body,'base64'),{maxOutputLength:384*1024})
    readMiniature(bytes)
    const digest=createHash('sha256').update(bytes).digest('hex')
    if(card.sha256!==undefined)assert.equal(card.sha256,digest,card.id)
    const jsonEnd=20+bytes.readUInt32LE(12)
    const jsonChunk=bytes.toString('utf8',20,jsonEnd)
    const gltf=JSON.parse(jsonChunk)
    const ranges=[]
    for(const {primitives} of gltf.meshes){
      const a=gltf.accessors[primitives[0].indices],v=gltf.bufferViews[a.bufferView]
      assert.equal(a.componentType,5123)
      const start=jsonEnd+8+(v.byteOffset??0)+(a.byteOffset??0)
      ranges.push({start,count:a.count})
    }
    ranges.sort((a,b)=>a.start-b.start)
    let previousEnd=jsonEnd+8
    for(const {start,count} of ranges){
      assert.ok(start>=previousEnd&&start%2===0&&start+2*count<=bytes.length)
      for(let i=count-1;i>0;i--){
        const at=start+2*i
        bytes.writeUInt16LE((bytes.readUInt16LE(at)-bytes.readUInt16LE(at-2))&65535,at)
      }
      previousEnd=start+2*count
    }
    const indices=ranges.flatMap(({start,count})=>[start,count])
    const coordinates=gltf.accessors.filter(a=>a.componentType===5126&&a.type==='VEC3')
      .map(a=>({a,v:gltf.bufferViews[a.bufferView]}))
      .filter(({a,v})=>(v.byteStride??12)===12&&a.count<=65535)
      .map(({a,v})=>({start:jsonEnd+8+(v.byteOffset??0)+(a.byteOffset??0),count:a.count}))
      .sort((a,b)=>a.start-b.start)
    const spans=[],parts=[],packedEnds=[]
    let end=0,saved=0
    for(const {start,count} of coordinates){
      assert.ok(start>=end&&start%4===0&&start+12*count<=bytes.length)
      const packed=packCoordinates(bytes,start,count)
      saved+=Math.max(0,12*count-packed.length)
      packedEnds.push(start+12*count-saved-jsonEnd-8)
      if(packed.length>=12*count)continue
      parts.push(bytes.subarray(end,start),packed)
      spans.push(start,count)
      end=start+12*count
    }
    parts.push(bytes.subarray(end))
    // Only the transformed BIN chunk needs an independent gzip stream. The
    // outer deployment archive can now compress repeating glTF JSON vocabulary.
    const compact=gzipSync(Buffer.concat(parts).subarray(jsonEnd+8),{level:9})
    const plain=gzipSync(bytes.subarray(jsonEnd+8),{level:9})
    const useCoordinates=spans.length>0&&compact.length<plain.length
    if(coordinates.length===2){
      const ends=useCoordinates?packedEnds:coordinates.map(({start,count})=>start+12*count-jsonEnd-8)
      pageCuts.set(card.original,ends)
    }
    desk[card.original]=[type,(useCoordinates?compact:plain).toString('base64'),'vertex-body-gzip',
      bytes.length,digest,indices,useCoordinates?spans:[],jsonChunk]
  }
  return pageCuts
}

// Only private GLB bodies share a page. The response decoder still reconstructs and
// checks one model. Numeric page keys cannot match an HTTP pathname.
export function groupCatalogBodies(desk,pageCuts){
  let group=[],size=0,page=0
  function finish(){
    if(group.length>1){
      let zipped=gzipSync(Buffer.concat(group.map(row=>row.bytes)),{level:9})
      // Pack like attributes together while keeping each original in at most
      // three ordered slices of the same bounded page.
      const columns=[],ranges=group.map(()=>[])
      let cursor=0
      for(let column=0;column<3;column++){
        for(const [i,row] of group.entries()){
          const piece=row.parts[column]
          if(!piece?.length)continue
          ranges[i].push(cursor,piece.length)
          columns.push(piece);cursor+=piece.length
        }
      }
      assert.equal(cursor,size)
      const layered=gzipSync(Buffer.concat(columns),{level:9})
      const useLayers=layered.length+32*group.length<zipped.length
      if(useLayers)zipped=layered
      if(zipped.length+(useLayers?80:48)*group.length<group.reduce((sum,row)=>sum+row.zipped,0)){
        desk[page]=zipped.toString('base64')
        let at=0
        for(const [i,{entry,bytes}] of group.entries()){
          entry[1]=page
          entry[2]=useLayers?'vertex-layers-gzip':'vertex-page-gzip'
          entry.push(useLayers?ranges[i]:at,bytes.length,size)
          at+=bytes.length
        }
        page++
      }
    }
    group=[];size=0
  }
  for(const [path,entry] of Object.entries(desk)){
    if(entry[2]!=='vertex-body-gzip')continue
    const zipped=Buffer.from(entry[1],'base64'),bytes=gunzipSync(zipped)
    if(size+bytes.length>131072)finish()
    if(bytes.length>131072)continue
    const cuts=pageCuts?.get(path)
    const parts=cuts?[bytes.subarray(0,cuts[0]),bytes.subarray(cuts[0],cuts[1]),bytes.subarray(cuts[1])]:[bytes]
    group.push({entry,bytes,parts,zipped:zipped.length});size+=bytes.length
  }
  finish()
}

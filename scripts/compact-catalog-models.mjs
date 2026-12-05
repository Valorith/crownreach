// Build-time only. Triangle indices in the authored GLBs are adjacent far more often than random.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {gunzipSync,gzipSync} from 'node:zlib'
import {readMiniature} from '../world/fieldworks-glb.js'
export function compactCatalogModels(desk){
  const cards=JSON.parse(desk['/catalog/miniatures'][1])
  for(const card of cards){
    const [type,body,encoding]=desk[card.original]
    assert.equal(type,'model/gltf-binary')
    assert.equal(encoding,'gzip')
    const bytes=gunzipSync(Buffer.from(body,'base64'),{maxOutputLength:384*1024})
    readMiniature(bytes)
    const digest=createHash('sha256').update(bytes).digest('hex')
    if(card.sha256!==undefined)assert.equal(card.sha256,digest,card.id)
    const jsonEnd=20+bytes.readUInt32LE(12)
    const gltf=JSON.parse(bytes.toString('utf8',20,jsonEnd))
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
      // Work backwards so the previous index is still the exact original unsigned word.
      for(let i=count-1;i>0;i--){
        const at=start+2*i
        bytes.writeUInt16LE((bytes.readUInt16LE(at)-bytes.readUInt16LE(at-2))&65535,at)
      }
      previousEnd=start+2*count
    }
    const packed=gzipSync(bytes,{level:9})
    desk[card.original]=[type,packed.toString('base64'),'index-delta-gzip',bytes.length,digest,ranges.flatMap(({start,count})=>[start,count])]
  }
}

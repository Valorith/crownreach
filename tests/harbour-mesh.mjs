import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {performance} from 'node:perf_hooks'
import {readMiniature} from '../world/fieldworks-glb.js'
const times=[]
for(const edition of ['01','02']){
  const dir='art/fieldworks-'+edition+'/models'
  for(const file of readdirSync(dir)){
    const b=readFileSync(dir+'/'+file)
    const start=performance.now();const parsed=readMiniature(b);times.push(performance.now()-start)
    assert.ok(parsed.parts.length>0&&parsed.triangles>0)
  }
}
const b=readFileSync('art/fieldworks-02/models/quay-ward.glb')
function alter(change){
  const jsonEnd=20+b.readUInt32LE(12),g=JSON.parse(b.subarray(20,jsonEnd));change(g)
  const txt=Buffer.from(JSON.stringify(g)),json=Buffer.alloc(Math.ceil(txt.length/4)*4,32);txt.copy(json)
  const header=Buffer.from(b.subarray(0,20));header.writeUInt32LE(json.length,12);header.writeUInt32LE(20+json.length+b.length-jsonEnd,8)
  return Buffer.concat([header,json,b.subarray(jsonEnd)])
}
assert.throws(()=>readMiniature(b.subarray(0,200)))
assert.throws(()=>readMiniature(alter(g=>g.buffers[0].uri='outside.bin')))
assert.throws(()=>readMiniature(alter(g=>g.accessors[0].count=100000)))
assert.throws(()=>readMiniature(alter(g=>g.nodes[0].translation=[0,90,0])))
assert.throws(()=>readMiniature(alter(g=>g.extensionsRequired=['unregistered'])))
assert.throws(()=>readMiniature(alter(g=>g.nodes[g.nodes.length-1].children=[999])))
assert.throws(()=>readMiniature(alter(g=>g.bufferViews[0].byteOffset=1)))
console.log('PASS '+times.length+' original meshes and 7 invalid inputs; one-pass local Node parser median '+times.sort((a,b)=>a-b)[7].toFixed(2)+' ms, max '+Math.max(...times).toFixed(2)+' ms.')

import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFile,readdir} from 'node:fs/promises'
import {gzipSync,gunzipSync} from 'node:zlib'
import {compactCatalogModels,groupCatalogBodies} from '../scripts/compact-catalog-models.mjs'
import {catalogFile} from '../worker/catalog-file.js'

// Isolate the representation under test from all inventory, publication and authorization state.
const art=new URL('../art/',import.meta.url),cards=[],desk={},originals=new Map(),icons=new Map()
for(const dir of (await readdir(art)).filter(dir=>/^fieldworks-\d+$/.test(dir)).sort()){
  const manifest=new URL(dir+'/manifest.json',art)
  for(const model of JSON.parse(await readFile(manifest,'utf8')).models){
    const path='/catalog/originals/'+model.id+'.glb',source=await readFile(new URL(model.file,manifest))
    assert.ok(!originals.has(path))
    let thumb
    if(model.iconFile){
      thumb='/catalog/miniatures/'+model.id+'.svg'
      const svg=await readFile(new URL(model.iconFile,manifest),'utf8')
      icons.set(thumb,svg);desk[thumb]=['image/svg+xml',svg]
    }
    cards.push({...model,original:path,thumb});originals.set(path,source)
    desk[path]=['model/gltf-binary',gzipSync(source).toString('base64'),'gzip']
  }
}
desk['/catalog/miniatures']=['application/json',JSON.stringify(cards)]
const shelfBefore=desk['/catalog/miniatures']
const pageCuts=compactCatalogModels(desk)
assert.equal(desk['/catalog/miniatures'],shelfBefore)
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}
let reused=0
for(const [path,svg] of icons){
  const entry=desk[path],response=await catalogFile(entry,headers)
  assert.equal(response.headers.get('Content-Type'),'image/svg+xml')
  assert.equal(await response.text(),svg,path)
  if(entry[2]==='registered-svg')reused++
}
assert.ok(reused>0)
const stamp=Object.values(desk).find(entry=>entry[2]==='registered-svg')
for(const [index,value] of [[0,'text/plain'],[1,'missing-workshop-icon'],[1,'toString'],[3,null]]){
  const damaged=stamp.slice()
  damaged[index]=value
  assert.equal((await catalogFile(damaged,headers)).status,503)
}
const historical={...cards.find(c=>c.thumb),thumb:'/catalog/miniatures/old-proof.svg'}
const oldSvg='<svg><title>Earlier drawing</title><circle r="5"/></svg>'
const oldDesk={'/catalog/miniatures':['application/json',JSON.stringify([historical])],
  [historical.thumb]:['image/svg+xml',oldSvg],
  [historical.original]:['model/gltf-binary',gzipSync(originals.get(historical.original)).toString('base64'),'gzip']}
compactCatalogModels(oldDesk)
assert.deepEqual(oldDesk[historical.thumb],['image/svg+xml',oldSvg])
console.log('PASS '+icons.size+' original SVGs exact, '+reused+' reused the current mark, earlier artwork preserved.')
let decoded=0
for(const [path,source] of originals){
  const entry=desk[path],response=await catalogFile(entry,headers)
  assert.equal(entry[2],'vertex-body-gzip')
  assert.equal(entry[4],createHash('sha256').update(source).digest('hex'))
  assert.equal(response.status,200,path)
  assert.equal(response.headers.get('Content-Type'),'model/gltf-binary')
  assert.equal(response.headers.get('Cache-Control'),'no-store')
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),source,path)
  decoded+=source.length
}
// A historical index-delta response is still readable, including unsigned wrap.
const legacy=Buffer.from([71,76,66, ...new Array(29).fill(0)])
legacy.writeUInt16LE(65530,24);legacy.writeUInt16LE(3,26)
const delta=Buffer.from(legacy);delta.writeUInt16LE(9,26)
const legacyEntry=['model/gltf-binary',gzipSync(delta).toString('base64'),'index-delta-gzip',legacy.length,createHash('sha256').update(legacy).digest('hex'),[24,2]]
assert.deepEqual(Buffer.from(await (await catalogFile(legacyEntry,headers)).arrayBuffer()),legacy)
const [samplePath,entry]=Object.entries(desk).find(([,e])=>e[2]==='vertex-body-gzip'&&e[6].length)
const sample=originals.get(samplePath),headerEnd=28+sample.readUInt32LE(12)
const packed=gunzipSync(Buffer.from(entry[1],'base64'))
const priorVertex=entry.slice(0,7)
priorVertex[1]=gzipSync(Buffer.concat([sample.subarray(0,headerEnd),packed])).toString('base64')
priorVertex[2]='vertex-reuse-gzip'
assert.deepEqual(Buffer.from(await (await catalogFile(priorVertex,headers)).arrayBuffer()),sample)
const first=entry[6][0]-headerEnd
const corrupt=(edit)=>{
  const b=Buffer.from(packed);edit(b);return gzipSync(b).toString('base64')
}
const invalidSpans=[[6,[]],[6,[1,2]],[6,[0,entry[3]]],[6,[first,1,first,1]]]
const invalidHeader=[[7,null],[7,' '],[7,'x'.repeat(65537)],[7,entry[7].replace('{','[')]]
const invalidWords=[
  [1,corrupt(b=>b.writeUInt32LE(0xffffffff,first))],
  [1,corrupt(b=>{const words=b.readUInt32LE(first);b[first+4+words*4]=1})],
  [1,gzipSync(Buffer.alloc(entry[3]+1)).toString('base64')]
]
for(const [index,invalid] of [[0,'text/plain'],[1,'bad'],[1,entry[1].slice(0,-16)],[2,'unknown'],[3,entry[3]-1],[3,entry[3]+4],[3,3900000],[4,'0'.repeat(64)],[5,[2,0]],[5,[1,5]],[5,[entry[3],8]],...invalidSpans,...invalidWords,...invalidHeader]){
  const damaged=entry.slice();damaged[index]=invalid
  const response=await catalogFile(damaged,headers)
  assert.equal(response.status,503)
  assert.equal(response.headers.get('Cache-Control'),'no-store')
  assert.deepEqual(await response.json(),{error:'Catalog artwork unavailable.'})
}
console.log('PASS '+originals.size+' private curated models restored byte-for-byte ('+decoded+' bytes); both previous codecs preserved; all 22 corruption cases failed closed.')

// Enforce bounded, independent private pages and verify every final response.
groupCatalogBodies(desk,pageCuts)
const isPaged=e=>['vertex-page-gzip','vertex-layers-gzip'].includes(e[2])
const inPages=Object.values(desk).filter(isPaged)
assert.ok(inPages.length>0)
let maxPage=0
for(const [path,original] of originals){
  const entry=desk[path]
  const response=await catalogFile(entry,headers,undefined,path,desk)
  assert.equal(response.status,200,path)
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),original)
  if(isPaged(entry))maxPage=Math.max(maxPage,entry[10])
}
const pageEntry=inPages.find(e=>e[2]==='vertex-layers-gzip'&&e[8].length===6)
assert.ok(pageEntry)
for(const slices of [[],[0,1,2],[-1,2],[0,2,1,2],[0,2,4,0],[0,1,2,1,4,1,6,1],[.5,1],[0,pageEntry[10]+1]]){
  const invalid=pageEntry.slice();invalid[8]=slices
  assert.equal((await catalogFile(invalid,headers,null,null,desk)).status,503)
}
// Historical contiguous page records still return their exact original.
const oldPage=entry.slice();oldPage[1]=0;oldPage[2]='vertex-page-gzip'
oldPage.push(0,packed.length,packed.length)
assert.deepEqual(Buffer.from(await (await catalogFile(oldPage,headers,null,null,{0:entry[1]})).arrayBuffer()),sample)
for(const [index,value] of [[1,'/catalog/miniatures'],[1,-1],[1,99999],[8,-1],[8,pageEntry[10]],[9,0],[9,pageEntry[3]+1],[10,131073],[10,pageEntry[10]-1],[4,'f'.repeat(64)]]){
  const bad=pageEntry.slice();bad[index]=value
  assert.equal((await catalogFile(bad,headers,null,null,desk)).status,503)
}
for(const bytes of ['',gzipSync(Buffer.alloc(131073)).toString('base64')]){
  assert.equal((await catalogFile(pageEntry,headers,null,null,{[pageEntry[1]]:bytes})).status,503)
}
console.log('PASS',inPages.length,'grouped GLBs, largest private page',maxPage,'bytes;',originals.size,'whole-model hashes exact; invalid page keys, offsets, integrity and oversized streams rejected.')

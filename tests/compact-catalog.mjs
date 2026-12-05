import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFile,readdir} from 'node:fs/promises'
import {gzipSync} from 'node:zlib'
import {compactCatalogModels} from '../scripts/compact-catalog-models.mjs'
import {catalogFile} from '../worker/catalog-file.js'

// Isolate the representation under test from all inventory, publication and authorization state.
const art=new URL('../art/',import.meta.url),cards=[],desk={},originals=new Map()
for(const dir of (await readdir(art)).filter(dir=>/^fieldworks-\d+$/.test(dir)).sort()){
  const manifest=new URL(dir+'/manifest.json',art)
  for(const model of JSON.parse(await readFile(manifest,'utf8')).models){
    const path='/catalog/originals/'+model.id+'.glb',source=await readFile(new URL(model.file,manifest))
    assert.ok(!originals.has(path))
    cards.push({...model,original:path});originals.set(path,source)
    desk[path]=['model/gltf-binary',gzipSync(source).toString('base64'),'gzip']
  }
}
desk['/catalog/miniatures']=['application/json',JSON.stringify(cards)]
const shelfBefore=desk['/catalog/miniatures']
compactCatalogModels(desk)
assert.equal(desk['/catalog/miniatures'],shelfBefore)
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}
let decoded=0
for(const [path,source] of originals){
  const entry=desk[path],response=await catalogFile(entry,headers)
  assert.equal(entry[2],'index-delta-gzip')
  assert.equal(entry[4],createHash('sha256').update(source).digest('hex'))
  assert.equal(response.status,200,path)
  assert.equal(response.headers.get('Content-Type'),'model/gltf-binary')
  assert.equal(response.headers.get('Cache-Control'),'no-store')
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),source,path)
  decoded+=source.length
}
const entry=desk[cards[0].original]
for(const [index,invalid] of [[0,'text/plain'],[1,'bad'],[1,entry[1].slice(0,-16)],[2,'unknown'],[3,entry[3]-1],[3,entry[3]+4],[3,3900000],[4,'0'.repeat(64)],[5,[2,0]],[5,[1,5]],[5,[entry[3],8]]]){
  const damaged=entry.slice();damaged[index]=invalid
  const response=await catalogFile(damaged,headers)
  assert.equal(response.status,503)
  assert.equal(response.headers.get('Cache-Control'),'no-store')
  assert.deepEqual(await response.json(),{error:'Catalog artwork unavailable.'})
}
console.log('PASS '+originals.size+' private curated models restored byte-for-byte ('+decoded+' bytes); all 11 corruption cases failed closed.')

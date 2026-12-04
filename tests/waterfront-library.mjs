import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {fixture,captain} from './fixtures/site-world.mjs'
import {readMiniature} from '../world/fieldworks-glb.js'
import {marks} from '../world/item-marks.js'

const dir=new URL('../art/fieldworks-03/',import.meta.url)
const {models}=JSON.parse(readFileSync(new URL('manifest.json',dir)))
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const f=fixture({legacy:false})
try{
  f.migrate()
  f.sql.exec(readFileSync('dist/.openai/drizzle/0004_harbour_register.sql','utf8'))
  Object.assign(f.env,{CROWNREACH_HARBOUR_REGISTER:'enabled',CROWNREACH_DEVELOPER_SUBJECTS:'steward'})
  const admin=captain(f),player=captain(f)
  await admin.login('steward');await player.login('viewer')
  const listing=await (await admin.request('/catalog/miniatures')).json()
  const snapshot=()=>f.sql.prepare('SELECT state FROM crw_sea').all()
  const before=snapshot()
  for(const field of ['id','sha256','iconSha256'])assert.equal(new Set(models.map(m=>m[field])).size,16)
  const groups=new Map()
  for(const m of models){
    groups.set(m.primaryPack,(groups.get(m.primaryPack)??0)+1)
    assert.equal(marks[m.icon].name,m.name)
    const row=listing.find(r=>r.id===m.id)
    assert.ok(row,m.id)
    assert.equal((await player.request(row.original)).status,403)
    for(const [url,file,hash,type] of [[row.original,m.file,m.sha256,'model/gltf-binary'],[row.thumb,m.iconFile,m.iconSha256,'image/svg+xml']]){
      const res=await admin.request(url)
      assert.equal(res.status,200)
      assert.equal(res.headers.get('content-type').split(';')[0],type)
      const bytes=Buffer.from(await res.arrayBuffer())
      assert.equal(sha(bytes),hash);assert.deepEqual(bytes,readFileSync(new URL(file,dir)))
      if(file===m.file){
        const mesh=readMiniature(bytes)
        assert.equal(mesh.triangles,m.triangles);assert.equal(mesh.parts.length,1)
        assert.ok(Math.abs(mesh.bounds[0][1])<.0001);assert.ok(mesh.triangles<=1800)
      }
    }
  }
  assert.deepEqual([...groups.values()].sort(),[4,4,4,4])
  assert.deepEqual(snapshot(),before)
  console.log('PASS 16 protected editor originals and paired marks checked byte-for-byte, all 16 pass the board mesh loader, 4 per pack, no world changes.')
}finally{f.close()}

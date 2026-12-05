// Exercise the compiled private media routes, including originals from older editions.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {captain,fixture,migration} from './fixtures/site-world.mjs'

const art=new URL('../art/',import.meta.url)
const editions=readdirSync(art).filter(name=>/^fieldworks-\d+$/.test(name)).sort()
const store=fixture({legacy:false})
try{
  store.migrate()
  store.sql.exec(migration('0004_harbour_register.sql'))
  Object.assign(store.env,{CROWNREACH_HARBOUR_REGISTER:'enabled',CROWNREACH_DEVELOPER_SUBJECTS:'fixture-archivist'})
  const archivist=captain(store),visitor=captain(store)
  await archivist.login('fixture-archivist')
  await visitor.login('fixture-visitor')
  const index=await (await archivist.request('/catalog/miniatures')).json()
  const cards=new Map(index.map(card=>[card.id,card]))
  assert.equal(cards.size,index.length)
  let originals=0,svg=0,png=0
  for(const edition of editions){
    const root=new URL(edition+'/',art)
    const {models}=JSON.parse(readFileSync(new URL('manifest.json',root),'utf8'))
    for(const model of models){
      const card=cards.get(model.id)
      assert.equal(card?.collection,edition,model.id)
      const thumb=model.iconFile?new URL(model.iconFile,root):new URL('fieldworks-02/previews/'+model.id+'.png',art)
      for(const [route,file,mime] of [[card.original,new URL(model.file,root),'model/gltf-binary'],
                                     [card.thumb,thumb,model.iconFile?'image/svg+xml':'image/png']]){
        const response=await archivist.request(route)
        assert.equal(response.status,200,route)
        assert.equal(response.headers.get('content-type').split(';')[0],mime)
        assert.equal(response.headers.get('cache-control'),'no-store')
        assert.deepEqual(Buffer.from(await response.arrayBuffer()),readFileSync(file),route)
        assert.equal((await visitor.request(route)).status,403,route)
      }
      originals++
      if(model.iconFile)svg++
      else png++
    }
  }
  assert.equal(originals,cards.size)
  console.log('Compiled Worker matched '+originals+' original GLBs, '+svg+' SVGs and '+png+' PNGs byte-for-byte. Ordinary account was denied all '+(originals+svg+png)+' private URLs.')
}finally{store.close()}

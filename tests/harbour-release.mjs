import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fixture,captain,origin} from './fixtures/site-world.mjs'
import {marks,markIds} from '../world/item-marks.js'
import {publishedEdition} from '../worker/harbour-register.js'

export const migration=readFileSync(new URL('../dist/.openai/drizzle/0004_harbour_register.sql',import.meta.url),'utf8')
export const stamp={kind:'icon',name:'Brine stamp',layers:[{ink:2,points:[[3,17],[9,4],[17,8],[20,19]]}]}
export function setup(f){
  f.migrate();f.sql.exec(migration);f.env.CROWNREACH_HARBOUR_REGISTER='enabled';f.env.CROWNREACH_DEVELOPER_SUBJECTS='steward'
}
const f=fixture()
try{
  setup(f);f.protectLegacy()
  const admin=captain(f),player=captain(f)
  assert.equal((await admin.request('/catalog')).status,401)
  await admin.login('steward');await player.login('sailor')
  for(const p of ['/catalog','/catalog/items','/catalog/editor.js','/catalog/miniatures','/catalog/miniatures/quay-ward.png'])assert.equal((await player.request(p)).status,403)
  assert.equal((await player.request('/catalog/items',{action:'import',developer:true})).status,403)
  assert.ok(!(await(await player.request('/')).text()).includes('href="/catalog"'))
  assert.ok((await(await admin.request('/')).text()).includes('href="/catalog"'))
  const write=async(op,status=200)=>{const r=await admin.request('/catalog/items',op);const v=await r.json();assert.equal(r.status,status,JSON.stringify(v.error));return v}
  const list=async()=>(await admin.request('/catalog/items')).json()
  const old=await publishedEdition(f.env.DB)
  assert.equal(markIds.length,296);assert.equal(new Set(Object.values(marks).map(x=>x.art)).size,296)
  const salt=old.items.salt
  await write({action:'import',id:'proof',revision:0,recipe:{...stamp,url:'https://elsewhere.invalid/'}},400)
  await write({action:'import',id:'proof',revision:0,recipe:stamp})
  await write({action:'import',id:'proof',revision:0,recipe:stamp},409)
  const v1='custom-proof-v1',v2='custom-proof-v2'
  await write({action:'draft',id:'salt',revision:1,item:{...salt,loadCost:9}},400)
  await write({action:'draft',id:'salt',revision:1,item:{...salt,icon:v1,label:'Brine-stamped salt',loadCost:3}})
  assert.deepEqual(await publishedEdition(f.env.DB),old)
  await write({action:'activate',id:'salt',revision:2})
  const view=await(await player.request('/state')).json()
  assert.equal(view.interregions.itemEdition.items.salt.icon,v1)
  assert.deepEqual(view.interregions.itemEdition.art[v1],stamp)
  const pinned=f.sql.prepare('SELECT state FROM crw_sea').get().state
  await write({action:'import',id:'proof',revision:1,recipe:{...stamp,name:'Second stamp'}})
  await write({action:'draft',id:'salt',revision:3,item:{...salt,icon:v2}})
  await write({action:'activate',id:'salt',revision:4})
  await write({action:'retire-asset',id:'proof',revision:2})
  assert.equal((await publishedEdition(f.env.DB)).art[v2].name,'Second stamp')
  assert.ok(!(await list()).icons.includes(v2))
  assert.equal((await(await player.request('/state')).json()).interregions.itemEdition.items.salt.icon,v1)
  assert.equal(f.sql.prepare('SELECT state FROM crw_sea').get().state,pinned)
  await write({action:'draft',id:'new-goods',revision:0,item:{type:'goods',id:'new-goods',unit:'load',model:null,label:'New goods',icon:v2}},400)
  await write({action:'import',id:'peg',revision:0,recipe:{kind:'model',name:'Stone peg',vertices:[[0,0,0],[4,0,0],[0,8,4]],faces:[[4,0,1,99]]}},400)
  await write({action:'import',id:'peg',revision:0,recipe:{kind:'model',name:'Stone peg',vertices:[[0,0,0],[4,0,0],[0,8,4]],faces:[[4,0,1,2]]}})
  assert.equal((await list()).models['custom-peg-v1'].name,'Stone peg')
  await write({action:'draft',id:'shed',revision:0,item:{id:'shed',label:'Shed',icon:'kiln',type:'structure',footprint:2,stages:['bad']}},400)
  assert.equal((await write({action:'import',id:'flood',revision:0,recipe:{...stamp,name:'x'.repeat(17000)}},413)).error,'Asset exceeds 16 KiB.')
  f.env.CROWNREACH_HARBOUR_REGISTER='';assert.equal((await admin.request('/catalog/items')).status,404)
  assert.equal((await f.dispatch(new Request(origin+'/catalog/items',{method:'POST',headers:{Origin:'https://elsewhere.invalid'}}),{CROWNREACH_HARBOUR_REGISTER:'enabled'})).status,403)
  console.log('PASS exact Worker, 296 unique marks, Google verified roles, private access, bounded imports, conflict/replace/retire, item validation and activation, pinned fresh and active world, no legacy reads.')
}finally{f.close()}

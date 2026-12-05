// Pass the previous release's built Worker to exercise the same sessions on all three reads.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {fixture,captain,foundAndOrder,migration} from './fixtures/site-world.mjs'
import current from '../dist/server/index.js'

const previous=(await import(pathToFileURL(resolve(process.argv[2])).href)).default
const f=fixture()
try{
  f.migrate();f.sql.exec(migration('0004_harbour_register.sql'));f.protectLegacy()
  let worker=previous
  const sessions={provider:f.provider,dispatch:req=>worker.fetch(req,f.env)}
  const builder=captain(sessions),neighbor=captain(sessions)
  await builder.login('synthetic-builder');await neighbor.login('synthetic-neighbor')
  const {order,seat}=await foundAndOrder(builder,'Hearth ferry',1)
  await foundAndOrder(neighbor,'River road',1)
  const read=async person=>(await person.request('/state')).json()
  const prior=await read(builder)
  const stored=()=>f.sql.prepare('SELECT revision,state FROM crw_sea').get()
  const original=stored()
  for(worker of [current,previous]){
    const view=await read(builder),other=await read(neighbor)
    assert.equal(view.tide,prior.tide);assert.equal(view.me.seat,seat)
    assert.deepEqual(view.me.order,order);assert.equal(other.kingdoms[seat].order,undefined)
    assert.deepEqual(view.interregions,prior.interregions);assert.deepEqual(stored(),original)
  }
  console.log('PASS saved charter and private order across '+(process.argv[3]??'previous Worker')+', candidate, and rollback; unchanged revision, regional stock and serialized world.')
}finally{f.close()}

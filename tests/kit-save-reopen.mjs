// Reopen a synthetic coast from a frozen Windows edition with the next kit's Worker.
// Only the shipping Worker and SQL are extracted. The original playtests stay disposable.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdir,mkdtemp,readFile,rm} from 'node:fs/promises'
import path from 'node:path'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'

const kits=process.argv.slice(2).map(p=>path.resolve(p))
assert.equal(kits.length,2,'Pass the older and newer Windows ZIP paths in that order.')
const temp=await mkdtemp(path.resolve('.crownreach','kit-rejoin-'))
let game
async function extract(archive,dir){
  const root=path.join(temp,dir)
  await mkdir(root)
  const prefix='Crownreach/.crownreach/unified-release'
  const files=execFileSync('tar.exe',['-tf',archive],{encoding:'utf8'}).split(/\r?\n/).filter(f=>
    f===prefix+'/dist/server/index.js'||[prefix+'/dist/.openai/drizzle/',prefix+'/world-migrations/'].some(d=>
      f.startsWith(d)&&/^[\w-]+\.sql$/.test(f.slice(d.length))))
  assert.ok(files.includes(prefix+'/dist/server/index.js'))
  execFileSync('tar.exe',['-xf',archive,'-C',root,...files])
  const release=path.join(root,prefix)
  const hash=createHash('sha256').update(await readFile(path.join(release,'dist/server/index.js'))).digest('hex')
  return {release,hash}
}
async function request(cookie,route,body){
  const res=await game.dispatch(route,{method:body?'POST':'GET',headers:{cookie,origin:playOrigin,'content-type':'application/json'},body:body&&JSON.stringify(body)})
  assert.ok(res.ok,route+' '+res.status)
  return res.json()
}
try{
  const prior=await extract(kits[0],'prior'),next=await extract(kits[1],'next')
  assert.notEqual(prior.hash,next.hash)
  const storage=path.join(temp,'synthetic')
  game=await openPackagedGame({release:prior.release,storage})
  const owner=await game.captain('North'),other=await game.captain('South')
  const open=async()=>Promise.all([owner,other].map(cookie=>request(cookie,'/state')))
  const [captain,observer]=await Promise.all([
    request(owner,'/found',{name:'Old Rose Quay',mooring:0,path:'merchant'}),
    request(other,'/found',{name:'Old North Quay',mooring:4,path:'merchant'})])
  const cmd={type:'regional-load',region:'ochre',source:'fennec',course:'barge'}
  await request(owner,'/orders',{tide:captain.tide,order:cmd,policy:captain.me.policy})
  const [before]=await open()
  const snapshot=async()=>game.coast.prepare('SELECT state FROM preview_sea WHERE id=1').first('state')
  const beforeDisk=await snapshot()
  await game.close();game=null
  game=await openPackagedGame({release:next.release,storage,first:false})
  const [after,peer]=await open()
  assert.equal(await snapshot(),beforeDisk)
  assert.deepEqual(after.me,before.me)
  assert.deepEqual(after.interregions.own,before.interregions.own)
  assert.deepEqual(after.me.order,cmd)
  assert.equal(peer.me.seat,observer.me.seat);assert.equal(peer.me.order,null)
  const tide=async()=>{
    await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-100).run()
    return open()
  }
  const [loaded,lookout]=await tide()
  assert.equal(loaded.interregions.own.cargo.course,'barge')
  assert.equal(lookout.interregions.own.cargo,null)
  for(let i=0;i<3;i++)await tide()
  const [paid]=await open(),settled=await snapshot()
  assert.equal(paid.interregions.own.receipt.result,'sold');assert.ok(paid.interregions.own.receipt.amount>0)
  await open();assert.equal(await snapshot(),settled)
  console.log('Workers',prior.hash,'→',next.hash,'| recovered both charters and sealed barge | paid once',JSON.stringify(paid.interregions.own.receipt))
}finally{try{await game?.close()}finally{await rm(temp,{recursive:true,force:true,maxRetries:4,retryDelay:150})}}

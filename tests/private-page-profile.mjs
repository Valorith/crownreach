// Compare the same Worker with individual versus bounded private streams. All requests use local fixtures.
import assert from 'node:assert/strict'
import {readFile,writeFile,mkdtemp,rm} from 'node:fs/promises'
import {spawnSync} from 'node:child_process'
import {resolve,join} from 'node:path'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {workerInputs,compileWorker} from '../scripts/site-worker-bundle.mjs'
import {compactCatalogModels,groupCatalogBodies} from '../scripts/compact-catalog-models.mjs'
import {createHash} from 'node:crypto'
const hash=b=>createHash('sha256').update(b).digest('hex')
const median=xs=>[...xs].sort((a,b)=>a-b)[Math.floor(xs.length/2)]
const quantile=(xs,f)=>[...xs].sort((a,b)=>a-b)[Math.ceil(xs.length*f)-1]
if(process.argv[2]==='--sample'){
  let f
  try{
    let streams=0
    const Decoder=globalThis.DecompressionStream
    globalThis.DecompressionStream=class extends Decoder{constructor(...args){super(...args);streams++}}
    global.gc()
    const before=process.memoryUsage().heapUsed,t0=performance.now()
    const {default:worker}=await import(pathToFileURL(resolve(process.argv[3])))
    const importMs=performance.now()-t0
    global.gc()
    const retainedHeap=process.memoryUsage().heapUsed-before
    const {captain,fixture,origin,migration}=await import('./fixtures/site-world.mjs')
    f=fixture({legacy:false})
    f.migrate();f.sql.exec(migration('0004_harbour_register.sql'))
    Object.assign(f.env,{CROWNREACH_HARBOUR_REGISTER:'enabled',CROWNREACH_DEVELOPER_SUBJECTS:'page-maker'})
    const route={dispatch:req=>worker.fetch(req,f.env),provider:f.provider}
    const maker=captain(route),stranger=captain(route)
    assert.equal((await worker.fetch(new Request(origin+'/'),f.env)).status,200)
    await stranger.login('page-reader');await maker.login('page-maker')
    assert.equal((await stranger.request('/')).status,200)
    assert.equal((await stranger.request('/catalog/originals/plait-bast-comb.glb')).status,403)
    assert.equal((await stranger.request('/0')).status,404)
    assert.equal(streams,0)
    const all=await (await maker.request('/catalog/miniatures')).json(),times=[]
    for(let i=0;i<all.length;i+=13){
      const start=performance.now(),res=await maker.request(all[i].original)
      assert.equal(res.status,200)
      const bytes=Buffer.from(await res.arrayBuffer());times.push(performance.now()-start)
      assert.equal(hash(bytes),hash(await readFile(join('art',all[i].collection,all[i].file))))
    }
    console.log(JSON.stringify({importMs,retainedHeap,medianMs:median(times),p95Ms:quantile(times,.95),reads:times.length,startupStreams:0}))
  }finally{f?.close()}
}else{
  const scratch=await mkdtemp(resolve('outputs','page-profile-'))
  try{
    const inputs=await workerInputs(resolve('.'))
    const pageCuts=compactCatalogModels(inputs.desk)
    const separate=await compileWorker(resolve('.'),inputs)
    await writeFile(join(scratch,'separate.mjs'),separate.outputFiles[0].contents)
    groupCatalogBodies(inputs.desk,pageCuts)
    const result=await compileWorker(resolve('.'),inputs)
    assert.deepEqual(Buffer.from(result.outputFiles[0].contents),await readFile('dist/server/index.js'))
    await writeFile(join(scratch,'grouped.mjs'),result.outputFiles[0].contents)
    const sample={separate:[],grouped:[]}
    for(let round=0;round<3;round++){
      for(const variant of round%2?['grouped','separate']:['separate','grouped']){
        const run=spawnSync(process.execPath,['--expose-gc',fileURLToPath(import.meta.url),'--sample',join(scratch,variant+'.mjs')],{encoding:'utf8'})
        assert.equal(run.status,0,run.stderr||run.stdout)
        sample[variant].push(JSON.parse(run.stdout))
      }
    }
    const report={platform:process.platform,node:process.version,samples:sample}
    for(const [variant,rows] of Object.entries(sample)){
      report[variant]=Object.fromEntries(Object.keys(rows[0]).map(k=>[k,median(rows.map(r=>r[k]))]))
    }
    const pages=Object.entries(inputs.desk).filter(([key])=>/^\d+$/.test(key))
    const entries=Object.values(inputs.desk).filter(e=>e[2]==='vertex-page-gzip'||e[2]==='vertex-layers-gzip')
    report.pages={count:pages.length,models:entries.length,layered:entries.filter(e=>e[2]==='vertex-layers-gzip').length,maxInflated:Math.max(...entries.map(e=>e[10])),
      maxCompressed:Math.max(...pages.map(([,body])=>Buffer.byteLength(body,'base64')))}
    const outputPack=process.argv.includes('--waybills')?'fieldworks-22':'fieldworks-20'
    await writeFile('outputs/'+outputPack+'/page-profile.json',JSON.stringify(report,null,2)+'\n')
    console.log(JSON.stringify({separate:report.separate,grouped:report.grouped,pages:report.pages}))
  }finally{await rm(scratch,{recursive:true,force:true})}
}

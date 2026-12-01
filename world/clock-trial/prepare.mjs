import {build} from 'esbuild'
import {readFile,writeFile,mkdir,cp,copyFile} from 'node:fs/promises'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../../',import.meta.url))
const destination=path.resolve(process.argv[2]??'')
const file=path.join(destination,'.openai/hosting.json')
const manifest=JSON.parse(await readFile(file,'utf8'))
const publicId=JSON.parse(await readFile(path.join(root,'.openai/hosting.json'),'utf8')).project_id
if(process.argv[3]!=='appgprj_6b0f10cab0fc81919813899b38b06740' || manifest.project_id!==process.argv[3] || manifest.project_id===publicId ||
   destination===path.resolve(root) || destination.startsWith(path.resolve(root)+path.sep))throw Error('Use the registered separate fixture checkout.')
await writeFile(file,JSON.stringify({...manifest,d1:'TRIAL',r2:null},null,2)+'\n')
const workerOnly=process.argv[4]==='--worker-only'
const files=workerOnly?['world/clock-trial/worker.mjs','world/clock-trial/RUNBOOK.md']:['public/great-chart.js','world/engine.mjs','world/relief.mjs','world/weather.mjs','world/clock-trial/model.mjs','world/clock-trial/ui.mjs','world/clock-trial/worker.mjs','world/clock-trial/schema.js','world/clock-trial/RUNBOOK.md']
for(const rel of files){
  await mkdir(path.dirname(path.join(destination,rel)),{recursive:true})
  await copyFile(path.join(root,rel),path.join(destination,rel))
}
if(!workerOnly)await cp(path.join(root,'world/clock-trial/drizzle'),path.join(destination,'drizzle'),{recursive:true})
await mkdir(path.join(destination,'dist/.openai'),{recursive:true})
await copyFile(file,path.join(destination,'dist/.openai/hosting.json'))
await cp(path.join(destination,'drizzle'),path.join(destination,'dist/.openai/drizzle'),{recursive:true})
await build({entryPoints:[path.join(destination,'world/clock-trial/worker.mjs')],bundle:true,format:'esm',platform:'browser',target:'es2022',outfile:path.join(destination,'dist/server/index.js')})
console.log('Prepared fixture-only source, Worker and isolated D1 migration.')

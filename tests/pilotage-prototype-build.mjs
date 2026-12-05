// Local experiment only. The shipping builder has no storage switch and imports none of this module.
import {createHash} from 'node:crypto'
import {catalogFile} from '../worker/catalog-file.js'
import {fileURLToPath} from 'node:url'
import path from 'node:path'
import {workerInputs,compileWorker} from '../scripts/site-worker-bundle.mjs'
import {mediaEditionId} from './immutable-media/delivery.mjs'

const root=fileURLToPath(new URL('../',import.meta.url))
export async function prototypeBundle(){
  const inputs=await workerInputs(root),entries=[],media=new Map()
  for(const [url,entry] of Object.entries(inputs.desk)){
    if(!/^\/catalog\/(originals|miniatures)\//.test(url))continue
    const type=entry[0].split(';')[0]
    const decoded=await catalogFile(entry,{})
    if(!decoded.ok)throw Error('Unusable embedded artwork: '+url)
    const data=Buffer.from(await decoded.arrayBuffer())
    entries.push({path:url,type,bytes:data.length,sha256:createHash('sha256').update(data).digest('hex')})
    media.set(url,data)
    inputs.desk[url]=null // Presence preserves the existing private route and placement allowlist.
  }
  const edition=await mediaEditionId(entries)
  const adapter={name:'local-tested-bucket',setup(ctx){
    ctx.onResolve({filter:/^\.\/catalog-file\.js$/},args=>path.basename(args.importer)==='site-world.js'?
      {path:'catalog-adapter',namespace:'prototype'}:undefined)
    ctx.onLoad({filter:/.*/,namespace:'prototype'},()=>({resolveDir:root,contents:
      "import {readEditionMedia} from './tests/immutable-media/delivery.mjs'\n"+
      "import {catalogFile as embedded} from './worker/catalog-file.js'\n"+
      "export function catalogFile(entry,headers,env,path){return entry===null?readEditionMedia(env,"+
      JSON.stringify(edition)+",path):embedded(entry,headers)}"}))
  }}
  const result=await compileWorker(root,inputs,[adapter])
  const script=result.outputFiles[0].text
  return {script,entries,edition,readBytes:record=>media.get(record.path)}
}

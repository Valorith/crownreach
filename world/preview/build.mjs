import {readFile,mkdir,writeFile,cp} from 'node:fs/promises'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {assets} from '../assets.mjs'

const here=path.dirname(fileURLToPath(import.meta.url))
export async function bundle({clockFixture=false}={}){
  const files={}
  for(const [url,[file,mime]] of assets){
    let body=await readFile(path.resolve(here,'../..',file),'utf8')
    if(url==='/')body=body.replace('World pilot · local waters','Private world playtest')
      .replace('</header>','<form class="account-exit" method="post" action="/auth/logout"><button>Sign out</button></form></header>')
      .replace('<div id="entry-anchor">','<p id="account-charter" hidden></p><div id="entry-anchor">')
    if(url==='/style.css')body+=await readFile(path.join(here,'accounts.css'),'utf8')
    files[url]=[mime,body]
  }
  const entry=clockFixture?{stdin:{contents:`import {handle} from './worker.mjs';
    export default {async fetch(req,env){const t=Number(await (await env.FIXTURE_TIME.fetch('https://clock.invalid')).text());return handle(req,env,()=>t)}}`,resolveDir:here}}:{entryPoints:[path.join(here,'worker.mjs')]}
  const result=await build({...entry,bundle:true,platform:'browser',target:'es2022',format:'esm',write:false,
    plugins:[{name:'private-chart',setup(b){
      b.onResolve({filter:/^soundings:preview-assets$/},()=>({path:'chart',namespace:'private-assets'}))
      b.onLoad({filter:/.*/,namespace:'private-assets'},()=>({contents:'export default '+JSON.stringify(files)}))
    }}]})
  return result.outputFiles[0].text
}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const dist=path.join(here,'dist')
  await mkdir(path.join(dist,'server'),{recursive:true})
  await mkdir(path.join(dist,'.openai'),{recursive:true})
  await writeFile(path.join(dist,'server','index.js'),await bundle())
  await cp(path.join(here,'drizzle'),path.join(dist,'.openai','drizzle'),{recursive:true})
  console.log('Built private world Worker and migrations in world/preview/dist. No Site project is configured.')
}

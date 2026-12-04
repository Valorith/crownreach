import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {build} from 'esbuild'
import {readFile} from 'node:fs/promises'
import path from 'node:path'
import {unifiedAssets} from './unified-assets.mjs'
import {registerAssets} from './register-assets.mjs'
import {schemaQuery,signature} from '../worker/site-target.js'

export async function workerInputs(root){
  const at=(...parts)=>path.join(root,...parts)
  const migration=await readFile(at('drizzle/0003_shared_world.sql'),'utf8')
  const sqlite=new DatabaseSync(':memory:')
  let schema
  try{
    for(const statement of migration.split('--> statement-breakpoint')){
      assert.match(statement.trim(),/^CREATE (?:TABLE|(?:UNIQUE )?INDEX) `crw_\w+`/)
      sqlite.exec(statement)
    }
    schema=signature(sqlite.prepare(schemaQuery).all())
  } finally{sqlite.close()}
  const assets={'/mark.svg':await readFile(at('public/mark.svg'),'utf8')}
  await unifiedAssets(root,assets,{legacy:false})
  assert.ok(Object.keys(assets).every(p=>p==='/'||p==='/mark.svg'||p.startsWith('/world-assets/')))
  const {desk,files:deskFiles}=await registerAssets(at)
  return {assets,desk,schema,deskFiles}
}

export function compileWorker(root,{assets,desk,schema},plugins=[]){
  return build({absWorkingDir:root,entryPoints:['worker/site-world.js'],bundle:true,write:false,metafile:true,preserveSymlinks:true,
    format:'esm',platform:'browser',target:'es2022',plugins:[...plugins,{name:'site-world-assets',setup(ctx){
      ctx.onResolve({filter:/^crownreach:(assets|site-schema|desk)$/},args=>({path:args.path,namespace:'site-world'}))
      ctx.onLoad({filter:/.*/,namespace:'site-world'},args=>({contents:'export default '+JSON.stringify(args.path==='crownreach:desk'?desk:args.path.endsWith(':assets')?assets:schema)}))
    }}]})
}

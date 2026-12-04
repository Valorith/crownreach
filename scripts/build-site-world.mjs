import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { build } from 'esbuild'
import { readFile, mkdir, cp, copyFile, readdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { assets as clientFiles } from '../world/assets.mjs'
import { unifiedAssets } from './unified-assets.mjs'
import { registerAssets } from './register-assets.mjs'
import { target,schemaQuery,signature } from '../worker/site-target.js'

const root=fileURLToPath(new URL('../',import.meta.url))
const at=(...parts)=>path.join(root,...parts)
const manifest=JSON.parse(await readFile(at('.openai/hosting.json'),'utf8'))
assert.deepEqual(manifest,{d1:target.binding,r2:null,project_id:target.project})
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
const bundled=await build({absWorkingDir:root,entryPoints:['worker/site-world.js'],bundle:true,write:false,metafile:true,
  format:'esm',platform:'browser',target:'es2022',plugins:[{name:'site-world-assets',setup(ctx){
    ctx.onResolve({filter:/^crownreach:(assets|site-schema|desk)$/},args=>({path:args.path,namespace:'site-world'}))
    ctx.onLoad({filter:/.*/,namespace:'site-world'},args=>({contents:'export default '+JSON.stringify(args.path==='crownreach:desk'?desk:args.path.endsWith(':assets')?assets:schema)}))
  }}]})
// A contaminated output directory could add files to a native upload. Require an empty or exact prior tree.
const expected=new Set(['.openai/hosting.json','server/index.js'])
for(const name of await readdir(at('drizzle'),{recursive:true,withFileTypes:true})){
  if(name.isFile())expected.add('.openai/drizzle/'+path.relative(at('drizzle'),path.join(name.parentPath,name.name)).split(path.sep).join('/'))
}
await mkdir(at('dist'),{recursive:true})
for(const entry of await readdir(at('dist'),{recursive:true,withFileTypes:true})){
  if(entry.isDirectory())continue
  const rel=path.relative(at('dist'),path.join(entry.parentPath,entry.name)).split(path.sep).join('/')
  assert.ok(entry.isFile()&&expected.has(rel),'Unexpected dist entry: '+rel)
}
await mkdir(at('dist/server'),{recursive:true})
await mkdir(at('dist/.openai'),{recursive:true})
await copyFile(at('.openai/hosting.json'),at('dist/.openai/hosting.json'))
await cp(at('drizzle'),at('dist/.openai/drizzle'),{recursive:true})
await writeFile(at('dist/server/index.js'),bundled.outputFiles[0].contents)
// The owner can overlay only build inputs on the native source checkout.
const names=new Set(['.openai/hosting.json','package.json','package-lock.json','db/schema.js','drizzle.config.mjs',
  'scripts/build-site-world.mjs','scripts/unified-assets.mjs','world/assets.mjs','public/mark.svg','world/preview/accounts.css',
  'tests/fixtures/site-world.mjs','tests/fixtures/issuer.mjs','tests/site-world-release.mjs','tests/site-world-d1.mjs','tests/site-world-browser.mjs',
  'SITE-WORLD-RELEASE.md'])
for(const file of [...deskFiles,'scripts/register-assets.mjs','world/catalog/optional-register.sql'])names.add(file)
for(const [source] of clientFiles.values())if(!source.startsWith('node_modules/'))names.add(source)
for(const name of Object.keys(bundled.metafile.inputs)){
  const source=name.replaceAll('\\','/')
  if(!source.includes(':')&&!source.startsWith('node_modules/')&&!source.includes('/node_modules/'))names.add(source)
}
for(const name of expected)if(name.startsWith('.openai/drizzle/'))names.add(name.slice(8))
await mkdir(at('.crownreach'),{recursive:true})
await writeFile(at('.crownreach/site-source-files.json'),JSON.stringify([...names].sort(),null,2)+'\n')
console.log('Built single-DB release for '+target.project+' with '+Object.keys(assets).length+' shared client assets.')

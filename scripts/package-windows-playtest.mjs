// Assemble only from installed, locked Windows dependencies and the locally built Worker.
import path from 'node:path'
import os from 'node:os'
import {createHash} from 'node:crypto'
import {constants,existsSync} from 'node:fs'
import {copyFile,cp,mkdir,mkdtemp,readFile,readdir,rename,rm,writeFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {build} from 'esbuild'

if(process.platform!=='win32'||process.arch!=='x64')throw Error('Build the Windows x64 playtest on Windows x64.')
const project=process.cwd(),installed=path.join(project,'node_modules')
const cache=path.join(project,'.crownreach')
await mkdir(cache,{recursive:true})
const scratch=await mkdtemp(path.join(cache,'windows-kit-')),kit=path.join(scratch,'Crownreach')
const release='.crownreach/unified-release',seen=new Set()
async function includePackage(name,parent,optional){
  let cursor=parent,source
  for(;;){
    const test=path.join(cursor,'node_modules',name)
    if(existsSync(path.join(test,'package.json'))){source=test;break}
    if(cursor===project)break
    cursor=path.dirname(cursor)
  }
  if(!source){if(optional)return;throw Error('Missing installed dependency: '+name)}
  if(seen.has(source))return
  const relative=path.relative(installed,source)
  if(relative.startsWith('..')||path.isAbsolute(relative))throw Error('Dependency outside the local installation')
  seen.add(source)
  await cp(source,path.join(kit,'node_modules',relative),{recursive:true,filter:p=>path.basename(p)!=='node_modules'})
  const manifest=JSON.parse(await readFile(path.join(source,'package.json'),'utf8'))
  const optionalDeps=manifest.optionalDependencies??{}
  for(const dep of Object.keys({...manifest.dependencies,...optionalDeps})){
    await includePackage(dep,source,Object.hasOwn(optionalDeps,dep))
  }
}
try{
  execFileSync(process.execPath,['scripts/build-sites.mjs','--unified'],{stdio:'inherit'})
  const workerFile=path.join(release,'dist/server/index.js')
  const digest=async p=>createHash('sha256').update(await readFile(p)).digest('hex')
  const workerHash=await digest(workerFile)
  const out=path.join(project,'outputs','windows-playtest','editions',workerHash.slice(0,12))
  const destination=path.join(out,'Crownreach-Windows-x64.zip')
  if(existsSync(destination))throw Error('This Worker already has a preserved kit: '+destination)
  await mkdir(kit)
  const runtime=path.join(kit,'play.mjs')
  await build({entryPoints:['scripts/play-crownreach.mjs'],outfile:runtime,platform:'node',format:'esm',target:'node24',bundle:true,packages:'external'})
  for(const dependency of ['miniflare','playwright-core','openid-client'])await includePackage(dependency,project,false)
  const file=rel=>cp(path.join(project,rel),path.join(kit,rel),{recursive:true})
  await file('Play Crownreach.cmd');await file(release+'/dist/server/index.js')
  for(const folder of [release+'/dist/.openai/drizzle',release+'/world-migrations']){
    for(const sql of (await readdir(folder)).filter(f=>f.endsWith('.sql')))await file(path.join(folder,sql))
  }
  await cp(path.join(installed,'three/LICENSE'),path.join(kit,'licenses/three.txt'))
  await writeFile(path.join(kit,'Start here.txt'),[
    'Crownreach | Windows x64 local playtest',
    'Worker SHA-256: '+workerHash,
    'Extract the entire folder, then double-click Play Crownreach. Requires Node 24 or newer and an installed Chrome or Edge.',
    'Found a merchant charter. Open Regions, choose Ochre March, then compare Ridge road and Well & barge at Rose Steps. Review the fare and arrival tide; confirm one salt shipment. At the paid landing, check your receipt.',
    'For two captains, type 2 and press Enter in the launcher. The second captain can visit Tamarisk Well in Ochre March and build a Pack shed for two stores. A later order can fit the shed for storm or clear-weather work.',
    'Tides last 45 seconds. Press Enter alone in the launcher or close both game windows to discard this session. Start again for a fresh coast. Both captains use local test identities.'
  ].join('\r\n')+'\r\n')
  const zip=path.join(scratch,'Crownreach-Windows-x64.zip')
  execFileSync('tar.exe',['-a','-cf',zip,'-C',scratch,'Crownreach'])
  // Run the distributable from a directory that cannot inherit this checkout's node_modules.
  const unpacked=await mkdtemp(path.join(os.tmpdir(),'crownreach-kit-test-'))
  try{
    execFileSync('tar.exe',['-xf',zip,'-C',unpacked])
    if(await digest(path.join(unpacked,'Crownreach',workerFile))!==workerHash)throw Error('Extracted Worker digest mismatch')
    execFileSync('cmd.exe',['/d','/c','call "Play Crownreach.cmd" --smoke'],{
      cwd:path.join(unpacked,'Crownreach'),env:{...process.env,CROWNREACH_STARTING_VIEW:path.join(scratch,'first-landfall.png')},
      windowsVerbatimArguments:true,stdio:['ignore','inherit','inherit'],windowsHide:true,timeout:320000})
  }finally{await rm(unpacked,{recursive:true,force:true,maxRetries:4,retryDelay:150})}
  await mkdir(out,{recursive:true});await copyFile(zip,destination,constants.COPYFILE_EXCL)
  await rename(path.join(scratch,'first-landfall.png'),path.join(out,'first-landfall.png'))
  console.log('Windows playtest: '+path.join(out,path.basename(zip)))
}finally{await rm(scratch,{recursive:true,force:true,maxRetries:4,retryDelay:150})}

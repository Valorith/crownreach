import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {cp,mkdir,readFile,rm} from 'node:fs/promises'
import path from 'node:path'

export async function buildRevision(root,tmp,rev,name,packaging){
  const dir=path.join(tmp,name),tar=dir+'.tar';await mkdir(dir)
  execFileSync('git',['archive','--format=tar','-o',tar,rev,'package.json','package-lock.json','.openai/hosting.json','drizzle','public','worker','world','scripts','engine.mjs','trade.mjs','room.mjs'],{cwd:root})
  execFileSync('tar',['-xf',tar,'-C',dir]);await rm(tar)
  assert.deepEqual(await readFile(path.join(dir,'package-lock.json')),await readFile(path.join(root,'package-lock.json')),'Use the matching local lockfile installation')
  // Keep esbuild's emitted dependency paths identical to the normal release build.
  const vendorFiles=['three/LICENSE','three/build/three.module.min.js','three/build/three.core.min.js']
  for(const dep of ['openid-client','oauth4webapi'])vendorFiles.push(dep+'/package.json',dep+'/build/index.js')
  for(const f of vendorFiles){
    const target=path.join(dir,'node_modules',f)
    await mkdir(path.dirname(target),{recursive:true});await cp(path.join(root,'node_modules',f),target)
  }
  if(packaging!=='private')execFileSync(process.execPath,['scripts/build-sites.mjs'],{cwd:dir,stdio:'pipe'})
  if(packaging!=='public')execFileSync(process.execPath,['world/preview/build.mjs'],{cwd:dir,stdio:'pipe'})
  return dir
}

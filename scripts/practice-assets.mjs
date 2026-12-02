import {readFile} from 'node:fs/promises'
import path from 'node:path'
import {build} from 'esbuild'
import {assets as sources} from '../world/assets.mjs'

export async function practiceAssets(root){
  const assets={}
  for(const [url,[source,type]] of sources){
    if(url==='/session.js')continue
    const vendor=source.startsWith('node_modules/')
    let code=await readFile(path.join(root,source),'utf8')
    if(!vendor && (type==='text/javascript'||type==='text/html')){
      // Prefix only known chart assets. The return link and every public table URL stay at the origin.
      code=code.replace(/(["'])(\/[\w.-]+)\1/g,(match,quote,asset)=>sources.has(asset)?quote+'/soundings'+asset+quote:match)
    }
    if(type==='text/html')code=code.replace('<body>','<body class="device-practice">')
      .replace('The Shared Soundings · Crownreach','Four-region solo practice · Crownreach')
      .replace('World pilot · local waters','Solo practice · saved in this browser')
    assets['/soundings'+url]=code
  }
  const result=await build({absWorkingDir:root,entryPoints:['world/device-session.js'],bundle:true,
    platform:'browser',format:'esm',target:'es2022',minify:true,write:false})
  assets['/soundings/session.js']=result.outputFiles[0].text
  return assets
}

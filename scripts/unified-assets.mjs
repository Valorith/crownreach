import {readFile} from 'node:fs/promises'
import path from 'node:path'
import {assets as files} from '../world/assets.mjs'

export async function unifiedAssets(root,assets,{legacy=true}={}){
  if(legacy)assets['/tables/']=assets['/']
  for(const [url,[source,type]] of files){
    let content=await readFile(path.join(root,source),'utf8')
    if(!source.startsWith('node_modules/') && (type==='text/javascript'||type==='text/html')){
      content=content.replace(/(["'])(\/[\w.-]+)\1/g,(match,q,file)=>files.has(file)?q+'/world-assets'+file+q:match)
    }
    if(url==='/'){
      content=content.replace('World pilot · local waters','The Shared Soundings')
        .replace('</header>',(legacy?'<a href="/tables/">Match tables</a> <a href="/soundings/">Saved solo practice</a>':'')+'<form class="account-exit" method="post" action="/auth/logout"><button>Sign out</button></form></header>')
        .replace('<div id="entry-anchor">','<p id="account-charter" hidden></p><div id="entry-anchor">')
    }
    if(url==='/style.css')content+=await readFile(path.join(root,'world/preview/accounts.css'),'utf8')
    assets[url==='/'?'/':'/world-assets'+url]=content
  }
}

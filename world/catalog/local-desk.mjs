import {randomUUID} from 'node:crypto'
import {mkdir,readFile} from 'node:fs/promises'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {openCatalog} from './store.mjs'
import {icons,models} from './registry.mjs'
const dir=path.dirname(fileURLToPath(import.meta.url))
const gate=`<!doctype html><html lang="en"><meta charset="utf-8"><title>Catalog access · Crownreach</title><main><h1>Catalog access</h1><p>Approve this browser from the terminal running the local playtest.</p><button>Request access</button><p role="status"></p></main><script type="module">const b=document.querySelector('button'),s=document.querySelector('[role=status]');b.onclick=async()=>{await fetch('/state');const r=await fetch('/catalog/request',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});const d=await r.json();s.textContent=d.code?'At the terminal, enter approve '+d.code:d.error};</script><p><a href="/catalog">Open register after approval</a></p></html>`
export async function openDesk(directory){
  await mkdir(directory,{recursive:true})
  const register=openCatalog(path.join(directory,'register.sqlite'))
  const pending=new Map()
  let owner=null
  const adminFiles=new Map([['/catalog',['editor.html','text/html']],['/catalog/editor.js',['editor.js','text/javascript']],['/catalog/editor.css',['editor.css','text/css']],['/catalog/specimen.js',['specimen.js','text/javascript']]])
  function decorate(template,token){
    const ownerLink=owner&&owner===token?'<p><a href="/catalog">Edit harbour register</a></p>':''
    const ledger='<details id="edition-ledger"><summary>Goods and buildings</summary>'+ownerLink+'<div></div></details><script type="module" src="/catalog/edition.js"></script>'
    return template.replace('<div id="entry-anchor">',ledger+'<div id="entry-anchor">')
  }
  async function route({req,res,send,token,known,origin}){
    res.setHeader('X-Frame-Options','DENY')
    res.setHeader('Referrer-Policy','no-referrer')
    if(req.method==='GET'&&req.url==='/catalog/edition.js'){
      send(200,await readFile(path.join(dir,'edition.js')),'text/javascript');return true
    }
    if(!/^\/catalog(?:\/|$)/.test(req.url))return false
    if(req.method==='GET'&&req.url==='/catalog/access'){send(200,gate,'text/html');return true}
    if(req.method!=='GET'&&(req.headers.origin!==origin||req.headers['content-type']!=='application/json')){send(403,{error:'Use the local register.'});return true}
    if(req.method==='POST'&&req.url==='/catalog/request'&&known()){
      const at=Date.now()
      for(const [key,r] of pending)if(r.until<=at||r.token===token)pending.delete(key)
      if(pending.size>=16){send(429,{error:'Too many pending requests. Try again in five minutes.'});return true}
      const code=randomUUID().slice(0,8)
      pending.set(code,{token,until:at+300000});send(200,{code});return true
    }
    if(!owner||owner!==token||!known()){send(403,{error:'Owner approval required for this browser.'});return true}
    if(req.method==='GET'&&adminFiles.has(req.url)){
      const [file,type]=adminFiles.get(req.url);send(200,await readFile(path.join(dir,file)),type);return true
    }
    if(req.method==='GET'&&req.url==='/catalog/items'){send(200,{...register.list(),icons,models});return true}
    if(req.method==='POST'&&req.url==='/catalog/items'){
      let body='';for await(const chunk of req){body+=chunk;if(body.length>4096){send(413,{error:'Definition too large.'});return true}}
      try{send(200,register.change(JSON.parse(body)))}catch(error){send(400,{error:error.message})}
      return true
    }
    send(405,{error:'Unsupported catalog operation.'});return true
  }
  return {route,decorate,snapshot:register.snapshot,close:register.close,approve(code){
    const request=pending.get(code);pending.delete(code)
    if(!request||request.until<=Date.now())return false
    owner=request.token;pending.clear();return true
  }}
}

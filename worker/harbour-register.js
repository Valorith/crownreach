import {seeds,icons,models,validate} from '../world/catalog/registry.mjs'
import {checkRecipe} from '../world/asset-recipe.js'
import {readMiniature} from '../world/fieldworks-glb.js'
import {ChartError} from '../world/preview/charter-repository.mjs'

const fail=(message,status=400)=>{throw new ChartError(status,message)}
export const enabled=env=>env.CROWNREACH_HARBOUR_REGISTER==='enabled'
export const operator=(env,subject)=>enabled(env)&&typeof subject==='string'&&subject.length>0&&
  typeof env.CROWNREACH_DEVELOPER_SUBJECTS==='string'&&env.CROWNREACH_DEVELOPER_SUBJECTS.split(',').map(v=>v.trim()).includes(subject)
const initial=()=>({edition:1,items:seeds.map(active=>({id:active.id,rev:1,active,draft:null,retired:false})),assets:[]})
async function read(db){
  const row=await db.prepare('SELECT revision,document FROM crownreach_harbour_register WHERE singleton=1').first()
  return row?{revision:row.revision,data:JSON.parse(row.document)}:{revision:0,data:initial()}
}
const key=(a,i)=>'custom-'+a.id+'-v'+(i+1)
function recipes(data){
  return Object.fromEntries(data.assets.flatMap(a=>a.versions.map((recipe,i)=>[key(a,i),recipe])))
}
export async function publishedEdition(db){
  const {data}=await read(db),all=recipes(data)
  const items=Object.fromEntries(data.items.filter(r=>!r.retired&&r.active).map(r=>[r.id,r.active]))
  const usedIcons=new Set(Object.values(items).map(item=>item.icon))
  return {edition:data.edition,items,art:Object.fromEntries(Object.entries(all).filter(([id,recipe])=>recipe.kind==='icon'&&usedIcons.has(id)))}
}
function response(data){
  const all=recipes(data)
  return {...data,icons:[...icons,...data.assets.filter(a=>a.kind==='icon'&&!a.retired).map(a=>key(a,a.versions.length-1))],
    models:{...models,...Object.fromEntries(Object.entries(all).filter(([,r])=>r.kind==='model').map(([id,recipe])=>[id,{kind:'goods',name:recipe.name,recipe}]))}}
}
function assetChange(data,op,parsedMesh){
  if(!/^[a-z][a-z0-9-]{0,30}$/.test(op.id)||typeof op.id!=='string'||op.id in Object.prototype)fail('Use a permanent workshop ID of 1–31 lowercase characters.')
  let a=data.assets.find(a=>a.id===op.id)
  if((a?.versions.length??0)!==op.revision||a?.retired)fail('This asset changed or retired. Reload the register.',409)
  if(op.action==='retire-asset'){
    if(!a)fail('Choose an existing asset.')
    a.retired=true;return
  }
  const recipe=parsedMesh??checkRecipe(op.recipe)
  if(!a){
    if(data.assets.length>=64)fail('The workshop is full.')
    a={id:op.id,kind:recipe.kind,retired:false,versions:[]};data.assets.push(a)
  }
  if(a.kind!==recipe.kind||a.versions.length>=12)fail('Keep the asset type and use at most 12 versions.')
  a.versions.push(recipe)
}
function itemChange(data,op){
  let r=data.items.find(r=>r.id===op.id)
  if((r?.rev??0)!==op.revision||r?.retired)fail('This definition changed or retired. Reload the register.',409)
  const check=item=>{
    const all=recipes(data),prior=[r?.active,r?.draft].filter(Boolean)
    for(const ref of [item?.icon,item?.model].filter(x=>typeof x==='string'&&x.startsWith('custom-'))){
      const available=data.assets.some(a=>!a.retired&&key(a,a.versions.length-1)===ref)
      if(!available&&!prior.some(p=>p.icon===ref||p.model===ref))fail('Choose a current asset version.')
    }
    return validate(item,{icons:[...icons,...Object.keys(all).filter(id=>all[id].kind==='icon')],
      models:{...models,...Object.fromEntries(Object.keys(all).filter(id=>all[id].kind==='model').map(id=>[id,{kind:'goods'}]))}})
  }
  if(op.action==='draft'){
    const i=check(op.item)
    if(i.id!==op.id||r&&(r.active??r.draft).type!==i.type)fail('ID and type are permanent.')
    if(!r){if(data.items.length>=96)fail('The register is full.');r={id:i.id,rev:0,active:null,retired:false};data.items.push(r)}
    r.draft=i
  }else if(op.action==='activate'){
    if(!r?.draft)fail('Save a valid draft first.')
    const i=check(r.draft)
    if(data.items.some(x=>x!==r&&!x.retired&&x.active&&((i.site&&i.site===x.active.site)||(i.trade&&x.active.trade))))fail('This supplier or building site is already bound.')
    r.active=i;r.draft=null;data.edition++
  }else if(op.action==='retire'){
    if(!r?.active||seeds.some(s=>s.id===r.id&&s.id!=='reedbank-rack'))fail('This definition is required or inactive.')
    r.retired=true;r.draft=null;data.edition++
  }else fail('Unknown register action.')
  r.rev++
}
async function payload(request){
  if(request.headers.get('content-type')?.split(';')[0]!=='application/json')fail('Send JSON.',415)
  const reader=request.body?.getReader();if(!reader)fail('Missing document.')
  const decoder=new TextDecoder('utf-8',{fatal:true});let bytes=0,text=''
  for(;;){const {value,done}=await reader.read();if(done)break;bytes+=value.length
    if(bytes>16384){await reader.cancel();fail('Asset exceeds 16 KiB.',413)}text+=decoder.decode(value,{stream:true})}
  return JSON.parse(text+decoder.decode())
}
async function readMesh(request){
  if(request.headers.get('content-type')!=='model/gltf-binary')fail('Choose a GLB file.',415)
  const chunks=[],reader=request.body?.getReader();if(!reader)fail('Missing GLB.')
  let size=0
  for(;;){const {value,done}=await reader.read();if(done)break;size+=value.length;if(size>393216){await reader.cancel();fail('GLB exceeds 384 KiB.',413)}chunks.push(value)}
  const bytes=new Uint8Array(size);let offset=0
  for(const c of chunks){bytes.set(c,offset);offset+=c.length}
  const {triangles,bounds}=readMiniature(bytes)
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('')
  const name=new URL(request.url).searchParams.get('name')
  if(!name||name.length<2||name.length>42||/[<>\x00-\x1f]/.test(name))fail('Give the model a printable name of 2–42 characters.')
  return {recipe:{kind:'model',name,mesh:digest,triangles,bounds},bytes}
}
export async function registerData(request,db){
  const {data,revision}=await read(db)
  if(request.method==='POST'){
    let upload
    try{
      const url=new URL(request.url)
      if(url.pathname==='/catalog/mesh'){
        upload=await readMesh(request)
        assetChange(data,{action:'import',id:url.searchParams.get('id'),revision:Number(url.searchParams.get('revision'))},upload.recipe)
      }else{
        const op=await payload(request)
        if(['import','retire-asset'].includes(op.action))assetChange(data,op)
        else itemChange(data,op)
      }
    }catch(e){if(e instanceof ChartError)throw e;fail(e.message)}
    const doc=JSON.stringify(data)
    if(doc.length>350000)fail('Workshop storage limit reached.')
    const q=revision?db.prepare('UPDATE crownreach_harbour_register SET document=?,revision=revision+1 WHERE singleton=1 AND revision=?').bind(doc,revision):
      db.prepare('INSERT OR IGNORE INTO crownreach_harbour_register VALUES(1,1,?)').bind(doc)
    if(upload){
      const hashes=new Set(Object.values(recipes(data)).filter(r=>r.mesh).map(r=>r.mesh))
      if(hashes.size>48)fail('The workshop holds up to 48 unique GLB versions.')
      const save=db.prepare('INSERT OR IGNORE INTO crownreach_harbour_mesh(digest,mesh) SELECT ?,? WHERE (SELECT COALESCE(MAX(revision),0) FROM crownreach_harbour_register)=?').bind(upload.recipe.mesh,upload.bytes.buffer,revision)
      if((await db.batch([save,q]))[1].meta.changes!==1)fail('Another operator saved first. Reload and review.',409)
    }else if((await q.run()).meta.changes!==1)fail('Another operator saved first. Reload and review.',409)
  }
  return response(data)
}

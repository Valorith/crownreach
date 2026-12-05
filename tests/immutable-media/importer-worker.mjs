// Local workerd rehearsal only. The shipped entry and source manifest do not import this module.
import {canonicalEdition,mediaEditionId,readEditionMedia,verifiedBytes} from './delivery.mjs'
import {stageObject} from './staging.mjs'

const prefix='/__local-media/',pageSize=8
const reply=(status,message)=>Response.json({message},{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
const revisionOf=async db=>(await db.prepare('SELECT COALESCE(MAX(revision),0) AS n FROM fw_media_publications').first()).n

export async function installImporterSchema(db){
  await db.prepare('CREATE TABLE fw_import_checks(edition TEXT NOT NULL, revision INTEGER NOT NULL, page INTEGER NOT NULL, PRIMARY KEY(edition,revision,page))').run()
}
async function boundedBytes(request,size){
  const reader=request.body?.getReader(),bytes=new Uint8Array(size)
  let cursor=0
  if(!reader)return null
  try{
    while(true){
      const {done,value}=await reader.read()
      if(done)break
      if(value.length>size-cursor){await reader.cancel();return null}
      bytes.set(value,cursor);cursor+=value.length
    }
  }finally{reader.releaseLock()}
  return cursor===size?bytes:null
}
export function localImporter(game,manifests){
  const editions=new Map()
  async function editionFor(id){
    if(!Object.hasOwn(manifests,id))return
    if(!editions.has(id)){
      const records=canonicalEdition(manifests[id])
      if(await mediaEditionId(records)!==id)throw Error('Untrusted edition.')
      editions.set(id,{records,byPath:new Map(records.map(r=>[r.path,r]))})
    }
    return editions.get(id)
  }
  return {async fetch(request,env,ctx){
    const url=new URL(request.url)
    if(!url.pathname.startsWith(prefix))return game.fetch(request,env,ctx)
    if(url.origin!==env.CROWNREACH_ORIGIN)return reply(403,'Wrong Site.')
    // Reuse the packaged game's site/schema, verified Google session and subject allowlist checks.
    const gate=await game.fetch(new Request(url.origin+'/catalog',{headers:{Cookie:request.headers.get('Cookie')??''}}),env,ctx)
    await gate.body?.cancel()
    if(gate.status!==200)return reply(gate.status,'Register access required.')
    const write=request.method!=='GET'
    if(write&&request.headers.get('Origin')!==url.origin)return reply(403,'Same-origin request required.')
    const match=/^\/__local-media\/([a-f0-9]{64})(\/.*)$/.exec(url.pathname)
    if(!match||url.search)return reply(404,'Unknown import path.')
    const [,id,route]=match
    try{
      const edition=await editionFor(id)
      if(!edition)return reply(404,'Unknown edition.')
      const {records,byPath}=edition
      if(route.startsWith('/catalog/')){
        const record=byPath.get(route)
        if(!record)return reply(404,'Unknown file.')
        if(!write)return readEditionMedia(env,id,route)
        if(request.method!=='PUT')return reply(405,'Use PUT for this file.')
        if(request.headers.get('Content-Type')!==record.type)return reply(415,'Incorrect file type.')
        const length=request.headers.get('Content-Length')
        if(length!==null&&length!==String(record.bytes))return reply(422,'Incorrect file length.')
        const bytes=await boundedBytes(request,record.bytes)
        if(!bytes)return reply(422,'Incorrect file length.')
        try{await stageObject(env.BUCKET,record,bytes)}catch{return reply(422,'Object was not verified.')}
        await env.DB.prepare('INSERT OR IGNORE INTO fw_media_entries(edition,path,type,bytes,sha256) VALUES(?,?,?,?,?)')
          .bind(id,record.path,record.type,record.bytes,record.sha256).run()
        return reply(200,'Object verified.')
      }
      const pageMatch=/^\/verify\/(0|[1-9]\d{0,2})$/.exec(route)
      if(!pageMatch&&route!=='/activate')return reply(404,'Unknown action.')
      if(request.method!=='POST')return reply(405,'Use POST for this action.')
      const revision=/^"(0|[1-9]\d{0,12})"$/.exec(request.headers.get('If-Match')??'')
      if(!revision||(request.body&&!(await boundedBytes(request,0))))return reply(400,'Expected a revision and empty body.')
      const expected=Number(revision[1]),total=Math.ceil(records.length/pageSize)
      if(await revisionOf(env.DB)!==expected)return reply(409,'Refresh the publication revision.')
      if(pageMatch){
        const page=Number(pageMatch[1])
        if(page>=total)return reply(404,'Unknown verification page.')
        await env.DB.prepare('DELETE FROM fw_import_checks WHERE edition=? AND revision=? AND page=?').bind(id,expected,page).run()
        for(const r of records.slice(page*pageSize,(page+1)*pageSize)){
          const stored=await env.DB.prepare('SELECT type,bytes,sha256 FROM fw_media_entries WHERE edition=? AND path=?').bind(id,r.path).first()
          if(!stored||stored.type!==r.type||stored.bytes!==r.bytes||stored.sha256!==r.sha256)return reply(409,'Page incomplete.')
          try{await verifiedBytes(env.BUCKET,r)}catch{return reply(409,'Page failed object verification.')}
        }
        await env.DB.prepare('INSERT OR IGNORE INTO fw_import_checks(edition,revision,page) VALUES(?,?,?)').bind(id,expected,page).run()
        return reply(200,'Page verified.')
      }
      const changed=await env.DB.prepare(
        'INSERT INTO fw_media_publications(revision,edition) SELECT ?,? WHERE (SELECT COALESCE(MAX(revision),0) FROM fw_media_publications)=? AND (SELECT COUNT(*) FROM fw_import_checks WHERE edition=? AND revision=? AND page>=0 AND page<?)=?'
      ).bind(expected+1,id,expected,id,expected,total,total).run()
      return changed.meta.changes===1?reply(200,'Published revision '+(expected+1)+'.'):reply(409,'Edition incomplete or stale.')
    }catch{return reply(503,'Import storage unavailable.')}
  }}
}

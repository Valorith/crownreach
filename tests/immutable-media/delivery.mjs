// Isolated prototype. All reads belong inside the existing verified catalog/operator branch.
const types=Object.freeze({
  'model/gltf-binary':{suffix:'glb',limit:384*1024},
  'image/svg+xml':{suffix:'svg',limit:16*1024},
  'image/png':{suffix:'png',limit:256*1024}
})
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY',
  'Content-Security-Policy':"default-src 'none'; sandbox",'Referrer-Policy':'no-referrer'}
const hex=/^[a-f0-9]{64}$/
export async function sha256(data){
  const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',data))
  return Array.from(bytes,v=>v.toString(16).padStart(2,'0')).join('')
}
export function canonicalRecord({path,type,bytes,sha256:digest}){
  const profile=Object.hasOwn(types,type)&&types[type]
  const match=/^\/catalog\/(originals|miniatures)\/[a-z][a-z0-9-]{0,39}\.(glb|svg|png)$/.exec(path)
  if(!profile||!match||match[2]!==profile.suffix||(match[1]==='originals')!==(match[2]==='glb')||
     !hex.test(digest)||!Number.isSafeInteger(bytes)||bytes<1||bytes>profile.limit)throw Error('Invalid catalog media record.')
  return {path,type,bytes,sha256:digest}
}
export function canonicalEdition(entries){
  if(!Array.isArray(entries)||entries.length<1||entries.length>4096)throw Error('Invalid curated edition size.')
  const records=entries.map(canonicalRecord).sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0)
  if(records.some((r,i)=>i>0&&records[i-1].path===r.path))throw Error('Repeated media path.')
  return records
}
export async function mediaEditionId(entries){
  return sha256(new TextEncoder().encode(JSON.stringify(canonicalEdition(entries))))
}
export function mediaKey(record){
  const r=canonicalRecord(record)
  return 'curated/v1/'+types[r.type].suffix+'/'+r.sha256
}
export async function verifiedBytes(bucket,record){
  const r=canonicalRecord(record)
  const obj=await bucket.get(mediaKey(r))
  if(!obj)throw Error('Missing catalog object.')
  if(obj.size!==r.bytes){await obj.body.cancel();throw Error('Incorrect catalog object size.')}
  const bytes=await obj.arrayBuffer()
  if(bytes.byteLength!==r.bytes||await sha256(bytes)!==r.sha256)throw Error('Incorrect catalog object digest.')
  return bytes
}
const unavailable=()=>Response.json({error:'Catalog artwork unavailable.'},{status:503,headers})
const placeholder='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><title>Artwork unavailable</title><g fill="none" stroke="#766f62" stroke-width="1.5"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m7 16 10-8"/></g></svg>'
async function readPinnedMedia(env,record){
  let r
  try{
    r=canonicalRecord(record)
    const bytes=await verifiedBytes(env.BUCKET,r)
    return new Response(bytes,{headers:{...headers,'Content-Type':r.type,ETag:'"'+r.sha256+'"'}})
  }catch{
    if(r&&r.type.startsWith('image/')){
      return new Response(placeholder,{headers:{...headers,'Content-Type':'image/svg+xml','X-Crownreach-Preview':'unavailable'}})
    }
    return unavailable()
  }
}
export async function readEditionMedia(env,editionId,path){
  if(!hex.test(editionId))return unavailable()
  try{
    const record=await env.DB.prepare(
      'SELECT path,type,bytes,sha256 FROM fw_media_entries WHERE edition=? AND path=? AND EXISTS(SELECT 1 FROM fw_media_publications WHERE edition=?)'
    ).bind(editionId,path,editionId).first()
    return record?readPinnedMedia(env,record):unavailable()
  }catch{return unavailable()}
}

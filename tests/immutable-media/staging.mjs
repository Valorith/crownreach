// Trusted local release tooling. It has no HTTP mutation handler and is never shipped to browsers.
import {canonicalEdition,canonicalRecord,mediaEditionId,mediaKey,sha256,verifiedBytes} from './delivery.mjs'
import {readMiniature} from '../../world/fieldworks-glb.js'
import {target} from '../../worker/site-target.js'

export async function installPrototypeSchema(db){
  await db.batch([
    'CREATE TABLE fw_media_entries(edition TEXT NOT NULL,path TEXT NOT NULL,type TEXT NOT NULL,bytes INTEGER NOT NULL,sha256 TEXT NOT NULL,PRIMARY KEY(edition,path))',
    'CREATE TABLE fw_media_publications(revision INTEGER PRIMARY KEY,edition TEXT NOT NULL)',
    'CREATE INDEX fw_media_publication_editions ON fw_media_publications(edition)'
  ].map(sql=>db.prepare(sql)))
}
const allowedAttrs={
  svg:{xmlns:/^http:\/\/www\.w3\.org\/2000\/svg$/,viewBox:/^0 0 24 24$/,role:/^img$/},
  title:{},g:{},path:{'fill-rule':/^(?:nonzero|evenodd)$/,d:/^[MmLlHhVvCcSsQqTtAaZz\d\s.,+\-]+$/},
  circle:{cx:null,cy:null,r:null},ellipse:{cx:null,cy:null,rx:null,ry:null},
  rect:{x:null,y:null,width:null,height:null,rx:null,ry:null}
}
const number=/^-?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)$/
const paints={fill:/^(?:none|#[\da-fA-F]{3,8})$/,stroke:/^(?:none|#[\da-fA-F]{3,8})$/,
  'stroke-width':number,'stroke-linecap':/^(?:round|square|butt)$/,'stroke-linejoin':/^(?:round|bevel|miter)$/}
function checkMark(bytes){
  let svg=new TextDecoder('utf-8',{fatal:true}).decode(bytes).trim(),root=false
  const stack=[]
  while(svg){
    const token=/^(?:<\/([a-z]+)>|<([a-z]+)((?: [\w-]+="[^"<>&]*")*)\s*(\/?)>|([^<>]+))/.exec(svg)
    if(!token)throw Error('Unsupported SVG markup.')
    if(token[1]){
      if(stack.pop()!==token[1])throw Error('Invalid SVG nesting.')
    }else if(token[2]){
      const tag=token[2]
      if(!Object.hasOwn(allowedAttrs,tag)||(!stack.length&&(root||tag!=='svg'))||
        (stack.length>0&&(!['svg','g'].includes(stack.at(-1))||tag==='svg')))throw Error('Unsupported SVG element.')
      root=true
      const seen=new Set()
      for(const [,key,value] of token[3].matchAll(/ ([\w-]+)="([^"]*)"/g)){
        const attrs=Object.hasOwn(allowedAttrs[tag],key)?allowedAttrs[tag]:paints
        if(seen.has(key)||!Object.hasOwn(attrs,key)||!(attrs[key]??number).test(value))throw Error('Unsupported SVG attribute.')
        seen.add(key)
      }
      if(!token[4])stack.push(tag)
    }else if(token[5].trim()&&(stack.at(-1)!=='title'||!(/^[\p{L}\p{N} .,'’&()\-]+$/u).test(token[5])||token[5].includes('&')))throw Error('Unsupported SVG text.')
    svg=svg.slice(token[0].length)
  }
  if(!root||stack.length)throw Error('Incomplete SVG.')
}
function validateSource(type,bytes){
  if(type==='model/gltf-binary'){readMiniature(bytes);return}
  if(type==='image/svg+xml'){checkMark(bytes);return}
  const header=[137,80,78,71,13,10,26,10]
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
  if(bytes.length<45||header.some((v,i)=>bytes[i]!==v)||view.getUint32(8)!==13||view.getUint32(12)!==0x49484452||
    !view.getUint32(16)||!view.getUint32(20)||view.getUint32(16)>1024||view.getUint32(20)>1024||
    view.getUint32(bytes.length-12)!==0||view.getUint32(bytes.length-8)!==0x49454e44)throw Error('Unsupported PNG thumbnail.')
}
// The caller selects the record from its approved manifest; uploaders provide bytes alone.
export async function stageObject(bucket,r,source){
  if(!(source instanceof Uint8Array)||source.byteLength!==r.bytes||await sha256(source)!==r.sha256)throw Error('Source differs from approved manifest.')
  try{validateSource(r.type,source)}catch(error){throw Error(r.path+': '+error.message,{cause:error})}
  await bucket.put(mediaKey(r),source,{onlyIf:{etagDoesNotMatch:'*'},sha256:r.sha256,httpMetadata:{contentType:r.type}})
  await verifiedBytes(bucket,r)
}
// Kept separate for the browser rehearsal: inputs are operator-controlled, allowlisted build artifacts.
export function operatorStore(mf,cookie){
  async function bindings(){
    const r=await mf.dispatchFetch(target.origin+'/catalog',{headers:{Cookie:cookie},redirect:'manual'})
    await r.arrayBuffer()
    if(r.status!==200)throw Error('Verified catalog operator required.')
    return {db:await mf.getD1Database('DB'),bucket:await mf.getR2Bucket('BUCKET')}
  }
  async function stage(entries,readBytes){
    const {db,bucket}=await bindings()
    const records=canonicalEdition(entries),edition=await mediaEditionId(records)
    for(const r of records){
      const source=await readBytes(r)
      await stageObject(bucket,r,source)
    }
    // Entries have no read visibility until their verified edition appears in the publication ledger.
    for(let i=0;i<records.length;i+=40)await db.batch(records.slice(i,i+40).map(r=>db.prepare(
      'INSERT OR IGNORE INTO fw_media_entries(edition,path,type,bytes,sha256) VALUES(?,?,?,?,?)'
    ).bind(edition,r.path,r.type,r.bytes,r.sha256)))
    return edition
  }
  async function activate(edition,expectedRevision){
    const {db,bucket}=await bindings()
    if(!/^[a-f0-9]{64}$/.test(edition)||!Number.isSafeInteger(expectedRevision)||expectedRevision<0)throw Error('Invalid activation.')
    const {results}=await db.prepare('SELECT path,type,bytes,sha256 FROM fw_media_entries WHERE edition=? ORDER BY path').bind(edition).all()
    if(!results.length||await mediaEditionId(results)!==edition)throw Error('Incomplete or altered media edition.')
    for(const r of results)await verifiedBytes(bucket,canonicalRecord(r))
    const row=await db.prepare('INSERT INTO fw_media_publications(revision,edition) SELECT ?,? WHERE (SELECT COALESCE(MAX(revision),0) FROM fw_media_publications)=?')
      .bind(expectedRevision+1,edition,expectedRevision).run()
    if(row.meta.changes!==1)throw Error('Media revision changed. Refresh before activating.')
    return expectedRevision+1
  }
  return {stage,activate}
}

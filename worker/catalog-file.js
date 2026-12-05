// Called by the existing authenticated developer branch for a curated original only.
async function originalModel(entry,headers){
  const [type,body,,length,digest,ranges]=entry
  try{
    if(type!=='model/gltf-binary'||!Number.isSafeInteger(length)||length<32||length>384*1024||
      typeof body!=='string'||body.length>540000||!/^[a-f0-9]{64}$/.test(digest)||
      !Array.isArray(ranges)||!ranges.length||ranges.length%2||ranges.length>32)throw Error()
    const zipped=Uint8Array.from(atob(body),c=>c.charCodeAt(0))
    const reader=new Blob([zipped]).stream().pipeThrough(new DecompressionStream('gzip')).getReader()
    const bytes=new Uint8Array(length)
    let offset=0
    while(true){
      const {value,done}=await reader.read()
      if(done)break
      if(value.length>length-offset){await reader.cancel();throw Error()}
      bytes.set(value,offset);offset+=value.length
    }
    if(offset!==length)throw Error()
    const data=new DataView(bytes.buffer)
    let end=0
    for(let range=0;range<ranges.length;range+=2){
      const start=ranges[range],count=ranges[range+1]
      if(!Number.isSafeInteger(start)||start<end||start%2||!Number.isSafeInteger(count)||count<1||count>(length-start)/2)throw Error()
      end=start+2*count
      for(let at=start+2;at<end;at+=2)data.setUint16(at,data.getUint16(at,true)+data.getUint16(at-2,true),true)
    }
    const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
    if(Array.from(hash,byte=>byte.toString(16).padStart(2,'0')).join('')!==digest)throw Error()
    return new Response(bytes,{headers:{...headers,'Content-Type':type,'X-Frame-Options':'DENY'}})
  }catch{return Response.json({error:'Catalog artwork unavailable.'},{status:503,headers})}
}
export function catalogFile(entry,headers){
  const [type,body,encoding]=entry
  if(encoding==='index-delta-gzip')return originalModel(entry,headers)
  if(encoding==='gzip'){
    const bytes=Uint8Array.from(atob(body),c=>c.charCodeAt(0))
    return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')),{headers:{...headers,'Content-Type':type,'X-Frame-Options':'DENY'}})
  }
  if(encoding!==undefined)return Response.json({error:'Catalog artwork unavailable.'},{status:503,headers})
  const binary=type==='image/png'||type==='model/gltf-binary'
  return new Response(binary?Uint8Array.from(atob(body),c=>c.charCodeAt(0)):body,{headers:{...headers,'Content-Type':type,'X-Frame-Options':'DENY'}})
}

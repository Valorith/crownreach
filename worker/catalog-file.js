import {marks} from '../world/item-marks.js'
// Reconstruct only the requested private GLB. All offsets are relative to its
// own stream; earlier models and any shared dictionary are never required.
function restoreCoordinates(packed,length,spans){
  if(!Array.isArray(spans)||!spans.length||spans.length%2||spans.length>64)throw Error()
  const bytes=new Uint8Array(length)
  const input=new DataView(packed.buffer,packed.byteOffset,packed.byteLength)
  let source=0,target=0
  for(let r=0;r<spans.length;r+=2){
    const start=spans[r],count=spans[r+1]
    if(!Number.isSafeInteger(start)||start<target||start%4||
      !Number.isSafeInteger(count)||count<1||count>(length-start)/12)throw Error()
    const prefix=start-target
    if(prefix>packed.length-source)throw Error()
    bytes.set(packed.subarray(source,source+prefix),target)
    source+=prefix
    for(let axis=0;axis<3;axis++){
      const words=input.getUint32(source,true)
      source+=4
      if(!words||words>count||words*4+2*count>packed.length-source)throw Error()
      const refs=source+words*4
      let literal=0
      for(let i=0;i<count;i++){
        const distance=packed[refs+i]+256*packed[refs+count+i]
        const at=start+12*i+4*axis
        if(distance>i)throw Error()
        if(distance){
          const previous=at-12*distance
          for(let p=0;p<4;p++)bytes[at+p]=bytes[previous+p]
        }else{
          if(literal>=words)throw Error()
          for(let p=0;p<4;p++)bytes[at+p]=packed[source+p*words+literal]
          literal++
        }
      }
      if(literal!==words)throw Error()
      source=refs+2*count
    }
    target=start+12*count
  }
  if(packed.length-source!==length-target)throw Error()
  bytes.set(packed.subarray(source),target)
  return bytes
}
// The curated profile has exactly one UTF-8 JSON chunk and one BIN chunk.
function writeGlbHeader(bytes,jsonChunk){
  if(typeof jsonChunk!=='string'||!jsonChunk.length||jsonChunk.length>65536)throw Error()
  const {read,written}=new TextEncoder().encodeInto(jsonChunk,bytes.subarray(20,Math.min(20+65536,bytes.length-8)))
  if(read!==jsonChunk.length||written%4)throw Error()
  const data=new DataView(bytes.buffer)
  data.setUint32(0,0x46546c67,true)
  data.setUint32(4,2,true)
  data.setUint32(8,bytes.length,true)
  data.setUint32(12,written,true)
  data.setUint32(16,0x4e4f534a,true)
  data.setUint32(20+written,bytes.length-written-28,true)
  data.setUint32(24+written,0x004e4942,true)
  return written+28
}
// Called by the existing authenticated developer branch for a curated original only.
async function originalModel(entry,headers,pages){
  const [type,key,encoding,length,digest,ranges,spans]=entry
  const layered=encoding==='vertex-layers-gzip',paged=layered||encoding==='vertex-page-gzip'
  const body=paged&&Number.isSafeInteger(key)&&key>=0&&pages&&Object.hasOwn(pages,key)?pages[key]:key
  try{
    if(type!=='model/gltf-binary'||!Number.isSafeInteger(length)||length<32||length>384*1024||
      typeof body!=='string'||body.length>540000||!/^[a-f0-9]{64}$/.test(digest)||
      !Array.isArray(ranges)||!ranges.length||ranges.length%2||ranges.length>32)throw Error()
    let bytes=new Uint8Array(length)
    const split=paged||encoding==='vertex-body-gzip'
    let offset=split?writeGlbHeader(bytes,entry[7]):0
    if(split&&!Array.isArray(spans))throw Error()
    const [start,span,total]=paged?entry.slice(8):[]
    const slices=layered?start:[start,span]
    if(paged){
      if(!Number.isSafeInteger(key)||key<0||!Number.isSafeInteger(total)||total<=0||total>131072||
        !Number.isSafeInteger(span)||span<=0||span>length-offset||body.length>180000||
        !Array.isArray(slices)||!slices.length||slices.length>6||slices.length%2)throw Error()
      let end=0,sum=0
      for(let i=0;i<slices.length;i+=2){
        const pos=slices[i],count=slices[i+1]
        if(!Number.isSafeInteger(pos)||pos<end||!Number.isSafeInteger(count)||count<=0||count>total-pos)throw Error()
        end=pos+count;sum+=count
      }
      if(sum!==span)throw Error()
    }
    const binary=atob(body),zipped=new Uint8Array(binary.length)
    for(let i=0;i<binary.length;i++)zipped[i]=binary.charCodeAt(i)
    const reader=new Blob([zipped]).stream().pipeThrough(new DecompressionStream('gzip')).getReader()
    let received=0
    while(true){
      const {value,done}=await reader.read()
      if(done)break
      if(paged){
        const next=received+value.length
        if(next>total){await reader.cancel();throw Error()}
        for(let i=0;i<slices.length;i+=2){
          const from=Math.max(received,slices[i]),to=Math.min(next,slices[i]+slices[i+1])
          if(to>from){
            bytes.set(value.subarray(from-received,to-received),offset)
            offset+=to-from
          }
        }
        received=next
      }else{
        if(value.length>length-offset){await reader.cancel();throw Error()}
        bytes.set(value,offset);offset+=value.length
      }
    }
    if(paged&&received!==total)throw Error()
    if(encoding==='vertex-reuse-gzip'||(split&&spans.length))bytes=restoreCoordinates(bytes.subarray(0,offset),length,spans)
    else if(offset!==length)throw Error()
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
export function catalogFile(entry,headers,env,path,pages){
  const [type,body,encoding]=entry
  if(encoding==='vertex-layers-gzip'||encoding==='vertex-page-gzip'||encoding==='index-delta-gzip'||encoding==='vertex-reuse-gzip'||encoding==='vertex-body-gzip')return originalModel(entry,headers,pages)
  if(encoding==='registered-svg'){
    if(type!=='image/svg+xml'||!Object.hasOwn(marks,body)||typeof entry[3]!=='string')
      return Response.json({error:'Catalog artwork unavailable.'},{status:503,headers})
    return new Response(entry[3]+marks[body].art+'</svg>\n',{headers:{...headers,'Content-Type':type,'X-Frame-Options':'DENY'}})
  }
  if(encoding==='gzip'){
    const bytes=Uint8Array.from(atob(body),c=>c.charCodeAt(0))
    return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')),{headers:{...headers,'Content-Type':type,'X-Frame-Options':'DENY'}})
  }
  if(encoding!==undefined)return Response.json({error:'Catalog artwork unavailable.'},{status:503,headers})
  const binary=type==='image/png'||type==='model/gltf-binary'
  return new Response(binary?Uint8Array.from(atob(body),c=>c.charCodeAt(0)):body,{headers:{...headers,'Content-Type':type,'X-Frame-Options':'DENY'}})
}

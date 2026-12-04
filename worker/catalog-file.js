export function catalogFile(entry,headers){
  const [type,body,encoding]=entry
  if(encoding==='gzip'){
    const bytes=Uint8Array.from(atob(body),c=>c.charCodeAt(0))
    return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')),{headers:{...headers,'Content-Type':type,'X-Frame-Options':'DENY'}})
  }
  const binary=type==='image/png'||type==='model/gltf-binary'
  return new Response(binary?Uint8Array.from(atob(body),c=>c.charCodeAt(0)):body,{headers:{...headers,'Content-Type':type,'X-Frame-Options':'DENY'}})
}

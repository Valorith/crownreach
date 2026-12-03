import {ChartError} from './charter-repository.mjs'

export async function orderBody(request){
  const reader=request.body?.getReader()
  if(!reader)throw new ChartError(400,'Missing order.')
  const decoder=new TextDecoder()
  let size=0,body=''
  for(;;){
    const {value,done}=await reader.read()
    if(done)break
    size+=value.length
    if(size>2048){await reader.cancel();throw new ChartError(413,'Order is too large.')}
    body+=decoder.decode(value,{stream:true})
  }
  try{
    const input=JSON.parse(body+decoder.decode())
    if(!input || typeof input!=='object' || Array.isArray(input))throw Error()
    return input
  }catch{throw new ChartError(400,'Send a JSON order object.')}
}

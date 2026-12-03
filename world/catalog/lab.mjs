import {readFile} from 'node:fs/promises'
import {createInterface} from 'node:readline'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {createReliefCoast} from '../engine.mjs'
import {serve} from '../server.mjs'
import {openDesk} from './local-desk.mjs'
const dir=path.dirname(fileURLToPath(import.meta.url))
export async function startLab({directory,name='first-coast',port=4198,now,tideSeconds=30}){
  if(!/^[a-z][a-z0-9-]{0,31}$/.test(name))throw Error('Use a short lowercase playtest world name.')
  const desk=await openDesk(directory)
  async function route(context){
    if(context.req.method==='GET'&&context.req.url==='/'){
      context.res.setHeader('X-Frame-Options','DENY');context.res.setHeader('Referrer-Policy','no-referrer')
      const template=await readFile(path.join(dir,'../chart.html'),'utf8')
      context.send(200,desk.decorate(template,context.known()?context.token:null),'text/html');return true
    }
    return desk.route(context)
  }
  try{
    const server=await serve({file:path.join(directory,'lab-'+name+'.sqlite'),regions:'play',port,now,tideSeconds,trialCookie:true,trialName:name,localRoute:route,
      initial:time=>({...createReliefCoast(time),itemEdition:desk.snapshot()})})
    return {url:server.url,approve:desk.approve,close:async()=>{try{await server.close()}finally{desk.close()}}}
  }catch(e){desk.close();throw e}
}
if(path.resolve(process.argv[1]??'')===fileURLToPath(import.meta.url)){
  const name=process.argv.slice(2)[0]??'first-coast'
  const host=await startLab({directory:path.resolve(dir,'../../.crownreach/catalog-lab'),name})
  console.log('World: '+host.url+'   Register access: '+host.url+'/catalog/access')
  console.log('Type approve followed by the request number shown in your own browser. Type stop to finish.')
  const lines=createInterface({input:process.stdin,output:process.stdout})
  lines.on('line',line=>{if(line==='stop')lines.close();else console.log(host.approve(line.match(/^approve ([a-f0-9]{8})$/)?.[1])?'Browser approved.':'No matching request.')})
  lines.on('close',()=>void host.close())
}

import {fileURLToPath} from 'node:url'
import path from 'node:path'
import {serve} from './server.mjs'
import {createReliefCoast,found,setOrders,tick} from './engine.mjs'
import {openAtlas} from './regional-trade.mjs'

export const trialTide=45000

function preparedCoast(now){
  const start=now-3*trialTide
  const w=createReliefCoast(start)
  w.tideLength=trialTide;w.due=start+trialTide
  openAtlas(w)
  const carrier=found(w,'Crownleaf Ropehands',undefined,'merchant')
  const file=order=>setOrders(w,carrier,{tide:w.tide,policy:'harvest',order})
  file({type:'braid',region:'rainward',site:'loom',pattern:'quick'})
  tick(w)
  file({type:'braid-ship',region:'rainward',course:'chute'})
  tick(w);tick(w)
  if(w.tide!==7||w.interregions.jungle.rack!==1)throw Error('The trial carrier failed to deliver the opening hawser.')
  return w
}
export const openPlaytest=()=>serve({regions:'play',port:0,file:':memory:',initial:preparedCoast,trialCookie:true})

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const game=await openPlaytest()
  console.log('Crownreach playtest: '+game.url)
  console.log('Open that address in two separate browser profiles. Tide 7 is open for 45 seconds. Each new tide also lasts 45 seconds.')
  console.log('Close and reopen the same profile to return. Ctrl+C ends this in-memory world. Run the command again for a fresh start.')
  let closing=false
  async function stop(){if(!closing){closing=true;await game.close()}}
  process.once('SIGINT',stop);process.once('SIGTERM',stop)
}

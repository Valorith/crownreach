import {createReliefCoast, chart, tick, found, shiftMooring, setOrders} from './engine.mjs'
import {openAtlas} from './regional-trade.mjs'
import {checkpoint, homecoming, nextMoves, needsReturnReport} from './homecoming.mjs'

const minute=60_000
let opening
function database(){
  if(!opening) opening=new Promise((resolve,reject)=>{
    const request=indexedDB.open('crownreach-solo-soundings',1)
    request.onupgradeneeded=()=>request.result.createObjectStore('voyages')
    request.onsuccess=()=>{const db=request.result;db.onversionchange=()=>{db.close();opening=undefined};resolve(db)}
    request.onerror=()=>{opening=undefined;reject(Error('Browser storage is unavailable. Allow site storage to save a solo voyage.'))}
  })
  return opening
}
function start(time){
  const world=createReliefCoast(time)
  openAtlas(world)
  world.tideLength=minute
  world.due=time+minute
  return {format:1,world,seat:-1,mark:null,history:[]}
}
function captain(save,seen,visit){
  const view=chart(save.world,save.seat)
  if(!view.me)return view
  const previous=save.mark
  if(seen||!previous||(visit&&view.tide-previous.tide===1&&!needsReturnReport(view,previous)))save.mark=checkpoint(view)
  const brief=needsReturnReport(view,save.mark)?homecoming(view,save.mark,save.history.filter(row=>row.tide>save.mark.tide)):null
  return {...view,homecoming:brief,nextMoves:nextMoves(view,brief)}
}
function issue(save,path,input){
  const w=save.world
  if(path==='/found'){
    if(save.seat<0)save.seat=found(w,input.name,input.mooring,input.path)
    else if(w.kingdoms[save.seat].name!==String(input.name??'').trim())throw Error('This browser already holds a charter.')
  }else{
    if(save.seat<0||input.tide!==w.tide)throw Error('Refresh your charter before filing this order.')
    if(path==='/orders')setOrders(w,save.seat,input)
    else if(path==='/moor')shiftMooring(w,save.seat,input.home,input.tide)
    else if(path!=='/ack')throw Error('Unknown chart action.')
  }
}
// IndexedDB serializes these transactions across tabs. Publish the view only once the write commits.
// Browser-local practice has no shared-world connection.
export const connection=null
export async function call(path,input){
  const db=await database()
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('voyages','readwrite')
    const slots=tx.objectStore('voyages'),read=slots.get('coast')
    let view,failure
    tx.oncomplete=()=>resolve(view)
    tx.onabort=()=>reject(failure||tx.error||Error('Your browser could not save the voyage.'))
    read.onsuccess=()=>{
      try{
        const time=Date.now(),save=read.result??start(time),w=save.world
        if(save.format!==1||w?.version!==1)throw Error('This saved voyage needs another chart version. Your save has been kept.')
        let advanced=0
        while(w.due<=time&&advanced<24){
          tick(w);save.history.push(w.journal.at(-1));advanced++
        }
        if(advanced)save.history=save.history.slice(-32)
        const mark=save.mark
        if(w.due<=time){
          if(input)throw Error('Missed tides are settling. Refresh the chart before filing.')
          view={settling:true,tide:w.tide}
        }else{
          if(input)issue(save,path,input)
          view=captain(save,Boolean(input),path==='/state?visit=1')
        }
        if(!read.result||advanced||input||save.mark!==mark)slots.put(save,'coast')
      }catch(error){failure=error;tx.abort()}
    }
  })
}

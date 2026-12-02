import {ochre,arrival} from './regional-catalog.js'
import {whiteReach} from './winter-catalog.js'
import {rainward} from './jungle-catalog.js'

const routes={ochre,white:whiteReach,rainward}
const goods={ochre:'Rose salt',white:'Rimepine pitch',rainward:'Raincord'}

// Only settled personal freight has a position. An unsealed or rival order never draws a route.
export function chartShipment(v){
  if(!v?.me)return null
  const trade=v.interregions?.own,load=trade?.cargo
  if(load){
    const cfg=routes[load.region],route=cfg?.courses[load.course]
    if(!route)return null
    const end=route.stops.at(-1),remaining=route.stops.slice(load.step)
    const eta=cfg.weather?arrival(cfg,load.course,load.step,v.tide+1,load.at==='market'?null:v.interregions.regions.find(r=>r.id==='ochre')?.towpath):{tide:v.tide+remaining.length,held:0}
    let warning=null
    if(eta.towpath)warning={site:end,text:'Towpath out · reopens T'+eta.tide}
    else if(eta.held){
      const stop=remaining.find((_,i)=>route.hazards[load.step+i])
      warning={site:stop,text:(cfg===ochre?'Dust':'Broken ice')+' · '+eta.held+(eta.held===1?' tide':' tides')}
    }else if(cfg===ochre&&trade.receipt?.result==='waiting'&&trade.receipt.tide===v.tide){
      warning={site:end,text:{yard:'Salt yard full',purse:'Buyer short of credit',account:'Draw your balance'}[trade.receipt.reason]??'Awaiting sale'}
    }
    return {load,at:load.at,end,name:(cfg.nodes[end]??whiteReach.nodes[end]??ochre.nodes[end]).name,good:v.interregions.itemEdition?.items[load.good]?.label??goods[load.region],arrival:eta.tide,warning,
      timing:warning?.site===end&&!eta.towpath?'Awaiting sale':'ETA T'+eta.tide}
  }
  const packet=v.relief?.cargo
  if(!packet)return null
  const held=packet.legs.find(l=>l.wait)
  const warning=packet.barred?{site:packet.port,text:'Blockaded landing'}:
    held?{site:held.washout?58:held.from,works:Boolean(held.washout),text:(held.washout?'Ferry closed':'Swell')+' · '+held.wait+(held.wait===1?' tide':' tides')}:null
  return {load:packet,at:packet.at,end:packet.port,good:'Relief packet',arrival:packet.arrival,
    timing:'ETA T'+packet.arrival,warning}
}

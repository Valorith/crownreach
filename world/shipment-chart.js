import {ochre,arrival} from './regional-catalog.js'
import {whiteReach} from './winter-catalog.js'
import {rainward} from './jungle-catalog.js'

const routes={ochre,white:whiteReach,rainward}
const goods={ochre:'Rose salt',white:'Rimepine pitch',rainward:'Raincord'}

// A harvest window is public. It does not reserve the resulting lot for a captain.
export function fennecRack(m,tide){
  const count=m?.supply?.fennec
  if(!Number.isInteger(count)||!Number.isInteger(tide))return null
  const pan=ochre.nodes.fennec
  const next=tide+pan.restock-((tide-pan.phase+pan.restock)%pan.restock)
  const harvest=count===0&&(!m.offers||m.offers.fennec?.good==='salt')?'Pan harvest T'+next:''
  return {count,harvest,label:count?count+(count===1?' lot ready':' lots ready'):'Rack empty'+(harvest?' · '+harvest:'')}
}

export const passageCuts={open:'M4 12h14m-6-6 7 6-7 6',held:'M5 3h14M5 21h14M7 4c0 5 2 5 5 8-3 3-5 3-5 8m10-16c0 5-2 5-5 8 3 3 5 3 5 8',closed:'M5 4v16m14-16v16M3 9h18M3 15h18'}

// Passage reports use public crossing forecasts and the posted net-boat offer only.
export function passageSignal(atlas,site){
  if(site==='bend'){
    const offer=atlas?.jungle?.seine
    const reading={
      open:['open','Net open','Marsh net boat accepting one coil.'],
      booked:['closed','Net booked','Marsh net boat already booked. The Alder ferries still run.'],
      drying:['closed','Net drying','The Marsh frame is drying a net. The Alder ferries still run.'],
      unfunded:['closed','No fare','The Marsh net boat has no funded fare. The Alder ferries still run.']
    }[offer]
    return reading&&{state:reading[0],label:reading[1],reason:reading[2]}
  }
  const ice=site==='gate'
  const courses=ice?atlas?.winter?.courses:atlas?.regions?.find(r=>r.id==='ochre')?.courses
  const route=ice?courses?.runners:courses?.ridge
  if(!route)return
  const name=ice?'sled':'ridge cart'
  const condition=route.held?'Next '+name+' waits '+route.held+(route.held===1?' tide':' tides')+' for '+(ice?'firm ice.':'the dust to clear.'):'Next '+name+' crosses on schedule.'
  const report={state:route.held?'held':'open',label:route.held?(ice?'Ice':'Dust')+' +'+route.held:ice?'Sled clear':'Pass clear',condition,reason:condition}
  const alternate=ice?courses.cutter:courses.barge
  if(Number.isInteger(route.tide)&&Number.isInteger(alternate?.tide)){
    const destination=ice?whiteReach.nodes.loft.name:ochre.nodes.market.name
    report.reason+=' '+destination+' ETA · '+(ice?'sled':'ridge')+' T'+route.tide+' / '+(ice?'cutter':'barge')+' T'+alternate.tide+'.'
  }
  return report
}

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

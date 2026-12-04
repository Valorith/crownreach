// IDs on the left are durable. Model entries correspond to the original procedural builders.
import {markIds} from '../item-marks.js'
export const icons=markIds
export const models={
  'hoisted-salt':{kind:'goods',name:'Salt sling',builder:'coast-mesh.js#hoistedSalt'},
  'pitch-sledge':{kind:'goods',name:'Laden pitch sledge',builder:'winter-mesh.js#winterCarrier'},
  'coil-carrier':{kind:'goods',name:'Hawser carrier',builder:'jungle-mesh.js#coilCarrier'},
  'sail-rack':{kind:'structure',name:'Sailmaker’s trestles',builder:'coast-mesh.js#reedbank',ward:1,style:'sail'},
  'sail-hall':{kind:'structure',name:'Canvas drying hall',builder:'coast-mesh.js#reedbank',ward:2,style:'sail'},
  'estate-granary':{kind:'structure',name:'Staddle-stone granary',builder:'coast-mesh.js#estateGranary'},
  'estate-packet-mill':{kind:'structure',name:'Parish packet mill',builder:'coast-mesh.js#estateGranary',fitting:'packet-mill'},
  'reedbank-floor':{kind:'structure',name:'Amber drying floor',builder:'coast-mesh.js#reedbank',ward:1},
  'reedbank-loft':{kind:'structure',name:'Roofed salt loft',builder:'coast-mesh.js#reedbank',ward:2}
}
export const seeds=[
  {id:'salt',label:'Rose salt',icon:'stock',type:'goods',unit:'load',model:'hoisted-salt',loadCost:2},
  {id:'pitch',label:'Rimepine pitch',icon:'resin',type:'goods',unit:'keg',model:'pitch-sledge'},
  {id:'raincord',label:'Crownleaf hawser',icon:'coil',type:'goods',unit:'coil',model:'coil-carrier'},
  {id:'granary',label:'Estate granary',icon:'granary',type:'structure',footprint:1,stages:['estate-granary','estate-packet-mill']},
  {id:'reedbank-rack',label:'Reedbank salt works',icon:'saltLoft',type:'structure',footprint:1,stages:['reedbank-floor','reedbank-loft']}
]
export function validate(item,library={icons,models}){
  if(!item||typeof item!=='object'||Array.isArray(item))throw Error('Choose an item definition.')
  const {id,type,label,icon}=item
  if(typeof id!=='string'||!/^([a-z][a-z0-9]*)(-[a-z0-9]+)*$/.test(id)||id.length>40||id in Object.prototype)throw Error('Use a permanent lowercase ID up to 40 characters.')
  if(typeof label!=='string'||label!==label.trim()||label.length<2||label.length>42||/[\x00-\x1f<>]/.test(label))throw Error('Use a label of 2–42 printable characters.')
  if(!library.icons.includes(icon))throw Error('Choose a library icon.')
  const builtin=seeds.find(s=>s.id===id)
  if(builtin&&type!==builtin.type)throw Error('This ID is bound to a different item type.')
  const fields=['id','label','icon','type']
  if(type==='goods'){
    fields.push('unit','model')
    if(!['load','keg','coil','crate'].includes(item.unit))throw Error('Choose a supported cargo unit.')
    if(item.model!==null&&(typeof item.model!=='string'||library.models[item.model]?.kind!=='goods'))throw Error('Choose a cargo model or icon only.')
    if(builtin&&item.model!==builtin.model)throw Error('This cargo uses its authored transport model.')
    if(!builtin&&item.trade!==undefined){
      fields.push('trade')
      const t=item.trade
      if(!t||typeof t!=='object'||Object.keys(t).length!==4||t.pattern!=='ochre-cure'||!['rose','fennec'].includes(t.supplier)||t.outlet!=='market')throw Error('Choose an Ochre supplier, the curing freight pattern and Galehaven Smokehouse.')
      if(item.unit!=='load'||item.model!=='hoisted-salt')throw Error('Curing freight travels as a load in the salt sling.')
      if(!Number.isInteger(t.bidLimit)||t.bidLimit<2||t.bidLimit>5)throw Error('The smokehouse bid ceiling must be 2–5 credits.')
    }
    if(id==='salt'){
      fields.push('loadCost')
      if(!Number.isInteger(item.loadCost)||item.loadCost<1||item.loadCost>3)throw Error('Salt loading costs 1–3 provisions.')
    }
  }else if(type==='structure'){
    fields.push('stages','footprint')
    if(item.footprint!==1)throw Error('The available buildings occupy one playable tile.')
    if(!Array.isArray(item.stages)||!item.stages.length)throw Error('Choose a built model for the first stage.')
    if(item.stages.length>2)throw Error('Choose a built model and at most one upgrade model.')
    for(const [index,key] of item.stages.entries()){
      if(typeof key!=='string'||!Object.hasOwn(models,key)||models[key].kind!=='structure')
        throw Error('Choose a registered structure model for the '+(index?'upgrade':'built')+' stage.')
    }
    if(item.stages[1]===item.stages[0])throw Error('Choose a different model for the upgrade, or select Single stage.')
    if(!builtin&&item.site!==undefined){
      fields.push('site')
      if(item.site!=='reedbank-public-rack')throw Error('Choose a registered building site.')
      if(item.stages[0]!=='sail-rack'||item.stages[1]!=='sail-hall')throw Error('This parcel requires the sail trestles and canvas hall in that order.')
    }
    const originalGranary=id==='granary'&&item.stages.length===1&&item.stages[0]==='estate-granary'
    if(builtin&&!originalGranary&&JSON.stringify(item.stages)!==JSON.stringify(builtin.stages))throw Error('This site requires its existing construction models in stage order.')
  }else throw Error('Choose goods or structure.')
  if(Object.keys(item).some(k=>!fields.includes(k)))throw Error('Unexpected field for this definition.')
  return item
}

import {wellBlueprint,wellCost,nextLiftWindow} from './regional-catalog.js'
import {whiteReach,leePassage} from './winter-catalog.js'
import {rainward,braidOrders,braidDates,sedgePlans,sedgeCost,canFitSedge,portageLimit,shellStairDry} from './jungle-catalog.js'

const quantity=(count,unit)=>count+' '+unit+(count===1?'':'s')
export function loftPitchUse(winter){
  return 'Stock 1 keg for net dressing · '+quantity(winter.nets,'net')+' on hand'
}
export function bookingTerms(v,cmd){
  const a=v?.interregions,k=v?.me
  if(!a||!k||v.settling)return null
  const own=a.own,cut=v.tide+1,occupied=Boolean(own?.cargo||k.cargo)
  const paper=(id,mark,name,route,stock,result,cost,available)=>({
    tide:v.tide,prior:k.order??null,policy:k.policy,id,mark:a.itemEdition?.items[id]?.icon??mark,
    name:a.itemEdition?.items[id]?.label??name,route,stock,result,cost,available:Boolean(available)
  })
  if(cmd.type==='well-build'){
    const m=a.regions.find(r=>r.id==='ochre'),plan=wellBlueprint(m,cmd.plan)
    if(!plan)return null
    return paper('works/tamarisk/'+cmd.plan,plan.mark,plan.name,'Tamarisk Well · public works',
      m.wellWorks?'One shed bay · shares the existing reserve':(a.winter?.panLift?.wellCart?'One reserve for Fennec harvest or lifted salt':'Store one overflow Fennec harvest'),plan.effect+' Open to all captains.',
      wellCost+' stores · permanent choice',k.stores>=wellCost&&!occupied)
  }
  if(cmd.type==='winter-transfer'){
    const passage=leePassage(a.winter,own?.cargo,v.tide)
    if(!passage)return null
    return paper('pitch','resin','Rimepine pitch','Lee cutter → Marsh Net Loft · T'+passage.cutter,
      '1 keg aboard · '+(a.winter.hard?'breakup T'+a.winter.changes:'Blue Gate closed'),'Cutter +'+passage.transfer+' cr · keep sled for +'+passage.keep+' cr at T'+passage.sled,
      '1 order · no provision refund',true)
  }
  if(cmd.type==='winter-run'){
    const m=a.winter,c=whiteReach.courses[cmd.course],from=whiteReach.nodes[cmd.source]
    if(!m||from?.role!=='producer'||!c)return null
    if(cmd.course==='pans'){
      const lift=m.panLift,stock=m.stock[cmd.source]
      if(!lift)return null
      const yard=a.regions?.find(r=>r.id==='ochre')
      let room='one public lift'
      if(lift.wellCart&&yard){
        const well=yard.wellWorks
        const reserve=!well?'well unbuilt':well.held||lift.cartDue?'reserve full':'reserve empty'
        room='rack '+yard.supply.fennec+'/2 · '+reserve
      }
      const effect=lift.wellCart?'one extra salt lot · first clear lift T'+nextLiftWindow(m.courses.pans.tide)+'. Full rack → empty Tamarisk reserve.':'line the lift for one extra salt lot at a clear rack vacancy'
      return paper('pitch','resin','Rimepine pitch','Ochre packet → Fennec · T'+m.courses.pans.tide,
        quantity(stock,'keg')+' · '+room,'+2 credits · '+effect,
        'Crew berth · no stores',!occupied&&stock>0&&lift.offer==='open'&&(own?.credit??0)+c.fee<=8)
    }
    const eta=m.courses[cmd.course],fee=c.fee+(m.catchShare??0),stock=m.stock[cmd.source]
    const route=c.name+' → Marsh Net Loft · T'+eta.tide
    const supply=quantity(stock,'keg')+' · '+quantity(m.berths,'berth')+' shared'
    const crossing=cmd.course==='cutter'?'Lee passage':eta.held?'Ice wait +'+eta.held:'Firm crossing'
    return paper('pitch','resin','Rimepine pitch',route,supply,crossing+' · +'+quantity(fee,'credit')+' · '+loftPitchUse(m),
      c.provisions?quantity(c.provisions,'store'):'Crew berth · no stores',
      !occupied&&stock>0&&m.berths>0&&m.purse>=c.fee&&k.stores>=c.provisions&&(own?.credit??0)+fee<=8)
  }
  const m=a.jungle
  if(!m)return null
  if(cmd.type==='timber'&&cmd.rig===true){
    const f=v.freshet
    if(!f||cmd.crest!==f.crest)return null
    return paper('raincord','coil','Crownleaf hawser','Twin lift · Alder ferry',
      m.rack+' on public rack · if one load remains, 2 stores and the hawser stays',
      'Supply and relief cross T'+f.earliest+' instead of T'+f.opens+' · no pay',
      (f.price+1)+' stores + 1 public hawser',f.canFile&&f.rigReady&&k.stores>=f.price+1)
  }
  if(cmd.type==='sedge-fit'){
    const plan=sedgePlans[cmd.plan]
    if(!plan||m.sedgeFit===undefined)return null
    return paper('works/sedge/'+cmd.plan,plan.mark,plan.name,'One permanent plot · Sedge House',
      quantity(m.fiber.plait,'local bast bundle'),plan.effect+' for all captains.',
      quantity(sedgeCost.stores,'store')+' + '+quantity(sedgeCost.bast,'bast'),canFitSedge(m,k.stores))
  }
  if(cmd.type==='braid'){
    const spec=braidOrders[cmd.pattern],site=rainward.nodes[cmd.site]
    if(!spec||site?.role!=='loom')return null
    const dates=braidDates(cmd.site,cmd.pattern,m.sedgeFit,cut)
    return paper('raincord','coil','Crownleaf hawser',spec.name+' · '+site.name,
      quantity(m.fiber[cmd.site],'bast bundle'),quantity(spec.coils,'coil')+' ready T'+dates.ready+(cmd.site==='plait'&&m.sedgeFit==='loft'?' · collect by T'+dates.expires:''),
      quantity(spec.cost,'store')+' + '+quantity(spec.coils,'local bast bundle'),!own?.braid&&m.available[cmd.site]&&m.fiber[cmd.site]>=spec.coils&&k.stores>=spec.cost)
  }
  const j=own?.braid,c=rainward.courses[cmd.course]
  if(cmd.type!=='braid-ship'||!j||!c)return null
  const net=cmd.course==='seine',carry=cmd.course==='carry',n=j.coils
  const open=net?n===1&&m.seine==='open'&&own.credit<8:
    m.space>=n&&own.credit+2*n<=8&&(cmd.course!=='chute'||m.chute)&&(!carry||!portageLimit(j,m.chute,k.stores,m.shellStair?shellStairDry(cut):null))
  const outlet=net?'Marsh':'Alder',pay=net?1:2*n,arrival=cut+c.stops.length
  const quote=paper('raincord','coil','Crownleaf hawser',(carry&&j.site==='plait'?'Shell Stair':c.name)+' → '+outlet+' · T'+arrival,
    quantity(n,'coil')+' · '+(net?(m.seine==='open'?'frame open':'frame unavailable'):quantity(m.space,'rack space')),
    (net?'1 fishing net':quantity(n,'ferry hawser'))+' · +'+quantity(pay,'credit'),carry?'1 store for carrier':'No stores',
    open&&!occupied&&j.ready<=cut&&j.expires>=cut)
  return {...quote,outlet,arrival}
}

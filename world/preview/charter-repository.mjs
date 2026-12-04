import {createReliefCoast,found,chart,setOrders,shiftMooring,tick} from '../engine.mjs'
import {regionalExtension} from '../regional-trade.mjs'
import {checkpoint,homecoming,nextMoves,needsReturnReport} from '../homecoming.mjs'

export class ChartError extends Error {
  constructor(status,message){super(message);this.status=status}
}
const retryLimit=8

// Table identifiers are supplied only by the two compile-time repositories.
export function charterRepository(tables,validate){
  const revisionGuard=`EXISTS (SELECT 1 FROM ${tables.sea} WHERE id=1 AND revision=?)`

  async function initialize(db,world){
    await validate(db)
    await db.batch([
      db.prepare(`INSERT OR IGNORE INTO ${tables.sea} (id,revision,state) VALUES(1,0,?)`).bind(JSON.stringify(world)),
      ...world.journal.map(e=>db.prepare(`INSERT OR IGNORE INTO ${tables.tides}(tide,record) VALUES(?,?)`).bind(e.tide,JSON.stringify(e)))
    ])
  }

  async function catchUp(db,world,revision,time){
    const writes=[]
    while(world.due<=time && writes.length<24){
      tick(world)
      writes.push(db.prepare(`INSERT INTO ${tables.tides} (tide,record) SELECT ?,? WHERE `+revisionGuard)
        .bind(world.tide,JSON.stringify(world.journal.at(-1)),revision))
    }
    writes.push(db.prepare(`UPDATE ${tables.sea} SET revision=revision+1,state=? WHERE id=1 AND revision=?`)
      .bind(JSON.stringify(world),revision))
    return (await db.batch(writes)).at(-1).meta.changes===1
  }

  function act(world,seat,route,input){
    if(route==='state')return {seat}
    try{
      switch(route){
        case 'found':
          if(seat>=0){
            if(world.kingdoms[seat].name!==String(input.name??'').trim())throw Error('This account already holds a charter.')
            return {seat}
          }
          return {seat:found(world,input.name,input.mooring,input.path),created:true,changed:true}
        case 'orders':
          if(seat<0)throw Error('Found a kingdom to issue orders.')
          setOrders(world,seat,input)
          break
        case 'moor':
          if(seat<0)throw Error('Found a kingdom to move your quay.')
          shiftMooring(world,seat,input.home,input.tide)
          break
        case 'ack':
          if(seat<0 || input.tide!==world.tide)throw Error('Refresh your own chart before logging the return.')
          break
        default: throw Error('Unknown chart action.')
      }
      return {seat,changed:route!=='ack'}
    }catch(error){throw new ChartError(409,error.message)}
  }

  // Read the account's charter and world in one snapshot. All mark, founding and order writes
  // compete with tide writers on the same revision. A lost comparison retries the
  // engine command against the new snapshot; side effects are guarded in the batch.
  async function visit(db,owner,digest,route,input,now,regions=false,newEdition=null){
    for(let attempt=0;attempt<retryLimit;attempt++){
      const row=await db.prepare(`SELECT s.state,s.revision,c.seat,c.checkpoint,c.digest FROM ${tables.sea} s LEFT JOIN ${tables.charters} c ON c.owner=? AND c.digest=? WHERE s.id=1`)
        .bind(owner,digest).first()
      if(!row){
        const world=createReliefCoast(now())
        if(newEdition)world.itemEdition=await newEdition(db)
        await initialize(db,world);continue
      }
      const world=JSON.parse(row.state)
      if(world.version!==1)throw new ChartError(503,'This world requires another rules version.')
      const time=now()
      if(world.due<=time){
        if(!await catchUp(db,world,row.revision,time))continue
        if(world.due<=time){
          if(route==='state')return {status:202,body:{settling:true,tide:world.tide}}
          throw new ChartError(409,'The coast is settling missed tides. Refresh before filing.')
        }
        continue
      }
      if(regions&&regionalExtension(regions)(world)){
        await db.prepare(`UPDATE ${tables.sea} SET state=?,revision=revision+1 WHERE id=1 AND revision=?`).bind(JSON.stringify(world),row.revision).run()
        continue
      }
      const {seat,created,changed}=act(world,row.seat??-1,route,input)
      const view=chart(world,seat)
      if(!view.me)return {status:200,body:view}
      const before=row.checkpoint && JSON.parse(row.checkpoint)
      const remember=changed || route==='ack' || !before || (route==='state' && input.visit && view.tide-before.tide===1 && !needsReturnReport(view,before))
      const mark=remember?checkpoint(view):before
      let report=null
      if(needsReturnReport(view,mark)){
        const log=await db.prepare(`SELECT record FROM ${tables.tides} WHERE tide>? AND tide<=? ORDER BY tide DESC LIMIT 32`)
          .bind(mark.tide,view.tide).all()
        report=homecoming(view,mark,log.results.reverse().map(e=>JSON.parse(e.record)))
      }
      if(remember){
        const save=row.digest
          ? db.prepare(`UPDATE ${tables.charters} SET seat=?,checkpoint=? WHERE digest=? AND owner=? AND `+revisionGuard)
          : db.prepare(`INSERT INTO ${tables.charters}(seat,checkpoint,digest,owner) SELECT ?,?,?,? WHERE `+revisionGuard)
        const writes=[save.bind(seat,JSON.stringify(mark),digest,owner,row.revision)]
        writes.push(changed?db.prepare(`UPDATE ${tables.sea} SET state=?,revision=revision+1 WHERE id=1 AND revision=?`)
          .bind(JSON.stringify(world),row.revision):db.prepare(`UPDATE ${tables.sea} SET revision=revision+1 WHERE id=1 AND revision=?`).bind(row.revision))
        if(now()>=world.due)continue
        if(!(await db.batch(writes)).at(-1).meta.changes)continue
      }
      return {status:created?201:200,body:{...view,homecoming:report,nextMoves:nextMoves(view,report)}}
    }
    throw new ChartError(503,'The tide chart is busy. Refresh and try again.')
  }
  return {initialize,visit,catchUp}
}

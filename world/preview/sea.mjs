import {requireWorldStorage} from './storage-boundary.mjs'
import {charterRepository} from './charter-repository.mjs'
export {ChartError} from './charter-repository.mjs'
const retryLimit=8
const {initialize,visit,catchUp}=charterRepository({sea:'preview_sea',tides:'preview_tides',charters:'preview_charters'},requireWorldStorage)
export {initialize,visit}

// For a separately bound timer. No charter lookup, visitor checkpoint, or initialization.
export async function advanceDue(db,cutoff){
  if(!Number.isSafeInteger(cutoff)||cutoff<0||cutoff>Date.now())throw Error('Invalid clock cutoff.')
  await requireWorldStorage(db)
  for(let attempt=0;attempt<retryLimit;attempt++){
    const row=await db.prepare('SELECT state,revision FROM preview_sea WHERE id=1').first()
    if(!row)throw Error('The scheduled world is missing.')
    const world=JSON.parse(row.state),before=world.tide
    if(world.version!==1)throw Error('Unsupported scheduled world.')
    if(world.due>cutoff)return {ticks:0,tide:before,behind:false}
    if(await catchUp(db,world,row.revision,cutoff))return {ticks:world.tide-before,tide:world.tide,behind:world.due<=cutoff}
  }
  throw Error('The scheduled world is busy.')
}

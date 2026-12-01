import {createHash,randomUUID} from 'node:crypto'
import {actions,FIRST,LAST} from './model.mjs'

// This CLI-side restore accepts an empty fixture database only. Credentials never cross environments.
export async function restoreTerminal(db,backup){
  if(backup?.format!=='soundings-terminal-v1' || typeof backup.document!=='string' ||
      createHash('sha256').update(backup.document).digest('hex')!==backup.sha256)throw Error('Unverified fixture backup.')
  const s=JSON.parse(backup.document)
  if(s.version!==1 || s.world.tide!==LAST || backup.deadline!==s.world.due || !Number.isSafeInteger(backup.revision) ||
     s.receipts.length!==LAST-FIRST || s.receipts.some((r,i)=>r.tide!==FIRST+i+1 || r.cutoff!==s.firstDue+i*s.interval))throw Error('Incomplete or inconsistent tide history.')
  // A preexisting world or permit makes the transactional batch fail, preserving the original database.
  await db.batch([db.prepare('INSERT INTO fixture_clock VALUES(1,?,?,?)').bind(backup.revision,backup.deadline,backup.document),
    ...actions.map(a=>db.prepare('INSERT INTO fixture_clock_permits VALUES(?,?)').bind(a,randomUUID()+randomUUID()))])
  return {sha256:backup.sha256,revision:backup.revision,tides:s.receipts.map(r=>r.tide)}
}

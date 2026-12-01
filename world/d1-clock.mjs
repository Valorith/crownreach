import { createWorld, tick } from './engine.mjs'

// Experimental binding only. These tables are absent from the public Site's migrations.
export async function initializeClock(db, now) {
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS pilot_ocean (id INTEGER PRIMARY KEY, rev INTEGER NOT NULL, state TEXT NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS pilot_tides (tide INTEGER PRIMARY KEY, record TEXT NOT NULL)'),
    db.prepare('INSERT OR IGNORE INTO pilot_ocean VALUES(1,0,?)').bind(JSON.stringify(createWorld(now)))
  ])
}
export async function advanceClock(db, now) {
  // A future order or founding writer must increment this same revision.
  for (let attempt=0;attempt<4;attempt++) {
    const row=await db.prepare('SELECT rev,state FROM pilot_ocean WHERE id=1').first()
    if (!row) throw Error('The pilot world has not been initialized.')
    const state=JSON.parse(row.state)
    if (state.version!==1) throw Error('Unsupported world revision.')
    const statements=[]
    while (state.due<=now && statements.length<24) {
      tick(state)
      statements.push(db.prepare('INSERT INTO pilot_tides SELECT ?,? FROM pilot_ocean WHERE id=1 AND rev=?')
        .bind(state.tide,JSON.stringify(state.journal.at(-1)),row.rev))
    }
    const count=statements.length
    if (!count) return {ticks:0,tide:state.tide,behind:false}
    statements.push(db.prepare('UPDATE pilot_ocean SET rev=rev+1,state=? WHERE id=1 AND rev=?').bind(JSON.stringify(state),row.rev))
    const results=await db.batch(statements)
    if (results.at(-1).meta.changes===1) return {ticks:count,tide:state.tide,behind:state.due<=now}
  }
  throw Error('The world changed during settlement. Retry with the same clock time.')
}

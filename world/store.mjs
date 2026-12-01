import { DatabaseSync } from 'node:sqlite'
import { createHash, randomBytes } from 'node:crypto'
import { createWorld, found, chart, setOrders, tick } from './engine.mjs'

const digest = token => createHash('sha256').update(token).digest('hex')
export function openSea(file, now = Date.now, initial = createWorld) {
  const db = new DatabaseSync(file)
  db.exec(`PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS sea (id INTEGER PRIMARY KEY CHECK(id=1), state TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS charters (digest TEXT PRIMARY KEY, seat INTEGER UNIQUE NOT NULL);
    CREATE TABLE IF NOT EXISTS almanac (tide INTEGER PRIMARY KEY, entry TEXT NOT NULL);`)
  db.exec('BEGIN IMMEDIATE')
  try {
    if (!db.prepare('SELECT id FROM sea WHERE id=1').get()) {
      const world = initial(now())
      db.prepare('INSERT INTO sea VALUES(1,?)').run(JSON.stringify(world))
      const log = db.prepare('INSERT INTO almanac VALUES(?,?)')
      for (const entry of world.journal) log.run(entry.tide,JSON.stringify(entry))
    }
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    db.close()
    throw error
  }
  function change(fn) {
    db.exec('BEGIN IMMEDIATE')
    try {
      const world = JSON.parse(db.prepare('SELECT state FROM sea WHERE id=1').get().state)
      if (world.version !== 1) throw Error('Unsupported world revision.')
      const result = fn(world)
      if (result.changed) db.prepare('UPDATE sea SET state=? WHERE id=1').run(JSON.stringify(world))
      db.exec('COMMIT')
      return result.value
    } catch (err) {
      db.exec('ROLLBACK')
      throw err
    }
  }
  function advance() {
    const time = now()
    return change(world => {
      let ticks = 0
      while (world.due <= time && ticks < 24) {
        tick(world)
        db.prepare('INSERT INTO almanac VALUES(?,?)').run(world.tide, JSON.stringify(world.journal.at(-1)))
        ticks++
      }
      return { changed:ticks > 0, value:{ ticks, tide:world.tide, behind:world.due <= time } }
    })
  }
  function access(token, fn) {
    const advanceResult = advance()
    return change(world => {
      if (advanceResult.behind || world.due <= now()) throw Error('The next tide is settling. Refresh the chart.')
      const seat = token && db.prepare('SELECT seat FROM charters WHERE digest=?').get(digest(token))?.seat
      return fn(world, seat ?? -1)
    })
  }
  return {
    advance,
    read:token => access(token,(w,s) => ({value:chart(w,s)})),
    found:(token,name) => access(token,(w,s) => {
      if (s >= 0) throw Error('This browser already holds a charter.')
      const seat = found(w,name)
      const key = randomBytes(32).toString('hex')
      db.prepare('INSERT INTO charters VALUES(?,?)').run(digest(key),seat)
      return {changed:true,value:{token:key,chart:chart(w,seat)}}
    }),
    order:(token,orders) => access(token,(w,s) => {
      if (s < 0) throw Error('Found a kingdom to issue orders.')
      setOrders(w,s,orders)
      return {changed:true,value:chart(w,s)}
    }),
    history:() => db.prepare('SELECT tide FROM almanac ORDER BY tide').all().map(row => row.tide),
    close:() => db.close()
  }
}

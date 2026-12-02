import { DatabaseSync } from 'node:sqlite'
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { checkpoint, homecoming, nextMoves, needsReturnReport } from './homecoming.mjs'
import { createWorld, found, chart, setOrders, shiftMooring, tick } from './engine.mjs'

const digest = token => createHash('sha256').update(token).digest('hex')
export function openSea(file, now = Date.now, initial = createWorld, extend = null, expectedChart = null) {
  const db = new DatabaseSync(file)
  const assertChart=world=>{
    if((world.coast?.chart??null)!==expectedChart)
      throw Error('This database belongs to a different chart. Open it with its original launch command.')
  }
  // Reject a crossed local launch before even initializing ancillary tables in an existing save.
  try{
    if(db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='sea'").get()){
      const existing=db.prepare('SELECT state FROM sea WHERE id=1').get()
      if(existing)assertChart(JSON.parse(existing.state))
    }
  }catch(error){db.close();throw error}
  db.exec(`PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS pilot_keys (id INTEGER PRIMARY KEY, secret TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS return_marks (seat INTEGER PRIMARY KEY, entry TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sea (id INTEGER PRIMARY KEY CHECK(id=1), state TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS charters (digest TEXT PRIMARY KEY, seat INTEGER UNIQUE NOT NULL);
    CREATE TABLE IF NOT EXISTS almanac (tide INTEGER PRIMARY KEY, entry TEXT NOT NULL);`)
  db.prepare('INSERT OR IGNORE INTO pilot_keys VALUES(1,?)').run(randomBytes(32).toString('hex'))
  const signer=db.prepare('SELECT secret FROM pilot_keys WHERE id=1').get().secret
  const signature=id=>createHmac('sha256',signer).update(id).digest('hex')
  db.exec('BEGIN IMMEDIATE')
  try {
    const saved=db.prepare('SELECT state FROM sea WHERE id=1').get()
    if(saved)assertChart(JSON.parse(saved.state))
    if (!saved) {
      const world = initial(now())
      assertChart(world)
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
      const extended=world.due>time && extend?.(world)
      return { changed:ticks > 0 || extended, value:{ ticks, tide:world.tide, behind:world.due <= time } }
    })
  }
  function access(token, fn, reading=false) {
    const advanceResult = advance()
    return change(world => {
      if (advanceResult.behind || world.due <= now()) {
        if (reading) return {value:{settling:true,tide:world.tide}}
        throw Error('The next tide is settling. Refresh the chart.')
      }
      const seat = token && db.prepare('SELECT seat FROM charters WHERE digest=?').get(digest(token))?.seat
      return fn(world, seat ?? -1)
    })
  }
  function remember(v) {
    db.prepare('INSERT OR REPLACE INTO return_marks VALUES(?,?)').run(v.me.seat,JSON.stringify(checkpoint(v)))
  }
  function captainView(w,s,seen=false,visit=false) {
    const v=chart(w,s)
    if (!v.me) return v
    const mark=db.prepare('SELECT entry FROM return_marks WHERE seat=?').get(s)
    const previous=mark && JSON.parse(mark.entry)
    const update=seen || !previous || (visit && v.tide-previous.tide===1 && !needsReturnReport(v,previous))
    if(update) remember(v)
    const last=update ? checkpoint(v) : previous
    let log=null
    if (needsReturnReport(v,last)) {
      const entries=db.prepare('SELECT entry FROM almanac WHERE tide>? ORDER BY tide DESC LIMIT 32').all(last.tide)
      log=homecoming(v,last,entries.reverse().map(row=>JSON.parse(row.entry)))
    }
    return {...v,homecoming:log,nextMoves:nextMoves(v,log)}
  }
  function validGuest(token) {
    if(typeof token!=='string' || !/^v1[.][a-f0-9]{64}[.][a-f0-9]{64}$/.test(token))return false
    const [,id,mac]=token.split('.')
    return timingSafeEqual(Buffer.from(mac,'hex'),Buffer.from(signature(id),'hex'))
  }
  return {
    advance,
    issueGuest:()=>{const id=randomBytes(32).toString('hex');return 'v1.'+id+'.'+signature(id)},
    knownIdentity:token=>validGuest(token)||Boolean(token && db.prepare('SELECT 1 FROM charters WHERE digest=?').get(digest(token))),
    read:(token,visit=false) => access(token,(w,s) => ({value:captainView(w,s,false,visit)}),true),
    found:(token,name,mooring,path) => access(token,(w,s) => {
      if (s >= 0) {
        if (w.kingdoms[s].name!==String(name??'').trim()) throw Error('This browser already holds a charter.')
        return {value:{created:false,token,chart:captainView(w,s)}}
      }
      const seat = found(w,name,mooring,path)
      const key = validGuest(token) ? token : randomBytes(32).toString('hex')
      db.prepare('INSERT INTO charters VALUES(?,?)').run(digest(key),seat)
      return {changed:true,value:{created:true,token:key,chart:captainView(w,seat,true)}}
    }),
    order:(token,orders) => access(token,(w,s) => {
      if (s < 0) throw Error('Found a kingdom to issue orders.')
      setOrders(w,s,orders)
      return {changed:true,value:captainView(w,s,true)}
    }),
    shift:(token,home,tide) => access(token,(w,s)=>{
      shiftMooring(w,s,home,tide)
      return {changed:true,value:captainView(w,s,true)}
    }),
    acknowledge:(token,tide) => access(token,(w,s)=>{
      if (s<0 || w.tide!==tide) throw Error('Refresh your own chart before logging the return.')
      return {value:captainView(w,s,true)}
    }),
    history:() => db.prepare('SELECT tide FROM almanac ORDER BY tide').all().map(row => row.tide),
    close:() => db.close()
  }
}

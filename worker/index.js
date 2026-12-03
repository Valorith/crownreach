import assets from 'crownreach:assets'
import { googleEnabled, googleConfig, googleLogin, currentUser, logout, digest } from './google.js'
import {
  captain,
  roomCode,
  createRoom,
  joinHuman,
  requireChartClient,
  snapshot,
  advanceRoom,
  issueRoomAction,
  SEASON_MS,
  WEEK,
} from '../room.mjs'
const json = (data, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
class Problem extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}
function rules(fn) {
  try {
    return fn()
  } catch (e) {
    throw new Problem(400, e.message)
  }
}
async function body(req) {
  const reader = req.body?.getReader()
  if (!reader) return {}
  const chunks = []
  let bytes = 0
  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      bytes += value.byteLength
      if (bytes > 4096) {
        await reader.cancel()
        throw new Problem(413, 'Order book is too large.')
      }
      chunks.push(value)
    }
  } finally {
    reader.releaseLock()
  }
  const raw = new Uint8Array(bytes)
  let offset = 0
  for (const chunk of chunks) {
    raw.set(chunk, offset)
    offset += chunk.byteLength
  }
  try {
    const parsed = JSON.parse(new TextDecoder().decode(raw))
    if (!parsed || Array.isArray(parsed) || typeof parsed !== 'object') throw Error()
    return parsed
  } catch {
    throw new Problem(400, 'Unreadable order book.')
  }
}
async function create(db, account, data, capability, guestKey) {
  const name = rules(() => captain(data.name)),
    now = Date.now()
  await db
    .prepare('DELETE FROM rooms WHERE code IN (SELECT code FROM rooms WHERE expires<=? LIMIT 8)')
    .bind(now)
    .run()
  for (let i = 0; i < 5; i++) {
    const code = roomCode(),
      r = rules(() =>
        createRoom(
          code,
          { account, name, bot: false },
          data.practice === true,
          SEASON_MS,
          data.chart ?? (['4','5'].includes(capability) ? undefined : 'lantern'),
          data.opponents,
        ),
      )
    if (r.chart === 'soundings') rules(() => requireChartClient(r, capability))
    r.rev = 1
    const insert = await db
      .prepare(
        'INSERT OR IGNORE INTO rooms (code,revision,expires,snapshot,guest) SELECT ?,?,?,?,? WHERE (SELECT COUNT(*) FROM rooms WHERE expires>? AND guest=?)<256',
      )
      .bind(code, r.rev, now + WEEK, JSON.stringify(r), Number(!!guestKey), now, Number(!!guestKey))
      .run()
    if (insert.meta.changes === 1) return json({ state: snapshot(r, 0), key:guestKey }, 201)
  }
  throw new Problem(503, 'The harbour is busy. Try opening the table again.')
}
async function commit(db, r, expected) {
  r.rev = expected + 1
  const result = await db
    .prepare('UPDATE rooms SET snapshot=?, revision=?, expires=? WHERE code=? AND revision=?')
    .bind(JSON.stringify(r), r.rev, Date.now() + WEEK, r.code, expected)
    .run()
  return result.meta.changes === 1
}
async function operate(db, user, action, data, url, capability, bearer) {
  if (action === 'create') {
    if (user) return create(db, user.id, data, capability)
    if (data.practice !== true) throw new Problem(401, 'Sign in with Google to host a table.')
    const key = crypto.randomUUID() + crypto.randomUUID()
    return create(db, 'guest:' + await digest(key), data, capability, key)
  }
  const guestId = bearer && /^Bearer [a-f0-9-]{72}$/.test(bearer)
    ? 'guest:' + await digest(bearer.slice(7)) : null
  if (!user && !guestId) throw new Problem(401, 'Sign in with Google to enter a human table.')
  const code = String(data.code ?? url.searchParams.get('code') ?? '').toUpperCase()
  if (!/^[A-Z2-9]{5}$/.test(code)) throw new Problem(404, 'No chart table has that code.')
  // A failed CAS discards the proposal, reloads the authoritative revision and revalidates.
  // This bounds contention and makes a stale submit unable to advance the following season.
  for (let attempt = 0; attempt < 8; attempt++) {
    const now = Date.now(),
      row = await db
        .prepare('SELECT revision,snapshot,guest FROM rooms WHERE code=? AND expires>?')
        .bind(code, now)
        .first()
    if (!row) throw new Problem(404, 'No chart table has that code.')
    const r = JSON.parse(row.snapshot)
    const identity = row.guest ? guestId : user?.id
    if (!identity) throw new Problem(403, 'This seat belongs to another captain.')
    let p = r.seats.findIndex(s => s.account === identity)
    if (row.guest && (p < 0 || !r.practice || !r.game))
      throw new Problem(403, 'This practice voyage belongs to another captain.')
    if (action === 'join' || p >= 0) rules(() => requireChartClient(r, capability))
    if (action === 'join' && p < 0) {
      if (r.game || r.seats.length >= 6)
        throw new Problem(409, 'This chart table is already sailing or full.')
      p = rules(() => joinHuman(r,{ account: identity, name: captain(data.name), bot: false }))
      if (await commit(db, r, row.revision)) return json({ state: snapshot(r, p) }, 201)
      continue
    }
    if (p < 0) throw new Problem(403, 'This seat belongs to another captain.')
    if (r.deadline && now >= r.deadline) {
      // Expired seasons are resolved on demand, even across isolate restarts. The match limit bounds the loop.
      while (r.deadline && now >= r.deadline) advanceRoom(r, true, SEASON_MS, r.deadline)
      if (!(await commit(db, r, row.revision))) continue
      if (action === 'seal') throw new Problem(409, 'The planning tide has closed.')
      if (action === 'state') return json(snapshot(r, p))
      if (action === 'join') return json({ state: snapshot(r, p) })
      continue
    }
    if (action === 'state') {
      if (url.searchParams.get('rev') === String(r.rev))
        return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } })
      return json(snapshot(r, p))
    }
    if (action === 'join') return json({ state: snapshot(r, p) })
    if (action === 'seal' && r.game?.round !== data.round)
      throw new Problem(409, 'The season has already changed.')
    rules(() => issueRoomAction(r, p, action, data))
    if (action === 'chart' && r.chart === 'soundings') rules(() => requireChartClient(r, capability))
    if (await commit(db, r, row.revision)) return json(snapshot(r, p))
  }
  throw new Problem(409, 'Another captain updated the table. Refresh and try again.')
}
export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url),
        route = url.pathname
      if (request.method === 'GET' && Object.hasOwn(assets, route)) {
        const mime =
          (route === '/' || route === '/tables/' || route === '/soundings/')
            ? 'text/html'
            : route.endsWith('.txt') ? 'text/plain'
            : route.endsWith('.css')
              ? 'text/css'
              : route.endsWith('.svg')
                ? 'image/svg+xml'
                : 'text/javascript'
        return new Response(assets[route], {
          headers: {
            'Content-Type': mime + '; charset=utf-8',
            'Cache-Control': 'no-cache',
            'X-Content-Type-Options': 'nosniff',
            'Referrer-Policy': 'no-referrer',
          },
        })
      }
      const action = route.match(/^\/api\/(create|join|state|start|bot|unseat-bot|seal|chart)$/)?.[1]
      const googleRoute = route === '/auth/google' || route === '/auth/google/callback'
      const signingOut = route === '/auth/logout'
      if (!action && route !== '/auth/me' && !googleRoute && !signingOut) throw new Problem(404, 'Unknown route.')
      if (request.method !== (signingOut || (action && action !== 'state') ? 'POST' : 'GET'))
        throw new Problem(405, 'Wrong method.')
      if (request.headers.has('Origin') && request.headers.get('Origin') !== url.origin)
        throw new Problem(403, 'Open this atlas directly.')
      if (signingOut) return await logout(request, env.DB)
      const googleAvailable = googleEnabled(env, url.origin)
      if (googleRoute) {
        if (!googleAvailable) throw new Problem(503, 'Google sign-in is unavailable.')
        return await googleLogin(request, env.DB, await googleConfig(env))
      }
      const user = await currentUser(request, env.DB)
      if (route === '/auth/me')
        return json({mode:'sites', name:user?.name || null, eligible:!!user, googleAvailable})
      const data = request.method === 'POST' ? await body(request) : {}
      return await operate(env.DB, user, action, data, url, request.headers.get('x-crownreach-atlas'),
        request.headers.get('Authorization'))
    } catch (e) {
      return json(
        {
          error:
            e instanceof Problem ? e.message : 'The harbour could not load or save this update.',
        },
        e instanceof Problem ? e.status : 503,
      )
    }
  },
}

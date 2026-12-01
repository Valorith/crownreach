import assets from 'crownreach:assets'
import { googleEnabled, googleConfig, linkGoogle } from './google.js'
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
function idFromDispatch(req) {
  const id = req.headers.get('oai-authenticated-user-id')
  if (!id) return null
  let name = req.headers.get('oai-authenticated-user-full-name') || 'Captain'
  if (req.headers.get('oai-authenticated-user-full-name-encoding') === 'percent-encoded-utf-8') {
    try {
      name = decodeURIComponent(name)
    } catch {
      name = 'Captain'
    }
  }
  return { id, name: name.slice(0, 80) }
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
async function create(db, account, data, capability) {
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
        'INSERT OR IGNORE INTO rooms (code,revision,expires,snapshot) SELECT ?,?,?,? WHERE (SELECT COUNT(*) FROM rooms WHERE expires>?)<256',
      )
      .bind(code, r.rev, now + WEEK, JSON.stringify(r), now)
      .run()
    if (insert.meta.changes === 1) return json({ state: snapshot(r, 0) }, 201)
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
async function operate(db, identity, action, data, url, capability, linked) {
  if (action === 'create') {
    if (!linked && data.practice !== true) throw new Problem(403, 'Link Google to open a human table.')
    return create(db, identity, data, capability)
  }
  const code = String(data.code ?? url.searchParams.get('code') ?? '').toUpperCase()
  if (!/^[A-Z2-9]{5}$/.test(code)) throw new Problem(404, 'No chart table has that code.')
  // A failed CAS discards the proposal, reloads the authoritative revision and revalidates.
  // This bounds contention and makes a stale submit unable to advance the following season.
  for (let attempt = 0; attempt < 8; attempt++) {
    const now = Date.now(),
      row = await db
        .prepare('SELECT revision,snapshot FROM rooms WHERE code=? AND expires>?')
        .bind(code, now)
        .first()
    if (!row) throw new Problem(404, 'No chart table has that code.')
    const r = JSON.parse(row.snapshot)
    let p = r.seats.findIndex((s) => s.account === identity)
    // Solo access is derived from the saved membership and game, never the request body.
    if (!linked && !(r.practice && r.game && p >= 0 && r.seats.filter(s => !s.bot).length === 1))
      throw new Problem(403, 'Link Google to enter a human table.')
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
          route === '/'
            ? 'text/html'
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
      if (!action && route !== '/auth/me' && !googleRoute) throw new Problem(404, 'Unknown route.')
      if (request.method !== (action && action !== 'state' ? 'POST' : 'GET'))
        throw new Problem(405, 'Wrong method.')
      if (request.headers.has('Origin') && request.headers.get('Origin') !== url.origin)
        throw new Problem(403, 'Open this atlas directly.')
      const user = idFromDispatch(request)
      const googleAvailable = googleEnabled(env, url.origin)
      if (googleRoute) {
        if (!user) throw new Problem(401, 'Sign in to the Site first.')
        if (!googleAvailable) throw new Problem(503, 'Google linking is awaiting Site configuration.')
        return await linkGoogle(request, env.DB, user.id, await googleConfig(env))
      }
      const linked =
        user &&
        (await env.DB.prepare('SELECT 1 AS verified FROM account_links WHERE site_user_id=?')
          .bind(user.id)
          .first())
      if (route === '/auth/me')
        return json({ mode: 'sites', name: user?.name || null, eligible: !!linked, googleAvailable })
      if (!user) throw new Problem(401, 'Sign in with ChatGPT to enter the Site.')
      const data = request.method === 'POST' ? await body(request) : {}
      return await operate(
        env.DB,
        user.id,
        action,
        data,
        url,
        request.headers.get('x-crownreach-atlas'),
        !!linked,
      )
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

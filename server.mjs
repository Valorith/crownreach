import http from 'node:http'
import { randomBytes } from 'node:crypto'
import {
  readFileSync,
  writeFileSync,
  renameSync,
  mkdirSync,
  readdirSync,
  unlinkSync,
} from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import {
  captain,
  roomCode,
  createRoom,
  joinHuman,
  requireChartClient,
  snapshot as snap,
  advanceRoom,
  issueRoomAction,
} from './room.mjs'

import { accounts, settings } from './auth.mjs'
const base = fileURLToPath(new URL('.', import.meta.url))
const assets = new Map(
  Object.entries({
    '/': 'index.html',
    '/style.css': 'style.css',
    '/app.js': 'app.js',
    '/atlas.js': 'atlas.js',
    '/icons.js': 'icons.js',
    '/miniatures.js': 'miniatures.js',
    '/map.js': 'map.js',
    '/great-chart.js': 'great-chart.js',
    '/soundings-pilot.js': 'soundings-pilot.js',
    '/soundings-atlas.js': 'soundings-atlas.js',
    '/trade.js': 'trade.js',
    '/exchange.js': 'exchange.js',
    '/mark.svg': 'mark.svg',
  }),
)
const token = () => randomBytes(24).toString('hex')
function json(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
  res.end(JSON.stringify(data))
}
async function body(req) {
  let size = 0
  const chunks = []
  for await (const chunk of req) {
    size += chunk.length
    if (size > 4096) throw Error('Request is too large.')
    chunks.push(chunk)
  }
  return JSON.parse(Buffer.concat(chunks).toString() || '{}')
}
export function host({
  dataDir = process.env.CROWNREACH_DATA || path.join(base, '.crownreach'),
  seasonMs = 100000,
  auth = settings(),
} = {}) {
  dataDir = path.join(dataDir, auth.mode)
  mkdirSync(dataDir, { recursive: true })
  const users = accounts(auth, dataDir)
  const rooms = new Map(),
    week = 7 * 86400000
  for (const f of readdirSync(dataDir).filter((f) => /^[A-Z2-9]{5}\.json$/.test(f))) {
    const file = path.join(dataDir, f),
      r = JSON.parse(readFileSync(file, 'utf8'))
    if (Date.now() - r.updated < week) {
      rooms.set(r.code, r)
      if (r.game && !r.game.finished && !r.practice) r.deadline = Date.now() + seasonMs
    } else unlinkSync(file)
  }
  function save(r) {
    r.rev++
    r.updated = Date.now()
    const dest = path.join(dataDir, r.code + '.json')
    writeFileSync(dest + '.tmp', JSON.stringify(r))
    renameSync(dest + '.tmp', dest)
    rooms.set(r.code, r)
  }
  const tick = setInterval(() => {
    for (const r of rooms.values()) {
      if (Date.now() - r.updated > week) {
        rooms.delete(r.code)
        unlinkSync(path.join(dataDir, r.code + '.json'))
        continue
      }
      if (r.deadline && Date.now() >= r.deadline) {
        const next = structuredClone(r)
        advanceRoom(next, true, seasonMs)
        save(next)
      }
    }
  }, 1000)
  tick.unref()
  let practice
  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost')
      if(req.method==='GET'&&url.pathname.startsWith('/soundings/')){
        practice??=import('./scripts/practice-assets.mjs').then(module=>module.practiceAssets(base)).catch(error=>{practice=null;throw error})
        const files=await practice
        if(!Object.hasOwn(files,url.pathname))return json(res,404,{error:'Unknown chart asset.'})
        const type=url.pathname.endsWith('/')?'text/html':url.pathname.endsWith('.css')?'text/css':url.pathname.endsWith('.txt')?'text/plain':'text/javascript'
        res.writeHead(200,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'})
        res.end(files[url.pathname])
        return
      }
      if (req.method === 'GET' && assets.has(url.pathname)) {
        const f = assets.get(url.pathname),
          ext = f.split('.').pop()
        res.writeHead(200, {
          'Content-Type':
            { html: 'text/html', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml' }[
              ext
            ] + '; charset=utf-8',
          'Cache-Control': 'no-cache',
          'X-Content-Type-Options': 'nosniff',
          'Referrer-Policy': 'no-referrer',
        })
        res.end(readFileSync(path.join(base, 'public', f)))
        return
      }
      if (
        req.headers.origin &&
        req.headers.origin !== (auth.origin || 'http://' + req.headers.host)
      ) {
        json(res, 403, { error: 'Open this atlas directly.' })
        return
      }
      if (url.pathname.startsWith('/auth/')) {
        await users.route(req, res, url, json)
        return
      }
      const account = users.identity(req)?.account
      if (auth.mode === 'google' && !account) {
        json(res, 401, { error: 'Sign in with Google to take your seat.' })
        return
      }
      const route = url.pathname.match(/^\/api\/(create|join|state|start|bot|unseat-bot|seal|chart)$/)
      if (!route) {
        json(res, 404, { error: 'Unknown route.' })
        return
      }
      const act = route[1]
      if (req.method !== (act === 'state' ? 'GET' : 'POST')) {
        json(res, 405, { error: 'Wrong method.' })
        return
      }

      const data = req.method === 'POST' ? await body(req) : {}
      if (act === 'create') {
        const name = captain(data.name)
        if (rooms.size >= 256) throw Error('The harbour is full.')
        let code
        do {
          code = roomCode()
        } while (rooms.has(code))
        const seat = { name, bot: false, ...(account ? { account } : { key: token() }) }
        const r = createRoom(code, seat, data.practice === true, seasonMs, data.chart ?? (['4','5'].includes(req.headers['x-crownreach-atlas']) ? undefined : 'lantern'), data.opponents)
        if (r.chart === 'soundings') requireChartClient(r, req.headers['x-crownreach-atlas'])
        save(r)
        json(res, 201, { key: seat.key, state: snap(r, 0) })
        return
      }
      const current = rooms.get(
        String(data.code || url.searchParams.get('code') || '').toUpperCase(),
      )
      if (!current) {
        json(res, 404, { error: 'No chart table has that code.' })
        return
      }
      const r = act === 'state' ? current : structuredClone(current)
      if (act === 'join') requireChartClient(r, req.headers['x-crownreach-atlas'])
      if (act === 'join') {
        const existing = account ? r.seats.findIndex((h) => h.account === account) : -1
        if (existing >= 0) {
          json(res, 200, { state: snap(r, existing) })
          return
        }
        if (r.game || r.seats.length >= 6)
          throw Error('This chart table is already sailing or full.')
        const seat = {
          name: captain(data.name),
          bot: false,
          ...(account ? { account } : { key: token() }),
        }
        const index = joinHuman(r,seat)
        save(r)
        json(res, 201, { key: seat.key, state: snap(r, index) })
        return
      }
      const key = req.headers.authorization?.replace(/^Bearer /, '')
      const p = account
        ? r.seats.findIndex((h) => h.account === account)
        : key && auth.mode === 'playtest'
          ? r.seats.findIndex((h) => !h.bot && h.key === key)
          : -1
      if (p < 0) {
        json(res, 403, { error: 'This seat belongs to another captain.' })
        return
      }
      requireChartClient(r, req.headers['x-crownreach-atlas'])
      if (act === 'state') {
        if (url.searchParams.get('rev') === String(r.rev)) {
          res.writeHead(204, { 'Cache-Control': 'no-store' })
          res.end()
        } else json(res, 200, snap(r, p))
        return
      }
      if (act === 'seal' && r.deadline && Date.now() >= r.deadline) {
        advanceRoom(r, true, seasonMs)
        save(r)
        throw Error('The planning tide has closed.')
      }
      issueRoomAction(r, p, act, data, seasonMs)
      if (act === 'chart' && r.chart === 'soundings') requireChartClient(r, req.headers['x-crownreach-atlas'])
      save(r)
      json(res, 200, snap(r, p))
    } catch (err) {
      json(res, 400, {
        error:
          err instanceof SyntaxError
            ? 'Unreadable request.'
            : err.code
              ? 'The harbour could not save this update.'
              : err.message,
      })
    }
  })
  server.on('close', () => clearInterval(tick))
  return server
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const port = Number(process.env.PORT || 4173),
    bind = process.env.HOST || '127.0.0.1'
  const server = host()
  server.listen(port, bind, () =>
    console.log('Crownreach is ready at http://' + bind + ':' + server.address().port),
  )
}

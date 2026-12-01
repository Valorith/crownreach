import { createGame, seal, resolve, botPlan, view } from './engine.mjs'
import { houses, chartId } from './public/map.js'
export const SEASON_MS = 100000
export const WEEK = 7 * 86400000
export function captain(name) {
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 22)
    throw Error('Use a captain name of 1–22 characters.')
  return name.trim()
}
export function randomBelow(max) {
  const n = new Uint32Array(1),
    limit = Math.floor(0x100000000 / max) * max
  do {
    crypto.getRandomValues(n)
  } while (n[0] >= limit)
  return n[0] % max
}
export function roomCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from({ length: 5 }, () => alphabet[randomBelow(alphabet.length)]).join('')
}
export function startRoom(r, seasonMs = SEASON_MS) {
  if (r.game || r.seats.length < 2) throw Error('Seat another house before setting sail.')
  const seating = r.seats.map((_, i) => i)
  for (let i = seating.length - 1; i > 0; i--) {
    const j = randomBelow(i + 1)
    ;[seating[i], seating[j]] = [seating[j], seating[i]]
  }
  r.game = createGame(r.seats, randomBelow(6), seating, chartId(r.chart), r.publicCharter === true)
  r.deadline = r.practice ? null : Date.now() + seasonMs
}
export function requireChartClient(r, capability) {
  if (r.chart === 'soundings' && (r.game ? r.game.charters : r.publicCharter) && capability !== '5')
    throw Error('Reload Crownreach to see expedition declarations before sailing.')
  if (r.chart === 'soundings' && !['4','5'].includes(capability)) throw Error('Reload Crownreach to sail the Great Soundings.')
  if (r.chart === 'straits' && !['3','4','5'].includes(capability))
    throw Error('Reload Crownreach to use the Needle Straits chart.')
}
export function snapshot(r, p) {
  return {
    code: r.code,
    rev: r.rev,
    you: p,
    practice: r.practice,
    chart: r.chart ?? 'lantern',
    deadline: r.deadline,
    roster: r.seats.map(({ name, bot }) => ({ name, bot })),
    game: r.game ? view(r.game, p) : null,
  }
}
export function advanceRoom(r, expired = false, seasonMs = SEASON_MS, now = Date.now()) {
  const g = r.game
  if (!g || g.finished) return
  const missedDeadline = []
  g.players.forEach((h, p) => {
    if (h.plan !== null) return
    if (h.bot) seal(g, p, botPlan(g, p))
    else if (expired) {
      seal(g, p, [])
      missedDeadline.push(p)
    }
  })
  if (g.players.every((h) => h.plan !== null)) {
    resolve(g, missedDeadline)
    r.deadline = r.practice || g.finished ? null : now + seasonMs
  }
}
export function createRoom(code, seat, practice = false, seasonMs = SEASON_MS, chart = practice ? 'lantern' : 'soundings') {
  const r = {
    code,
    chart: chartId(chart),
    publicCharter: true,
    rev: 0,
    game: null,
    deadline: null,
    seats: [seat],
    practice,
  }
  if (practice) {
    r.seats.push({ name: 'Admiral Wren', bot: true }, { name: 'Lady Corvin', bot: true })
    startRoom(r, seasonMs)
  }
  return r
}
export function issueRoomAction(r, p, action, data, seasonMs = SEASON_MS) {
  if (action === 'seal') {
    if (!r.game || r.game.round !== data.round) throw Error('The season has already changed.')
    seal(r.game, p, data.orders)
    advanceRoom(r, false, seasonMs)
    return
  }
  if (p !== 0 || r.game) throw Error('Only the host can prepare the table.')
  if (action === 'chart') {
    if (data.chart === undefined) throw Error('Choose a chart.')
    r.chart = chartId(data.chart)
    return
  }
  if (action === 'start') {
    startRoom(r, seasonMs)
    return
  }
  if (action === 'bot' && r.seats.length < 6) {
    r.seats.push({ name: houses[r.seats.length][0], bot: true })
    return
  }
  throw Error('The table is full.')
}

import { createGame, seal, resolve, botPlan, view } from './engine.mjs'
import { computerStyles, chartId } from './public/map.js'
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
const computerNames = ['Admiral Wren', 'Lady Corvin', 'Commodore Sedge', 'Pilot Grey', 'Captain Vale']
const defaultRivals = ['trade', 'expansion']
function addComputer(room, style) {
  if (room.seats.length >= 6) throw Error('All six berths are occupied.')
  if (typeof style !== 'string' || !Object.hasOwn(computerStyles, style)) throw Error('Choose a computer strategy.')
  const name = computerNames.find(candidate => !room.seats.some(s => s.bot && s.name === candidate))
  room.seats.push({name, bot:true, style})
}
export function joinHuman(room, seat) {
  if (room.game || room.seats.length >= 6) throw Error('This chart table is already sailing or full.')
  // New humans enter before the computer berths. Existing human seats keep their indices.
  const index = room.seats.findLastIndex(s => !s.bot) + 1
  room.seats.splice(index, 0, seat)
  return index
}
function sealComputers(game) {
  game.players.forEach((house,p) => {
    if (house.bot && house.plan === null) seal(game,p,botPlan(game,p))
  })
}
export function startRoom(r, seasonMs = SEASON_MS) {
  if (r.game || r.seats.length < 2) throw Error('Seat another house before setting sail.')
  const seating = r.seats.map((_, i) => i)
  for (let i = seating.length - 1; i > 0; i--) {
    const j = randomBelow(i + 1)
    ;[seating[i], seating[j]] = [seating[j], seating[i]]
  }
  r.game = createGame(r.seats, randomBelow(6), seating, chartId(r.chart), r.publicCharter === true)
  if (r.seats.filter(s => !s.bot).length === 1) r.practice = true
  sealComputers(r.game)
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
    roster: r.seats.map(({ name, bot, style }) => ({ name, bot, ...(bot && style ? {style} : {}) })),
    game: r.game ? view(r.game, p) : null,
  }
}
export function advanceRoom(r, expired = false, seasonMs = SEASON_MS, now = Date.now()) {
  const g = r.game
  if (!g || g.finished) return
  sealComputers(g)
  const missedDeadline = []
  g.players.forEach((h, p) => {
    if (h.plan !== null) return
    if (expired) {
      seal(g, p, [])
      missedDeadline.push(p)
    }
  })
  if (g.players.every((h) => h.plan !== null)) {
    resolve(g, missedDeadline)
    if (!g.finished) sealComputers(g)
    r.deadline = r.practice || g.finished ? null : now + seasonMs
  }
}
export function createRoom(code, seat, practice = false, seasonMs = SEASON_MS, chart = practice ? 'lantern' : 'soundings', opponents) {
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
    const rivals = opponents === undefined ? defaultRivals : opponents
    if (!Array.isArray(rivals) || rivals.length < 1 || rivals.length > 5)
      throw Error('Choose one to five computer captains.')
    for (const style of rivals) addComputer(r,style)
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
  if (action === 'bot' || action === 'unseat-bot') {
    if ((action === 'unseat-bot' || data.rev !== undefined) && data.rev !== r.rev)
      throw Error('The roster changed. Choose the berth again.')
    if (action === 'bot') addComputer(r,data.style === undefined ? 'expansion' : data.style)
    else {
      if (!Number.isInteger(data.seat) || !r.seats[data.seat]?.bot)
        throw Error('Only a computer berth can be removed.')
      r.seats.splice(data.seat,1)
    }
    return
  }
  throw Error('Unknown table action.')
}

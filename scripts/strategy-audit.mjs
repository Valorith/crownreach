import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { createGame, view, seal, resolve, LIMIT } from '../engine.mjs'
import { connections, sites } from '../public/map.js'
import { plan } from './balance.mjs'
import { surveyor, quartermaster, pilot, seededOrder } from './adaptive-policies.mjs'

const fields = {
  pressure: ['Expansion', 'Maneuver', 'Surveyor', 'Expansion', 'Maneuver'],
  commerce: ['Exchange', 'Quartermaster', 'Bastion', 'Exchange', 'Quartermaster'],
  mixed: ['Quartermaster', 'Maneuver', 'Bastion', 'Surveyor', 'Exchange'],
}
const captains = [
  'Expansion',
  'Maneuver',
  'Surveyor',
  'Quartermaster',
  'Exchange',
  'Bastion',
  'Pilot',
]
function orders(v, role, seed) {
  if (role === 'Pilot') return pilot(v, seed)
  if (role === 'Surveyor') return surveyor(v, seed)
  if (role === 'Quartermaster') return quartermaster(v, seed)
  return plan(v, role, seed)
}
// Change only the focal captain's home departure, preserving the other orders and their cost.
function reserve(v, book) {
  const danger = Math.max(
    1,
    ...connections(v)
      [v.home].map((id) => v.cells[id])
      .filter((c) => c?.owner != null && c.owner !== v.you)
      .map((c) => c.force - 1),
  )
  return book.flatMap((o) => {
    if (o.type !== 'march' || o.at !== v.home) return [o]
    const amount = Math.min(o.amount, v.cells[v.home].force - danger)
    return amount > 0 ? [{ ...o, amount }] : []
  })
}
// Test whether the same territorial captain benefits from actively denying a visible port.
function interdict(v, book) {
  if (v.round < 3 || book.some((o) => o.type === 'expedition')) return book
  const beacons = v.cells.filter((c, id) => c?.supplied && sites[id].kind === 2).length
  if (
    beacons >= 2 &&
    book.some((o) => o.type === 'march' && sites[o.to].kind === 2 && v.cells[o.to]?.owner !== v.you)
  )
    return book
  const routes = connections(v),
    options = []
  for (const { id, kind } of sites) {
    const port = v.cells[id]
    if (kind !== 3 || port?.owner == null || port.owner === v.you) continue
    const forces = routes[id]
      .filter((at) => v.cells[at]?.owner === v.you && v.cells[at].force > 1)
      .map((at) => ({ type: 'march', at, to: id, amount: v.cells[at].force - 1 }))
      .sort(
        (a, b) => b.amount - a.amount || ((a.at - v.home + 24) % 24) - ((b.at - v.home + 24) % 24),
      )
    const waves = []
    let troops = 0,
      bonus = 0
    for (const march of forces.slice(0, 2)) {
      waves.push(march)
      troops += march.amount
      if (v.cells[march.at].supplied && v.tech.includes('cartography')) bonus = 1
      if (troops + bonus > port.force) break
    }
    if (troops + bonus > port.force)
      options.push({
        waves,
        margin: troops + bonus - port.force,
        relative: (id - v.home + 24) % 24,
      })
  }
  const best = options.sort(
    (a, b) => a.waves.length - b.waves.length || b.margin - a.margin || a.relative - b.relative,
  )[0]
  if (!best) return book
  return [...best.waves, ...book.filter((o) => !best.waves.some((m) => m.at === o.at))].slice(0, 2)
}
function counters() {
  return {
    games: 0,
    wins: 0,
    rounds: 0,
    interventionRounds: 0,
    capitalLost: 0,
    exposedHome: 0,
    attacks: 0,
    competingAttacks: 0,
    twoBeacons: 0,
    beaconAtThree: 0,
    incomeAtThree: 0,
    nearbyRivalsAtThree: 0,
    techAtThree: 0,
    earlyEnd: 0,
    expeditionByFive: 0,
    tableExpeditions: 0,
    launchOrders: 0,
    launchesWithoutPort: 0,
    qualifiedExpeditions: 0,
    renownAtQualification: 0,
    lantern: 0,
    expedition: 0,
    council: 0,
  }
}
export function encounter(roles, seed, variant = 'standard', rotation = seed % 6) {
  const n = roles.length,
    slots = seededOrder(
      roles.map((_, i) => i),
      seed + 17,
    )
  const game = createGame(
    roles.map((name) => ({ name })),
    rotation,
    slots,
  )
  const row = counters(),
    rewarded = new Set()
  row.games = 1
  while (!game.finished) {
    const season = game.round,
      views = roles.map((_, p) => view(game, p))
    const books = views.map((v, p) => orders(v, roles[p], seed + 1789 * p))
    if (variant === 'reserve' || variant === 'interdict') {
      const alternative =
        variant === 'reserve' ? reserve(views[0], books[0]) : interdict(views[0], books[0])
      const key = (orders) => JSON.stringify(orders.map((o) => JSON.stringify(o)).sort())
      if (key(alternative) !== key(books[0])) row.interventionRounds++
      books[0] = alternative
    }
    const focal = views[0],
      routes = connections(focal)
    const targets = new Set(
      books
        .slice(1)
        .flat()
        .filter((o) => o.type === 'march')
        .map((o) => o.to),
    )
    for (const o of books[0].filter((o) => o.type === 'march')) {
      if (focal.cells[o.to].owner !== 0) {
        row.attacks++
        if (targets.has(o.to)) row.competingAttacks++
      }
      if (
        season <= 4 &&
        o.at === focal.home &&
        routes[o.at].some((id) => {
          const c = focal.cells[id]
          return (
            c?.owner != null && c.owner !== 0 && c.force - 1 > focal.cells[o.at].force - o.amount
          )
        })
      )
        row.exposedHome = 1
    }
    books.forEach((b, p) => seal(game, p, b))
    resolve(game)
    const after = view(game, 0)
    if (books[0].some((o) => o.type === 'expedition')) {
      row.launchOrders++
      if (after.cells.some((c, i) => c?.supplied && sites[i].kind === 3)) {
        row.qualifiedExpeditions++
        row.renownAtQualification += after.renown
      } else row.launchesWithoutPort++
    }
    const connectedBeacons = after.cells.filter((c, i) => c?.supplied && sites[i].kind === 2).length
    if (season <= 4 && game.cells[focal.home].owner !== 0) row.capitalLost = 1
    if (connectedBeacons >= 2) row.twoBeacons = 1
    if (season === 3) {
      row.incomeAtThree = after.income
      row.techAtThree = after.tech.length
      row.beaconAtThree = connectedBeacons
      row.nearbyRivalsAtThree = new Set(
        after.cells.filter((c) => c?.owner != null && c.owner !== 0).map((c) => c.owner),
      ).size
    }
    // Analysis-only candidate. A first supplied beacon pays one coin at the next planning
    // window. It never changes a final settlement.
    if (variant === 'beaconGrant' && !game.finished)
      for (let p = 0; p < n; p++) {
        if (rewarded.has(p)) continue
        if (view(game, p).cells.some((c, id) => c?.supplied && sites[id].kind === 2)) {
          game.players[p].coin++
          rewarded.add(p)
        }
      }
  }
  row.rounds = game.round
  row.earlyEnd = Number(game.round < LIMIT)
  const expeditionShare =
    game.finished.winners.filter((w) => w.reason === 'Grand Expedition').length /
    game.finished.winners.length
  row.tableExpeditions = expeditionShare
  if (game.round <= 5) row.expeditionByFive = expeditionShare
  for (const { p, reason } of game.finished.winners)
    if (p === 0) {
      const w = 1 / game.finished.winners.length
      row.wins += w
      row[
        {
          'Three Lanterns': 'lantern',
          'Grand Expedition': 'expedition',
          'Council of Renown': 'council',
        }[reason]
      ] += w
    }
  return row
}
function total(target, key, row) {
  const result = (target[key] ??= counters())
  for (const k of Object.keys(row)) result[k] += row[k]
}
export function audit(families = 16, offset = 0) {
  const baseline = {},
    fieldsAtSix = {},
    seatTrials = {},
    duelControl = {}
  for (let i = 0; i < families; i++) {
    for (const [field, pool] of Object.entries(fields)) {
      const seed = 71237 + 1013 * (i + offset) + Object.keys(fields).indexOf(field) * 71
      const opposition = seededOrder(pool, seed + 317)
      for (const n of [2, 4, 6])
        for (const role of captains) {
          const roster = [role, ...opposition.slice(0, n - 1)]
          const base = encounter(roster, seed)
          total(baseline, n + '/' + role, base)
          if (n === 6) {
            total(fieldsAtSix, field + '/' + role, base)
            if (role === 'Expansion' || role === 'Maneuver') {
              for (const tactic of ['reserve', 'interdict'])
                total(seatTrials, tactic + '/' + role, encounter(roster, seed, tactic))
            }
            total(seatTrials, 'beaconGrant/' + role, encounter(roster, seed, 'beaconGrant'))
          }
        }
    }
    for (const mode of ['standard', 'beaconGrant']) {
      total(
        duelControl,
        mode,
        encounter(['Maneuver', 'Exchange'], 81257 + 1013 * (i + offset), mode),
      )
    }
  }
  return { families, offset, baseline, fieldsAtSix, seatTrials, duelControl }
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const families = Number(process.argv[2] ?? 16),
    offset = Number(process.argv[3] ?? 0)
  if (
    !Number.isInteger(families) ||
    families < 1 ||
    families > 256 ||
    !Number.isSafeInteger(offset) ||
    offset < 0
  )
    throw Error('Use 1–256 seed families and a nonnegative integer offset.')
  console.log(JSON.stringify(audit(families, offset), null, 2))
}

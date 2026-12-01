import { createGame, view, validate, seal, resolve } from '../engine.mjs'
import { charterApproach } from '../public/map.js'
import { merchantOrder } from '../trade.mjs'
import {
  greatSites as tiles,
  greatGraph as graph,
  seaLink,
  portRing,
} from '../public/great-chart.js'
import { course, voyageQuote } from '../public/trade.js'

function distances(from, omitted = -1, onlyLand = false) {
  const seen = new Map([[from, 0]])
  for (const [id, d] of seen)
    for (const n of graph[id]) {
      if (n !== omitted && !seen.has(n) && (!onlyLand || !seaLink(id, n))) seen.set(n, d + 1)
    }
  return seen
}
const hops = tiles.map((s) => distances(s.id))
export function topology() {
  const marked = new Set(),
    masses = []
  for (const tile of tiles)
    if (!marked.has(tile.id)) {
      const component = distances(tile.id, -1, true)
      for (const id of component.keys()) marked.add(id)
      masses.push(component.size)
    }
  return {
    tiles: tiles.length,
    edges: graph.flat().length / 2,
    masses: masses.sort((a, b) => b - a),
    diameter: Math.max(...hops.flatMap((d) => [...d.values()])),
    isolatedBySingleLoss: Math.max(
      ...tiles.map((s) => tiles.length - 1 - distances(s.id === 0 ? 1 : 0, s.id).size),
    ),
    starts: Array.from({ length: 6 }, (_, i) => {
      const d = hops[i * 4]
      return [2, 3, 6].map((kind) =>
        Math.min(...tiles.filter((s) => s.kind === kind).map((s) => d.get(s.id))),
      )
    }),
  }
}
export function random(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
const policies = ['frontier', 'charter', 'merchant']
export function plan(game, p, policy, roll) {
  const v = view(game, p),
    book = []
  const add = (o) => {
    try {
      validate(game, p, [...book, o])
      book.push(o)
      return true
    } catch {
      return false
    }
  }
  const own = tiles.filter((s) => v.cells[s.id]?.owner === p)
  const objectives = tiles.filter(
    (s) => v.cells[s.id]?.owner !== p && (policy === 'charter' ? s.kind === 3 : s.kind === 2),
  )
  const response = charterApproach(v)
  if (response?.margin > 0) add({ type: 'march', at: response.at, to: response.to, amount: response.amount })
  if (v.tech.length === 3 && add({ type: 'expedition' })) return book
  if (policy === 'merchant') {
    const ship = merchantOrder(v)
    if (ship) add(ship)
  }
  if (policy === 'charter' && v.tech.length < 3)
    add({ type: 'research', tech: ['banking', 'shipwrights', 'cartography'][v.tech.length] })
  if (policy === 'frontier' && !v.tech.includes('shipwrights') && v.round >= 2)
    add({ type: 'research', tech: 'shipwrights' })
  if (policy === 'merchant' && !v.tech.includes('banking') && v.round >= 2)
    add({ type: 'research', tech: 'banking' })
  // Patrol looks for scouted enemy landings and develops discoveries when there is no raid.
  const patrol = policy === 'patrol'
  const moves = []
  for (const s of own)
    for (const to of graph[s.id]) {
      const rival = v.cells[to],
        army = v.cells[s.id].force - 1
      if (!rival || rival.owner === p || army <= rival.force + Number(tiles[to].kind === 1))
        continue
      const distance = Math.min(...objectives.map((t) => hops[to].get(t.id)))
      moves.push({
        at: s.id,
        to,
        amount: army,
        score:
          (tiles[to].kind === 2 ? (policy === 'charter' ? 3 : 10) : 0) +
          (tiles[to].estate ? 3 : 0) +
          (tiles[to].kind === 3 && policy === 'charter' ? 9 : 0) +
          (rival.owner !== null ? 3 : 0) +
          (patrol && rival.owner !== null ? 12 + Number(tiles[to].kind === 3) * 7 : 0) +
          (patrol && tiles[to].kind === 3 ? 5 : 0) -
          distance +
          roll() * 2,
      })
    }
  moves.sort((a, b) => b.score - a.score)
  if (moves.length) {
    const { at, to, amount } = moves[0]
    add({ type: 'march', at, to, amount })
  }
  if (policy === 'frontier' && moves.length > 1) {
    const { at, to, amount } = moves.find((m) => m.at !== moves[0].at && m.to !== moves[0].to) || {}
    if (at !== undefined) add({ type: 'march', at, to, amount })
  }
  if (patrol && v.tech.length < 3 && v.round >= 2) {
    const next = ['cartography', 'banking', 'shipwrights'].find(tech => !v.tech.includes(tech))
    add({ type: 'research', tech: next })
  }
  const frontier = own
    .map((s) => ({
      s,
      score:
        graph[s.id].filter((n) => v.cells[n]?.owner !== p).length -
        v.cells[s.id].force * 0.65 +
        roll(),
    }))
    .sort((a, b) => b.score - a.score)
  for (const { s } of frontier) {
    if (book.length === 2) break
    if (!v.cells[s.id].market && (s.estate || policy === 'merchant' || v.round > 13))
      add({ type: 'market', at: s.id })
    if (v.cells[s.id].force < 8) add({ type: 'muster', at: s.id })
  }
  return book
}
export function matches(count, seed, runs) {
  const byHarbour = Object.fromEntries(policies.map((k) => [k, Array(6).fill(0)])),
    wins = {},
    harbours = Array(6).fill(0),
    paths = {},
    end = []
  for (let i = 0; i < runs; i++) {
    const rot = i % 6,
      roll = random(seed + Math.floor(i / 6) * 331),
      order = Array.from({ length: count }, (_, p) => policies[(p + Math.floor(i / 6)) % 3])
    for (let k = count - 1; k > 0; k--) {
      const j = Math.floor(roll() * (k + 1))
      ;[order[k], order[j]] = [order[j], order[k]]
    }
    const game = createGame(
      order.map((name) => ({ name })),
      rot,
      undefined,
      'soundings',
    )
    while (!game.finished) {
      for (let p = 0; p < count; p++) seal(game, p, plan(game, p, order[p], roll))
      resolve(game)
    }
    end.push(game.round)
    for (const w of game.finished.winners) {
      const share = 1 / game.finished.winners.length
      wins[order[w.p]] = (wins[order[w.p]] || 0) + share
      harbours[game.players[w.p].home / 4] += share
      byHarbour[order[w.p]][game.players[w.p].home / 4] += share
      paths[w.reason] = (paths[w.reason] || 0) + share
    }
  }
  return {
    count,
    runs,
    wins,
    harbours,
    byHarbour,
    paths,
    shortest: Math.min(...end),
    meanSeason: +(end.reduce((a, b) => a + b) / runs).toFixed(1),
  }
}
export function tradeSurvey() {
  let switches = 0,
    strictlyFaster = 0,
    profitablePairs = new Set()
  for (let origin = 0; origin < 12; origin++)
    for (let to = 0; to < 12; to++) {
      if (origin === to) continue
      const game = createGame([{ name: 'A' }, { name: 'B' }], 0, undefined, 'soundings')
      const m = view(game, 0).trade
      m.ship.port = origin
      const good = portRing.indexOf(origin) % 3
      const choices = new Set()
      for (let t = 1; t <= 24; t++) {
        const quote = (style) => voyageQuote(m, { to, good, amount: 2, style }, t)
        const coast = quote('coast'),
          cut = quote('passage')
        if (cut.eta < coast.eta) strictlyFaster++
        if (Math.max(coast.net, cut.net) > 0) profitablePairs.add(origin + '-' + to)
        if (
          JSON.stringify(course(origin, to, 'coast', 'soundings')) ===
          JSON.stringify(course(origin, to, 'passage', 'soundings'))
        )
          continue
        const score = (q) => q.net / Math.max(1, q.eta - t)
        if (score(cut) !== score(coast))
          choices.add(score(cut) > score(coast) ? 'passage' : 'coast')
      }
      if (choices.size === 2) switches++
    }
  return {
    profitableDirectedPairs: profitablePairs.size,
    strictlyFaster,
    weatherDependentPreferredCourses: switches,
  }
}
if (process.argv[1]?.endsWith('soundings-audit.mjs')) {
  console.log(JSON.stringify(topology()))
  console.log(JSON.stringify(tradeSurvey()))
  for (const seed of [71, 9271, 65537])
    for (const count of [2, 6]) console.log(JSON.stringify({ seed, ...matches(count, seed, 72) }))
}

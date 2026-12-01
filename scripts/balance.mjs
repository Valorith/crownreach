// Offline policy tournament. Policies see the public map and their own fog-filtered view.
import { createGame, view, seal, resolve, prices } from '../engine.mjs'
import { neighbors, sites, edges, coastalEdges, connections, kinds } from '../public/map.js'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
export const POLICIES = ['Expansion', 'Exchange', 'Bastion', 'Maneuver']
function distances(start, blocked = new Set(), closed = new Set(), network = neighbors) {
  const d = Array(24).fill(Infinity),
    q = []
  if (!blocked.has(start)) {
    q.push(start)
    d[start] = 0
  }
  for (const i of q)
    for (const j of network[i]) {
      if (
        blocked.has(j) ||
        closed.has([Math.min(i, j), Math.max(i, j)].join('-')) ||
        d[j] !== Infinity
      )
        continue
      d[j] = d[i] + 1
      q.push(j)
    }
  return d
}
const liveDist = sites.map((s) => distances(s.id)),
  straitDist = sites.map((s) =>
    distances(s.id, new Set(), new Set(), connections({ chart: 'straits' })),
  ),
  oldNetwork = connections({ chartVersion: 1 }),
  coastalDist = sites.map((s) => distances(s.id, new Set(), new Set(), oldNetwork))
function cutKey(a, b) {
  return [Math.min(a, b), Math.max(a, b)].join('-')
}
export function topology(legacy = false) {
  const graph = legacy ? oldNetwork : neighbors,
    routes = legacy ? coastalEdges : edges,
    dist = legacy ? coastalDist : liveDist
  const steps = (start, blocked, closed) => distances(start, blocked, closed, graph)
  const traffic = sites.map(() => 0)
  // Brandes dependency accumulation. Both directions count equally, so divide each unordered path by two.
  for (const s of sites) {
    const order = sites.map((t) => t.id).sort((a, b) => dist[s.id][a] - dist[s.id][b]),
      paths = Array(24).fill(0),
      credit = Array(24).fill(0)
    paths[s.id] = 1
    for (const at of order)
      for (const n of graph[at]) if (dist[s.id][n] === dist[s.id][at] + 1) paths[n] += paths[at]
    for (const at of order.reverse()) {
      for (const n of graph[at])
        if (dist[s.id][n] === dist[s.id][at] - 1)
          credit[n] += (paths[n] / paths[at]) * (1 + credit[at])
      if (at !== s.id) traffic[at] += credit[at] / 2
    }
  }
  const cuts = []
  for (let a = 0; a < 24; a++)
    for (let b = a + 1; b < 24; b++)
      for (let c = b + 1; c < 24; c++) {
        const blocked = new Set([a, b, c]),
          start = sites.find((s) => !blocked.has(s.id)).id
        if (steps(start, blocked).filter(Number.isFinite).length < 21) cuts.push([a, b, c])
      }
  function disconnected(blocked) {
    const start = sites.find((s) => !blocked.has(s.id)).id
    return steps(start, blocked).filter(Number.isFinite).length !== 24 - blocked.size
  }
  const pairs = sites.flatMap((s) => sites.filter((t) => t.id > s.id).map((t) => [s.id, t.id]))
  const sea = routes.filter(([a, b]) => sites[a].isle !== sites[b].isle),
    closed = new Set([cutKey(2, 4), cutKey(3, 5)])
  return {
    provinces: 24,
    edges: routes.length,
    seaLanes: sea.length,
    diameter: Math.max(...dist.flat()),
    peakTransitPercent: Math.round((1000 * Math.max(...traffic)) / 253) / 10,
    peakTransitKind: kinds[sites[traffic.indexOf(Math.max(...traffic))].kind],
    peakTransitTies: traffic.filter((v) => Math.abs(v - Math.max(...traffic)) < 1e-8).length,
    bridges: routes.filter(([a, b]) => steps(a, new Set(), new Set([cutKey(a, b)]))[b] === Infinity)
      .length,
    singleProvinceCuts: sites.filter((s) => disconnected(new Set([s.id]))).length,
    twoProvinceCuts: pairs.filter((p) => disconnected(new Set(p))).length,
    threeProvinceCuts: cuts.length,
    homeToOpposite: dist[0][12],
    homeToAdjacent: dist[0][4],
    adjacentHomesWithBothDirectLanesClosed: steps(0, new Set(), closed)[4],
  }
}
function noise(seed, key) {
  let h = 2166136261 ^ seed
  for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
export function plan(v, role, seed) {
  const neighbors = connections(v),
    dist = v.chart === 'straits' ? straitDist : v.chartVersion >= 2 ? liveDist : coastalDist
  const own = sites.filter((s) => v.cells[s.id]?.owner === v.you),
    mine = (id) => v.cells[id]?.owner === v.you
  const relative = (id) => (id - v.home + 24) % 24,
    options = []
  const add = (score, o) => {
    const key = [v.round, o.type, relative(o.at ?? v.home), relative(o.to ?? v.home), o.tech].join(
      '/',
    )
    options.push({ score: score + noise(seed, key) * 3, o })
  }
  const beacons = sites.filter((s) => s.kind === 2 && !mine(s.id)),
    portCount = own.filter((s) => s.kind === 3 && v.cells[s.id].supplied).length,
    road = portCount > 0
  const visibleEnemy = (id) => v.cells[id]?.owner != null && !mine(id)
  const exchange = role === 'Exchange',
    wall = role === 'Bastion',
    raider = role === 'Maneuver'
  const bank = v.tech.includes('banking'),
    three = v.tech.length === 3
  const targetList = raider ? sites.filter((s) => visibleEnemy(s.id)) : beacons
  const objectiveDistance = (id) =>
    Math.min(8, ...(targetList.length ? targetList : beacons).map((t) => dist[id][t.id]))
  const needingRoad = exchange && !road
  const portGoals = sites.filter((s) => s.kind === 3 && !mine(s.id))
  const portDistance = (id) => Math.min(8, ...portGoals.map((s) => dist[id][s.id]))
  if (three && road && v.coin >= prices.expedition) add(180, { type: 'expedition' })
  const preferred =
    exchange || wall
      ? ['banking', 'cartography', 'shipwrights']
      : raider
        ? ['cartography', 'shipwrights', 'banking']
        : ['cartography', 'banking', 'shipwrights']
  const tech = preferred.find((t) => !v.tech.includes(t))
  if (tech) {
    let value = exchange ? 99 : wall ? (bank ? 31 : 62) : raider ? 43 : 40
    if (v.round > 5 && bank) value += 8
    add(value, { type: 'research', tech })
  }
  for (const { id, kind } of own) {
    const c = v.cells[id],
      others = neighbors[id].filter((n) => !mine(n)),
      hostile = others.filter(visibleEnemy)
    const threat = Math.max(0, ...hostile.map((n) => v.cells[n].force - 1)),
      safe = c.force > threat + 1
    if (c.supplied) {
      if (!c.market)
        add(
          (wall ? 78 : exchange ? 27 : 36) +
            (safe ? 3 : -10) +
            (id === v.home ? 3 : 0) -
            Math.max(0, v.round - 7) * 2,
          { type: 'market', at: id },
        )
      add(
        (wall ? 39 : exchange ? 21 : 46) +
          (threat >= c.force ? 24 : 0) +
          (others.length && c.force < 4 ? 23 : 0) -
          Math.max(0, c.force - 6) * 4 +
          (kind === 2 ? 3 : 0),
        { type: 'muster', at: id },
      )
    }
    if (c.force < 2) continue
    for (const to of neighbors[id]) {
      const t = v.cells[to]
      if (!t) continue
      if (mine(to)) {
        const front = neighbors[to].filter((n) => !mine(n)),
          danger = neighbors[to]
            .filter(visibleEnemy)
            .reduce((m, n) => Math.max(m, v.cells[n].force - 1), 0)
        const reposition =
          (!others.length && front.length) ||
          (danger >= t.force && danger > 0) ||
          (objectiveDistance(to) < objectiveDistance(id) && t.force < 3)
        if (reposition && c.force >= 3)
          add((raider ? 60 : wall ? 57 : 48) + (danger >= t.force ? 10 : 0), {
            type: 'march',
            at: id,
            to,
            amount: c.force - 1,
          })
        continue
      }
      const guard = t.force + Number(sites[to].kind === 1),
        bonus = Number(c.supplied && v.tech.includes('cartography'))
      const available = c.force - 1
      if (available + bonus <= guard) continue
      const amount = wall
        ? Math.min(available, Math.max(guard + 1 - bonus, available - 2))
        : available
      let score = 49 + (sites[to].kind === 2 ? (exchange ? 6 : wall ? 12 : 27) : 0)
      score -= objectiveDistance(to) * 2
      if (t.owner !== null)
        score += (raider ? 38 : 16) + (sites[to].kind === 0 ? 10 : 0) + (t.market ? 8 : 0)
      if (needingRoad) {
        score += sites[to].kind === 3 ? 64 : Math.max(0, 3 - portDistance(to)) * 11
      }
      if (raider && v.round === 1 && sites[to].kind === 3) score += 39
      if (exchange && road && v.tech.length < 3) score -= 9
      if (wall && id === v.home && threat > 0) score -= 17
      if (!safe && id === v.home) score -= 14
      if (raider) score += neighbors[to].filter(visibleEnemy).length * 4
      add(score, { type: 'march', at: id, to, amount })
    }
  }
  const result = [],
    used = new Set()
  let coin = v.coin
  for (const { o } of options.sort((a, b) => b.score - a.score)) {
    if (result.length === 2) break
    if (prices[o.type] > coin || used.has(o.at ?? o.type)) continue
    if (exchange && three && road && coin < prices.expedition && prices[o.type] > 0) continue
    used.add(o.at ?? o.type)
    coin -= prices[o.type]
    result.push(o)
  }
  return result
}
function play(
  roles,
  seed,
  rotation,
  seatOrder,
  reverseSeal,
  legacy,
  bonus = -1,
  reverseSubmissions = reverseSeal,
) {
  const mapping = roles.map((_, i) => i)
  if (reverseSeal) mapping.reverse()
  const roster = mapping.map((i) => ({ name: roles[i] + ' ' + i })),
    g = createGame(
      roster,
      rotation,
      mapping.map((i) => seatOrder[i]),
    )
  if (legacy) delete g.chartVersion
  if (bonus >= 0) g.players[mapping.indexOf(bonus)].coin++
  let early,
    first,
    loss = roles.map(() => false)
  while (!g.finished) {
    const before = g.cells.map((c) => c.owner),
      books = mapping.map((original, p) =>
        plan(view(g, p), roles[original], seed + original * 1723),
      )
    if (g.round === 1)
      first = roles.map((_, i) =>
        books[mapping.indexOf(i)]
          .map((o) => (o.type === 'march' ? 'march-' + sites[o.to].kind : o.tech || o.type))
          .join('+'),
      )
    const ids = roles.map((_, i) => i)
    if (reverseSubmissions) ids.reverse()
    ids.forEach((i) => seal(g, i, books[i]))
    resolve(g)
    if (g.chronicle[0].length <= 3)
      before.forEach((owner, id) => {
        if (owner !== null && g.cells[id].owner !== owner) loss[mapping[owner]] = true
      })
    if (g.chronicle[0].length === 3)
      early = roles.map((_, i) => {
        const v = view(g, mapping.indexOf(i))
        return { land: v.cells.filter((c) => c?.owner === v.you).length, income: v.income }
      })
  }
  return {
    winners: g.finished.winners.map((w) => ({ ...w, p: mapping[w.p] })).sort((a, b) => a.p - b.p),
    round: g.round,
    early,
    first,
    loss,
  }
}
export function tournament(seeds = 24, legacy = false, offset = 0) {
  const report = {}
  for (const n of [2, 6]) {
    const result = {
      matches: 0,
      roles: Object.fromEntries(POLICIES.map((r) => [r, { seats: 0, wins: 0 }])),
      paths: {},
      pairs: {},
      openings: {},
      rounds: 0,
      mirroredMismatches: 0,
      reverseOrderMismatches: 0,
      bonusTrials: 0,
      bonusCrownChange: 0,
      bonusVerdictChanges: 0,
      earlyLossSeats: 0,
      earlyLossWins: 0,
      leaders: { land: { games: 0, wins: 0 }, income: { games: 0, wins: 0 } },
    }
    for (let index = 0; index < seeds; index++)
      for (let a = 0; a < 4; a++)
        for (let b = a + 1; b < 4; b++) {
          const roles =
            n === 2 ? [POLICIES[a], POLICIES[b]] : [...POLICIES, POLICIES[a], POLICIES[b]]
          const seed = 90817 + (index + offset) * 997 + a * 41 + b
          // Shuffle roles around the circle, then replay with a rotated map, opposite seat assignment and reversed sealing order.
          const layout = roles
            .map((_, i) => i)
            .sort((x, y) => noise(seed, 'seat' + x) - noise(seed, 'seat' + y))
          const mirrored = layout.map((s) => (s + (n === 2 ? 1 : 3)) % n)
          const x = play(roles, seed, index % 6, layout, false, legacy),
            y = play(roles, seed, (index + 1) % 6, mirrored, true, legacy)
          if (
            JSON.stringify(x) !==
            JSON.stringify(play(roles, seed, index % 6, layout, false, legacy, -1, true))
          )
            result.reverseOrderMismatches++
          const who = (index + a + b) % n,
            extra = play(roles, seed, index % 6, layout, false, legacy, who)
          const share = (g) => (g.winners.some((w) => w.p === who) ? 1 / g.winners.length : 0)
          result.bonusTrials++
          result.bonusCrownChange += share(extra) - share(x)
          if (JSON.stringify(x.winners) !== JSON.stringify(extra.winners))
            result.bonusVerdictChanges++
          if (JSON.stringify(x) !== JSON.stringify(y)) result.mirroredMismatches++
          for (const g of [x, y]) {
            result.matches++
            result.rounds += g.round
            for (const [i, r] of roles.entries()) {
              result.roles[r].seats++
              const prefix = r + ': ' + g.first[i]
              result.openings[prefix] = (result.openings[prefix] || 0) + 1
              if (g.loss[i]) result.earlyLossSeats++
            }
            const weights = roles.map((_, i) =>
              g.winners.some((w) => w.p === i) ? 1 / g.winners.length : 0,
            )
            for (const { p, reason } of g.winners) {
              const w = weights[p]
              result.roles[roles[p]].wins += w
              result.paths[reason] = (result.paths[reason] || 0) + w
              if (g.loss[p]) result.earlyLossWins += w
            }
            if (n === 2) {
              const pair = roles.join(' / ')
              result.pairs[pair] ??= [0, 0]
              weights.forEach((w, i) => (result.pairs[pair][i] += w))
            }
            for (const k of ['land', 'income']) {
              const values = g.early?.map((s) => s[k])
              if (!values) continue
              const max = Math.max(...values),
                leaders = values.flatMap((v, i) => (v === max ? [i] : []))
              if (leaders.length !== 1) continue
              result.leaders[k].games++
              result.leaders[k].wins += weights[leaders[0]]
            }
          }
        }
    report[n] = result
  }
  return report
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const seeds = Number(process.argv[2] || 24)
  if (!Number.isInteger(seeds) || seeds < 1 || seeds > 256)
    throw Error('Choose 1–256 seed families.')
  const offset = Number(process.argv.find((arg) => arg.startsWith('--offset='))?.slice(9) ?? 0)
  if (!Number.isSafeInteger(offset) || offset < 0) throw Error('Use a nonnegative integer offset.')
  console.log(
    JSON.stringify(
      {
        seeds,
        offset,
        topology: topology(process.argv.includes('--legacy')),
        results: tournament(seeds, process.argv.includes('--legacy'), offset),
      },
      null,
      2,
    ),
  )
}

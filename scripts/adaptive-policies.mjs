// Audit opponents. The planners receive the same seat projection as the browser.
import { connections, sites } from '../public/map.js'
import { prices } from '../engine.mjs'

function intelligence(v) {
  const relative = (id) => (id - v.home + sites.length) % sites.length
  const routes = connections(v).map((ns) => [...ns].sort((a, b) => relative(a) - relative(b)))
  const owned = sites
    .filter((s) => v.cells[s.id]?.owner === v.you)
    .sort((a, b) => relative(a.id) - relative(b.id))
  const hostile = (id) => v.cells[id]?.owner != null && v.cells[id].owner !== v.you
  const threat = (id) => Math.max(0, ...routes[id].filter(hostile).map((n) => v.cells[n].force - 1))
  const ports = owned.filter((s) => s.kind === 3 && v.cells[s.id].supplied)
  const beacons = owned.filter((s) => s.kind === 2 && v.cells[s.id].supplied)
  return { routes, owned, hostile, threat, ports, beacons }
}
function shuffleValue(seed, number) {
  let h = Math.imul(seed ^ number, 0x45d9f3b)
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
export function seededOrder(items, seed) {
  return items
    .map((item, i) => ({ item, rank: shuffleValue(seed, i + 1) }))
    .sort((a, b) => a.rank - b.rank)
    .map((s) => s.item)
}
function book(v) {
  const orders = [],
    used = new Set()
  let coin = v.coin
  function add(o) {
    if (!o || orders.length === 2 || prices[o.type] > coin || used.has(o.at ?? o.type)) return false
    used.add(o.at ?? o.type)
    coin -= prices[o.type]
    orders.push(o)
    return true
  }
  return { orders, add }
}
function connectingValue(v, routes, target) {
  // Count territory that would regain supply if this single province changed hands.
  const seen = new Set([target])
  if (target !== v.home && !routes[target].some((id) => v.cells[id]?.supplied)) return 0
  for (const id of seen)
    for (const n of routes[id]) if (v.cells[n]?.owner === v.you && !v.cells[n].supplied) seen.add(n)
  return seen.size - 1
}
// Surveyor evaluates the value of visible fronts, force left behind and routes reopened.
// It can abandon a beacon campaign for a port and discoveries when the front is blocked.
export function surveyor(v, seed) {
  const { routes, owned, hostile, threat, ports, beacons } = intelligence(v)
  const options = []
  const offer = (score, order) => options.push({ score, order })
  const horizon = v.limit - v.round + 1,
    sailing = ports.length > 0 && v.tech.length >= 2
  if (ports.length && v.tech.length === 3) offer(200, { type: 'expedition' })
  for (const { id, kind } of owned) {
    const c = v.cells[id],
      danger = threat(id),
      home = id === v.home
    if (c.supplied) {
      if (!c.market)
        offer(12 + Math.min(6, horizon) * 2 + (danger < c.force ? 5 : -10), {
          type: 'market',
          at: id,
        })
      offer(
        12 +
          Math.min(14, danger * 2) +
          (danger >= c.force && home ? 40 : 0) +
          (c.force <= 3 ? 10 : 0),
        { type: 'muster', at: id },
      )
    }
    for (const to of routes[id]) {
      const dest = v.cells[to]
      if (!dest || c.force < 2) continue
      if (dest.owner === v.you) {
        if (threat(to) >= dest.force && (to === v.home || sites[to].kind === 2))
          offer(to === v.home ? 72 : 42, { type: 'march', at: id, to, amount: c.force - 1 })
        continue
      }
      const guard = dest.force + Number(sites[to].kind === 1)
      const bonus = Number(c.supplied && v.tech.includes('cartography'))
      // Keep enough home defenders to tie a visible solo raid where possible.
      const amount = c.force - Math.max(1, home ? danger : Math.min(danger, 2))
      if (amount + bonus <= guard) continue
      const kindTo = sites[to].kind,
        recovery = connectingValue(v, routes, to)
      const nextBeacon = routes[to].some((n) => sites[n].kind === 2 && v.cells[n]?.owner !== v.you)
      const overreach = threat(to) > amount - Math.ceil(guard / 2)
      const value =
        25 +
        (kindTo === 2 ? 22 + beacons.length * 5 : 0) +
        (kindTo === 3 && !ports.length ? 14 : 0) +
        (nextBeacon ? 5 : 0) +
        (hostile(to) ? 7 : 0) +
        (dest.market ? 8 : 0) +
        recovery * 13 +
        (to === v.home ? 80 : 0) -
        (overreach ? 10 : 0) -
        (kind === 2 && danger > c.force - amount ? 10 : 0)
      offer(value, { type: 'march', at: id, to, amount })
    }
  }
  const study = ['banking', 'cartography', 'shipwrights'].find((t) => !v.tech.includes(t))
  if (study) offer(sailing ? 75 : v.income < 4 ? 45 : 31, { type: 'research', tech: study })
  const b = book(v)
  for (const { order } of seededOrder(options, seed + v.round * 131).sort(
    (a, b) => b.score - a.score,
  )) {
    if (sailing && v.tech.length === 3 && v.coin < 7 && prices[order.type]) continue
    b.add(order)
  }
  return b.orders
}
// Plot a short campaign to each unheld beacon. Only the first march is issued.
// Recompute the whole course next season after seeing the actual combat and supply.
export function pilot(v, seed) {
  const { routes, owned, threat, beacons } = intelligence(v),
    b = book(v)
  const candidates = []
  const canStudy = !v.tech.includes('cartography')
  for (const { id } of owned) {
    const c = v.cells[id]
    const departure = Math.max(1, id === v.home ? Math.min(c.force, threat(id)) : 1)
    function trace(at, path, force, risk, raised) {
      if (path.length === 3 || force < 1) return
      for (const to of routes[at]) {
        if (to === id || path.includes(to)) continue
        const t = v.cells[to],
          friendly = t?.owner === v.you
        // Unscouted intermediate provinces use their public starting guard as a hypothesis.
        const guard = (t?.force ?? (sites[to].kind === 1 ? 2 : 1)) + Number(sites[to].kind === 1)
        const bonus = Number(c.supplied && !canStudy)
        if (!friendly && force + bonus <= guard) continue
        const survivors = friendly ? force + t.force : Math.max(1, force - Math.ceil(guard / 2))
        const next = [...path, to]
        const danger = risk + Number(!t) * 2 + Math.min(5, Math.max(0, threat(to) - survivors))
        if (!friendly && sites[to].kind === 2) {
          const priority =
            90 -
            12 * next.length -
            danger * 2 -
            (raised ? 13 : 0) +
            Math.min(survivors, 4) +
            (t?.owner != null ? 3 : 0) +
            (beacons.length === 2 && next.length === 1 ? 40 : 0)
          const order = raised
            ? { type: 'muster', at: id }
            : { type: 'march', at: id, to: next[0], amount: c.force - departure }
          candidates.push({ priority, order, target: to })
        }
        trace(to, next, survivors - 1, danger, raised)
      }
    }
    trace(id, [], c.force - departure, 0, false)
    if (c.supplied)
      trace(id, [], c.force - departure + 3 + Number(v.tech.includes('shipwrights')), 0, true)
  }
  const objectives = new Set(),
    destinations = new Set()
  const ranked = seededOrder(candidates, seed + v.round * 197).sort(
    (a, b) => b.priority - a.priority,
  )
  for (const { order, target } of ranked) {
    if (objectives.has(target) || destinations.has(order.to)) continue
    if (b.add(order)) {
      objectives.add(target)
      if (order.type === 'march') destinations.add(order.to)
    }
  }
  if (canStudy) b.add({ type: 'research', tech: 'cartography' })
  for (const s of owned
    .filter((s) => v.cells[s.id].supplied)
    .sort((a, b) => threat(b.id) - threat(a.id)))
    b.add({ type: 'muster', at: s.id })
  return b.orders
}
// Quartermaster uses a priority schedule. It handles a threatened capital first,
// then a port/expedition deadline or a safe economic order, then a local sortie.
export function quartermaster(v, seed) {
  const { routes, owned, threat, ports, beacons } = intelligence(v),
    b = book(v)
  const ordered = seededOrder(owned, seed + v.round * 173)
  const home = v.cells[v.home],
    study = ['banking', 'shipwrights', 'cartography'].find((t) => !v.tech.includes(t))
  if (home?.owner === v.you && threat(v.home) >= home.force) {
    b.add({ type: 'muster', at: v.home })
    const donor = ordered
      .filter((s) => routes[s.id].includes(v.home) && v.cells[s.id].force >= 3)
      .sort((a, b) => v.cells[b.id].force - v.cells[a.id].force)[0]
    if (donor)
      b.add({ type: 'march', at: donor.id, to: v.home, amount: v.cells[donor.id].force - 1 })
  }
  const marches = []
  for (const s of ordered)
    for (const to of routes[s.id]) {
      const c = v.cells[s.id],
        t = v.cells[to]
      if (!t || t.owner === v.you) continue
      const reserve = s.id === v.home ? Math.max(2, threat(s.id)) : 1
      const strength = c.force - reserve,
        guard = t.force + Number(sites[to].kind === 1)
      if (strength + Number(c.supplied && v.tech.includes('cartography')) <= guard) continue
      marches.push({ type: 'march', at: s.id, to, amount: strength })
    }
  const take = (check) => marches.find((m) => check(m.to))
  if (ports.length && v.tech.length === 3) b.add({ type: 'expedition' })
  if (beacons.length >= 2) b.add(take((id) => sites[id].kind === 2))
  if (!ports.length) b.add(take((id) => sites[id].kind === 3))
  if (study) b.add({ type: 'research', tech: study })
  b.add(take((id) => id === v.home))
  if (!study && ports.length && v.coin < 7) return b.orders
  for (const s of ordered.filter(
    (s) => v.cells[s.id].supplied && !v.cells[s.id].market && threat(s.id) < v.cells[s.id].force,
  ))
    b.add({ type: 'market', at: s.id })
  b.add(take((id) => sites[id].kind === 2 || v.cells[id].market))
  b.add(marches[0])
  for (const s of ordered
    .filter((s) => v.cells[s.id].supplied)
    .sort((a, b) => v.cells[a.id].force - v.cells[b.id].force))
    b.add({ type: 'muster', at: s.id })
  return b.orders
}

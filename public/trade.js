import { ports, portRing, freightCuts } from './great-chart.js'
import { sites } from './map.js'
export const goods = ['Saffron', 'Indigo', 'Cedar']
export const specialties = { pilotage: 'Storm pilot', hold: 'Deep hold', factor: 'Port factor', packet: 'Packet service' }
export const concessions = { cooperage: 'Cooperage', auction: 'Auction hall' }
export const exportsByPort = [0, 1, 2, 1, 2, 0]
export const portName = (id) => id < 6 ? sites[id * 4].name : ports[id]
export const exportGood = (id, chart) => (chart === 'soundings' ? portRing.indexOf(id) % 3 : chart === 'straits' ? id % 3 : exportsByPort[id])
export const demandGood = (id, chart) =>
  chart === 'soundings' ? (portRing.indexOf(id)+1)%3 : chart === 'straits' ? (id + 1) % 3 : exportsByPort[(id + 3) % 6]
export const capacity = (ship) => (ship.specialty === 'hold' ? 3 : 2)
export const offer = (stock) =>
  stock <= 1 ? 5 : stock <= 3 ? 4 : stock <= 5 ? 3 : stock <= 7 ? 2 : 1
export const ask = (stock) => offer(stock) + 1
export const tradeTypes = ['freight', 'divert', 'layover', 'specialize', 'concession']
export function coastalSeparation(origin, port) {
  const span = Math.abs(portRing.indexOf(origin) - portRing.indexOf(port))
  return Math.min(span, portRing.length - span)
}
// The clearing bid includes every simultaneous delivery. Each customs house seals one page.
export function packetRenown(m, ship, port, good, amount, clearingBid) {
  if (!m.packetService || ship.specialty !== 'packet' || amount < 2 || clearingBid < 4 ||
      coastalSeparation(ship.voyage?.origin ?? ship.port, port) < 3 ||
      good !== demandGood(port, m.chart) || ship.packetCalls?.includes(port)) return 0
  return 3
}
export function freightCost(m, o) {
  return o.type === 'specialize' || o.type === 'concession'
    ? 3
    : o.type === 'freight'
      ? ask(m.ports[m.ship.port].stock[o.good]) * o.amount -
        Number(
          o.amount > 0 &&
            m.licensed &&
            m.ship.quay?.kind === 'cooperage' &&
            m.ship.quay.port === m.ship.port,
        )
      : 0
}
// Current-stock estimate used by the exchange, the server's booking slip and the practice captain.
export function voyageQuote(m, c, round, waitOneTide = false) {
  const s = m.ship,
    v = s.voyage,
    unchanged = v && c.to === v.to && c.style === v.course
  const path = unchanged ? v.legs : course(s.port, c.to, c.style, m.chart)
  const legs = schedule(
    s.port,
    path,
    round + (v ? Number(waitOneTide) : 1),
    m.phase,
    s.specialty,
    v?.cleared === path[0],
    m.weatherVersion,
    m.chart,
  )
  const amount = v?.amount ?? c.amount,
    good = v?.good ?? c.good
  const paid = v?.paid ?? freightCost(m, { type: 'freight', amount, good })
  const stock = m.ports[c.to].stock[good]
  const floor = v
    ? unchanged
      ? v.floor
      : 0
    : s.specialty === 'factor'
      ? Math.max(1, offer(stock) - 1)
      : 0
  const eta = legs.at(-1)?.arrive ?? round
  let arrivalStock = stock
  if (m.weatherVersion === 2) {
    for (let tide = round; tide < eta; tide++) {
      const { production, consumption } = marketCycle(m, c.to, good, tide)
      arrivalStock = Math.max(0, Math.min(10, arrivalStock + production - consumption))
    }
  }
  const bid = Math.max(floor, offer(arrivalStock + Math.floor(amount / 2)))
  const handling = amount && (v?.handling || legs.some((l) => l.delay)) ? 2 : 0
  const premium = Number(
    amount >= 2 && m.licensed && s.quay?.kind === 'auction' && s.quay.port === c.to,
  )
  const gross = Math.max(0, amount * bid - handling) + premium
  return {
    legs,
    eta,
    arrivalStock,
    bid,
    paid,
    handling,
    premium,
    gross,
    renown: packetRenown(m, s, c.to, good, amount, bid),
    net: gross - paid,
  }
}
// Only the captain's own bill of lading and the public port bulletins enter this comparison.
export function sailingOptions(m, round, limit) {
  const ship = m.ship, cargo = ship.voyage
  if (!cargo) return null
  const booked = { to: cargo.to, style: cargo.course }
  const sail = voyageQuote(m, booked, round)
  const wait = voyageQuote(m, booked, round, true)
  let alternate = null
  for (let to = 0; cargo.amount && to < m.ports.length; to++) {
    if (to === ship.port || to === cargo.origin) continue
    for (const style of ['coast', 'passage']) {
      const path = course(ship.port, to, style, m.chart)
      if (to === cargo.to && (style === cargo.course || path.join(',') === cargo.legs.join(','))) continue
      const quote = voyageQuote(m, { to, style }, round)
      // A diversion may rescue a late shipment. Never recommend missing council or
      // pushing the delivery further away just to chase a distant advertised bid.
      if (quote.eta > Math.min(sail.eta, limit)) continue
      const value = quote.net + quote.renown
      const prior = alternate ? alternate.net + alternate.renown : -Infinity
      if (value > prior || (value === prior && quote.eta < alternate.eta)) {
        alternate = { ...quote, to, style }
      }
    }
  }
  return { sail, wait, alternate }
}

export function visibleCourse(m, to, style) {
  if (style !== 'passage') return style
  if (m.ship.voyage?.to === to && m.ship.voyage.course === style) return style
  const path = course(m.ship.port, to, style, m.chart)
  const calls = [m.ship.port, ...path]
  return path.some((stop,i) => isOpen(calls[i], stop, m.chart)) ? 'passage' : 'coast'
}

export function course(from, to, style, chart) {
  if (from === to) return []
  if (chart === 'soundings') {
    const queue = [[from]], seen = new Set([from])
    for (const path of queue) {
      const at = path.at(-1), i = portRing.indexOf(at)
      const neighbours = [portRing[(i+1)%12],portRing[(i+11)%12]]
      if (style === 'passage') for (const [u,v] of freightCuts) {
        if (u===at || v===at) neighbours.push(u===at ? v : u)
      }
      for (const n of neighbours) {
        if (n===to) return [...path.slice(1),n]
        if (!seen.has(n)) {seen.add(n);queue.push([...path,n])}
      }
    }
    throw Error('Uncharted trading haven.')
  }
  const diff = (to - from + 6) % 6
  // Passages connect the opposite roadstead; the coastal road is a ring of six havens.
  const coast = (at, target) => {
    const forward = (target - at + 6) % 6,
      step = forward <= 3 ? 1 : -1,
      legs = []
    while (at !== target) {
      at = (at + step + 6) % 6
      legs.push(at)
    }
    return legs
  }
  if (style !== 'passage' || diff < 2 || diff > 4) return coast(from, to)
  const first = (from + (chart === 'straits' ? (diff === 4 ? 4 : 2) : 3)) % 6
  return [first, ...coast(first, to)]
}
export const isOpen = (a, b, chart) =>
  chart === 'soundings' ? freightCuts.some(([u,v])=>u===a&&v===b||u===b&&v===a) : chart === 'straits' ? [2, 4].includes(Math.abs(a - b)) : Math.abs(a - b) === 3
export function squall(a, b, round, phase, chart) {
  const lane = chart === 'straits' ? ((a + 2) % 6 === b ? a : b) : Math.min(a, b)
  return isOpen(a, b, chart) && (lane + round + phase) % 3 === 0
}
// The rain bank moves one island per tide. The following wind reverses after each circuit.
export function regionalFront(round, phase, chart) {
  if (chart === 'soundings') {
    const tide=round+phase, ix=(12-tide%12)%12, step=Math.floor(tide/12)%2 ? -1 : 1
    return {rain:portRing[ix],wind:[2,3,4].map(n=>portRing[(ix+n*step+12)%12])}
  }
  const clock = round + phase
  const rain = (6 - (clock % 6)) % 6,
    direction = Math.floor(clock / 6) % 2 === 0 ? 1 : -1
  const start = (rain + 2 * direction + 6) % 6
  return { rain, wind: [start, (start + direction + 6) % 6, (start + 2 * direction + 6) % 6] }
}
// Of the three goods (0 + 1 + 2), the bonded stores carry the one neither grown nor sought locally.
export const warehouseGood = (port, chart) => 3 - exportGood(port, chart) - demandGood(port, chart)
export function marketCycle(m, port, good, round) {
  const rain = m.weatherVersion === 2 && regionalFront(round, m.phase, m.chart).rain === port
  return {
    production: rain
      ? 2 * Number(good === warehouseGood(port, m.chart))
      : Number(good === exportGood(port, m.chart)),
    consumption: Number(
      good === demandGood(port, m.chart) ||
        (good !== exportGood(port, m.chart) &&
          (m.chart === 'straits' ? round % 4 === 0 : (port + good + round) % 4 === 0)),
    ),
  }
}
export function windRun(version, phase, round, start, next, after, chart) {
  if (version !== 2 || after === undefined) return false
  const { wind } = regionalFront(round, phase, chart)
  return start === wind[0] && next === wind[1] && after === wind[2]
}
export function schedule(start, path, round, phase, specialty, cleared = false, version, chart) {
  const legs = []
  let at = start,
    tide = round
  for (let i = 0; i < path.length; i++) {
    const to = path[i]
    const rough = squall(at, to, tide, phase, chart),
      delay = rough && specialty !== 'pilotage' && !cleared
    const wind = windRun(version, phase, tide, at, to, path[i + 1], chart)
    legs.push({ from: at, to, round: tide, rough, delay, arrive: tide + Number(delay), wind })
    at = to
    if (wind) {
      at = path[++i]
      legs.push({
        from: to,
        to: at,
        round: tide,
        rough: false,
        delay: false,
        arrive: tide,
        wind: true,
      })
    }
    tide += 1 + Number(delay)
    cleared = false
  }
  return legs
}

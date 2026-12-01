import { sites } from './map.js'
export const goods = ['Saffron', 'Indigo', 'Cedar']
export const specialties = { pilotage: 'Storm pilot', hold: 'Deep hold', factor: 'Port factor' }
export const concessions = { cooperage: 'Cooperage', auction: 'Auction hall' }
export const exportsByPort = [0, 1, 2, 1, 2, 0]
export const portName = (id) => sites[id * 4].name
export const demandGood = (id) => exportsByPort[(id + 3) % 6]
export const capacity = (ship) => (ship.specialty === 'hold' ? 3 : 2)
export const offer = (stock) =>
  stock <= 1 ? 5 : stock <= 3 ? 4 : stock <= 5 ? 3 : stock <= 7 ? 2 : 1
export const ask = (stock) => offer(stock) + 1
export const tradeTypes = ['freight', 'divert', 'layover', 'specialize', 'concession']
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
export function voyageQuote(m, c, round) {
  const s = m.ship,
    v = s.voyage,
    unchanged = v && c.to === v.to && c.style === v.course
  const path = unchanged ? v.legs : course(s.port, c.to, c.style)
  const legs = schedule(
    s.port,
    path,
    round + (v ? 0 : 1),
    m.phase,
    s.specialty,
    v?.cleared === path[0],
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
  const bid = Math.max(floor, offer(stock + Math.floor(amount / 2)))
  const handling = amount && (v?.handling || legs.some((l) => l.delay)) ? 2 : 0
  const premium = Number(
    amount >= 2 && m.licensed && s.quay?.kind === 'auction' && s.quay.port === c.to,
  )
  const gross = Math.max(0, amount * bid - handling) + premium
  return {
    legs,
    eta: legs.at(-1)?.arrive ?? round,
    bid,
    paid,
    handling,
    premium,
    gross,
    net: gross - paid,
  }
}
export function course(from, to, style) {
  if (from === to) return []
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
  return style === 'passage' && diff >= 2 && diff <= 4
    ? [(from + 3) % 6, ...coast((from + 3) % 6, to)]
    : coast(from, to)
}
export const isOpen = (a, b) => Math.abs(a - b) === 3
export function squall(a, b, round, phase) {
  return isOpen(a, b) && (Math.min(a, b) + round + phase) % 3 === 0
}
export function schedule(start, path, round, phase, specialty, cleared = false) {
  const legs = []
  let at = start,
    tide = round
  for (const to of path) {
    const rough = squall(at, to, tide, phase),
      delay = rough && specialty !== 'pilotage' && !cleared
    legs.push({ from: at, to, round: tide, rough, delay, arrive: tide + Number(delay) })
    tide += 1 + Number(delay)
    at = to
    cleared = false
  }
  return legs
}

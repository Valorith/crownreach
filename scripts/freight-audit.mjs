// Paired rule-of-thumb check: keep the same seat, enemies and nonshipping planner.
// A shipping captain may replace one order when a single voyage estimates a profit.
import { createGame, resolve, seal, validate, view } from '../engine.mjs'
import { plan } from './balance.mjs'
import { seededOrder } from './adaptive-policies.mjs'
import { course, schedule, ask, offer, capacity } from '../public/trade.js'
function booking(v) {
  const m = v.trade,
    s = m.ship
  if (s.voyage) return null
  const options = []
  for (let to = 0; to < 6; to++)
    if (to !== s.port)
      for (let good = 0; good < 3; good++)
        for (const style of ['passage', 'coast']) {
          const stock = m.ports[s.port].stock[good],
            price = ask(stock),
            amount = Math.min(capacity(s), stock, Math.floor(v.coin / price))
          if (!amount) continue
          const legs = schedule(
            s.port,
            course(s.port, to, style),
            v.round + 1,
            m.phase,
            s.specialty,
          )
          if (legs.at(-1).arrive > v.limit) continue
          const margin =
            amount * (offer(m.ports[to].stock[good] + Math.floor(amount / 2)) - price) -
            (legs.some((l) => l.delay) ? 2 : 0)
          if (margin > 0)
            options.push({
              rank: margin / (legs.at(-1).arrive - v.round + 1),
              order: { type: 'freight', good, to, course: style, amount },
            })
        }
  return options.sort((a, b) => b.rank - a.rank)[0]?.order
}
import { merchantOrder } from '../trade.mjs'
function run(n, seed, freight, role) {
  const roles = [
    role,
    ...(n === 2 ? ['Exchange'] : ['Exchange', 'Expansion', 'Bastion', 'Maneuver', 'Exchange']),
  ]
  const g = createGame(
    roles.map((name) => ({ name })),
    seed % 6,
    seededOrder(
      roles.map((_, i) => i),
      seed + 17,
    ),
  )
  let deliveries = 0,
    net = 0
  while (!g.finished) {
    const books = roles.map((r, p) => plan(view(g, p), r, seed + p * 173))
    if (freight && !books[0].some((o) => o.type === 'expedition')) {
      const specialty = typeof freight === 'string' && freight !== 'uncommissioned'
      const afterDelivery = specialty && freight.startsWith('earned-')
      const commission =
        specialty &&
        !g.trade.ships[0].specialty &&
        (afterDelivery
          ? g.trade.ships[0].receipt && g.players[0].coin >= 3 && g.round < 11
          : g.round === 1)
      const o = commission
        ? { type: 'specialize', specialty: freight.replace('earned-', '') }
        : typeof freight === 'string'
          ? merchantOrder(view(g, 0))
          : booking(view(g, 0))
      if (o) {
        const first = books[0].find((other) => {
          try {
            validate(g, 0, [o, other])
            return true
          } catch {
            return false
          }
        })
        books[0] = first ? [o, first] : [o]
      }
    }
    const round = g.round
    books.forEach((b, p) => seal(g, p, b))
    resolve(g)
    const receipt = g.trade.ships[0].receipt
    if (receipt?.round === round) {
      net += receipt.gross - receipt.paid
      deliveries++
    }
  }
  return {
    wins: g.finished.winners.some((w) => w.p === 0) ? 1 / g.finished.winners.length : 0,
    deliveries,
    net,
  }
}
for (const n of [2, 6])
  for (const role of ['Maneuver', 'Exchange', 'Expansion']) {
    const variants = process.argv.includes('--commissions')
      ? [
          false,
          'uncommissioned',
          'pilotage',
          'hold',
          'factor',
          'earned-pilotage',
          'earned-hold',
          'earned-factor',
        ]
      : [false, true]
    const raw = variants.map((freight) => {
      let wins = 0,
        deliveries = 0,
        net = 0,
        maxNet = 0
      for (let i = 0; i < 24; i++) {
        const r = run(n, 19073 + i * 977, freight, role)
        wins += r.wins
        deliveries += r.deliveries
        net += r.net
        maxNet = Math.max(maxNet, r.net)
      }
      return { freight, wins, deliveries, net, maxNet }
    })
    console.log(JSON.stringify({ seats: n, role, matchesPerVariant: 24, results: raw }))
  }

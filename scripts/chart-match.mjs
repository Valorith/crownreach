import { createGame, view, validate, resolve, seal } from '../engine.mjs'
import { pilot, quartermaster, surveyor } from './adaptive-policies.mjs'
import { merchantOrder } from '../trade.mjs'

export function runChart(seed, rotation, seats, roles, chart, options = {}) {
  const g = createGame(
      roles.map((name) => ({ name })),
      rotation,
      seats,
      chart,
    ),
    openings = []
  if (options.phase !== undefined) g.trade.phase = options.phase
  let clashes = 0
  let net = 0,
    deliveries = 0
  while (!g.finished) {
    const r = g.round
    g.players.forEach((_, p) => {
      const v = view(g, p),
        role = roles[p],
        salt = options.mirror ? seed : seed + p * 701
      let orders = {
        Pilot: pilot,
        Surveyor: surveyor,
        Scholar: quartermaster,
        Merchant: options.armed ? pilot : quartermaster,
      }[role](v, salt)
      if (
        role === 'Merchant' &&
        (!options.oneVoyage || !v.trade.ship.receipt) &&
        !orders.some((o) => o.type === 'expedition')
      ) {
        const ship = merchantOrder(v)
        if (ship) {
          const second = orders.find((o) => {
            try {
              validate(g, p, [ship, o])
              return true
            } catch {
              return false
            }
          })
          orders = second ? [ship, second] : [ship]
        }
      }
      if (r <= 3) openings.push(JSON.stringify(orders))
      seal(g, p, orders)
    })
    resolve(g)
    clashes += g.clashes.filter(
      ({ outcome }) => outcome.strengths.filter(({ house }) => house !== null).length >= 2,
    ).length
    for (const s of g.trade.ships)
      if (s.receipt?.round === r) {
        net += s.receipt.gross - s.receipt.paid
        deliveries++
      }
  }
  return {
    clashes,
    winningHarbours: g.finished.winners.map((w) => g.players[w.p].home / 4),
    winners: g.finished.winners.map((w) => roles[w.p]),
    path: g.finished.winners[0].reason,
    openings,
    net,
    deliveries,
  }
}

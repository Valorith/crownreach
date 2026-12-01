// Pair each docked decision with the same holdings, purse, cargo prices and offshore squalls.
// Moving the coastal front three islands changes only rain and following winds.
import { createGame, view, seal, resolve } from '../engine.mjs'
import { merchantOrder } from '../trade.mjs'
import { goods, portName } from '../public/trade.js'
const totals = {
  decisions: 0,
  changed: 0,
  buyer: 0,
  cargo: 0,
  course: 0,
  wait: 0,
  windRuns: 0,
  rainLots: 0,
  overflow: 0,
}
const examples = []
const describe = (o) => (o ? goods[o.good] + ' to ' + portName(o.to) + ' by ' + o.course : 'wait')
for (let rotation = 0; rotation < 6; rotation++) {
  const game = createGame(
    Array.from({ length: 6 }, (_, i) => ({ name: 'Skipper ' + i })),
    rotation,
  )
  while (!game.finished) {
    const plans = game.players.map((_, p) => {
      const v = view(game, p),
        o = merchantOrder(v)
      if (!v.trade.ship.voyage && game.round < v.limit) {
        const twin = structuredClone(v)
        twin.trade.phase = (v.trade.phase + 3) % 6
        const other = merchantOrder(twin)
        totals.decisions++
        if (JSON.stringify(o) !== JSON.stringify(other)) {
          totals.changed++
          if (!o || !other) totals.wait++
          else {
            totals.buyer += Number(o.to !== other.to)
            totals.cargo += Number(o.good !== other.good)
            totals.course += Number(o.course !== other.course)
          }
          if (examples.length < 4)
            examples.push({
              rotation,
              season: game.round,
              port: portName(v.trade.ship.port),
              observed: describe(o),
              shifted: describe(other),
            })
        }
      }
      return o ? [o] : []
    })
    plans.forEach((orders, p) => seal(game, p, orders))
    resolve(game)
    totals.windRuns += game.trade.ships.filter((s) => s.lastLeg?.via !== undefined).length
    for (const port of game.trade.ports)
      for (const flow of port.flows) {
        totals.rainLots += flow.produced > 1 ? flow.produced : 0
        totals.overflow += flow.overflow
      }
  }
}
console.log(JSON.stringify({ totals, examples }, null, 2))

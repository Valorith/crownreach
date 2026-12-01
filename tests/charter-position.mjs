import { createGame, resolve, seal } from '../engine.mjs'
import { plan, random } from '../scripts/soundings-audit.mjs'

// Ten completed seasons of legal orders. On season eleven Evensong can declare,
// Kingsport can reach its scouted roadstead, and three fleets cannot see that tile.
export function charterPosition(seats) {
  const policies = ['frontier', 'charter', 'merchant', 'patrol', 'charter', 'merchant']
  const game = createGame(seats ?? policies.map((name) => ({ name })), 0, undefined, 'soundings')
  // Replay the original charter scenario with its historical trading policy.
  delete game.trade.packetService
  delete game.trade.sailingOrders
  while (game.round < 11 && !game.finished) {
    const orders = policies.map((k, p) => plan(game, p, k, random(p * 503 + game.round * 1031)))
    orders.forEach((book, p) => seal(game, p, book))
    resolve(game)
  }
  return game
}
export const claimant = 4,
  defender = 3,
  observer = 1

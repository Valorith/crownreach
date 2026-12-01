import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createGame, botPlan, seal, resolve, supply } from '../engine.mjs'
const rows = (n) => Array.from({ length: n }, (_, i) => ({ name: 'House ' + i }))
function play(g) {
  while (!g.finished) {
    const orders = g.players.map((_, i) => botPlan(g, i))
    orders.forEach((o, i) => seal(g, i, o))
    resolve(g)
  }
  return { round: g.round, wins: g.finished.winners, scores: g.finished.scores }
}
test('Rotating identical strategies across all six island layouts yields the same result', () => {
  for (let n = 2; n <= 6; n++) {
    const baseline = play(createGame(rows(n)))
    for (let r = 1; r < 6; r++) assert.deepEqual(play(createGame(rows(n), r)), baseline)
  }
})
test('Each captain receives every five-house flank condition equally over all possible seat assignments', () => {
  const seats = rows(5),
    budget = [0, 0, 0, 0, 0],
    pressured = [0, 0, 0, 0, 0]
  let count = 0
  function check(order) {
    if (order.length < 5) {
      for (let i = 0; i < 5; i++) if (!order.includes(i)) check([...order, i])
      return
    }
    count++
    const g = createGame(seats, 0, order)
    for (const [p, h] of g.players.entries()) {
      budget[p] += h.coin
      if (h.coin === 6) pressured[p]++
      assert.equal(supply(g, p).size, 1)
    }
  }
  check([])
  assert.equal(count, 120)
  assert.equal(new Set(budget).size, 1)
  assert.deepEqual(pressured, [72, 72, 72, 72, 72])
})

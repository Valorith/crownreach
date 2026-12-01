import test from 'node:test'
import assert from 'node:assert/strict'
import { createGame, view, seal, resolve } from '../engine.mjs'
import {
  regionalFront,
  windRun,
  marketCycle,
  warehouseGood,
  exportsByPort,
  voyageQuote,
  offer,
} from '../public/trade.js'
const newTable = () => createGame([{ name: 'A' }, { name: 'B' }])
const advance = (g, first = []) => {
  seal(g, 0, first)
  seal(g, 1, [])
  resolve(g)
}
test('Every haven receives both wind directions and two rain tides per twelve seasons', () => {
  for (let phase = 0; phase < 6; phase++) {
    const dates = Array.from({ length: 12 }, (_, i) => regionalFront(i + 1, phase))
    for (let p = 0; p < 6; p++) {
      assert.equal(dates.filter((f) => f.rain === p).length, 2)
      for (const next of [(p + 1) % 6, (p + 5) % 6])
        assert.equal(dates.filter((f) => f.wind[0] === p && f.wind[1] === next).length, 1)
    }
  }
})
test('A scheduled coastal window carries two connected legs; legacy cargo takes its original route', () => {
  const g = newTable(),
    m = g.trade,
    { wind } = regionalFront(2, m.phase),
    [start, via, to] = wind
  m.ships[0].port = start
  const order = { type: 'freight', good: exportsByPort[start], amount: 2, to, course: 'coast' }
  const legacy = structuredClone(g)
  delete legacy.trade.weatherVersion
  const style = { ...order, style: order.course }
  assert.equal(voyageQuote(view(g, 0).trade, style, 1).eta, 2)
  assert.equal(voyageQuote(view(legacy, 0).trade, style, 1).eta, 3)
  advance(legacy, [order])
  advance(g, [order])
  const midway = JSON.parse(JSON.stringify(g))
  advance(g)
  advance(midway)
  assert.deepEqual(g, midway)
  assert.deepEqual(m.ships[0].lastLeg, { from: start, via, to, round: 2 })
  assert.equal(m.ships[0].ledger.length, 1)
  assert.deepEqual(m.ships[0].receipt.windCalls, [via])
  assert.equal(view(g, 1).trade.ship.receipt, null)
  assert.equal(m.ships[0].receipt.booked.bid, m.ships[0].receipt.bid)
  advance(legacy)
  assert.equal(legacy.trade.ships[0].port, via)
  assert.equal(legacy.trade.ships[0].receipt, null)
  advance(legacy)
  assert.equal(legacy.trade.ships[0].receipt.round, 3)
  assert(!('weatherVersion' in view(legacy, 0).trade))
  assert(!windRun(2, m.phase, 2, to, via, start))
})
test('The same one-leg sale clears at a profit in dry weather and breaks even in rain; the alternate buyer stays profitable', () => {
  const table = newTable(),
    good = 1
  table.trade.ships[0].port = 1
  table.trade.ports[1].stock[good] = 4
  for (const port of [0, 2]) table.trade.ports[port].stock[good] = 2
  const returns = []
  for (const phase of [0, 3])
    for (const to of [2, 0]) {
      const g = structuredClone(table)
      g.trade.phase = phase
      const order = { type: 'freight', good, amount: 1, to, course: 'coast' }
      const forecast = voyageQuote(view(g, 0).trade, { ...order, style: 'coast' }, 1)
      advance(g, [order])
      advance(g)
      const r = g.trade.ships[0].receipt
      assert.equal(r.gross - r.paid, forecast.net)
      returns.push(forecast.net)
    }
  assert.deepEqual(returns, [1, 1, 0, 1])
})
test('Rain replaces a regional export with warehouse lots after settlement; alternative destination forecasts reflect that timing', () => {
  const g = newTable(),
    m = g.trade,
    { rain } = regionalFront(1, m.phase)
  const exportGood = exportsByPort[rain],
    spare = warehouseGood(rain),
    port = m.ports[rain]
  port.stock = [4, 4, 4]
  m.ships[0].port = (rain + 1) % 6
  const legacy = structuredClone(g)
  delete legacy.trade.weatherVersion
  assert.equal(marketCycle(m, rain, exportGood, 1).production, 0)
  assert.equal(marketCycle(m, rain, spare, 1).production, 2)
  const choice = { good: spare, to: rain, style: 'coast', amount: 1 }
  const q = voyageQuote(view(g, 0).trade, choice, 1)
  advance(g)
  advance(legacy)
  assert.equal(port.flows[exportGood].produced, 0)
  assert.equal(port.flows[spare].produced, 2)
  assert.equal(port.stock[spare], legacy.trade.ports[rain].stock[spare] + 2)
  assert.equal(port.stock[exportGood], legacy.trade.ports[rain].stock[exportGood] - 1)
  assert.equal(q.bid, offer(port.stock[spare]))
  assert.equal(view(g, 1).trade.ports[rain].flows[spare].produced, 2)
})

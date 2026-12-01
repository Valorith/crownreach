import test from 'node:test'
import assert from 'node:assert/strict'
import { createGame, seal, resolve, validate, view } from '../engine.mjs'
import { ask, offer, course, schedule } from '../public/trade.js'
const create = () => createGame([{ name: 'Rowan' }, { name: 'Mira' }])
const load = (to, good = 0, amount = 2, style = 'passage') => ({
  type: 'freight',
  good,
  amount,
  to,
  course: style,
})
function tide(g, ...books) {
  g.players.forEach((_, p) => seal(g, p, books[p] || []))
  resolve(g)
}
test('Scarce lots clear fairly in one batch at the posted quote; arrival bids respond to volume', () => {
  const g = create(),
    m = g.trade
  for (const ship of m.ships) ship.port = 0
  m.ports[0].stock[0] = 3
  g.players.forEach((h) => (h.coin = 20))
  const reverse = structuredClone(g)
  tide(g, [load(3)], [load(3)])
  seal(reverse, 1, [load(3)])
  seal(reverse, 0, [load(3)])
  resolve(reverse)
  assert.deepEqual(reverse, g)
  assert.deepEqual(m.ships.map((s) => s.voyage.amount).sort(), [1, 2])
  assert.equal(
    m.ships.reduce((n, s) => n + s.voyage.paid, 0),
    15,
  )
  assert.equal(m.ports[0].stock[0], 1)
  assert(ask(m.ports[0].stock[0]) > ask(3))
  assert.equal(view(g, 0).trade.ships, undefined)
  assert(!view(g, 1).events.some((e) => e.includes('Loaded ' + m.ships[0].voyage.amount + ' of')))
  m.ports[3].stock[0] = 1
  tide(g)
  const receipts = m.ships.map((s) => s.receipt)
  assert(receipts.every((r) => r && r.gross / r.amount === offer(1 + Math.floor(3 / 2))))
  assert.equal(m.ports[3].stock[0], 3)
  const money = g.players.map((h) => h.coin)
  assert.throws(() => resolve(g))
  tide(g)
  assert.deepEqual(
    m.ships.map((s) => s.receipt),
    receipts,
  )
  g.players.forEach((h, i) => assert.equal(h.coin, money[i] + 2))
})
test('A fixed pair of bidders splits first priority across successive seasons', () => {
  const recipients = []
  for (let round = 1; round <= 4; round++) {
    const g = create()
    g.round = round
    g.trade.ships.forEach((s) => (s.port = 1))
    g.players.forEach((h) => (h.coin = 8))
    g.trade.ports[1].stock[0] = 1
    tide(g, [load(2, 0, 1)], [load(2, 0, 1)])
    recipients.push(g.trade.ships.findIndex((s) => s.voyage))
  }
  assert.notEqual(recipients[0], recipients[1])
  assert.deepEqual(recipients.slice(0, 2), recipients.slice(2))
})
test('Forecast, sheltered relay, diversion, idle ballast and legacy charts use the authoritative fleet', () => {
  const g = create()
  g.trade.phase = 1
  assert.equal(schedule(0, course(0, 3, 'passage'), 2, 1, null)[0].delay, true)
  assert.deepEqual(course(0, 3, 'coast'), [1, 2, 3])
  tide(g, [load(3)])
  tide(g)
  assert.equal(g.trade.ships[0].port, 0)
  assert(view(g, 0).events.some((e) => e.includes('Squall')))
  assert.throws(() => validate(g, 0, [load(2)]))
  tide(g, [{ type: 'divert', to: 3, course: 'coast' }])
  assert.equal(g.trade.ships[0].port, 1)
  assert.throws(() => validate(g, 0, [{ type: 'divert', to: 0, course: 'coast' }]))
  tide(g, [{ type: 'layover' }])
  assert.equal(g.trade.ships[0].port, 1)
  tide(g)
  tide(g)
  assert.equal(g.trade.ships[0].receipt.port, 3)
  tide(g, [load(4, 1, 0, 'coast')])
  tide(g)
  assert.equal(g.trade.ships[0].receipt.gross, 0)
  delete g.trade
  assert.equal(view(g, 0).trade, null)
  assert.throws(() => validate(g, 0, [load(3)]))
  tide(g)
})
test('A factor locks the opening destination bid before simultaneous competing loads', () => {
  const g = create()
  g.trade.ships[0].specialty = 'factor'
  g.trade.ports[3].stock[0] = 4
  g.players[1].coin = 12
  tide(g, [load(3)], [load(0)])
  assert.equal(g.trade.ships[0].voyage.floor, offer(4) - 1)
})
test('A supplied port sustains one independent concession and loses its benefit when cut off', () => {
  const g = create()
  g.players[0].coin = 20
  tide(g, [{ type: 'concession', kind: 'cooperage' }])
  assert(view(g, 0).trade.licensed)
  assert.throws(() => validate(g, 0, [{ type: 'concession', kind: 'auction' }]))
  assert.doesNotThrow(() => validate(g, 0, [{ type: 'specialize', specialty: 'factor' }]))
  tide(g, [load(3, 0, 2)])
  assert.equal(g.trade.ships[0].voyage.paid, 3)
  const lost = create()
  lost.trade.ships[0].quay = { kind: 'cooperage', port: 0 }
  lost.cells[0].owner = 1
  assert.equal(view(lost, 0).trade.licensed, false)
  tide(lost, [load(3)])
  assert.equal(lost.trade.ships[0].voyage.paid, 4)
  const h = create()
  tide(h, [{ type: 'concession', kind: 'auction' }])
  h.trade.ships[0].port = 3
  h.players[0].coin = 7
  tide(h, [load(0, 1, 2)])
  tide(h)
  if (h.trade.ships[0].voyage) tide(h)
  assert.equal(h.trade.ships[0].receipt.premium, 1)
})
test('One permanent commission trades a book slot and money for a distinct ship capability', () => {
  for (const spec of ['pilotage', 'hold', 'factor']) {
    const g = create()
    g.players[0].coin = 20
    g.trade.phase = 0
    assert.throws(() => validate(g, 0, [load(3), { type: 'specialize', specialty: spec }]))
    tide(g, [{ type: 'specialize', specialty: spec }])
    assert.equal(g.players[0].coin, 19)
    assert.throws(() => validate(g, 0, [{ type: 'specialize', specialty: 'hold' }]))
    const amount = spec === 'hold' ? 3 : 2
    if (spec !== 'hold') assert.throws(() => validate(g, 0, [load(3, 0, 3)]))
    tide(g, [load(3, 0, amount)])
    g.trade.ports[3].stock[0] = 9
    tide(g)
    if (spec === 'pilotage') assert.equal(g.trade.ships[0].receipt.round, 3)
    else {
      assert(g.trade.ships[0].voyage)
      tide(g)
    }
    const r = g.trade.ships[0].receipt
    assert.equal(r.handling, spec === 'pilotage' ? 0 : 2)
    assert.equal(r.amount, amount)
    assert.equal(r.gross, spec === 'factor' ? 6 : spec === 'hold' ? 1 : amount)
  }
  const g = create()
  assert.throws(() => validate(g, 0, [load(3), { type: 'research', tech: 'banking' }]))
  assert.throws(() => validate(g, 0, [load(0)]))
})

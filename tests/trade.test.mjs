import test from 'node:test'
import assert from 'node:assert/strict'
import { createGame, seal, resolve, validate, view, botPlan } from '../engine.mjs'
import { merchantOrder } from '../trade.mjs'
import { ask, offer, course, schedule, voyageQuote, sailingOptions, visibleCourse } from '../public/trade.js'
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
  const openingQuote = voyageQuote(
    view(g, 0).trade,
    { to: 3, good: 0, amount: 2, style: 'passage' },
    g.round,
  )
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
  assert(receipts.every((r) => r.booked.net === openingQuote.net && r.booked.requested === 2))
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
test('Practice skipper competes for real margins, obeys weather and avoids unprofitable cargo', () => {
  const g = create()
  g.players[1].bot = true
  g.trade.ships[1].port = 0
  g.trade.ports.forEach((port) => {
    port.stock = [10, 10, 10]
  })
  g.trade.ports[3].stock[0] = 0
  const order = botPlan(g, 1).find((o) => o.type === 'freight')
  assert.deepEqual(order, load(3))
  const alone = structuredClone(g)
  tide(alone, [load(3)])
  tide(alone)
  tide(g, [load(3)], [order])
  tide(g)
  assert(g.trade.ships[0].receipt.gross < alone.trade.ships[0].receipt.gross)
  assert.equal(g.trade.ships[1].receipt.amount, 2)
  g.trade.ports.forEach((p) => {
    p.stock = [10, 10, 10]
  })
  assert.equal(merchantOrder(view(g, 1)), null)
  const storm = create()
  storm.trade.phase = 1
  tide(storm, [load(3)])
  assert.deepEqual(merchantOrder(view(storm, 0)), { type: 'layover' })
})
test('Public price bulletin reconciles inventory and the private slip preserves the opening estimate', () => {
  const g = create()
  g.trade.phase = 1
  const q = voyageQuote(view(g, 0).trade, { to: 3, amount: 2, good: 0, style: 'passage' }, 1)
  tide(g, [load(3)])
  const v = g.trade.ships[0].voyage
  assert.equal(v.booked.net, q.net)
  assert.equal(v.booked.eta, q.eta)
  tide(g, [{ type: 'divert', to: 3, course: 'coast' }])
  tide(g)
  tide(g)
  const s = g.trade.ships[0]
  assert.equal(s.receipt.booked.net, q.net)
  assert.equal(s.receipt.handling, 0)
  assert.equal(s.ledger.length, 1)
  const peer = view(g, 1).trade
  assert.equal(peer.ship.receipt, null)
  assert.equal(peer.ports[3].flows[0].landed, 2)
  for (const p of peer.ports)
    p.flows.forEach((f, i) =>
      assert.equal(
        f.before - f.loaded + f.landed + f.produced - f.consumed - f.overflow,
        p.stock[i],
      ),
    )
  assert(!JSON.stringify(peer.ports).includes('booked'))
  tide(g)
  assert.equal(s.ledger.length, 1)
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
  const oldReceipt = structuredClone(g.trade.ships[0].receipt)
  delete oldReceipt.booked
  g.trade.ships[0].receipt = oldReceipt
  delete g.trade.ships[0].ledger
  tide(g, [load(4, 1, 0, 'coast')])
  delete g.trade.ships[0].voyage.booked
  tide(g)
  assert.equal(g.trade.ships[0].receipt.gross, 0)
  assert.deepEqual(g.trade.ships[0].ledger[0], oldReceipt)
  assert.equal(g.trade.ships[0].ledger.length, 2)
  assert.equal(g.trade.ships[0].receipt.booked, undefined)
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

test('Flagship sailing orders predict actual sail, shelter and divert settlements using the captain view', () => {
  const responses = new Set()
  let compared = 0
  for (const rotation of [0, 2, 4]) {
    for (const to of [1, 3, 7, 9]) {
      const g = createGame([{name:'Pilot'}, {name:'Rival'}], rotation, undefined, 'soundings')
      const ship = g.trade.ships[0]
      if (ship.port === to) continue
      const good = g.trade.ports[ship.port].stock.indexOf(8)
      const choice = visibleCourse(view(g, 0).trade, to, 'passage')
      tide(g, [load(to, good, 2, choice)])
      const v = view(g, 0), options = sailingOptions(v.trade, g.round, v.limit)
      assert.equal(v.trade.ships, undefined)
      const instruction = merchantOrder(v)
      responses.add(instruction?.type ?? 'sail')
      for (const [name, quote] of Object.entries(options)) {
        if (!quote) continue
        const copy = structuredClone(g)
        const action = name === 'sail' ? [] : name === 'wait' ? [{type:'layover'}] :
          [{type:'divert', to:quote.to, course:quote.style}]
        tide(copy, action)
        while (!copy.trade.ships[0].receipt && copy.round <= quote.eta) tide(copy)
        const receipt = copy.trade.ships[0].receipt
        assert.equal(receipt.round, quote.eta)
        assert.equal(receipt.gross - receipt.paid, quote.net)
        assert.equal(receipt.handling, quote.handling)
        assert.equal(copy.trade.ships[0].ledger.length, 1)
        compared++
      }
    }
  }
  assert(compared >= 25)
  assert(responses.has('sail') && responses.has('divert'))
})

test('Packet commissions award each importing port once, subject to actual competing freight and private receipts', () => {
  const g = createGame([{name:'Mira'},{name:'Orin'}],0,undefined,'soundings')
  g.trade.phase=1
  for (const ship of g.trade.ships) ship.port=0
  g.players.forEach(p=>p.coin=20)
  const commission={type:'specialize',specialty:'packet'}
  for (const charter of ['lantern','straits','soundings']) {
    const old=createGame([{name:'First'},{name:'Second'}],0,undefined,charter)
    delete old.trade.packetService
    assert.throws(()=>validate(old,0,[commission]))
  }
  tide(g,[commission])
  assert.throws(()=>validate(g,0,[{type:'specialize',specialty:'pilotage'}]))
  const localCall=voyageQuote(view(g,0).trade,{to:11,good:0,amount:2,style:'coast'},g.round)
  assert.equal(localCall.renown,0)
  const rival=structuredClone(g)
  for (const table of [g,rival]) {
    const cargo=load(4,0,2,'passage')
    tide(table,[cargo],table===rival?[cargo]:[])
    table.trade.ports[4].stock[0]=2
    const q=voyageQuote(view(table,0).trade,{to:4,style:'passage'},table.round)
    assert.equal(q.renown,3)
    tide(table)
  }
  const ship=g.trade.ships[0]
  assert.deepEqual(ship.packetCalls,[4])
  assert.equal(ship.receipt.renown,3)
  assert.equal(ship.receipt.bid,4)
  assert.equal(rival.trade.ships[0].receipt.bid,3)
  assert.equal(rival.trade.ships[0].packetCalls,undefined)
  assert.equal(g.players[0].renown-rival.players[0].renown,3)
  assert(!view(g,1).events.some(line=>line.includes('sealed the packet book')))
  assert.equal(view(g,1).trade.ship.packetCalls,undefined)
  tide(g,[load(0,0,0,'passage')]); while (ship.voyage) tide(g)
  tide(g,[load(4,0,2,'passage')]); g.trade.ports[4].stock[0]=0; while (ship.voyage) tide(g)
  assert.deepEqual(ship.packetCalls,[4])
  assert.equal(ship.receipt.renown,undefined)
})

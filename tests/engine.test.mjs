import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createGame, validate, seal, resolve, view, supply, botPlan } from '../engine.mjs'
import { sites, neighbors } from '../public/map.js'
const game = (n = 2, rot = 0) =>
  createGame(
    Array.from({ length: n }, (_, p) => ({ name: 'House ' + p })),
    rot,
  )
const move = (at, to, amount) => ({ type: 'march', at, to, amount })
const tech = (t) => ({ type: 'research', tech: t })
function season(g, plans = []) {
  g.players.forEach((_, p) => seal(g, p, plans[p] || []))
  resolve(g)
}
test('All player counts, rotated seats, equal initial opportunities and a connected atlas', () => {
  for (let n = 2; n <= 6; n++)
    for (let r = 0; r < 6; r++) {
      const g = game(n, r)
      assert.equal(new Set(g.players.map((h) => h.home)).size, n)
      for (const [p, h] of g.players.entries()) {
        assert.equal(g.cells[h.home].force, 6)
        assert([5, 6].includes(view(g, p).coin))
        assert.deepEqual(neighbors[h.home].map((i) => sites[i].kind).sort(), [1, 2, 3])
      }
    }
  const got = new Set([0])
  for (const n of got) neighbors[n].forEach((i) => got.add(i))
  assert.equal(got.size, 24)
})
test('Open water is a symmetric march, scouting and supply route on new charts; saved coastal charts retain their old network', () => {
  const g = game()
  g.cells[3] = { owner: 0, force: 5, market: false }
  assert(view(g, 0).cells[15])
  const old = structuredClone(g)
  delete old.chartVersion
  assert.equal(view(old, 0).cells[15], null)
  assert.throws(() => validate(old, 0, [move(3, 15, 4)]))
  season(g, [[move(3, 15, 4)]])
  assert.equal(g.cells[15].owner, 0)
  assert(supply(g, 0).has(15))
  assert.doesNotThrow(() => validate(g, 0, [move(15, 3, 1)]))
})
test('Fog conceals armies, rival plans, research, distant movements and reports', () => {
  const g = game()
  seal(g, 1, [tech('banking'), move(12, 15, 4)])
  const v = view(g, 0)
  assert.equal(v.cells[12], null)
  assert.deepEqual(Object.keys(v.players[1]).sort(), ['bot', 'name', 'ready'])
  assert.equal(v.plan, null)
  seal(g, 0, [])
  resolve(g)
  assert.deepEqual(view(g, 0).voyages, [])
  assert.deepEqual(view(g, 0).clashes, [])
  assert.deepEqual(view(g, 0).battles, [])
  const [battle] = view(g, 1).battles
  assert.deepEqual(battle, {
    site: 15,
    winner: 1,
    held: false,
    tied: false,
    strengths: [
      { house: 1, power: 4 },
      { house: null, power: 1 },
    ],
  })
  assert.deepEqual(view(g, 0).events, [])
})
test('Restrictions preserve original state on invalid atomic plan and reject duplicate seal', () => {
  const g = game()
  for (const orders of [
    [move(0, 12, 2)],
    [move(0, 1, 6)],
    [move(12, 13, 1)],
    [tech('banking'), tech('banking')],
    [tech('banking'), tech('cartography')],
    [
      { type: 'market', at: 0 },
      { type: 'muster', at: 0 },
    ],
    [{ type: 'research', tech: ['banking'] }],
    [{ type: 'expedition' }],
    Array(3).fill(tech('banking')),
  ])
    assert.throws(() => seal(g, 0, orders))
  assert.equal(g.players[0].plan, null)
  assert.equal(g.players[0].coin, 5)
  seal(g, 0, [])
  assert.throws(() => seal(g, 0, []))
  assert.throws(() => resolve(g))
})
test('Simultaneous conflict, previous owner holds ties and reinforcements merge', () => {
  const g = game()
  g.cells[2] = { owner: 1, force: 6, market: false }
  season(g, [[move(0, 1, 4)], [move(2, 1, 4)]])
  assert.equal(g.cells[1].owner, null)
  assert.equal(g.cells[1].force, 1)
  assert.equal(view(g, 0).battles[0].tied, true)
  assert.equal(view(g, 1).battles[0].held, true)
  g.cells[3] = { owner: 0, force: 5, market: false }
  season(g, [[move(3, 1, 4), move(0, 1, 1)]])
  assert.equal(g.cells[1].owner, 0)
  assert.equal(g.cells[1].force, 4)
})
test('Crossing fleets depart together, and reversing plan submission preserves outcomes', () => {
  const g = game()
  g.cells[3] = { owner: 1, force: 6, market: false }
  const h = structuredClone(g)
  seal(g, 0, [move(0, 3, 5)])
  seal(g, 1, [move(3, 0, 5)])
  seal(h, 1, [move(3, 0, 5)])
  seal(h, 0, [move(0, 3, 5)])
  resolve(g)
  resolve(h)
  assert.deepEqual(g, h)
  assert.equal(g.cells[0].owner, 1)
  assert.equal(g.cells[3].owner, 0)
})
test('Supply interruption removes income, prevents construction and causes attrition', () => {
  const g = game()
  g.cells[10] = { owner: 0, force: 4, market: true }
  assert(!supply(g, 0).has(10))
  assert.throws(() => validate(g, 0, [{ type: 'muster', at: 10 }]))
  season(g)
  assert.equal(g.cells[10].force, 3)
  assert.equal(g.players[0].coin, 7)
  assert.equal(g.players[0].renown, 0)
})
test('Supply dispatches name continuously owned holdings and stay private even to an adjacent rival', () => {
  const g = game()
  g.cells[3] = { owner: 0, force: 1, market: false }
  g.cells[15] = { owner: 0, force: 5, market: true }
  g.cells[1] = { owner: 1, force: 5, market: false }
  season(g, [[], [move(1, 3, 4)]])
  assert.equal(view(g, 0).cells[15].supplied, false)
  assert.equal(g.cells[15].force, 4)
  assert(view(g, 0).events.includes('Supply cut at Mirror Bay.'))
  assert(view(g, 1).cells[15])
  assert(!view(g, 1).events.some((e) => e.startsWith('Supply cut')))
  season(g, [[move(0, 3, 5)]])
  assert.equal(view(g, 0).cells[15].supplied, true)
  assert(view(g, 0).chronicle.at(-1).events.includes('Supply restored at Mirror Bay.'))
  assert(
    !view(g, 1)
      .chronicle.flatMap((s) => s.events)
      .some((e) => e.startsWith('Supply ')),
  )
})
test('Shipwright research affects future musters regardless of order entry sequence', () => {
  for (const reverse of [true, false]) {
    const g = game()
    g.players[0].coin = 9
    const plan = [tech('shipwrights'), { type: 'muster', at: 0 }]
    season(g, [reverse ? plan.reverse() : plan])
    assert.equal(g.cells[0].force, 9)
    season(g, [[{ type: 'muster', at: 0 }]])
    assert.equal(g.cells[0].force, 13)
  }
})
test('All three independent victory routes, interrupted expedition and a shared crown', () => {
  const e = game()
  e.players[0].tech = ['banking', 'shipwrights', 'cartography']
  e.players[0].coin = 7
  assert.throws(() => validate(e, 0, [{ type: 'expedition' }]))
  e.cells[3].owner = 0
  const cut = structuredClone(e)
  cut.cells[2] = { owner: 1, force: 9, market: false }
  season(cut, [[{ type: 'expedition' }], [move(2, 3, 8)]])
  assert.equal(cut.finished, null)
  season(e, [[{ type: 'expedition' }]])
  assert.equal(e.finished.winners[0].reason, 'Grand Expedition')
  const l = game()
  for (const i of [3, 2, 5, 6, 22]) l.cells[i].owner = 0
  season(l)
  assert.equal(l.finished.winners[0].reason, 'Three Lanterns')
  const c = game()
  while (!c.finished) season(c)
  assert.equal(c.round, 12)
  assert.equal(c.finished.winners.length, 2)
  assert.equal(c.finished.winners[0].reason, 'Council of Renown')
  assert.throws(() => resolve(c))
})
test('Bot matches terminate deterministically for every seat count and rotation', () => {
  for (let n = 2; n <= 6; n++)
    for (let r = 0; r < 6; r++) {
      const g = game(n, r)
      const h = structuredClone(g)
      for (const match of [g, h])
        while (!match.finished)
          season(
            match,
            match.players.map((_, i) => botPlan(match, i)),
          )
      assert.deepEqual(g, h)
      assert(g.round <= 12)
      assert(g.finished.winners.length > 0)
      assert(g.players.every((h) => h.coin >= 0))
    }
})

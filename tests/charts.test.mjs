import test from 'node:test'
import assert from 'node:assert/strict'
import { createGame, view, validate, supply } from '../engine.mjs'
import { connections, seaPassages, chartEdges } from '../public/map.js'
import {
  exportGood,
  demandGood,
  marketCycle,
  course,
  squall,
  isOpen,
  voyageQuote,
} from '../public/trade.js'
import { createRoom, issueRoomAction, snapshot, requireChartClient } from '../room.mjs'
test('Opposite harbours or two interleaved triangles; armies, fog, supply and freight follow the chosen chart', () => {
  const seats = [{ name: 'A' }, { name: 'B' }]
  for (const id of ['lantern', 'straits']) {
    const g = createGame(seats, 0, [0, 1], id),
      cut = id === 'straits',
      graph = connections(g)
    assert.equal(seaPassages(id).length, cut ? 6 : 3)
    assert.equal(chartEdges(g).length, cut ? 48 : 45)
    for (let i = 0; i < 6; i++)
      assert.deepEqual(
        graph[i * 4 + 3].map((n) => (n + 24 - i * 4) % 24).sort(),
        graph[3].slice().sort(),
      )
    g.cells[3] = { owner: 0, force: 4, market: false }
    const target = cut ? 10 : 15,
      other = cut ? 15 : 10
    assert.doesNotThrow(() => validate(g, 0, [{ type: 'march', at: 3, to: target, amount: 2 }]))
    assert.throws(() => validate(g, 0, [{ type: 'march', at: 3, to: other, amount: 2 }]))
    assert(view(g, 0).cells[target])
    assert.equal(view(g, 0).cells[other], null)
    g.cells[target].owner = 0
    assert(supply(g, 0).has(target))
    assert.deepEqual(course(0, 3, 'passage', id), cut ? [2, 3] : [3])
    assert.deepEqual(course(0, 2, 'passage', id), cut ? [2] : [3, 2])
    assert.deepEqual(course(0, 3, 'coast', id), [1, 2, 3])
    if (cut)
      for (let i = 0; i < 6; i++) {
        const good = exportGood(i, id),
          coastal = (i + 5) % 6,
          exposed = (i + 2) % 6
        assert.equal(good, demandGood(coastal, id))
        assert.equal(good, demandGood(exposed, id))
        assert.deepEqual(course(i, coastal, 'coast', id), [coastal])
        assert.deepEqual(course(i, exposed, 'passage', id), [exposed])
        assert.equal(marketCycle(g.trade, i, (good + 2) % 3, 4).consumption, 1)
      }
    for (let phase = 0; phase < 6; phase++)
      for (const [a, b] of seaPassages(id)) {
        const i = Math.floor(a / 4),
          j = Math.floor(b / 4)
        assert(isOpen(i, j, id))
        assert.equal(squall(i, j, 2, phase, id), squall(j, i, 2, phase, id))
      }
    const v = view(g, 0),
      q = voyageQuote(v.trade, { to: 3, amount: 1, good: 0, style: 'passage' }, 1)
    assert.deepEqual(
      q.legs.map((l) => l.to),
      cut ? [2, 3] : [3],
    )
  }
})
test('Only the host chooses before play. Persisted presets, old tables and compatible clients rejoin their own chart.', () => {
  const room = createRoom('ABCDD', { name: 'A' })
  room.seats.push({ name: 'B' })
  assert.throws(() => issueRoomAction(room, 1, 'chart', { chart: 'straits' }))
  assert.throws(() => issueRoomAction(room, 0, 'chart', { chart: 'missing' }))
  issueRoomAction(room, 0, 'chart', { chart: 'straits' })
  assert.throws(() => requireChartClient(room, null), /Reload/)
  const resumed = JSON.parse(JSON.stringify(room))
  issueRoomAction(resumed, 0, 'start', {})
  assert.equal(snapshot(resumed, 1).game.chartVersion, 3)
  assert.throws(() => issueRoomAction(resumed, 0, 'chart', { chart: 'lantern' }))
  assert.equal(snapshot(resumed, 1).game.trade.chart, 'straits')
  assert.equal(createRoom('ABCDE', { name: 'P' }, true, 1000, 'straits').game.chart, 'straits')
  const prior = createRoom('EFGHI', { name: 'A' })
  delete prior.chart
  prior.seats.push({ name: 'B' })
  issueRoomAction(prior, 0, 'start', {})
  requireChartClient(prior, null)
  assert.equal(snapshot(prior, 0).chart, 'lantern')
  assert.equal(chartEdges(prior.game).length, 45)
  delete prior.game.chartVersion
  assert.equal(chartEdges(snapshot(prior, 0).game).length, 42)
})

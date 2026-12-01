import test from 'node:test'
import assert from 'node:assert/strict'
import { seal, resolve, validate, view } from '../engine.mjs'
import { charterApproach, charterApproaches, connections } from '../public/map.js'
import { issueRoomAction, requireChartClient } from '../room.mjs'
import { charterPosition, claimant, defender, observer } from './charter-position.mjs'

function finishSeason(g, orders = {}) {
  g.players.forEach((seat, p) => {
    if (seat.plan === null) seal(g, p, orders[p] ?? [])
  })
  resolve(g)
}
const declare = { type: 'expedition' }
test('charter seal remains private; post-combat notice survives reload and gives a responding seat only its own intelligence', () => {
  const g = charterPosition()
  const rival = view(g, observer),
    purse = g.players[claimant].coin
  seal(g, claimant, [declare])
  const sealed = view(g, observer)
  assert.deepEqual(sealed.players[claimant], { ...rival.players[claimant], ready: true })
  assert.deepEqual({ ...sealed, players: rival.players }, rival)
  assert.throws(() => seal(g, claimant, [declare]))
  finishSeason(g)
  assert.equal(g.finished, null)
  assert.equal(view(g, claimant).coin, purse - 7 + view(g, claimant).income)
  assert.throws(() => validate(g, claimant, [declare]), /already public/)
  const expected = [{ house: claimant, due: 12 }]
  const restored = JSON.parse(JSON.stringify(g))
  const visible = view(restored, defender),
    distant = view(restored, observer)
  assert.deepEqual(visible.charters, expected)
  assert.deepEqual(distant.charters, expected)
  const dispatch = distant.events.filter((s) => s.includes('declared an expedition'))
  assert.deepEqual(dispatch, [
    'House Azure declared an expedition. Departure after season 12 combat.',
  ])
  assert(distant.chronicle.at(-1).events.includes(dispatch[0]))
  const march = charterApproach(visible)
  assert(march.margin > 0)
  assert.equal(distant.cells[march.to], null)
  assert(!charterApproach(distant) || distant.cells[charterApproach(distant).to])
  assert.equal(
    charterApproach(visible, [{ type: 'muster', at: march.at }, { type: 'research' }]),
    null,
  )
  const surprise = charterPosition()
  finishSeason(surprise, {
    [claimant]:[declare],
    [defender]:[{type:'march',at:march.at,to:march.to,amount:march.amount}],
  })
  assert.deepEqual(surprise.charters,[])
  assert(view(surprise,claimant).events.some(text => text.includes('petition failed')))
  assert(!view(surprise,observer).events.some(text => /petition|charter/i.test(text)))
  const blocked = structuredClone(restored)
  finishSeason(blocked, {
    [defender]: [{ type: 'march', at: march.at, to: march.to, amount: march.amount }],
  })
  assert.equal(blocked.finished, null)
  assert.deepEqual(blocked.charters, [])
  assert.equal(blocked.cells[march.to].owner, defender)
  assert(view(blocked, observer).events.includes('House Azure lost its expedition charter.'))
  assert.equal(view(blocked, observer).cells[march.to], null)
  assert.equal(view(blocked, observer).battles.length, 0)
  assert.throws(() => validate(blocked, claimant, [declare]), /twelve/)
  const startingCoin = restored.players[claimant].coin
  finishSeason(restored)
  assert.equal(restored.finished.winners[0].reason, 'Grand Expedition')
  assert.equal(restored.players[claimant].coin, startingCoin + view(restored, claimant).income)
  assert.deepEqual(restored.charters, [])
})
test('old flagship and lobby keep immediate rules; a new declaration must leave a full season before council', () => {
  const legacy = charterPosition()
  delete legacy.charters
  legacy.chartVersion = 4
  requireChartClient({ chart: 'soundings', game: legacy }, '4')
  finishSeason(legacy, { [claimant]: [declare] })
  assert.equal(legacy.finished.winners[0].reason, 'Grand Expedition')
  const oldLobby = { chart: 'soundings', seats: [{ name: 'A' }, { name: 'B' }], game: null }
  issueRoomAction(oldLobby, 0, 'start', {})
  assert.equal(oldLobby.game.chartVersion, 4)
  assert.equal(oldLobby.game.charters, undefined)
  const last = charterPosition()
  assert.throws(() => requireChartClient({ chart: 'soundings', game: last }, '4'), /Reload/)
  last.round = 18
  assert.throws(() => validate(last, claimant, [declare]), /before the council/)
  last.round = 17
  finishSeason(last, { [claimant]: [declare] })
  assert.equal(last.charters[0].due, 18)
  finishSeason(last)
  assert.equal(last.finished.winners[0].reason, 'Grand Expedition')
})

test('two rivals can independently interrupt the same declaration using only sighted legal marches', () => {
  const position = charterPosition()
  finishSeason(position, { 0: [{ type: 'muster', at: 36 }], [claimant]: [declare] })
  const orders = {}
  for (const seat of [0, defender]) {
    const intel = view(position, seat)
    const routes = charterApproaches(intel, [], claimant)
    const expected = []
    for (const [at, source] of intel.cells.entries()) {
      if (source?.owner !== seat || source.force < 2) continue
      for (const to of connections(intel)[at]) {
        if (intel.cells[to]?.owner === claimant) expected.push(at + '/' + to)
      }
    }
    assert.deepEqual(routes.map(r => r.at + '/' + r.to).sort(), expected.sort())
    for (const {at, to, amount} of routes) {
      const march = {type:'march', at, to, amount}
      assert.deepEqual(validate(position, seat, [march]), [march])
      assert(!charterApproaches(intel, [march]).some(r => r.at === at))
    }
    const r = routes.find(r => r.to === 52 && r.margin > 0)
    assert(r)
    orders[seat] = [{type:'march', at:r.at, to:r.to, amount:r.amount}]
    const alone = structuredClone(position)
    finishSeason(alone, { [seat]: orders[seat] })
    assert.equal(alone.cells[52].owner, seat)
    assert.deepEqual(alone.charters, [])
    assert.equal(alone.finished, null)
  }
  const before = charterApproaches(view(position, defender))
  seal(position, 0, orders[0])
  assert.deepEqual(charterApproaches(view(position, defender)), before)
  assert.deepEqual(charterApproaches(view(position, 0)), [])
  assert.deepEqual(charterApproaches(view(position, observer)), [])
  finishSeason(position, { [defender]: orders[defender] })
  assert.equal(position.cells[52].owner, 0)
  assert.deepEqual(position.charters, [])
  assert.equal(view(position, observer).cells[52], null)
  assert.equal(view(position, observer).battles.length, 0)
})

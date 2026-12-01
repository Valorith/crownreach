import test from 'node:test'
import assert from 'node:assert/strict'
import { createRoom, issueRoomAction, joinHuman, snapshot, advanceRoom } from '../room.mjs'
import { createGame, view, botPlan, validate } from '../engine.mjs'
import { charterPosition, claimant, defender } from './charter-position.mjs'
import { seal, resolve } from '../engine.mjs'
const host = { name: 'Host', bot: false, key: 'host-ticket' }
const guest = { name: 'Guest', bot: false, key: 'guest-ticket' }

test('host-only computer berths keep human seats and reject stale edits and full tables', () => {
  const room = createRoom('CREW2', host)
  issueRoomAction(room, 0, 'bot', { style: 'trade', rev: 0 })
  assert.equal(joinHuman(room, guest), 1)
  room.rev++
  assert.equal(room.seats[1], guest)
  assert.throws(() => issueRoomAction(room, 1, 'bot', { style: 'expansion' }))
  assert.throws(() => issueRoomAction(room, 1, 'unseat-bot', { seat: 2, rev: 1 }))
  assert.throws(() => issueRoomAction(room, 0, 'unseat-bot', { seat: 1, rev: 1 }), /computer/)
  assert.throws(() => issueRoomAction(room, 0, 'unseat-bot', { seat: 2, rev: 0 }), /changed/)
  assert.throws(() => issueRoomAction(room, 0, 'bot', { style: 'unlisted' }), /strategy/)
  issueRoomAction(room, 0, 'unseat-bot', { seat: 2, rev: 1 })
  for (const style of ['trade', 'discovery', 'expansion', 'trade'])
    issueRoomAction(room, 0, 'bot', { style })
  assert.throws(() => issueRoomAction(room, 0, 'bot', {}), /occupied/)
  assert.throws(() => joinHuman(room, { name: 'Another' }))
  issueRoomAction(room, 0, 'start', {})
  assert(room.deadline)
  assert.throws(() => issueRoomAction(room, 0, 'unseat-bot', { rev: 1, seat: 2 }))
  assert(room.game.players.slice(2).every((p) => p.plan?.length > 0))
  issueRoomAction(room, 0, 'seal', { round: 1, orders: [] })
  const restored = JSON.parse(JSON.stringify(room))
  assert.equal(restored.game.players[1].plan, null)
  assert.equal(snapshot(restored, 1).game.plan, null)
  assert(!JSON.stringify(snapshot(restored, 1)).includes('host-ticket'))
  assert(snapshot(restored, 1).game.players.every((p) => !('plan' in p) && !('tech' in p)))
  advanceRoom(restored, true)
  assert.equal(restored.game.round, 2)
  assert.equal(restored.game.players[1].bot, false)
  assert(restored.game.chronicle[1][0].events.some((e) => e.includes('deadline')))
})

test('one to five configured rivals advance without a clock or a second browser', () => {
  for (const bad of [[], Array(6).fill('trade'), ['wrong'], null, 'trade'])
    assert.throws(() => createRoom('CREW2', host, true, 1000, 'soundings', bad))
  for (let count = 1; count <= 5; count++) {
    const styles = Array.from(
      { length: count },
      (_, i) => ['trade', 'expansion', 'discovery'][i % 3],
    )
    const r = createRoom('CREW2', host, true, 1000, 'soundings', styles)
    assert.equal(r.deadline, null)
    assert.deepEqual(
      r.game.players.slice(1).map((p) => p.style),
      styles,
    )
    issueRoomAction(r, 0, 'seal', { round: 1, orders: [{ type: 'research', tech: 'banking' }] })
    assert.equal(r.game.round, 2)
    assert.equal(r.game.chronicle[0].length, 1)
    assert.throws(() => issueRoomAction(r, 0, 'seal', { round: 1, orders: [] }))
  }
})
test('styles choose legal different openings from the same seat and cannot react to unseen changes', () => {
  const g = createGame([host, { name: 'Computer', bot: true }], 0, undefined, 'soundings')
  const player = g.players[1]
  for (const [style, type] of [
    ['trade', 'freight'],
    ['discovery', 'research'],
    ['expansion', 'march'],
  ]) {
    player.style = style
    const orders = botPlan(g, 1)
    assert.equal(orders[0].type, type)
    assert.deepEqual(validate(g, 1, orders), orders)
    const other = structuredClone(g)
    for (const [id, c] of view(g, 1).cells.entries())
      if (!c) {
        other.cells[id].force += 11
        other.cells[id].market = true
      }
    other.players[0].coin += 22
    other.players[0].plan = [{ type: 'muster', at: 0 }]
    assert.deepEqual(botPlan(other, 1), orders)
  }
  const charter = charterPosition()
  charter.players.forEach((_, p) =>
    seal(charter, p, p === claimant ? [{ type: 'expedition' }] : []),
  )
  resolve(charter)
  // The same visible threat must also outrank a trade response on current flagship tables.
  charter.trade.packetService = 1
  charter.trade.sailingOrders = 1
  for (const style of ['trade', 'expansion', 'discovery']) {
    charter.players[defender].bot = true
    charter.players[defender].style = style
    const orders = botPlan(charter, defender)
    assert.equal(orders[0].type, 'march')
    assert.equal(view(charter, defender).cells[orders[0].to].owner, claimant)
    assert.deepEqual(validate(charter, defender, orders), orders)
  }
})

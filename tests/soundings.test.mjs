import assert from 'node:assert/strict'
import test from 'node:test'
import { pilotPoints } from '../public/soundings-pilot.js'
import {
  greatSites as sites,
  greatGraph,
  portTiles,
  portRing,
  seaLink,
  stagingTiles,
} from '../public/great-chart.js'
import { course, isOpen, regionalFront } from '../public/trade.js'
import { createGame, view, supply, seal, resolve, validate } from '../engine.mjs'
import { createRoom, requireChartClient } from '../room.mjs'
import { topology, tradeSurvey } from '../scripts/soundings-audit.mjs'

const roster = [{ name: 'Ash' }, { name: 'Reed' }]
const start = () => createGame(roster, 0, undefined, 'soundings')
test('120 unique land addresses, two continents, and alternate approaches between all capitals', () => {
  assert.equal(new Set(sites.map((s) => s.address)).size, 120)
  assert.equal(new Set(portTiles).size, 12)
  const audit = topology()
  assert.deepEqual(audit.masses, [55, 55, 4, 3, 3])
  assert.equal(audit.isolatedBySingleLoss, 1)
  assert.deepEqual(
    audit.starts,
    Array.from({ length: 6 }, () => [2, 2, 1]),
  )
  for (const s of sites) {
    assert(greatGraph[s.id].length > 0)
    for (const t of sites) {
      const dq = t.q - s.q,
        dr = t.r - s.r
      const adjacent = Math.max(Math.abs(dq), Math.abs(dr), Math.abs(dq + dr)) === 1
      assert.equal(greatGraph[s.id].includes(t.id), adjacent || seaLink(s.id, t.id))
    }
  }
})
test('Briar starts on its coastal highland in a new campaign and its former post survives reload', () => {
  const oldPost = sites.find(s => s.address === 'D13').id
  const pass = sites.find(s => s.address === 'D11').id
  const game = createGame(roster, 5, undefined, 'soundings')
  assert.equal(game.players[0].home, 20)
  assert.equal(game.cells[pass].owner, 0)
  assert.equal(game.cells[pass].force, 3)
  assert.equal(game.cells[oldPost].owner, null)
  game.cells[oldPost] = game.cells[pass]
  game.cells[pass] = { owner: null, force: 2, market: false }
  const resumed = JSON.parse(JSON.stringify(game))
  seal(resumed, 0, [{ type: 'muster', at: oldPost }])
  seal(resumed, 1, [])
  resolve(resumed)
  assert.equal(view(resumed, 0).cells[oldPost].force, 6)
  assert.equal(view(resumed, 0).cells[pass].owner, null)
})
test('new default and cold saves keep their chart, privacy and legal turn graph', () => {
  assert.equal(createRoom('AA222', roster[0]).chart, 'soundings')
  assert.equal(createRoom('AA222', roster[0], true).game.cells.length, 24)
  assert.throws(() => requireChartClient({ chart: 'soundings' }, '3'), /Reload/)
  for (const count of [2, 3, 4, 5, 6])
    for (let seed = 0; seed < 6; seed++) {
      const g = createGame(
        Array.from({ length: count }, (_, i) => ({ name: 'Seat ' + i })),
        seed,
        undefined,
        'soundings',
      )
      for (const [p, seat] of g.players.entries()) {
        assert.equal(supply(g, p).size, 2)
        assert(supply(g, p).has(stagingTiles[seat.home / 4]))
        const v = view(g, p)
        assert.equal(v.limit, 18)
        assert.equal(v.cells.length, 120)
        assert(v.cells.filter((c) => c === null).length >= 90)
      }
    }
  const g = start(),
    dest = greatGraph[0].find((i) => sites[i].estate)
  const far = sites.find((s) => s.id !== 0 && !greatGraph[0].includes(s.id))
  assert.throws(
    () => validate(g, 0, [{ type: 'march', at: 0, to: far.id, amount: 3 }]),
    /one route/,
  )
  seal(g, 0, [{ type: 'march', at: 0, to: dest, amount: 4 }])
  const restored = JSON.parse(JSON.stringify(g))
  seal(restored, 1, [])
  resolve(restored)
  assert.equal(restored.cells[dest].owner, 0)
  assert.equal(view(restored, 0).round, 2)
  assert.equal(view(restored, 1).cells[dest], null)
  const before = view(restored, 0).income
  seal(restored, 0, [{ type: 'market', at: dest }])
  seal(restored, 1, [])
  resolve(restored)
  assert.equal(view(restored, 0).income, before + 2)
})
test('every freight leg is charted, every port sees rain, and different courses clear at profitable buyers', () => {
  for (let p = 0; p < 12; p++) {
    assert(Array.from({ length: 12 }, (_, t) => regionalFront(t, 0, 'soundings').rain).includes(p))
    const departures = Array.from({ length: 24 }, (_, t) => regionalFront(t, 0, 'soundings').wind)
      .filter((wind) => wind[0] === p)
      .map((wind) => wind[1])
    const i = portRing.indexOf(p)
    assert.deepEqual(departures.sort(), [portRing[(i + 1) % 12], portRing[(i + 11) % 12]].sort())
    for (let d = 0; d < 12; d++)
      for (const style of ['coast', 'passage']) {
        const path = course(p, d, style, 'soundings')
        if (p === d) {
          assert.deepEqual(path, [])
          continue
        }
        assert.equal(path.at(-1), d)
        assert.equal(new Set([p, ...path]).size, path.length + 1)
        let n = p
        for (const k of path) {
          const delta = Math.abs(portRing.indexOf(n) - portRing.indexOf(k))
          assert(delta === 1 || delta === 11 || (style === 'passage' && isOpen(n, k, 'soundings')))
          n = k
        }
      }
  }
  const land = new Set(sites.map((s) => String(s.xy)))
  for (let p = 0; p < 12; p++)
    for (let d = p + 1; d < 12; d++) {
      const channel = pilotPoints(p, d)
      assert.deepEqual(pilotPoints(d, p), channel.slice().reverse())
      for (const point of channel.slice(1, -1)) assert(!land.has(String(point)))
      for (let i = 1; i < channel.length; i++)
        assert(
          Math.hypot(channel[i][0] - channel[i - 1][0], channel[i][1] - channel[i - 1][1]) < 46,
        )
    }
  const survey = tradeSurvey()
  assert(survey.profitableDirectedPairs >= 72)
  assert(survey.weatherDependentPreferredCourses >= 12)
})
test('the Beacon League crosses regions; expeditions require twelve linked tiles and two roadstead regions', () => {
  const g = start()
  const linkAll = (game, ids) => {
    for (const id of ids) game.cells[id] = { owner: 0, force: 2, market: false }
  }
  g.players[0].tech = ['banking', 'cartography', 'shipwrights']
  g.players[0].coin = 30
  assert.throws(() => validate(g, 0, [{ type: 'expedition' }]), /twelve/)
  linkAll(
    g,
    sites.filter((s) => s.kind !== 2 && s.id !== g.players[1].home).map((s) => s.id),
  )
  seal(g, 0, [{ type: 'expedition' }])
  seal(g, 1, [])
  resolve(g)
  assert.equal(g.finished, null)
  assert.deepEqual(g.charters, [{house:0, due:2}])
  seal(g,0,[]); seal(g,1,[]); resolve(g)
  assert.equal(g.finished.winners[0].reason, 'Grand Expedition')
  const beacon = start()
  linkAll(
    beacon,
    sites.filter((s) => s.id !== beacon.players[1].home).map((s) => s.id),
  )
  seal(beacon, 0, [])
  seal(beacon, 1, [])
  resolve(beacon)
  assert.equal(beacon.finished.winners[0].reason, 'Beacon League')
  const council = start()
  for (let i = 0; i < 18; i++) {
    seal(council, 0, [])
    seal(council, 1, [])
    resolve(council)
  }
  assert.equal(council.finished.winners[0].reason, 'Council of Renown')
})

test('framing an authored coast or shortcut contains the complete engraved water path in both directions', async () => {
  const {pilotPoints,channelFrame}=await import('../public/soundings-pilot.js')
  const {portRing,freightCuts}=await import('../public/great-chart.js')
  for(const [a,b] of [...portRing.map((p,i)=>[p,portRing[(i+1)%portRing.length]]),...freightCuts]) {
    assert.deepEqual(channelFrame(a,b),channelFrame(b,a))
    const [x,y,w,h]=channelFrame(a,b)
    assert(w<=1000 && h<=660 && w>=285)
    for(const [px,py] of pilotPoints(a,b)) assert(px>=x && py>=y && px<=x+w && py<=y+h)
  }
})

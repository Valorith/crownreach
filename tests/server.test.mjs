import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, readFile, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { host } from '../server.mjs'
test('Independent credentials, private state, stale submissions, timeout and restart recovery', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'crownreach-test-'))
  let server, base
  async function listen(ms) {
    server = host({ dataDir: dir, seasonMs: ms })
    await new Promise((r) => server.listen(0, '127.0.0.1', r))
    base = 'http://127.0.0.1:' + server.address().port
  }
  const close = () => new Promise((r) => server.close(r))
  async function post(act, body, key, capability) {
    const r = await fetch(base + '/api/' + act, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(capability ? { 'X-Crownreach-Atlas': capability } : {}),
        ...(key ? { Authorization: 'Bearer ' + key } : {}),
      },
      body: JSON.stringify(body),
    })
    return [r.status, await r.json()]
  }
  async function get(code, key, charts) {
    const r = await fetch(base + '/api/state?code=' + code, {
      headers: { Authorization: 'Bearer ' + key, ...(charts ? { 'X-Crownreach-Atlas': charts === true ? '3' : charts } : {}) },
    })
    return [r.status, await r.json()]
  }
  try {
    await listen(30000)
    const [, a] = await post('create', { name: 'A' }),
      code = a.state.code
    const [, b] = await post('join', { code, name: 'B' })
    assert.notEqual(a.key, b.key)
    assert.equal((await get(code, 'wrong'))[0], 403)
    assert.equal((await post('start', { code }, b.key))[0], 400)
    await post('start', { code }, a.key)
    assert.equal((await post('join', { code, name: 'C' }))[0], 400)
    const results = await Promise.all(
      [1, 2].map(() =>
        post('seal', { code, round: 1, orders: [{ type: 'research', tech: 'banking' }] }, a.key),
      ),
    )
    assert.deepEqual(results.map((x) => x[0]).sort(), [200, 400])
    const [, seen] = await get(code, b.key)
    assert.equal(seen.game.players[0].ready, true)
    assert.equal(seen.game.plan, null)
    assert(!JSON.stringify(seen).includes(a.key))
    assert(!JSON.stringify(seen).includes('banking'))
    const [, alternate] = await post('create', {
      name: 'Skipper',
      practice: true,
      chart: 'straits',
    })
    assert.equal(alternate.state.game.chartVersion, 3)
    assert.equal((await post('create', { name: 'Old captain', chart: 'soundings' }))[0], 400)
    const [, flagship] = await post('create', { name: 'Pilot', practice: true, chart: 'soundings' }, null, '5')
    assert.equal(flagship.state.game.cells.length, 120)
    await post('seal', { code: flagship.state.code, round: 1, orders: [{ type: 'research', tech: 'banking' }] }, flagship.key, '5')
    const [, flagshipBefore] = await get(flagship.state.code, flagship.key, '5')
    assert.equal(flagshipBefore.game.round, 2)
    const [, mixHost] = await post('create', {name:'Mixed host',chart:'soundings'}, null, '5')
    const mixed = mixHost.state.code
    assert.equal((await post('bot',{code:mixed,style:'trade'},mixHost.key,'5'))[0],200)
    const [, mixGuest] = await post('join',{code:mixed,name:'Mixed guest'},null,'5')
    assert.equal(mixGuest.state.you,1)
    assert.equal((await post('bot',{code:mixed,style:'discovery'},mixHost.key,'5'))[0],200)
    assert.equal((await post('start',{code:mixed},mixHost.key,'5'))[0],200)
    await post('seal',{code:mixed,round:1,orders:[{type:'muster',at:(await get(mixed,mixHost.key,'5'))[1].game.home}]},mixHost.key,'5')
    const [, beforeRestart] = await get(mixed,mixGuest.key,'5')
    assert.equal(beforeRestart.game.round,1)
    assert.deepEqual(beforeRestart.game.players.map(p=>p.ready),[true,false,true,true])
    assert.equal(beforeRestart.game.plan,null)
    assert(!JSON.stringify(beforeRestart).includes(mixHost.key))
    await close()
    // Restore the schema of a saved merchant table from before regional weather.
    const saved = path.join(dir, 'playtest', code + '.json'),
      room = JSON.parse(await readFile(saved, 'utf8'))
    assert.equal(room.game.trade.weatherVersion, 2)
    delete room.chart
    delete room.game.trade.weatherVersion
    room.game.trade.phase %= 3
    await writeFile(saved, JSON.stringify(room))
    await listen(120)
    const [, mixAfter] = await get(mixed,mixGuest.key,'5')
    assert.equal(mixAfter.you,1)
    assert.deepEqual(mixAfter.game,beforeRestart.game)
    assert.equal((await post('seal',{code:mixed,round:1,orders:[]},mixGuest.key,'5'))[0],200)
    const [, played] = await get(mixed,mixHost.key,'5')
    assert.equal(played.game.round,2)
    assert(played.game.players.slice(2).every(p=>p.ready && p.bot))
    const [, back] = await get(code, a.key)
    assert.equal(back.chart, 'lantern')
    assert.equal((await get(flagship.state.code, flagship.key, '3'))[0], 400)
    const [, flagshipAfter] = await get(flagship.state.code, flagship.key, '5')
    assert.deepEqual(flagshipAfter.game, flagshipBefore.game)
    const [, oldClient] = await get(alternate.state.code, alternate.key)
    assert.match(oldClient.error, /Reload/)
    const [, restored] = await get(alternate.state.code, alternate.key, true)
    assert.equal(restored.game.trade.chart, 'straits')
    assert.equal(back.game.plan[0].tech, 'banking')
    assert(!('weatherVersion' in back.game.trade))
    await new Promise((r) => setTimeout(r, 1100))
    const [, next] = await get(code, b.key)
    assert.equal(next.game.round, 2)
    assert.match(next.game.chronicle[0].events.join(' '), /no sealed orders reached the table/)
    const [, accepted] = await get(code, a.key)
    assert(!accepted.game.chronicle[0].events.some((e) => e.includes('deadline')))
    assert(
      next.game.trade.ports.every(
        (port) => port.flows.reduce((sum, f) => sum + f.produced, 0) === 1,
      ),
    )
    assert.equal((await post('seal', { code, round: 1, orders: [] }, a.key))[0], 400)
    assert.equal((await fetch(base + '/.crownreach/' + code + '.json')).status, 404)
  } finally {
    if (server?.listening) await close()
    await rm(dir, { recursive: true, force: true })
  }
})

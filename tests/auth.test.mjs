import { test } from 'node:test'
import assert from 'node:assert/strict'
import { issuerFixture } from './fixtures/issuer.mjs'
import { mkdtemp, rm } from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'

import { host } from '../server.mjs'
import { settings } from '../auth.mjs'
test('Production fails closed and playtest is restricted to loopback', () => {
  assert.throws(() => settings({ NODE_ENV: 'production', CROWNREACH_MODE: 'playtest' }))
  assert.throws(() => settings({ NODE_ENV: 'production' }))
  assert.throws(() => settings({ HOST: '0.0.0.0' }))
  assert.throws(() =>
    settings({
      NODE_ENV: 'production',
      GOOGLE_CLIENT_ID: 'demo',
      GOOGLE_CLIENT_SECRET: 'dummy',
      CROWNREACH_ORIGIN: 'http://localhost:4173',
    }),
  )
  assert.equal(settings({}).mode, 'playtest')
})
test('Code flow through openid-client, remote signature validation, account-bound seats, logout and rejoin', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'crownreach-auth-')),
    fixture = issuerFixture(),
    config = fixture.config
  const options = { mode: 'google', origin: 'http://localhost:4173', config: async () => config }
  const server = host({ auth: options, dataDir: dir })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const base = 'http://127.0.0.1:' + server.address().port
  async function login(sub, name, alter = '') {
    const begin = await fetch(base + '/auth/google', { redirect: 'manual' }),
      tx = begin.headers.getSetCookie()[0].split(';')[0],
      params = new URL(begin.headers.get('location')).searchParams
    assert.equal(params.get('code_challenge_method'), 'S256')
    assert.equal(params.get('scope'), 'openid email profile')
    assert.equal(params.get('redirect_uri'), options.origin + '/auth/google/callback')
    const target = fixture.issue(params, sub, name, alter),
      suffix = target.pathname + target.search
    const cb = () => fetch(base + suffix, { redirect: 'manual', headers: { cookie: tx } })
    const end = await cb()
    if (alter) {
      assert.equal(end.headers.get('location'), '/?signin=failed')
      return
    }
    assert.equal(end.headers.get('location'), '/')
    assert.equal((await cb()).headers.get('location'), '/?signin=failed')
    const sid = end.headers.getSetCookie().find((c) => c.startsWith('cr_sid='))
    assert.match(sid, /HttpOnly/)
    assert.match(sid, /SameSite=Lax/)
    return sid.split(';')[0]
  }
  const post = (route, data = {}, cookie = '') =>
    fetch(base + route, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', cookie },
      body: JSON.stringify(data),
    })
  try {
    assert.equal((await post('/api/create', { name: 'Unsigned' })).status, 401)
    await login('A', 'A', 'state')
    await login('A', 'A', 'nonce')
    const a = await login('A', 'First'),
      b = await login('B', 'Second')
    const room = await (await post('/api/create', { name: 'Captain A' }, a)).json()
    assert.equal(room.key, undefined)
    const code = room.state.code
    assert.equal((await post('/api/join', { code, name: 'B' }, b)).status, 201)
    assert.equal((await post('/api/start', { code }, a)).status, 200)
    const outsider = await login('C', 'Third')
    assert.equal(
      (await fetch(base + '/api/state?code=' + code, { headers: { cookie: outsider } })).status,
      403,
    )
    assert.equal((await post('/auth/logout', {}, a)).status, 200)
    assert.equal(
      (await fetch(base + '/api/state?code=' + code, { headers: { cookie: a } })).status,
      401,
    )
    const returning = await login('A', 'Renamed account')
    const resumed = await (await post('/api/join', { code, name: 'unused' }, returning)).json()
    assert.equal(resumed.state.you, 0)
    assert.equal(resumed.state.roster.length, 2)
    assert.equal(resumed.state.roster[0].name, 'Captain A')
    assert(fixture.stats.pkce >= 5)
    assert(fixture.stats.jwks >= 1)
  } finally {
    await new Promise((r) => server.close(r))
    await rm(dir, { recursive: true, force: true })
  }
})

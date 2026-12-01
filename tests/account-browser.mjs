import assert from 'node:assert/strict'
import http from 'node:http'
import { once } from 'node:events'
import { host } from '../server.mjs'
import { issuerFixture } from './fixtures/issuer.mjs'
export async function googleSeats(browser, work) {
  // Bind a loopback port first, then mount the same request handler with this exact callback origin.
  const listener = http.createServer()
  listener.listen(0, '127.0.0.1')
  await once(listener, 'listening')
  const origin = 'http://127.0.0.1:' + listener.address().port,
    fixture = issuerFixture()
  const app = host({
    dataDir: work,
    auth: { mode: 'google', origin, config: async () => fixture.config },
  })
  listener.on('request', app.listeners('request')[0])
  const contexts = []
  async function open(sub, name) {
    const ctx = await browser.newContext()
    contexts.push(ctx)
    await ctx.route('https://issuer.example.test/authorize?**', (route) => {
      const params = new URL(route.request().url()).searchParams
      const target = fixture.issue(params, sub, name)
      return route.fulfill({ status: 303, headers: { Location: target.href }, body: '' })
    })
    const p = await ctx.newPage()
    p.setDefaultTimeout(6000)
    await p.goto(origin)
    await p.getByRole('link', { name: 'Sign in with Google' }).click()
    await p.locator('[data-action=host]').waitFor()
    return p
  }
  try {
    const a = await open('captain-1', 'Sol'),
      b = await open('captain-2', 'Luna')
    await a.locator('[data-action=host]').click()
    const code = await a.locator('#table-code').innerText()
    await b.locator('#joincode').fill(code)
    await b.locator('[data-action=join]').click()
    await a.locator('.roster li').nth(1).waitFor()
    await a.locator('[data-action=start]').click()
    await b.getByRole('heading', { name: 'Season 01' }).waitFor()
    await a.locator('[data-action=muster]').click()
    await a.locator('[data-action=seal]').click()
    await a.getByText('Orders sealed.', { exact: false }).waitFor()
    await a.locator('[data-action=logout]').click()
    await a.getByRole('link', { name: 'Sign in with Google' }).waitFor()
    const returned = await open('captain-1', 'Renamed Sol')
    await returned.locator('#joincode').fill(code)
    await returned.locator('[data-action=join]').click()
    await returned.getByText('Orders sealed.', { exact: false }).waitFor()
    assert.match(await returned.locator('.ledger').innerText(), /Muster/)
    await b.locator('[data-action=seal]').click()
    await returned.getByRole('heading', { name: 'Season 02' }).waitFor()
    assert.equal(fixture.stats.pkce, 3)
    console.log(
      'Google-mode UI · simulated provider · sign in, sign out, new profile, same subject, original sealed seat restored.',
    )
  } finally {
    await Promise.all(contexts.map((c) => c.close()))
    await new Promise((r) => listener.close(r))
    app.close()
  }
}

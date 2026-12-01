// Three separate browser profiles use only the normal game controls; snapshots are observed on the wire.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mkdtemp, readFile, readdir, rm, mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { once } from 'node:events'
import path from 'node:path'
import os from 'node:os'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import { Miniflare } from 'miniflare'
import { host } from '../server.mjs'
import { sites } from '../public/map.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const chrome =
  process.env.CHROME_PATH ||
  [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].find(existsSync)
const btn = (p, a) => p.locator('[data-action="' + a + '"]')
const season = (p, n) => p.getByRole('heading', { name: 'Season 0' + n, exact: true }).waitFor()
const names = ['Rowan', 'Mira', 'Halden'],
  techs = ['banking', 'cartography', 'shipwrights']
async function runtime(label, dir) {
  if (label === 'Node') {
    const server = host({ dataDir: dir, auth: { mode: 'playtest' } })
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    return {
      url: 'http://127.0.0.1:' + server.address().port,
      headers: () => ({}),
      close: () => new Promise((r) => server.close(r)),
    }
  }
  const mf = new Miniflare({
    host: '127.0.0.1',
    port: 0,
    modules: true,
    scriptPath: path.join(root, 'dist/server/index.js'),
    compatibilityDate: '2026-05-15',
    d1Databases: { DB: '00000000-0000-4000-8000-000000000001' },
    d1Persist: dir,
    cf: false,
  })
  try {
    const db = await mf.getD1Database('DB'),
      folder = path.join(root, 'dist/.openai/drizzle')
    for (const name of (await readdir(folder)).filter((f) => f.endsWith('.sql')).sort()) {
      const sql = await readFile(path.join(folder, name), 'utf8')
      await db.batch(sql.split('--> statement-breakpoint').map((s) => db.prepare(s.trim())))
    }
    for (let i = 0; i < 3; i++)
      await db
        .prepare('INSERT INTO account_links VALUES (?,?)')
        .bind('qa-' + i, 'qa-subject-' + i)
        .run()
    return {
      url: (await mf.ready).href,
      headers: (i) => ({ 'oai-authenticated-user-id': 'qa-' + i }),
      close: () => mf.dispose(),
    }
  } catch (e) {
    await mf.dispose()
    throw e
  }
}
function observe(p, seat) {
  p.setDefaultTimeout(9000)
  p.on('pageerror', (e) => seat.errors.push(e.message))
  p.on('request', (r) => {
    if (new URL(r.url()).pathname === '/api/seal') seat.submissions++
  })
  p.on('response', async (r) => {
    if (
      !new URL(r.url()).pathname.startsWith('/api/') ||
      (r.status() !== 200 && r.status() !== 201)
    )
      return
    try {
      const data = await r.json(),
        s = data.state ?? data
      if (s.game && (!seat.latest || s.rev >= seat.latest.rev)) seat.latest = s
    } catch {
      /* A page can close after its response headers arrive. */
    }
  })
}
async function select(p, id) {
  await p.locator('[data-site="' + id + '"]').focus()
  await p.keyboard.press('Enter')
}
async function screenshot(p, name) {
  if (!process.env.CROWNREACH_CAPTURE_RECONNECT) return
  const dir = path.join(root, 'output/playwright')
  await mkdir(dir, { recursive: true })
  await p.screenshot({
    path: path.join(dir, name + '.png'),
    animations: 'disabled',
    fullPage: true,
  })
}
for (const label of ['Node', 'Sites'])
  test(label + ' · three browser profiles, offline resolution and cold rejoin', async () => {
    const work = await mkdtemp(path.join(os.tmpdir(), 'crownreach-offline-'))
    let app, browser
    try {
      app = await runtime(label, work)
      browser = await chromium.launch({
        headless: true,
        executablePath: chrome,
        args: ['--disable-background-networking', '--no-proxy-server'],
      })
      const seats = []
      for (let i = 0; i < 3; i++) {
        const mobile = i === 1,
          ctx = await browser.newContext({
            extraHTTPHeaders: app.headers(i),
            viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
            isMobile: mobile,
            hasTouch: mobile,
            reducedMotion: mobile ? 'reduce' : 'no-preference',
          })
        const p = await ctx.newPage(),
          s = { ctx, p, submissions: 0, errors: [], latest: null }
        seats.push(s)
        observe(p, s)
        await p.goto(app.url)
        await p.locator('#captain').fill(names[i])
      }
      const [a, b, c] = seats
      await btn(a.p, 'host').click()
      const code = await a.p.locator('#table-code').innerText()
      for (const s of [b, c]) {
        await s.p.locator('#joincode').fill(code)
        await btn(s.p, 'join').click()
        await s.p.locator('#table-code').waitFor()
      }
      await a.p.locator('.roster li').nth(2).waitFor()
      await btn(a.p, 'start').click()
      await Promise.all(seats.map((s) => season(s.p, 1)))
      for (const [i, s] of seats.entries()) {
        s.home = s.latest.game.home
        s.to = s.home + 1
        await btn(s.p, 'guide').focus()
        await s.p.keyboard.press('Enter')
        await s.p.locator('dialog[open]').waitFor()
        await s.p.keyboard.press('Escape')
        await select(s.p, s.home)
        await btn(s.p, 'march').focus()
        await s.p.keyboard.press('Enter')
        assert.equal(await s.p.locator(':focus').getAttribute('data-action'), 'dest')
        const target = s.p.locator('[data-action=dest][data-id="' + s.to + '"]')
        if (i === 1) await target.tap()
        else {
          await target.focus()
          await s.p.keyboard.press('Enter')
          assert.equal(await s.p.locator(':focus').getAttribute('id'), 'amount')
        }
        await btn(s.p, 'queue-march').click()
        await btn(s.p, 'research').click()
        await s.p.locator('[data-tech="' + techs[i] + '"]').click()
      }
      await btn(a.p, 'seal').click()
      await a.p.getByText('Orders sealed.', { exact: false }).waitFor()
      await a.ctx.setOffline(true)
      assert.equal(
        await a.p.evaluate(() =>
          fetch('/auth/me').then(
            () => false,
            () => true,
          ),
        ),
        true,
      )
      await a.p.locator('#connection.off').waitFor({ state: 'attached' })
      await Promise.all([b, c].map((s) => btn(s.p, 'seal').click()))
      await Promise.all([b, c].map((s) => season(s.p, 2)))
      assert.equal(a.latest.game.round, 1)
      await a.ctx.setOffline(false)
      await season(a.p, 2)
      for (const [i, s] of seats.entries()) {
        const g = s.latest.game
        assert.equal(g.you, i)
        assert.equal(s.latest.code, code)
        assert.equal(g.cells[s.home].force, 1)
        assert.equal(g.cells[s.to].owner, i)
        assert.equal(g.cells[s.to].force, 3)
        assert.deepEqual(g.tech, [techs[i]])
        assert.equal(g.coin, i === 0 ? 5 : 3)
        assert.equal(g.chronicle.length, 1)
        assert.deepEqual(g.chronicle[0].events, g.events)
        assert.equal(g.events.length, 2)
        assert.deepEqual(g.battles, [
          {
            site: s.to,
            winner: i,
            held: false,
            tied: false,
            strengths: [
              { house: i, power: 5 },
              { house: null, power: 3 },
            ],
          },
        ])
        assert.deepEqual(g.voyages, [{ at: s.home, to: s.to }])
        assert.deepEqual(g.clashes, [s.to])
        assert.equal(s.submissions, 1)
        assert.equal(await s.p.locator('.force').count(), g.cells.filter(Boolean).length)
        for (const t of seats.filter((t) => t !== s)) {
          assert.equal(g.cells[t.home], null)
          assert.equal(g.cells[t.to], null)
          assert.match(
            await s.p.locator('[data-site="' + t.to + '"]').getAttribute('aria-label'),
            /uncharted/,
          )
          assert(!g.events.join(' ').includes(sites[t.to].name))
        }
        await s.p.locator('[data-tab=report]').click()
        await btn(s.p, 'replay').click()
        assert.deepEqual(
          await s.p.locator('#desk details[open] .report li').allTextContents(),
          g.events,
        )
        assert.equal(await s.p.locator('animateMotion').count(), i === 1 ? 0 : 1)
        assert.equal(await s.p.locator('.battle-ring').count(), 1)
        assert.match(await s.p.locator('#reveal').innerText(), new RegExp(sites[s.to].name))
        assert.deepEqual(await s.p.locator('.strength-list strong').allTextContents(), ['5', '3'])
        assert.deepEqual(
          await s.p
            .locator('.battle-pennant')
            .evaluateAll((es) => es.map((e) => Number(e.dataset.battleSite))),
          [s.to],
        )
        if (i === 1) {
          assert(await s.p.locator('.battle-ring').isVisible())
          assert.equal(await s.p.locator('.voyage-still').count(), 1)
        }
        assert(await s.p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
        if (label === 'Node' && i < 2)
          await screenshot(s.p, i === 0 ? '07-tide-dispatch' : '08-mobile-dispatch')
        await s.p.locator('[data-tab=orders]').click()
      }
      // The returning phone closes its document offline. Other seats resolve its accepted muster.
      await select(b.p, b.to)
      await btn(b.p, 'muster').click()
      await btn(b.p, 'seal').click()
      await b.p.getByText('Orders sealed.', { exact: false }).waitFor()
      await b.ctx.setOffline(true)
      await b.p.locator('#connection.off').waitFor({ state: 'attached' })
      const phoneIndicatedOffline =
        (await b.p.locator('#connection.off').isVisible()) ||
        (await b.p.locator('#offline-note').isVisible())
      await b.p.close()
      await Promise.all([a, c].map((s) => btn(s.p, 'seal').click()))
      await Promise.all([a, c].map((s) => season(s.p, 3)))
      await b.ctx.setOffline(false)
      b.p = await b.ctx.newPage()
      observe(b.p, b)
      await b.p.goto(app.url)
      await season(b.p, 3)
      assert.equal(b.latest.game.you, 1)
      assert.equal(b.latest.game.cells[b.to].force, 6)
      assert.equal(b.submissions, 2)
      assert.equal(b.latest.game.chronicle.length, 2)
      assert.equal(b.latest.game.events.length, 1)
      assert.match(b.latest.game.events[0], /mustered 3 companies/)
      assert.deepEqual(a.latest.game.events, [])
      const coldReport = await b.p.locator('#reveal').innerText()
      console.log(
        label +
          ' · one opening seal per seat; filtered maps, voyages and chronicles agree. Phone offline visible=' +
          phoneIndicatedOffline +
          '; cold-return report=' +
          JSON.stringify(coldReport),
      )
      assert.deepEqual(
        seats.flatMap((s) => s.errors),
        [],
      )
      assert(phoneIndicatedOffline, 'The disconnected phone needs visible connection feedback.')
      assert.match(
        coldReport,
        /Season 0?2/i,
        'Reopening after an unseen resolution should show its dispatch.',
      )
      await b.p.reload()
      await season(b.p, 3)
      assert.equal(await b.p.locator('#reveal').innerText(), '')
    } finally {
      await browser?.close()
      await app?.close()
      await rm(work, { recursive: true, force: true })
    }
  })

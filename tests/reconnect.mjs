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
import { issuerFixture } from './fixtures/issuer.mjs'
import { fixtureLogin } from './fixtures/google-session.mjs'
import { sites } from '../public/map.js'
import { offer } from '../public/trade.js'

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
    const issuer = issuerFixture(), cookies = []
    for (let i = 0; i < 3; i++) cookies.push(await fixtureLogin(db, issuer, 'qa-' + i))
    return {
      url: (await mf.ready).href,
      headers: i => ({Cookie:cookies[i]}),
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
  test(
    label + ' · merchant exchange, forecast diversion, shared auction and offline settlement',
    async () => {
      const work = await mkdtemp(path.join(os.tmpdir(), 'crownreach-freight-'))
      let app, browser
      try {
        app = await runtime(label, work)
        browser = await chromium.launch({
          headless: true,
          executablePath: chrome,
          args: ['--disable-background-networking', '--no-proxy-server'],
        })
        const seats = []
        for (let i = 0; i < 2; i++) {
          const ctx = await browser.newContext({
            extraHTTPHeaders: app.headers(i),
            viewport: i ? { width: 390, height: 844 } : { width: 1440, height: 900 },
            hasTouch: !!i,
            isMobile: !!i,
            reducedMotion: i ? 'reduce' : 'no-preference',
          })
          const p = await ctx.newPage(),
            s = { ctx, p, submissions: 0, errors: [], latest: null }
          seats.push(s)
          observe(p, s)
          await p.goto(app.url)
          await p.locator('#captain').fill(names[i])
        }
        const [a, b] = seats
        await a.p.locator('[data-chart=lantern]').click()
      await btn(a.p, 'host').click()
        await b.p.locator('#joincode').fill(await a.p.locator('#table-code').innerText())
        await btn(b.p, 'join').click()
        await a.p.locator('.roster li').nth(1).waitFor()
        await btn(a.p, 'start').click()
        let round = 1
        const wait = () => Promise.all(seats.map((s) => season(s.p, round)))
        const closeBooks = async () => {
          await Promise.all(seats.map((s) => btn(s.p, 'seal').click()))
          round++
          await wait()
        }
        const enter = (s) => s.p.locator('[data-tab=exchange]').click()
        await wait()
        await Promise.all(seats.map(enter))
        const origin = a.latest.game.trade.ship.port,
          far = (origin + 3) % 6,
          good = Number(await a.p.locator('#trade-good').inputValue())
        assert.equal(b.latest.game.trade.ship.port, far)
        const nearby = (origin + 1) % 6
        await a.p.locator('#merchant-layer [data-id="' + nearby + '"]').focus()
        await a.p.keyboard.press('Enter')
        assert.equal(await a.p.locator('#trade-to').inputValue(), String(nearby))
        await a.p.locator('#trade-to').selectOption(String(far))
        await a.p.locator('[data-style=passage]').click()
        const lane = () => a.p.locator('[data-style=passage]')
        while (!(await lane().innerText()).includes('Squall')) {
          assert(round < 4)
          await closeBooks()
        }
        await a.p.locator('#trade-amount').selectOption('2')
        await a.p.locator('#weather-switch').click()
        assert.equal(await a.p.locator('.front-seal').count(), 0)
        await a.p.locator('#weather-switch').click()
        assert((await a.p.locator('.front-seal').count()) > 0)
        if (label === 'Node' && process.env.CROWNREACH_CAPTURE_FREIGHT)
          await a.p.screenshot({
            path: path.join(root, 'output/playwright/11-merchant-sea.png'),
            animations: 'disabled',
          })
        await btn(a.p, 'trade-order').click()
        await b.p
          .locator('summary')
          .filter({ hasText: /^Shipyard ·/ })
          .click()
        await b.p.locator('[data-spec=pilotage]').click()
        await closeBooks()
        assert.equal(a.latest.game.trade.ship.voyage.amount, 2)
        assert.equal(b.latest.game.trade.ship.specialty, 'pilotage')
        assert.equal(b.latest.game.trade.ship.voyage, null)
        assert(!Object.hasOwn(b.latest.game.trade, 'ships'))
        await a.p.locator('[data-style=coast]').click()
        assert.equal(await btn(a.p, 'trade-order').innerText(), 'Queue new course')
        await btn(a.p, 'trade-order').click()
        await b.p.locator('summary').filter({ hasText: 'Quayside' }).click()
        await b.p.locator('[data-kind=cooperage]').click()
        await closeBooks()
        assert.equal(b.latest.game.trade.ship.quay.kind, 'cooperage')
        assert.equal(a.latest.game.trade.ship.port, (origin + 1) % 6)
        assert.equal(a.latest.game.trade.ship.voyage.legs.length, 2)
        assert.equal(await a.p.locator('.freighter-underway animateMotion').count(), 1)
        const ledgerBefore = structuredClone(a.latest.game.trade.ship)
        await btn(a.p, 'trade-replay').click()
        await a.p.locator('.market-bulletin summary').click()
        const chart = await a.p.locator('#merchant-layer').elementHandle()
        const ready = a.p.waitForResponse(
          async (r) => {
            if (!r.url().includes('/api/state') || r.status() !== 200) return false
            try {
              const s = await r.json()
              return (s.state ?? s).game?.players?.[1]?.ready
            } catch {
              return false
            }
          },
          { timeout: 9000 },
        )
        await btn(b.p, 'seal').click()
        await ready
        assert(await chart.evaluate((el) => el.isConnected))
        assert(await a.p.locator('.market-bulletin').evaluate((el) => el.open))
        assert.deepEqual(a.latest.game.trade.ship, ledgerBefore)
        await a.p.emulateMedia({ reducedMotion: 'reduce' })
        // Keep the final leg for the offline seal even if a following wind could finish early.
        if (
          (await a.p.locator('.trade-route[data-style=coast]').innerText()).includes(
            'Following wind',
          )
        ) {
          await btn(a.p, 'trade-order').click()
          await btn(a.p, 'seal').click()
          round++
          await wait()
          assert.equal(a.latest.game.trade.ship.pulse.type, 'hold')
          await btn(b.p, 'seal').click()
        }
        await btn(a.p, 'seal').click()
        round++
        await wait()
        assert(a.latest.game.trade.ship.lastLeg)
        assert.equal(await a.p.locator('.freighter-underway').count(), 0)
        assert.equal(await a.p.locator('.merchant-vessel').count(), 1)
        const before = a.latest.game.coin
        await btn(a.p, 'seal').click()
        await a.p.getByText('Orders sealed.', { exact: true }).waitFor()
        await a.ctx.setOffline(true)
        await a.p.close()
        await btn(b.p, 'seal').click()
        round++
        await season(b.p, round)
        await a.ctx.setOffline(false)
        a.p = await a.ctx.newPage()
        observe(a.p, a)
        await a.p.goto(app.url)
        await season(a.p, round)
        await enter(a)
        const destination = a.latest.game.trade.ports[far]
        const flow = destination.flows[good]
        assert.equal(flow.landed, 2)
        const closing =
          flow.before - flow.loaded + flow.landed + flow.produced - flow.consumed - flow.overflow
        assert.equal(destination.stock[good], closing)
        await a.p.locator('#trade-good').selectOption(String(good))
        assert(
          (await a.p.locator('.quay[data-id="' + far + '"] .quay-bid').textContent()).includes(
            offer(closing) + ' coin',
          ),
        )
        assert.deepEqual(a.latest.game.trade.ports, b.latest.game.trade.ports)
        const landed = a.latest.game.trade.ship
        assert.equal(landed.voyage, null)
        assert.equal(landed.receipt.port, far)
        assert.equal(landed.receipt.amount, 2)
        assert.equal(landed.receipt.handling, 0)
        assert.match(await a.p.locator('.waybill').innerText(), /Paid 4 · received 10/)
        assert.equal(a.latest.game.coin, before + a.latest.game.income + landed.receipt.gross)
        assert.equal(a.latest.game.events.filter((t) => t.startsWith('Delivered')).length, 1)
        assert.equal(b.latest.game.trade.ship.receipt, null)
        assert(!b.latest.game.events.some((t) => t.startsWith('Delivered')))
        await a.p.reload()
        await season(a.p, round)
        await enter(a)
        assert.deepEqual(a.latest.game.trade.ship.receipt, landed.receipt)
        assert.equal(a.latest.game.trade.ship.ledger.length, 1)
        await a.p.emulateMedia({ reducedMotion: 'no-preference' })
        await btn(a.p, 'trade-replay').click()
        assert.equal(await a.p.locator('.freighter-underway animateMotion').count(), 1)
        await a.p.emulateMedia({ reducedMotion: 'reduce' })
        await btn(a.p, 'trade-replay').click()
        assert.equal(await a.p.locator('.freighter-underway').count(), 0)
        assert.match(await a.p.locator('.waybill').innerText(), /Booked .*net/)
        assert.equal(a.latest.game.trade.ship.ledger.length, 1)
        assert.equal(a.latest.game.trade.ports[far].stock[good], 1)
        assert.equal(a.latest.game.trade.ports[far].previous[good], 5)
        await a.p.setViewportSize({ width: 390, height: 844 })
        assert(await a.p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
        if (label === 'Node' && process.env.CROWNREACH_CAPTURE_FREIGHT)
          await a.p.screenshot({
            path: path.join(root, 'output/playwright/12-freight-receipt.png'),
            animations: 'disabled',
            fullPage: true,
          })
        for (const s of seats) {
          await s.p.locator('#trade-good').selectOption(String(good))
          await s.p.locator('#trade-amount').selectOption('1')
          await btn(s.p, 'trade-order').click()
        }
        await closeBooks()
        assert.equal(seats.filter((s) => s.latest.game.trade.ship.voyage?.amount === 1).length, 1)
        assert.equal(
          seats.filter((s) => s.latest.game.events.some((e) => e.includes('No coin spent'))).length,
          1,
        )
        assert.equal(await b.p.locator('.freighter-underway').count(), 0)
        assert.deepEqual(
          seats.flatMap((s) => s.errors),
          [],
        )
        console.log(
          label +
            ' · two real ports, private cargo, three coastal legs, one reconnection receipt and a contested last lot verified.',
        )
      } finally {
        await browser?.close()
        await app?.close()
        await rm(work, { recursive: true, force: true })
      }
    },
  )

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
      await a.p.locator('[data-chart=lantern]').click()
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

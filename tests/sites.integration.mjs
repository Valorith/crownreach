import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { fileURLToPath } from 'node:url'
import { exportGood, regionalFront } from '../public/trade.js'
import { Miniflare } from 'miniflare'
import { issuerFixture } from './fixtures/issuer.mjs'
import { googleEnabled } from '../worker/google.js'
import { fixtureLogin } from './fixtures/google-session.mjs'
import { chromium } from 'playwright-core'
const root = fileURLToPath(new URL('../', import.meta.url))
test('Built Worker, durable D1 seats, concurrency, restart, deadline and desktop play', async () => {
  const persist = await mkdtemp(path.join(os.tmpdir(), 'crownreach-d1-'))
  const options = {
    host: '127.0.0.1',
    port: 0,
    modules: true,
    scriptPath: path.join(root, 'dist/server/index.js'),
    compatibilityDate: '2026-05-15',
    d1Databases: { DB: '00000000-0000-4000-8000-000000000001' },
    d1Persist: persist,
    cf: false,
  }
  let mf = new Miniflare(options),
    db = await mf.getD1Database('DB'),
    browser
  const sessions = new Map()
  const headers = i => sessions.has(i) ? { Cookie:sessions.get(i) } : {}
  const send = (route, i, body) =>
    mf.dispatchFetch('http://crownreach.test' + route, {
      method: body ? 'POST' : 'GET',
      headers: { ...headers(i), 'Content-Type': 'application/json', 'X-Crownreach-Atlas': '3' },
      body: body ? JSON.stringify(body) : undefined,
    })
  try {
    const folder = path.join(root, 'dist/.openai/drizzle')
    for (const f of (await readdir(folder)).filter((f) => f.endsWith('.sql')).sort()) {
      const sql = await readFile(path.join(folder, f), 'utf8')
      await db.batch(sql.split('--> statement-breakpoint').map((s) => db.prepare(s.trim())))
    }
    assert.equal((await send('/api/create', null, { name: 'Unseated' })).status, 401)
    assert.equal(
      (await send('/api/create', 88, { name: 'Unverified', googleSubject: 'client claim' })).status,
      401,
    )
    assert.equal((await send('/auth/me', 88).then((r) => r.json())).eligible, false)
    assert.equal((await send('/auth/google', 1)).status, 503)
    assert.equal((await send('/callback', 1)).status, 404)
    const origin = 'https://crownreach.test'
    assert.equal(googleEnabled({ GOOGLE_CLIENT_ID: 'dummy', GOOGLE_CLIENT_SECRET: 'dummy', CROWNREACH_ORIGIN: origin }, origin), true)
    assert.equal(googleEnabled({ GOOGLE_CLIENT_ID: 'dummy', GOOGLE_CLIENT_SECRET: 'dummy', CROWNREACH_ORIGIN: origin }, 'https://other.test'), false)
    const issuer = issuerFixture()
    await fixtureLogin(db, issuer, 'one', 'state')
    await fixtureLogin(db, issuer, 'one', 'nonce')
    for (let i = 0; i < 8; i++) sessions.set(i,await fixtureLogin(db, issuer, 'subject-' + i))
    // A pre-upgrade seat can only be recovered through the verified subject-to-Sites link.
    await db.prepare('INSERT INTO account_links VALUES (?,?)').bind('historic-owner','subject-0').run()
    const original = await send('/api/create', 0, { name:'First captain' })
    const oldCode = (await original.json()).state.code
    const oldRow = await db.prepare('SELECT snapshot FROM rooms WHERE code=?').bind(oldCode).first()
    assert.equal(JSON.parse(oldRow.snapshot).seats[0].account,'historic-owner')
    assert.equal((await send('/api/state?code=' + oldCode, 1)).status,403)
    assert.equal((await mf.dispatchFetch('http://crownreach.test/api/state?code=' + oldCode,{
      headers:{'oai-authenticated-user-id':'historic-owner','oai-authenticated-user-email':'same@example.invalid'},
    })).status,401)
    assert.equal((await send('/auth/logout',0,{})).status,200)
    assert.equal((await send('/api/state?code=' + oldCode,0)).status,401)
    sessions.set(0, await fixtureLogin(db,issuer,'subject-0'))
    assert.equal((await send('/api/join',0,{code:oldCode,name:'Returning'})).status,200)
    assert(issuer.stats.pkce >= 8 && issuer.stats.jwks > 0)
    await db.prepare('UPDATE sessions SET expires=0 WHERE subject=?').bind('subject-1').run()
    assert.equal((await send('/auth/me',1).then(r=>r.json())).eligible,false)
    sessions.set(1,await fixtureLogin(db,issuer,'subject-1'))
    const anonymousRoom = await (await send('/api/create',null,{name:'Solo',practice:true})).json()
    const guestHeaders = {Authorization:'Bearer ' + anonymousRoom.key,'X-Crownreach-Atlas':'3'}
    const guestView = code => mf.dispatchFetch('http://crownreach.test/api/state?code=' + code,{headers:guestHeaders})
    assert.equal((await guestView(anonymousRoom.state.code)).status,200)
    assert.equal((await guestView(oldCode)).status,403)
    assert.equal((await send('/api/state?code=' + anonymousRoom.state.code,1)).status,403)
    assert.equal((await send('/api/create', 0, { name: 'Old pilot', chart: 'soundings' })).status, 400)
    const first = await send('/api/create', 0, { name: 'Captain 0' })
    assert.equal(first.status, 201)
    const {
      state: { code },
    } = await first.json()
    async function post(action, i, data = {}) {
      return send('/api/' + action, i, { code, ...data })
    }
    const state = async (i) => (await send('/api/state?code=' + code, i)).json()
    assert.deepEqual(
      await Promise.all(
        [1, 2, 3, 4, 5].map(async (i) => (await post('join', i, { name: 'Captain ' + i })).status),
      ),
      [201, 201, 201, 201, 201],
    )
    assert.equal((await post('chart', 0, { chart: 'straits' })).status, 200)
    assert.equal((await state(1)).chart, 'straits')
    const obsolete = await mf.dispatchFetch('http://crownreach.test/api/state?code=' + code, {
      headers: headers(1),
    })
    assert(obsolete.status >= 400)
    assert.match((await obsolete.json()).error, /Reload/)
    assert.equal((await post('start', 0)).status, 200)
    assert((await post('chart', 0, { chart: 'lantern' })).status >= 400)
    assert.equal((await state(0)).game.chart, 'straits')
    assert.equal((await state(0)).roster.length, 6)
    assert.equal(
      (await post('seal', 0, { round: 1, orders: [{ type: 'research', tech: 'banking' }] })).status,
      200,
    )
    const peer = await state(1)
    assert.equal(peer.game.plan, null)
    assert(!JSON.stringify(peer).includes('banking'))
    assert(peer.game.cells.some((c) => c === null))
    await mf.dispose()
    mf = new Miniflare(options)
    db = await mf.getD1Database('DB')
    assert.equal((await state(0)).game.plan[0].tech, 'banking')
    assert.equal((await post('join', 0, { name: 'Return' })).status, 200)
    const sends = [1, 2, 3, 4, 5].flatMap((i) => [i, i])
    const results = await Promise.all(
      sends.map(async (i) => (await post('seal', i, { round: 1, orders: [] })).status),
    )
    assert.equal(results.filter((s) => s === 200).length, 5)
    const advanced = await state(0)
    assert.equal(advanced.game.round, 2)
    assert.equal(advanced.game.coin, 5)
    assert.equal(advanced.game.chronicle.length, 1)
    assert.equal((await send('/api/state?code=' + code + '&rev=' + advanced.rev, 0)).status, 204)
    const row = await db
      .prepare('SELECT snapshot,revision FROM rooms WHERE code=?')
      .bind(code)
      .first()
    const room = JSON.parse(row.snapshot)
    room.deadline = Date.now() - 20
    await db
      .prepare('UPDATE rooms SET snapshot=? WHERE code=? AND revision=?')
      .bind(JSON.stringify(room), code, row.revision)
      .run()
    await Promise.all(Array.from({ length: 10 }, (_, i) => state(i % 6)))
    const expired = await state(0)
    assert.equal(expired.game.round, 3)
    assert.equal(expired.rev, advanced.rev + 1)
    assert.equal(expired.game.chronicle.length, 2)
    assert.equal(
      expired.game.chronicle[1].events.filter((e) => e.includes('no sealed orders')).length,
      1,
    )
    assert(!expired.game.chronicle[0].events.some((e) => e.includes('no sealed orders')))
    const { wind } = regionalFront(4, expired.game.trade.phase)
    const trader = wind[0]
    const seat = (await Promise.all([0, 1, 2, 3, 4, 5].map(state))).findIndex(
      (s) => s.game.trade.ship.port === trader,
    )
    assert(seat >= 0)
    const booking = {
      type: 'freight',
      good: exportGood(trader, expired.game.trade.chart),
      amount: 2,
      to: wind[2],
      course: 'coast',
    }
    let loadedCoin
    for (let season = 3; season <= 12; season++) {
      const rs = await Promise.all(
        [0, 1, 2, 3, 4, 5].map((i) =>
          post('seal', i, { round: season, orders: season === 3 && i === seat ? [booking] : [] }),
        ),
      )
      assert(rs.every((r) => r.status === 200))
      if (season === 3) {
        const loaded = (await state(seat)).game
        loadedCoin = loaded.coin
        assert.equal(loaded.trade.ship.voyage.amount, 2)
        await mf.dispose()
        mf = new Miniflare(options)
        db = await mf.getD1Database('DB')
        const restored = (await state(seat)).game.trade
        assert.equal(restored.weatherVersion, 2)
        assert.equal(restored.chart, 'straits')
        assert.deepEqual(restored.ports, loaded.trade.ports)
        assert.deepEqual(restored.ship, loaded.trade.ship)
      }
      if (season === 4) {
        const delivered = (await state(seat)).game
        assert.equal(delivered.trade.ship.lastLeg.via, wind[1])
        assert.equal(delivered.trade.ship.voyage, null)
        assert.equal(
          delivered.coin,
          loadedCoin + delivered.income + delivered.trade.ship.receipt.gross,
        )
        assert.equal(delivered.trade.ship.ledger.length, 1)
        assert.equal(delivered.trade.ship.ledger[0].booked.round, 3)
        assert.deepEqual((await state(seat)).game.trade.ship.ledger, delivered.trade.ship.ledger)
        assert.equal((await state(seat)).game.coin, delivered.coin)
      }
    }
    const final = await state(0)
    assert.equal(final.game.finished.winners[0].reason, 'Council of Renown')
    assert.equal(final.game.chronicle.length, 12)
    assert.equal((await send('/api/state?code=' + code, 7)).status, 403)
    const chrome =
      process.env.CHROME_PATH ||
      [
        'C:/Program Files/Google/Chrome/Application/chrome.exe',
        'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
        '/usr/bin/chromium',
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      ].find(existsSync)
    if (!chrome) throw Error('Set CHROME_PATH to finish the Worker browser smoke test.')
    browser = await chromium.launch({
      headless: true,
      executablePath: chrome,
      args: ['--disable-background-networking', '--no-proxy-server'],
    })
    const address = (await mf.ready).href
    const empty = await browser.newPage()
    await empty.goto(address)
    await empty.getByRole('button', {name:/Play solo/}).waitFor()
    assert.equal(await empty.getByText(/Sign in with ChatGPT/).count(),0)
    await empty.close()
    const clients = await Promise.all(
      [6, 7].map(async (i) => {
        const ctx = await browser.newContext({ extraHTTPHeaders: headers(i) }),
          page = await ctx.newPage()
        page.setDefaultTimeout(8000)
        await page.goto(address)
        return page
      }),
    )
    const [host, guest] = clients
    await host.locator('[data-action=host]').click()
    const invite = await host.locator('#table-code').innerText()
    await host.locator('#bot-style').selectOption('trade')
    await host.locator('[data-action=bot]').click()
    await guest.locator('#joincode').fill(invite)
    await guest.locator('[data-action=join]').click()
    await host.locator('.roster li').nth(2).waitFor()
    assert.equal(await guest.locator('[data-action=unseat-bot]').count(),0)
    assert.equal((await mf.dispatchFetch('http://crownreach.test/api/bot', {
      method:'POST', headers:{...headers(7),'Content-Type':'application/json','X-Crownreach-Atlas':'5'},
      body:JSON.stringify({code:invite,style:'trade'})
    })).status,400)
    await host.locator('#bot-style').selectOption('discovery')
    await host.locator('[data-action=bot]').click()
    await host.locator('.roster li').nth(3).waitFor()
    await host.locator('[data-action=start]').click()
    await guest.getByRole('heading', { name: 'Season 01' }).waitFor()
    await host.locator('[data-action=muster]').click()
    await host.locator('[data-action=seal]').click()
    await host.getByText('Orders sealed.', { exact: false }).waitFor()
    await host.reload()
    await host.getByText('Orders sealed.', { exact: false }).waitFor()
    await guest.locator('[data-action=seal]').click()
    await host.getByRole('heading', { name: 'Season 02' }).waitFor()
    assert.equal(await host.locator('#chart .province[data-hex]').count(), 120)
    const restoredView = async () => {
      const response = await mf.dispatchFetch('http://crownreach.test/api/state?code=' + invite, {
        headers: { ...headers(6), 'X-Crownreach-Atlas': '5' },
      })
      assert.equal(response.status, 200)
      return (await response.json()).game
    }
    const saved = await restoredView()
    assert.equal(saved.chart, 'soundings')
    assert.deepEqual(saved.players.map(p => p.style ?? null),[null,null,'trade','discovery'])
    assert(saved.players.slice(2).every(p => p.ready && !('plan' in p)))
    assert.equal(saved.plan,null)
    assert.equal(saved.trade.ports.length, 12)
    assert.equal(saved.chronicle.length, 1)
    assert(saved.cells.some(c => c === null))
    const soloContext=await browser.newContext({extraHTTPHeaders:headers(88)})
    try {
      const solo=await soloContext.newPage()
      await solo.goto(address)
      assert.equal(await solo.locator('[data-action=host]').count(),0)
      assert.equal((await send('/api/join',88,{code:invite,practice:true,name:'Claim'})).status,401)
      await solo.locator('#solo-count').selectOption('1')
      await solo.locator('#solo-styles summary').click()
      await solo.locator('[data-solo-style="0"]').selectOption('discovery')
      await solo.locator('[data-action=great-practice]').click()
      await solo.getByRole('heading',{name:'Season 01'}).waitFor()
      await solo.locator('[data-action=muster]').click()
      await solo.locator('[data-action=seal]').click()
      await solo.getByRole('heading',{name:'Season 02'}).waitFor()
      await solo.reload()
      await solo.getByRole('heading',{name:'Season 02'}).waitFor()
      await solo.getByRole('button',{name:'Chart tables'}).click()
      await solo.getByRole('button',{name:'Resume guest voyage'}).click()
      await solo.getByRole('heading',{name:'Season 02'}).waitFor()
      await solo.locator('[data-tab=houses]').click()
      assert.equal(await solo.locator('.roster li').count(),2)
      assert.match(await solo.locator('.roster li').nth(1).innerText(),/Computer.*Discovery/)
    } finally { await soloContext.close() }
    await browser.close()
    browser = null
    await mf.dispose()
    mf = new Miniflare(options)
    assert.deepEqual(await restoredView(), saved)
    for (const i of [6,7]) {
      const response = await mf.dispatchFetch('http://crownreach.test/api/seal',{
        method:'POST', headers:{...headers(i),'Content-Type':'application/json','X-Crownreach-Atlas':'5'},
        body:JSON.stringify({code:invite,round:2,orders:[]})
      })
      assert.equal(response.status,200)
    }
    assert.equal((await restoredView()).round,3)
    const tradedRoom = await (await mf.getD1Database('DB')).prepare('SELECT snapshot FROM rooms WHERE code=?').bind(invite).first()
    const sailed = JSON.parse(tradedRoom.snapshot).game
    assert(sailed.players[3].tech.includes('banking'))
    assert(sailed.trade.ships[2].voyage || sailed.trade.ships[2].ledger?.length)

  } finally {
    await browser?.close()
    await mf.dispose()
    await rm(persist, { recursive: true, force: true })
  }
})

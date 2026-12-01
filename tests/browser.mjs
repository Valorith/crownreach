// Uses the normal server entry and visible controls. Every seat has an isolated cookie/storage context.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { sites } from '../public/map.js'
import { googleSeats } from './account-browser.mjs'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtemp, mkdir, rm, readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { fileURLToPath } from 'node:url'
const measureSession = process.argv.includes('--session-metrics')
const metrics = measureSession ? await import('./session-metrics.mjs') : null
const root = fileURLToPath(new URL('../', import.meta.url))
const out = process.env.CROWNREACH_QA_OUTPUT || path.join(root, 'output', 'playwright')
const chrome =
  process.env.CHROME_PATH ||
  [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].find(existsSync)
if (!chrome) throw Error('Set CHROME_PATH to your installed Chromium browser.')
const work = await mkdtemp(path.join(os.tmpdir(), 'crownreach-ui-'))
const openingPair = process.argv.includes('--opening-pair') ? await import('./soundings-opening-browser.mjs') : null
const openingFixtures = openingPair ? await openingPair.saveMatchedStarts(work) : null
const charterCheck = process.argv.includes('--charter-window') ? await import('./charter-browser.mjs') : null
const charterFixtures = charterCheck ? await charterCheck.saveCharterStarts(work) : null
const child = spawn(process.execPath, ['server.mjs'], {
  cwd: root,
  env: {
    ...process.env,
    CROWNREACH_DATA: work,
    CROWNREACH_MODE: 'playtest',
    NODE_ENV: 'test',
    HOST: '127.0.0.1',
    PORT: '0',
  },
  windowsHide: true,
  stdio: ['ignore', 'pipe', 'pipe'],
})
let browser, url
const errors = []
const names = ['Rowan', 'Mira', 'Halden', 'Fen', 'Lark', 'Orin']
const action = (p, a) => p.locator('[data-action="' + a + '"]')
const click = (p, a) => action(p, a).click()
async function shot(p, file) {
  await p.screenshot({
    path: path.join(out, file + '.png'),
    animations: 'disabled',
    fullPage: true,
  })
}
async function pageFor(i, store, touch = false) {
  const mobile = i === 5
  const context = await browser.newContext({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    hasTouch: mobile || touch,
    isMobile: mobile,
    reducedMotion: mobile ? 'reduce' : 'no-preference',
    storageState: store,
  })
  const p = await context.newPage()
  if (metrics) await metrics.instrument(p, i)
  p.setDefaultTimeout(6000)
  p.on('pageerror', (e) => errors.push(e.message))
  await p.goto(url)
  return p
}
async function menu(p) {
  await action(p, 'host').waitFor()
}
async function lobby(n, touch = false, chart) {
  const pages = await Promise.all(Array.from({ length: n }, (_, i) => pageFor(i, undefined, touch)))
  await Promise.all(pages.map(menu))
  const host = pages[0]
  await host.locator('[data-chart=lantern]').click()
  await host.locator('#captain').fill(names[0])
  await click(host, 'host')
  const code = await host.locator('#table-code').innerText()
  for (let j = 1; j < n; j++) {
    const p = pages[j]
    await p.locator('#captain').fill(names[j])
    await p.locator('#joincode').fill(code)
    await click(p, 'join')
    await p.getByText(names[j], { exact: false }).first().waitFor()
  }
  await host
    .locator('.roster li')
    .nth(n - 1)
    .waitFor()
  if (chart) {
    const pick = host.locator('[data-chart="' + chart + '"]')
    await pick.focus()
    await host.keyboard.press('Enter')
    const title = chart === 'straits' ? 'The Needle Straits' : 'The Lantern Sea'
    await Promise.all(
      pages.map((p) => p.getByRole('heading', { name: title, exact: true }).waitFor()),
    )
    await pages[1].reload()
    await pages[1].getByRole('heading', { name: title, exact: true }).waitFor()
    const guidance =
      chart === 'straits'
        ? /recommended for six captains/i
        : /saffron captains need two coastal legs/i
    for (const p of [host, pages[1]])
      assert.match(await p.locator('.chart-picker').innerText(), guidance)
    assert.equal(await pages[1].locator('[data-chart]').count(), 0)
    assert.equal(await host.locator('#chart .lane.passage').count(), chart === 'straits' ? 6 : 3)
    if (chart === 'straits' && process.env.CROWNREACH_CAPTURE_CHART)
      await shot(host, '17-needle-straits')
  }
  await click(host, 'start')
  await season(pages, 1)
  return pages
}
async function season(pages, k) {
  await Promise.all(
    pages.map((p) =>
      p
        .getByRole('heading', { name: 'Season ' + String(k).padStart(2, '0'), exact: true })
        .waitFor(),
    ),
  )
}
async function select(p, id) {
  await p.locator('[data-site="' + id + '"]').focus()
  await p.keyboard.press('Enter')
}
async function march(p, at, to, count, beforeQueue) {
  await select(p, at)
  await click(p, 'march')
  await p.locator('[data-action=dest][data-id="' + to + '"]').click()
  if (count) {
    const range = p.locator('#amount')
    await range.focus()
    await range.press('Home')
    for (let j = 1; j < count; j++) await range.press('ArrowRight')
  }
  if (beforeQueue) await beforeQueue()
  await click(p, 'queue-march')
}
async function learn(p, t) {
  await click(p, 'research')
  await p.locator('[data-tech="' + t + '"]').click()
}
async function sealAll(ps) {
  await Promise.all(ps.map((p) => click(p, 'seal')))
}
async function ended(ps, reason, seats = ps.length) {
  await Promise.all(
    ps.map(async (p) => {
      await action(p, 'again').waitFor()
      await p.locator('#desk').getByText(reason, { exact: false }).first().waitFor()
    }),
  )
  assert.equal(await ps[0].locator('.report li').count(), seats)
}
async function close(ps) {
  await Promise.all(ps.map((p) => p.context().close()))
}
async function home(p) {
  await click(p, 'homeport')
  return Number(await p.locator('.province.active').getAttribute('data-site'))
}
async function expedition() {
  const ps = await lobby(2),
    a = ps[0],
    h = await home(a)
  await march(a, h, h + 3)
  await learn(a, 'banking')
  await shot(a, '02-orders')
  await click(a, 'seal')
  await a.getByText('Orders sealed.', { exact: false }).waitFor()
  const saved = await a.context().storageState()
  await a.context().close()
  ps[0] = await pageFor(0, saved)
  await ps[0].getByText('Orders sealed.', { exact: false }).waitFor()
  await ps[1].reload()
  await season([ps[1]], 1)
  await click(ps[1], 'seal')
  await season(ps, 2)
  await learn(ps[0], 'shipwrights')
  await sealAll(ps)
  await season(ps, 3)
  await learn(ps[0], 'cartography')
  await sealAll(ps)
  await season(ps, 4)
  await sealAll(ps)
  await season(ps, 5)
  await click(ps[0], 'expedition')
  await sealAll(ps)
  await ended(ps, 'Grand Expedition')
  await shot(ps[0], '03-expedition')
  await close(ps)
  console.log('2 seats · Grand Expedition · restored closed context and refreshed peer · 5 seasons')
}
async function lanterns() {
  const ps = await lobby(2),
    p = ps[0],
    h = await home(p),
    prev = (h + 20) % 24,
    far = (h + 16) % 24
  await march(p, h, prev + 2)
  await learn(p, 'banking')
  await sealAll(ps)
  await season(ps, 2)
  await select(p, h)
  await click(p, 'muster')
  await march(p, prev + 2, prev + 3)
  await sealAll(ps)
  await season(ps, 3)
  await march(p, h, h + 3)
  await select(p, prev + 3)
  await click(p, 'muster')
  await sealAll(ps)
  await season(ps, 4)
  await select(p, h + 3)
  await click(p, 'muster')
  await march(p, prev + 3, prev)
  await sealAll(ps)
  await season(ps, 5)
  await march(p, h + 3, h + 2)
  await march(p, prev, far + 2)
  await sealAll(ps)
  await ended(ps, 'Three Lanterns')
  await close(ps)
  console.log('2 seats · Three Lanterns · 5 seasons')
}
async function localOrder(p, at, type) {
  await select(p, at)
  await click(p, type)
}
async function tacticalRoutes(flank) {
  const ps = await lobby(2),
    [a, b] = ps,
    h = await home(a),
    op = await home(b)
  const site = (offset) => (h + offset) % 24
  assert.equal(op, site(12))
  async function tide(k, orders) {
    await season(ps, k)
    await orders()
    await sealAll(ps)
  }
  async function report(p, expected) {
    await p.locator('[data-tab=report]').click()
    const battle = p
      .locator('.battle-dispatch')
      .filter({ has: p.getByText(sites[site(15)].name, { exact: true }) })
    assert.deepEqual(await battle.locator('.strength-list strong').allTextContents(), expected)
    return battle
  }
  await tide(1, async () => {
    await march(a, h, site(flank ? 22 : 3))
    await learn(a, 'cartography')
    await march(b, op, site(15))
    await learn(b, 'banking')
  })
  if (!flank) {
    await tide(2, async () => {
      await localOrder(a, site(3), 'muster')
      await localOrder(b, op, 'muster')
    })
    await tide(3, async () => {
      await march(a, site(3), site(15))
      await localOrder(a, h, 'market')
      await learn(b, 'cartography')
    })
    await season(ps, 4)
    await select(b, site(15))
    assert.match(await b.locator('.pick').innerText(), /Rowan/)
    await tide(4, async () => {
      await march(a, site(15), site(13))
      await localOrder(a, site(3), 'muster')
      await localOrder(b, op, 'muster')
      await learn(b, 'shipwrights')
    })
    await tide(5, async () => {
      await march(a, site(3), site(15))
      await localOrder(a, site(13), 'muster')
      await march(b, op, site(15))
    })
    await season(ps, 6)
    const battle = await report(b, ['7', '4'])
    assert.match(await battle.innerText(), /Captured by Mira/)
    await click(b, 'replay')
    if (process.env.CROWNREACH_CAPTURE_TACTICS)
      await b.screenshot({
        path: path.join(root, 'output/playwright/09-roadstead-recovery.png'),
        animations: 'disabled',
        fullPage: true,
      })
    await b.locator('[data-tab=orders]').click()
    await tide(6, async () => {
      await march(a, site(13), site(15))
      await click(b, 'expedition')
    })
    await ended(ps, 'Grand Expedition')
    assert.match(await b.locator('#desk h2').innerText(), /yours/)
    console.log(
      'Direct crossing: a lost roadstead recovered against reinforcement; defender survives a second attack and wins by expedition.',
    )
  } else {
    await tide(2, async () => {
      await march(a, site(22), site(23))
      await localOrder(a, h, 'muster')
      await localOrder(b, site(15), 'muster')
    })
    await tide(3, async () => {
      await localOrder(a, site(23), 'muster')
      await march(a, h, site(3))
      await localOrder(b, op, 'market')
      await learn(b, 'shipwrights')
    })
    await tide(4, async () => {
      await march(a, site(23), site(11))
      await localOrder(a, site(3), 'muster')
      await localOrder(b, op, 'muster')
    })
    await tide(5, async () => {
      await localOrder(a, site(11), 'muster')
      await march(b, op, site(10))
    })
    await tide(6, async () => {
      await march(a, site(11), site(13))
      await localOrder(a, site(3), 'muster')
      await march(b, site(10), site(11))
      await localOrder(b, op, 'muster')
    })
    await season(ps, 7)
    await select(a, site(13))
    assert.match(await a.locator('.pick').innerText(), /Isolated/)
    const advice = a.locator('.supply-advice')
    assert.match(await advice.innerText(), /No muster or market orders/)
    assert.match(await advice.innerText(), new RegExp(sites[site(15)].name))
    assert(await action(a, 'muster').isDisabled())
    assert(await a.locator('.province.relief[data-site="' + site(15) + '"]').count())
    const compact = () =>
      advice.evaluate(
        (el) => el.offsetHeight < 210 && document.documentElement.scrollWidth <= innerWidth,
      )
    assert(await compact(), 'Supply note should leave room for the order controls')
    await a.setViewportSize({ width: 390, height: 844 })
    assert(await compact(), 'Phone supply note should fit the order book')
    await a.setViewportSize({ width: 1440, height: 900 })
    if (process.env.CROWNREACH_CAPTURE_SUPPLY)
      await a.screenshot({
        path: path.join(root, 'output/playwright/10-cut-supply.png'),
        animations: 'disabled',
        fullPage: true,
      })
    await a.locator('[data-tab=report]').click()
    assert.match(await a.locator('#desk').innerText(), /Arrived without supply at/)
    await a.locator('[data-tab=orders]').click()
    await tide(7, async () => {
      await march(a, site(13), site(15))
      await march(a, site(3), site(15))
      await march(b, op, site(15), 1)
    })
    await season(ps, 8)
    await report(a, ['9', '8'])
    await a.locator('[data-tab=orders]').click()
    await select(a, site(13))
    assert.match(await a.locator('.pick').innerText(), /Supplied/)
    assert.equal(await a.locator('.supply-advice').count(), 0)
    await a.locator('[data-tab=report]').click()
    assert.match(await a.locator('#desk').innerText(), /Supply restored at/)
    await a.locator('[data-tab=orders]').click()
    for (let k = 8; k <= 12; k++) {
      await season(ps, k)
      await sealAll(ps)
    }
    await ended(ps, 'Council of Renown')
    console.log(
      'Flanking crossing: an isolated inland force and a direct fleet attacked the same defended roadstead, won 9–8, and restored the cut supply line.',
    )
  }
  await close(ps)
}
async function chartMatches() {
  for (const chart of ['lantern', 'straits']) {
    const ps = await lobby(2, false, chart),
      p = ps[0],
      h = await home(p),
      i = h / 4
    await march(p, h, h + 3, 5)
    await p.locator('[data-tab=exchange]').click()
    assert.equal(await p.locator('.pilot-lane.offshore').count(), chart === 'straits' ? 6 : 3)
    await p.locator('#trade-to').selectOption(String((i + (chart === 'straits' ? 2 : 3)) % 6))
    await p.locator('[data-style=passage]').click()
    await p.locator('#trade-amount').selectOption('2')
    await click(p, 'trade-order')
    await sealAll(ps)
    await season(ps, 2)
    await p.reload()
    await season([p], 2)
    assert.equal(
      await p.locator('.chart-head h1').innerText(),
      chart === 'straits' ? 'The Needle Straits' : 'The Lantern Sea',
    )
    const target = chart === 'straits' ? 4 * ((i + 2) % 6) + 2 : (h + 15) % 24
    await march(p, h + 3, target, 3)
    await march(ps[1], await home(ps[1]), target, 4)
    await sealAll(ps)
    await season(ps, 3)
    await p.locator('[data-tab=report]').click()
    const dispatch = p
      .locator('.battle-dispatch')
      .filter({ has: p.getByText(sites[target].name, { exact: true }) })
    assert.equal(await dispatch.locator('.dispatch-verdict').innerText(), 'Captured by ' + names[1])
    await p.locator('[data-tab=exchange]').click()
    for (let round = 3; round <= 12; round++) {
      await sealAll(ps)
      if (round < 12) await season(ps, round + 1)
    }
    await ended(ps, 'Council of Renown')
    assert.match(await p.locator('.freight-ledger').innerText(), /settled coin/)
    await p.locator('.freight-ledger summary').click()
    assert.match(
      await p.locator('.freight-ledger p').first().innerText(),
      /2 (Cedar|Indigo|Saffron)/,
    )
    console.log(
      chart +
        ' · rejoined same chart, lost the contested landing to a coastal counterattack, delivered freight and finished council.',
    )
    await close(ps)
  }
  const p = await pageFor(5)
  await menu(p)
  await p.locator('[data-chart=straits]').tap()
  await click(p, 'practice')
  await season([p], 1)
  await p.reload()
  await season([p], 1)
  assert.equal(await p.locator('#chart .lane.passage').count(), 6)
  for (let i = 0; i < 12 && !(await action(p, 'again').count()); i++) {
    await click(p, 'seal')
    await p.waitForFunction(
      (n) =>
        document.querySelector('[data-action=again]') ||
        document.querySelector('#desk h2')?.textContent === 'Season ' + String(n).padStart(2, '0'),
      i + 2,
    )
  }
  await action(p, 'again').waitFor()
  await close([p])
  console.log('Touch practice · Needle Straits to verdict.')
}
async function seasonalVoyage() {
  const ps = await lobby(2, true),
    homes = await Promise.all(ps.map(home))
  const ports = sites.filter((s) => s.id % 4 === 0).map((s) => s.name)
  await Promise.all(ps.map((p) => p.locator('[data-tab=exchange]').click()))
  let n = 1,
    index,
    wind
  while (n < 11) {
    wind = (await ps[0].locator('.front-reading span').first().innerText())
      .split(' → ')
      .map((name) => ports.indexOf(name))
    index = homes.findIndex((h) => h / 4 === wind[0])
    if (index >= 0) break
    await sealAll(ps)
    await season(ps, ++n)
  }
  assert(index >= 0)
  const captain = ps[index],
    observer = ps[1 - index]
  await expectForecast(captain, n)
  await captain.locator('#trade-to').selectOption(String(wind[2]))
  await captain.locator('[data-style=coast]').click()
  await captain.locator('#trade-amount').selectOption('2')
  const card = await captain.locator('[data-style=coast].trade-route').innerText()
  assert.match(card, /Following wind/)
  assert(card.includes('S' + String(n + 1).padStart(2, '0')))
  const alternate = action(captain, 'compare-buyer')
  if (await alternate.count()) {
    await alternate.click()
    assert.notEqual(await captain.locator('#trade-to').inputValue(), String(wind[2]))
    assert(await action(captain, 'trade-order').isEnabled())
    await captain.locator('#trade-to').selectOption(String(wind[2]))
    await captain.locator('[data-style=coast].trade-route').click()
  }
  if (process.env.CROWNREACH_CAPTURE_WEATHER) {
    await captain.locator('[data-style=coast].trade-route').scrollIntoViewIfNeeded()
    await shot(captain, '15-following-wind')
  }
  await click(captain, 'trade-order')
  await sealAll(ps)
  await season(ps, ++n)
  await observer.setViewportSize({ width: 360, height: 800 })
  await observer.emulateMedia({ reducedMotion: 'reduce' })
  assert(await observer.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await expectForecast(observer, n)
  await observer.locator('.tide-tabs button').first().tap()
  assert(
    await observer.evaluate(
      () =>
        navigator.maxTouchPoints > 0 &&
        getComputedStyle(document.querySelector('.wind-drift')).animationName === 'none',
    ),
  )
  assert.match(await observer.locator('#market-legend').innerText(), /Sailing S/)
  if (process.env.CROWNREACH_CAPTURE_WEATHER) {
    await observer.locator('#reveal .report-flash').waitFor({ state: 'hidden', timeout: 8000 })
    await observer.locator('header').scrollIntoViewIfNeeded()
    await observer.screenshot({
      path: path.join(out, '16-phone-almanac.png'),
      animations: 'disabled',
    })
  }
  await sealAll(ps)
  await season(ps, ++n)
  assert.match(await captain.locator('.waybill').innerText(), /Delivered 2/)
  const bill = await captain.locator('.waybill').innerText()
  assert(bill.includes(ports[wind[2]]))
  assert(bill.includes('Following wind via ' + ports[wind[1]]))
  await captain.reload()
  await season([captain], n)
  await captain.locator('[data-tab=exchange]').click()
  assert.equal(await captain.locator('.waybill').innerText(), bill)
  console.log(
    'Two-profile coastal run:',
    wind.map((id) => ports[id]).join(' → '),
    card.replaceAll('\n', ' '),
    bill.replaceAll('\n', ' '),
  )
  await close(ps)
}
async function expectForecast(p, round) {
  const tabs = p.locator('.tide-tabs button')
  await tabs.first().focus()
  await p.keyboard.press('Enter')
  assert.equal(await tabs.first().getAttribute('aria-pressed'), 'true')
  const earlier = await p.locator('.rain-reading strong').innerText()
  await tabs.nth(1).click()
  assert.notEqual(await p.locator('.rain-reading strong').innerText(), earlier)
  assert.equal(await p.locator('.rainbank').count(), 1)
  assert.equal(await p.locator('.wind-stroke').count(), 2)
  await p.locator('#weather-switch').click()
  assert.equal(await p.locator('.regional-ink').count(), 0)
  await p.locator('#weather-switch').click()
  assert.equal(
    await tabs.nth(1).getAttribute('aria-label'),
    'Show weather for season ' + (round + 1),
  )
}
async function firstWatch() {
  const p = await pageFor(5)
  await p.setViewportSize({ width: 360, height: 800 })
  await menu(p)
  await action(p, 'practice').press('Enter')
  await season([p], 1)
  assert.equal(await p.locator('dialog[open]').count(), 0)
  if (process.argv.includes('--software-board')) {
    assert.equal(await p.evaluate(() => document.createElement('canvas').getContext('webgl')), null)
    assert.equal(await p.locator('.province[data-hex]').count(), 24)
    const route = await p.locator('.province.active').boundingBox()
    assert(route.width >= 44 && route.height >= 44)
    console.log('Software-only Chrome: rendered 24 SVG tiles, selected touch tile '+Math.round(route.width)+' × '+Math.round(route.height)+' CSS px.')
  }
  assert.match(await p.locator('.notice').innerText(), /two orders/)
  assert(await p.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches))
  await action(p, 'charter').press('Enter')
  assert(await p.locator('#charter-heading').evaluate((e) => e === document.activeElement))
  assert.equal(await p.locator('.charter dt').count(), 3)
  assert.match(await p.locator('.charter').innerText(), /highest renown wins/)
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await p.keyboard.press('Tab')
  assert.equal(await p.locator(':focus').getAttribute('data-action'), 'house-order')
  await p.keyboard.press('Enter')
  assert.equal(await p.locator(':focus').getAttribute('data-tab'), 'orders')

  const port = Number(await p.locator('.province.active').getAttribute('data-site'))
  await action(p, 'march').press('Enter')
  await select(p, (port + 12) % 24)
  assert.match(await p.locator('#toast').innerText(), /highlighted neighbour/)
  assert.equal(await action(p, 'queue-march').count(), 0)
  await p.locator('[data-action=dest][data-id="' + (port + 1) + '"]').press('Enter')
  await action(p, 'queue-march').press('Enter')
  assert.equal(await p.locator('.plotted').count(), 1)
  await action(p, 'remove').press('Enter')
  assert.equal(await p.locator('.ledger li').count(), 0)
  assert.equal(await p.locator('.plotted').count(), 0)
  assert.match(await p.locator('#toast').innerText(), /2 orders available/)
  assert.equal(await p.locator(':focus').getAttribute('data-action'), 'march')

  const destination = port + 3
  await march(p, port, destination, 4)
  await learn(p, 'banking')
  assert.equal(await p.locator('.chip').innerText(), '2 / 2')
  await p.reload()
  await season([p], 1)
  assert.equal(await p.locator('.ledger li').count(), 2)
  assert.equal(await p.locator('.plotted').count(), 1)
  await action(p, 'seal').press('Enter')
  await season([p], 2)
  await select(p, destination)
  assert.match(await p.locator('.pick').innerText(), /Your province.*Supplied/)
  await p.locator('[data-tab=report]').press('Enter')
  const battle = p
    .locator('.battle-dispatch')
    .filter({ has: p.getByText(sites[destination].name, { exact: true }) })
  assert.match(await battle.locator('.dispatch-verdict').innerText(), /Captured by/)
  await p.locator('[data-tab=houses]').press('Enter')
  assert.match(await p.locator('.charter').innerText(), /1 \/ 3 discoveries/)
  assert.match(await p.locator('.charter').innerText(), /Roadstead supplied/)
  if (process.env.CROWNREACH_CAPTURE_CHARTER) {
    await p.setViewportSize({ width: 1440, height: 900 })
    await shot(p, '18-captains-charter')
  }
  await close([p])
  console.log(
    'Fresh practice · invalid destination recovered, undone route cleared, two revised orders restored and resolved; charter reports the supplied roadstead and discovery.',
  )
}
async function merchantPractice() {
  const p = await pageFor(5)
  await p.setViewportSize({ width: 1440, height: 900 })
  await menu(p)
  await click(p, 'practice')
  await season([p], 1)
  await click(p, 'first-export')
  await p.locator('#trade-amount').selectOption('2')
  await p.locator('.margin-slip summary').press('Enter')
  assert.match(await p.locator('.margin-slip').innerText(), /estimated proceeds/i)
  assert.equal(await p.locator('.trade-route strong').count(), 2)
  assert(
    (await p.locator('.trade-route strong').allTextContents()).every((t) => /net.*S\d+/.test(t)),
  )
  const bulletin = p.locator('.market-bulletin')
  await bulletin.locator('summary').focus()
  await p.keyboard.press('Enter')
  assert.match(await bulletin.innerText(), /use one lot|add one lot|every fourth season/)
  console.log('Opening quote:', await p.locator('.margin-slip').innerText())
  const code =
    (await p.locator('#foot-status').innerText()).match(/[A-Z2-9]{5}/)?.[0] ??
    (await p.evaluate(() => JSON.parse(localStorage.getItem('cr.seat')).code))
  let voyages = 0,
    commission = false
  for (let n = 1; n <= 12; n++) {
    await season([p], n)
    if (n === 1 && process.env.CROWNREACH_CAPTURE_ONBOARDING) {
      await action(p, 'trade-order').scrollIntoViewIfNeeded()
      await shot(p, '13-first-booking')
    }
    await p.setViewportSize({ width: 360, height: 800 })
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    if (n === 1) {
      await click(p, 'cargo-controls')
      assert(await p.locator('#trade-to').evaluate((e) => e === document.activeElement))
      await click(p, 'show-course')
      assert(await p.locator('.quay.arrival').evaluate((e) => e === document.activeElement))
    }
    const docked = await p.locator('#trade-amount').count()
    if (docked) {
      if (!commission && voyages && (await p.locator('.waybill').count())) {
        if (process.env.CROWNREACH_CAPTURE_ONBOARDING) await shot(p, '14-practice-settlement')
        assert.match(await p.locator('.receipt-compare').innerText(), /Booked .* net/)
        console.log('First receipt:', await p.locator('.waybill').innerText())
        await p
          .locator('summary')
          .filter({ hasText: /^Shipyard ·/ })
          .click()
        await p.locator('[data-spec=hold]').focus()
        await p.keyboard.press('Enter')
        commission = true
        await click(p, 'house-order')
        await home(p)
        await learn(p, 'banking')
        await p.locator('[data-tab=exchange]').click()
      } else {
        const capacity = (await p.locator('#trade-amount option').count()) - 1
        for (let lots = capacity; lots > 0; lots--) {
          await p.locator('#trade-amount').selectOption(String(lots))
          if (await action(p, 'trade-order').isEnabled()) {
            await click(p, 'trade-order')
            voyages++
            break
          }
        }
      }
    }
    await click(p, 'seal')
    await p.waitForFunction(
      (n) =>
        document.querySelector('[data-action=again]') ||
        document.querySelector('#desk h2')?.textContent ===
          'Season ' + String(n + 1).padStart(2, '0'),
      n,
    )
    if (await action(p, 'again').count()) break
  }
  await action(p, 'again').waitFor()
  const { game } = JSON.parse(await readFile(path.join(work, 'playtest', code + '.json'), 'utf8'))
  const manifests = game.chronicle.map((entries) =>
    entries.flatMap((e) =>
      e.events.filter((t) => t.startsWith('Loaded ') || t.startsWith('Delivered ')),
    ),
  )
  assert(voyages >= 1 && commission)
  assert(manifests[0].some((t) => t.startsWith('Delivered ')))
  assert(manifests[1].some((t) => t.startsWith('Delivered ')))
  const ledger = game.trade.ships[0].ledger,
    settled = ledger.reduce((sum, r) => sum + r.gross - r.paid, 0)
  assert.equal(
    await p.locator('.freight-ledger summary').innerText(),
    'Freight ledger · ' + (settled >= 0 ? '+' : '') + settled + ' settled coin',
  )
  console.log(
    'Practice verdict:',
    game.finished.winners,
    '; executed merchant orders by seat:',
    JSON.stringify(manifests),
  )
  await p.context().close()
}
async function merchantTable() {
  const ps = await lobby(6, false, process.argv.includes('--straits') ? 'straits' : undefined),
    hub = (await home(ps[0])) / 4
  let round = 1
  if (metrics) await metrics.measureStart()
  const next = async () => {
    if (metrics) {
      await metrics.sampleSeason(round)
      await metrics.timeResolution(
        () => sealAll(ps),
        () => season(ps, ++round),
      )
    } else {
      await sealAll(ps)
      await season(ps, ++round)
    }
  }
  await Promise.all(
    ps.map(async (p, i) => {
      await p.locator('[data-tab=exchange]').click()
      await p
        .locator('summary')
        .filter({ hasText: /^Shipyard ·/ })
        .click()
      await p.locator('[data-spec="' + ['pilotage', 'hold', 'factor'][i % 3] + '"]').click()
    }),
  )
  await next()
  await Promise.all(
    ps.map(async (p, i) => {
      await p.locator('summary').filter({ hasText: 'Quayside' }).click()
      await p.locator('[data-kind="' + (i < 3 ? 'cooperage' : 'auction') + '"]').click()
    }),
  )
  await next()
  await Promise.all(
    ps.slice(1).map(async (p) => {
      await p.locator('#trade-to').selectOption(String(hub))
      await p.locator('[data-style=coast]').click()
      await click(p, 'trade-order')
    }),
  )
  await next()
  while (round < 7) await next()
  await Promise.all(
    ps.map((p) =>
      p
        .locator('.fleet-company')
        .filter({ hasText: /5 other merchant ships/ })
        .waitFor(),
    ),
  )
  const priceRows = await ps[0].locator('.price-board tbody tr').evaluateAll((rows) =>
    rows.map((tr) => ({
      stock: Number(tr.cells[1].textContent),
      ask: Number(tr.cells[2].textContent),
    })),
  )
  const wallets = await Promise.all(
    ps.map(async (p) => Number(await p.locator('.stats b').first().innerText())),
  )
  const bids = priceRows.map((row) =>
    wallets.map((coin) => Math.min(2, row.stock, Math.floor(coin / row.ask))),
  )
  const good = priceRows.findIndex(
    (row, i) =>
      row.stock > 0 &&
      bids[i].every((n) => n > 0) &&
      bids[i].reduce((a, b) => a + b, 0) > row.stock,
  )
  assert(good >= 0)
  await Promise.all(
    ps.map(async (p, i) => {
      await p.locator('#trade-to').selectOption(String((hub + 1) % 6))
      await p.locator('#trade-good').selectOption(String(good))
      await p.locator('#trade-amount').selectOption(String(bids[good][i]))
      await click(p, 'trade-order')
    }),
  )
  await next()
  const actual = await Promise.all(
    ps.map(async (p) =>
      Number((await p.locator('#desk').innerText()).match(/Aboard\s*·\s*(\d+)/)?.[1] || 0),
    ),
  )
  assert.equal(
    actual.reduce((a, b) => a + b, 0),
    priceRows[good].stock,
  )
  assert(actual.some((n, i) => n < bids[good][i]))
  await next()
  const receipts = await Promise.all(
    ps.map(async (p, i) => {
      if (!actual[i]) return 0
      const bill = await p.locator('.waybill').innerText()
      assert(bill.includes('Season 8'))
      assert(bill.includes('Delivered ' + actual[i] + ' '))
      return actual[i]
    }),
  )
  assert.equal(
    receipts.reduce((a, b) => a + b, 0),
    priceRows[good].stock,
  )
  while (round < 12) await next()
  if (metrics) {
    await metrics.sampleSeason(round)
    await metrics.timeResolution(
      () => sealAll(ps),
      () => ended(ps, 'Council of Renown'),
    )
    metrics.printMetrics(browser.version())
  } else {
    await sealAll(ps)
    await ended(ps, 'Council of Renown')
  }
  await close(ps)
  console.log(
    'Six independent merchants equipped all six builds, met at one haven, bid for ' +
      priceRows[good].stock +
      ' lots, settled them, and reached council.',
  )
}
async function council(n) {
  const ps = await lobby(n)
  const homes = await Promise.all(ps.map(home))
  const challenger = n === 6 ? homes.indexOf((homes[0] + 4) % 24) : -1
  await Promise.all(
    ps.map(async (p, i) => {
      if (i === challenger) await march(p, homes[i], homes[0] + 2)
      else if (i === 0) await click(p, 'market')
      else if (i % 2) await click(p, 'muster')
      else await learn(p, 'banking')
    }),
  )
  if (n === 6) {
    const mobile = ps[5]
    await click(mobile, 'guide')
    assert(await mobile.locator('dialog').isVisible())
    await mobile.keyboard.press('Escape')
    await click(mobile, 'zoom')
    await click(mobile, 'zoom')
    assert(await mobile.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches))
    assert(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await mobile.evaluate(() => scrollTo(0, 0))
    await shot(mobile, '04-mobile')
    await shot(ps[0], '05-six-houses')
  }
  const early = ps.findIndex((_, i) => i !== 0 && i !== challenger)
  for (let k = 1; k <= 12; k++) {
    await season(ps, k)
    if (n === 6 && k === 2) {
      await Promise.all([
        march(ps[0], homes[0], homes[0] + 1, 3, async () => {
          const updated = ps[0].waitForResponse(async (response) => {
            if (!response.url().includes('/api/state?') || response.status() !== 200) return false
            return (await response.json()).game.players[early].ready
          })
          await click(ps[early], 'seal')
          await updated
          assert.equal(await ps[0].locator('#amount').inputValue(), '3')
        }),
        march(ps[challenger], homes[0] + 2, homes[0] + 1, 3),
      ])
    }
    if (n === 6 && k === 3) {
      const p = ps[0]
      await p.locator('[data-tab=report]').click()
      await p
        .getByText(/tied forces withdraw/)
        .first()
        .waitFor()
      await click(p, 'replay')
      assert((await p.locator('.battle-ring').count()) > 0)
      await shot(p, '06-contested-highlands')
      await p.locator('[data-tab=orders]').click()
    }
    await sealAll(n === 6 && k === 2 ? ps.filter((_, i) => i !== early) : ps)
  }
  await ended(ps, 'Council of Renown')
  assert.match(await ps[challenger < 0 ? 0 : challenger].locator('#desk h2').innerText(), /yours/)
  await close(ps)
  console.log(n + ' seats · Council of Renown · 12 seasons')
}
try {
  child.stderr.on('data', (b) => process.stderr.write(b))
  url = await Promise.race([
    once(child.stdout, 'data').then(([b]) => String(b).match(/http:\/\/[^\s]+/)?.[0]),
    once(child, 'exit').then(() => {
      throw Error('Server exited before listening.')
    }),
  ])
  assert(url)
  await mkdir(out, { recursive: true })
  browser = await chromium.launch({
    headless: true,
    executablePath: chrome,
    args: [
      '--no-first-run', '--disable-background-networking', '--no-proxy-server',
      ...(process.argv.includes('--software-board') ? ['--disable-gpu', '--disable-webgl'] : []),
    ],
  })
  async function fullSuite() {
    const intro = await pageFor(0)
    await menu(intro)
    await intro.locator('[data-chart=lantern]').click()
    assert.equal(await intro.locator('[data-site]').count(), 24)
    await intro.locator('[data-site="0"]').focus()
    await intro.keyboard.press('ArrowRight')
    assert.notEqual(await intro.locator(':focus').getAttribute('data-site'), '0')
    await intro.keyboard.press('Enter')
    assert.equal(await intro.locator('.province.active').count(), 1)
    await intro.reload()
    await menu(intro)
    await shot(intro, '01-chart-table')
    const perf = await intro.evaluate(async () => {
      const samples = []
      for (let i = 0; i < 12; i++) {
        const site = document.querySelector('[data-site="' + i + '"]'),
          start = performance.now()
        site.dispatchEvent(new MouseEvent('click', { bubbles: true }))
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
        samples.push(performance.now() - start)
      }
      const resources = performance.getEntriesByType('resource')
      return {
        localAssetBytes: resources
          .filter((r) => !r.name.includes('/auth/'))
          .reduce((n, r) => n + r.encodedBodySize, 0),
        chartElements: document.querySelector('#chart').querySelectorAll('*').length,
        selectionToTwoFramesMs: samples.sort((a, b) => a - b).map(Math.round),
        externalRequests: resources.filter((r) => new URL(r.name).origin !== location.origin)
          .length,
      }
    })
    assert.equal(perf.externalRequests, 0)
    console.log('Desktop sample ' + JSON.stringify(perf))
    await click(intro, 'practice')
    await intro.getByText('Practice', { exact: true }).waitFor()
    for (let i = 0; i < 12 && (await action(intro, 'again').count()) === 0; i++) {
      await click(intro, 'seal')
      await intro.waitForFunction(() => !document.querySelector('[data-action=seal]')?.disabled)
    }
    await action(intro, 'again').waitFor()
    await intro.context().close()
    console.log('Practice completed through the UI.')
    await tacticalRoutes(false)
    await tacticalRoutes(true)
    await expedition()
    await lanterns()
    for (const n of [3, 4, 5, 6]) await council(n)
    await googleSeats(browser, work)
  }
  if (process.argv.includes('--packets')) {
    const {packetVoyage} = await import('./packet-browser.mjs')
    await packetVoyage({pageFor,out})
  } else if (process.argv.includes('--computers')) {
    const {computerTables} = await import('./computers-browser.mjs')
    await computerTables({pageFor,season,out,work})
  } else if (charterCheck) {
    await charterCheck.charterTrials({trials:charterFixtures,url,pageFor,season,ended,close,out})
  } else if (openingPair) {
    await openingPair.compareWeather({ fixtures: openingFixtures, pageFor, url, out })
  } else if (process.argv.includes('--soundings')) {
    const {flagshipTable}=await import('./soundings-browser.mjs')
    await flagshipTable({pageFor,click,season,home,march,select,close,out})
  } else if (process.argv.some(arg => ['--art-baseline','--art-pair','--tile-pair'].includes(arg))) {
    const { artPass } = await import('./art-pass.mjs')
    await artPass({ root, url, browser, out, pageFor, season, march, home })
  } else if (process.argv.includes('--intermittent')) {
    const { intermittent } = await import('./intermittent.mjs')
    await intermittent({ chrome, work, url, host: await pageFor(0) })
  } else if (process.argv.includes('--supply')) await tacticalRoutes(true)
  else if (process.argv.includes('--first-watch')) await firstWatch()
  else if (process.argv.includes('--charts')) await chartMatches()
  else if (process.argv.includes('--fronts')) await seasonalVoyage()
  else if (process.argv.includes('--merchant-practice')) await merchantPractice()
  else if (measureSession || process.argv.includes('--merchants')) await merchantTable()
  else await fullSuite()
  assert.deepEqual(errors, [])
  console.log('No uncaught page errors. Screenshots saved in ' + out + '.')
} finally {
  await browser?.close()
  const done = child.exitCode === null ? once(child, 'exit') : Promise.resolve()
  child.kill()
  await done
  await rm(work, { recursive: true, force: true })
}

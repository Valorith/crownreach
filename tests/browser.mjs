// Uses the normal server entry and visible controls. Every seat has an isolated cookie/storage context.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { googleSeats } from './account-browser.mjs'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtemp, mkdir, rm } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { fileURLToPath } from 'node:url'
const root = fileURLToPath(new URL('../', import.meta.url))
const out = path.join(root, 'output', 'playwright')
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
async function pageFor(i, store) {
  const mobile = i === 5
  const context = await browser.newContext({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    hasTouch: mobile,
    isMobile: mobile,
    reducedMotion: mobile ? 'reduce' : 'no-preference',
    storageState: store,
  })
  const p = await context.newPage()
  p.setDefaultTimeout(6000)
  p.on('pageerror', (e) => errors.push(e.message))
  await p.goto(url)
  return p
}
async function menu(p) {
  await action(p, 'host').waitFor()
}
async function lobby(n) {
  const pages = await Promise.all(Array.from({ length: n }, (_, i) => pageFor(i)))
  await Promise.all(pages.map(menu))
  const host = pages[0]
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
async function ended(ps, reason) {
  await Promise.all(ps.map(async p => {
    await action(p, 'again').waitFor()
    await p.locator('#desk').getByText(reason, {exact:false}).first().waitFor()
  }))
  assert.equal(await ps[0].locator('.report li').count(), ps.length)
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
    args: ['--no-first-run', '--disable-background-networking', '--no-proxy-server'],
  })
  const intro = await pageFor(0)
  await menu(intro)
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
      externalRequests: resources.filter((r) => new URL(r.name).origin !== location.origin).length,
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
  await expedition()
  await lanterns()
  for (const n of [3, 4, 5, 6]) await council(n)
  await googleSeats(browser, work)
  assert.deepEqual(errors, [])
  console.log('No uncaught page errors. Screenshots saved in output/playwright/.')
} finally {
  await browser?.close()
  const done = child.exitCode === null ? once(child, 'exit') : Promise.resolve()
  child.kill()
  await done
  await rm(work, { recursive: true, force: true })
}

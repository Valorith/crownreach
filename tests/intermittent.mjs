import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtemp } from 'node:fs/promises'
import path from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { chromium } from 'playwright-core'

// Use a disposable default profile. Playwright's ordinary context focus emulation keeps
// background documents visible. The native tab must report its own visibility transition.
export async function nativeGuest(chrome, work, check) {
  const profile = await mkdtemp(path.join(work, 'rc-browser-'))
  const child = spawn(
    chrome,
    [
      '--headless=new',
      '--no-first-run',
      '--disable-background-networking',
      '--no-proxy-server',
      '--user-data-dir=' + profile,
      '--remote-debugging-port=0',
      '--remote-debugging-address=127.0.0.1',
      'about:blank',
    ],
    { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] },
  )
  const done = once(child, 'exit')
  let browser
  try {
    const endpoint = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(Error('Native browser startup timed out')), 10000)
      let output = ''
      child.stderr.on('data', (chunk) => {
        output = (output + chunk).slice(-4096)
        const match = output.match(/DevTools listening on (ws:\/\/[^\s]+)/)
        if (match) {
          clearTimeout(timer)
          resolve(match[1])
        }
      })
      done.then(() => {
        clearTimeout(timer)
        reject(Error('Native browser exited'))
      }, reject)
    })
    browser = await chromium.connectOverCDP(endpoint, { noDefaults: true })
    await check(browser.contexts()[0], browser.contexts()[0].pages()[0])
  } finally {
    if (browser) {
      const cdp = await browser.newBrowserCDPSession()
      await cdp.send('Browser.close').catch(() => {})
      await Promise.race([done, delay(1500)])
    }
    if (child.exitCode === null) child.kill()
    await done
  }
}

const action = (p, a) => p.locator('[data-action="' + a + '"]')
const stateResponse = (r) => r.url().includes('/api/state?')
async function backgroundTraffic(p) {
  await p.bringToFront()
  const visibility = () =>
    p.evaluate(() => ({ state: document.visibilityState, time: performance.now() }))
  const foreground = await visibility()
  assert.equal(foreground.state, 'visible')
  await p.waitForFunction(
    (t) =>
      performance
        .getEntriesByType('resource')
        .filter((e) => e.name.includes('/api/state?') && e.startTime >= t).length >= 2,
    foreground.time,
    { polling: 100, timeout: 8000 },
  )
  const popup = p.context().waitForEvent('page')
  await p.evaluate(() => {
    window.open('about:blank', '_blank')
  })
  const cover = await popup
  await cover.bringToFront()
  await p.waitForFunction(() => document.hidden, null, { polling: 100, timeout: 5000 })
  const hidden = await visibility()
  assert.equal(hidden.state, 'hidden')
  await delay(4250)
  const end = await visibility()
  assert.equal(end.state, 'hidden')
  const refreshed = p.waitForResponse(stateResponse)
  await p.bringToFront()
  await (await refreshed).finished()
  await p.waitForFunction(
    (t) =>
      performance
        .getEntriesByType('resource')
        .some((e) => e.name.includes('/api/state?') && e.startTime >= t),
    end.time,
  )
  const starts = await p.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .filter((e) => e.name.includes('/api/state?'))
      .map((e) => e.startTime),
  )
  const result = {
    foregroundMs: Math.round(hidden.time - foreground.time),
    foregroundPolls: starts.filter((t) => t >= foreground.time && t < hidden.time).length,
    hiddenMs: Math.round(end.time - hidden.time),
    hiddenPolls: starts.filter((t) => t >= hidden.time && t < end.time).length,
    restoreToPollMs: Math.round(starts.find((t) => t >= end.time) - end.time),
  }
  await cover.close()
  console.log('Native visibility', JSON.stringify(result))
  assert(
    result.foregroundPolls >= 2 &&
      result.hiddenPolls === 0 &&
      Number.isFinite(result.restoreToPollMs),
  )
}
export async function intermittent({ chrome, work, url, host }) {
  await nativeGuest(chrome, work, async (ctx, guest) => {
    guest.setDefaultTimeout(8000)
    await guest.goto(url)
    await action(host, 'host').click()
    await guest.locator('#joincode').fill(await host.locator('#table-code').innerText())
    await action(guest, 'join').click()
    await host.locator('.roster li').nth(1).waitFor()
    await action(host, 'start').click()
    await guest.getByRole('heading', { name: 'Season 01', exact: true }).waitFor()
    await backgroundTraffic(guest)
    await action(guest, 'research').click()
    await guest.locator('[data-tech=banking]').click()
    // Let the real server accept the book. Drop only its response on the way back.
    const ack = Promise.withResolvers()
    await ctx.route(
      '**/api/seal',
      async (route) => {
        try {
          const response = await route.fetch({ timeout: 8000, maxRetries: 0 })
          assert.equal(response.status(), 200)
          await ctx.setOffline(true)
          await route.abort('connectionfailed')
          ack.resolve()
        } catch (error) {
          ack.reject(error)
        }
      },
      { times: 1 },
    )
    await action(guest, 'seal').click()
    await ack.promise
    await guest.locator('#offline-note').waitFor()
    await action(host, 'seal').click()
    await host.getByRole('heading', { name: 'Season 02', exact: true }).waitFor()
    const restored = guest.waitForResponse((r) => stateResponse(r) && r.status() === 200)
    await ctx.setOffline(false)
    const after = await (await restored).json()
    assert.equal(after.game.round, 2)
    assert.deepEqual(after.game.tech, ['banking'])
    assert.equal(after.game.coin, 5)
    await guest.getByRole('heading', { name: 'Season 02', exact: true }).waitFor()
    await action(guest, 'market').click()
    assert.match(await guest.locator('.ledger').innerText(), /Market/)
    await ctx.setOffline(true)
    const failed = guest.waitForEvent('requestfailed', {
      predicate: (r) => r.url().endsWith('/api/seal'),
    })
    await action(guest, 'seal').click()
    await failed
    await guest.locator('#offline-note').waitFor()
    await action(host, 'seal').click()
    const expiresIn = after.deadline - Date.now()
    assert(expiresIn > 0 && expiresIn <= 100000)
    console.log('Waiting for real season deadline with an unsubmitted market order.')
    await host
      .getByRole('heading', { name: 'Season 03', exact: true })
      .waitFor({ timeout: expiresIn + 10000 })
    const returned = guest.waitForResponse((r) => stateResponse(r) && r.status() === 200)
    await ctx.setOffline(false)
    const next = await (await returned).json()
    await guest.getByRole('heading', { name: 'Season 03', exact: true }).waitFor()
    assert.equal(next.you, after.you)
    assert.equal(next.game.home, after.game.home)
    assert.deepEqual(next.game.tech, ['banking'])
    assert.deepEqual(
      next.game.chronicle.map((e) => e.round),
      [1, 2],
    )
    assert.equal(next.game.cells[next.game.home].market, false)
    assert.equal(next.game.coin, 9)
    assert.equal(next.game.plan, null)
    assert.equal(await guest.locator('.ledger li').count(), 0)
    assert.equal(
      next.game.chronicle[1].events.filter((e) => e.includes('no sealed orders')).length,
      1,
    )
    assert(!next.game.chronicle[0].events.some((e) => e.includes('deadline')))
    await guest.locator('[data-tab=report]').click()
    await guest
      .locator('#desk .report')
      .getByText(/no sealed orders reached the table/)
      .waitFor()
    await host.locator('[data-tab=report]').click()
    assert(!(await host.locator('#desk').innerText()).includes('no sealed orders'))
    console.log(
      'Deadline rejoin',
      JSON.stringify({
        round: next.game.round,
        coin: next.game.coin,
        tech: next.game.tech,
        chronicle: next.game.chronicle.at(-1).events,
        notice: (await guest.locator('#toast').isVisible())
          ? await guest.locator('#toast').innerText()
          : null,
      }),
    )
  })
}

import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'

const base = 'd90c50a'
const button = (p, a) => p.locator('[data-action="' + a + '"]')
const tab = (p, name) => p.locator('[data-tab="' + name + '"]')
export async function artPass({ root, url, browser, out, pageFor, season, march, home }) {
  const captain = await pageFor(0)
  await button(captain, 'practice').click()
  await season([captain], 1)
  const h = await home(captain)
  await march(captain, h, h + 3, 4)
  await tab(captain, 'exchange').click()
  await captain.locator('#trade-to').selectOption(String((h / 4 + 1) % 6))
  await captain.locator('[data-style=coast]').click()
  await captain.locator('#trade-amount').selectOption('2')
  await button(captain, 'trade-order').click()
  await button(captain, 'seal').click()
  await season([captain], 2)
  const state = await captain.context().storageState()
  const labels = process.argv.includes('--art-pair') ? ['before', 'after'] : ['before']
  const oldAssets = new Map()
  if (labels.length === 2) {
    for (const file of ['atlas.js', 'exchange.js', 'app.js', 'style.css']) {
      oldAssets.set(
        '/' + file,
        execFileSync('git', ['show', base + ':public/' + file], { cwd: root }),
      )
    }
  }
  async function view(scene, label, phone) {
    const ctx = await browser.newContext({
      storageState: state,
      viewport: phone ? { width: 360, height: 800 } : { width: 1440, height: 900 },
      isMobile: phone,
      hasTouch: phone,
      reducedMotion: phone ? 'reduce' : 'no-preference',
    })
    try {
      if (label === 'before' && oldAssets.size)
        await ctx.route('**/*', async (route) => {
          const file = new URL(route.request().url()).pathname
          if (!oldAssets.has(file)) return route.continue()
          await route.fulfill({
            body: oldAssets.get(file),
            contentType: file.endsWith('.css') ? 'text/css' : 'text/javascript',
          })
        })
      const p = await ctx.newPage()
      await p.goto(url)
      await season([p], scene === 'battle' ? 2 : 3)
      if (scene === 'battle') {
        await p.locator('[data-site="' + (h + 3) + '"]').press('Enter')
        if (!phone) await button(p, 'zoom').click()
        await tab(p, 'report').click()
        await button(p, 'replay').click()
        assert.match(await p.locator('.battle-dispatch').first().innerText(), /Captured by/)
        if (label === 'after' && !phone) {
          assert((await p.locator('.sailing-piece path').count()) > 0)
          assert.equal(await p.locator('.sailing-piece use').count(), 0)
        }
      } else {
        await tab(p, 'exchange').click()
        assert.match(await p.locator('.waybill').innerText(), /Delivered 2/)
        await button(p, 'trade-replay').click()
        if (label === 'after' && !phone) {
          assert.equal(await p.locator('.freighter-underway animateMotion').count(), 1)
          assert.equal(
            await p.locator('.ship-status').evaluate((e) => getComputedStyle(e).animationDelay),
            '1.04s',
          )
        }
      }
      if (phone) {
        assert.equal(await p.locator('animateMotion').count(), 0)
        if (scene === 'delivery' && label === 'after')
          assert.equal(await p.locator('.sailed-track').count(), 1)
        assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      }
      await p.evaluate(() => window.scrollTo(0, 0))
      await delay(1500)
      await p.screenshot({
        path: path.join(out, `art-${scene}-${phone ? 'phone' : 'desktop'}-${label}.png`),
      })
      if (scene === 'delivery' && label === 'after' && phone) {
        await button(p, 'zoom').tap()
        assert.equal(await p.locator('#chart').evaluate((e) => e.viewBox.baseVal.width), 420)
        await p.locator('#reveal .report-flash').waitFor({ state: 'hidden', timeout: 8500 })
        await p.screenshot({ path: path.join(out, 'art-phone-berth.png') })
        const quay = p.locator('.quay.arrival')
        await quay.press('Enter')
        assert(await p.locator('.quay.arrival').evaluate((e) => document.activeElement === e))
        await button(p, 'zoom').press('Enter')
        assert.equal(await p.locator('#chart').evaluate((e) => e.viewBox.baseVal.width), 1000)
      }
      if (scene === 'delivery' && label === 'after' && !phone) {
        await button(p, 'trade-replay').click()
        await tab(p, 'orders').click()
        await tab(p, 'exchange').click()
        assert.equal(await p.locator('.freighter-underway').count(), 0)
        assert.equal(await p.locator('#reveal > *').count(), 0)
        assert.equal(await p.locator('.fresh-front').count(), 0)
      }
    } finally {
      await ctx.close()
    }
  }
  for (const label of labels) for (const phone of [false, true]) await view('battle', label, phone)
  await button(captain, 'seal').click()
  await season([captain], 3)
  for (const label of labels)
    for (const phone of [false, true]) await view('delivery', label, phone)
  if (labels.includes('after') && process.env.CROWNREACH_FFMPEG) {
    await captain.setViewportSize({ width: 1280, height: 800 })
    await tab(captain, 'exchange').click()
    const session = await captain.context().newCDPSession(captain)
    const frames = []
    session.on('Page.screencastFrame', (frame) => {
      frames.push({ time: performance.now() / 1000, jpeg: Buffer.from(frame.data, 'base64') })
      session.send('Page.screencastFrameAck', { sessionId: frame.sessionId }).catch(() => {})
    })
    await session.send('Page.startScreencast', {
      format: 'jpeg',
      quality: 82,
      maxWidth: 960,
      maxHeight: 600,
    })
    try {
      await delay(650)
      await button(captain, 'trade-replay').click()
      await delay(1650)
      await button(captain, 'zoom').click()
      await delay(950)
    } finally {
      await session.send('Page.stopScreencast')
      await session.detach()
    }
    assert(frames.length >= 8)
    assert.equal(frames[0].jpeg.readUInt16BE(), 0xffd8)
    const images = []
    let frame = 0
    // Preserve the time spent on a still image when Chrome emits no new frames.
    for (let t = frames[0].time; t < frames.at(-1).time + 0.35; t += 0.05) {
      while (frame + 1 < frames.length && frames[frame + 1].time <= t) frame++
      images.push(frames[frame].jpeg)
    }
    execFileSync(
      process.env.CROWNREACH_FFMPEG,
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-y',
        '-f',
        'image2pipe',
        '-c:v',
        'mjpeg',
        '-r',
        '20',
        '-i',
        'pipe:0',
        '-threads',
        '1',
        '-c:v',
        'libvpx',
        '-b:v',
        '1000k',
        path.join(out, 'art-freight-replay.webm'),
      ],
      { input: Buffer.concat(images), windowsHide: true },
    )
    console.log('Captured ' + (images.length / 20).toFixed(2) + ' seconds of real Chromium frames.')
  }
  await captain.context().close()
}

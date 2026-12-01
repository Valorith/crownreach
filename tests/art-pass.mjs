import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'

const tiles = process.argv.includes('--tile-pair')
const base = tiles ? '31ff894' : 'd90c50a'
const prefix = tiles ? 'tile' : 'art'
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
  const labels = (tiles || process.argv.includes('--art-pair')) ? ['before', 'after'] : ['before']
  const oldAssets = new Map()
  if (labels.length === 2) {
    for (const file of ['index.html', 'map.js', 'atlas.js', 'exchange.js', 'app.js', 'style.css', ...(tiles ? ['miniatures.js'] : [])]) {
      oldAssets.set(
        file === 'index.html' ? '/' : '/' + file,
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
            contentType: file === '/' ? 'text/html' : file.endsWith('.css') ? 'text/css' : 'text/javascript',
          })
        })
      const p = await ctx.newPage()
      await p.goto(url)
      await season([p], scene === 'delivery' ? 3 : 2)
      if (scene === 'planning' || scene === 'market') {
        if (scene === 'market') {
          await tab(p, 'exchange').click()
          if (phone && label === 'after') {
            const target = p.locator('.quay.arrival .quay-hit')
            const bounds = await target.boundingBox()
            assert(bounds.width >= 44 && bounds.height >= 44)
            const id = await target.evaluate(n => n.parentNode.dataset.id)
            assert.equal(await p.evaluate(({x,y}) => document.elementFromPoint(x,y)?.closest('.quay')?.dataset.id,
              {x:bounds.x+5,y:bounds.y+5}), id)
          }
        }
        const words = await p.locator('#desk').evaluate(el => el.innerText.trim().split(/\s+/).length)
        console.log([scene,label,phone?'phone':'desktop',words+' visible inspector words'].join(' · '))
        if (scene === 'planning' && label === 'after') {
          const tiles = p.locator('path.province[data-hex]')
          assert.equal(await tiles.count(),24)
          assert.equal(new Set(await tiles.evaluateAll(ns => ns.map(n=>n.dataset.hex))).size,24)
          assert.equal(await tiles.evaluateAll(ns=>ns.every(n=>n.getAttribute('d').split('L').length===6)),true)
          const money = p.locator('[popovertarget="help-coin"]')
          if(phone) await money.tap()
          else await money.press('Enter')
          await p.locator('#help-coin:popover-open').waitFor()
          await p.keyboard.press('Escape')
          assert(await money.evaluate(e=>e===document.activeElement))
          if (!phone) assert.equal(await money.evaluate(e=>getComputedStyle(e, "::after").content), '"Treasury"')
          await money.evaluate(e=>e.blur())
        }
      } else if (scene === 'battle') {
        await p.locator('[data-site="' + (h + 3) + '"]').press('Enter')
        if (!phone) await button(p, 'zoom').click()
        await tab(p, 'report').click()
        await button(p, 'replay').click()
        assert.match(await p.locator('.battle-dispatch').first().innerText(), /Captured by/)
        if (label === 'after' && !phone) {
          assert((await p.locator('.sailing-piece path').count()) > 0)
          assert.equal(await p.locator('.sailing-piece use[href="#company"]').count(), 1)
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
      if (!tiles || scene === 'planning' || scene === 'market') {
        await p.screenshot({
          path: path.join(out, `${prefix}-${scene}-${phone ? 'phone' : 'desktop'}-${label}.png`),
        })
      }
      if (scene === 'delivery' && label === 'after' && phone) {
        await button(p, 'zoom').tap()
        assert.equal(await p.locator('#chart').evaluate((e) => e.viewBox.baseVal.width), 420)
        await p.locator('#reveal .report-flash').waitFor({ state: 'hidden', timeout: 8500 })
        await p.screenshot({ path: path.join(out, prefix+'-phone-berth.png') })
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
  const scenes = tiles ? ['planning','market','battle'] : ['battle']
  for(const scene of scenes) for (const label of labels) for (const phone of [false, true]) await view(scene, label, phone)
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
    const intervals = frames.slice(1).map((f,i)=>(f.time-frames[i].time)*1000).sort((a,b)=>a-b)
    const percentile = (fraction) => Math.round(intervals[Math.ceil(intervals.length * fraction) - 1])
    console.log('Compositor delivery · ' + frames.length + ' changed frames · median ' +
      percentile(.5) + ' ms · p95 ' + percentile(.95) + ' ms · longest ' +
      percentile(1) + ' ms (includes still and zoom).')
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
        path.join(out, prefix+'-freight-replay.webm'),
      ],
      { input: Buffer.concat(images), windowsHide: true },
    )
    console.log('Captured ' + (images.length / 20).toFixed(2) + ' seconds of real Chromium frames.')
  }
  await captain.context().close()
}

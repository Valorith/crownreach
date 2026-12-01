import assert from 'node:assert/strict'
import { performance } from 'node:perf_hooks'

const entries = new Map()
const resolutions = []
const paced = process.argv.includes('--paced')
let startedAt
export async function instrument(page, seat) {
  if (![0, 5].includes(seat)) return
  const phone = seat === 5
  const session = await page.context().newCDPSession(page)
  if (phone) {
    await page.setViewportSize({ width: 360, height: 800 })
    await session.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  }
  const metrics = {
    label: phone ? '360px · 4x CPU · reduced motion' : '1440px · native CPU · motion',
    inputs: {},
    scenes: [],
    inFlight: new Set(),
    peak: 0,
    requests: 0,
  }
  entries.set(page, metrics)
  page.on('request', (req) => {
    if (!req.url().includes('/api/state?')) return
    metrics.requests++
    metrics.inFlight.add(req)
    metrics.peak = Math.max(metrics.peak, metrics.inFlight.size)
  })
  for (const event of ['requestfailed', 'requestfinished'])
    page.on(event, (req) => metrics.inFlight.delete(req))
  await page.addInitScript(() => {
    const ready = (window.rcReady = {})
    const observer = new MutationObserver(() => {
      const menu = document.querySelector('#desk [data-action=host]')
      const orders = document.querySelector('#desk [data-action=seal]')
      const key = orders ? 'orders' : menu ? 'menu' : null
      if (!key || key in ready || !document.querySelector('#board [data-site]')) return
      ready[key] = 0
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          ready[key] = performance.now()
        }),
      )
      if (orders) observer.disconnect()
    })
    observer.observe(document, { subtree: true, childList: true })
  })
}

export async function measureStart() {
  startedAt = performance.now()
  for (const [p, m] of entries) {
    m.coldMenu = Math.round(await p.evaluate(() => window.rcReady.menu))
    assert(m.coldMenu > 0)
    await p.reload()
    await p.waitForFunction(() => window.rcReady.orders > 0)
    m.reloadToOrders = Math.round(await p.evaluate(() => window.rcReady.orders))
  }
}

async function timedInput(page, name, locator, eventName) {
  await locator.focus()
  await page.evaluate((eventName) => {
    window.rcFrame = new Promise((resolve) =>
      document.addEventListener(
        eventName,
        () => {
          const start = performance.now()
          requestAnimationFrame(() =>
            requestAnimationFrame(() => resolve(performance.now() - start)),
          )
        },
        { capture: true, once: true },
      ),
    )
  }, eventName)
  await locator.press('Enter')
  const latency = await page.evaluate(() => window.rcFrame)
  const samples = entries.get(page).inputs
  samples[name] ??= []
  samples[name].push(Math.round(latency))
}

export async function sampleSeason(round) {
  for (const p of entries.keys()) {
    // The exchange remains open across every seal. Return to it before handing back the board.
    await timedInput(p, 'openOrders', p.locator('[data-tab=orders]'), 'click')
    await timedInput(p, 'selectProvince', p.locator('[data-site]').nth((round * 3) % 24), 'keydown')
    await timedInput(p, 'openMarket', p.locator('[data-tab=exchange]'), 'click')
    assert((await p.locator('.pilot-lane').count()) > 0)
  }
  const idleMs = paced ? 20000 : 3250
  if (paced || [1, 6, 11].includes(round)) {
    await Promise.all(
      [...entries].map(async ([p, m]) => {
        const requestsBefore = m.requests
        const sample = await p.evaluate(async (ms) => {
          const board = document.querySelector('#board')
          const scene = board.firstElementChild
          const anims = () => board.getAnimations({ subtree: true }).length
          const animationsBefore = anims()
          let redraws = 0
          const observer = new MutationObserver((records) => {
            redraws += records.length
          })
          observer.observe(board, { childList: true })
          await new Promise((r) => setTimeout(r, ms))
          observer.disconnect()
          return {
            nodes: board.querySelectorAll('*').length,
            animationsBefore,
            animationsAfter: anims(),
            redraws,
            sameScene: scene === board.firstElementChild,
          }
        }, idleMs)
        assert(sample.sameScene && sample.redraws === 0)
        m.scenes.push({ round, ...sample, idlePolls: m.requests - requestsBefore })
      }),
    )
  }
}

export async function timeResolution(seal, ready) {
  const start = performance.now()
  await seal()
  await ready()
  resolutions.push(Math.round(performance.now() - start))
}

function summary(a) {
  const sorted = [...a].sort((a, b) => a - b)
  return {
    n: a.length,
    median: sorted[Math.ceil(a.length / 2) - 1],
    p95: sorted[Math.ceil(a.length * 0.95) - 1],
    max: sorted.at(-1),
  }
}
export function printMetrics(version) {
  for (const { label, coldMenu, reloadToOrders, inputs, peak, scenes } of entries.values()) {
    console.log(
      JSON.stringify({
        version,
        label,
        coldMenu,
        reloadToOrders,
        inputs: Object.fromEntries(Object.entries(inputs).map(([k, a]) => [k, summary(a)])),
        peakStateRequests: peak,
        scenes,
      }),
    )
  }
  console.log(
    JSON.stringify({
      elapsedSeconds: Math.round((performance.now() - startedAt) / 1000),
      allSeatsFromSeal: summary(resolutions),
      firstThree: resolutions.slice(0, 3),
      lastThree: resolutions.slice(-3),
    }),
  )
}

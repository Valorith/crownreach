import assert from 'node:assert/strict'
import path from 'node:path'
import { greatSites as sites, greatGraph, freightCuts } from '../public/great-chart.js'

export async function flagshipTable({ pageFor, click, season, home, march, select, close, out }) {
  const ps = [await pageFor(0), await pageFor(1), await pageFor(5, undefined, true)]
  const host = ps[0]
  let returned
  try {
    await host.locator('[data-chart=soundings][aria-pressed=true]').waitFor()
    await click(host, 'host')
    const code = await host.locator('#table-code').innerText()
    for (const [i, p] of ps.entries())
      if (i) {
        await p.locator('#captain').fill('Pilot ' + i)
        await p.locator('#joincode').fill(code)
        await click(p, 'join')
      }
    await host.locator('.roster li').nth(2).waitFor()
    await click(host, 'start')
    await season(ps, 1)
    const homes = await Promise.all(ps.map(home))
    const holdings = new Set(homes)
    const estate = greatGraph[homes[0]].find((i) => sites[i].estate)
    assert(Number.isInteger(estate))
    await march(host, homes[0], estate, 4)
    await host.locator('[data-tab=exchange]').click()
    assert.equal(await host.locator('#trade-to option').count(), 11)
    await host.locator('#trade-to').selectOption(String(homes[0] / 4 + 6))
    await host.locator('#trade-amount').selectOption('2')
    await click(host, 'trade-order')
    const phone = ps[2],
      saved = await phone.context().storageState()
    await click(phone, 'research')
    await phone.locator('[data-tech=banking]').click()
    await click(phone, 'seal')
    await phone.context().close()
    await click(ps[1], 'market')
    await click(ps[1], 'seal')
    await click(host, 'seal')
    await season([host, ps[1]], 2)
    returned = await pageFor(5, saved, true)
    ps[2] = returned
    await season([returned], 2)
    assert.equal(await home(returned), homes[2])
    assert.equal(await returned.locator('.province[data-hex]').count(), 120)
    assert((await returned.locator('.province[aria-label$=uncharted]').count()) > 50)
    await returned.locator('[data-tab=report]').click()
    assert.match(await returned.locator('#desk').innerText(), /Banking/i)
    await returned.locator('[data-tab=orders]').click()
    await returned.locator('#sound-region').selectOption(String(homes[2] / 4))
    assert.equal(await returned.locator('#chart').evaluate((e) => e.viewBox.baseVal.width), 210)
    await returned.locator('.province.active').press('ArrowRight')
    await returned.keyboard.press('Enter')
    const focused = await returned.locator('.province.active').getAttribute('data-site')
    await returned.locator('.province.active').focus()
    await returned.keyboard.press('Enter')
    assert.equal(await returned.locator('.province.active').getAttribute('data-site'), focused)
    await select(returned, homes[2])
    await returned.evaluate(() => window.scrollTo(0, 0))
    await returned.screenshot({ path: path.join(out, 'soundings-phone.png') })

    const trader = ps[1]
    await trader.locator('[data-tab=exchange]').click()
    const origin = homes[1] / 4
    const crossing = freightCuts.find(pair => pair.includes(origin))
    const buyer = crossing.find(port => port !== origin)
    await trader.locator('#trade-to').selectOption(String(buyer))
    await trader.locator('[data-style=coast]').click()
    const shelteredLegs = await trader.locator('#chart .course-ink').count()
    await trader.locator('[data-style=passage]').click()
    assert.equal(await trader.locator('#chart .course-ink').count(), 1)
    assert(shelteredLegs > 1)
    assert.equal(await trader.locator('[data-style=passage]').getAttribute('aria-pressed'), 'true')
    await trader.screenshot({ path: path.join(out, 'soundings-trade.png') })
    await trader.locator('[data-tab=orders]').click()
    await host.locator('[data-tab=orders]').click()
    await select(host, estate)
    assert.match(await host.locator('.pick').innerText(), /Your province.*Supplied/)
    assert((await host.locator('#chart .lane.supply').count()) >= 2)
    if (await host.locator('#chart').evaluate((e) => e.viewBox.baseVal.width < 1000))
      await click(host, 'zoom')
    await host.screenshot({ path: path.join(out, 'soundings-overview.png') })
    await click(host, 'zoom')
    const before = await host.locator('#chart').getAttribute('viewBox'),
      bounds = await host.locator('#chart').boundingBox()
    const x = bounds.x + bounds.width * 0.5,
      y = bounds.y + bounds.height * 0.5
    await host.mouse.move(x, y)
    await host.mouse.down()
    await host.mouse.move(x + 45, y + 24, { steps: 5 })
    await host.mouse.up()
    assert.notEqual(await host.locator('#chart').getAttribute('viewBox'), before)
    assert.equal(await host.locator('.province.active').getAttribute('data-site'), String(estate))
    await click(host, 'zoom')
    let books = 3,
      conquests = 1,
      bookings = 1,
      receipts = 0
    for (let round = 2; round <= 18; round++) {
      if (await host.locator('[data-action=again]').count()) break
      await season(ps, round)
      for (const [i, p] of ps.entries()) {
        await p.locator('[data-tab=orders]').click()
        if (i === 0 && round === 2) {
          await select(p, estate)
          await click(p, 'market')
        }
        const own = await p
          .locator('.province[aria-label*="your province"]')
          .evaluateAll((ns) =>
            ns.map((n) => ({
              id: Number(n.dataset.site),
              force: Number(n.getAttribute('aria-label').match(/(\d+) companies/)[1]),
            })),
          )
        let acted = false
        for (const s of own.sort((a, b) => b.force - a.force)) {
          await select(p, s.id)
          if (s.force >= 4 && (await p.locator('[data-action=march]:enabled').count())) {
            const to = greatGraph[s.id].find(
              (n) =>
                !holdings.has(n) &&
                !own.some((c) => c.id === n) &&
                sites[n].kind !== 1 &&
                sites[n].kind !== 2,
            )
            if (to !== undefined) {
              await march(p, s.id, to, Math.min(5, s.force - 1))
              conquests++
              acted = true
              break
            }
          }
        }
        if (!acted) {
          for (const s of own) {
            await select(p, s.id)
            if (await p.locator('[data-action=muster]:enabled').count()) {
              await click(p, 'muster')
              break
            }
          }
        }
        if (i === 0) {
          await p.locator('[data-tab=exchange]').click()
          if (await p.locator('.waybill').count()) receipts++
          const book = p.locator('[data-action=trade-order][data-type=freight]:enabled')
          if ((await book.count()) && round < 18) {
            await book.click()
            bookings++
          }
        }
        if (await p.locator('[data-action=seal]').isEnabled()) {
          await click(p, 'seal')
          books++
        }
      }
      await host.waitForFunction(
        (r) =>
          Boolean(document.querySelector('[data-action=again]')) ||
          document.querySelector('#desk h2')?.textContent.includes(String(r + 1).padStart(2, '0')),
        round,
      )
    }
    await host.locator('[data-action=again]').waitFor()
    assert(receipts > 0)
    assert(bookings > 1)
    assert(conquests > 2)
    console.log(
      'Great Soundings UI: ' +
        books +
        ' sealed books, ' +
        conquests +
        ' marches, ' +
        bookings +
        ' bookings; cold rejoin, settled receipt, keyboard region jump and mouse pan verified. ' +
        (await host.locator('#desk h2').innerText()),
    )
  } finally {
    await close(ps)
  }
  const practice = await pageFor(5)
  try {
    await practice.locator('[data-action=great-practice]').tap()
    await season([practice], 1)
    assert.equal(await practice.locator('#chart .province[data-hex]').count(), 120)
    await click(practice, 'muster')
    await click(practice, 'seal')
    await season([practice], 2)
    await practice.reload()
    await season([practice], 2)
    await practice.locator('[data-tab=exchange]').tap()
    assert.equal(await practice.locator('#trade-to option').count(), 11)
    console.log('Great Soundings touch practice: recruited, resolved both rivals and reopened all twelve harbours.')
  } finally {
    await close([practice])
  }
}

import assert from 'node:assert/strict'
import path from 'node:path'
import { readFile } from 'node:fs/promises'
export async function computerTables({ pageFor, season, out, work }) {
  const choose = (page, act) => page.locator('[data-action="' + act + '"]')
  const ticket = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('cr.seat')))
  const readRoom = async (code) =>
    JSON.parse(await readFile(path.join(work, 'playtest', code + '.json'), 'utf8'))
  async function playOut(pages, code, start) {
    let seals = 0
    for (let round = start; round <= 18; round++) {
      if (await choose(pages[0], 'again').count()) break
      await season(pages, round)
      for (const p of pages) {
        await choose(p, 'homeport').click()
        if (round === 1) {
          await choose(p, 'research').click()
          await p.locator('[data-tech=banking]').click()
        } else if (await p.locator('[data-action=muster]:enabled').count()) {
          await choose(p, 'muster').click()
        }
        await choose(p, 'seal').click()
        seals++
      }
      await pages[0].waitForFunction(
        (n) =>
          document.querySelector('[data-action=again]') ||
          document.querySelector('#desk h2')?.textContent ===
            'Season ' + String(n + 1).padStart(2, '0'),
        round,
      )
    }
    await choose(pages[0], 'again').waitFor()
    const { game } = await readRoom(code)
    const botHoldings = game.players.map((p, i) =>
      p.bot ? game.cells.filter((c) => c.owner === i).length : null,
    )
    const receipts = game.trade.ships.reduce(
      (sum, s, i) => sum + (game.players[i].bot ? s.ledger?.length || 0 : 0),
      0,
    )
    assert(game.finished)
    assert(botHoldings.some((n) => n > 2))
    assert(game.players.some((p) => p.style === 'discovery' && p.tech.length >= 2))
    assert(receipts > 0)
    console.log(
      game.players.length +
        ' seats, ' +
        seals +
        ' human seals from season ' +
        start +
        ', verdict S' +
        game.round +
        ' ' +
        game.finished.winners[0].reason +
        ', computer freight receipts ' +
        receipts +
        ', final computer properties ' +
        botHoldings.filter((n) => n !== null).join('/'),
    )
  }
  const solo = await pageFor(0)
  try {
    await solo.locator('#solo-count').selectOption('5')
    await solo.locator('#solo-styles summary').click()
    await solo.locator('[data-solo-style="4"]').selectOption('discovery')
    await solo
      .locator('.solo-setup')
      .screenshot({ path: path.join(out, 'computer-solo-setup.png') })
    await choose(solo, 'great-practice').click()
    await season([solo], 1)
    const { code } = await ticket(solo)
    const initial = await readRoom(code)
    assert.equal(initial.deadline, null)
    assert.equal(initial.game.cells.length, 120)
    assert.deepEqual(
      initial.seats.slice(1).map((s) => s.style),
      ['trade', 'expansion', 'discovery', 'expansion', 'discovery'],
    )
    await playOut([solo], code, 1)
  } finally {
    await solo.context().close()
  }

  const host = await pageFor(0)
  let guest = await pageFor(5)
  try {
    await choose(host, 'host').click()
    const code = await host.locator('#table-code').innerText()
    await host.locator('#bot-style').selectOption('trade')
    await choose(host, 'bot').click()
    await guest.locator('#captain').fill('Guest Pilot')
    await guest.locator('#joincode').fill(code)
    await choose(guest, 'join').tap()
    await host.locator('.roster li').nth(2).waitFor()
    assert.equal(await choose(guest, 'bot').count(), 0)
    assert.equal(await choose(guest, 'unseat-bot').count(), 0)
    const membership = await ticket(guest)
    const denied = await guest.request.post(new URL('/api/bot', guest.url()).href, {
      headers: { Authorization: 'Bearer ' + membership.key, 'X-Crownreach-Atlas': '5' },
      data: { code, style: 'trade' },
    })
    assert(denied.status() >= 400)
    await host.locator('#bot-style').selectOption('expansion')
    await choose(host, 'bot').click()
    await host.getByRole('button', { name: 'Remove computer Lady Corvin' }).click()
    await host.locator('#bot-style').selectOption('discovery')
    await choose(host, 'bot').click()
    await host.locator('.roster li').nth(3).waitFor()
    await host.setViewportSize({width:1440,height:1080})
    await host.locator('#desk').screenshot({ path: path.join(out, 'computer-mixed-lobby.png') })
    await choose(host, 'start').click()
    await season([host, guest], 1)
    await choose(guest, 'research').tap()
    await guest.locator('[data-tech=banking]').tap()
    await choose(guest, 'seal').tap()
    await guest.getByText('Orders sealed.', { exact: false }).waitFor()
    const profile = await guest.context().storageState()
    await guest.context().close()
    guest = null
    await choose(host, 'market').click()
    await choose(host, 'seal').click()
    await season([host], 2)
    guest = await pageFor(5, profile)
    await season([guest], 2)
    assert.deepEqual(await ticket(guest), membership)
    await guest.locator('[data-tab=report]').tap()
    assert.match(await guest.locator('#desk').innerText(), /banking/i)
    await guest.locator('[data-tab=orders]').tap()
    const saved = await readRoom(code)
    assert.deepEqual(
      saved.seats.map((s) => s.bot),
      [false, false, true, true],
    )
    assert.equal(saved.game.players[1].plan, null)
    await playOut([host, guest], code, 2)
  } finally {
    await guest?.context().close()
    await host.context().close()
  }
}

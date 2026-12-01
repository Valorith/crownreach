import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { createGame } from '../engine.mjs'
import { voyageQuote } from '../public/trade.js'
import { createRoom } from '../room.mjs'

// Use the normal cold-resume entry point for two legitimate opening rotations with
// equal opening stock and seating. Orders, movement, prices and receipts run live.
export async function saveMatchedStarts(work) {
  const dir = path.join(work, 'playtest')
  await mkdir(dir, { recursive: true })
  const fixtures = []
  for (const [rotation, code] of [
    [0, 'BRAR2'],
    [2, 'BRAR3'],
  ]) {
    const seats = Array.from({ length: 6 }, (_, i) => ({
      name: 'Pilot ' + (i + 1),
      key: randomUUID(),
      bot: false,
    }))
    const room = createRoom(code, seats[0])
    room.seats = seats
    room.game = createGame(seats, rotation, undefined, 'soundings')
    room.rev = 1
    room.updated = Date.now()
    await writeFile(path.join(dir, code + '.json'), JSON.stringify(room))
    fixtures.push({
      code,
      seats,
      captain: room.game.players.findIndex((p) => p.home === 20),
      rotation,
    })
  }
  return fixtures
}
async function edgeSelection(page) {
  const tile = page.locator('[data-hex=D11]')
  const point = await tile.evaluate((el) => {
    // A point two chart units inside the east edge of the highland hex.
    const matrix = el.getScreenCTM()
    const tip = new DOMPoint(19, 0).matrixTransform(matrix)
    return {
      x: tip.x,
      y: tip.y,
      hit: document.elementFromPoint(tip.x, tip.y)?.closest('[data-hex]')?.dataset.hex,
    }
  })
  assert.equal(point.hit, 'D11')
  await page.touchscreen.tap(point.x, point.y)
  assert.equal(await page.locator('.province.active').getAttribute('data-hex'), 'D11')
  assert.match(await page.locator('.pick').innerText(), /Your province.*3 companies.*Supplied/)
  await page.locator('.province.active').focus()
  await page.keyboard.press('ArrowRight')
  const address = await page.locator(':focus').getAttribute('data-hex')
  assert(address && address !== 'D11')
  await page.keyboard.press('Enter')
  assert.equal(await page.locator('.province.active').getAttribute('data-hex'), address)
  assert.equal(await page.locator(':focus').getAttribute('data-hex'), address)
}
async function traceCourse(page, game, c, out, capture) {
  const steps = voyageQuote(game.trade,c,game.round).legs
  const open = page.locator('[data-action=trace-course]')
  await open.focus()
  await page.keyboard.press('Enter')
  for (const [i,leg] of steps.entries()) {
    const selected = page.locator('.traced-crossing')
    assert.equal(await selected.getAttribute('data-from'),String(leg.from))
    assert.equal(await selected.getAttribute('data-to'),String(leg.to))
    assert.match(await page.locator('#leg-reading').innerText(),new RegExp('Leg '+(i+1)+' / '+steps.length+' · Arrives S'+String(leg.arrive).padStart(2,'0')))
    const reading=await page.locator('#leg-reading').innerText()
    if (leg.wind) assert.match(reading,/Following wind/)
    if (leg.delay) assert.match(reading,/Squall/)
    const contained = await selected.locator('.channel-thread').evaluate(el=>{
      const box=el.ownerSVGElement.viewBox.baseVal
      for(let n=0;n<=20;n++) {
        const p=el.getPointAtLength(el.getTotalLength()*n/20)
        if(p.x<box.x || p.y<box.y || p.x>box.x+box.width || p.y>box.y+box.height) return false
      }
      return true
    })
    assert(contained)
    if (capture && i===0) await page.locator('.atlas-section').screenshot({path:path.join(out,capture+'.png'),animations:'disabled'})
    if (i<steps.length-1) {
      const next=page.getByRole('button',{name:'Next sailing leg'})
      await next.focus()
      await page.keyboard.press('Enter')
    }
  }
  assert(await page.getByRole('button',{name:'Next sailing leg'}).isDisabled())
  await open.click()
  assert.equal(await page.locator('.traced-crossing').count(),0)
  assert.equal(await open.getAttribute('aria-expanded'),'false')
}
export async function compareWeather({ fixtures, pageFor, url, out }) {
  const markets = []
  for (const { code, seats, captain, rotation } of fixtures) {
    const key = seats[captain].key
    const profile = {
      cookies: [],
      origins: [
        {
          origin: new URL(url).origin,
          localStorage: [{ name: 'cr.seat', value: JSON.stringify({ code, key }) }],
        },
      ],
    }
    const page = await pageFor(5, profile, true)
    try {
      await page.locator('.province.active').waitFor()
      await edgeSelection(page)
      await page.locator('[data-tab=exchange]').tap()
      await page.locator('#trade-to').selectOption('1')
      await page.locator('#trade-good').selectOption('1')
      await page.locator('#trade-amount').selectOption('2')
      const getState = async () => {
        const res = await page.request.get(url + '/api/state?code=' + code, {
          headers: { Authorization: 'Bearer ' + key, 'X-Crownreach-Atlas': '5' },
        })
        assert.equal(res.status(), 200)
        return (await res.json()).game
      }
      const initial = await getState()
      markets.push(initial.trade.ports.map((p) => p.stock))
      assert.equal(initial.trade.ship.port, 5)
      const best = rotation === 0 ? 'coast' : 'passage'
      const quotes = await page.locator('.route-pair').innerText()
      const expected =
        rotation === 0 ? { coast: [2, 4], passage: [0, 3] } : { coast: [0, 5], passage: [2, 2] }
      for (const [route, [net, eta]] of Object.entries(expected)) {
        const [reported] = await page.locator('[data-style=' + route + '] strong').allTextContents()
        assert.equal(Number(reported.match(/([+-]?\d+) net/)[1]), net)
        assert.equal(Number(reported.match(/S(\d+)/)[1]), eta)
      }
      await page.locator('[data-style=' + best + ']').tap()
      const choice={to:1,good:1,amount:2,style:best}
      await traceCourse(page,initial,choice,out,rotation === 0 ? 'crossing-phone' : null)
      await page
        .locator('.route-pair')
        .screenshot({ path: path.join(out, 'soundings-forecast-' + best + '.png') })
      await page.locator('[data-action=trade-order]').tap()
      const arrival = expected[best][1]
      for (let round = 1; round <= arrival; round++) {
        if (round === 2) {
          const card = page.getByRole('region', {name:'Pilot’s sailing orders'})
          await card.waitFor()
          assert.match(await card.innerText(), /Stay on course/)
          assert.match(await card.innerText(), /Wait one tide/)
          const signal = card.getByRole('button', {name:/Inspect diversion/})
          if (rotation === 0) {
            await card.scrollIntoViewIfNeeded()
            await page.screenshot({path:path.join(out,'sailing-orders-phone.png')})
            const desktop = await pageFor(0, profile)
            try {
              await desktop.locator('[data-tab=exchange]').click()
              await traceCourse(desktop,await getState(),choice,out,'crossing-desktop')
              const desktopCard = desktop.locator('.sailing-card')
              await desktopCard.scrollIntoViewIfNeeded()
              await desktop.screenshot({path:path.join(out,'sailing-orders-desktop.png')})
            } finally { await desktop.context().close() }
          }
          if (await signal.count()) {
            await signal.focus()
            await page.keyboard.press('Enter')
            assert.equal(await page.locator(':focus').getAttribute('id'),'trade-to')
            await page.getByRole('button',{name:'Queue new course'}).tap()
            await page.getByRole('button',{name:'Undo',exact:true}).tap()
            await page.locator('#trade-to').selectOption('1')
            await page.locator('[data-style=' + best + ']').tap()
          }
        }
        await page.locator('[data-action=seal]').tap()
        await page.getByText('Orders sealed.', { exact: false }).first().waitFor()
        for (const [p, seat] of seats.entries())
          if (p !== captain) {
            const response = await page.request.post(url + '/api/seal', {
              headers: { Authorization: 'Bearer ' + seat.key, 'X-Crownreach-Atlas': '5' },
              data: { code, round, orders: [] },
            })
            assert.equal(response.status(), 200)
          }
        await page
          .getByRole('heading', { name: 'Season ' + String(round + 1).padStart(2, '0') })
          .waitFor()
      }
      await page.locator('.waybill').waitFor()
      assert.match(await page.locator('.waybill').innerText(), /Delivered 2 Indigo/)
      const ledger = (await getState()).trade.ship.ledger
      assert.equal(ledger.length, 1)
      assert.equal(ledger[0].round, arrival)
      assert.equal(ledger[0].gross - ledger[0].paid, 2)
      console.log(
        best +
          ' to Sunport from Briar, ' +
          quotes.replaceAll('\n', ' ') +
          '; settled +2 in S' +
          arrival +
          '. Edge tap and retained keyboard focus passed.',
      )
    } finally {
      await page.context().close()
    }
  }
  assert.deepEqual(markets[0], markets[1])
}

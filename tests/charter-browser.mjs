import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import path from 'node:path'
import { createRoom } from '../room.mjs'
import { charterPosition, claimant, defender } from './charter-position.mjs'

export async function saveCharterStarts(work) {
  const dir = path.join(work, 'playtest')
  await mkdir(dir, { recursive: true })
  const trials = []
  for (const code of ['HAWK2', 'HAWK3']) {
    const seats = Array.from({ length: 6 }, (_, i) => ({
      name: 'Pilot ' + (i + 1),
      key: randomUUID(),
      bot: false,
    }))
    const room = createRoom(code, seats[0])
    Object.assign(room, { seats, rev: 1, updated: Date.now(), game: charterPosition(seats) })
    await writeFile(path.join(dir, code + '.json'), JSON.stringify(room))
    trials.push({ code, seats })
  }
  return trials
}
export async function charterTrials({ trials, url, pageFor, season, ended, close, out }) {
  for (const [index, { code, seats }] of trials.entries()) {
    const block = index === 1
    const profile = (p) => ({
      cookies: [],
      origins: [
        {
          origin: new URL(url).origin,
          localStorage: [{ name: 'cr.seat', value: JSON.stringify({ code, key: seats[p].key }) }],
        },
      ],
    })
    const a = await pageFor(0, profile(claimant)),
      b = await pageFor(5, profile(defender))
    try {
      const resolveIdle = async (round) => {
        for (const [p, seat] of seats.entries())
          if (p !== claimant && p !== defender) {
            const r = await a.request.post(url + '/api/seal', {
              headers: { Authorization: 'Bearer ' + seat.key, 'X-Crownreach-Atlas': '5' },
              data: { code, round, orders: [] },
            })
            assert.equal(r.status(), 200)
          }
      }
      await season([a, b], 11)
      await a.locator('[data-action=expedition]').click()
      await a.locator('[data-action=seal]').click()
      await b.reload()
      await season([b], 11)
      assert.equal(await b.locator('.expedition-notice').count(), 0)
      await b.locator('[data-action=seal]').tap()
      await resolveIdle(11)
      await season([a, b], 12)
      await b.reload()
      await b.locator('[data-tab=exchange]').tap()
      const notice = b.locator('.expedition-notice')
      assert.match(await notice.innerText(), /Departure after season 12 combat/)
      if (block) {
        await notice.screenshot({ path: path.join(out, 'soundings-charter-notice.png') })
        await notice.locator('[data-action=intercept]').tap()
        assert.equal(
          await b.locator('#amount').evaluate((el) => el === document.activeElement),
          true,
        )
        await b.locator('[data-action=queue-march]').tap()
      }
      await a.locator('[data-action=seal]').click()
      await b.locator('[data-action=seal]').tap()
      await resolveIdle(12)
      if (block) {
        await season([a, b], 13)
        assert.equal(await b.locator('.expedition-notice').count(), 0)
        await b.locator('[data-tab=report]').tap()
        assert.match(
          await b.locator('#desk').innerText(),
          /House Azure lost its expedition charter/,
        )
      } else await ended([a, b], 'Grand Expedition', seats.length)
      console.log(
        block
          ? 'Visible roadstead captured through the charter notice; season 13 opened.'
          : 'Unopposed charter won after season 12 combat.',
      )
    } finally {
      await close([a, b])
    }
  }
}

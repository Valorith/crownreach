import assert from 'node:assert/strict'
import {setTimeout as delay} from 'node:timers/promises'

// Drive the same extracted map and 45-second tides as the interactive launcher.
export async function rehearseFirstVoyage(carrier, builder) {
  const view = page => page.evaluate(async () => (await fetch('/state')).json())
  async function until(page, accepts, timeout, description) {
    const end = Date.now() + timeout
    let current = await view(page)
    while (!accepts(current) && Date.now() < end) {
      await delay(2000)
      current = await view(page)
    }
    assert.ok(accepts(current), description + ' at tide ' + current.tide)
    return current
  }
  async function ochre(page) {
    await page.bringToFront()
    if (!await page.locator('#deck-march').isVisible()) await page.locator('#region-index').click()
    await page.locator('#deck-march').click()
    return page.locator('#march-slip')
  }
  async function file(page, button) {
    const [reply] = await Promise.all([
      page.waitForResponse(r => new URL(r.url()).pathname === '/orders' && r.request().method() === 'POST'),
      button.click()
    ])
    assert.equal(reply.status(), 200, await reply.text())
  }

  const salt = await ochre(carrier)
  await salt.getByRole('button', {name: /^Ridge road/}).click()
  const ridge = await salt.getByRole('button', {name: /^Ridge road/}).innerText()
  await salt.getByRole('button', {name: /^Well & barge/}).click()
  const barge = await salt.getByRole('button', {name: /^Well & barge/}).innerText()
  assert.notEqual(ridge, barge)
  const book = salt.locator('.march-file')
  if (!(await book.getAttribute('aria-label'))?.startsWith('Confirm')) await book.click()
  assert.equal((await view(carrier)).me.order, null)
  await file(carrier, book)
  assert.equal((await view(carrier)).me.order.course, 'barge')

  const well = await ochre(builder)
  await well.getByRole('button', {name: 'Visit Tamarisk Well', exact: true}).click()
  await well.locator('[data-design="shed"]').click()
  assert.match(await well.locator('.regional-booking').innerText(), /2 stores/)
  assert.equal((await view(builder)).me.order, null)
  await file(builder, well.getByRole('button', {name: 'Confirm build'}))
  await builder.reload()
  assert.equal((await view(builder)).me.order.plan, 'shed')
  const underway = await until(carrier, state => state.interregions.regions[0].wellWorks?.plan === 'shed', 65000, 'Pack shed settled')
  assert.equal(underway.interregions.own.cargo?.course, 'barge', JSON.stringify({tide:underway.tide, receipt:underway.interregions.own.receipt, order:underway.me.order}))
  assert.equal((await view(builder)).interregions.own.cargo, null)
  console.log('Filed at Rose Steps:', ridge.trim(), '/', barge.trim(), '| shared pack shed and a private loaded barge, tide', underway.tide)
  await builder.locator('#deck-refresh').click()
  await ochre(builder)
  await well.getByRole('button', {name: 'Visit Tamarisk Well', exact: true}).click()
  await well.locator('[data-design="gallery"]').click()
  await file(builder, well.getByRole('button', {name: 'Confirm build'}))
  const sold = await until(carrier, state => state.interregions.own.receipt?.result === 'sold', 205000, 'Salt sold')
  const other = await view(builder)
  assert.equal(sold.interregions.regions[0].wellWorks.fit, 'gallery')
  assert.deepEqual(other.interregions.regions[0].wellWorks, sold.interregions.regions[0].wellWorks)
  assert.ok(sold.interregions.own.receipt.amount > 0)
  assert.ok(!other.interregions.own.receipt)
  console.log('Both captains see the storm gallery. Salt receipt:', JSON.stringify(sold.interregions.own.receipt))
}

import assert from 'node:assert/strict'
import path from 'node:path'

export async function packetVoyage({pageFor,out}) {
  const page = await pageFor(5,undefined,true)
  const act = (name) => page.locator('[data-action="'+name+'"]')
  const market = page.locator('[data-tab=exchange]')
  try {
    await page.locator('#solo-count').selectOption('1')
    await page.locator('#solo-styles summary').click()
    await page.locator('[data-solo-style="0"]').selectOption('expansion')
    await act('great-practice').tap()
    await market.tap()
    await page.locator('.shipyard summary').filter({hasText:'Shipyard'}).tap()
    await page.locator('[data-spec=packet]').focus()
    await page.keyboard.press('Enter')
    await act('seal').tap()
    await page.locator('.packet-book summary').waitFor()
    await page.locator('#trade-amount').selectOption('2')
    let selected
    for (const option of await page.locator('#trade-to option').evaluateAll(opts=>opts.map(o=>o.value))) {
      await page.locator('#trade-to').selectOption(option)
      if (await page.locator('.packet-quote').innerText().then(t=>t.includes('Eligible')) && await act('trade-order').isEnabled()) {
        selected=await page.locator('#trade-to option:checked').innerText()
        break
      }
    }
    assert(selected,'at least one eligible importing port')
    await act('trade-order').tap()
    await act('seal').tap()
    await page.locator('.sailing-card').waitFor()
    for (let i=0;i<8 && !await page.locator('.packet-earned').count();i++) {
      const season=await page.locator('#almanac [aria-pressed=true]').innerText()
      await act('seal').tap()
      await page.waitForFunction(prev=>document.querySelector('#almanac [aria-pressed=true]')?.textContent!==prev,season)
    }
    assert.match(await page.locator('.packet-earned').innerText(),/3 council renown/)
    await page.locator('.packet-book summary').tap()
    const entry=page.locator('.packet-book li').filter({hasText:selected})
    assert.match(await entry.innerText(),/Sealed/)
    await page.locator('.packet-book').scrollIntoViewIfNeeded()
    await page.screenshot({path:path.join(out,'packet-customs-phone.png')})
    assert.equal(await page.locator('.customs-wax').count(),1)
    assert.equal(await page.locator('.customs-wax.newly-sealed').count(),0)
    await page.reload()
    await market.tap()
    assert.match(await page.locator('.packet-book summary').innerText(),/1 \/ 12 seals/)
    console.log('Commissioned a packet by keyboard, traded two lots at '+selected+', received three renown, and recovered the customs book after reload.')
  } finally { await page.context().close() }
}

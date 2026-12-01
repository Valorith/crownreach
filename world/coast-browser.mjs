import assert from 'node:assert/strict'
import path from 'node:path'

export async function playBlockade({browser,url,advance,output,errors}) {
  const context=await browser.newContext({viewport:{width:1380,height:940},reducedMotion:'reduce'})
  const visitor=await browser.newContext()
  const anon=await visitor.newPage()
  async function enter(ctx) {
    const page=await ctx.newPage()
    page.on('pageerror',err=>errors.push(err.message))
    page.setDefaultTimeout(4500)
    await page.goto(url)
    await page.getByRole('heading',{name:'The Pearl Narrows'}).waitFor()
    return page
  }
  async function refresh(page,tide) {
    await page.locator('#refresh').click()
    await page.getByText(new RegExp('^Tide '+tide+' · next')).waitFor()
  }
  async function file(page,to,effort,tide) {
    await page.locator('#target').selectOption(String(to))
    await page.locator('#effort').selectOption(String(effort))
    await page.locator('#send').focus();await page.keyboard.press('Enter')
    await page.getByText('Orders saved for tide '+tide+'.').waitFor()
  }
  const first=await enter(context)
  await first.getByLabel('Kingdom name').fill('Tern Charter')
  await first.getByRole('button',{name:'Take a charter'}).click()
  await first.locator('#title').getByText('Tern Charter').waitFor()
  await file(first,52,2,5);advance(1);await refresh(first,5)
  await file(first,58,2,6);advance(1);await refresh(first,6)
  assert.match(await first.locator('#coast-detail').innerText(),/from tide 8/)
  const identity=await context.storageState()
  await context.close()
  advance(2)
  await anon.goto(url)
  const publicView=await (await anon.request.get(url+'/state')).json()
  assert.equal(publicView.me,null);assert.equal(publicView.watchPost,null)
  assert.deepEqual(publicView.contacts,[])
  const restored=await browser.newContext({storageState:identity,viewport:{width:1380,height:940},reducedMotion:'reduce'})
  const captain=await enter(restored)
  await captain.getByRole('heading',{name:'Pearl Roads is cut off'}).waitFor()
  assert.equal(await captain.locator('[data-id="58"] + .parcel-engraving use[href="#parted-cord"]').count(),1)
  await captain.screenshot({path:path.join(output,'Pearl Narrows - blockaded harbour.png')})
  advance(2);await refresh(captain,10)
  await captain.getByRole('heading',{name:'Pearl Roads is occupied'}).waitFor()
  await file(captain,35,2,11);advance(1);await refresh(captain,11)
  await file(captain,58,3,12);advance(1);await refresh(captain,12)
  await captain.getByRole('heading',{name:'Alder Ferry is supplying Pearl Roads'}).waitFor()
  await captain.getByLabel('Watch station').selectOption('58')
  await captain.locator('#send').click()
  await captain.getByText('Orders saved for tide 13.').waitFor()
  await captain.reload()
  await captain.locator('.ferry-line.running').waitFor()
  assert.equal(await captain.getByLabel('Watch station').inputValue(),'58')
  await captain.screenshot({path:path.join(output,'Pearl Narrows - relief crossing.png')})
  await captain.setViewportSize({width:390,height:844})
  await captain.locator('#scope').click()
  assert.equal(await captain.locator('#scope').getAttribute('aria-pressed'),'false')
  await captain.locator('#scope').click()
  assert.equal(await captain.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
  await restored.close();await visitor.close()
  console.log('Live UI, tides 4–12: founded late, lost the approach and harbour during four idle tides, retook the depot via Alder Ferry, reassigned the watch and rejoined.')
}

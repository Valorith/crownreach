// Run after npm run build:unified. Only founding and the two deliberate filings mutate the world.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {openPackagedGame} from './fixtures/playtest-worker.mjs'
import {openCaptainMap} from './fixtures/captain-map.mjs'

const game=await openPackagedGame(),errors=[]
let browser
try{
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe'})
  for(const phone of [false,true]){
    const p=await openCaptainMap(browser,()=>game,await game.captain(phone?'merchant':'crown'),phone,errors)
    const writes=[]
    p.on('request',r=>{if(r.method()==='POST')writes.push(new URL(r.url()).pathname)})
    const use=loc=>phone?loc.tap():loc.press('Enter')
    const button=(name,options={})=>p.getByRole('button',{name,...options}).filter({visible:true}).first()
    await use(button('Choose a charter',{exact:true}))
    const founder=p.locator('#deck-founder'),crown=founder.getByRole('radio',{name:'Founding crown',exact:true}),merchant=founder.getByRole('radio',{name:'Free merchant',exact:true})
    const cards=await founder.locator('.charter-types label').evaluateAll(labels=>labels.map(label=>{
      const r=label.getBoundingClientRect(),s=label.querySelector('small').getBoundingClientRect()
      return {stake:label.querySelector('small').textContent,emblem:label.querySelector('svg path')!==null,fits:s.left>=0&&s.right<=innerWidth&&s.bottom<=innerHeight&&r.height>=44,reachable:label.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
    }))
    assert.deepEqual(cards.map(c=>c.stake),['Estate · 6 stores','Shared quay · 4 stores'])
    assert.ok(cards.every(c=>c.emblem&&c.fits&&c.reachable))
    assert.ok(await crown.isChecked())
    if(phone&&process.argv.includes('--capture'))await p.screenshot({path:'outputs/starting-stakes-390.png'})
    if(phone){await merchant.tap();assert.ok(await merchant.isChecked())}
    else{await crown.press('ArrowRight');assert.ok(await merchant.isChecked());await merchant.press('ArrowLeft');assert.ok(await crown.isChecked())}
    assert.deepEqual(writes,[])
    await founder.getByRole('textbox',{name:'Charter name'}).fill(phone?'Wren Freight':'River Ward')
    await use(button('Found charter',{exact:true}))
    await button(/^Scout a landing/).waitFor()
    assert.ok(await button(/^Crew the pitch cutter/).isVisible())
    if(phone){
      await use(button(/^Crew the pitch cutter/))
      await use(button(/^Review cutter/))
      assert.match(await p.locator('.regional-booking:visible').innerText(),/T8[\s\S]*\+1 credit/)
    }else{
      await use(button(/^Scout a landing/))
      assert.match(await p.locator('#deck-detail').innerText(),/Open ground.*1 fare.*1 crew/)
    }
    assert.deepEqual(writes,['/found'])
    await use(button(phone?/^Confirm booking/:/^Land · 2 stores$/))
    await button(phone?'Withdraw pitch run':'Withdraw order',{exact:true}).waitFor()
    const getOrder=()=>p.evaluate(async()=>(await(await fetch('/state')).json()).me.order)
    const order=await getOrder()
    if(phone)assert.equal(order.course,'cutter')
    else assert.equal(order.effort,1)
    const title=await p.locator('#deck-name').innerText()
    await use(button('Show 2D strategic chart',{exact:true}))
    assert.ok(await p.locator('#paper-chart').isVisible())
    assert.equal(await p.locator('#deck-name').innerText(),title)
    await use(button('Show 3D world',{exact:true}))
    assert.equal(await p.locator('#deck-name').innerText(),title)
    assert.deepEqual(await getOrder(),order)
    assert.deepEqual(writes,['/found','/orders'])
    console.log(phone?'390 px touch':'desktop keyboard',title,order,writes)
    await p.context().close()
  }
  assert.deepEqual(errors,[])
}finally{try{await browser?.close()}finally{await game.close()}}

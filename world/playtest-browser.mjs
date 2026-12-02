import assert from 'node:assert/strict'
import path from 'node:path'
import {existsSync} from 'node:fs'
import {mkdir} from 'node:fs/promises'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createInterface} from 'node:readline'
import {setTimeout as delay} from 'node:timers/promises'
import {chromium} from 'playwright-core'

const chrome=process.env.CHROME_PATH||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium'].find(existsSync)
let server,browser,url
const profiles=[]
async function launch(){
  server=spawn(process.execPath,['world/playtest.mjs'],{windowsHide:true,stdio:['ignore','pipe','inherit']})
  const lines=createInterface({input:server.stdout})
  for await(const line of lines)if(line.startsWith('Crownreach playtest: ')){lines.close();return line.split(' ').at(-1)}
  throw Error('The trial stopped before printing its address.')
}
async function stop(){
  if(server&&server.exitCode===null&&server.signalCode===null){const end=once(server,'exit');server.kill();await end}
  server=null
}
const errors=[]
async function open(i,storageState){
  const c=profiles[i]=await browser.newContext({viewport:i?{width:390,height:844}:{width:1240,height:760},hasTouch:Boolean(i),reducedMotion:'reduce',storageState})
  if(!storageState)await c.addCookies([{name:'cr_relief_lab',value:'isolated-control',url}])
  const page=await c.newPage();page.setDefaultTimeout(6500)
  page.on('pageerror',err=>errors.push(err.message))
  await page.goto(url);await page.locator('.bridge-ready').waitFor()
  return page
}
const read=async i=>(await (await profiles[i].request.get(url+'/state')).json())
async function at(p,i,tide){
  const v=await read(i)
  if(v.tide<tide)await delay(Math.max(0,v.due-Date.now())+(tide-v.tide-1)*45000+120)
  await p.locator('#deck-refresh').press('Enter')
  await p.locator('#deck-age').getByText('Tide '+tide,{exact:true}).waitFor()
  return read(i)
}
async function charter(p,name,merchant){
  await p.getByRole('button',{name:'Choose a charter',exact:true}).press('Enter')
  await p.locator('#deck-charter-name').fill(name);await p.locator(merchant?'#deck-merchant':'#deck-crown').check()
  await p.getByRole('button',{name:'Found charter',exact:true}).press('Enter')
  await p.locator('#deck-name').getByText('Harbour bearings').waitFor()
}
const output=path.resolve('outputs','first-local-table')
try{
  browser=await chromium.launch({executablePath:chrome,headless:true})
  url=await launch()
  const entered=Date.now(),crown=await open(0)
  let merchant=await open(1)
  for(const p of [crown,merchant]){
    await p.locator('#strategic-atlas .atlas-region').first().waitFor()
    assert.equal(await p.locator('#strategic-atlas .atlas-region:visible').count(),4)
    assert.equal(await p.getByRole('button',{name:'Choose a charter',exact:true}).isVisible(),true)
  }
  if(process.argv.includes('--capture')){await mkdir(output,{recursive:true});await merchant.screenshot({path:path.join(output,'first-visit-phone.png')})}
  await charter(crown,'Rowan Anchorage',false);await charter(merchant,'Lark Freight',true)
  await crown.locator('#footing-choices').getByRole('button',{name:/Scout a landing/}).press('Enter')
  await crown.locator('#deck-action').press('Enter');await crown.locator('#deck-action').getByText('Withdraw order').waitFor()
  const land=(await read(0)).me.order.to
  await merchant.locator('#footing-choices').getByRole('button',{name:/Carry rose salt/}).tap()
  await merchant.locator('#march-slip').getByRole('button',{name:/Well & barge/}).tap()
  await merchant.locator('#march-slip .march-file').tap();await merchant.locator('#march-slip .march-file').getByText('Withdraw order').waitFor()
  const m0=await read(1),c0=await read(0);assert.notEqual(m0.me.seat,c0.me.seat)
  const due=m0.due
  const settled=await at(crown,0,8)
  assert.equal(settled.due-due,45000);assert.equal(settled.owners[land],c0.me.seat)
  assert.equal((await read(1)).interregions.own.cargo.course,'barge')
  console.log('T8: crown gained its selected holding; independent merchant loaded the well-and-barge voyage.')
  await merchant.locator('#deck-wide').tap();await merchant.locator('#strategic-atlas .atlas-harbour').waitFor()
  const cookies=await profiles[1].storageState();assert.equal(cookies.cookies.find(c=>c.name==='cr_relief_lab').value,'isolated-control')
  await profiles[1].close();profiles[1]=null
  const forecast=await at(crown,0,12)
  assert.equal(forecast.freshet.opens,20);assert.equal(forecast.freshet.rigReady,true)
  merchant=await open(1,cookies)
  const back=await read(1)
  assert.equal(back.me.seat,m0.me.seat);assert.equal(back.interregions.own.receipt.result,'sold')
  assert.equal(back.interregions.own.receipt.tide,11)
  for(const p of [crown,merchant]){
    await p.locator('#deck-flood').press('Enter')
    await p.locator('#crest-offers').getByText(/With repairs T16 · unassisted T20/).waitFor()
  }
  await merchant.locator('#crest-offers').getByRole('button',{name:/Rose salt/}).tap()
  await merchant.locator('#march-slip').getByRole('button',{name:/Well & barge/}).tap()
  await merchant.locator('#march-slip .march-file').tap();await merchant.locator('#march-slip .march-file').getByText('Withdraw order').waitFor()
  await crown.locator('#crest-offers').getByRole('button',{name:/Ferry hawser/}).press('Enter')
  await crown.locator('#jungle-slip').getByRole('button',{name:'Rig twin lift · 3 stores'}).press('Enter')
  await crown.locator('#jungle-slip .booking-confirm').press('Enter')
  await crown.locator('#jungle-slip').getByRole('button',{name:'Withdraw order'}).waitFor()
  const salt=await read(1),rope=await read(0)
  assert.equal(salt.me.order.type,'regional-load');assert.equal(rope.me.order.rig,true)
  assert.ok(!('order' in salt.kingdoms[c0.me.seat]))
  console.log('T12: returning merchant recovered the tide-11 sale and chose salt; the crown independently filed the public lift.')
  const openFerry=await at(crown,0,16)
  assert.equal(openFerry.interregions.jungle.used,1);assert.equal(openFerry.freshet.opens,16)
  assert.ok(openFerry.journal.at(-1).events.some(e=>e.kind==='ferry-open'))
  const receipt=(await read(1)).interregions.own.receipt
  assert.equal(receipt.result,'sold');assert.equal(receipt.tide,16)
  await delay(Math.max(0,entered+600000-Date.now()))
  const finish=await read(0)
  assert.ok(finish.tide>=20);assert.equal(finish.interregions.jungle.used,1)
  assert.deepEqual(errors,[])
  console.log('Ten wall-clock minutes: ferry opened T16, second salt sale T16 for '+receipt.amount+' credits, closing tide '+finish.tide+'.')
  await stop();url=await launch()
  await crown.goto(url)
  const reset=await read(0)
  assert.equal(reset.tide,7);assert.equal(reset.me,null);assert.equal(reset.interregions.jungle.rack,1)
  assert.ok(!reset.kingdoms.some(k=>k&&['Rowan Anchorage','Lark Freight'].includes(k.name)))
  assert.equal((await profiles[0].cookies()).find(c=>c.name==='cr_relief_lab').value,'isolated-control')
  console.log('Fresh launch restored the starting table and kept the unrelated regular-world cookie intact.')
}finally{
  try{await browser?.close()}finally{await stop()}
}

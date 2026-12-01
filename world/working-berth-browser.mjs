import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createInterface} from 'node:readline'
import {mkdtemp,mkdir,rm} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {chromium} from 'playwright-core'

// Launch the same executable and arguments as npm run world:play. All tides are wall-clock tides.
const dir=await mkdtemp(path.join(os.tmpdir(),'crownreach-working-quay-')),seconds=12
const browserPath=process.env.CHROME_PATH||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium'].find(existsSync)
let server,browser,url,port='0';const sessions=[],pages=[],cookies=[],errors=[]
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function start(fresh){
  server=spawn(process.execPath,['world/server.mjs','--play',...(fresh?['--tide-seconds='+seconds]:[])],{windowsHide:true,stdio:['ignore','pipe','inherit'],
    env:{...process.env,CROWNREACH_WORLD_DIR:dir,CROWNREACH_WORLD_PORT:port}})
  const lines=createInterface({input:server.stdout})
  for await(const line of lines){if(line.startsWith('Shared Soundings world pilot: ')){url=line.split(' ').at(-1);port=new URL(url).port;lines.close();return}}
  throw Error('Atlas process exited before opening the chart.')
}
async function stop(){if(server&&server.exitCode===null){const exit=once(server,'exit');server.kill();await exit}server=null}
async function open(i){sessions[i]=await browser.newContext({viewport:i?{width:390,height:844}:{width:1240,height:760},reducedMotion:'reduce',hasTouch:Boolean(i),storageState:cookies[i]})
  const p=pages[i]=await sessions[i].newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.message))
  await p.goto(url);await p.locator('.bridge-ready').waitFor();return p}
async function close(){for(let i=0;i<sessions.length;i++)if(sessions[i]){cookies[i]=await sessions[i].storageState();await sessions[i].close();sessions[i]=null}}
const state=async i=>(await (await sessions[i].request.get(url+'/state')).json())
async function tide(i,n){
  const v=await state(i)
  if(v.tide<n)await sleep(Math.max(0,v.due-Date.now())+(n-v.tide-1)*seconds*1000+110)
  await pages[i].locator('#deck-refresh').click();await pages[i].locator('#deck-age').getByText('Tide '+n,{exact:true}).waitFor()
  return state(i)
}
async function found(i,name){const p=await open(i);await p.locator('#deck-found').click();await p.locator('#deck-charter-name').fill(name)
  await p.locator('#deck-merchant').check();await p.locator('#deck-founder button[type=submit]').click()
  await p.locator('#deck-name').getByText('Harbour bearings').waitFor()
  assert.ok(await p.locator('#deck-march').isHidden())
  assert.ok(await p.getByRole('button',{name:/Scout a landing/}).isVisible())
  const job=p.getByRole('button',{name:/Carry rose salt/})
  if(i){
    const index=p.locator('#region-index');await index.tap();assert.ok(await p.locator('#deck-march').isVisible())
    await index.tap();await job.tap()
  }else{await job.focus();await p.keyboard.press('Space')}
  if(i)await p.getByRole('button',{name:'Visit Fennec Pans'}).click()
  await p.getByRole('button',{name:/Well & barge/}).click();await p.locator('#march-slip .march-file').click()
  await p.locator('#march-slip .march-file').getByText('Withdraw order').waitFor()
}
async function visitLoft(i){const p=pages[i];await p.locator('#deck-nav').click()
  await p.locator('#footing-choices').getByRole('button',{name:/working berth/}).click()
  await p.locator('#berth-slip').waitFor()}
async function apply(i){await visitLoft(i);const submit=pages[i].locator('#berth-slip button')
  if(i){const box=await submit.boundingBox();assert.ok(box.height>=40&&box.width>=44);await submit.tap()}
  else{await submit.focus();await pages[i].keyboard.press('Enter')}
  await pages[i].getByRole('button',{name:'Withdraw application'}).waitFor()}
async function land(i,crew){const p=pages[i];await visitLoft(i);await p.getByRole('button',{name:'Plot Marsh Fell'}).click()
  await p.locator('#deck-effort button[value="'+crew+'"]').click();await p.locator('#deck-action').click()
  await p.locator('#deck-action').getByText('Withdraw order').waitFor()}
async function crownOpening(){
  const p=await open(0)
  await p.locator('#deck-found').press('Enter');await p.locator('#deck-charter-name').fill('Copper Orchard')
  await p.locator('#deck-crown').check();await p.locator('#deck-founder button[type=submit]').press('Enter')
  await p.getByRole('button',{name:/Scout a landing/}).press('Enter')
  assert.ok(await p.locator('#deck-name').evaluate(el=>document.activeElement===el))
  await p.locator('#deck-action').press('Enter');await p.locator('#deck-action').getByText('Withdraw order').waitFor()
  const before=await state(0),target=before.me.order.to
  const after=await tide(0,before.tide+1);assert.equal(after.owners[target],before.me.seat)
  await close();await browser.close()
  browser=await chromium.launch({executablePath:browserPath,headless:true,args:['--disable-webgl']})
  sessions[0]=await browser.newContext({storageState:cookies[0]})
  const q=pages[0]=await sessions[0].newPage();q.on('pageerror',e=>errors.push(e.message))
  await q.goto(url);await q.locator('#fishery-ledger').getByText('Open for the next tide').waitFor({timeout:6000})
  assert.equal((await state(0)).owners[target],before.me.seat);assert.deepEqual(errors,[])
  console.log('Fresh crown used the priced map lead and keyboard focus to acquire land on its first tide. WebGL-disabled ledger reopened its original charter with the public loft terms.')
}
async function merchantCampaign(){
  await found(0,'Glasswake');await found(1,'Willow Hands')
  const old=await Promise.all([state(0),state(1)]);assert.equal(old[0].tide,4);assert.equal(old[1].me.order.source,'fennec')
  const A=old[0].me.seat,B=old[1].me.seat;assert.ok(!old[0].routes.some(r=>r.to===3))
  await close();await stop();await start(false);await open(0);await open(1)
  for(let i=0;i<2;i++){const v=await state(i);assert.equal(v.me.seat,old[i].me.seat);assert.deepEqual(v.me.order,old[i].me.order);assert.equal(v.due,old[i].due)}
  await tide(0,9);const privateBefore=await state(1);await apply(0);assert.deepEqual((await state(1)).interregions,privateBefore.interregions)
  const awarded=await tide(0,10);assert.equal(awarded.interregions.fishery.berth.seat,A)
  assert.equal(awarded.interregions.own.credit,4);await land(0,1)
  const foothold=await tide(0,11);assert.equal(foothold.owners[3],A);assert.ok(foothold.me.supplied.includes(3))
  const failed=await tide(1,13);assert.equal(failed.interregions.fishery.stamp.kind,'salt');await apply(1)
  const rival=await tide(1,14);assert.equal(rival.interregions.fishery.berth.seat,B)
  assert.equal((await state(0)).owners[3],A);assert.ok(!(await state(0)).me.supplied.includes(3))
  await visitLoft(1)
  assert.ok(await pages[1].evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  if(process.argv.includes('--capture')){const dest=path.resolve('outputs/working-berth');await mkdir(dest,{recursive:true});await pages[1].screenshot({path:path.join(dest,'willow-berth.png')})}
  await land(1,3);const captured=await tide(1,15);assert.equal(captured.owners[3],B);assert.ok(captured.me.supplied.includes(3))
  const npc=await tide(1,18);assert.equal(npc.interregions.fishery.berth.seat,4);assert.equal(npc.owners[3],B)
  const retaken=await tide(1,19);assert.equal(retaken.owners[3],4)
  assert.deepEqual(errors,[]);console.log('Real-time CLI/SQLite, two independent charters. Old orders and due time survived restart. T10 Glasswake won the berth, T11 landed, T14 Willow Hands won priority over Heather and T15 took the hill. Heather earned the T18 berth from working nets and took the contested holding T19. Private applications, phone touch, keyboard orders and reduced motion.')
}
try{
  browser=await chromium.launch({executablePath:browserPath,headless:true});await start(true)
  if(process.argv.includes('--crown'))await crownOpening();else await merchantCampaign()
}catch(error){
  for(const [i,p] of pages.entries())if(sessions[i]&&!p.isClosed())console.error('Profile',i,await p.locator('#deck-context').innerText(),(await state(i)).tide)
  console.error(errors);throw error
}finally{await close();await browser?.close();await stop();await rm(dir,{recursive:true,force:true})}

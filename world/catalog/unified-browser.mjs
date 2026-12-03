import assert from 'node:assert/strict'
import path from 'node:path'
import {mkdir} from 'node:fs/promises'
import {PERIOD} from '../engine.mjs'
import {localPreview} from '../preview/local.mjs'
import {freightRehearsal} from './freight-browser.mjs'
import {worksRehearsal} from './works-browser.mjs'

// Use the same local front door, session verification and D1 as npm start.
// Only synthetic fixtures are authorized, and the operator approves a specific session.
export async function rehearseRegister(browser,directory){
  const out=path.resolve('outputs/unified-register')
  await mkdir(out,{recursive:true})
  const contexts=[],pages=[],errors=[]
  let host,time=Date.now(),series='construction'
  async function stop(){if(host){const app=host;host=null;await app.close()}}
  async function open(name){
    host=await localPreview(path.join(directory,series,'world-'+name),{fixtureAccounts:true,regions:'play',
      now:()=>time,registerDirectory:path.join(directory,series,'register')})
    for(const [i,page] of pages.entries()){
      await page.goto(host.url)
      const signin=page.getByRole('link',{name:'Use a local test account'})
      if(await signin.count()){
        await signin.click();await page.getByRole('button',{name:i?'Lantern captain':'Cairn captain'}).click()
      }
      await page.locator('.bridge-ready').waitFor()
    }
  }
  try{
    for(const width of [1100,390]){
      const ctx=await browser.newContext({viewport:{width,height:844},hasTouch:true,reducedMotion:'reduce'})
      contexts.push(ctx)
      const page=await ctx.newPage();page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(e.message));pages.push(page)
    }
    await open('original')
    const [admin,player]=pages
    assert.equal((await player.request.get(host.url+'/catalog/items')).status(),403)
    assert.equal((await player.request.get(host.url+'/catalog/items',{headers:{Cookie:''}})).status(),401)
    async function authorize(){
      await admin.goto(host.url+'/catalog/access');await admin.getByRole('button',{name:'Request access'}).click()
      const code=(await admin.getByText(/At the terminal/).textContent()).match(/[a-f0-9]{8}$/)[0]
      assert.ok(host.approveRegister(code))
      await admin.getByRole('link',{name:/Open register/}).click()
    }
    await authorize()
    const rows=(await(await admin.request.get(host.url+'/catalog/items')).json()).items
    assert.deepEqual(rows.map(r=>r.id).sort(),['granary','pitch','raincord','reedbank-rack','salt'])
    await admin.locator('#search').fill('salt');await admin.locator('#shelf button').filter({hasText:'Rose salt'}).click()
    await admin.locator('#label').fill('Quayside salt');await admin.locator('#mark-picker summary').click()
    await admin.getByRole('button',{name:'Use Salt crystals mark',exact:true}).click()
    await admin.locator('#cost').fill('1');await admin.locator('#save').click()
    await admin.getByText('Draft saved.',{exact:true}).waitFor()
    assert.ok(!(await(await player.request.get(host.url+'/state')).text()).includes('Quayside salt'))
    await admin.locator('#activate').click();await admin.locator('#confirm').click()
    await admin.getByText('Activated for newly created fixture worlds.').waitFor()
    const edition=await worksRehearsal({admin,player,normal:contexts[1],out,open,stop,url:()=>host.url,
      approve:code=>host.approveRegister(code),timeAt:t=>{time=t},period:PERIOD})
    assert.equal(edition.items.salt.label,'Quayside salt');assert.equal(edition.items.salt.loadCost,1)
    await stop();series='cargo';time=Date.now()
    await open('first');await authorize()
    await freightRehearsal({admin,player,normal:contexts[1],out,open,stop,url:()=>host.url,
      approve:code=>host.approveRegister(code),timeAt:t=>{time=t}})
    await authorize()
    await admin.goto(host.url);await admin.getByRole('button',{name:'Open logbook'}).click()
    await admin.getByRole('button',{name:'Sign out',exact:true}).click()
    assert.equal((await admin.request.get(host.url+'/catalog/items')).status(),401)
    await admin.getByRole('link',{name:'Use a local test account'}).click()
    await admin.getByRole('button',{name:'Cairn captain'}).click();await admin.locator('.bridge-ready').waitFor()
    assert.equal((await admin.request.get(host.url+'/catalog/items')).status(),403)
    assert.deepEqual(errors,[])
    return edition
  }finally{try{for(const ctx of contexts)await ctx.close()}finally{await stop()}}
}

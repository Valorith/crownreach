import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import path from 'node:path'
import {occupation} from './camp-trial.mjs'
import {PERIOD} from './engine.mjs'

export async function playCamp({app,browser,signIn,advance,time,capture,exchange=false}){
  // Restore only into the browser harness's new, temporary local D1.
  const {w}=occupation({until:25,arrival:100,revision:exchange?6:5})
  w.due=time+PERIOD
  const db=app.database()
  assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM preview_sea').first()).n,0)
  await db.batch([db.prepare('INSERT INTO preview_sea(id,revision,state) VALUES(1,0,?)').bind(JSON.stringify(w)),
    ...w.journal.map(e=>db.prepare('INSERT INTO preview_tides(tide,record) VALUES(?,?)').bind(e.tide,JSON.stringify(e)))])
  const errors=[]
  let ctx,p,rival
  async function enter(){
    ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
    p=await ctx.newPage();p.setDefaultTimeout(6500);p.on('pageerror',e=>errors.push(e.message))
    await signIn(p,1)
    await p.locator('#deck-ledger').click()
  }
  const read=async()=>(await (await ctx.request.get(app.url+'/state')).json())
  async function at(t){
    await p.locator('#refresh').tap()
    await p.locator('#clock').getByText(new RegExp('^Tide '+t+' ')).waitFor()
  }
  try{
    await enter()
    await p.locator('#charter-paths label').filter({hasText:'Free merchant'}).click()
    await p.getByLabel('Kingdom name').fill('Saltglass Packet')
    await p.getByRole('button',{name:'Take a charter'}).tap()
    await p.locator('#packet-dispatch').getByText(/displaced company/i).waitFor()
    await p.locator('button[data-quay="81"]').tap()
    await p.locator('#packet-courses [data-course="outside"]').tap()
    assert.match(await p.locator('#packet-terms').innerText(),/Heather Roads.*Heather Watch/)
    assert.equal(await p.locator('#packet-origin').inputValue(),'36')
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    if(capture && !exchange){
      const output=path.resolve('outputs','displaced-camps')
      await mkdir(output,{recursive:true})
      await p.locator('#map').evaluate(el=>el.scrollIntoView({block:'start'}))
      await p.screenshot({path:path.join(output,'slate-convoy-phone.png')})
    }
    await p.getByRole('button',{name:'File relief sailing'}).tap()
    await p.getByRole('button',{name:'Sailing filed'}).waitFor()
    advance(1);await at(26)
    assert.equal((await read()).me.cargo.origin,36)
    await ctx.close();ctx=null
    advance(3);await app.restart();await enter();await at(29)
    const delivered=await read(),s=delivered.me.seat
    assert.equal(delivered.me.lastDelivery.tile,81)
    assert.equal(delivered.me.lastDelivery.credited,3)
    if(exchange){
      assert.equal(delivered.relief.exchange.completed,1)
      advance(1);await at(30)
      await p.locator('button[data-quay="61"]').tap()
      await p.locator('#packet-courses [data-course="sheltered"]').tap()
      await p.getByRole('button',{name:'File relief sailing'}).tap()
      await p.getByRole('button',{name:'Sailing filed'}).waitFor()
      advance(5);await at(35)
      assert.equal((await read()).relief.exchange.stamp,3)
      await ctx.close();ctx=null;advance(4);await app.restart();await enter();await at(39)
      await p.getByRole('heading',{name:'Exchange packet licence'}).waitFor()
      await p.locator('button[data-quay="81"]').tap()
      await p.locator('#packet-courses [data-course="outside"]').tap()
      await p.getByRole('button',{name:/File exchange packet/}).waitFor()
      assert.match(await p.locator('#exchange-reading').innerText(),/Pearl Company.*Heather League/)
      assert.match(await p.locator('#exchange-terms').innerText(),/Exchange packets have the next berth.*2 stores.*cannot divert/)
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
      if(capture){
        const output=path.resolve('outputs','packet-exchange')
        await mkdir(output,{recursive:true})
        await p.locator('#exchange-book').evaluate(el=>el.scrollIntoView({block:'end'}))
        await p.screenshot({path:path.join(output,'warrant-choice-phone.png')})
      }
      rival=await browser.newContext({viewport:{width:1280,height:800}})
      const fresh=await rival.newPage();fresh.on('pageerror',e=>errors.push(e.message))
      await signIn(fresh,0)
      await fresh.locator('#deck-ledger').click()
      await fresh.getByLabel('Kingdom name').fill('First Tide Post')
      await fresh.getByRole('button',{name:'Take a charter'}).click()
      await fresh.locator('button[data-quay="81"]').click()
      await fresh.getByRole('button',{name:'File relief sailing'}).click()
      await fresh.getByRole('button',{name:'Sailing filed'}).waitFor()
      const other=async()=>(await (await rival.request.get(app.url+'/state')).json())
      const before=await other()
      await p.getByRole('button',{name:/File exchange packet/}).tap()
      await p.getByRole('button',{name:'Exchange packet filed'}).waitFor()
      await p.reload();await at(39)
      assert.equal((await read()).me.order.warrant,true)
      assert.deepEqual(await other(),before)
      advance(1);await at(40)
      const booked=await read()
      assert.ok(booked.me.cargo.sealed)
      assert.equal(booked.relief.exchange.stamp,null)
      assert.equal(booked.relief.quotes.length,0)
      assert.equal((await other()).me.packetReceipt.result,'unfilled')
      advance(3);await at(43)
      const final=await read()
      assert.equal(final.me.lastDelivery.tide,43);assert.equal(final.relief.exchange.stamp,null)
      const records=await app.database().prepare('SELECT record FROM preview_tides WHERE tide BETWEEN 26 AND 43 ORDER BY tide').all()
      assert.equal(records.results.length,18)
      assert.deepEqual(records.results.flatMap(r=>JSON.parse(r.record).events).filter(e=>e.kind==='relief' && e.seat===s).map(e=>Boolean(e.sealed)),[false,false,true])
      assert.deepEqual(errors,[])
      console.log('Earned the licence on two real deliveries, reopened at T39, a fresh opposing charter filed ordinary, the sealed packet loaded T40 and delivered T43. One journal entry per tide.')
      return
    }
    await p.getByRole('button',{name:/File articles/}).tap()
    await p.getByRole('button',{name:'Articles filed'}).waitFor()
    advance(1);await at(30)
    await p.getByRole('button',{name:'Plot landing'}).tap()
    assert.equal(await p.locator('#target').inputValue(),'80')
    await p.locator('#send').click()
    await p.locator('#filed').getByText(/Heather Watch/).waitFor()
    advance(1);await at(31)
    assert.ok((await read()).me.supplied.includes(80))
    await p.reload();await at(31)
    const rows=await app.database().prepare('SELECT tide,record FROM preview_tides WHERE tide>25 ORDER BY tide').all()
    assert.deepEqual(rows.results.map(r=>r.tide),[26,27,28,29,30,31])
    assert.equal(rows.results.flatMap(r=>JSON.parse(r.record).events).filter(e=>e.kind==='relief' && e.seat===s).length,1)
    assert.deepEqual(errors,[])
    console.log('Temporary D1: real occupation snapshot, fresh 390px charter, paid loading T26, cold return and delivery T29, articles T30, supplied Heather Watch T31; one settlement per tide.')
  }catch(error){
    const v=await read()
    console.error('Camp playtest stopped', {tide:v.tide,seat:v.me?.seat,offers:v.relief.quotes.map(q=>q.call),errors,
      message:await p.locator('#packet-empty').textContent()})
    throw error
  }finally{await rival?.close();await ctx?.close()}
}

import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import path from 'node:path'
import {occupation} from './camp-trial.mjs'
import {PERIOD} from './engine.mjs'

export async function playCamp({app,browser,signIn,advance,time,capture}){
  // Restore only into the browser harness's new, temporary local D1.
  const {w}=occupation({until:25,arrival:100})
  w.due=time+PERIOD
  const db=app.database()
  assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM preview_sea').first()).n,0)
  await db.batch([db.prepare('INSERT INTO preview_sea(id,revision,state) VALUES(1,0,?)').bind(JSON.stringify(w)),
    ...w.journal.map(e=>db.prepare('INSERT INTO preview_tides(tide,record) VALUES(?,?)').bind(e.tide,JSON.stringify(e)))])
  const errors=[]
  let ctx,p
  async function enter(){
    ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
    p=await ctx.newPage();p.setDefaultTimeout(6500);p.on('pageerror',e=>errors.push(e.message))
    await signIn(p,1)
  }
  const read=async()=>(await (await ctx.request.get(app.url+'/state')).json())
  async function at(t){
    await p.locator('#refresh').tap()
    await p.locator('#clock').getByText(new RegExp('^Tide '+t+' ')).waitFor()
  }
  try{
    await enter()
    await p.getByLabel('Kingdom name').fill('Saltglass Packet')
    await p.getByRole('button',{name:'Take a charter'}).tap()
    await p.locator('#packet-dispatch').getByText(/displaced company/i).waitFor()
    await p.locator('button[data-quay="81"]').tap()
    await p.locator('#packet-courses [data-course="outside"]').tap()
    assert.match(await p.locator('#packet-terms').innerText(),/Heather Roads.*Heather Watch/)
    assert.equal(await p.locator('#packet-origin').inputValue(),'36')
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    if(capture){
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
  }finally{await ctx?.close()}
}

import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'
import {openCaptainMap} from './fixtures/captain-map.mjs'
import {chart,createReliefCoast,setOrders,tick,PERIOD} from '../world/engine.mjs'
import {crowdedStart} from '../world/crowded-freight.mjs'
import {openAtlas} from '../world/regional-trade.mjs'
import {initialize} from '../world/preview/sea.mjs'

const crossing=process.argv.includes('--crossing'),prior=process.argv.includes('--old-crossing')
const baseline=process.argv.includes('--baseline'),out='outputs/crowded-colours'
const game=await openPackagedGame(),errors=[],accounts=[]
let browser
try{
  const initial=createReliefCoast(0);openAtlas(initial)
  for(let i=0;i<27;i++)tick(initial)
  initial.due=Date.now()+PERIOD;await initialize(game.coast,initial)
  async function request(cookie,path,body){
    const res=await game.dispatch(path,{method:body?'POST':'GET',headers:{cookie,origin:playOrigin,'content-type':'application/json'},body:body&&JSON.stringify(body)})
    assert.ok(res.ok,await res.clone().text());return res.json()
  }
  const {w,seats}=crowdedStart({phase:27,lead:42,seed:6823},'pitch')
  for(const seat of seats){
    const k=w.kingdoms[seat],cookie=await game.captain('rehearsal-'+seat)
    const v=await request(cookie,'/found',{name:k.name,path:k.mooring==null?'crown':'merchant',mooring:k.mooring})
    assert.equal(v.me.seat,seat);accounts[seat]=cookie
  }
  // Advance the fixture to the real outcomes of the same four founders' 42-tide campaign.
  w.due=Date.now()+PERIOD
  await game.coast.prepare('UPDATE preview_sea SET state=?,revision=revision+1 WHERE id=1').bind(JSON.stringify(w)).run()
  const reader=accounts[seats[1]],beforeFiling=await request(reader,'/state')
  const order={type:'winter-run',region:'white',source:'frost',course:'pans'}
  const filed=await request(accounts[seats[3]],'/orders',{tide:w.tide,policy:'watch',watchAt:24,order})
  assert.deepEqual(filed.me.order,order);assert.equal(filed.watchPost,24)
  assert.deepEqual(await request(reader,'/state'),beforeFiling,'private watch and booking changed the other captain’s chart')
  const gapOut='outputs/sable-supply'
  if(crossing)await mkdir(gapOut,{recursive:true})
  await mkdir(out,{recursive:true})
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe'})
  for(const [i,seat] of [seats[3],seats[1]].entries()){
    const phone=Boolean(i),v=await request(accounts[seat],'/state')
    assert.equal(v.tide,73)
    assert.ok(v.kingdoms.filter(Boolean).every(k=>!('supplied' in k)&&!('order' in k)))
    const page=await openCaptainMap(browser,()=>game,accounts[seat],phone,errors)
    const swap=page.locator('#deck-view'),input=button=>phone?button.tap():button.press('Enter')
    await input(swap)
    const paper=page.locator('#paper-chart'),index=paper.locator('select')
    for(const id of ['rose','frost','loom']){
      await index.selectOption(id);assert.equal(await index.inputValue(),id)
      assert.equal(await paper.locator('[data-place="'+id+'"]').count(),1)
    }
    const linked=v.me.supplied,land=v.owners.flatMap((s,id)=>s===seat?[id]:[])
    const cut=land.filter(id=>!linked.includes(id)),other=v.owners.findIndex(s=>s!=null&&s!==seat)
    assert.deepEqual([land.length,linked.length,cut.length],phone?[1,1,0]:[5,2,3])
    const target=phone?linked[0]:cut[0],key='tile-'+target
    const title=id=>paper.locator('[data-place="tile-'+id+'"] title').first().textContent()
    const flag=id=>paper.locator('[data-place="tile-'+id+'"] .paper-flag').getAttribute('d')
    if(baseline){
      assert.equal(await flag(linked[0]),await flag(other))
      if(cut.length)assert.equal(await flag(linked[0]),await flag(cut[0]))
    }else{
      assert.notEqual(await flag(linked[0]),await flag(other))
      if(cut.length){
        assert.notEqual(await flag(linked[0]),await flag(cut[0]))
        const border=id=>paper.locator('[data-place="tile-'+id+'"] polygon').evaluate(n=>getComputedStyle(n).strokeDasharray)
        assert.equal(await border(linked[0]),'none');assert.notEqual(await border(cut[0]),'none')
      }
      const label=await title(target)
      assert.match(label,phone?/your holding.*supplied/i:/your holding.*cut off/i)
      assert.equal(await index.locator('option[value="'+key+'"]').textContent(),label)
      for(const id of v.owners.keys())if(v.owners[id]!==seat&&v.owners[id]!=null){
        const text=await title(id)
        assert.ok(text.includes(v.kingdoms[v.owners[id]].name))
        assert.doesNotMatch(text,/supplied|cut off|your holding/i)
      }
    }
    if(phone){
      await paper.locator('[data-place="'+key+'"]').tap()
    }else{
      // Reach that exact option using the native keyboard rather than calling a selection handler.
      await index.focus();await index.press('Home')
      for(let n=0;n<=target;n++)await index.press('ArrowDown')
    }
    assert.equal(await index.inputValue(),key)
    if(crossing&&!phone){
      const box=page.locator('#bank-line')
      if(prior){assert.equal(await box.isVisible(),false)}
      else{
        assert.match(await box.innerText(),/D4/);assert.match(await box.innerText(),/Pearl Company/)
        assert.match(await box.innerText(),/6 stores/);assert.match(await box.innerText(),/1 held/)
        assert.equal(await paper.locator('.paper-breach polyline').count(),1)
      }
      await page.screenshot({path:gapOut+'/'+(prior?'before':'after')+'.png'})
      if(!prior){
        await input(swap);await box.getByRole('button',{name:/Inspect D4/}).press('Enter')
        assert.equal(await page.locator('#deck-action').isDisabled(),true)
        await input(swap);assert.equal(await index.inputValue(),'tile-36')
        await index.selectOption(key)
      }
    }
    if(!phone&&!crossing){
      await page.screenshot({path:out+'/'+(baseline?'before':'after')+'.png',clip:await paper.locator('.paper-scroll').boundingBox()})
    }
    await input(swap);await input(swap)
    assert.equal(await index.inputValue(),key)
    assert.deepEqual((await request(accounts[seat],'/state')).me.order,v.me.order)
    console.log('Tide',v.tide,'seat',seat,'holdings',land.length,'supplied',linked,'cut',cut,'examined',key)
    await page.context().close()
  }
  if(crossing){
    const newcomer=await game.captain('new-sounder')
    const entrant=await request(newcomer,'/found',{name:'New Sounder',path:'merchant'})
    assert.equal(entrant.me.supplied.length,0)
    const p=await openCaptainMap(browser,()=>game,newcomer,true,errors)
    await p.locator('#deck-view').tap()
    await p.locator('#paper-chart select').selectOption('tile-25')
    assert.equal(await p.locator('#bank-line').isVisible(),false)
    assert.equal(await p.locator('.paper-breach polyline').count(),0)
    assert.equal((await request(newcomer,'/state')).me.order,null)
    await p.context().close()
    if(!prior){
      // Reopen the later campaign branch. This fixture-only visitor was never in that history.
      const later=crowdedStart({phase:27,lead:51,seed:6823},'pitch').w
      later.due=Date.now()+PERIOD
      await game.coast.prepare('UPDATE preview_sea SET state=?,revision=revision+1 WHERE id=1').bind(JSON.stringify(later)).run()
      const phone=await openCaptainMap(browser,()=>game,reader,true,errors),swap=phone.locator('#deck-view')
      const writes=[];phone.on('request',r=>{if(r.method()==='POST')writes.push(new URL(r.url()).pathname)})
      const view=await request(reader,'/state'),filed=view.me.order
      assert.equal(view.tide,82);assert.equal(view.me.stores,6)
      await swap.tap();await phone.locator('#paper-chart select').selectOption('tile-52')
      const box=phone.locator('#bank-line')
      assert.match(await box.innerText(),/landing unavailable/)
      const alt=box.getByRole('button',{name:/Alternate.*5 stores/})
      await alt.tap();assert.equal(await phone.locator('#paper-chart select').inputValue(),'tile-35')
      const bid=phone.locator('#deck-action')
      assert.match(await bid.textContent(),/5 stores/);assert.ok(await bid.isEnabled())
      assert.deepEqual((await request(reader,'/state')).me.order,filed)
      assert.deepEqual(writes,[])
      await phone.context().close()
      // Check the survey against real resolution in two independent in-memory branches.
      const idle=structuredClone(later);tick(idle)
      setOrders(later,view.me.seat,{tide:view.tide,policy:view.me.policy,order:{to:35,effort:3}})
      tick(later)
      assert.ok(!chart(idle,view.me.seat).me.supplied.includes(52))
      assert.ok(chart(later,view.me.seat).me.supplied.includes(52))
      console.log('T82 phone inspected C4 for 5 stores and sent zero writes. T83 matched rules branches: D5 reconnected only after the successful landing.')

    }
  }
  assert.deepEqual(errors,[])
}finally{try{await browser?.close()}finally{await game.close()}}

// Compare the same shipping and workshop policies. The only branch is when the weaver arrives.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {mkdir,mkdtemp,rm} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {chromium} from 'playwright-core'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'
import {openCaptainMap} from './fixtures/captain-map.mjs'
import {compareInvestment} from './freight-investment.mjs'
import {bookingTerms} from '../world/booking-terms.js'

const tmp=await mkdtemp(path.join(os.tmpdir(),'crownreach-circuit-')),out='outputs/four-region-circuit'
const baseline=process.argv.includes('--baseline'),capture=process.argv.includes('--capture')
const chrome=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium'].find(p=>p&&existsSync(p))
let browser
async function campaign(join,choice){
  const storage=path.join(tmp,choice??String(join)),accounts=[],pages=[],errors=[]
  let game=await openPackagedGame({storage})
  const request=async(i,url,body)=>{
    const res=await game.dispatch(url,{method:body?'POST':'GET',headers:{cookie:accounts[i],origin:playOrigin,'Content-Type':'application/json'},body:body&&JSON.stringify(body)})
    const v=await res.json();assert.ok(res.ok,url+' '+JSON.stringify(v.error));return v
  }
  async function enter(i){
    accounts[i]=await game.captain(i?'South':'North')
    await request(i,'/found',{name:i?'Rainward Weaver':'Fennec Packet',path:'merchant',mooring:i?4:0})
    pages[i]=await openCaptainMap(browser,()=>game,accounts[i],Boolean(i),errors)
  }
  async function stop(){for(const p of pages.splice(0))await p.context().close();await game.close()}
  const state=i=>request(i,'/state')
  const file=(i,v,order)=>request(i,'/orders',{tide:v.tide,order,policy:v.me.policy})
  const sales=[],weaving=[],company=[],netWork=[],quotes=[]
  let proof=false,book=false
  async function reopen(){
    const sealed=await Promise.all(accounts.map((_,i)=>state(i)))
    await stop();game=await openPackagedGame({storage,first:false})
    for(const [i,c] of accounts.entries()){
      pages[i]=await openCaptainMap(browser,()=>game,c,Boolean(i),errors)
      assert.deepEqual(await state(i),sealed[i])
    }
  }
  async function commit(page,activate){
    const [response]=await Promise.all([page.waitForResponse(r=>new URL(r.url()).pathname==='/orders'&&r.request().method()==='POST'),activate()])
    assert.ok(response.ok(),await response.text())
  }
  async function station(p,id,tide){
    await p.bringToFront();await p.locator('#deck-refresh').press('Enter')
    await p.locator('#deck-age').getByText('Tide '+tide,{exact:true}).waitFor()
    if(!await p.locator('#deck-march').isVisible())await p.locator('#region-index').press('Enter')
    await p.locator('#deck-march').press('Enter')
    const desk=p.locator('#march-slip'),title=p.locator('#deck-name')
    if(await title.innerText()!==id)await desk.getByRole('button',{name:'Visit '+id,exact:true}).press('Enter')
    await title.getByText(id,{exact:true}).waitFor()
    return desk
  }
  try{
    await enter(0)
    for(let t=4;t<30;t++){
      if(t===join)await enter(1)
      const v=await state(0),a=v.interregions,own=a.own,m=a.regions[0]
      assert.equal(v.tide,t)
      if(choice&&t===17){
        const p=pages[0]
        await p.locator('#deck-refresh').press('Enter')
        await p.locator('#deck-age').getByText('Tide 17',{exact:true}).waitFor()
        if(!await p.locator('#deck-march').isVisible())await p.locator('#region-index').press('Enter')
        await p.locator('#deck-march').press('Enter')
        await p.locator('#march-slip').getByRole('button',{name:'Follow salt relay'}).press('Enter')
      }
      if(choice&&t===18){
        const result=await compareInvestment(choice,{pages,state,file,station,commit,game,capture,reopen})
        assert.deepEqual(errors,[])
        return result
      }
      if(t===4)await file(0,v,{type:'winter-run',region:'white',source:'frost',course:'pans'})
      else if(!own.cargo&&m.supply.fennec){
        const cmd={type:'regional-load',region:'ochre',source:'fennec',course:'ridge'}
        if(join===12&&!book&&own.credit>=7){
          const p=pages[0],desk=await station(p,'Fennec Pans',t)
          await desk.getByRole('button',{name:/^Ridge road/}).press('Enter')
          const button=desk.locator('.march-file')
          if(!(await button.getAttribute('aria-label'))?.startsWith('Confirm'))await button.press('Enter')
          const terms=await button.innerText()
          console.log('REVIEW',t,terms.replaceAll('\n',' / '),'balance',own.credit,'bid',m.price)
          if(!baseline)assert.match(terms,/room for 3 credits/i)
          if(capture){await mkdir(out,{recursive:true});await p.screenshot({path:path.join(out,'review.png')})}
          assert.equal((await state(0)).me.order,null)
          await commit(p,()=>button.press('Enter'))
          assert.deepEqual((await state(0)).me.order,cmd)
          book=true
        }else await file(0,v,cmd)
        quotes.push([t,m.price,m.courses.ridge.tide,own.credit])
      }
      if(accounts[1]){
        const v=await state(1),j=v.interregions.jungle,own=v.interregions.own
        if(!own.cargo){
          const cmd=own.braid?{type:'braid-ship',region:'rainward',course:j.seine==='open'?'seine':'meander'}:{type:'braid',region:'rainward',pattern:'quick',site:'loom'}
          if(bookingTerms(v,cmd)?.available){
            if(t===join){
              const phone=pages[1],desk=phone.locator('#jungle-slip'),other=await state(0)
              if(!await phone.locator('#deck-jungle').isVisible())await phone.locator('#region-index').tap()
              await phone.locator('#deck-jungle').tap()
              await desk.getByRole('button',{name:/^Commission/}).first().tap()
              assert.equal((await state(1)).me.order,null)
              await commit(phone,()=>desk.locator('.booking-confirm').tap())
              assert.deepEqual((await state(1)).me.order,cmd)
              assert.deepEqual(await state(0),other)
            }else await file(1,v,cmd)
          }
        }
      }
      if(t===13)await reopen()
      // Only the deadline in this disposable D1 changes. The two ordinary reads settle it.
      await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-100).run()
      const views=await Promise.all(accounts.map((_,i)=>state(i))),next=views[0],s=next.interregions
      assert.equal(next.tide,t+1)
      if(views[1]){
        assert.deepEqual(views[1].interregions.regions[0].supply,s.regions[0].supply)
        const receipt=views[1].interregions.own.reedReceipt
        if(receipt?.tide===t+1&&receipt.result==='delivered')weaving.push([receipt.tide,receipt.course,receipt.amount??2*receipt.coils])
      }
      if(s.fishery.companyRun)company.push([t+1,s.fishery.companyRun.at,s.fishery.companyRun.delivered??null])
      if(s.winter.extraCatch!==(netWork.at(-1)?.[1]??0))netWork.push([t+1,s.winter.extraCatch])
      if(t+1===9){
        assert.equal(s.winter.panLift.landings,1)
        assert.equal(s.own.winterReceipt.result,'delivered')
        assert.equal(s.own.winterReceipt.amount,2)
      }
      const r=s.own.receipt
      if(r?.result==='sold'&&r.tide===t+1){
        sales.push([r.tide,r.price,r.amount])
        if(book&&!proof&&r.price>r.amount){
          const p=pages[0],desk=await station(p,'Galehaven Smokehouse',t+1),msg=await desk.locator('.march-moving').innerText()
          console.log('RECEIPT',msg)
          if(!baseline)assert.match(msg,new RegExp('Bid '+r.price+'.*paid '+r.amount+'.*account limit','i'))
          if(capture)await p.screenshot({path:path.join(out,'receipt.png')})
          proof=true
        }
      }
      assert.deepEqual(await state(0),next)
    }
    assert.ok(company.some(r=>r[2])&&weaving.some(r=>r[1]==='seine')&&weaving.some(r=>r[1]==='meander')&&sales.length>=4&&netWork.length)
    assert.ok(join!==12||proof);assert.deepEqual(errors,[])
    console.log('CAMPAIGN',JSON.stringify({join,sales,weaving,npcDeliveries:company.filter(r=>r[2]).map(r=>r[0]),netWork,quotes}))
    return {sales,weaving}
  }finally{await stop()}
}
try{
  browser=await chromium.launch({executablePath:chrome,headless:true})
  if(process.argv.includes('--reinvest')){
    const save=await campaign(12,'save'),build=await campaign(12,'build')
    assert.deepEqual([save.sale.tide,save.sale.bid,save.sale.paid],[21,4,3])
    assert.deepEqual([build.sale.tide,build.sale.bid,build.sale.paid],[22,1,1])
    assert.deepEqual(save.closing,{credit:8,stores:6,racks:5})
    assert.deepEqual(build.closing,{credit:5,stores:6,racks:6})
  }else{
    const early=await campaign(4),late=await campaign(12)
    assert.deepEqual(early.sales,[[12,5,5],[18,1,1],[21,5,5],[26,2,2],[29,3,3]])
    assert.deepEqual(late.sales,[[12,5,5],[18,4,4],[21,4,3],[26,4,2],[29,4,2]])
    assert.deepEqual(early.weaving[0],[8,'seine',1])
    assert.deepEqual(late.weaving[0],[16,'seine',1])
  }
}finally{await browser?.close();await rm(tmp,{recursive:true,force:true,maxRetries:4,retryDelay:120})}

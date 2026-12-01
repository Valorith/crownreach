import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {readFile,readdir} from 'node:fs/promises'
import {Miniflare} from 'miniflare'
import {restoreTerminal} from './restore.mjs'
import {brief,advance} from './model.mjs'
import {chromium,request} from 'playwright-core'

const mode=process.argv[2]
if(!process.stdin.isTTY)throw Error('Use the hidden-input fixture runner.')
process.stdin.setRawMode(true);process.stdin.setEncoding('utf8');process.stdin.resume()
console.log('Ready for private fixture input (hidden).')
const input=await new Promise(resolve=>{
  let value=''
  const take=chunk=>{value+=chunk;if(/[\r\n]/.test(value)){process.stdin.off('data',take);process.stdin.pause();process.stdin.setRawMode(false);resolve(JSON.parse(value.trim()))}}
  process.stdin.on('data',take)
})
const {url,bearer,seats,permit}=input
if(url!=='https://soundings-clock-trial.rgagnier06.chatgpt.site')throw Error('Only the dedicated private trial origin is supported.')
const gate={'OAI-Sites-Authorization':'Bearer '+bearer}
const open=await request.newContext()
let browser
try{
  if(mode==='restore'){
    const headers={...gate,cookie:'cr_trial='+seats[0],origin:url}
    const recovery=await open.post(url+'/fixture/recovery',{headers:{...headers,'X-Recovery-Coauthor':seats[1]},maxRedirects:0})
    if(!recovery.ok())throw Error('Recovery HTTP '+recovery.status())
    const backup=await recovery.json()
    const mf=new Miniflare({modules:true,script:'export default {fetch(){return new Response(null)}}',d1Databases:['RESTORED']})
    try{
      const db=await mf.getD1Database('RESTORED'),dir=new URL('./drizzle/',import.meta.url)
      const sql=await readFile(new URL((await readdir(dir)).find(s=>s.endsWith('.sql')),dir),'utf8')
      await db.batch(sql.split('--> statement-breakpoint').map(q=>db.prepare(q.trim())))
      const restored=await restoreTerminal(db,backup),row=await db.prepare('SELECT document FROM fixture_clock').first()
      assert.equal(row.document,backup.document)
      const doc=JSON.parse(row.document)
      for(let i=0;i<2;i++){
        const live=await open.get(url+'/fixture/brief',{headers:{...gate,cookie:'cr_trial='+seats[i]},maxRedirects:0})
        assert.equal(live.status(),200);assert.deepEqual(brief(doc,i),await live.json())
      }
      assert.equal(advance(doc,'scheduled',Date.now()).replayed,true)
      await assert.rejects(restoreTerminal(db,backup))
      console.log(JSON.stringify({mode,...restored,matchingPrivateBriefings:2,overwriteRefused:true,scheduledReplayed:true}))
    }finally{await mf.dispose()}
  }else if(mode==='late-post'){
    const headers={...gate,cookie:'cr_trial='+seats[0],origin:url}
    const read=async()=>(await open.get(url+'/fixture/brief',{headers,maxRedirects:0})).json()
    const before=await read()
    const response=await open.post(url+'/fixture/order',{headers,data:{tide:before.tide,order:null},maxRedirects:0})
    const after=await read()
    assert.equal(response.status(),409);assert.deepEqual(after.order,before.order)
    console.log(JSON.stringify({mode,http:response.status(),tide:after.tide,deadline:after.deadline,book:after.order?.course??null,profilesOpened:0}))
  }else if(['preflight','scheduled','catchup','finish','retry'].includes(mode)){
    const r=await open.post(url+'/clock/'+mode,{headers:{...gate,'X-Fixture-Permit':permit},maxRedirects:0})
    if(!r.ok())throw Error('Clock HTTP '+r.status())
    const j=await r.json();console.log(JSON.stringify({status:r.status(),action:j.action,start:j.start,end:j.end,ticks:j.ticks,at:j.at,replayed:j.replayed,behind:j.behind}))
  }else{
    const exe=process.env.CHROME_PATH||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync)
    browser=await chromium.launch({executablePath:exe,headless:true})
    const views=[]
    for(let i=0;i<2;i++){
      const c=await browser.newContext({serviceWorkers:'block'})
      try{
        await c.addCookies([{name:'cr_trial',value:seats[i],url,secure:true,httpOnly:true,sameSite:'Strict'}])
        await c.route('**/*',async route=>{
          try{
          if(new URL(route.request().url()).origin!==url)return await route.abort()
          // Pass native service access only to the fixture origin. Never follow redirects with the credential.
          const reply=await route.fetch({headers:{...await route.request().allHeaders(),...gate},maxRedirects:0})
          if(reply.status()>=300 && reply.status()<400)return await route.abort()
          await route.fulfill({response:reply})
          }catch{await route.abort().catch(()=>{})}
        })
        if(mode==='file'){
          const start=await c.request.post(url+'/fixture/start',{headers:{...gate,origin:url},maxRedirects:0})
          if(!start.ok())throw Error('Fixture enrolment HTTP '+start.status())
        }
        const page=await c.newPage()
        await page.goto(url);await page.locator('#desk:visible').waitFor({timeout:10000})
        const brief=async()=>{const response=await c.request.get(url+'/fixture/brief',{headers:gate,maxRedirects:0});assert.equal(response.status(),200);return response.json()}
        let v=await brief();assert.equal(v.name,['Wren Packet','Ibis Packet'][i])
        if(mode==='file' && !v.order){
          const q=v.quotes.find(q=>q.port===(i?65:108)&&q.course===(i?'sheltered':'outside'))
          await page.locator('#book').selectOption(JSON.stringify({type:'packet',from:q.from,course:q.course,call:q.call}))
          await page.locator('#file').click();await page.getByText(/Sealed for tide/).waitFor({timeout:8000})
          await page.reload();await page.getByText(/Sealed for tide/).waitFor({timeout:8000})
          v=await brief();assert.equal(v.order.call,q.call)
        }else if(mode==='late' && !i){
          const r=await c.request.post(url+'/fixture/order',{headers:{...gate,origin:url},data:{tide:v.tide,order:null},maxRedirects:0})
          assert.equal(r.status(),409);assert.deepEqual((await brief()).order,v.order)
        }else if(mode==='verify'){
          assert.equal(v.tide,8);assert.equal(v.seals,2);assert.equal(v.receipt.tide,i?8:7);assert.equal(v.receipt.result,'delivered')
          await page.getByText(/delivered.*2 seals/).waitFor()
        }
        views.push({kingdom:v.name,tide:v.tide,deadline:v.deadline,filed:v.order?.course??null,receiptTide:v.receipt?.tide,result:v.receipt?.result,seals:v.seals,stores:v.stores})
      }finally{await c.unrouteAll({behavior:'wait'});await c.close()}
    }
    console.log(JSON.stringify({mode,profilesClosed:views.length,views}))
  }
}catch(e){console.error('Fixture operation failed: '+String(e.message).split('\n')[0].slice(0,160));process.exitCode=1}
finally{await browser?.close();await open.dispose()}

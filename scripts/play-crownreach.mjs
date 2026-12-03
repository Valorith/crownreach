import {existsSync} from 'node:fs'
import {createInterface} from 'node:readline'
import {rehearseFirstVoyage} from '../tests/fixtures/kit-first-voyage.mjs'
import {chromium} from 'playwright-core'
import {openPackagedGame,playOrigin} from '../tests/fixtures/playtest-worker.mjs'
import {createReliefCoast} from '../world/engine.mjs'
import {initialize} from '../world/preview/sea.mjs'

const executablePath=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p=>p&&existsSync(p))
if(!executablePath)throw Error('This playtest needs an installed Chrome or Edge browser.')
const smoke=process.argv.includes('--smoke')
let game,browser,lines,second,ending=false
const finished=Promise.withResolvers()
async function openCaptain(name){
  const ctx=await browser.newContext({viewport:smoke?{width:1180,height:740}:null,serviceWorkers:'block'})
  const session=await game.captain(name),at=session.indexOf('=')
  await ctx.addCookies([{name:session.slice(0,at),value:session.slice(at+1),url:playOrigin,httpOnly:true,secure:true,sameSite:'Lax'}])
  await ctx.route('**/*',async route=>{
    const req=route.request(),url=new URL(req.url())
    if(url.origin!==playOrigin)return route.abort()
    try{
      const result=await game.dispatch(url.pathname+url.search,{method:req.method(),headers:await req.allHeaders(),body:req.postDataBuffer()??undefined})
      const headers=Object.fromEntries(result.headers)
      delete headers['content-encoding'];delete headers['content-length']
      await route.fulfill({status:result.status,headers,body:Buffer.from(await result.arrayBuffer())})
    }catch(error){if(!ending&&!page.isClosed()){console.error('The chart request could not finish:',error.message);await route.abort().catch(()=>{})}}
  })
  const page=await ctx.newPage()
  page.on('close',()=>{if(!browser.contexts().some(c=>c.pages().some(p=>!p.isClosed())))finished.resolve()})
  await page.goto(playOrigin+'/')
  await page.locator('.bridge-ready').waitFor()
  return page
}
try{
  game=await openPackagedGame()
  const coast=createReliefCoast(Date.now())
  coast.tideLength=45000;coast.due=Date.now()+coast.tideLength
  await initialize(game.coast,coast)
  browser=await chromium.launch({executablePath,headless:smoke,args:['--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
  browser.on('disconnected',()=>finished.resolve())
  const first=await openCaptain('North')
  console.log('Your map is open. Choose a charter to begin. Tides last 45 seconds.')
  console.log('To play a second captain, type 2 and press Enter here.')
  console.log('To finish and discard this world, press Enter here or close all playtest windows.')
  if(smoke){
    if(process.env.CROWNREACH_STARTING_VIEW){
      await first.locator('#deck-found').waitFor()
      await first.screenshot({path:process.env.CROWNREACH_STARTING_VIEW})
    }
    const other=await openCaptain('South')
    for(const [page,name] of [[first,'North Quay'],[other,'South Quay']]){
      await page.locator('#deck-found').click();await page.locator('#deck-charter-name').fill(name)
      await page.locator('#deck-merchant').check();await page.locator('#deck-founder button[type=submit]').click()
      await page.locator('#deck-place').getByText(name).waitFor()
    }
    await first.reload();await first.locator('#deck-place').getByText('North Quay').waitFor()
    await rehearseFirstVoyage(first,other)
    await other.close();await first.close()
  }else{
    lines=createInterface({input:process.stdin,output:process.stdout})
    lines.on('line',answer=>{
      if(answer.trim()==='2'){
        second??=openCaptain('South').then(p=>{console.log('The second captain is ready.');p.on('close',()=>{second=undefined});return p}).catch(error=>{second=undefined;console.error(error.message)})
        return
      }
      if(!answer.trim())finished.resolve()
    })
    lines.once('close',()=>finished.resolve());lines.once('SIGINT',()=>finished.resolve())
  }
  await finished.promise
}finally{
  ending=true;lines?.close()
  try{await browser?.close()}finally{await game?.close()}
}
console.log('Playtest ended. The disposable coast is closed.')

import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import {openPackagedGame,playOrigin} from './fixtures/playtest-worker.mjs'
import {openMapInContext} from './fixtures/captain-map.mjs'

const game=await openPackagedGame(),contexts=[],errors=[]
let browser
try{
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe'})
  const clients=[]
  const read=async(cookie,path='/state',body)=>{
    const response=await game.dispatch(path,{method:body?'POST':'GET',headers:{cookie,origin:playOrigin,'content-type':'application/json'},body:body&&JSON.stringify(body)})
    assert.ok(response.ok,await response.clone().text());return response.json()
  }
  async function advance(){
    await game.coast.prepare("UPDATE preview_sea SET state=json_set(state,'$.due',?) WHERE id=1").bind(Date.now()-100).run()
    await read(clients[0].cookie)
    for(const {page,input} of clients){
      const response=page.waitForResponse(r=>new URL(r.url()).pathname==='/state')
      await input(page.locator('#deck-refresh'))
      const v=await(await response).json()
      await page.locator('#deck-age').getByText('Tide '+v.tide,{exact:true}).waitFor()
    }
  }
  for(const [i,site] of ['Crownleaf Loomhouse','Sedge House'].entries()){
    if(i)await advance()
    const phone=Boolean(i),cookie=await game.captain(phone?'Late':'Early')
    await read(cookie,'/found',{name:phone?'Late':'Early',path:'merchant',mooring:i?0:4})
    const ctx=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1120,height:760},hasTouch:phone,reducedMotion:'reduce'})
    contexts.push(ctx)
    const page=await openMapInContext(ctx,()=>game,cookie,errors),yard=page.locator('#jungle-slip')
    const input=b=>phone?b.tap():b.press('Enter')
    const posts=[]
    page.on('request',r=>{if(r.method()==='POST')posts.push(new URL(r.url()).pathname)})
    if(!await page.locator('#deck-jungle').isVisible())await input(page.locator('#region-index'))
    await input(page.locator('#deck-jungle'));await input(yard.getByRole('button',{name:'Visit '+site}))
    clients.push({page,input,yard,cookie,posts,site})
  }
  async function book({input,yard}){
    await input(yard.locator('.reed-file'));await input(yard.locator('.booking-confirm'))
    await yard.getByText('Withdraw order',{exact:true}).waitFor()
  }
  for(const c of clients)await book(c)
  await advance()
  const keys=['meander','seine']
  for(const [i,c] of clients.entries()){
    const {page,yard,input}=c,options=yard.locator('.jungle-choices')
    const buttons=keys.map(key=>options.locator('[data-key='+key+']'))
    await buttons[1].waitFor()
    const labels=await Promise.all(buttons.map(b=>b.getAttribute('aria-label')))
    assert.match(labels[0],/Alder Rope Stage, estimated arrival tide 9, 1 ferry hawser · \+2 credits on delivery/)
    assert.match(labels[1],/Marsh Net Loft, estimated arrival tide 9, 1 fishing net · \+1 credit on delivery/)
    const [left,right]=await Promise.all(buttons.map(b=>b.boundingBox()))
    assert.ok(Math.abs(left.y-right.y)<1&&right.x>=left.x+left.width&&right.x+right.width<=page.viewportSize().width)
    assert.ok(left.height>=44&&right.height>=44)
    assert.match(await options.locator('[data-key=chute]').innerText(),/Flood chute · T8/)
    if(i){
      await mkdir('outputs/relay-offers',{recursive:true})
      await page.screenshot({path:'outputs/relay-offers/sedge-before-dispatch-390.png'})
    }
    await input(page.locator('#deck-view'));await page.locator('#paper-chart').waitFor()
    assert.deepEqual(await Promise.all(buttons.map(b=>b.getAttribute('aria-label'))),labels)
    await input(buttons[1-i]);await input(yard.locator('.reed-file'))
    await input(yard.locator('.booking-back'));await input(page.locator('#deck-view'))
    assert.deepEqual(c.posts,['/orders']);assert.equal((await read(c.cookie)).me.order,null)
    const other=clients[1-i],before=(await read(other.cookie)).interregions
    await input(buttons[i]);await book(c)
    assert.deepEqual((await read(other.cookie)).interregions,before,'A sealed booking changed the rival view')
    assert.equal((await read(c.cookie)).me.order.course,keys[i])
    if(i===0)assert.equal((await read(clients[1].cookie)).me.order,null)
    console.log(c.site,labels,Math.round(left.width)+'×'+Math.round(left.height))
  }
  for(const tide of [7,8,9]){
    await advance()
    for(const [i,c] of clients.entries()){
      const v=await read(c.cookie),a=v.interregions
      assert.equal(v.tide,tide)
      if(tide<9){assert.equal(a.own.cargo.course,keys[i]);assert.equal(a.own.cargo.at,tide===8?'bend':i?'plait':'loom')}
      else{
        assert.equal(a.own.cargo,null);assert.equal(a.own.credit,i?1:2)
        assert.equal(a.jungle.rack,1);assert.equal(a.jungle.seine,'drying')
        assert.deepEqual(c.posts,['/orders','/orders'])
      }
    }
  }
  // A double lay is valid cargo for Alder but cannot fit on the single Marsh frame.
  const late=clients[1]
  await late.input(late.yard.getByRole('button',{name:'Visit Sedge House'}))
  await late.input(late.yard.locator('.jungle-choices [data-key=double]'))
  await book(late);await advance()
  let nextLay=await read(late.cookie)
  assert.equal(nextLay.interregions.own.braid.coils,2)
  while(nextLay.tide+1<nextLay.interregions.own.braid.ready){
    await advance();nextLay=await read(late.cookie)
  }
  const net=late.yard.locator('.jungle-choices [data-key=seine]')
  assert.match(await net.innerText(),/Single coil only/)
  assert.doesNotMatch(await net.innerText(),/credit|est\. T/)
  await late.input(net)
  assert.ok(await late.yard.locator('.reed-file').isDisabled())
  assert.doesNotMatch(await late.yard.locator('.reed-file').innerText(),/credit/)
  assert.doesNotMatch(await late.yard.locator('.reed-terms').innerText(),/Marsh T/)
  assert.equal((await read(late.cookie)).me.order,null)
  assert.deepEqual(late.posts,['/orders','/orders','/orders'])
  assert.deepEqual(errors,[])
  console.log('T6 offers → T8 Bend → T9 public hawser and drying seine. One commission and one dispatch per captain.')
}finally{
  for(const ctx of contexts)await ctx.close()
  await browser?.close();await game.close()
}

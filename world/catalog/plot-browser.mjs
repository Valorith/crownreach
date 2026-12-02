import assert from 'node:assert/strict'
import path from 'node:path'

// Both campaigns use the same canonical coast, arrivals, policies and tide dates.
export async function plotRehearsal({pages:[crown,entrant],open,stop,url,timeAt,out}){
  const read=async p=>(await(await p.context().request.get(url()+'/state')).json())
  async function found(p,name,kind){
    await p.goto(url());await p.locator('.bridge-ready').waitFor()
    await p.locator('#deck-found').click();await p.locator('#deck-charter-name').fill(name)
    await p.locator('#deck-'+kind).check();await p.locator('#deck-founder button[type=submit]').click()
    await p.locator('#footing-choices button').first().waitFor()
  }
  async function move(p,to,effort,policy){
    await p.locator('#deck-ledger').click()
    if(!await p.locator('#target').isVisible()&&await p.locator('#packet-mode').isVisible())await p.locator('#packet-mode').click()
    await p.locator('#target').selectOption(to==null?'':String(to));await p.locator('#policy').selectOption(policy)
    if(to!=null)await p.locator('#effort').selectOption(String(effort))
    const response=p.waitForResponse(r=>new URL(r.url()).pathname==='/orders'&&r.request().method()==='POST')
    await p.locator('#send').click();assert.equal((await response).status(),200)
    await p.locator('#back-bridge').click()
  }
  async function go(tide,visitors){
    const before=await read(crown);timeAt(before.due+30000*(tide-before.tide-1)+1)
    for(const p of visitors){
      await p.locator('#deck-refresh').click();await p.locator('#deck-age').getByText('Tide '+tide,{exact:true}).waitFor()
    }
  }
  const plan=crown.locator('#estate-granary'),menu=plan.getByRole('combobox'),canvas=crown.locator('#coast-canvas')
  async function survey(){await crown.locator('#deck-nav').click();await crown.locator('#granary-survey').press('Enter')}
  const results=[]
  for(const tile of [0,24]){
    const name=tile?'downs':'first'
    if(tile){await stop();await open(name)}
    await crown.setViewportSize({width:tile?390:1040,height:tile?844:720})
    await found(crown,'Hearth Surveyors','crown')
    await move(crown,24,1,'harvest');await go(5,[crown])
    await found(entrant,'Bend Crown','merchant')
    await move(entrant,35,1,'harvest');await survey()
    assert.deepEqual(await menu.locator('option').evaluateAll(options=>options.map(o=>Number(o.value)).sort((a,b)=>a-b)),[0,24,36])
    await menu.selectOption('24');await crown.locator('canvas[data-granary-plot="24"]').waitFor()
    await menu.selectOption(String(tile));await crown.locator('canvas[data-granary-plot="'+tile+'"]').waitFor()
    const before=await read(crown);assert.equal(before.me.order,null);const opponent=await read(entrant)
    await crown.locator('#deck-plus').click();await crown.screenshot({path:path.join(out,tile?'downs-survey.png':'hearth-survey.png')})
    const file=plan.getByRole('button',{name:'Build · 5 stores'})
    if(tile)await file.tap();else await file.press('Enter')
    await plan.getByRole('button',{name:'Withdraw granary charter'}).waitFor()
    const filed=await read(crown);assert.equal(filed.me.order.tile,tile);assert.equal(filed.me.stores,before.me.stores);assert.deepEqual(await read(entrant),opponent)
    for(const p of [crown,entrant])await p.goto('about:blank')
    await stop();await open(name)
    assert.equal((await read(crown)).me.order.tile,tile);assert.equal((await read(crown)).houses.sites.length,0)
    for(const p of [crown,entrant]){await p.goto(url());await p.locator('.bridge-ready').waitFor()}
    await go(6,[crown,entrant])
    const built=await read(crown);assert.equal(built.me.buildNotice.cost,5);assert.equal(built.houses.sites[0].tile,tile)
    assert.equal((await read(entrant)).houses.sites[0].stock,undefined)
    await survey();assert.equal(await canvas.getAttribute('data-granary-plot'),null)
    await crown.locator('#deck-plus').click();await crown.screenshot({path:path.join(out,tile?'downs-granary.png':'hearth-granary.png')})
    await go(7,[crown,entrant]);await move(entrant,36,3,'shelter');await go(8,[crown,entrant])
    await move(entrant,null,1,'harvest');await go(15,[crown,entrant])
    const final=await read(crown),late=await read(entrant),house=final.houses.sites[0]
    assert.equal(final.owners[36],late.me.seat);assert.equal(house.keeper,final.me.seat)
    assert.equal(house.stock,tile?0:1);assert.ok(late.routes.length>0)
    const service=final.journal.at(-1).events.filter(e=>e.kind==='grain-issued'&&e.houseTile===tile)
    assert.equal(service.length,tile?1:0);if(tile)assert.equal(service[0].seat,late.me.seat)
    assert.ok(late.houses.quotes.some(q=>q.tile===36&&q.cost<=late.me.stores))
    await entrant.locator('#deck-nav').click();await entrant.locator('#granary-survey').press('Enter')
    const local=entrant.locator('#estate-granary')
    await local.getByRole('combobox').selectOption('36')
    await local.getByRole('button',{name:'Build · 5 stores'}).press('Enter')
    await local.getByRole('button',{name:'Withdraw granary charter'}).waitFor()
    await go(16,[entrant]);const next=await read(entrant)
    assert.equal(next.houses.sites.find(h=>h.tile===36)?.keeper,late.me.seat)
    assert.equal(next.houses.sites.find(h=>h.tile===tile)?.keeper,final.me.seat)
    results.push({tile,stock:house.stock,seals:final.me.seals,lateOptions:late.routes.length,entrantBuilt:36})
    for(const p of [crown,entrant])await p.goto('about:blank')
  }
  assert.equal(results[1].seals,results[0].seals+1);console.log(JSON.stringify(results))
}

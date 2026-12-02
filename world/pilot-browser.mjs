import assert from 'node:assert/strict'
import path from 'node:path'

export async function playPilots({browser,url,advance,output,errors}){
  for(let i=0;i<4;i++){
    const c=await browser.newContext()
    try{await c.request.get(url+'/state');assert.equal((await c.request.post(url+'/found',{headers:{Origin:url},data:{name:'Founder '+i}})).status(),201)}
    finally{await c.close()}
  }
  const guild=await browser.newContext({viewport:{width:1440,height:930}}),courier=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
  try{
    const pages=[]
    for(const [c,name] of [[guild,'Pilot Guild'],[courier,'Reed Courier']]){
      const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(url)
      await p.getByLabel('Kingdom name').fill(name);await p.getByRole('button',{name:'Take a charter'}).click()
      await p.locator('#packet-form:visible').waitFor();pages.push(p)
    }
    const [a,b]=pages
    assert.equal(await a.locator('[id="packet-receipt"]').count(),1)
    assert.equal(await a.locator('#deck-packet-receipt span').count(),2)
    const file=async(p,call,origin)=>{
      await p.locator('#packet-call').selectOption(call);await p.locator('#packet-origin').selectOption(String(origin))
      await p.getByRole('button',{name:/Outer waters/}).click()
      await p.getByRole('button',{name:'File relief sailing'}).click();await p.getByRole('button',{name:'Sailing filed'}).waitFor()
    }
    await file(a,'3.2',108)
    advance(3);await a.reload();await a.locator('#packet-receipt').getByText(/delivered|received the crate/).waitFor()
    advance(21);await a.reload();await b.reload()
    const offer=await a.locator('#pilot-window option').allTextContents()
    assert.ok(offer.includes('Alder crossing · tide 32'))
    await a.getByLabel('Retained crossing').selectOption({label:'Alder crossing · tide 32'})
    await a.locator('#pilot-file').focus();await a.keyboard.press('Enter')
    await a.locator('#filed').getByText(/Pilot retainer filed/).waitFor()
    await file(b,'4.25',65);await b.locator('#refresh').tap()
    assert.match(await b.getByRole('button',{name:/Outer waters/}).innerText(),/Tide 34/)
    advance(1);await a.reload();await b.reload()
    await b.getByRole('link',{name:'Open manifest'}).tap()
    await b.getByText(/Harbour pilots guide Alder crossing on tide 32/).waitFor()
    assert.match(await b.getByRole('button',{name:/Outer waters/}).innerText(),/Tide 33/)
    await a.locator('#pilot-news').getByText(/Alder crossing.*tide 32/).waitFor()
    await a.screenshot({path:path.join(output,'01-pilots-retained.png')})
    await b.screenshot({path:path.join(output,'02-guided-course-phone.png')})
    advance(4);await b.reload();await b.locator('#packet-receipt').getByText(/Tide 33.*received the crate/).waitFor()
    const get=async c=>(await c.request.get(url+'/state')).json()
    assert.equal((await get(courier)).me.pilotPass.tide,32)
    assert.equal((await get(guild)).me.supplied.length,0)
    advance(1)
    console.log('Two landless charters: a keyboard retainer cost 6 stores. The phone captain saw the quoted arrival move from tide 34 to 33, crossed at tide 32, delivered on 33.')
  }finally{await guild.close();await courier.close()}
}

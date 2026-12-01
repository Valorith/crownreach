import assert from 'node:assert/strict'
import path from 'node:path'

export async function playAtlas({browser,url,advance,output,errors}){
  const contexts=[]
  const reverse=process.argv.includes('--reverse')
  const desktop={viewport:{width:1440,height:920}}
  const phone={viewport:{width:390,height:844},hasTouch:true,isMobile:true}
  const use=(el,touch)=>touch?el.tap():el.press('Enter')
  async function open(options){
    const ctx=await browser.newContext(options);contexts.push(ctx)
    const p=await ctx.newPage();p.setDefaultTimeout(6000)
    p.on('pageerror',e=>errors.push(e.message))
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    await p.goto(url);await p.getByRole('heading',{name:'The Pearl Narrows'}).waitFor()
    return p
  }
  const snap=async(p,file)=>{
    await p.locator('#map').evaluate(el=>el.scrollIntoView({block:'start'}))
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    if(!reverse)await p.screenshot({path:path.join(output,file)})
  }
  const frame=async(p,round)=>{
    await p.locator('#refresh').click()
    await p.locator('#clock').getByText(new RegExp('^Tide '+round+' ')).waitFor()
  }
  const measure=async(p,selector,rounds=10)=>{
    const start=performance.now()
    for(let i=0;i<rounds;i++){await p.locator(selector).focus();await p.keyboard.press('Enter')}
    return Math.round((performance.now()-start)/rounds)
  }
  try{
    const merchant=await open({...(reverse?desktop:phone),reducedMotion:'reduce'})
    const selectMerchant=merchant.getByRole('radio',{name:/Free merchant/})
    if(reverse)await selectMerchant.press('Space');else await merchant.getByText('Free merchant',{exact:true}).tap()
    await merchant.getByLabel('Kingdom name').fill('Outer Sound Packets')
    await use(merchant.getByRole('button',{name:'Take a charter'}),!reverse)
    await use(merchant.locator('#bearing-act').filter({hasText:'Plot a sailing'}),!reverse)
    await use(merchant.locator('#bearing-act').filter({hasText:'File sailing'}),!reverse)
    await merchant.locator('#bearing-title').getByText('Filed for tide 5').waitFor()
    const crown=await open(reverse?{...phone,reducedMotion:'reduce'}:desktop)
    await crown.getByLabel('Kingdom name').fill('Hearth Ward')
    await use(crown.getByRole('button',{name:'Take a charter'}),reverse)
    for(const tide of [5,6]){
      for(const text of ['Plot a landing','File landing']){
        const a=crown.locator('#bearing-act').filter({hasText:text})
        await use(a,reverse)
      }
      await crown.locator('#bearing-title').getByText('Filed for tide '+tide).waitFor()
      advance(1);await frame(crown,tide)
    }
    advance(2);await frame(crown,8)
    await crown.getByRole('heading',{name:'Pearl Roads is cut off'}).waitFor()
    const depot=crown.locator('#map [data-id="58"]')
    await use(depot,reverse)
    await depot.focus()
    assert.match(await crown.locator('#tile-reading').innerText(),/depot/i)
    const chart=crown.locator('#map')
    const tile=id=>chart.locator('[data-id="'+id+'"]')
    assert.equal(await chart.locator('.tile[role=button]').count(),120)
    assert.match(await depot.getAttribute('aria-label'),/cut off.*hostile reach from tide 9/)
    assert.match(await tile(52).getAttribute('aria-label'),/raided on tide 8/)
    assert.match(await tile(0).getAttribute('aria-label'),/protected capital/)
    assert.match(await tile(36).getAttribute('aria-label'),/supplied/)
    const harbours=await chart.locator('.parcel-engraving use[href^="#engraved-port-"]').evaluateAll(els=>els.map(e=>e.getAttribute('href')))
    assert.equal(new Set(harbours).size,6)
    assert.equal(await chart.locator('use[href="#protected-escutcheon"]').count(),6)
    assert.equal(await chart.locator('[data-id="58"] + g use[href="#parted-cord"]').count(),1)
    assert.equal(await chart.locator('[data-id="52"] + g use[href="#crossed-oars"]').count(),1)
    await crown.keyboard.press('ArrowRight')
    assert.equal(await crown.locator(':focus').getAttribute('data-id'),'59')
    await crown.keyboard.press('ArrowLeft')
    assert.equal(await crown.locator(':focus').getAttribute('data-id'),'58')
    const crownNodes=await crown.locator('#map *').count()
    const interaction=await measure(crown,'#scope')
    await snap(crown,'01-pearl-roads-blockade.png')
    advance(20);advance(20);await frame(merchant,48)
    const manifest=merchant.locator('#packet-call')
    await manifest.selectOption('3.45');await merchant.locator('#packet-origin').selectOption('36')
    const outer=merchant.getByRole('button',{name:/Outer waters/}),inside=merchant.getByRole('button',{name:/Inside passage/})
    await use(outer,!reverse)
    assert.match(await outer.innerText(),/Tide 53/);assert.match(await inside.innerText(),/Tide 52/)
    const seal=merchant.locator('.swell-seal')
    const forecast=await (await merchant.request.get(url+'/state')).json()
    const heldLeg=forecast.relief.quotes.find(q=>q.call==='3.45' && q.from===36 && q.course==='outside')?.legs.find(l=>l.wait)
    assert.ok(heldLeg)
    assert.equal(await seal.getAttribute('data-port'),String(heldLeg.from))
    assert.equal(await seal.getAttribute('data-wait'),String(heldLeg.wait))
    assert.match(await seal.textContent(),/Outer SoundHold T51–52/)
    assert.match(await merchant.locator('#packet-weather').innerText(),/Outer Sound holds 2 tides/)
    const motion=()=>seal.locator('.swell-breaker,.swell-recede path').evaluateAll(els=>els.map(e=>{
      const s=getComputedStyle(e);return [s.animationName,s.animationDuration,s.animationIterationCount]
    }))
    assert.ok((await motion()).every(([n])=>n==='none'))
    await snap(merchant,'02-outer-sound-forecast-phone.png')
    const freightNodes=await merchant.locator('#map *').count()
    await merchant.emulateMedia({reducedMotion:'no-preference'})
    await use(inside,!reverse);await use(outer,!reverse)
    const active=await motion()
    assert.deepEqual(active.map(s=>s[0]),['crossing-crest','crossing-backwash'])
    assert.ok(active.every(([,duration,count])=>duration==='1.45s' && count==='2'))
    await use(outer,!reverse)
    assert.ok((await motion()).every(([n])=>n==='none'))
    await merchant.emulateMedia({reducedMotion:'reduce'})
    await use(inside,!reverse)
    assert.match(await seal.textContent(),/Outer SoundBypass T51–52/)
    assert.match(await merchant.locator('#packet-weather').innerText(),/other course waits 2 tides/)
    assert.ok((await motion()).every(([n])=>n==='none'))
    await use(merchant.getByRole('button',{name:'File relief sailing'}),!reverse)
    await merchant.getByRole('button',{name:'Sailing filed'}).waitFor()
    advance(4);await frame(merchant,52)
    await merchant.locator('#packet-receipt').getByText(/Tide 52.*received the crate/).waitFor()
    console.log('Tide 8 cut depot; tide 48 Outer Sound arrives 53, inside arrives 52; actual sheltered delivery tide 52. Map nodes crown/freight:',crownNodes,freightNodes,'mean crown focus+scope roundtrip ms:',interaction)
    return 52
  }finally{for(const c of contexts)await c.close()}
}

import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'

const output='outputs/viewport-desks'

export async function checkDesks(page,touch){
  mkdirSync(output,{recursive:true})
  const writes=[]
  page.on('request',request=>{if(request.method()==='POST')writes.push(request.url())})
  const click=async locator=>touch?locator.tap():locator.click()
  const rail=page.getByRole('navigation',{name:"Captain's tools"})
  const drawer=page.getByRole('dialog')
  const scroll=page.locator('.desk-pages')
  const sizes=touch?[[390,640],[360,568],[667,320]]:[[1100,750]]
  const focused=locator=>locator.evaluate(node=>node===document.activeElement)
  const inBounds=()=>page.evaluate(()=>{
    const root=document.scrollingElement
    return [root.scrollWidth-innerWidth,root.scrollHeight-innerHeight,scrollX,scrollY]
  })
  for(const [width,height] of sizes){
    await page.setViewportSize({width,height})
    // Select an actual named place, then carry its identity through both presentations.
    await click(page.locator('#deck-view'))
    const index=page.locator('#paper-chart select')
    await index.selectOption('market')
    await click(page.locator('#deck-view'))
    const selected=await page.locator('#deck-name').textContent()
    for(const flat of [false,true]){
      if(flat)await click(page.locator('#deck-view'))
      const place=await page.locator('#deck-name').textContent()
      assert.equal(place,selected)
      if(flat)assert.equal(await index.inputValue(),'market')
      const checked=new Set()
      for(const [name,expected] of [['Orders','#orders'],['Chart table','#map'],['Logbook','#register'],['Account','.account-exit']]){
        const trigger=rail.getByRole('button',{name,exact:true})
        if(touch)await trigger.tap()
        else{await trigger.focus();await page.keyboard.press('Enter')}
        assert.equal(await drawer.getAttribute('aria-labelledby'),'desk-title')
        assert.ok(await drawer.locator(expected).isVisible(),name)
        assert.ok(await focused(page.locator('#desk-title')))
        assert.equal(await page.locator('a[href="/catalog"]').count(),0)
        assert.deepEqual(await inBounds(),[0,0,0,0])
        const controls=drawer.locator('button:visible,select:visible,input:visible,summary:visible,a[href]:visible')
        for(const control of await controls.all()){
          if(!await control.isEnabled())continue
          await control.focus()
          assert.ok(await focused(control))
          const box=await control.boundingBox()
          assert.ok(box.y+box.height>0 && box.y<height && box.x>=-1 && box.x+box.width<=width+1,'reachable '+(await control.getAttribute('id')??name)+' '+JSON.stringify(box))
          checked.add(await control.getAttribute('id')||await control.textContent())
        }
        await scroll.evaluate(el=>el.scrollTo(0,el.scrollHeight))
        if(name==='Chart table')assert.ok(await scroll.evaluate(el=>el.scrollTop>0))
        await page.mouse.wheel(0,1500)
        assert.deepEqual(await inBounds(),[0,0,0,0])
        if(name==='Chart table' && !flat){
          // The coast, storehouse and relief maps have different forms and jump links.
          for(const [mode,destination] of [['works-mode','works-desk'],['packet-mode','packet-desk']]){
            const button=page.locator('#'+mode)
            if(await button.isVisible()){
              await click(button)
              const link=drawer.locator('a[href="#'+destination+'"]:visible').first()
              if(await link.count()){
                await click(link)
                assert.ok(await page.locator('#'+destination).isVisible())
                assert.ok(await focused(page.locator('#'+destination)))
                await page.keyboard.press('Escape')
                await click(trigger)
              }
              await click(button)
            }
          }
        }
        if(!flat && (name==='Orders'&&touch||name==='Chart table'&&!touch)){
          await scroll.evaluate(el=>el.scrollTop=0)
          await page.screenshot({path:output+'/'+width+'-'+name.replace(' ','-')+'.png',animations:'disabled'})
        }
        if(touch)await click(drawer.getByRole('button',{name:'Close panel'}))
        else await page.keyboard.press('Escape')
        assert.equal(await drawer.count(),0)
        assert.ok(await focused(trigger))
        assert.equal(await page.locator('#deck-name').textContent(),place)
      }
      console.log('PASS',width+'x'+height,flat?'chart':'3D',checked.size,'reachable controls, focus restored, document overflow 0x0')
      if(flat)await click(page.locator('#deck-view'))
    }
  }
  // Context loss must also leave the conditional regional ledgers inside the viewport.
  if(!touch){
    await page.locator('#coast-canvas').evaluate(canvas=>canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
    await click(page.locator('#paper-fallback'))
    await click(rail.getByRole('button',{name:'Chart table'}))
    for(const id of ['fishery-ledger','jungle-ledger','winter-ledger','march-ledger']){
      const section=drawer.locator('#'+id)
      assert.ok(await section.isVisible(),id)
      const button=section.locator('button:enabled:visible').first()
      if(await button.count()){await button.focus();assert.ok(await focused(button))}
    }
    assert.deepEqual(await inBounds(),[0,0,0,0])
    await page.keyboard.press('Escape')
    assert.ok(await page.locator('#paper-chart').isVisible())
    console.log('PASS graphics-free chart, four regional ledgers and private fixture register boundary')
  }
  assert.deepEqual(writes,[])
}

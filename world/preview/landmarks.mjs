import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'

export async function explore({pages,read,act,captures,before}){
  const dir='outputs/chart-landmarks'
  if(captures)await mkdir(dir,{recursive:true})
  for(const [i,p] of pages.entries()){
    const started=Date.now()
    await act(i,p.locator('#deck-found'))
    await p.locator('#deck-charter-name').fill(i?'South Compass':'North Compass')
    await p.locator('#deck-merchant').check()
    await act(i,p.locator('#deck-founder button[type=submit]'))
    await p.locator('#footing-choices button').first().waitFor()
    const v=await read(i)
    const view=p.locator('#deck-view'),chart=p.locator('#paper-chart'),index=chart.locator('select')
    await act(i,view)
    if(before){
      const label=chart.locator('.paper-region').filter({hasText:'White Reach'})
      await label.scrollIntoViewIfNeeded()
      const box=await label.boundingBox()
      const x=box.x+box.width/2,y=box.y+box.height/2
      if(i)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y)
      assert.ok(await chart.isVisible())
      assert.notEqual(await index.inputValue(),'frost')
      if(captures)await p.screenshot({path:dir+'/before-'+(i?'phone':'desktop')+'.png'})
      await index.selectOption('frost');await act(i,view)
      assert.equal(await p.locator('#deck-name').innerText(),'Cairnwick Station')
      console.log('Baseline',i,'region label did not inspect its station; index plus 3D switch succeeded',Date.now()-started)
    }else{
      assert.ok(await p.locator('#footing-choices').isHidden())
      await act(i,p.locator('#deck-nav'))
      await p.locator('#footing-choices').waitFor()
      await act(i,view);await act(i,view)
      const stops=[['frost','Cairnwick Station'],['loom','Crownleaf Loomhouse'],['alder-ferry','Alder'],['rose','Rose Steps']]
      for(const [key,name] of stops){
        const mark=chart.locator('[data-inspect="'+key+'"]')
        await mark.scrollIntoViewIfNeeded()
        if(key==='frost'){
          if(captures)await p.screenshot({path:dir+'/after-'+(i?'phone':'desktop')+'.png'})
          const beforeDrag=await index.inputValue(),b=await mark.boundingBox()
          assert.ok(b.height>=44,'landmark is finger-sized')
          if(i){
            const picker=await chart.locator('.paper-index').boundingBox()
            assert.ok(b.y>=picker.y+picker.height,'northern landfall clears the chart index')
          }
          if(!i){
            const x=b.x+b.width/2,y=b.y+b.height/2
            await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+12,y+1,{steps:3});await p.mouse.up()
          }else{
            const session=await p.context().newCDPSession(p)
            const x=Math.min(378,b.x+b.width/2),y=b.y+b.height/2
            try{
              for(const [type,points] of [['touchStart',[{x,y}]],['touchMove',[{x:x-38,y}]],['touchEnd',[]]]){
                await session.send('Input.dispatchTouchEvent',{type,touchPoints:points})
              }
            }finally{await session.detach()}
          }
          assert.ok(await chart.isVisible());assert.equal(await index.inputValue(),beforeDrag)
        }
        if(!i&&key==='loom'){
          await chart.locator('.paper-scroll').focus()
          for(let n=0;n<8&&!await mark.evaluate(el=>el===document.activeElement);n++)await p.keyboard.press('Tab')
          assert.ok(await mark.evaluate(el=>el===document.activeElement))
          await p.keyboard.press('Enter')
        }
        else if(i)await mark.tap();else await mark.click()
        await chart.waitFor({state:'hidden'})
        const heading=p.locator('#deck-name')
        assert.match(await heading.innerText(),new RegExp(name,'i'))
        await p.waitForFunction(()=>document.activeElement===document.getElementById('deck-name'),null,{timeout:1800}).catch(async err=>{
          console.log('focus at',key,i,await heading.evaluate(h=>[document.activeElement.id,h.getBoundingClientRect().toJSON(),getComputedStyle(h).display,h.parentElement.className,getComputedStyle(h.parentElement).visibility]))
          throw err
        })
        if(key==='frost' && captures)await p.screenshot({path:dir+'/visit-'+(i?'phone':'desktop')+'.png'})
        await act(i,view)
        assert.equal(await index.inputValue(),key)
        assert.equal((await read(i)).me.order,null)
        await act(i,p.locator('#deck-close'))
      }
      console.log('Visited four landmarks without filing',i,Date.now()-started)
    }
    const next=await read(i)
    assert.deepEqual(next.me,v.me)
    if(!before && i===1){
      await act(i,view);await act(i,p.locator('#deck-nav'))
      await act(i,p.locator('#footing-choices').getByRole('button',{name:/Carry .*salt/i}))
      const slip=p.locator('#march-slip')
      await act(i,slip.getByRole('button',{name:/^Well & barge/}))
      assert.equal((await read(i)).me.order,null)
      await act(i,view);await act(i,view)
      assert.ok(await slip.locator('.march-file').isVisible())
      const filed=p.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname==='/orders')
      await act(i,slip.locator('.march-file'));assert.equal((await filed).status(),200)
      const sealed=(await read(i)).me.order
      assert.ok(sealed);assert.equal((await read(0)).me.order,null)
      await p.locator('#coast-canvas').evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
      await p.locator('#paper-fallback').press('Enter')
      const onChart=chart.getByRole('button',{name:'Inspect Cairnwick Station on chart, White Reach'})
      await onChart.press('Enter');assert.ok(await chart.isVisible())
      assert.equal(await index.inputValue(),'frost');assert.deepEqual((await read(i)).me.order,sealed)
      console.log('Confirmed one barge order and retained it through graphics-free landmark inspection')
    }
  }
}

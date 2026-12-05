import assert from 'node:assert/strict'
import {measureTamarisk,neighboringLanding} from './tamarisk-clearance.mjs'
import {mkdir,writeFile} from 'node:fs/promises'

export async function checkFloat({people,withChart,state,locate,snapshot,openWorker,getDB,replay}){
  const detailed=process.argv.includes('--headworks'),measurements=[]
  const out=detailed?'outputs/fieldworks-24':'outputs/fieldworks-23'
  await mkdir(out,{recursive:true})
  const [builder,hauler,witness]=people, initial=await snapshot()
  const settle=(row,t)=>replay(row.state,[t]).world
  const works=v=>v.interregions.regions.find(r=>r.id==='ochre').wellWorks
  const order=async(person,tide,order)=>{
    const response=await person.user.request('/orders',{policy:'harvest',tide,order})
    assert.equal(response.status,200,await response.text())
  }
  async function restore(world){
    assert.equal(world.due,JSON.parse(initial.state).due)
    const row=await snapshot()
    const updated=await getDB().prepare('UPDATE crw_sea SET revision=revision+1,state=? WHERE id=1 AND revision=?')
      .bind(JSON.stringify(world),row.revision).run()
    assert.equal(updated.meta.changes,1)
    await openWorker()
  }
  const tide=(await state(builder)).tide
  await order(builder,tide,{type:'well-build',region:'ochre',plan:'cistern'})
  const pending=await state(witness)
  assert.equal(pending.kingdoms[builder.seat].order,undefined)
  assert.equal(works(pending),null)
  await restore(settle(await snapshot(),12))
  assert.equal(works(await state(witness)).held,true)
  const stored=await snapshot(),poses=new Map()
  await order(builder,12,{type:'regional-load',region:'ochre',source:'fennec',course:'ridge'})
  await order(hauler,12,{type:'regional-load',region:'ochre',source:'fennec',course:'barge'})
  const drawn=await snapshot()
  for(const [row,full] of [[stored,true],[drawn,false]]){
    await restore(settle(row,14))
    const publicView=await state(witness)
    assert.equal(works(publicView).held,full);assert.equal(works(await state(builder)).held,full)
    assert.equal(publicView.kingdoms[hauler.seat].order,undefined)
    assert.equal(publicView.interregions.own.cargo,null)
    for(const width of [1120,390]){
      const before=await snapshot()
      const writes=await withChart(witness,width,async(page,use)=>{
        await locate(page,use,'well');await use(page.locator('#deck-close'))
        for(let i=0;i<3;i++)await use(page.locator('#deck-plus'))
        const result=await page.evaluate(async()=>{
          let previous='',same=0
          const {scene,canvas,camera}=window.proofScene
          for(let i=0;i<180&&same<6;i++){
            await new Promise(requestAnimationFrame)
            const pose=JSON.stringify([camera.top,...camera.matrixWorld.elements])
            same=pose===previous?same+1:0;previous=pose
          }
          if(same<6)throw Error('Camera still moving')
          const piece=scene.children.find(o=>o.userData.plan==='cistern'&&o.userData.regionNode==='well')
          // The circular float is the only geometry above the brine's .014 surface.
          // Test the furthest decorated point against the inside of the cistern rim.
          const vertices=piece.geometry.attributes.position
          let rimFraction=0
          for(let i=0;i<vertices.count;i++)if(vertices.getY(i)>.015){
            rimFraction=Math.max(rimFraction,Math.hypot(vertices.getX(i)/.31,vertices.getZ(i)/.23))
          }
          const screen=canvas.getBoundingClientRect(),p=piece.position.clone()
          p.x-=.11;p.y+=piece.visible ? .15 : .315;p.z+=.01;p.project(camera)
          return {pose:previous,rimFraction,visible:piece.visible,phase:canvas.dataset.wellReserve,
            x:screen.left+(p.x+1)*screen.width/2,y:screen.top+(1-p.y)*screen.height/2}
        })
        assert.ok(result.rimFraction>.5&&result.rimFraction<1,'Float protrudes past the cistern rim or is missing')
        assert.equal(result.visible,full);assert.equal(result.phase,full?'stored':'empty')
        if(poses.has(width))assert.equal(result.pose,poses.get(width));else poses.set(width,result.pose)
        await page.screenshot({path:out+'/'+(full?'reserve':'drawn')+'-'+width+'.png'})
        assert.equal(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,result),'coast-canvas')
        if(width===390)await page.touchscreen.tap(result.x,result.y);else await page.mouse.click(result.x,result.y)
        assert.match(await page.locator('#deck-name').innerText(),/Tamarisk/i)
        await use(page.locator('#deck-view'))
        assert.equal(await page.getByLabel('Select a place on the strategic map').inputValue(),'well')
        if(detailed&&full){
          const check=async zoom=>{
            const m=await page.evaluate(measureTamarisk)
            assert.ok(m.trackingError<1e-8&&m.boreGap>0&&m.tickGap>0&&m.rimGap>0&&m.cartGap>.5,JSON.stringify(m))
            assert.ok(m.oldBoreGap<0&&m.widthPx>2&&m.heightPx>2)
            measurements.push({width,zoom,...m})
          }
          await use(page.locator('#deck-view'));await use(page.locator('#deck-close'))
          await check('close')
          for(let i=0;i<4;i++)await use(page.locator('#deck-minus'))
          await check('district')
          await page.screenshot({path:out+'/district-'+width+'.png'})
          const near=await page.evaluate(neighboringLanding)
          if(width===390)await page.touchscreen.tap(near.x,near.y);else await page.mouse.click(near.x,near.y)
          await use(page.locator('#deck-view'))
          assert.equal(await page.getByLabel('Select a place on the strategic map').inputValue(),near.id)
        }
      })
      assert.deepEqual(writes,[])
      assert.equal((await snapshot()).state,before.state)
    }
  }
  if(detailed)await writeFile(out+'/clearance.json',JSON.stringify(measurements,null,2)+'\n')
  console.log('T14: undrawn public cistern reserve vs released brine; sealed construction invisible, two independent views, cold restart and matched camera on desktop/390. Both float picks returned Tamarisk. Zero browser writes.')
}

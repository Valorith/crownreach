import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'

// Use the real packaged entry point, then replay just its regional resolver at numbered tides.
// A read of the normal page must never issue orders or rewrite the saved simulation.
export async function checkRoadTrain({people,withChart,state,locate,snapshot,openWorker,getDB,replay}){
  const cistern=process.argv.includes('--headworks')
  const out=cistern?'outputs/fieldworks-24':process.argv.includes('--waybills')?'outputs/fieldworks-22':'outputs/fieldworks-21'
  await mkdir(out,{recursive:true})
  const [carrier,builder,witness]=people,initial=await snapshot()
  const due=JSON.parse(initial.state).due,cameras=new Map()
  async function restore(world){
    assert.equal(world.due,due)
    const row=await snapshot(),changed=await getDB().prepare('UPDATE crw_sea SET revision=revision+1,state=? WHERE id=1 AND revision=?').bind(JSON.stringify(world),row.revision).run()
    assert.equal(changed.meta.changes,1)
  }
  const settle=(row,t)=>replay(row.state,[t]).world
  const inspect=async(width,present,course,wide=false)=>{
    const row=await snapshot()
    const writes=await withChart(witness,width,async(page,use)=>{
      await locate(page,use,'well');await use(page.locator('#deck-close'))
      // Keep the full carter and receiving skid inside a portrait viewport.
      if(wide||width!==390)await use(page.locator(wide?'#deck-minus':'#deck-plus'))
      const data=await page.evaluate(async()=>{
        const {scene,camera,canvas}=window.proofScene
        let last='',same=0
        for(let i=0;i<180&&same<5;i++){
          await new Promise(requestAnimationFrame)
          const key=JSON.stringify([camera.top,...camera.matrixWorld.elements])
          same=key===last?same+1:0;last=key
        }
        if(same<5)throw Error('Unsettled camera')
        const cart=scene.children.find(n=>n.userData.regionNode==='well-cart'&&n.visible)
        if(!cart)return {camera:last}
        const {Raycaster,Vector3}=await import('/world-assets/three.module.min.js')
        const area=canvas.getBoundingClientRect()
        const p=cart.localToWorld(new Vector3(.02,.387,.04)).project(camera)
        const x=area.x+(1+p.x)*area.width/2,y=area.y+(1-p.y)*area.height/2
        const vertices=cart.geometry.getAttribute('position'),v=new Vector3()
        let left=Infinity,right=-Infinity
        for(let i=0;i<vertices.count;i++){
          cart.localToWorld(v.fromBufferAttribute(vertices,i)).project(camera)
          const px=area.x+(1+v.x)*area.width/2
          left=Math.min(left,px);right=Math.max(right,px)
        }
        const wheelProbes=[[.04,0,-.18],[.04,0,.18],[-.48,0,-.047],[-.54,0,.047]]
        const ground=scene.children.find(obj=>obj.userData.march&&obj.userData.tiles?.includes('pass')&&obj.userData.tiles.includes('well'))
        const gaps=wheelProbes.map(local=>{
          const foot=cart.localToWorld(new Vector3(...local)),ray=new Raycaster(foot.clone().add(new Vector3(0,1,0)),new Vector3(0,-1,0))
          const hit=ray.intersectObject(ground,false)[0]
          return hit?foot.y-hit.point.y:null
        })
        return {camera:last,x,y,left,right,gaps,width:area.width,height:area.height,triangles:cart.geometry.attributes.position.count/3}
      })
      const key=width+'/'+wide
      if(cameras.has(key))assert.equal(data.camera,cameras.get(key));else cameras.set(key,data.camera)
      assert.equal(Boolean(data.triangles),present)
      if(present){
        assert.ok(data.gaps.every(v=>v!==null&&Math.abs(v)<.025),JSON.stringify(data))
        assert.ok(data.left>0&&data.right<width&&data.y>0&&data.y<data.height,JSON.stringify(data))
        console.log(width,wide?'district':'close','wheel and boot gaps',data.gaps)
      }
      await page.screenshot({path:out+'/'+course+'-'+(wide?'district':'close')+'-'+width+'.png'})
      if(wide){
        await use(page.locator('#deck-wide'))
        await page.waitForFunction(()=>document.querySelector('#deck-wide').getAttribute('aria-pressed')==='true')
        assert.equal(await page.evaluate(()=>window.proofScene.scene.children.some(o=>o.visible&&o.userData.regionNode==='well-cart')),present)
        await page.screenshot({path:out+'/'+course+'-overview-'+width+'.png'})
      }
      if(present&&!wide){
        if(width===390)await page.touchscreen.tap(data.x,data.y);else await page.mouse.click(data.x,data.y)
        assert.equal(await page.locator('#deck-name').textContent(),'Fennec salt dray',JSON.stringify({point:[data.x,data.y],front:await page.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,[data.x,data.y])}))
        await use(page.locator('#deck-view'))
        assert.equal(await page.getByLabel('Select a place on the strategic map').inputValue(),'well')
      }
    })
    assert.deepEqual(writes,[]);assert.equal((await snapshot()).state,row.state)
  }
  for(const route of ['cutter','pans']){
    await restore(JSON.parse(initial.state))
    const placed=await withChart(carrier,route==='pans'?390:1120,async(page,use)=>{
      await locate(page,use,'frost')
      const panel=page.locator('#winter-slip')
      await use(panel.locator('.winter-courses').getByRole('button',{name:route==='pans'?/Fennec Pans/:/cutter/i}))
      await use(panel.locator('.winter-file'))
      const [accepted]=await Promise.all([
        page.waitForResponse(r=>new URL(r.url()).pathname==='/orders'&&r.request().method()==='POST'),
        use(panel.locator('.booking-confirm'))
      ])
      assert.equal(accepted.status(),200)
      assert.equal((await accepted.json()).me.order.course,route)
    })
    assert.deepEqual(placed,['/orders'])
    assert.equal((await state(witness)).kingdoms[carrier.seat].order,undefined)
    await restore(settle(await snapshot(),8))
    assert.equal((await builder.user.request('/orders',{policy:'harvest',tide:8,order:{type:'well-build',region:'ochre',plan:cistern?'cistern':'shed'}})).status,200)
    const queued=await snapshot(),ten=settle(queued,10)
    assert.deepEqual(ten,settle(queued,10));await restore(ten);await openWorker()
    const mine=await state(carrier),other=await state(witness)
    if(cistern)assert.equal(other.interregions.regions[0].wellWorks.plan,'cistern')
    const active=route==='pans'
    assert.equal(mine.interregions.own.winterReceipt.amount,active?2:1)
    assert.equal(other.interregions.own.winterReceipt??null,null)
    assert.equal(other.interregions.winter.panLift.cartDue??null,active?11:null)
    assert.equal(other.interregions.regions[0].wellWorks.held,false)
    for(const wide of [false,true])await inspect(1120,active,route,wide)
    await inspect(390,active,route)
    if(active){
      await restore(settle(await snapshot(),11));await openWorker()
      const delivered=await state(witness)
      assert.equal(delivered.interregions.regions[0].wellWorks.held,true)
      assert.equal(delivered.interregions.winter.panLift.received,11)
      assert.equal(delivered.interregions.winter.panLift.cartDue,undefined)
      const saved=await snapshot(),paid=(await state(carrier)).interregions.own
      await openWorker()
      assert.deepEqual((await state(carrier)).interregions.own,paid)
      assert.equal((await snapshot()).state,saved.state)
      await inspect(390,false,'received')
    }
  }
  console.log('Matched T10 public cart vs empty lane; coastal / inland carrier receipts 1 / 2, private on cold restart. T11 well received one lot.')
}

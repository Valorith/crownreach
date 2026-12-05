// Run against the actual single-D1 Worker with: node tests/buyers-quay-trade.mjs --civic
// Only temporary fixture rows are restored. Freight uses its regular settlement resolver
// and ordinary order entry. No test action changes the world's deadline.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {origin} from './fixtures/site-world.mjs'

const out='outputs/fieldworks-15'
const yard=view=>view.interregions.regions.find(r=>r.id==='ochre')

function readBell(){
  const {scene,camera,canvas}=window.proofScene
  const mesh=scene.children.find(o=>o.visible&&o.userData.civicBell)
  if(!mesh)return null
  const {firstFace,endFace,raised}=mesh.userData.civicBell
  const pos=mesh.geometry.attributes.position,box=canvas.getBoundingClientRect()
  const bounds=[Infinity,Infinity,-Infinity,-Infinity]
  const faces=[]
  let foot
  for(let face=firstFace;face<endFace;face++){
    const tri=[]
    for(let j=0;j<3;j++){
      const i=face*3+j
      const p=mesh.position.clone().fromBufferAttribute(pos,mesh.geometry.index?mesh.geometry.index.getX(i):i)
      mesh.localToWorld(p).project(camera)
      const x=box.x+(p.x+1)*box.width/2,y=box.y+(1-p.y)*box.height/2
      tri.push([x,y,p.z])
      bounds[0]=Math.min(bounds[0],x);bounds[1]=Math.min(bounds[1],y)
      bounds[2]=Math.max(bounds[2],x);bounds[3]=Math.max(bounds[3],y)
    }
    const [a,b,c]=tri
    if(face===firstFace)foot={x:a[0],y:a[1]}
    const area=Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/2
    if(area>1)faces.push({x:(a[0]+b[0]+c[0])/3,y:(a[1]+b[1]+c[1])/3,z:(a[2]+b[2]+c[2])/3})
  }
  return {raised,bounds,foot,faces:endFace-firstFace,target:faces.sort((a,b)=>a.z-b.z)[0],
    camera:[camera.left,camera.right,camera.top,camera.bottom,...camera.matrixWorld.elements]}
}
async function settledFrame(page){
  let prior,stable=0,bell
  for(let i=0;i<120&&stable<4;i++){
    await page.evaluate(()=>new Promise(requestAnimationFrame))
    bell=await page.evaluate(readBell)
    if(!bell)continue
    const key=JSON.stringify(bell.camera)
    stable=key===prior?stable+1:0;prior=key
  }
  assert.equal(stable,4,'The selected quay and bell must be drawn at a settled camera')
  return bell
}

export async function checkCivicBell({people,withChart,state,locate,snapshot,openWorker,getDB,replay}){
  const [carrier,helper,reader]=people,original=await snapshot()
  const due=JSON.parse(original.state).due
  async function restore(world){
    assert.equal(world.due,due)
    const before=await snapshot()
    const write=await getDB().prepare('UPDATE crw_sea SET revision=revision+1,state=? WHERE id=1 AND revision=?')
      .bind(JSON.stringify(world),before.revision).run()
    assert.equal(write.meta.changes,1)
  }
  async function publicState(){
    const [own,other]=await Promise.all([state(carrier),state(reader)])
    const info=yard(own),seen=yard(other)
    assert.equal(info.riverLots,2)
    for(const k of ['crest','opens','towSignal','used'])assert.equal(info.towpath?.[k],seen.towpath?.[k])
    for(const k of ['order','cargo','receipt','credit'])assert.equal(other.kingdoms[carrier.seat][k],undefined)
    assert.equal(other.interregions.own.cargo,null);assert.equal(other.interregions.own.receipt,null)
    return {own,other,works:info.towpath}
  }
  await mkdir(out,{recursive:true})
  await restore(replay(original.state,[18]).world)
  const before=await state(carrier)
  assert.equal(before.tide,18);assert.equal(yard(before).towpath.crest,21)
  const sealed=await carrier.user.request('/orders',{tide:before.tide,policy:before.me.policy,
    order:{type:'regional-load',region:'ochre',source:'rose',course:'barge'}})
  assert.equal(sealed.status,200)
  const quiet=replay((await snapshot()).state,[22]).world
  await restore(quiet)
  const held=await publicState()
  assert.equal(held.works.towSignal,undefined)
  assert.equal(held.works.opens,26)
  assert.equal(held.own.interregions.own.receipt.reason,'towpath')
  assert.equal(held.own.interregions.own.cargo.at,'slip')
  let quietBell
  async function portrait(width,raised){
    const entered=await snapshot()
    const writes=await withChart(reader,width,async(page,use)=>{
      await locate(page,use,'market')
      const note=page.locator('#march-slip .river-tenders small')
      assert.match(await note.innerText(),raised?/Tow signal raised/:/barges resume T26/)
      assert.equal(await page.getByRole('button',{name:'Hoist public tow signal'}).isVisible(),false)
      if(process.argv.includes('--baseline'))return
      await use(page.locator('#deck-close'))
      for(let i=0;i<(width===390?3:2);i++)await use(page.locator('#deck-plus'))
      await page.waitForFunction(()=>window.proofScene?.scene.children.some(o=>o.userData.civicBell))
      // The quay camera centers on the buyer. Inspect the real pier a few paces upstream.
      // Both phases use the same fixed foundation vertex and ordinary keyboard pan controls.
      const {foot}=await settledFrame(page),height=page.viewportSize().height
      const canvas=page.locator('#coast-canvas')
      for(const [count,negative,positive] of [
        [Math.round((foot.x/width-.49)/.12),'Left','Right'],
        [Math.round((foot.y/height-.57)/.12),'Up','Down']
      ]){
        assert.ok(Math.abs(count)<18)
        for(let i=0;i<Math.abs(count);i++){
          await canvas.press('Shift+Arrow'+(count<0?negative:positive))
          await page.evaluate(()=>new Promise(requestAnimationFrame))
        }
      }
      const bell=await settledFrame(page)
      assert.equal(bell.raised,raised);assert.ok(bell.faces>0)
      const [left,top,right,bottom]=bell.bounds
      assert.ok(left>=0&&top>=0&&right<=width&&bottom<=(width===390?844:740),JSON.stringify(bell.bounds))
      assert.ok(right-left>=12&&bottom-top>=18,'Bell readable at the selected board scale: '+JSON.stringify(bell.bounds))
      if(width===1120){
        if(raised){
          assert.deepEqual(bell.camera,quietBell.camera)
          assert.ok(bell.faces>quietBell.faces&&quietBell.bounds[1]-top>3,'Raising the pennant must change the visible silhouette')
        }else quietBell=bell
      }
      const {x,y}=bell.target
      assert.equal(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,{x,y}),'coast-canvas')
      await page.screenshot({path:out+'/bell-'+(raised?'raised':'quiet')+'-'+width+'.png'})
      if(width===390)await page.touchscreen.tap(x,y)
      else await page.mouse.click(x,y)
      await note.waitFor()
      await use(page.locator('#deck-view'))
      assert.equal(await page.getByLabel('Select a place on the strategic map').inputValue(),'market')
      console.log('Civic bell',JSON.stringify({width,raised,faces:bell.faces,bounds:bell.bounds.map(Math.round),pick:'market'}))
    })
    assert.deepEqual(writes,[]);assert.equal((await snapshot()).state,entered.state)
  }
  await portrait(1120,false)
  const quietRecord=await snapshot()
  const writes=await withChart(carrier,390,async(page,use)=>{
    await locate(page,use,'slip')
    const hoist=page.getByRole('button',{name:'Hoist public tow signal'})
    const [filed]=await Promise.all([page.waitForResponse(r=>r.url()===origin+'/orders'&&r.request().method()==='POST'),use(hoist)])
    assert.deepEqual(filed.request().postDataJSON(),{tide:22,towSignal:true})
    assert.equal(filed.status(),200)
    await page.locator('#march-slip .river-tenders small').getByText(/Tow signal raised/).waitFor()
  })
  assert.deepEqual(writes,['/orders'])
  const afterSignal=await snapshot(),expected=JSON.parse(quietRecord.state)
  expected.interregions.markets.ochre.towpath.towSignal=true
  assert.deepEqual(JSON.parse(afterSignal.state),expected,'A voluntary hoist changes only the public signal')
  await openWorker()
  const signaled=await publicState()
  assert.equal(signaled.works.towSignal,true);assert.equal(signaled.own.me.order,held.own.me.order)
  await portrait(1120,true);await portrait(390,true)
  const noHelp=replay(afterSignal.state,[25]).world
  assert.equal(noHelp.interregions.markets.ochre.towpath.towSignal,undefined)
  assert.equal(noHelp.interregions.traders[carrier.seat].receipt.reason,'towpath')
  assert.equal(replay(afterSignal.state,[26]).world.interregions.traders[carrier.seat].receipt.result,'sold')
  await restore(noHelp);await openWorker()
  const expired=await withChart(reader,390,async(page,use)=>{
    await locate(page,use,'market')
    assert.match(await page.locator('#march-slip .river-tenders small').innerText(),/barges resume T26/)
    if(!process.argv.includes('--baseline')){
      await page.waitForFunction(()=>window.proofScene?.scene.children.some(o=>o.visible&&o.userData.civicBell?.raised===false))
    }
  })
  assert.deepEqual(expired,[])
  await restore(JSON.parse(afterSignal.state));await openWorker()
  const repair=await withChart(helper,1120,async(page,use)=>{
    await locate(page,use,'market')
    const choice=page.locator('#march-slip').getByRole('button',{name:/^Reopen.*T23/})
    const [filed]=await Promise.all([page.waitForResponse(r=>r.url()===origin+'/orders'&&r.request().method()==='POST'),use(choice)])
    assert.equal(filed.status(),200);assert.equal((await filed.json()).me.order.use,'repair')
  })
  assert.deepEqual(repair,['/orders'])
  const pending=await state(reader)
  assert.equal(yard(pending).towpath.used,null);assert.equal(pending.kingdoms[helper.seat].order,undefined)
  const filed=await snapshot(),done=replay(filed.state,[23]).world
  assert.deepEqual(done,replay(filed.state,[23]).world)
  await restore(done);await openWorker()
  const resolved=await publicState(),served=await state(helper)
  assert.equal(resolved.works.opens,23);assert.equal(resolved.works.towSignal,undefined)
  assert.equal(resolved.own.interregions.own.receipt.result,'sold');assert.equal(resolved.own.interregions.own.receipt.tide,23)
  assert.deepEqual(served.interregions.own.timberReceipt,{tide:23,use:'repair',accepted:true})
  const check=await withChart(reader,390,async(page,use)=>{
    await locate(page,use,'market')
    await page.locator('#march-slip .river-tenders small').getByText(/rebuilt.*open to all/).waitFor()
    await page.waitForFunction(()=>window.proofScene&&!window.proofScene.scene.children.some(o=>o.visible&&o.userData.civicBell?.raised))
  })
  assert.deepEqual(check,[])
  console.log('Cold T22 public call only: T23 repaired and paid vs T26 unserved. No gameplay writes from inspection. Cargo receipt '+resolved.own.interregions.own.receipt.amount+' credits.')
}

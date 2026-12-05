// Invoked by node tests/buyers-quay-trade.mjs --reedbank after its two paid (replayed) salt trades.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {moveRegionalCargo} from '../world/regional-trade.mjs'
import {origin} from './fixtures/site-world.mjs'

const names=['Amber Dye Gardens','Amber drying floor','Reedbank salt loft']
const tile=48
function settleConstruction(saved){
  const copy=JSON.parse(saved.state),due=copy.due,step=copy.tide+1
  moveRegionalCargo(copy,copy.kingdoms.filter(Boolean),step,()=>{throw Error('Unexpected credit draw')})
  copy.tide=step
  assert.equal(copy.due,due)
  return copy
}
// Inspect the already rendered geometry. Coordinates derive from the actual projected porch faces.
function measurePorch(key='wardPorch'){
  const {scene,camera,canvas}=window.proofScene
  const mesh=scene.children.find(o=>o.visible&&o.userData.march&&Array.isArray(o.userData.wardParts))
  if(!mesh)return null
  const framing=[camera.left,camera.right,camera.top,camera.bottom,...camera.matrixWorld.elements]
  const porch=mesh.userData[key]
  if(!porch)return {stage:0,camera:framing,faces:0}
  const {firstFace,endFace,stage}=porch,building=mesh.userData.wardBuilding
  const box=canvas.getBoundingClientRect(),pos=mesh.geometry.attributes.position
  const corners=[Infinity,Infinity,-Infinity,-Infinity]
  const faces=[]
  for(let i=firstFace;i<endFace;i++){
    const triangle=[]
    for(let j=0;j<3;j++){
      const at=i*3+j
      const point=mesh.position.clone().fromBufferAttribute(pos,mesh.geometry.index?mesh.geometry.index.getX(at):at)
      mesh.localToWorld(point).project(camera)
      const x=box.left+(1+point.x)*box.width/2,y=box.top+(1-point.y)*box.height/2
      corners[0]=Math.min(corners[0],x);corners[1]=Math.min(corners[1],y)
      corners[2]=Math.max(corners[2],x);corners[3]=Math.max(corners[3],y)
      triangle.push([x,y,point.z])
    }
    const [a,b,c]=triangle
    const area=Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/2
    faces.push({x:(a[0]+b[0]+c[0])/3,y:(a[1]+b[1]+c[1])/3,depth:(a[2]+b[2]+c[2])/3,area})
  }
  // The nearest broad polygon gives a deliberate hit on a solid step or roof face.
  const target=faces.filter(f=>f.area>3).sort((a,b)=>a.depth-b.depth||b.area-a.area)[0]
  return {stage,faces:endFace-firstFace,belongs:building&&firstFace>=building.firstFace&&endFace<=building.endFace,
    corners,target,building:building&&[building.x,building.y,building.z],camera:framing}
}
async function stableSegment(page,key){
  let previous,shape,stable=0
  for(let frame=0;frame<120&&stable<4;frame++){
    await page.evaluate(()=>new Promise(requestAnimationFrame))
    shape=await page.evaluate(measurePorch,key)
    if(!shape)continue
    const signature=JSON.stringify(shape.camera)
    stable=signature===previous?stable+1:0;previous=signature
  }
  assert.equal(stable,4)
  return shape
}

export async function checkCooper({people,withChart,state,locate,snapshot,openWorker,getDB,baseline,control,worked}){
  const output='outputs/fieldworks-14',[carrier,,reader]=people
  if(!baseline)await mkdir(output,{recursive:true})
  assert.equal(control.tide,worked.tide)
  assert.equal(control.due,worked.due)
  let commonCamera
  for(const [lots,world] of [[0,control],[1,worked]]){
    assert.equal(world.due,JSON.parse((await snapshot()).state).due)
    const prior=await snapshot()
    const saved=await getDB().prepare('UPDATE crw_sea SET state=?,revision=revision+1 WHERE id=1 AND revision=?')
      .bind(JSON.stringify(world),prior.revision).run()
    assert.equal(saved.meta.changes,1)
    await openWorker()
    const [own,observed]=await Promise.all([state(carrier),state(reader)])
    assert.equal(own.tide,world.tide);assert.equal(observed.tide,own.tide)
    const market=view=>view.interregions.regions.find(r=>r.id==='ochre')
    assert.equal(market(own).riverLots,lots);assert.deepEqual(market(own),market(observed))
    const receipt=own.interregions.own.receipt
    if(lots){
      assert.equal(receipt.course,'barge');assert.equal(receipt.source,'rose');assert.equal(receipt.result,'sold')
      assert.equal(receipt.tide,own.tide);assert.equal(own.interregions.own.credit,receipt.amount)
      assert.ok(receipt.amount>0)
    }else assert.equal(receipt,null)
    assert.equal(observed.interregions.own.receipt,null)
    for(const key of ['order','receipt','credit','cargo'])assert.equal(observed.kingdoms[carrier.seat][key],undefined)
    if(lots){
      const writes=await withChart(carrier,390,async page=>{
        await page.locator('#deck-detail').getByText(new RegExp('Salt sold.*'+receipt.amount+' credits','i')).waitFor()
      })
      assert.deepEqual(writes,[])
    }
    for(const width of lots?[1120,390]:[1120]){
      const visitor=reader
      const checkpoints=async()=>new Map((await getDB().prepare('SELECT seat,checkpoint FROM crw_charters').all()).results.map(r=>[r.seat,r.checkpoint]))
      const priorVisit=await checkpoints(),entered=await snapshot()
      const writes=await withChart(visitor,width,async(page,use)=>{
        await locate(page,use,'market')
        const terms=page.locator('#march-slip .march-terms')
        assert.match(await terms.innerText(),lots?/Reedbank cooperage/:/Reedbank landing/)
        await use(page.locator('#deck-close'))
        for(let i=0;i<(width===1120?1:3);i++)await use(page.locator('#deck-plus'))
        if(!baseline){
          await stableSegment(page,'cooperLodging')
          // Shift the public quay camera slightly upriver, keeping the original jetty in view.
          const canvas=page.locator('#coast-canvas')
          for(let i=0;i<2;i++)await canvas.press('Shift+ArrowUp')
          const shape=await stableSegment(page,'cooperLodging')
          if(width===1120){
            if(!lots)commonCamera=shape.camera
            else assert.deepEqual(shape.camera,commonCamera)
          }
          assert.equal(shape.faces>0,Boolean(lots))
          if(lots){
            const [left,top,right,bottom]=shape.corners
            assert.ok(left>=0&&top>=0&&right<=width&&bottom<=(width===390?844:740),JSON.stringify(shape.corners))
            assert.ok(right-left>28&&bottom-top>20)
          }
          const phase=lots?'after':'before'
          await page.screenshot({path:output+'/reedbank-cooper-'+phase+'-'+width+'.png'})
          if(lots){
            const {x,y}=shape.target
            assert.equal(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,{x,y}),'coast-canvas')
            if(width===390)await page.touchscreen.tap(x,y)
            else await page.mouse.click(x,y)
            await terms.getByText('Reedbank cooperage',{exact:false}).waitFor()
          }
          await use(page.locator('#deck-view'))
          assert.equal(await page.getByLabel('Select a place on the strategic map').inputValue(),lots?'market':'')
          console.log('Cooper',JSON.stringify({tide:world.tide,lots,width,faces:shape.faces,bounds:shape.corners?.map(Math.round),payment:receipt?.amount??0}))
        }
      })
      assert.deepEqual(writes,[])
      const exited=await snapshot(),laterVisit=await checkpoints()
      const changes=[...laterVisit].filter(([seat,mark])=>priorVisit.get(seat)!==mark)
      assert.equal(exited.state,entered.state)
      assert.equal(exited.revision-entered.revision,changes.length)
      for(const [seat,mark] of changes){
        assert.equal(seat,visitor.seat);assert.equal(JSON.parse(mark).tide,world.tide)
      }
    }
  }
}
export async function checkReedbank({people,withChart,state,locate,snapshot,openWorker,getDB,baseline,inspectGeometry,output='outputs/fieldworks-13'}){
  const [floorBuilder,roofer,reader]=people,views=()=>Promise.all(people.map(state))
  const market=view=>view.interregions.regions.find(r=>r.id==='ochre')
  const original=await snapshot(),due=JSON.parse(original.state).due
  if(!baseline)await mkdir(output,{recursive:true})
  async function restore(world){
    assert.equal(world.due,due)
    const before=await snapshot()
    const result=await getDB().prepare('UPDATE crw_sea SET revision=revision+1,state=? WHERE id=1 AND revision=?')
      .bind(JSON.stringify(world),before.revision).run()
    assert.equal(result.meta.changes,1)
  }
  async function file(person,level,width){
    const v=await state(person)
    const writes=await withChart(person,width,async(page,use)=>{
      await locate(page,use,'tile-'+tile)
      const rack=page.locator('#estate-rack')
      const control=rack.getByRole('button',{name:level===1?/Build drying floor/:/Roof the salt loft/})
      assert.match(await control.innerText(),new RegExp('1 store.*'+level+' credit'))
      const [accepted]=await Promise.all([page.waitForResponse(r=>r.url()===origin+'/orders'&&r.request().method()==='POST'),use(control)])
      assert.equal(accepted.status(),200);assert.equal((await accepted.json()).me.order.level,level)
      await rack.getByRole('button',{name:'Withdraw construction'}).waitFor()
    })
    assert.deepEqual(writes,['/orders'])
    const own=await state(person),other=await state(reader)
    assert.deepEqual(own.me.order,{type:'ward-build',region:'ochre',tile,level})
    assert.equal(own.me.stores,v.me.stores);assert.equal(own.interregions.own.credit,v.interregions.own.credit)
    assert.equal(other.kingdoms[person.seat].order,undefined)
    assert.equal(market(other).uplandRack,level-1)
  }
  const initial=await views()
  assert.equal(market(initial[2]).riverLots,2)
  assert.equal(market(initial[2]).uplandRack,0);assert.equal(market(initial[2]).capacity,5)
  assert.ok(initial[0].interregions.own.credit>=1&&initial[1].interregions.own.credit>=2)
  await file(floorBuilder,1,1120)
  if(!baseline){
    const result=await withChart(reader,390,async(page,use)=>{
      await locate(page,use,'tile-'+tile)
      assert.equal(await page.evaluate(()=>window.proofScene.scene.children.some(o=>o.userData.wardPorch)),false)
      assert.equal(await page.getByRole('button',{name:'Withdraw construction'}).count(),0)
    })
    assert.deepEqual(result,[])
  }
  await restore(settleConstruction(await snapshot()))
  const floorState=await snapshot(),afterFloor=await views(),floorControl=settleConstruction(floorState)
  assert.equal(afterFloor[0].interregions.own.wardReceipt.accepted,true)
  assert.equal(afterFloor[0].me.stores,initial[0].me.stores-1)
  assert.equal(afterFloor[0].interregions.own.credit,initial[0].interregions.own.credit-1)
  assert.equal(market(afterFloor[2]).capacity,6)
  await file(roofer,2,390)
  if(!baseline){
    const inspection=await withChart(reader,1120,async(page,use)=>{
      await locate(page,use,'tile-'+tile)
      await page.waitForFunction(()=>window.proofScene?.scene.children.some(o=>o.userData.wardPorch?.stage===1))
      assert.equal(await page.evaluate(()=>window.proofScene.scene.children.some(o=>o.userData.wardPorch?.stage===2)),false)
      assert.equal(await page.getByRole('button',{name:'Withdraw construction'}).count(),0)
    })
    assert.deepEqual(inspection,[])
  }
  const pending=await snapshot(),completed=settleConstruction(pending)
  assert.deepEqual(settleConstruction(pending),completed)
  assert.equal(floorControl.tide,completed.tide)
  assert.equal(floorControl.interregions.markets.ochre.stock,completed.interregions.markets.ochre.stock)
  // Matched snapshots in the disposable store. Both have exactly the same founding deadline and tide.
  let priorCamera
  for(const [level,world] of [[1,floorControl],[2,completed]]){
    await restore(world);await openWorker()
    const stored=await snapshot(),rejoined=await views()
    assert.equal(rejoined[0].tide,world.tide)
    for(const view of rejoined){
      assert.equal(market(view).uplandRack,level);assert.equal(market(view).capacity,5+level)
      assert.equal(view.me.order,null)
    }
    assert.equal(rejoined[2].interregions.own.wardReceipt,undefined)
    if(level===2){
      assert.equal(rejoined[1].interregions.own.wardReceipt.level,2)
      assert.equal(rejoined[1].interregions.own.wardReceipt.accepted,true)
      assert.equal(rejoined[1].me.stores,initial[1].me.stores-1)
      assert.equal(rejoined[1].interregions.own.credit,initial[1].interregions.own.credit-2)
    }
    const marks=async()=>new Map((await getDB().prepare('SELECT seat,checkpoint FROM crw_charters').all()).results.map(r=>[r.seat,r.checkpoint]))
    const priorMarks=await marks()
    for(const width of (level===1?[1120]:[1120,390])){
      const person=width===1120?reader:roofer
      const writes=await withChart(person,width,async(page,use)=>{
        const entered=await snapshot()
        await locate(page,use,'tile-'+tile)
        const rack=page.locator('#estate-rack')
        assert.match(await rack.innerText(),new RegExp((5+level)+' public racks'))
        // The estate's ordinary floor camera also frames the proposed Rowan site; the completed
        // roof focuses the estate alone. Use the same quay landmark and real pan keys for both.
        await locate(page,use,'market')
        await use(page.locator('#deck-close'))
        for(let i=0;i<(width===1120?1:3);i++)await use(page.locator('#deck-plus'))
        if(baseline){assert.deepEqual(await snapshot(),entered);return}
        await page.waitForFunction(l=>window.proofScene?.scene.children.some(o=>o.userData.wardPorch?.stage===l),level)
        const pan=await page.evaluate(async()=>{
          const {scene,camera,canvas}=window.proofScene,mesh=scene.children.find(o=>o.userData.wardBuilding)
          const building=mesh.userData.wardBuilding,box=canvas.getBoundingClientRect()
          let last,repeat=0,position
          for(let i=0;i<120&&repeat<4;i++){
            await new Promise(requestAnimationFrame)
            position=mesh.position.clone().set(building.x,building.y+.22,building.z).project(camera)
            const k=[position.x,position.y,camera.top].join('/')
            repeat=k===last?repeat+1:0;last=k
          }
          return [Math.round((1+position.x-.99)/.24),Math.round((1-position.y-.89)/.24)]
        })
        const canvas=page.locator('#coast-canvas')
        for(const [count,negative,positive] of [[pan[0],'Left','Right'],[pan[1],'Up','Down']]){
          assert.ok(Math.abs(count)<45)
          for(let i=0;i<Math.abs(count);i++){
            await canvas.press('Shift+Arrow'+(count<0?negative:positive));await page.evaluate(()=>new Promise(requestAnimationFrame))
          }
        }
        const shape=await stableSegment(page,'wardPorch')
        assert.equal(shape.stage,level);assert.ok(shape.belongs)
        assert.ok(shape.target&&shape.faces>0,'Visible, selectable porch range')
        if(width===1120){
          if(level===1)priorCamera={camera:shape.camera,building:shape.building}
          else assert.deepEqual({camera:shape.camera,building:shape.building},priorCamera)
        }
        const {x,y}=shape.target
        assert.equal(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,{x,y}),'coast-canvas')
        if(inspectGeometry)await inspectGeometry(page)
        const label=level===1?'floor':'loft'
        await page.screenshot({path:output+'/reedbank-'+label+'-'+width+'.png'})
        if(width===390)await page.touchscreen.tap(x,y)
        else await page.mouse.click(x,y)
        await page.locator('#deck-name').getByText(names[level],{exact:true}).waitFor()
        await use(page.locator('#deck-view'))
        assert.equal(await page.getByLabel('Select a place on the strategic map').inputValue(),'Reedbank works')
        assert.deepEqual(await snapshot(),entered)
        console.log('Porch',JSON.stringify({level,width,tide:world.tide,faces:shape.faces,bounds:shape.corners.map(Math.round),picked:names[level]}))
      })
      assert.deepEqual(writes,[])
    }
    const after=await snapshot(),laterMarks=await marks()
    assert.equal(after.state,stored.state,'Inspection left the entire shared game unchanged')
    // Rejoining after one quiet tide updates only the current captain's normal visit checkpoint.
    const changed=[...laterMarks].filter(([seat,mark])=>priorMarks.get(seat)!==mark)
    assert.deepEqual(changed.map(([seat])=>seat),level===2?[roofer.seat]:[])
    for(const [,mark] of changed)assert.equal(JSON.parse(mark).tide,world.tide)
    assert.equal(after.revision-stored.revision,changed.length)
  }
  console.log('Paid two salt loads; floor cost 1 store + 1 credit, roof 1 store + 2 credits. Matched T'+completed.tide+' public capacity 6 vs 7, independent private receipts, cold reopen and no inspection writes.')
}

// node tests/buyers-quay-trade.mjs --articles against the exact built Worker.
// Detached packet and ratification replays use the same game functions as the
// engine. Each restore is scoped to this script's disposable local D1 row.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {movePackets} from '../world/relief.mjs'
import {ratify} from '../world/roadsteads.mjs'
import {publicArticles} from '../world/articles-pennant.js'
import {origin} from './fixtures/site-world.mjs'

const out='outputs/fieldworks-16'
function settle(saved,to){
  const w=JSON.parse(saved.state),due=w.due,kings=w.kingdoms.filter(Boolean)
  for(let t=w.tide+1;t<=to;t++){
    const events=[]
    movePackets(w,kings,t,events)
    for(const k of kings){
      if(k.order?.type!=='articles')continue
      const cmd=k.order;k.order=null
      ratify(w,k,cmd,t,events)
    }
    w.tide=t
    if(events.length)w.journal.push({tide:t,events})
  }
  assert.equal(w.due,due)
  return w
}
function readArch(){
  const {scene,camera,canvas}=window.proofScene
  const mesh=scene.children.find(o=>o.visible&&o.userData.articlesState)
  if(!mesh)return null
  const verts=mesh.geometry.attributes.position,rect=canvas.getBoundingClientRect(),bounds=[Infinity,Infinity,-Infinity,-Infinity]
  const face=[]
  for(let i=0;i<verts.count;i+=3){
    const triangle=[]
    for(let n=0;n<3;n++){
      const p=mesh.position.clone().fromBufferAttribute(verts,i+n)
      mesh.localToWorld(p);p.project(camera)
      const x=rect.left+(1+p.x)*rect.width/2,y=rect.top+(1-p.y)*rect.height/2
      bounds[0]=Math.min(bounds[0],x);bounds[1]=Math.min(bounds[1],y)
      bounds[2]=Math.max(bounds[2],x);bounds[3]=Math.max(bounds[3],y)
      triangle.push([x,y,p.z])
    }
    const [a,b,c]=triangle,area=Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/2
    if(area>2)face.push({x:(a[0]+b[0]+c[0])/3,y:(a[1]+b[1]+c[1])/3,depth:(a[2]+b[2]+c[2])/3})
  }
  return {state:mesh.userData.articlesState,bounds,pick:face.sort((a,b)=>a.depth-b.depth)[0],
    triangles:verts.count/3,camera:[camera.left,camera.top,...camera.matrixWorld.elements]}
}
async function stableArch(page){
  let old,current,count=0
  for(let frame=0;frame<120&&count<3;frame++){
    await page.evaluate(()=>new Promise(requestAnimationFrame));current=await page.evaluate(readArch)
    if(!current)continue
    const signature=JSON.stringify(current.camera)
    count=signature===old?count+1:0;old=signature
  }
  assert.equal(count,3);return current
}
export async function checkArticles({people,withChart,state,locate,snapshot,openWorker,getDB}){
  const [carrier,reader]=people
  await mkdir(out,{recursive:true})
  const due=JSON.parse((await snapshot()).state).due
  async function restore(w){
    const old=await snapshot()
    assert.equal(w.due,due)
    const saved=await getDB().prepare('UPDATE crw_sea SET revision=revision+1,state=? WHERE id=1 AND revision=?')
      .bind(JSON.stringify(w),old.revision).run()
    assert.equal(saved.meta.changes,1)
  }
  const v=await state(carrier),packet=v.relief.quotes.find(q=>q.port===65&&q.from===108&&q.course==='outside')
  assert.ok(packet,'A current relief booking from the returning station')
  const filed=await carrier.user.request('/orders',{tide:v.tide,policy:v.me.policy,order:{type:'packet',course:packet.course,from:packet.from,call:packet.call}})
  assert.equal(filed.status,200)
  const travelled=settle(await snapshot(),packet.arrival)
  await restore(travelled)
  const own=await state(carrier),other=await state(reader),q=own.diplomacy.offer
  assert.equal(own.relief.delivery.result,'delivered');assert.equal(q.tile,68)
  assert.equal(q.fee,2);assert.equal(own.diplomacy.term,3);assert.equal(other.diplomacy.offer,null)
  const before=await snapshot(),passed=settle(before,own.tide+1)
  const signed=await withChart(carrier,390,async(page,use)=>{
    await locate(page,use,'tile-68')
    await page.getByText(/3 tides of pilotage if ratified/).waitFor()
    const button=page.locator('#deck-action')
    assert.match(await button.innerText(),/File articles.*2 stores/)
    const [accepted]=await Promise.all([page.waitForResponse(r=>r.url()===origin+'/orders'&&r.request().method()==='POST'),use(button)])
    assert.equal(accepted.status(),200);assert.equal((await accepted.json()).me.order.type,'articles')
    await button.getByText('Articles filed').waitFor()
  })
  assert.deepEqual(signed,['/orders'])
  const observer=await state(reader)
  assert.deepEqual(observer.diplomacy,other.diplomacy);assert.equal(observer.kingdoms[carrier.seat].order,undefined)
  const pending=await withChart(reader,1120,async(page,use)=>{
    await locate(page,use,'tile-68')
    assert.equal((await stableArch(page)).state,'unsigned')
    assert.equal(await page.getByRole('button',{name:/File articles|Articles filed/}).count(),0)
  })
  assert.deepEqual(pending,[])
  const sealed=await snapshot(),done=settle(sealed,own.tide+1)
  assert.deepEqual(done,settle(sealed,own.tide+1))
  assert.equal(done.kingdoms[carrier.seat].stores,passed.kingdoms[carrier.seat].stores-2)
  assert.equal(done.kingdoms[carrier.seat].articles.until,done.tide+3)
  let camera,closedRight
  for(const [phase,world] of [['unsigned',passed],['open',done]]){
    await restore(world);await openWorker()
    const rejoined=await Promise.all([state(reader),state(carrier)])
    for(const view of rejoined){assert.equal(view.tide,done.tide);assert.equal(publicArticles(view),phase)}
    assert.equal(rejoined[0].diplomacy.offer,null);assert.equal(rejoined[0].diplomacy.active,null)
    assert.equal(rejoined[0].kingdoms[carrier.seat].order,undefined)
    assert.equal(Boolean(rejoined[1].diplomacy.active),phase==='open')
    if(phase==='open')assert.equal(rejoined[1].diplomacy.active.until,done.tide+3)
    for(const width of phase==='open'?[1120,390]:[1120]){
      const beforeRead=await snapshot(),reads=await withChart(reader,width,async(page,use)=>{
        await locate(page,use,'tile-68')
        const note=page.locator('#deck-detail'),expected=phase==='open'?/Pilotage for charter holders/:/No current harbour articles/
        assert.match(await note.innerText(),expected)
        await use(page.locator('#deck-close'))
        await use(page.locator('#deck-plus'))
        const pose=await stableArch(page),[l,t,r,b]=pose.bounds
        assert.equal(pose.state,phase);assert.ok(l>=0&&r<width&&t>=0&&b<=(width===390?844:740),JSON.stringify(pose))
        assert.ok(r-l>25&&b-t>35)
        if(width===1120){
          if(camera){assert.deepEqual(pose.camera,camera);assert.ok(r>closedRight+5,'Flag extends past the bare pole')}
          else{camera=pose.camera;closedRight=r}
        }
        const {x,y}=pose.pick
        assert.equal(await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,{x,y}),'coast-canvas')
        await page.screenshot({path:out+'/articles-'+(phase==='open'?'ratified':'unsigned')+'-'+width+'.png'})
        if(width===390)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y)
        await note.getByText(expected).waitFor()
        await use(page.locator('#deck-view'))
        assert.equal(await page.getByLabel('Select a place on the strategic map').inputValue(),'tile-68')
        assert.match(await note.innerText(),expected)
        console.log('Roadstead',JSON.stringify({phase,width,tide:world.tide,bounds:pose.bounds.map(Math.round),triangles:pose.triangles}))
      })
      assert.deepEqual(reads,[]);assert.equal((await snapshot()).state,beforeRead.state)
    }
  }
  // A distinct controlled branch, matching roadsteads.test's public change
  // of station ownership. This does not claim a player won a simulated raid.
  const occupied=structuredClone(done)
  assert.equal(occupied.owners[q.port],q.sponsor)
  occupied.owners[q.port]=null
  await restore(occupied);await openWorker()
  const [holder,visitor]=await Promise.all([state(carrier),state(reader)])
  assert.equal(publicArticles(holder),'suspended');assert.equal(publicArticles(visitor),'suspended')
  assert.equal(holder.diplomacy.active.open,false);assert.equal(visitor.diplomacy.active,null)
  assert.equal(holder.routes.some(r=>r.station===q.port&&r.to===q.tile),false)
  const suspended=await withChart(reader,390,async(page,use)=>{
    await locate(page,use,'tile-68')
    const model=await stableArch(page)
    assert.equal(model.state,'suspended')
    assert.match(await page.locator('#deck-detail').innerText(),/Charter pilotage suspended/)
    await use(page.locator('#deck-view'))
    assert.match(await page.locator('#deck-detail').innerText(),/Charter pilotage suspended/)
  })
  assert.deepEqual(suspended,[])
  const expired=settle({state:JSON.stringify(done)},done.tide+3)
  await restore(expired);await openWorker()
  assert.equal(publicArticles(await state(reader)),'unsigned')
  assert.equal((await state(carrier)).diplomacy.active,null)
  const end=await withChart(reader,390,async(page,use)=>{
    await locate(page,use,'tile-68')
    assert.equal((await stableArch(page)).state,'unsigned')
    assert.match(await page.locator('#deck-detail').innerText(),/No current harbour articles/)
  })
  assert.deepEqual(end,[])
  console.log('Packet delivery T'+own.tide+', ratified T'+done.tide+' for 2 stores, returned to the unsigned desk T'+expired.tide+'.')
}

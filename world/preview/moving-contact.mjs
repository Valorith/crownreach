import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'

export const studyContact=process.argv.includes('--contact-study')
const baseline=process.argv.includes('--contact-before')
export function observedCamera(source){
  return studyContact&&baseline?execFileSync('git',['show','be7c828:world/coast-camera.js'],{encoding:'utf8'}):source
}

// Local browser instrumentation. Replay two poses of an earned trip; all events,
// camera projection, terrain occlusion and selection dispatch use the game itself.
export function observeContact(source){
  if(!studyContact)return source
  const downBased=source.includes('const v=contactTarget(a);')
  const dispatch=downBased?'const v=contactTarget(a);':'const v=pick(e.clientX,e.clientY);'
  assert.ok(source.includes(dispatch))
  return source.replace('const trip=marchTravel,dir=', 'window.observedLeg=marchTravel.curve;const trip=marchTravel,dir=')
    .replace(dispatch,dispatch+'if(window.contactTrace)window.contactTrace.selected=v;')
    .replace('  function local(x,y)',`  let trial=null
    function poseContact(t){
      if(trial.cart)poseDray(t)
      else{
        const curve=window.observedLeg,dir=curve.getTangent(t)
        trial.mesh.position.copy(curve.getPoint(t));trial.mesh.rotation.y=-Math.atan2(dir.z,dir.x)
      }
      trial.mesh.updateMatrixWorld(true)
    }
    window.startContact=({cart,scale,edge,reverse})=>{
      const mesh=cart?dray:caravan
      trial={mesh,cart,position:mesh.position.clone(),rotation:mesh.rotation.clone(),focus:focus.clone(),span}
      poseContact(cart ? .06 : .84)
      zoomAnchor=null;span=targetSpan=scale;focus.set(mesh.position.x,mesh.position.z);goal.copy(focus);recamera()
      const point=mesh.localToWorld(cart?new T.Vector3(0,.31,.01):new T.Vector3(-.28,.48,0))
      const box=canvas.getBoundingClientRect(),x=box.left+(edge==='left'?4:edge==='right'?w-4:w/2),y=box.top+h*.51
      placeAnchor({point,x,y})
      if(reverse)poseContact(cart ? .98 : .96)
      renderer.render(scene,camera)
      window.contactTrace={}
      return [x,y]
    }
    window.shiftContact=reverse=>{poseContact(reverse?(trial.cart ? .06 : .84):(trial.cart ? .98 : .96));renderer.render(scene,camera)}
    window.paintedWater=()=>{
      // Locate a real trailing hull pixel that becomes open water on the next
      // paint. Both transforms come from the paid trip's recorded sea leg.
      const mesh=trial.mesh,project=p=>{
        p.project(camera);return [(p.x+1)*w/2,(1-p.y)*h/2]
      }
      const hood=()=>project(mesh.localToWorld(new T.Vector3(-.28,.48,0)))
      const from=hood()
      let next=.84,end=from
      while(next<.95&&Math.hypot(end[0]-from[0],end[1]-from[1])<24){
        next+=.001;poseContact(next);end=hood()
      }
      poseContact(.84)
      const distance=Math.hypot(end[0]-from[0],end[1]-from[1]),points=[]
      for(let offset=0;offset<=48;offset+=2){
        const x=Math.round(from[0]-(end[0]-from[0])*offset/distance),y=Math.round(from[1]-(end[1]-from[1])*offset/distance)
        const face=hitsAt(x,y)[0];if(face&&mesh.getObjectById(face.object.id))points.push([x,y])
      }
      poseContact(next)
      const point=points.find(([x,y])=>!hitsAt(x,y).length)
      if(!point)throw Error('No exposed trailing hull pixel')
      for(const t of [.84,next]){
        poseContact(t);renderer.render(scene,camera);recordPose(freightPoses[0],mesh,performance.now())
      }
      return point
    }
    window.endContact=()=>{
      trial.mesh.position.copy(trial.position);trial.mesh.rotation.copy(trial.rotation)
      focus.copy(trial.focus);goal.copy(focus);span=targetSpan=trial.span;trial=null;recamera();renderer.render(scene,camera)
    }
    for(const type of ['pointerdown','pointerup','pointercancel']){
      canvas.addEventListener(type,e=>{
        if(!trial)return
        ray.setFromCamera(local(e.clientX,e.clientY),camera)
        const hit=sceneHits().find(h=>h.object.visible)
        const point=pick(e.clientX,e.clientY)
        window.contactTrace[type]={point,unit:!!hit&&!!trial.mesh.getObjectById(hit.object.id),x:e.clientX,y:e.clientY,
          scroll:[scrollX,scrollY],trusted:e.isTrusted,frame:renderer.info.render.frame}
      },true)
    }
  function local(x,y)`)
}

export async function contactTrials(page,touch,cart){
  if(!studyContact)return
  const cdp=touch?await page.context().newCDPSession(page):null
  let scored=0,correct=0,neighbor=0,neighborCorrect=0,cancelled=0
  const touchEvent=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{id:1,x,y}]})
  try{
    for(const scale of [6,10])for(const edge of ['center','left','right'])for(const mode of ['leave','enter',...(edge==='center'?['drag','cancel']:[])]){
      await page.locator('#coast-canvas').press('Escape')
      const reverse=mode==='enter'
      const [x,y]=await page.evaluate(args=>window.startContact(args),{cart,scale,edge,reverse})
      try{
        if(cdp)await touchEvent('touchStart',x,y)
        else{await page.mouse.move(x,y);await page.mouse.down()}
        await page.evaluate(reverse=>window.shiftContact(reverse),reverse)
        if(mode==='drag'){
          if(cdp){await touchEvent('touchMove',x+19,y);await touchEvent('touchMove',x,y)}
          else{await page.mouse.move(x+19,y);await page.mouse.move(x,y)}
        }
        if(mode==='cancel'&&!cdp)await page.keyboard.press('Escape')
        if(cdp)await touchEvent(mode==='cancel'?'touchCancel':'touchEnd');else await page.mouse.up()
        const t=await page.evaluate(()=>window.contactTrace)
        assert.ok(t.pointerdown?.trusted,JSON.stringify({scale,edge,mode,t}))
        if(mode==='cancel'||mode==='drag'){
          if(!baseline)assert.equal(t.selected,undefined)
          if(t.selected===undefined)cancelled++
          continue
        }
        const d=t.pointerdown,u=t.pointerup
        assert.ok(u.trusted&&u.frame>d.frame&&Math.hypot(d.x-u.x,d.y-u.y)<1)
        assert.deepEqual(u.scroll,d.scroll)
        // A water pixel or the exact same semantic site at both poses cannot diagnose drift.
        if(d.unit===u.unit||JSON.stringify(d.point)===JSON.stringify(u.point))continue
        const ok=JSON.stringify(t.selected)===JSON.stringify(d.point)
        if(reverse){neighbor++;if(ok)neighborCorrect++}else{scored++;if(ok)correct++}
        if(!baseline)assert.ok(ok,JSON.stringify({scale,edge,mode,t}))
      }finally{await page.evaluate(()=>window.endContact())}
    }
    if(cdp&&!cart&&!baseline){
      let checked=0
      for(const state of ['recent','expired','reduced']){
        await page.locator('#coast-canvas').press('Escape')
        await page.emulateMedia({reducedMotion:state==='reduced'?'reduce':'no-preference'})
        await page.evaluate(()=>window.startContact({cart:false,scale:6,edge:'center',reverse:false}))
        try{
          const [x,y]=await page.evaluate(()=>window.paintedWater())
          if(state==='expired')await page.waitForTimeout(130)
          await touchEvent('touchStart',x,y);await touchEvent('touchEnd')
          const t=await page.evaluate(()=>window.contactTrace)
          assert.equal(t.pointerdown.point,null)
          assert.equal(t.selected?.region??null,state==='recent'?'market':null,state+JSON.stringify(t))
          checked++
        }finally{await page.evaluate(()=>window.endContact())}
      }
      console.log('PAINTED CONTACT current/expired/reduced',checked)
    }
    console.log('CONTACT',cart?'cart':'hull',touch?'390 touch':'1120 mouse',baseline?'before':'after',JSON.stringify({correct,scored,neighborCorrect,neighbor,cancelled}))
    assert.ok(scored>=3&&neighbor>=3,'Need distinct exposed unit and ground faces at several camera positions.')
  }finally{if(cdp)await cdp.detach();await page.locator('#coast-canvas').press('Escape')}
}

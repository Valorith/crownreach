import {berthSignal} from '/foothold.js'
import {publicArticles} from '/articles-pennant.js'
import {articlesArch} from '/coast-mesh.js'
import {shellStairDry,rainward} from '/jungle-catalog.js'
import {buildRainward,sedgeFerryBerth,bendBerth,floodSill,setSillHeight,setSillBoarding,sillWalk,crownleafPortage,shellStairWalk,shellStair,crownleafGear,coilCarrier,reedWorks,reedCanoe} from '/jungle-mesh.js'
import {buildWhiteReach,blueGate,setIcePosition,winterBerth,winterWork,winterCarrier,loadingSledge,pitchTrain,pitchParcel} from '/winter-mesh.js'
import {whiteReach,iceRoadState,dispatchModel} from '/winter-catalog.js'
import {alderStage} from '/supply-line.js'
import {ochre,reedbankWard,rowanBay,dustAt,towpathPhase,slipBoard} from '/regional-catalog.js'
import * as T from '/three.module.min.js'
import {greatSites as sites,ferryEdges,openEdges} from '/geography.js'
import {marketStall,reedbank,wardCorners,rowanSurvey,wardRig,returnStandard,supplyCord,coastalWatch,pearlDaymark,downsGate,estateGranary,granaryStakes,harbourRing,geography,hexRadius,buildLand,rillwaterWorks,millpoolFerry,shoreSide,shipMesh,picket,companyMesh,seatInks,ferryPiece,freightMiniature,freightWharves,hasFreightQuay,dischargePoint,receiptCrate,buildMarch,notchDrifts,roseRoadArm,slipDayboard,regionalPosition,saltTrain,hoistedSalt,marketLoads,tamariskReserve,wellSaltCart,tamariskTrack} from '/coast-mesh.js'

const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
const white='#ffe5a5',mint='#a5e9d2'
// Bake a small distance field from the real land centres once. No per-tile shader loops.
const southPan=Math.max(12,...geography.map(p=>p.z+1))
const seaDepth=Math.max(30*hexRadius,...geography.map(p=>(p.z+2*hexRadius)*2))
function depthChart(points=geography,extent=48){
  extent*=hexRadius
  const width=Math.round(extent*256/(48*hexRadius)),height=Math.round(seaDepth*160/(30*hexRadius)),bytes=new Uint8Array(width*height)
  for(const p of points){
    const cx=(p.x/extent+.5)*width,cy=(p.z/seaDepth+.5)*height,r=width/extent*2*hexRadius
    for(let y=Math.max(0,Math.floor(cy-r));y<Math.min(height,cy+r+1);y++)
      for(let x=Math.max(0,Math.floor(cx-r));x<Math.min(width,cx+r+1);x++){
        const d=Math.hypot((x+.5-cx)*extent/width,(y+.5-cy)*seaDepth/height)
        const val=Math.round(255*clamp((2.0-d/hexRadius)/1.2,0,1))
        bytes[y*width+x]=Math.max(bytes[y*width+x],val)
      }
  }
  const tex=new T.DataTexture(bytes,width,height,T.RedFormat);tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true;return tex
}
const waterVertex=`
varying vec3 wp;
void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}
`
const waterFragment=`
varying vec3 wp;
uniform sampler2D shoals;uniform float chartWidth;uniform float chartDepth;uniform float clock;uniform vec2 front;uniform float strength;
float hash(vec2 p){return fract(sin(dot(p,vec2(57.2,119.1)))*4375.17);}
float noise(vec2 p){vec2 f=fract(p);f=f*f*(3.-2.*f);vec2 i=floor(p);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
void main(){
 vec2 p=wp.xz;float current=noise(p*.26)+.4*noise(p*.75);
 vec3 sea=mix(vec3(.098,.380,.455),vec3(.235,.610,.650),smoothstep(.10,1.37,current+.16*sin(p.y*.23)));
 float shallow=texture2D(shoals,p/vec2(chartWidth,chartDepth)+.5).r;
 sea=mix(sea,vec3(.45,.80,.73),smoothstep(.08,.91,shallow)*.88);
 float wash=sin(shallow*24.-clock*1.2+noise(p*2.8)*3.);
 sea+=vec3(.075,.095,.075)*smoothstep(.78,.99,wash)*smoothstep(.12,.82,shallow);
 float squall=(1.-smoothstep(1.7,6.5,length((p-front)*vec2(.79,1.))))*strength;
 sea=mix(sea,vec3(.18,.33,.40),squall*.78);
 float row=p.y*8.+p.x*1.8+noise(p*.8)*2.8+clock*(.55+squall);
 float crest=smoothstep(.72,1.,sin(row))*smoothstep(.57,.89,noise(vec2(p.x*1.6+clock*.08,p.y*5.)));
 float fleck=smoothstep(.65,.95,noise(p*vec2(7.,3.)))*smoothstep(.44,.76,current);
 sea+=vec3(.29,.27,.20)*crest*(.36+.52*fleck+squall*.2);
 gl_FragColor=vec4(sea,1.);
}`
function line(points,tint,alpha=1){
  return new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:tint,transparent:alpha<1,opacity:alpha,depthWrite:false}))
}
function ring(id,radius,tint){
  const {x,y,z}=geography[id],pts=[]
  for(let j=0;j<=6;j++){const a=j*Math.PI/3;pts.push(new T.Vector3(x+Math.sin(a)*radius*hexRadius,y+.035,z+Math.cos(a)*radius*hexRadius))}
  return line(pts,tint,.95)
}
function disposeObject(o){o.traverse(k=>{k.geometry?.dispose();if(k.material)k.material.dispose()})}
function clearGroup(g){for(const o of [...g.children]){g.remove(o);disposeObject(o)}}
function sailingLane(a,b,exposed){
  const from=geography[a],to=geography[b],len=Math.hypot(to.x-from.x,to.z-from.z)
  const points=[]
  const bend=a===35 && b===58?1.65:Math.min(.80,len*.12)*(exposed?-1:1)
  for(let j=0;j<=24;j++){const t=j/24,n=Math.sin(t*Math.PI)*bend
    points.push(new T.Vector3(from.x+(to.x-from.x)*t-(to.z-from.z)*n/len,.034,from.z+(to.z-from.z)*t+(to.x-from.x)*n/len))
  }
  const m=new T.LineDashedMaterial({color:exposed?'#f6d59b':'#c5e5d8',dashSize:exposed?.34:.14,gapSize:exposed?.28:.15,transparent:true,opacity:exposed?.68:.51,depthWrite:false})
  const path=new T.Line(new T.BufferGeometry().setFromPoints(points),m);path.computeLineDistances();return path
}
function weatherStrokes(){
  const pos=[]
  for(let i=0;i<64;i++){
    const a=i*2.399963,r=Math.sqrt(i/64)*3.6,x=Math.sin(a)*r,z=Math.cos(a)*r,h=.35+(i%7)*.18
    pos.push(x,h,z,x-.065,h-.13,z+.023)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  return new T.LineSegments(g,new T.LineBasicMaterial({color:'#cfdddd',transparent:true,opacity:.33,depthWrite:false}))
}
export function makeCoast(canvas,{select,onCamera,onLost,onRestored,onPan}){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'})
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
  renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<600?1.35:1.55))
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
  const scene=new T.Scene();scene.background=new T.Color('#6fb3b8')
  scene.add(new T.HemisphereLight('#f3f7fa','#a9c6d4',1.62))
  const sun=new T.DirectionalLight('#ffe9c0',2.2);sun.position.set(-17*hexRadius,25*hexRadius,10*hexRadius);scene.add(sun)
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{left:-25*hexRadius,right:25*hexRadius,top:23*hexRadius,bottom:-23*hexRadius,near:.1,far:76*hexRadius})
  sun.shadow.bias=-.00035;sun.shadow.normalBias=.013;scene.add(sun.target)
  const built=buildLand();scene.add(built.ground,built.shallows)
  const millSite=sites.find(s=>s.landmark==='mill')
  const mill=millSite?rillwaterWorks(millSite.id):null
  if(mill)scene.add(mill.group)
  let millStart=null,millPaid=false,poolModel=null,poolMotion=null,poolPosition=0
  const waterMat=new T.ShaderMaterial({vertexShader:waterVertex,fragmentShader:waterFragment,
    uniforms:{shoals:{value:depthChart()},chartWidth:{value:48*hexRadius},chartDepth:{value:seaDepth},clock:{value:0},front:{value:new T.Vector2()},strength:{value:0}}})
  const water=new T.Mesh(new T.PlaneGeometry(500,500),waterMat);water.rotation.x=-Math.PI/2;scene.add(water)
  const borders=new T.Group(),markers=new T.Group(),motion=new T.Group(),selection=new T.Group()
  const lanes=new T.Group()
  for(const [a,b] of ferryEdges)lanes.add(sailingLane(a,b,false))
  for(const [a,b] of openEdges)lanes.add(sailingLane(a,b,true))
  const ferry=sailingLane(35,58,false);lanes.add(ferry);lanes.visible=false
  const rain=weatherStrokes()
  scene.add(borders,markers,motion,selection,lanes,rain)
  // Ambient life: one small flock wheeling over the home water. A single
  // unlit mesh whose nine triangles are re-posed each frame, so it costs one
  // draw call and is never a pick target.
  const gullCount=3,gullSpots=new Float32Array(gullCount*27)
  const gullShape=new T.BufferGeometry();gullShape.setAttribute('position',new T.BufferAttribute(gullSpots,3))
  const gulls=new T.Mesh(gullShape,new T.MeshBasicMaterial({color:'#fffdf4',side:T.DoubleSide}))
  gulls.frustumCulled=false;gulls.visible=false;scene.add(gulls)
  const gullHome=new T.Vector3()
  function poseGulls(){
    for(let g=0;g<gullCount;g++){
      const turn=time*(.34+g*.07)+g*2.1,reach=(1.5+g*.55)*hexRadius,lift=5.2+g*.5+Math.sin(time*.8+g)*.22
      const x=gullHome.x+Math.cos(turn)*reach,z=gullHome.z+Math.sin(turn)*reach*.72
      const fx=-Math.sin(turn),fz=Math.cos(turn)*.72,n=Math.hypot(fx,fz)||1,ax=fx/n,az=fz/n,sx=-az,sz=ax
      const beat=Math.sin(time*(5.6+g*.5)+g*1.7),tip=.1+beat*.13,o=g*27
      const put=(i,along,side,up)=>{gullSpots[o+i*3]=x+ax*along+sx*side;gullSpots[o+i*3+1]=lift+up;gullSpots[o+i*3+2]=z+az*along+sz*side}
      put(0,.06,0,0);put(1,-.045,0,0);put(2,-.1,.34,tip)
      put(3,.06,0,0);put(4,-.045,0,0);put(5,-.1,-.34,tip)
      put(6,.17,0,-.012);put(7,-.13,.03,-.02);put(8,-.13,-.03,-.02)
    }
    gullShape.attributes.position.needsUpdate=true
  }
  let selectPop=0,selectHub=null
  // Market stalls stand beside the title picket of the tile that holds them.
  const stalls=new T.Group();let stallKey='';scene.add(stalls)
  const sailing=new T.Group(),cargoScene=new T.Group(),wharves=freightWharves()
  wharves.visible=false;scene.add(sailing,cargoScene,wharves)
  let planKey='',packetKey='',handover=null,lift=null
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,190),ray=new T.Raycaster(),sea=new T.Plane(new T.Vector3(0,1,0),0)
  let view,sel=null,w=1,h=1,span=8,targetSpan=8,time=0,lastDraw=0,raf=0,dirty=true,seen=true,initialized=false,markKey,outlineKey,anim=null,packet=null,crew=null
  // The historic ferry bends west into clear water before rounding Pearl Roads.
  const delta=new T.Vector2(-1,.24).normalize()
  const crossing=new T.Vector3(geography[58].x+delta.x*hexRadius,0,geography[58].z+delta.y*hexRadius)
  let landing=null,landingKey='',pickedUnit=null
  let focus=new T.Vector2(),goal=new T.Vector2(),pointer=new Map(),gesture=false,pinch=0,active=true
  let village=null,villageStage='',carpenters=null,survey=null
  let receivingSalt=null
  let yardLoads=null,loadSignature='',passDrifts=null,roadArm=null,inland=null,caravan=null,caravanMode=null,marchPath='',marchTravel=null,marchSelection=null
  const trail=new T.Group(),transfer=new T.Group();scene.add(trail,transfer)
  let liftSalt=null,paidSalt=null
  function landingBales(visible){
    if(visible&&!paidSalt){
      paidSalt=hoistedSalt(false)
      const dock=regionalPosition(ochre.nodes.market)
      paidSalt.position.set(dock.x-1.40,.195,dock.z-1.02)
      paidSalt.userData.regionNode='market';scene.add(paidSalt)
    }
    if(paidSalt)paidSalt.visible=visible
  }
  function clearShift(){clearGroup(transfer);liftSalt=null}
  function poseDistrict(progress){
    const d=carpenters.district
    if(!d)return
    const attribute=carpenters.attribute,{start,roadEnd,frameEnd,x,y,z,rest}=d
    for(let i=0;i<rest.length;i+=3){
      const at=start+i,road=at<roadEnd,frame=at<frameEnd
      // Reveal the graded road from Amber one face at a time; seat the bents before the canopy.
      const t=road?clamp((progress*2.7-i/(roadEnd-start))*6,0,1):
        clamp((progress-(frame ? .34 : .60))/(frame ? .43 : .40),0,1)
      const k=t*t*(3-2*t),corner=i-i%9
      const ax=road?rest[corner]:x,ay=road?rest[corner+1]:y,az=road?rest[corner+2]:z
      attribute.array[at]=ax+(rest[i]-ax)*k
      attribute.array[at+1]=ay+(rest[i+1]-ay)*k
      attribute.array[at+2]=az+(rest[i+2]-az)*k
    }
    attribute.addUpdateRange(start,rest.length)
    const phase=progress===1?'settled':progress<.34?'lane':progress<.60?'frame':'canopy'
    if(canvas.dataset.rowanWork!==phase){canvas.dataset.rowanWork=phase;renderer.shadowMap.needsUpdate=true}
  }
  function poseReceiving(progress){
    const {attribute,offset,rest}=receivingSalt
    const t=progress*progress*(3-2*progress),slide=1-t
    for(let i=0;i<rest.length;i+=3){
      attribute.array[offset+i]=rest[i]-.41*slide
      attribute.array[offset+i+1]=rest[i+1]-.13*slide+.035*Math.sin(Math.PI*t)
    }
    attribute.clearUpdateRanges();attribute.addUpdateRange(offset,rest.length);attribute.needsUpdate=true
    if(progress===1){receivingSalt=null;canvas.dataset.rowanSalt='stored';renderer.shadowMap.needsUpdate=true}
  }
  function poseWard(progress){
    if(!carpenters)return
    const {attribute,parts,level,rig}=carpenters
    const hoistOffset=-.34*(1-progress*progress*(3-2*progress))
    attribute.clearUpdateRanges()
    for(const [index,part] of parts.entries()){
      const {offset,rest}=part
      // Floor planks travel from the handcart in laying order. The rig lifts the
      // assembled roof as one cap, leaving the previously paid floor in place.
      const t=level===1?clamp(progress*2.1-index*.1375,0,1):progress
      const eased=t*t*(3-2*t),left=1-eased
      const dx=level===1?-(.036+index*.08)*left:0
      const dy=level===1?left*(.17-index*.009)+.19*Math.sin(Math.PI*t):hoistOffset
      const dz=level===1?.11*left:0
      for(let i=0;i<rest.length;i+=3){
        attribute.array[offset+i]=rest[i]+dx
        attribute.array[offset+i+1]=rest[i+1]+dy
        attribute.array[offset+i+2]=rest[i+2]+dz
      }
      attribute.addUpdateRange(offset,rest.length)
    }
    poseDistrict(progress)
    attribute.needsUpdate=true
    if(rig)rig.userData.lift(hoistOffset)
    if(progress===1){
      if(rig){scene.remove(rig);disposeObject(rig)}
      village.geometry.boundingSphere.radius=carpenters.finishedRadius
      carpenters=null
      canvas.dataset.wardWork='settled';renderer.shadowMap.needsUpdate=true
    }
  }
  let rowanPegs=null
  function showRowanSurvey(show){
    if(Boolean(rowanPegs)===show)return
    if(show){rowanPegs=rowanSurvey();scene.add(rowanPegs)}
    else{scene.remove(rowanPegs);disposeObject(rowanPegs);rowanPegs=null}
    canvas.dataset.rowanPlan=show?'pegged':'clear';renderer.shadowMap.needsUpdate=true;wake()
  }
  function setWardSurvey(planned){
    if(Boolean(planned)===Boolean(survey))return
    if(planned){survey=wardRig(true);scene.add(survey)}
    if(!planned&&survey){scene.remove(survey);disposeObject(survey);survey=null}
    canvas.dataset.wardSurvey=String(Boolean(survey));renderer.shadowMap.needsUpdate=true
  }
  let reservePiece=null,reserveKey='',reserveLeg=null
  function poseReserve(plan,fill){
    const p=regionalPosition(ochre.nodes.well)
    const cistern=plan==='cistern',travel=1-fill
    reservePiece.position.set(p.x+.51,p.y+(cistern ? .075+.165*fill : .084+.061*fill),
      p.z-.14+(cistern?0:.24+.39*travel))
    // The skid crosses the last strip of salt pan; brine spreads inside its fixed rim.
    const fromCart=reserveLeg?.fromCart&&!cistern
    if(fromCart){
      const track=tamariskTrack(.40)
      reservePiece.position.x+=travel*(track.x-reservePiece.position.x)
      reservePiece.position.z+=travel*(track.z-reservePiece.position.z)
    }
    const arrival=fromCart?1:Math.min(1,fill*(cistern?2.4:4))
    reservePiece.scale.set(arrival,cistern?1:arrival,arrival)
    reservePiece.visible=fromCart||fill>0
  }
  function finishReserve(){
    const {plan,held}=reserveLeg
    poseReserve(plan,held?1:0);reserveLeg=null
    canvas.dataset.wellReserve=held?'stored':'empty';renderer.shadowMap.needsUpdate=true
  }
  function setReserve(works,prior){
    const key=works?[works.built,works.plan,works.held].join('/'):''
    if(reserveKey===key)return
    if(reserveLeg)finishReserve()
    reserveKey=key
    if(!works||reservePiece?.userData.plan!==works.plan){
      if(reservePiece){scene.remove(reservePiece);disposeObject(reservePiece);reservePiece=null}
      if(works){
        reservePiece=tamariskReserve(works.plan);reservePiece.userData.plan=works.plan;scene.add(reservePiece)
      }
    }
    if(!works){delete canvas.dataset.wellReserve;return}
    const {plan,held}=works,previous=prior?.interregions?.regions[0]?.wellWorks,p=regionalPosition(ochre.nodes.well)
    const witnessed=prior?.tide+1===view.tide&&previous?.built===works.built&&previous?.plan===plan&&
      previous.held!==held&&(held||works.released===view.tide)&&active&&seen&&!document.hidden&&
      !reduced.matches&&!isWide()&&Math.hypot(focus.x-p.x,focus.y-p.z)<span
    if(witnessed){
      reserveLeg={plan,held,fromCart:held&&prior.interregions?.winter?.panLift?.cartDue===view.tide&&view.interregions.winter.panLift.received===view.tide,start:performance.now()};poseReserve(plan,held?0:1)
      canvas.dataset.wellReserve=held?'receiving':'releasing'
    }else{
      poseReserve(plan,held?1:0);canvas.dataset.wellReserve=held?'stored':'empty'
    }
    renderer.shadowMap.needsUpdate=true
  }
  let dray=null,drayStart=null
  function poseDray(progress){
    const u=1.38-.98*progress,p=tamariskTrack(u)
    const pitch=Math.atan2(tamariskTrack(u+.04).y-tamariskTrack(u-.50).y,.54)
    const roll=Math.atan2(tamariskTrack(u,-.18).y-tamariskTrack(u,.18).y,.36)
    dray.position.set(p.x,p.y,p.z)
    dray.rotation.set(roll,Math.atan(.12),pitch,'YXZ')
  }
  function setDray(due,prior){
    if(!due){
      if(dray){scene.remove(dray);disposeObject(dray);dray=null;drayStart=null;renderer.shadowMap.needsUpdate=true}
      return
    }
    if(dray)return
    dray=wellSaltCart();scene.add(dray)
    poseDray(0)
    const witnessed=prior?.tide+1===view.tide&&!prior.interregions?.winter?.panLift?.cartDue&&
      seen&&active&&!document.hidden&&!reduced.matches&&!isWide()&&
      focus.distanceTo(new T.Vector2(dray.position.x,dray.position.z))<span
    drayStart=witnessed?performance.now():null
    poseDray(witnessed?0:1);renderer.shadowMap.needsUpdate=true
  }
  let slipMarker=null
  function setYardLoads(m,prior){
    const mark=slipBoard(m.towpath,view.tide)?.mark??''
    if((slipMarker?.userData.mark??'')!==mark){
      if(slipMarker){scene.remove(slipMarker);disposeObject(slipMarker);slipMarker=null}
      if(mark){slipMarker=slipDayboard(mark);slipMarker.userData.mark=mark;scene.add(slipMarker)}
      canvas.dataset.slipBoard=mark;renderer.shadowMap.needsUpdate=true
    }
    setDray(m.wellWorks&&view.interregions.winter?.panLift?.cartDue,prior)
    setReserve(m.wellWorks,prior)
    const phase=towpathPhase(m.towpath,view.tide),key=[m.riverLots,m.uplandRack,m.wardItem,phase,m.towpath?.used,m.towpath?.towSignal].join('/')
    if(m.riverLots!=null&&key!==villageStage){
      if(carpenters)poseWard(1)
      if(village){scene.remove(village);disposeObject(village)}
      const model=view.interregions.itemEdition?.items[m.wardItem]?.stages[m.uplandRack-1]
      const style=model==='sail-rack'||model==='sail-hall'?'sail':null
      village=reedbank(m.riverLots,phase,m.towpath?.used,m.towpath?.towSignal,m.uplandRack,style);scene.add(village);villageStage=key
      const level=m.uplandRack??0,previous=prior?.interregions?.regions[0],farm=geography[reedbankWard.estate]
      canvas.dataset.wardLevel=String(level);canvas.dataset.wardWork='settled'
      canvas.dataset.rowanWork=level===2?'settled':'unbuilt'
      if(previous&&prior.tide+1===view.tide&&level===(previous.uplandRack??0)+1&&
        active&&seen&&!document.hidden&&!reduced.matches&&!isWide()&&Math.hypot(focus.x-farm.x,focus.y-farm.z)<span){
        const attribute=village.geometry.getAttribute('position'),rig=level===2?wardRig(false):null
        const parts=village.userData.wardParts.map(([offset,end])=>({offset,rest:attribute.array.slice(offset,end)}))
        village.geometry.computeBoundingSphere()
        const bounds=village.geometry.boundingSphere
        const range=village.userData.district
        const district=range?{...range,rest:attribute.array.slice(range.start,range.end)}:null
        carpenters={start:performance.now(),level,parts,district,attribute,rig,finishedRadius:bounds.radius}
        bounds.radius+=.8 // Include the cart-to-sill arc in culling and picking during assembly.
        if(rig)scene.add(rig)
        canvas.dataset.wardWork=level===1?'laying':'raising';poseWard(0)
      }
      renderer.shadowMap.needsUpdate=true
    }
    const factor=view?.interregions?.own?.factor?.source
    const lift=view.interregions.winter?.panLift
    const signature=JSON.stringify([m.supply,m.stock,m.price,m.uplandRack,Math.min(4,m.cured),factor,lift?.primed,Boolean(lift?.landings),m.wellWorks?.plan,m.wellWorks?.fit,m.shore?.state])
    if(signature===loadSignature)return
    if(receivingSalt)poseReceiving(1)
    if(yardLoads){scene.remove(yardLoads);disposeObject(yardLoads)}
    yardLoads=marketLoads(m,factor,lift);scene.add(yardLoads);loadSignature=signature
    if(lift?.primed){
      const p=nodePoint('fennec'),keg=pitchParcel()
      keg.position.set(p.x+.48,p.y+.135,p.z+.81);keg.rotation.z=-.16
      keg.userData.rest=keg.position.clone();keg.userData.regionNode='fennec'
      keg.visible=!carrierLeg?.panHandoff||carrierLeg.unloading
      yardLoads.add(keg);yardLoads.userData.panKeg=keg
    }
    canvas.dataset.panPitch=lift?.primed?'lined':lift?.landings?'spent':'empty'
    const bay=rowanBay(m),farm=geography[reedbankWard.weighhouse]
    canvas.dataset.rowanSalt=bay==='occupied'?'stored':'empty'
    if(bay==='occupied'&&prior?.tide+1===view.tide&&rowanBay(prior.interregions?.regions[0])==='open'&&
        active&&seen&&!document.hidden&&!reduced.matches&&!isWide()&&Math.hypot(focus.x-farm.x,focus.y-farm.z)<span){
      const [offset,end]=yardLoads.userData.rowanSalt,attribute=yardLoads.geometry.getAttribute('position')
      receivingSalt={start:performance.now(),attribute,offset,rest:attribute.array.slice(offset,end)}
      canvas.dataset.rowanSalt='weighing';poseReceiving(0)
    }
  }
  const nodePoint=id=>{const p=regionalPosition(rainward.nodes[id]??whiteReach.nodes[id]??ochre.nodes[id]);return new T.Vector3(p.x,p.y+.045,p.z)}
  const seaStep=([col,row])=>{const p=regionalPosition({col,row});return new T.Vector3(p.x,.09,p.z)}
  function relayPoint(id,water=false){
    const p=nodePoint(id)
    if(water&&id==='slip'){const sea=seaStep(ochre.courses.barge.via.at(-1)[0]);p.lerp(sea,.78);p.y=.04}
    else if(water&&id==='market'){
      if(village){p.x-=1.98;p.z-=.96}
      else p.lerp(seaStep(ochre.courses.barge.via.at(-1).at(-1)),.73)
      p.y=.04
    }
    else{p.x-=.27;p.z+=.36}
    return p
  }
  function legPoints(source,course,index){
    const route=ochre.courses[course],water=route.legs[index]==='barge',from=index?route.stops[index-1]:source
    const middle=route.via[index].map(cell=>{const p=seaStep(cell);if(!water)p.y=.56;return p})
    if(water&&village&&route.stops[index]==='market'){
      // Approach Reedbank from open water, along the outside face of its timber jetty.
      const p=nodePoint('market')
      middle.splice(-2,2,new T.Vector3(p.x-2.20,.04,p.z-2.20),new T.Vector3(p.x-2.02,.04,p.z-1.60))
    }
    return [relayPoint(from,water),...middle,relayPoint(route.stops[index],water)]
  }
  let north=null,ice=null,rack=null,raft=null,carrierLeg=null,icePhase,loftSignature='',raftKey='',lastCarrierTide=-1
  function polarPoint(id){
    if(id==='slip')return relayPoint(id,true)
    if(id==='fennec')return nodePoint(id).add(new T.Vector3(-.51,-.045,1.07))
    const berth=winterBerth(id);if(berth)return new T.Vector3(berth.x,berth.y,berth.z)
    const p=nodePoint(id)
    if(id==='frost')p.add(new T.Vector3(.18,-.059,.96))
    else{p.x-=.19;p.z+=.30}
    if(id==='gate')p.y=.44
    return p
  }
  function winterPoints(source,course,index){
    const c=whiteReach.courses[course],water=c.legs[index]==='cutter'
    const dockApproach=[]
    if((course==='cutter'||course==='pans')&&index===0){
      const shore=regionalPosition(whiteReach.nodes.steps)
      for(const dx of [.42,-.46])dockApproach.push(new T.Vector3(shore.x+dx,.42,shore.z+.48))
    }
    return [polarPoint(index?c.stops[index-1]:source),...c.via[index].map(cell=>{
      const p=seaStep(cell);p.y=water ? .09 : c.legs[index]==='cart'?.47:cell[1]>=-3 ? .13 : .43;return p
    }),...dockApproach,polarPoint(c.stops[index])]
  }
  let company=null,companyLeg=null,companyKey='',companyTide=-1
  function leagueMooring(id){return new T.Vector3(id==='skerry' ? .23:-.29,.015,.14)}
  function packetBerth(id){
    // Moor on the water side of Sedge's drying bank, in the lee of the apron.
    if(id==='plait')return seaStep([-1,10])
    if(id==='bend')return seaStep([0,7]).lerp(seaStep([-1,7]),.19)
    return riverLanding(id).add(leagueMooring(id))
  }
  function packetLeg(run){
    if(run.step){
      const c=rainward.courses[run.course]
      return [packetBerth(run.at),...c.via[run.step].map(seaStep),packetBerth(c.stops[run.step])]
    }
    // Skirt the two shoal tiles east of Sedge before entering the upper channel.
    const approach=[[-1,9],[0,8],[0,7]].map(seaStep)
    if(run.course==='chute')approach.push(...[[0,6],[-1,6],[-2,7]].map(seaStep))
    const dest=rainward.courses[run.course].stops[0]
    const channel=run.course==='chute'?[riverLanding('sill'),...rainward.courses.chute.via[0].slice(1).map(seaStep)]:[]
    return [packetBerth('plait'),...approach,...channel,packetBerth(dest)]
  }
  function showLeague(mode,run){
    const key=mode+'/'+Boolean(run.delivered)
    if(company&&companyKey!==key){scene.remove(company);disposeObject(company);company=null}
    if(!company){company=mode==='canoe'?reedCanoe(run.delivered?0:1,true):winterCarrier(mode==='cutter',true,Boolean(run.delivered));company.scale.setScalar(1.13);scene.add(company);companyKey=key}
    company.userData.regionNode=run.at
    canvas.dataset.leagueMode=mode
  }
  function drawLeague(v,prior){
    if(companyTide===v.tide)return
    companyTide=v.tide;companyLeg=null
    const river=v.interregions?.jungle?.packet,run=river??v.interregions?.fishery?.companyRun
    const last=river?prior?.interregions?.jungle?.packet:prior?.interregions?.fishery?.companyRun
    if(!run){
      if(company){scene.remove(company);disposeObject(company);company=null}
      delete canvas.dataset.leagueAt;delete canvas.dataset.leagueMode;return
    }
    const legs=river?null:whiteReach.courses[run.course].legs,mode=river?'canoe':(legs[run.step]??legs.at(-1))
    canvas.dataset.leagueAt=run.at
    const offset=leagueMooring(run.at)
    if(!reduced.matches&&seen&&prior?.tide+1===v.tide&&last&&!last.delivered&&last.source===run.source&&last.course===run.course&&last.at!==run.at){
      const from=leagueMooring(last.at),path=river?packetLeg(last):winterPoints(run.source,run.course,last.step)
      const ps=river?path:path.map((p,i)=>p.add(from.clone().lerp(offset,i/(path.length-1))))
      showLeague(river?'canoe':legs[last.step],last)
      companyLeg={curve:new T.CatmullRomCurve3(ps),start:performance.now(),mode,run};company.position.copy(ps[0])
    }else{
      showLeague(mode,run);company.position.copy(river?packetBerth(run.at):polarPoint(run.at).add(offset))
      company.rotation.y=mode==='cutter' ? .14:.36
    }
  }
  function sailLeague(now){
    if(!companyLeg)return
    const {curve,start,mode,run}=companyLeg,t=reduced.matches?1:clamp((now-start)/1200,0,1)
    const heading=curve.getTangent(Math.min(.998,t))
    company.rotation.y=-Math.atan2(heading.z,heading.x);company.position.copy(curve.getPoint(t))
    if(mode==='canoe')company.userData.paddle.rotation.x=.48*Math.sin(t*4*Math.PI)
    if(t>.78&&mode==='cutter'){
      const turn=.14-company.rotation.y
      company.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(t-.78)/.22
    }
    if(t===1){const angle=company.rotation.y;showLeague(mode,run);company.position.copy(curve.getPoint(1));company.rotation.y=angle;companyLeg=null}
  }
  let weald=null,sill=null,rigging=null,waterPhase,boardingPhase,riverRise=null,riverHeight=0,cordState=''
  let stairMesh=null
  let wheelStart=null
  let loomWork=null,loomStart=null,loomPhase='empty',loomCount=0,loomKey=''
  function riverLevel(high,continuous){
    if(high===waterPhase)return
    if(!sill){sill=floodSill(waterMat);scene.add(sill)}
    const to=high?1:0
    riverRise=waterPhase!==undefined&&continuous&&seen&&!reduced.matches?{from:riverHeight,to,start:performance.now()}:null
    if(!riverRise){riverHeight=to;setSillHeight(sill,to)}
    waterPhase=high;canvas.dataset.sill=high?'flood':'shoal';renderer.shadowMap.needsUpdate=true
  }
  function updateWeald(v,prior){
    const m=v.interregions?.jungle;if(!m)return
    const stair=m.shellStair?(shellStairDry(v.tide)?'dry':'awash'):''
    if((stairMesh?.userData.stage??'')!==stair){
      if(stairMesh){scene.remove(stairMesh);disposeObject(stairMesh);stairMesh=null}
      if(stair){stairMesh=shellStair(stair==='dry');stairMesh.userData.stage=stair;scene.add(stairMesh)}
      canvas.dataset.shellStair=stair;renderer.shadowMap.needsUpdate=true
    }
    if(!weald){weald=buildRainward();loomWork=crownleafGear()
      scene.add(weald.mesh,loomWork.shuttle,...loomWork.hanks);fitChart()
      waterMat.uniforms.shoals.value.dispose();waterMat.uniforms.shoals.value=depthChart([...geography,...inland.points,...north.points,...weald.points],80)
      waterMat.uniforms.chartWidth.value=80*hexRadius;renderer.shadowMap.needsUpdate=true}
    riverLevel(m.high,prior?.tide+1===v.tide)
    const boarding=m.chute?'canoe':'footpath'
    if(boardingPhase!==boarding){
      setSillBoarding(sill,m.chute);boardingPhase=boarding;canvas.dataset.sillBoarding=boarding;renderer.shadowMap.needsUpdate=true
    }
    const job=v.interregions.own?.braid
    const phase=job?.site!=='loom'?'empty':v.tide<job.ready?'weaving':'coiled'
    const workKey=phase==='empty'?'':job.ready+'/'+job.coils+'/'+phase
    if(workKey!==loomKey){
      loomKey=workKey
      const p=regionalPosition(rainward.nodes.loom)
      const nearby=!isWide()&&Math.hypot(focus.x-p.x,focus.y-p.z)<span
      const consecutive=prior?.tide+1===v.tide
      loomPhase=phase;loomCount=job?.coils??0
      loomStart=consecutive&&phase!=='empty'&&nearby&&seen&&!document.hidden&&!reduced.matches?performance.now():null
      loomWork.pose(phase,loomStart===null?1:0,loomCount);renderer.shadowMap.needsUpdate=true
    }
    // Animate only the owner's newly accepted paired commission or its actual finish.
    if(prior?.tide+1===v.tide&&m.sedgeFit==='wheel'&&job?.site==='plait'&&job.coils===2){
      const last=prior.interregions?.own?.braid,p=regionalPosition(rainward.nodes.plait)
      if((last?.ready!==job.ready||v.tide===job.ready)&&!isWide()&&Math.hypot(focus.x-p.x,focus.y-p.z)<span&&seen&&!document.hidden&&!reduced.matches)wheelStart=performance.now()
    }
    const signature=[m.rack,m.used,m.sedgeFit,m.fiber.loom,m.fiber.plait,job?.site,job?.coils,job?.ready,job&&v.tide>=job.ready].join('/')
    if(signature!==cordState){if(rigging){scene.remove(rigging);disposeObject(rigging)}
      rigging=reedWorks(m,job,v.tide,weald.combGround);scene.add(rigging);cordState=signature;renderer.shadowMap.needsUpdate=true;canvas.dataset.raincord=String(m.rack);canvas.dataset.loomState=job?(v.tide<job.ready?'weaving':'coiled'):'empty'}
  }
  function riverLanding(id,course){
    if(id==='plait'&&rainward.courses[course]?.stops.includes('bend')){const {x,y,z}=sedgeFerryBerth();return new T.Vector3(x,y,z)}
    if(id==='loft')return polarPoint('loft')
    if(id==='bend'){const {x,y,z}=bendBerth();return new T.Vector3(x,y,z)}
    const p=nodePoint(id);p.y=.06
    if(id==='sill'){const [x,,z]=sillWalk().at(-1);return p.set(x+.26,waterPhase ? .25 : .065,z+.04)}
    if(id==='loom'){p.x+=1.07;p.z+=.27}
    else if(id==='plait'){p.x-=.57;p.z-=.97}
    else if(id==='winch'&&course==='meander'){p.x-=.20;p.z+=.50;p.y=-.036}
    else if(id==='winch'){p.x-=.44;p.z+=.30}
    else{p.x-=.72;p.z+=.33}
    return p
  }
  function reedPoints(source,course,index){
    const c=rainward.courses[course]
    const via=c.via[index].map(seaStep)
    if(course==='chute'&&waterPhase)via[0].y=.29
    const from=index?c.stops[index-1]:c.embark??source,to=c.stops[index]
    const start=riverLanding(from,course),end=riverLanding(to,course)
    if(to==='bend'){
      if(from==='plait'){
        // Round Sedge's two eastern shoals, then reach the west berth from open water.
        via.splice(0,via.length,start.clone().add(new T.Vector3(0,0,-.57)),
          ...[[-1,9],[0,8],[0,7],[0,6],[-1,6]].map(seaStep))
      }else via.push(seaStep([-1,6]))
      // The southern shoal leaves no turning circle. Back down the open northern face.
      via.push(end.clone().add(new T.Vector3(0,0,-2.68)))
    }
    if(from==='bend'){
      // Cast off parallel to the bank, then round its north side into the existing channel.
      const around=[start.clone().add(new T.Vector3(0,0,-1.85)),seaStep([-1,6])]
      if(course==='meander'){
        around.push(seaStep([0,6]))
        // The Rope Stage sits alongside the last crossing. Come alongside its south edge.
        via.splice(-2,2,end.clone().add(new T.Vector3(-1.30,0,0)))
      }
      via.unshift(...around)
    }
    return [start,...via,end]
  }
  function showRegionalUnit(mode,id,count=1){
    const modelKey=mode+'/'+count
    if(raft&&raftKey!==modelKey){scene.remove(raft);disposeObject(raft);raft=null}
    if(!raft){raft=mode==='cart'?pitchTrain():mode==='porter'?coilCarrier():mode==='canoe'?reedCanoe(count):winterCarrier(mode==='cutter');scene.add(raft);raftKey=modelKey}
    raft.userData.regionNode=id
    if(raft.userData.keg)raft.userData.keg.userData.regionNode=id
    if(raft.userData.brake)raft.userData.brake.userData.regionNode=id
  }
  let hoistStart=null,catchStart=null,iceShift=null,iceBookingWait=false
  function updateWinter(v,prior){
    const m=v.interregions?.winter;if(!m)return
    if(!north){north=buildWhiteReach();scene.add(north.mesh);fitChart()
      waterMat.uniforms.shoals.value.dispose();waterMat.uniforms.shoals.value=depthChart([...geography,...inland.points,...north.points],72)
      renderer.shadowMap.needsUpdate=true}
    if(!ice){ice=blueGate();scene.add(ice)}
    const road=iceRoadState(m),bookingWait=m.courses.runners.held>0
    if(icePhase!==m.hard||iceBookingWait!==bookingWait){
      const from=icePhase===false?1:0,to=m.hard?0:1
      iceShift=icePhase!==undefined&&from!==to&&seen&&!reduced.matches?{from,to,start:performance.now()}:null
      icePhase=m.hard;iceBookingWait=bookingWait
      setIcePosition(ice,iceShift?from:to,bookingWait)
      canvas.dataset.iceRoad=road
      renderer.shadowMap.needsUpdate=true
    }
    const signal=berthSignal(v),previous=prior&&berthSignal(prior)
    const dispatch=dispatchModel(m)
    const reedFrame=v.interregions.jungle?.seine==='drying'
    const signature=[reedFrame,dispatch,m.catchShare,m.pitch,m.nets,m.stock.frost,m.stock.drift,m.extraCatch,signal?.state,signal?.seat,signal?.state==='contested'?signal.shore:''].join('/')
    if(signature!==loftSignature){
      if(rack){scene.remove(rack);disposeObject(rack)}
      rack=winterWork({...m,signal,reedFrame});canvas.dataset.reedFrame=reedFrame?'strung':'clear';scene.add(rack);loftSignature=signature
      canvas.dataset.winterNets=String(m.nets)
      canvas.dataset.pitchDispatch=dispatch??'idle'
      if(signal)canvas.dataset.pierSignal=signal.state
      const changed=previous&&signal&&(previous.seat!==signal.seat||previous.state!==signal.state)
      hoistStart=changed&&!reduced.matches&&seen?performance.now():null
      const catchLanded=signal&&prior?.tide+1===v.tide&&m.extraCatch>prior.interregions?.winter?.extraCatch
      catchStart=catchLanded&&!reduced.matches&&seen?performance.now():null
      renderer.shadowMap.needsUpdate=true
    }
  }
  function finishPanHandoff(){
    const keg=yardLoads?.userData.panKeg
    if(keg){keg.position.copy(keg.userData.rest);keg.rotation.z=-.16;keg.visible=true}
    if(raft){scene.remove(raft);disposeObject(raft);raft=null}
    carrierLeg=null;canvas.dataset.winterTravel='settled';renderer.shadowMap.needsUpdate=true
  }
  function updateRegionalUnit(v,prior){
    if(!v.interregions?.winter||lastCarrierTide===v.tide)return
    lastCarrierTide=v.tide
    const own=v.interregions.own,freight=own?.cargo,reed=own?.reedReceipt,nord=own?.winterReceipt
    const river=freight?.region==='rainward'||(!freight&&reed?.result==='delivered'&&reed.tide===v.tide)
    const cfg=river?rainward:whiteReach,load=freight?.region===cfg.id?freight:null,r=river?reed:nord
    const landed=r?.result==='delivered'&&r.tide===v.tide,last=prior?.interregions?.own?.cargo
    if(carrierLeg?.panHandoff)finishPanHandoff()
    carrierLeg=null;canvas.dataset.winterTravel='settled'
    if(v.interregions.jungle)canvas.dataset.jungleTravel='settled'
    if(!load&&!landed){if(raft){scene.remove(raft);disposeObject(raft);raft=null}return}
    const course=cfg.courses[load?.course??r.course],at=load?.at??course.stops.at(-1),count=load?.coils??r?.coils??1
    const position=river?id=>riverLanding(id,load?.course??r.course):polarPoint,points=river?reedPoints:winterPoints
    const nextMode=river?'canoe':load?course.legs[load.step]:course.legs.at(-1)
    const p=!river&&(at==='frost'||at==='drift')?polarPoint(at):null
    if(p&&r?.result==='loaded'&&r.tide===v.tide&&prior?.tide+1===v.tide&&seen&&!document.hidden&&!reduced.matches&&!isWide()&&Math.hypot(focus.x-p.x,focus.y-p.z)<span){
      if(raft){scene.remove(raft);disposeObject(raft)}
      raft=loadingSledge(at,p,v.interregions.winter.stock[at]);raftKey='loading';raft.userData.regionNode=at;raft.position.copy(p);scene.add(raft)
      carrierLeg={start:performance.now(),duration:790,at,mode:nextMode,count,position,tag:'winterTravel',loading:true}
      canvas.dataset.winterTravel='loading';return
    }
    if(load?.region==='white'&&nextMode==='sled'&&r?.result==='held'&&r.tide===v.tide){
      showRegionalUnit('sled',at,count);raft.position.copy(position(at))
      const firstHold=last?.at===at&&prior.tide+1===v.tide&&prior.interregions.own.winterReceipt?.result!=='held'
      if(firstHold&&seen&&!document.hidden&&!reduced.matches&&p&&Math.hypot(focus.x-p.x,focus.y-p.z)<span){
        carrierLeg={braking:true,start:performance.now(),duration:370};canvas.dataset.winterTravel='braking'
      }else{raft.userData.brake.rotation.z=1.19;canvas.dataset.winterTravel='held'}
      return
    }
    const portaged=river&&load?.course==='carry'&&r?.result==='loaded'&&r.tide===v.tide
    if(!reduced.matches&&seen&&prior?.tide+1===v.tide&&(portaged||last?.region===cfg.id&&last.at!==at)){
      let ps=portaged?(load.source==='plait'?shellStairWalk():crownleafPortage()).map(([x,y,z])=>new T.Vector3(x,y,z)):points(last.source,river?last.course:load?.course??last.course,last.step)
      // A boat that sailed with yesterday's flood is downstream of the drying bar.
      if(river&&landed&&last?.course==='chute'&&!waterPhase)ps=ps.slice(2)
      const curve=new T.CurvePath()
      for(let i=1;i<ps.length;i++)if(ps[i].distanceTo(ps[i-1])>.001)curve.add(new T.LineCurve3(ps[i-1],ps[i]))
      let backIn
      if(river&&at==='bend'){
        const lead=curve.curves.at(-2).getTangent(1),length=curve.getLength()
        const yaw=-Math.atan2(lead.z,lead.x),angle=Math.PI/2-yaw
        backIn={length,start:length-curve.curves.at(-1).getLength(),yaw,turn:Math.atan2(Math.sin(angle),Math.cos(angle))}
      }
      const mode=portaged?'porter':river?'canoe':course.legs[last.step],tag=river?'jungleTravel':'winterTravel'
      showRegionalUnit(mode,at,count);raft.position.copy(ps[0])
      // The public lift reflects the settled receipt. Only a captain who watched
      // this leg may see its cargo transfer, and only while the receiver is in view.
      const end=ps.at(-1),panHandoff=landed&&at==='fennec'&&last?.course==='pans'&&yardLoads?.userData.panKeg&&
        active&&!document.hidden&&!isWide()&&Math.hypot(focus.x-end.x,focus.y-end.z)<span
      if(panHandoff)yardLoads.userData.panKeg.visible=false
      carrierLeg={backIn,sedgeDeparture:river&&last?.at==='plait'&&at==='bend',bendDeparture:river&&last?.at==='bend',bendArrival:river&&at==='bend',panHandoff:Boolean(panHandoff),approach:panHandoff?Math.max(0,1-1.8/curve.getLength()):0,start:performance.now(),duration:river?2250:1350,curve,brakeAngle:raft.userData.brake?.rotation.z??0,mode:nextMode,at,landed,count,position,tag};canvas.dataset[tag]=mode
    }else if(landed){if(raft){scene.remove(raft);disposeObject(raft);raft=null}}
    else{
      showRegionalUnit(nextMode,at,count);raft.position.copy(position(at))
      if(river&&(at==='bend'||at==='plait'&&course.stops.includes('bend')))raft.rotation.y=Math.PI/2
      if(raft.userData.brake)raft.userData.brake.rotation.z=0
    }
  }
  function animateRegionalUnit(now){
    if(!carrierLeg)return
    const {curve,start,duration,mode,at,landed,count,position,tag}=carrierLeg
    // A tide can arrive after this frame's timestamp but before its callback.
    const t=reduced.matches?1:clamp((now-start)/duration,0,1)
    if(carrierLeg.unloading){
      const keg=yardLoads?.userData.panKeg
      if(!keg||t===1){finishPanHandoff();return}
      const u=Math.min(1,t/.65),slide=u*u*(3-2*u)
      keg.position.lerpVectors(carrierLeg.from,keg.userData.rest,slide)
      keg.position.y+=.12*Math.sin(Math.PI*u);keg.rotation.z=-.16*slide-.32*Math.sin(Math.PI*u)
      const walk=Math.max(0,(t-.65)/.35)
      raft.position.copy(carrierLeg.berth).addScaledVector(carrierLeg.heading,walk*.82)
      for(const {rig,phase} of raft.userData.walk??[])rig.rotation.z=walk>0?Math.sin(walk*Math.PI*4+phase)*.24:0
      return
    }
    if(carrierLeg.braking){
      raft.userData.brake.rotation.z=1.19*t*t*(3-2*t)
      if(t===1){carrierLeg=null;canvas.dataset.winterTravel='held';renderer.shadowMap.needsUpdate=true}
      return
    }
    if(carrierLeg.loading){
      raft.userData.stow(t)
      if(t===1){carrierLeg=null;showRegionalUnit(mode,at,count);raft.position.copy(position(at));canvas.dataset[tag]='settled'}
      return
    }
    if(raft.userData.brake)raft.userData.brake.rotation.z=carrierLeg.brakeAngle*Math.max(0,1-5*t)
    const split=carrierLeg.approach
    const passage=carrierLeg.sedgeDeparture?t*t*(3-2*t):carrierLeg.bendDeparture?t*t:carrierLeg.bendArrival?1-(1-t)*(1-t):t
    const along=carrierLeg.panHandoff?(t<.64?t/.64*split:split+(t-.64)/.36*(1-split)):passage
    const d=curve.getTangent(Math.min(along,.998))
    raft.position.copy(curve.getPoint(along));raft.rotation.y=-Math.atan2(d.z,d.x)
    if(carrierLeg.backIn){
      const {start,length,yaw,turn}=carrierLeg.backIn,astern=along*length-start
      if(astern>=0){
        const u=clamp(astern/.70,0,1)
        raft.rotation.y=yaw+turn*u*u*(3-2*u)
      }
    }
    for(const {rig,phase} of raft.userData.walk??[])rig.rotation.z=Math.sin(t*Math.PI*10+phase)*.28
    if(raft.userData.stride){
      const gait=Math.sin(t*Math.PI*8)
      raft.userData.stride.forEach((leg,i)=>{leg.rotation.z=(i?-1:1)*gait*.37})
      raft.position.y+=gait*gait*.025
    }
    if(raft.userData.paddle)raft.userData.paddle.rotation.z=Math.sin(t*Math.PI*6)*.40
    if(t===1){
      const keg=yardLoads?.userData.panKeg
      if(carrierLeg.panHandoff&&keg&&raft.userData.keg){
        const from=keg.parent.worldToLocal(raft.userData.keg.getWorldPosition(new T.Vector3()))
        raft.userData.keg.visible=false;keg.visible=true;keg.position.copy(from);keg.rotation.z=0
        carrierLeg={panHandoff:true,unloading:true,from,berth:raft.position.clone(),heading:d,start:now,duration:1180}
        canvas.dataset.winterTravel='unloading-pitch';return
      }
      carrierLeg=null;canvas.dataset[tag]='settled'
      if(landed){scene.remove(raft);disposeObject(raft);raft=null}
      else{showRegionalUnit(mode,at,count);raft.position.copy(position(at))}
    }
  }
  function markMarch(source,course,both=false){
    const broken=view?.interregions?.winter?.hard===false
    const sign=source&&course?[source,course,both?String(broken):''].join('/'):''
    if(sign===marchPath)return
    marchPath=sign;clearGroup(trail)
    const passages=both&&rainward.courses[course]?[course==='carry'?'chute':'carry',course]:both?[course==='cutter'?'runners':'cutter',course]:[course]
    if(sign)for(const way of passages){
      const winter=whiteReach.courses[way],river=rainward.courses[way],active=way===course
      let ps=(river??winter??ochre.courses[way]).stops.flatMap((_,i)=>river?reedPoints(source,way,i):winter?winterPoints(source,way,i):legPoints(source,way,i))
      if(both&&broken&&way==='runners')ps=winterPoints(source,way,0).slice(0,2)
      if(way==='carry'){
        if(source==='plait'&&!view.interregions.jungle.shellStair)continue
        const path=(source==='plait'?shellStairWalk():sillWalk()).map(([x,y,z])=>new T.Vector3(x,y,z))
        ps=both?path:[...path,...ps]
      }else if(both&&way==='chute')ps=ps.slice(0,3)
      const color=river?(way==='carry'?'#e6b268':way==='chute'?'#d6f0e0':'#edba64'):winter?(way==='runners'?'#485c70':'#ffe49a'):way==='ridge'?'#ffdc9e':'#bfe8d7'
      const mat=new T.LineDashedMaterial({color,dashSize:both?(active ? .28 : .09):.22,gapSize:both?(active ? .11 : .18):.13,depthTest:false,depthWrite:false})
      const points=ps.map(p=>p.add(new T.Vector3(0,.07,0)))
      const stroke=new T.Line(new T.BufferGeometry().setFromPoints(points),mat)
      stroke.computeLineDistances();stroke.renderOrder=3;trail.add(stroke)
      if(both&&active){
        const tris=[]
        for(let j=1;j<points.length;j++){
          const a=points[j-1],d=points[j].clone().sub(a),len=d.length();if(len<.6)continue
          d.normalize();const n=new T.Vector3(-d.z,0,d.x).multiplyScalar(.075)
          for(let step=.54;step<len-.1;step+=.92){
            const tail=a.clone().addScaledVector(d,step),tip=tail.clone().addScaledVector(d,.17)
            tris.push(...tail.clone().sub(n).toArray(),...tip.toArray(),...tail.clone().add(n).toArray())
          }
        }
        const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(tris,3))
        const arrows=new T.Mesh(g,new T.MeshBasicMaterial({color,side:T.DoubleSide,depthTest:false,depthWrite:false}))
        arrows.renderOrder=4;trail.add(arrows)
      }
    }
    wake()
  }
  function marchFocus(id,travel=true){
    marchSelection=id
    if(travel){
      zoomAnchor=null
      const p=nodePoint(id),quay=['slip','market'].includes(id)
      if(quay)p.lerp(relayPoint(id,true),.32)
      // The boat moors offshore at these stations. Keep its berth and the quay together at touch width.
      if(id==='steps'||id==='skerry'){
        p.copy(polarPoint(id))
        if(view?.interregions?.fishery?.companyRun?.at===id)p.add(leagueMooring(id))
      }
      const cargo=view?.interregions?.own?.cargo
      const bankBerth=cargo?.at===id&&(id==='bend'||id==='plait'&&rainward.courses[cargo.course]?.stops.includes('bend'))
      if(w<620&&bankBerth)p.lerp(riverLanding(id,cargo.course),.48)
      else if(view?.interregions?.jungle?.packet?.at===id)p.lerp(packetBerth(id),.46)
      const workingLoft=id==='loft'&&view?.interregions?.fishery
      if(workingLoft){p.x-=.24;p.z+=.08}
      goal.set(p.x,p.z);targetSpan=workingLoft?(w<620?4.7:4.15):id==='loft'||id==='winch'?3.85:rainward.nodes[id]?(w<620?4.9:5.1):quay?(w<620?5.1:4.45):(w<620?5.3:6.2)
      if(w<620&&bankBerth)targetSpan=Math.max(targetSpan,3.75*h/w)
    }
    if(id==='well'&&travel&&view?.interregions?.regions[0]?.wellWorks&&!view.interregions.own?.cargo){
      // Keep the original spring on the left and bring the working bench into the same close shot.
      goal.x+=.16;targetSpan=w<620?5.15:3.9
    }
    if(id==='frost'&&travel){goal.y-=.12;targetSpan=w<620?4.85:4.0}
    if(id==='rose'&&travel){goal.x-=w<620?.42:.18;goal.y-=.30;targetSpan=w<620?4.95:3.75}
    if(id==='market'&&travel&&village){
      const p=nodePoint('market')
      goal.set(p.x-.04,p.z-.04);targetSpan=w<620?5.8:4.95
      const farm=geography[reedbankWard.estate],districtSpan=(Math.abs(farm.x-p.x)+3.4)*h/w
      if(w<620&&districtSpan>targetSpan&&view?.interregions?.regions.find(r=>r.id===ochre.id)?.uplandRack){
        // Fit both the off-bank lighter and the uphill loft into a portrait selection.
        // Span is vertical; 3.45 world units of horizontal room includes both outer edges.
        goal.x=(p.x-1.98+farm.x)/2;goal.y=(p.z-.96+farm.z-.51)/2;targetSpan=districtSpan
      }
    }
    if(id==='sill'&&travel){
      const p=nodePoint('sill').lerp(riverLanding('loom'),.24);goal.set(p.x,p.z)
      targetSpan=Math.max(4.65,(w<620?4.8:4.45)*h/w)
    }
    if(id==='gate'&&travel){
      // Keep the forecast lantern, the runner tracks and the lee-side landing in one inspection.
      const p=seaStep([10,-3]).lerp(seaStep([7,-2]),.30)
      goal.set(p.x,p.z);targetSpan=Math.max(7.4,10*h/w)
    }
    dirty=true;wake()
  }
  // A deliberate locator pans once to the rendered load, keeping the captain's lens.
  function locateLoad(id){
    const load=view?.interregions?.own?.cargo
    if(load?.at!==id)return
    marchSelection=id;zoomAnchor=null
    const vehicle=load.region==='ochre'?caravan:raft
    const point=vehicle?.visible?vehicle.position:nodePoint(id)
    goal.set(point.x,point.z);dirty=true;wake()
  }
  let followingSalt=false
  function frameRelayStop(id){
    zoomAnchor=null
    marchSelection=id
    if(targetSpan>wide()*.77||marchTravel)return
    const quay=id==='market'||id==='slip'
    const p=nodePoint(id)
    if(quay)p.lerp(relayPoint(id,true),.62)
    goal.set(p.x,p.z);dirty=true;wake()
  }
  const itineraries=new WeakMap()
  function shipmentPoints(load){
    let chartPath=itineraries.get(load)
    if(!chartPath){
      if(load.region){
        const region=load.region==='white'?whiteReach:load.region==='rainward'?rainward:ochre
        const leg=region===ochre?legPoints:region===rainward?reedPoints:winterPoints
        chartPath=region.courses[load.course].stops.slice(load.step).flatMap((_,i)=>leg(load.source,load.course,load.step+i))
      }else chartPath=load.legs.flatMap(leg=>leg.points.map(id=>geography[id]))
      itineraries.set(load,chartPath)
    }
    return chartPath.map(p=>{
      const pt=new T.Vector3(p.x,p.y+.08,p.z).project(camera)
      return {x:(pt.x+1)*w/2,y:(1-pt.y)*h/2}
    })
  }
  function iceRoadPins(){
    if(!ice)return []
    return ice.userData.road.plates.map(({piece})=>project(null,.10,piece.position))
  }
  function marchPin(id,water=false,marker=false){
    const p=id==='well-cart'?(dray?.position.clone()??nodePoint('well')):water?relayPoint(id,true):!isWide()&&(id==='steps'||id==='skerry')?polarPoint(id):nodePoint(id)
    if(marker&&id==='loom'&&!isWide()){p.x+=.62;p.y+=.53;p.z-=.12}
    p.y+=.37;p.project(camera);return {x:(p.x+1)*w/2,y:(1-p.y)*h/2}
  }
  function updateMarch(v,prior){
    if(!v.interregions)return
    if(!inland){
      inland=buildMarch();roadArm=roseRoadArm();scene.add(inland.mesh,roadArm);renderer.shadowMap.needsUpdate=true;fitChart()
      waterMat.uniforms.shoals.value.dispose();waterMat.uniforms.shoals.value=depthChart([...geography,...inland.points],72)
      waterMat.uniforms.chartWidth.value=72*hexRadius
    }
    const m=v.interregions.regions[0]
    if(!passDrifts){passDrifts=notchDrifts();scene.add(passDrifts)}
    // The sand describes current pass conditions. The producer arm describes a new booking.
    const drifted=dustAt(ochre,v.tide)
    if(passDrifts.visible!==drifted)renderer.shadowMap.needsUpdate=true
    passDrifts.visible=drifted
    const advisory=m.courses.ridge.held?'held':'clear'
    if(canvas.dataset.ridgeArm!==advisory){
      roadArm.rotation.z=advisory==='held'?0:1.23
      canvas.dataset.ridgeArm=advisory;renderer.shadowMap.needsUpdate=true
    }
    const own=v.interregions.own,c=own?.cargo?.region==='ochre'?own.cargo:null,landed=own?.receipt?.result==='sold'&&own.receipt.tide===v.tide
    if((marchTravel||liftSalt)&&prior?.tide===v.tide)return
    clearShift();canvas.dataset.relay='settled'
    if(!landed)landingBales(false)
    setYardLoads(landed&&prior?.tide+1===v.tide&&prior?.interregions?.own?.cargo?.region==='ochre'&&!reduced.matches&&seen?{...m,stock:Math.max(0,m.stock-1)}:m,prior)
    if(!c&&!landed){if(caravan){scene.remove(caravan);disposeObject(caravan);caravan=null}marchTravel=null;return}
    const previous=caravan?.position.clone(),last=prior?.interregions?.own?.cargo,key=c?.course??own.receipt.course
    const route=ochre.courses[key],at=c?.at??'market'
    const docked=(landed?route.legs.at(-1):route.legs[c.step])==='barge'
    const p=relayPoint(at,docked)
    const packing=c?.at==='rose'&&own.receipt?.result==='loaded'&&own.receipt.tide===v.tide
    if(packing&&seen&&!document.hidden&&!isWide()&&!reduced.matches&&prior?.tide+1===v.tide&&Math.hypot(focus.x-p.x,focus.y-p.z)<span){
      showTrain(false,at,p,false);caravan.rotation.y=0
      const yard=regionalPosition(ochre.nodes.rose),from=new T.Vector3(yard.x-.30,yard.y+.16,yard.z+.06)
      const sack=hoistedSalt(false),end=p.clone().add(new T.Vector3(-.40,.24,-.10))
      sack.position.copy(from);transfer.add(sack)
      liftSalt={sack,from,end,rise:.12,start:performance.now(),trip:{boat:false,at,to:p,laden:true,market:m}}
      canvas.dataset.relay='packing';return
    }
    if(previous&&prior?.tide+1===v.tide&&last?.region==='ochre'&&last.at!==at&&!reduced.matches&&seen){
      const ps=legPoints(last.source,last.course,last.step)
      ps[0]=previous;const curve=new T.CurvePath()
      for(let i=1;i<ps.length;i++)if(ps[i].distanceTo(ps[i-1])>.001)curve.add(new T.LineCurve3(ps[i-1],ps[i]))
      if(curve.getLength()>.001){
        showTrain(route.legs[last.step]==='barge',at,previous)
        const incomingBoat=route.legs[last.step]==='barge'
        const exchange=landed?'sale':!incomingBoat&&docked?'lighter':null
        if(exchange==='lighter'){
          const empty=saltTrain(true,false);empty.position.copy(p);transfer.add(empty)
        }
        canvas.dataset.relay=incomingBoat?'sailing':'walking'
        marchTravel={curve,to:p,boat:docked,laden:!landed,at,start:performance.now(),duration:incomingBoat?1520:1160,
          incomingBoat,exchange,market:m,prior:landed?prior:null};return
      }
    }
    if(landed)setYardLoads(m,prior)
    marchTravel=null;showTrain(docked,at,p,!landed)
    landingBales(Boolean(landed&&docked&&village))
  }
  function showTrain(boat,at,p,laden=true){
    const key=String(boat)+'/'+laden
    if(!caravan||caravanMode!==key){
      if(caravan){scene.remove(caravan);disposeObject(caravan)}
      caravan=saltTrain(boat,laden);caravanMode=key;scene.add(caravan)
    }
    caravan.traverse(o=>{o.userData.regionNode=at});caravan.position.copy(p)
    if(boat&&at==='market'&&village)caravan.rotation.y=-Math.PI/2
    for(const {rig} of caravan.userData.walk??[])rig.rotation.z=0
  }
  function finishMarch(trip,now){
    marchTravel=null
    if(!trip.exchange){
      showTrain(trip.boat,trip.at,trip.to,trip.laden);canvas.dataset.relay='settled';return
    }
    const from=caravan.position.clone(),facing=caravan.rotation.y
    showTrain(trip.incomingBoat,trip.at,from,false);caravan.rotation.y=facing
    const sack=hoistedSalt(),end=trip.exchange==='sale'?nodePoint('market').add(new T.Vector3(-.32,.015,-.10)):trip.to.clone().add(new T.Vector3(.12,.175,0))
    if(trip.exchange==='sale'&&trip.incomingBoat&&village){
      const dock=nodePoint('market');end.set(dock.x-1.40,.195,dock.z-1.02)
    }
    from.y+=trip.incomingBoat?.19:.34
    transfer.add(sack);sack.position.copy(from)
    liftSalt={sack,from,end,trip,start:now};canvas.dataset.relay=trip.exchange==='sale'?'unloading':'transferring'
  }
  function finishShift(){
    const {trip}=liftSalt
    clearShift();showTrain(trip.boat,trip.at,trip.to,trip.laden);setYardLoads(trip.market,trip.prior)
    if(trip.exchange==='sale'&&trip.incomingBoat&&village)landingBales(true)
    canvas.dataset.relay='settled'
  }
  let chart={x:0,z:0,span:28,az:.19}
  function fitChart(){
    const az=w/h<.8?1.26:.19,co=Math.cos(az),si=Math.sin(az)
    const points=inland?[...geography,...inland.points,...(north?.points??[]),...(weald?.points??[])]:geography
    const across=points.map(p=>p.x*co-p.z*si),along=points.map(p=>p.x*si+p.z*co)
    const left=Math.min(...across),right=Math.max(...across),top=Math.min(...along),bottom=Math.max(...along)
    const cx=(left+right)/2,cz=(top+bottom)/2
    chart={x:cx*co+cz*si,z:cz*co-cx*si,az,
      span:Math.max((right-left+3.1*hexRadius)*h/w/.96,(bottom-top+3.6*hexRadius)*Math.sin(1.24)/.83)}
  }
  function wide(){return chart.span}
  const isWide=()=>span>wide()*.77
  let cameraRevision=0,wheelRedraw=false,showLanes=true,zoomAnchor=null,dragAnchor=null
  function recamera(){
    cameraRevision++
    const t=clamp((span-6)/(wide()-6),0,1),el=.64+t*.60,az=.46+t*(chart.az-.46)
    camera.position.set(focus.x+67*Math.sin(az)*Math.cos(el),67*Math.sin(el),focus.y+67*Math.cos(az)*Math.cos(el))
    camera.lookAt(focus.x,0,focus.y);camera.left=-span*w/h/2;camera.right=-camera.left;camera.top=span/2;camera.bottom=-camera.top
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    if(zoomAnchor)placeAnchor(zoomAnchor)
    lanes.visible=isWide()&&showLanes;trail.visible=!isWide()||showLanes;onCamera?.(isWide())
  }
  function local(x,y){const box=canvas.getBoundingClientRect();return new T.Vector2((x-box.left)/box.width*2-1,1-(y-box.top)/box.height*2)}
  function pointOnSea(x,y){ray.setFromCamera(local(x,y),camera);return ray.ray.intersectPlane(sea,new T.Vector3())}
  // Grab the visible landscape at its actual height. Sea is the fallback between islands.
  function sceneHits(){
    return ray.intersectObjects([built.ground,...granaries.values(),...(mill?mill.group.children.filter(m=>m.visible):[]),...(poolModel?poolModel.group.children:[]),...(articlesModel?[articlesModel]:[]),...(boundary?[boundary]:[]),...(daymark?[daymark]:[]),...(watchModel?[watchModel]:[]),...(village?[village]:[]),...(inland?[inland.mesh,roadArm]:[]),...(slipMarker?[slipMarker]:[]),...(dray?[dray]:[]),...(reservePiece?.visible?[reservePiece]:[]),...(yardLoads?[yardLoads]:[]),...(stairMesh?[stairMesh]:[]),...(weald?[weald.mesh,sill,rigging,loomWork.shuttle,...loomWork.hanks.filter(o=>o.visible)]:[]),...(north?[north.mesh,ice,rack,...(raft?[raft]:[]),...(company?[company]:[])]:[]),...(caravan?[caravan]:[]),...(paidSalt?.visible?[paidSalt]:[]),...(wharves.visible?[wharves]:[]),...markers.children,...motion.children.filter(o=>o.visible),...cargoScene.children.filter(o=>o.visible)],true)
  }
  function hitsAt(x,y){
    ray.setFromCamera(local(x,y),camera)
    return sceneHits()
  }
  // Touch input can arrive one paint behind the composited picture. Keep three
  // rigid freight poses only while a trip is moving. Land and structures always
  // win at their current pixel; only otherwise empty water can use an older face.
  function poseHistory(){return {next:0,frames:Array.from({length:3},()=>({matrix:new T.Matrix4()}))}}
  const freightPoses=[poseHistory(),poseHistory()]
  function recordPose(track,mesh,now){
    const frame=track.frames[track.next]
    frame.meshId=mesh.id;frame.time=now;frame.revision=cameraRevision;frame.matrix.copy(mesh.matrixWorld)
    track.next=(track.next+1)%track.frames.length
  }
  function touchFreight(press){
    const now=performance.now(),original=ray.ray.clone()
    try{
      for(const [index,mesh] of [caravan,dray].entries()){
        if(!mesh?.visible)continue
        const track=freightPoses[index]
        const newest=track.frames[(track.next+2)%3]
        if(newest.meshId!==mesh.id||now-newest.time>85)continue
        const sphere=new T.Box3().setFromObject(mesh).getBoundingSphere(new T.Sphere())
        const radius=sphere.radius*h/span,center=sphere.center.project(camera)
        if((Math.abs(center.x)-1)*w/2>radius||(Math.abs(center.y)-1)*h/2>radius)continue
        for(const age of [2,3]){
          const frame=track.frames[(track.next+3-age)%3]
          if(frame.meshId!==mesh.id||frame.revision!==cameraRevision||now-frame.time>85)continue
          const prior=new T.Vector3().setFromMatrixPosition(frame.matrix).project(camera)
          const current=new T.Vector3().setFromMatrixPosition(mesh.matrixWorld).project(camera)
          if(Math.hypot((current.x-prior.x)*w/2,(current.y-prior.y)*h/2)>Math.min(48,2*radius))continue
          // Move the ray between the two rigid poses without moving any scene object.
          const transform=frame.matrix.clone().invert().premultiply(mesh.matrixWorld)
          ray.ray.copy(original).applyMatrix4(transform)
          const hit=ray.intersectObject(mesh,true).find(h=>faceTarget(h))
          if(hit){press.hit=hit;return faceTarget(hit)}
        }
      }
      return null
    }finally{ray.ray.copy(original)}
  }
  function grab(x,y,press){
    const hits=hitsAt(x,y)
    if(press){
      press.target=pick(x,y,hits,press)
      if(!hits.length&&press.touch&&!reduced.matches)press.target=touchFreight(press)
    }
    const point=hits.find(hit=>hit.object.visible)?.point??pointOnSea(x,y)
    return point?{point,x,y}:null
  }
  function constrainPan(point,scale){
    const west=(weald?-34:-22)*hexRadius,east=(inland?36:22)*hexRadius,northEdge=(north?-24:-12)*hexRadius
    let x=clamp(point.x,west,east)
    let z=clamp(point.y,northEdge,southPan)
    // At chart scale the entire coastline already fits. Leave room to nudge its
    // framing, then open the pan limits continuously as the captain comes closer.
    const overviewBlend=clamp((scale/wide()-.70)/.30,0,1)
    if(overviewBlend>0){
      const co=Math.cos(chart.az),si=Math.sin(chart.az),dx=x-chart.x,dz=z-chart.z
      const slack=(1-overviewBlend)*(east-west+southPan-northEdge)
      const acrossLimit=scale*w/h*.14+slack,alongLimit=scale*.14/Math.sin(1.24)+slack
      const across=clamp(dx*co-dz*si,-acrossLimit,acrossLimit)
      const along=clamp(dx*si+dz*co,-alongLimit,alongLimit)
      x=clamp(chart.x+across*co+along*si,west,east)
      z=clamp(chart.z-across*si+along*co,northEdge,southPan)
    }
    point.set(x,z)
  }
  function placeAnchor(anchor){
    ray.setFromCamera(local(anchor.x,anchor.y),camera)
    const plane=new T.Plane(new T.Vector3(0,1,0),-anchor.point.y)
    const under=ray.ray.intersectPlane(plane,new T.Vector3())
    if(!under)return
    goal.set(focus.x+anchor.point.x-under.x,focus.y+anchor.point.z-under.z)
    constrainPan(goal,span)
    camera.position.x+=goal.x-focus.x;camera.position.z+=goal.y-focus.y
    focus.copy(goal);camera.updateMatrixWorld()
  }
  function faceTarget(hit){
    const o=hit.object,id=o.userData.tile??o.userData.tiles?.[hit.faceIndex]
    if(!o.visible)return
    if(o===yardLoads&&id!=='well'){
      const fixture=id==='rose'?o.userData.roseCounter:id==='market'?o.userData.quayBidFan:null
      if(fixture&&hit.faceIndex>=fixture.firstFace&&hit.faceIndex<fixture.endFace)return {region:id}
      return
    }
    if(o.userData.regionNode)return {region:o.userData.regionNode}
    const works=o.userData.wardBuilding
    if(works&&hit.faceIndex>=works.firstFace&&hit.faceIndex<works.endFace)return {id,unit:'Reedbank works'}
    const district=o.userData.district
    // The lane before roadEnd crosses two parcels. Only the built porch and canopy inspect the weighhouse.
    if(district&&hit.faceIndex*9>=district.roadEnd&&hit.faceIndex*9<district.end)return {id,unit:'Cart road'}
    if(o.userData.march){
      if(Number.isInteger(id)&&id>=0)return {id}
      return typeof id==='string'?{region:id}:null
    }
    if(id>=0)return {id,unit:o.userData.unit}
  }
  function pick(x,y,hits=hitsAt(x,y),press){
    for(const hit of hits){
      const target=faceTarget(hit)
      if(target===undefined)continue
      if(press&&target)press.hit=hit
      return target
    }
    return null
  }
  // A moving unit can leave the touched pixel before the finger lifts.
  // Retain the actual front face, and drop it if settlement removed or repurposed it.
  function contactTarget(press){
    if(!press.target)return null
    for(let o=press.hit.object;o;o=o.parent){
      if(!o.visible)return null
      if(o===scene){
        const current=faceTarget(press.hit),prior=press.target
        return current&&current.id===prior.id&&current.unit===prior.unit&&current.region===prior.region?current:null
      }
    }
    return null
  }
  function indicate(id,kind){
    marchSelection=null;pickedUnit=kind
    clearGroup(selection);sel=id
    if(kind==='Alder ferry'){
      const pts=Array.from({length:41},(_,i)=>new T.Vector3(crossing.x+.53*Math.cos(i*Math.PI/20),.025,crossing.z+.53*Math.sin(i*Math.PI/20)))
      selection.add(line(pts,white))
    }else if(kind==='Reedbank works'&&village?.userData.wardBuilding){
      selection.add(wardCorners(village.userData.wardBuilding))
    }else if(sel!=null)selection.add(ring(sel,.58,white),ring(sel,.60,white))
    selectHub=kind==='Alder ferry'?crossing:selection.children.length&&sel!=null&&!(kind==='Reedbank works'&&village?.userData.wardBuilding)?geography[sel]:null
    selectPop=performance.now();selection.scale.setScalar(1);selection.position.set(0,0,0)
    dirty=true
  }
  let surveyMark=null,surveyKey=''
  function surveyMooring(port){
    const crossed=port?.open===0&&port?.held>0,key=port?port.home+'/'+crossed:''
    if(key===surveyKey)return
    surveyKey=key
    if(surveyMark){scene.remove(surveyMark);disposeObject(surveyMark);surveyMark=null}
    if(port){
      surveyMark=harbourRing(port.home,crossed);scene.add(surveyMark)
      canvas.dataset.mooring=String(port.home)
    }else delete canvas.dataset.mooring
    renderer.shadowMap.needsUpdate=true;wake()
  }
  let cordMesh=null,cordKey=''
  function showSupply(read){
    const key=read?(read.broken?'cut/':'linked/')+read.chain.join('/'):''
    if(key===cordKey)return
    cordKey=key
    if(cordMesh){scene.remove(cordMesh);disposeObject(cordMesh);cordMesh=null}
    if(read){cordMesh=supplyCord(read.chain,read.broken);scene.add(cordMesh)}
    renderer.shadowMap.needsUpdate=true;wake()
  }
  let surveyTile=null,surveyMill=false,stakes=null
  function surveyGranary(tile,mill=false){
    if(tile===surveyTile&&mill===surveyMill)return
    surveyTile=tile;surveyMill=mill
    if(stakes){scene.remove(stakes);disposeObject(stakes);stakes=null}
    if(tile!=null){
      stakes=granaryStakes(tile,mill);scene.add(stakes);canvas.dataset.granaryPlot=String(tile)
    }else delete canvas.dataset.granaryPlot
    wake()
  }
  const granaries=new Map()
  function updateGranaries(v){
    const sites=v.houses?.sites??[]
    for(const [tile,model] of granaries){
      if(sites.some(s=>s.tile===tile))continue
      scene.remove(model);disposeObject(model);granaries.delete(tile);renderer.shadowMap.needsUpdate=true
    }
    for(const site of sites){
      const dispatched=site.keeper!=null && site.lastMilled===v.tide
      const signature=[site.kind,site.keeper,site.stock,site.mill,Boolean(site.lastHelp),dispatched].join('/')
      const old=granaries.get(site.tile)
      if(old?.userData.signature===signature)continue
      if(old){scene.remove(old);disposeObject(old)}
      const model=estateGranary(site,dispatched);model.userData.signature=signature
      granaries.set(site.tile,model);scene.add(model);renderer.shadowMap.needsUpdate=true
    }
  }
  let daymark=null,daymarkHolder=null
  function updateDaymark(v){
    const holder=v.coast?.pilotOffer?'tender':v.coast?.lightSignal?.holder??null
    if(holder===daymarkHolder)return
    daymarkHolder=holder
    if(daymark){scene.remove(daymark);disposeObject(daymark);daymark=null}
    if(holder!=null){daymark=pearlDaymark(65,holder===3,holder==='tender');scene.add(daymark)}
    renderer.shadowMap.needsUpdate=true
  }
  let boundary=null,boundaryKey
  let articlesModel=null
  function updateArticles(v){
    const state=publicArticles(v)
    if((articlesModel?.userData.articlesState??null)===state)return
    if(articlesModel){scene.remove(articlesModel);disposeObject(articlesModel)}
    articlesModel=state?articlesArch(state):null
    if(articlesModel)scene.add(articlesModel)
    renderer.shadowMap.needsUpdate=true
  }
  function updateBoundary(v){
    const key=v.downs?(v.downs.owner??'open'):undefined
    if(key===boundaryKey)return
    if(boundary){scene.remove(boundary);disposeObject(boundary);boundary=null}
    boundaryKey=key
    if(v.downs){boundary=downsGate(v.downs.tile,v.downs.owner);scene.add(boundary);canvas.dataset.downsGate=String(key)}
    else delete canvas.dataset.downsGate
    renderer.shadowMap.needsUpdate=true
  }
  let watchModel=null,watchTile=null
  function updateWatch(v){
    const target=v.interregions?.fishery&&v.me?.policy==='watch'&&v.me.supplied.includes(v.watchPost)?v.watchPost:null
    if(target===watchTile)return
    if(watchModel){scene.remove(watchModel);disposeObject(watchModel);watchModel=null}
    watchTile=target
    if(target!=null){
      watchModel=coastalWatch(target);scene.add(watchModel);canvas.dataset.watchTile=String(target)
    }else delete canvas.dataset.watchTile
    renderer.shadowMap.needsUpdate=true
  }
  let lossStandard=null
  function markReturn(tile,change,seat){
    if(lossStandard){scene.remove(lossStandard);disposeObject(lossStandard);lossStandard=null}
    if(tile!=null&&change!=='steady'){lossStandard=returnStandard(tile,change,seat);scene.add(lossStandard)}
    renderer.shadowMap.needsUpdate=true;wake()
  }
  function zoom(factor,anchor=null){zoomAnchor=anchor;targetSpan=clamp(targetSpan*factor,3.2,wide());dirty=true}
  function go(id,close=true){
    zoomAnchor=null
    const piece=pickedUnit==='Packet landing'?handover: ['Harbour cutter','Packet caravan','Relief packet'].includes(pickedUnit)?packet:null
    const p=piece?.userData.tile===id?piece.position:pickedUnit==='Alder ferry'&&id===58?crossing:geography[id]
    goal.set(p.x,p.z)
    const inlet=id===view?.me?.home && pickedUnit!=='Alder ferry' && shoreSide(id)
    if(inlet && !piece && w<620){goal.x+=inlet[0]*.57;goal.y+=inlet[1]*.57}
    if(pickedUnit==='Alder ferry' && w<620){goal.x+=delta.x*.47;goal.y+=delta.y*.47}
    if(close&&view?.millpool?.banks.includes(id)){
      const other=geography[view.millpool.banks.find(bank=>bank!==id)]
      goal.x+=(other.x-p.x)*.36
    }
    const market=view?.interregions?.regions[0]
    if(close&&(pickedUnit==='Cart road'||id===reedbankWard.estate&&market?.uplandRack===1&&market.riverLots>=2)){
      const a=geography[reedbankWard.estate],b=geography[reedbankWard.weighhouse]
      // Keep the earlier drying floor in view while inspecting the proposed receiving porch.
      goal.set((a.x+b.x)/2-.12,(a.z+b.z)/2-.29)
      const across=Math.abs(.896*(a.x-b.x)-.444*(a.z-b.z))
      targetSpan=Math.max(5.35,(across+2.25)*h/w)
      dirty=true;return
    }
    if(close)targetSpan=piece?(w<620?4.9:4.6):pickedUnit==='Alder ferry'?(w<620?5.3:4.1):w<600?5.25:5.85;dirty=true}
  function overview(){
    zoomAnchor=null
    targetSpan=wide();goal.set(chart.x,chart.z)
    dirty=true
  }
  function project(id,height=0,p=geography[id]){
    const v=new T.Vector3(p.x,p.y+height,p.z).project(camera)
    return {x:(v.x+1)*w*.5,y:(1-v.y)*h*.5}
  }
  function berthPoint(id){
    const p=geography[id],a=shoreSide(id)
    if(!a)return new T.Vector3(p.x-.28,p.y+.035,p.z+.20)
    const clearance=(wharves.visible&&hasFreightQuay(id)) ? .48 : 0
    return new T.Vector3(p.x+a[0]*1.65-a[1]*clearance,.026,p.z+a[1]*1.65+a[0]*clearance)
  }
  function voyageStops(q){return [...new Set(q.legs.flatMap(l=>l.points))]}
  function plotVoyage(q){
    const key=q?q.call+':'+q.from+':'+q.course+':'+q.legs.map(l=>l.name+'/'+l.wait+'/'+l.tide).join(','):''
    if(planKey===key)return
    planKey=key;clearGroup(sailing)
    if(q)for(const leg of q.legs){
      const pts=leg.points.map(i=>berthPoint(i).add(new T.Vector3(0,.12,0)))
      const ink=new T.LineDashedMaterial({color:leg.wait?'#f29f58':'#ffe79b',dashSize:.18,gapSize:.12,depthTest:false,depthWrite:false,transparent:true,opacity:.86})
      const l=new T.Line(new T.BufferGeometry().setFromPoints(pts),ink);l.computeLineDistances();l.renderOrder=2;sailing.add(l)
    }
    wake()
  }
  function frameVoyage(q){
    zoomAnchor=null
    const ids=voyageStops(q);if(!ids.length)return
    const ps=ids.map(berthPoint),xs=ps.map(p=>p.x),zs=ps.map(p=>p.z)
    const dx=Math.max(...xs)-Math.min(...xs),dz=Math.max(...zs)-Math.min(...zs)
    goal.set((Math.max(...xs)+Math.min(...xs))/2,(Math.max(...zs)+Math.min(...zs))/2)
    targetSpan=clamp(Math.max(7,(dx+.48*dz+5)*h/w,dz+.5*dx+4)*1.17,7,wide()*1.4);dirty=true;wake()
  }
  function ferryPin(height=.56){
    if(!landing)return null
    const pt=crossing.clone();pt.y=height;pt.project(camera)
    return {x:(pt.x+1)*w*.5,y:(1-pt.y)*h*.5}
  }
  function unitPin(){
    const obj=handover?.visible && !lift?handover:packet?.visible?packet:crew
    if(!obj || obj.userData.tile==null)return null
    const pt=obj.position.clone();pt.y+=obj===packet ? .34 : .13;pt.project(camera)
    return {x:(pt.x+1)*w*.5,y:(1-pt.y)*h*.5,id:obj.userData.tile,unit:lift&&obj===packet?'Relief packet':obj.userData.unit}
  }
  function update(v){
    updateArticles(v)
    const prior=view;view=v
    const roost=v.me?.home!=null?geography[v.me.home]:null
    gulls.visible=Boolean(roost)&&!reduced.matches
    if(roost)gullHome.set(roost.x,0,roost.z)
    setWardSurvey(v.me?.order?.type==='ward-build')
    const pool=v.millpool
    if(pool?.built!=null&&(!poolModel||pool.open!==prior?.millpool?.open)){
      if(!poolModel){poolModel=millpoolFerry(pool.banks);scene.add(poolModel.group)}
      const to=Number(pool.open),p=geography[pool.banks[0]]
      const animate=prior?.tide+1===v.tide&&!reduced.matches&&seen&&!document.hidden&&Math.hypot(focus.x-p.x,focus.y-p.z)<6
      poolMotion=animate?{from:poolPosition,to,start:performance.now()}:null
      if(!poolMotion)poolPosition=to
      poolModel.pose(poolPosition);renderer.shadowMap.needsUpdate=true
    }
    if(mill){
      const paid=v.me?.millReceipt?.tide===v.tide&&v.owners[millSite.id]===v.me.seat
      const arrived=paid&&prior?.tide+1===v.tide
      if(arrived||paid!==millPaid){
        const p=geography[millSite.id]
        const near=!isWide()&&Math.hypot(focus.x-p.x,focus.y-p.z)<span
        millStart=arrived&&near&&seen&&!document.hidden&&!reduced.matches?performance.now():null
        millPaid=paid;mill.pose(millStart===null?1:0,paid)
        renderer.shadowMap.needsUpdate=true
      }
    }
    updateGranaries(v);updateBoundary(v);updateDaymark(v);updateWatch(v);wharves.visible=Boolean(v.relief);updateMarch(v,prior);updateWinter(v,prior);drawLeague(v,prior);updateWeald(v,prior);updateRegionalUnit(v,prior)
    const ferryStage=alderStage(v.tide,v.freshet)
    const loads=v.freshet?.loads??0,keyLanding=[Boolean(v.ferry),ferryStage,loads].join('/')
    if(keyLanding!==landingKey){
      if(anim?.model===landing?.userData.punt)anim=null
      landingKey=keyLanding
      if(landing){motion.remove(landing);disposeObject(landing);landing=null}
      if(v.ferry){
        landing=ferryPiece(ferryStage,loads);landing.position.copy(crossing);landing.rotation.y=Math.atan2(delta.x,delta.y)
        motion.add(landing)
        const reopened=prior?.tide+1===v.tide && v.journal.at(-1)?.events.some(e=>e.kind==='ferry-open')
        if(reopened && !reduced.matches && seen){
          const punt=landing.userData.punt,end=punt.position.clone(),from=end.clone()
          from.z+=.54;punt.position.copy(from)
          anim={model:punt,from,end,start:performance.now(),duration:650}
        }
      }
      renderer.shadowMap.needsUpdate=true
    }
    if(!initialized || (!prior?.me&&v.me)){
      if(!v.me&&v.interregions?.fishery)overview()
      else go(v.me?.home??v.entrance?.capital??0)
      focus.copy(goal);span=targetSpan;recamera();initialized=true
    }
    const nextKey=v.owners.join(',')+'|'+(v.me?.seat??'')+'|'+(v.me?.supplied?.join(',')??'?')
    if(markKey!==nextKey){
      markKey=nextKey;clearGroup(markers)
      const linked=v.me?.supplied&&new Set(v.me.supplied)
      for(const s of sites){
        const seat=v.owners[s.id];if(seat==null)continue
        const p=geography[s.id],m=picket(s.id,seatInks[seat%seatInks.length],seat===v.me?.seat&&linked&&!linked.has(s.id))
        m.position.set(p.x+.37*hexRadius,p.y,p.z+.14*hexRadius);m.userData.tile=s.id;markers.add(m)
      }
      renderer.shadowMap.needsUpdate=true
    }
    const fairs=(v.ledger?.markets??[]).map(m=>m.tile)
    if(stallKey!==fairs.join(',')){
      stallKey=fairs.join(',');clearGroup(stalls)
      for(const id of fairs){
        const p=geography[id],m=marketStall(id)
        m.position.set(p.x+.44*hexRadius,p.y,p.z-.2*hexRadius);m.rotation.y=-.5;m.scale.setScalar(1.25);m.userData.tile=id;stalls.add(m)
      }
      renderer.shadowMap.needsUpdate=true
    }
    const key=v.routes.map(r=>r.to).join(',')+'|'+v.me?.order?.to
    if(outlineKey!==key){outlineKey=key;clearGroup(borders)
      for(const r of v.routes)borders.add(ring(r.to,.64,r.to===v.me?.order?.to?white:mint))
    }
    ferry.visible=Boolean(v.ferry) && !v.freshet?.closed
    const weather=v.forecast[0],centre=geography[sites.find(s=>s.port===weather.region)?.id??0]
    waterMat.uniforms.front.value.set(centre.x,centre.z);waterMat.uniforms.strength.value=1
    rain.position.set(centre.x,0,centre.z+.7);rain.userData.base=centre.z+.7
    const ship=v.relief?.cargo,r=v.relief?.receipt
    const paid=r?.result==='delivered' && r.tide===v.tide
    const shipAt=ship?.at??(paid?r.tile:v.me?.mooring??(v.me&&shoreSide(v.me.home)?v.me.home:null))
    const cart=shipAt!=null && !shoreSide(shipAt)
    const appearance=ship||paid?(paid?'empty-':'')+(cart?'cart':'packet'):'cutter'
    const prevPoint=packet?.position.clone()
    if(packet && (shipAt==null || appearance!==packetKey)){
      if(anim?.model===packet)anim=null
      motion.remove(packet);disposeObject(packet);packet=null
    }
    if(shipAt!=null){
      if(!packet){
        const ink=seatInks[v.me.seat%6]
        packet=appearance==='cutter'?shipMesh(ink,Boolean(v.relief)):freightMiniature(ink,cart,!paid)
        packet.scale.setScalar(1.18);motion.add(packet);packetKey=appearance
      }
      const end=berthPoint(shipAt)
      packet.visible=Boolean(!cart||ship||paid);packet.userData.tile=shipAt
      packet.userData.unit=paid?'Packet landing':ship?(cart?'Packet caravan':'Relief packet'):'Harbour cutter'
      const sailed=prevPoint && prior?.tide+1===v.tide && prior?.relief?.cargo && r?.tide===v.tide && v.relief.track?.length
      if(sailed && !reduced.matches && seen){
        const stops=[prevPoint,...v.relief.track.slice(1,-1).map(berthPoint),end]
        const trip=new T.CurvePath()
        for(let i=1;i<stops.length;i++)trip.add(new T.LineCurve3(stops[i-1],stops[i]))
        if(trip.getLength()>.01){
          anim={model:packet,trip,end,start:performance.now(),duration:1250};packet.position.copy(prevPoint)
        }
      }else if(!anim || anim.model!==packet)packet.position.copy(end)
    }
    if(handover?.userData.tide!==v.tide){
      clearGroup(cargoScene);handover=null;lift=null
      if(paid){
        handover=receiptCrate();handover.userData={tile:r.tile,unit:'Packet landing',tide:v.tide}
        const end=dischargePoint(r.tile)
        if(hasFreightQuay(r.tile)&&shoreSide(r.tile)){
          const barrow=freightMiniature(seatInks[v.me.seat%6],true,false)
          const edge=shoreSide(r.tile)
          barrow.rotation.y=Math.PI/2-Math.atan2(edge[1],edge[0]);barrow.position.copy(end)
          barrow.userData={tile:r.tile,unit:'Packet landing'};cargoScene.add(barrow)
          end.add(new T.Vector3(-.05,.207,0).applyQuaternion(barrow.quaternion))
          handover.rotation.y=barrow.rotation.y
        }
        cargoScene.add(handover);handover.position.copy(end)
        if(prior?.tide+1===v.tide&&!reduced.matches&&seen){
          lift={from:new T.Vector3(),socket:new T.Vector3(...(cart?[-.05,.207,0]:[.118,.121,0])),
            end,landingAngle:handover.rotation.y,start:performance.now()+(anim?.model===packet?1250:0)}
          handover.visible=false
        }
      }
    }
    const resolved=prior?.me?.order?.to
    const won=resolved!=null && v.tide>prior.tide && v.journal.some(j=>j.tide===prior.tide+1 && j.events.some(e=>e.kind==='claim'&&e.seat===v.me?.seat&&e.tile===resolved))
    if(v.me){
      // The private order describes a destination only. Show the landing party on the confirmed holding.
      const ownClaim=v.journal.flatMap(j=>j.events).filter(e=>e.kind==='claim'&&e.seat===v.me.seat&&v.owners[e.tile]===v.me.seat).at(-1)
      const tile=ownClaim?.tile??v.me.estate??v.me.home
      if(!crew){crew=companyMesh(seatInks[v.me.seat%6]);crew.scale.setScalar(.72);motion.add(crew)}
      const p=geography[tile],end=new T.Vector3(p.x-.40*hexRadius,p.y+.025,p.z+.27*hexRadius)
      if(won && resolved===tile && !reduced.matches && seen){
        const from=end.clone().add(new T.Vector3(.45,0,.25))
        anim={model:crew,from,end,start:performance.now(),duration:900};crew.position.copy(from)
      }else if(!anim || anim.model!==crew)crew.position.copy(end)
      crew.userData.tile=tile;crew.userData.unit='Shore company'
    }
    dirty=true
  }
  let sizePending=true,bufferWidth=0,bufferHeight=0
  function resize(){
    const width=canvas.clientWidth,height=canvas.clientHeight
    if(!width||!height||width===w&&height===h)return
    pointer.clear();zoomAnchor=null;dragAnchor=null
    w=width;h=height
    // Rotation can land between a harbour tap and the first close frame.
    // Fit a requested overview; keep the destination of an in-flight close approach.
    const fullChart=Math.abs(targetSpan-wide())<.001,dx=goal.x-chart.x,dz=goal.y-chart.z
    fitChart()
    if(fullChart){targetSpan=wide();goal.set(chart.x+dx,chart.z+dz)}
    // A partly zoomed portrait chart can already exceed the entire landscape view.
    targetSpan=Math.min(targetSpan,wide());span=Math.min(span,wide())
    constrainPan(goal,targetSpan);constrainPan(focus,span)
    recamera();dirty=true
  }
  function tick(now){
    raf=0;if(!seen||document.hidden||!active)return
    if(sizePending){resize();sizePending=false}
    const fitBuffer=w!==bufferWidth||h!==bufferHeight
    const since=now-lastDraw,move=goal.distanceTo(focus)>.004||Math.abs(span-targetSpan)>.004
    if((dirty||move||anim||marchTravel||carrierLeg||companyLeg||liftSalt||!reduced.matches)&&(fitBuffer||since>=1000/31||(!reduced.matches&&w>=620&&(move||wheelRedraw||anim||lift||marchTravel||carrierLeg||companyLeg||liftSalt)))){
      const k=reduced.matches?1:1-Math.exp(-Math.min(since,70)/90)
      if(move){focus.lerp(goal,k);span+=(targetSpan-span)*k;recamera()}
      time+=Math.min(since,80)/1000
      if(!reduced.matches){waterMat.uniforms.clock.value=time;rain.position.z=(rain.userData.base??0)+Math.sin(time*.27)*.24;rain.position.y=-((time*.47)%1)*.22;if(packet?.visible&&!packetKey.includes('cart')){packet.rotation.x=Math.sin(time*1.8)*.038;packet.rotation.z=Math.sin(time*1.3)*.016}}
      if(!reduced.matches){
        // The chosen tile's ring springs open, then breathes while it is held.
        if(selectHub){
          const u=clamp((now-selectPop)/380,0,1),b=u-1,grow=u<1?.7+.3*(1+2.9*b*b*b+1.9*b*b):1+Math.sin(time*3.1)*.016
          selection.scale.set(grow,1,grow);selection.position.set(selectHub.x*(1-grow),0,selectHub.z*(1-grow))
        }
        for(const m of markers.children)m.rotation.z=Math.sin(time*1.7+m.userData.tile*1.9)*.045
        if(crew&&anim?.model!==crew)crew.scale.set(.72,.72*(1+Math.sin(time*2.5)*.035),.72)
        if(gulls.visible)poseGulls()
      }
      if(carpenters)poseWard(reduced.matches||isWide()?1:clamp((now-carpenters.start)/(carpenters.district?1520:1080),0,1))
      if(receivingSalt)poseReceiving(reduced.matches||isWide()?1:clamp((now-receivingSalt.start)/820,0,1))
      if(drayStart!==null){
        const t=reduced.matches||isWide()?1:clamp((now-drayStart)/950,0,1)
        poseDray(t*(2-t));renderer.shadowMap.needsUpdate=true
        if(t===1)drayStart=null
      }
      if(reserveLeg){
        const t=clamp((now-reserveLeg.start)/1050,0,1)
        if(t===1||reduced.matches||isWide())finishReserve()
        else{const k=t*t*(3-2*t);poseReserve(reserveLeg.plan,reserveLeg.held?k:1-k)}
      }
      if(wheelStart!==null){
        const t=reduced.matches||isWide()?1:clamp((now-wheelStart)/940,0,1)
        if(rigging?.userData.rotor)rigging.userData.rotor.rotation.z=t===1?0:-2*Math.PI*t*t*(3-2*t)
        if(t===1)wheelStart=null
      }
      if(loomStart!==null){
        const t=reduced.matches?1:clamp((now-loomStart)/770,0,1)
        loomWork.pose(loomPhase,t*t*(3-2*t),loomCount)
        if(t===1){loomStart=null;renderer.shadowMap.needsUpdate=true}
      }
      if(poolMotion){
        const t=reduced.matches?1:clamp((now-poolMotion.start)/680,0,1)
        poolPosition=T.MathUtils.lerp(poolMotion.from,poolMotion.to,t*t*(3-2*t));poolModel.pose(poolPosition)
        if(t===1){poolMotion=null;renderer.shadowMap.needsUpdate=true}
      }
      if(millStart!==null){
        const t=reduced.matches?1:clamp((now-millStart)/840,0,1)
        mill.pose(t*t*(3-2*t),millPaid)
        if(t===1){millStart=null;renderer.shadowMap.needsUpdate=true}
      }
      if(riverRise){
        const t=reduced.matches?1:clamp((now-riverRise.start)/1350,0,1)
        riverHeight=T.MathUtils.lerp(riverRise.from,riverRise.to,t*t*(3-2*t));setSillHeight(sill,riverHeight)
        if(t===1){riverRise=null;renderer.shadowMap.needsUpdate=true}
      }
      if(iceShift){
        const t=reduced.matches?1:clamp((now-iceShift.start)/1100,0,1)
        setIcePosition(ice,T.MathUtils.lerp(iceShift.from,iceShift.to,t*t*(3-2*t)),iceBookingWait)
        if(t===1){iceShift=null;renderer.shadowMap.needsUpdate=true}
      }
      if(hoistStart!==null&&rack?.userData.daymark){
        const t=reduced.matches?1:Math.min(1,(now-hoistStart)/620)
        rack.userData.daymark.position.y=-.28*(1-t)*(1-t)
        if(t===1){hoistStart=null;renderer.shadowMap.needsUpdate=true}
      }
      if(catchStart!==null&&rack?.userData.creel){
        const t=reduced.matches?1:Math.min(1,(now-catchStart)/760)
        rack.userData.creel.position.y=-.18*(1-t)
        if(t===1)catchStart=null
      }
      animateRegionalUnit(now);sailLeague(now)
      if(marchTravel){
        const t=reduced.matches?1:clamp((now-marchTravel.start)/marchTravel.duration,0,1)
        const trip=marchTravel,dir=trip.curve.getTangent(Math.min(.999,t))
        caravan.position.copy(trip.curve.getPoint(t));caravan.rotation.y=-Math.atan2(dir.z,dir.x)
        for(const {rig,phase} of caravan.userData.walk??[])rig.rotation.z=Math.sin(t*Math.PI*12+phase)*.31
        if(trip.incomingBoat)caravan.rotation.z=Math.sin(t*Math.PI*5)*.025
        if(followingSalt&&targetSpan<wide()*.77)goal.set(caravan.position.x,caravan.position.z)
        if(t===1){
          caravan.rotation.z=0;finishMarch(trip,now)
          if(followingSalt)frameRelayStop(trip.at)
        }
      }
      if(liftSalt){
        const t=reduced.matches?1:clamp((now-liftSalt.start)/780,0,1),k=t*t*(3-2*t)
        liftSalt.sack.position.lerpVectors(liftSalt.from,liftSalt.end,k)
        liftSalt.sack.position.y+=Math.sin(t*Math.PI)*(liftSalt.rise??.45)
        if(t===1)finishShift()
      }
      const movingPin=Boolean(drayStart!==null || lift || (packet&&anim?.model===packet))
      if(anim){
        const t=reduced.matches?1:clamp((now-anim.start)/anim.duration,0,1)
        if(anim.trip){
          const pt=anim.trip.getPoint(t),dir=anim.trip.getTangent(Math.min(.9999,t))
          anim.model.position.copy(pt);anim.model.rotation.y=-Math.atan2(dir.z,dir.x)
        }
        else anim.model.position.lerpVectors(anim.from,anim.end,t)
        if(anim.model===crew)anim.model.position.y+=Math.sin(t*Math.PI*8)**2*.035*(1-t)
        if(t===1)anim=null
      }
      if(packet){
        const displayScale=packetKey==='cutter'?1.18:Math.max(1.18,Math.min(3.0,span/8))
        packet.scale.setScalar(displayScale)
      }
      if(lift&&packet){
        const t=reduced.matches?1:clamp((now-lift.start)/480,0,1)
        packet.updateMatrixWorld()
        lift.from.copy(lift.socket).applyMatrix4(packet.matrixWorld)
        handover.visible=true;handover.position.lerpVectors(lift.from,lift.end,t)
        handover.position.y+=Math.sin(t*Math.PI)*.39
        const turn=lift.landingAngle-packet.rotation.y
        handover.rotation.y=packet.rotation.y+Math.atan2(Math.sin(turn),Math.cos(turn))*t
        handover.scale.setScalar(T.MathUtils.lerp(packet.scale.x,1,t))
        if(t===1)lift=null
      }
      if(movingPin)onCamera?.(isWide())
      // setSize clears the canvas. Keep the previous map until its replacement
      // can be submitted in the same frame, including at the reduced-motion cap.
      if(fitBuffer){renderer.setSize(w,h,false);bufferWidth=w;bufferHeight=h}
      renderer.render(scene,camera);lastDraw=now;dirty=false
      if(marchTravel?.incomingBoat)recordPose(freightPoses[0],caravan,now)
      if(drayStart!==null)recordPose(freightPoses[1],dray,now)
      wheelRedraw=false
      canvas.dataset.draws=String(renderer.info.render.frame)
    }
    if(!reduced.matches||move||anim||lift||marchTravel||carrierLeg||companyLeg||liftSalt||dirty)queueFrame()
  }
  // Switching chart lanes during recamera can wake the scene from inside tick.
  // Both paths share the pending handle so the next refresh is booked only once.
  function queueFrame(){if(!raf&&seen&&!document.hidden&&active)raf=requestAnimationFrame(tick)}
  function wake(){
    if(carrierLeg?.panHandoff&&(!seen||document.hidden||reduced.matches||!active))finishPanHandoff()
    if(drayStart!==null&&(!seen||document.hidden||reduced.matches||!active)){poseDray(1);drayStart=null}
    if(reserveLeg&&(!seen||document.hidden||reduced.matches||!active))finishReserve()
    if(wheelStart!==null&&(!seen||document.hidden||reduced.matches||!active)){
      wheelStart=null;if(rigging?.userData.rotor)rigging.userData.rotor.rotation.z=0
    }
    if(receivingSalt&&(!seen||document.hidden||reduced.matches||!active))poseReceiving(1)
    if(carpenters&&(!seen||document.hidden||reduced.matches||!active))poseWard(1)
    dirty=true;queueFrame()
  }
  const ro=new ResizeObserver(()=>{sizePending=true;wake()});ro.observe(canvas)
  // A quick chart round trip may deliver the hidden and visible records together.
  const io=new IntersectionObserver(entries=>{seen=entries.at(-1).intersectionRatio>.002;wake()},{threshold:[0,.002]});io.observe(canvas)
  document.addEventListener('visibilitychange',wake);reduced.addEventListener('change',wake)
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();active=false;pointer.clear();if(reserveLeg)finishReserve();if(carpenters)poseWard(1)
    if(receivingSalt)poseReceiving(1)
    if(carrierLeg?.panHandoff)finishPanHandoff()
    cancelAnimationFrame(raf);raf=0;onLost()
  })
  canvas.addEventListener('webglcontextrestored',()=>onRestored?.())
  function resume(){
    active=true;sizePending=true;bufferWidth=0
    renderer.shadowMap.needsUpdate=true;wake()
  }
  canvas.addEventListener('wheel',e=>{
    e.preventDefault()
    if(pointer.size)gesture=true
    const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?h:1)
    const anchor=zoomAnchor?.x===e.clientX&&zoomAnchor.y===e.clientY?zoomAnchor:grab(e.clientX,e.clientY)
    if(!delta)return
    // Wheel deltas already describe continuous movement, including trackpad momentum.
    // Start at the displayed scale so a reversal also interrupts any landmark flight.
    onPan?.();goal.copy(focus);targetSpan=span
    zoom(Math.exp(clamp(delta,-240,240)*.0028),anchor)
    span=targetSpan;wheelRedraw=true;recamera();wake()
  },{passive:false})
  const midpoint=(a,b)=>[(a.x+b.x)/2,(a.y+b.y)/2]
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0||pointer.size>=2||canvas.clientWidth!==w||canvas.clientHeight!==h)return
    canvas.setPointerCapture(e.pointerId);pointer.set(e.pointerId,{touch:e.pointerType==='touch',x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY})
    zoomAnchor=null;targetSpan=span;goal.copy(focus)
    if(pointer.size===1){gesture=false;dragAnchor=grab(e.clientX,e.clientY,pointer.get(e.pointerId))}
    else if(pointer.size===2){
      gesture=true;onPan?.();const [a,b]=pointer.values()
      dragAnchor=grab(...midpoint(a,b));pinch=Math.hypot(a.x-b.x,a.y-b.y)
    }
  })
  canvas.addEventListener('pointermove',e=>{
    const a=pointer.get(e.pointerId);if(!a)return
    if(canvas.clientWidth!==w||canvas.clientHeight!==h){pointer.clear();zoomAnchor=null;dragAnchor=null;return}
    a.x=e.clientX;a.y=e.clientY
    if(pointer.size===2){
      const [p,q]=pointer.values(),d=Math.hypot(p.x-q.x,p.y-q.y)
      if(dragAnchor){
        const [x,y]=midpoint(p,q);dragAnchor.x=x;dragAnchor.y=y
        if(d>8&&pinch>8)zoom(pinch/d,dragAnchor)
        placeAnchor(dragAnchor);onCamera?.(isWide())
      }
      pinch=d
    }else if(pointer.size===1){
      if(!gesture&&Math.hypot(a.x-a.sx,a.y-a.sy)>5){gesture=true;onPan?.()}
      if(gesture&&dragAnchor){dragAnchor.x=a.x;dragAnchor.y=a.y;placeAnchor(dragAnchor);cameraRevision++;onCamera?.(isWide())}
    }
    wake()
  })
  function releasePointer(e,selectable){
    const a=pointer.get(e.pointerId);if(!a)return
    if(selectable&&!gesture&&Math.hypot(e.clientX-a.sx,e.clientY-a.sy)<=5&&canvas.clientWidth===w&&canvas.clientHeight===h&&
       document.elementFromPoint(e.clientX,e.clientY)===canvas){
      const v=contactTarget(a);if(v){if(v.region)select(null,'march/'+v.region);else{indicate(v.id);select(v.id,v.unit)}canvas.focus({preventScroll:true})}
    }
    pointer.delete(e.pointerId)
    if(pointer.size===1){
      // A touchend can arrive between the last pinch sample and its paint.
      // Finish that scale at the pinch midpoint before the remaining finger starts a pan.
      if(zoomAnchor){span=targetSpan;recamera()}
      zoomAnchor=null
      const [remaining]=pointer.values();dragAnchor=grab(remaining.x,remaining.y)
    }
    else if(!pointer.size)dragAnchor=null
    wake()
  }
  canvas.addEventListener('pointerup',e=>releasePointer(e,true))
  canvas.addEventListener('pointercancel',e=>releasePointer(e,false))
  canvas.addEventListener('lostpointercapture',e=>releasePointer(e,false))
  canvas.addEventListener('keydown',e=>{
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if(d){
      if(e.shiftKey){
        e.preventDefault();onPan?.();zoomAnchor=null;targetSpan=span
        const box=canvas.getBoundingClientRect(),x=box.left+w/2,y=box.top+h/2,p=pointOnSea(x,y)
        if(p){placeAnchor({point:p,x:x-d[0]*w*.12,y:y-d[1]*h*.12});cameraRevision++;onCamera?.(isWide());wake()}
        return
      }
      if(marchSelection){
        const origin=marchPin(marchSelection)
        const rated=Object.keys(rainward.nodes[marchSelection]?rainward.nodes:whiteReach.nodes[marchSelection]?whiteReach.nodes:ochre.nodes).filter(n=>n!==marchSelection).map(n=>{
          const pt=marchPin(n),x=pt.x-origin.x,y=pt.y-origin.y
          return {n,cost:x*d[0]+y*d[1]>.1?Math.hypot(x,y)+2*Math.abs(x*d[1]-y*d[0]):Infinity}
        }).sort((a,b)=>a.cost-b.cost)
        if(Number.isFinite(rated[0]?.cost))select(null,'march/'+rated[0].n)
        e.preventDefault();return
      }
      const origin=project(sel??view?.me?.home??0)
      const best=sites.map(s=>{const p=project(s.id),dx=p.x-origin.x,dy=p.y-origin.y,along=dx*d[0]+dy*d[1]
        return {id:s.id,score:along>.1?Math.hypot(dx,dy)+2*Math.abs(dx*d[1]-dy*d[0]):Infinity}}).sort((a,b)=>a.score-b.score)[0]
      if(Number.isFinite(best.score)){indicate(best.id);go(best.id,false);select(best.id)}
    }else if(e.key==='+'||e.key==='=')zoom(.76)
    else if(e.key==='-')zoom(1.3)
    else if(e.key==='Home'){onPan?.();go(view?.me?.home??0)}
    else if(e.key==='Escape'){if(pointer.size)gesture=true;indicate(null);select(null)}
    else return
    e.preventDefault();wake()
  })
  async function previewMiniature(digest){
    const proof=document.getElementById('catalog-proof')
    if(proof?.dataset.mesh!==digest)return
    const url=digest.startsWith('original:')?'/catalog/originals/'+digest.slice(9)+'.glb':'/catalog/mesh/'+digest
    const r=await fetch(url);if(!r.ok)throw Error('Model preview unavailable.')
    const {readMiniature,modelGroup}=await import('/fieldworks-glb.js')
    const group=modelGroup(T,readMiniature(new Uint8Array(await r.arrayBuffer())))
    const afloat=proof.dataset.display==='afloat',parcel=afloat?8:35,p=geography[parcel]
    go(parcel)
    if(afloat){
      // Offset the display mooring seaward of Galehaven's actual working berth.
      const [dx,dz]=shoreSide(parcel),length=Math.hypot(dx,dz),nx=dx/length,nz=dz/length
      group.position.copy(berthPoint(parcel))
      group.position.x+=nx*.63-nz*1.07
      group.position.z+=nz*.63+nx*1.07
      group.position.y=-.022
      group.rotation.y=.16 // Present the vessel broadside across the model-preview camera.
      goal.set(group.position.x,group.position.z)
    }else{
      const x=p.x+1.12,z=p.z+.65
      const ray=new T.Raycaster(new T.Vector3(x,6,z),new T.Vector3(0,-1,0));built.ground.updateMatrixWorld(true)
      group.position.set(x,ray.intersectObject(built.ground,true)[0]?.point.y??p.y,z)
    }
    scene.add(group);renderer.shadowMap.needsUpdate=true;wake()
    return {parcel,afloat,scale:group.scale.x,position:group.position.toArray(),meshes:group.children.length}
  }
  resize();wake()
  return {resume,previewMiniature,update:v=>{update(v);wake()},choose:(id,travel=false,kind)=>{indicate(id,kind);if(travel&&id!=null)go(id);wake()},
    overview:()=>{overview();wake()},home:()=>{go(view?.me?.home??view?.entrance?.capital??0);wake()},
    wardPin:()=>village?.userData.wardBuilding&&project(null,.16,village.userData.wardBuilding),
    get revision(){return cameraRevision},iceRoadPins,shipmentPoints,chartLanes:show=>{
      if(showLanes===show)return
      showLanes=show;lanes.visible=isWide()&&show;trail.visible=!isWide()||show;wake()
    },
    locateLoad,followSalt:value=>{followingSalt=value},followStop:frameRelayStop,
    showRowanSurvey,showSupply,surveyMooring,surveyGranary,markReturn,marchFocus,marchPin,markMarch,close:()=>{if(marchSelection)marchFocus(marchSelection);else go(sel??view?.me?.home??0);wake()},
    zoom:f=>{zoom(f);wake()},gatePin:()=>boundary&&project(boundary.userData.tile,0,boundary.userData.apron),project,unitPin,ferryPin,frameVoyage,plotVoyage}
}

import {whiteReach,dispatchModel} from '/winter-catalog.js'
import {Surface,noise,rings,color,beam,corner,home,slit,beacon,regionalPosition,seatInks} from '/coast-mesh.js'

function snowFir(b,x,y,z,h,seed){
  const turn=noise(seed)*3
  rings(b,x,y,z,[[h*.045,0],[h*.031,h*.56]],5,'#775849')
  for(let j=0;j<3;j++){
    const yy=y+h*(.15+j*.22),r=h*(.29-j*.061)
    rings(b,x,yy,z,[[r,0,r*.87],[r*.87,h*.062,r*.81],[r*.71,h*.10,r*.68,.012,-.014,'#c0d6cf'],[0,h*(.37-j*.04),0,.037,-.024,'#f1ead7']],6,'#386c69',turn+j*.3,.17,seed+j)
  }
}
function staveHall(b,x,y,z,size){
  home(b,x,y,z,size,.16,'#eee5cf','#a95544')
  for(const dx of [-.25,.2])slit(b,x+dx*size,y+.32*size,z+.39*size,1,.15,.055*size,.19*size,'#ffcc76')
  rings(b,x+.28*size,y+.81*size,z-.05*size,[[size*.069,0],[size*.062,.45*size]],4,'#645762',.18)
  for(const dx of [-.53,.53])beam(b,[x+dx*size,y,z+.45*size],[x+dx*size,y+.75*size,z+.40*size],.029*size,'#553e3b')
}
function pitchKeg(b,x,y,z,s=1){
  rings(b,x,y,z,[[.105*s,0],[.126*s,.034*s],[.13*s,.126*s,undefined,0,0,'#a17b52'],[.12*s,.18*s,undefined,0,0,'#4a5456'],[.11*s,.19*s,undefined,0,0,'#d7974a']],8,'#6e5140',.3)
}
export function buildWhiteReach(){
  const b=new Surface(),points=[],keys=new Set()
  const cfg=whiteReach,sites=Object.entries(cfg.nodes).filter(([,n])=>n.col!=null)
  for(const r of cfg.rows)for(let i=0;i<r.shape.length;i++)keys.add([r.col+i,r.row].join())
  for(const r of cfg.rows)for(let i=0;i<r.shape.length;i++){
    const col=r.col+i,sp=regionalPosition({col,row:r.row}),{x,z}=sp,kind=r.shape[i],seed=col*37+(10+r.row)*11
    points.push(sp)
    const closest=sites.map(([id,n])=>[id,Math.hypot(n.col-col,n.row-r.row)]).sort((a,b)=>a[1]-b[1])[0]
    const isStation=closest[1]===0;b.id=closest[0]
    const y=isStation ? .40 : .37+.09*noise(seed)
    for(let j=0;j<6;j++){
      const a=corner(sp,j),c=corner(sp,j+1),p=[a[0],.33,a[1]],q=[c[0],.33,c[1]]
      b.tri([x,y,z],q,p,color(kind==='^'?'#c7dce6':'#e0e8ec',.965+noise(seed+j)*.055))
      const mx=a[0]+c[0]-x,mz=a[1]+c[1]-z,row=Math.round(mz/1.5+6.5),column=Math.round(mx/Math.sqrt(3)+10.5-Math.abs(row%2)*.5)
      if(keys.has([column,row].join()))continue
      const edge=(pt,f,h)=>[x+(pt[0]-x)*f,h,z+(pt[1]-z)*f]
      b.quad(p,q,edge(c,1.03,.18),edge(a,1.03,.18),'#a7d6d9')
      b.quad(edge(a,1.03,.18),edge(c,1.03,.18),edge(c,1.11,-.02),edge(a,1.11,-.02),'#6aabb8')
    }
    if(!isStation&&kind==='^'){
      const h=.67+noise(seed)*1.13
      rings(b,x,y-.16,z,[[.93,0,.67],[.63,h*.40,.57,.08,0,'#748a99'],[.50,h*.57,.43,.14,.04,'#93a5b2'],[.46,h*.61,.40,.14,.03,'#d1dfe4'],[.29,h*.83,.22,.21,.04,'#dce6ea'],[.06,h,.07,.25,.05,'#eef2ed']],6,'#a1b4b1',seed,.34,seed)
      if(noise(seed+21)>.36){
        const u=x-.34,v=z+.16
        rings(b,u,y-.13,v,[[.46,0,.34],[.30,.32,.29,0,0,'#8ca2b1'],[.20,.40,.20,-.02,0,'#cadde0'],[.025,.64,.064,-.09,.02,'#e0e9e9']],5,'#768b96',seed+.8,.28,seed)
      }
    }else if(!isStation&&noise(seed)>.31){
      for(let j=0;j<3;j++)snowFir(b,x-.36+j*.21,y,z-.25+noise(seed+j)*.24,.46+.46*noise(seed+5*j),seed+j)
    }else if(isStation&&b.id==='frost'){
      staveHall(b,x-.17,y,z-.24,.75)
      for(let j=0;j<4;j++)snowFir(b,x-.51+j*.26,y,z-.55,.64+.32*noise(j),j)
      rings(b,x+.45,y,z+.05,[[.20,0],[.18,.12],[.14,.15,undefined,0,0,'#efa33e']],9,'#625853')
      beam(b,[x+.26,y+.22,z+.05],[x+.64,y+.30,z+.05],.018,'#6a5749')
      for(const dz of [-.08,.09])beam(b,[x+.31,y+.028,z+.12+dz],[x+.62,y+.035,z+.20+dz],.035,'#ab8461')
    }else if(isStation&&b.id==='drift'){
      for(let j=0;j<4;j++)beam(b,[x-.35,y+.05+j*.035,z-.20+j*.13],[x+.38-j*.1,y+.09,z+.13+j*.09],.078,'#ad8868')
      staveHall(b,x+.31,y,z-.36,.44)
    }else if(isStation&&b.id==='skerry'){
      // The pilot's bell can be recognised from either side of the island.
      rings(b,x,y,z,[[.40,0,.29],[.36,.13,.25],[.31,.17,.22]],7,'#8d9894')
      for(const dx of [-.26,.26]){
        beam(b,[x+dx,y+.10,z+.12],[x+dx*.88,y+1.06,z],.049,'#83583f')
        beam(b,[x+dx,y+.10,z-.19],[x+dx*.88,y+1.01,z],.041,'#926748')
      }
      beam(b,[x-.34,y+1.05,z],[x+.34,y+1.05,z],.065,'#80553c')
      beam(b,[x,y+.82,z],[x,y+1.08,z],.023,'#6e5841')
      rings(b,x,y+.44,z,[[.064,0],[.043,.08],[.165,.11],[.174,.15],[.105,.22],[.093,.37],[.042,.40]],8,'#c39851')
      for(const side of [-1,1])b.quad([x-.40,y+1.07,z+side*.20],[x+.40,y+1.07,z+side*.20],[x+.40,y+1.19,z],[x-.40,y+1.19,z],'#d4e1d9')
    }else if(isStation){staveHall(b,x-.22,y,z-.13,.47);beacon(b,x+.33,y,z-.24,.68)}
  }
  const p=regionalPosition(cfg.nodes.loft);b.id='loft'
  for(const dx of [-.47,.52])for(const dz of [-.37,.40])beam(b,[p.x+dx,-.06,p.z+dz],[p.x+dx,p.y+.035,p.z+dz],.052,'#6a5546')
  for(let i=0;i<11;i++){const x=p.x-.54+i*.103
    b.quad([x,p.y,p.z-.44],[x+.099,p.y,p.z-.44],[x+.099,p.y,p.z+.47],[x,p.y,p.z+.47],i%3?'#b99a75':'#a78c72')}
  b.quad([p.x+.54,p.y,p.z-.12],[p.x+1.14,.71,p.z-.12],[p.x+1.14,.71,p.z+.09],[p.x+.54,p.y,p.z+.09],'#ad946d')
  staveHall(b,p.x-.08,p.y,p.z-.19,.58)
  for(const dx of [-.43,.27])beam(b,[p.x+dx,p.y,p.z+.38],[p.x+dx,p.y+.47,p.z+.38],.023,'#655540')
  beam(b,[p.x-.43,p.y+.46,p.z+.38],[p.x+.27,p.y+.46,p.z+.38],.018,'#7f694d')
  const mesh=b.mesh();mesh.userData.march=true
  return {mesh,points}
}
// Boat positions touch the outside edge of the snow bank. The chart trace,
// vessel and landing stage all use these moorings.
export function winterBerth(id){
  if(id!=='steps'&&id!=='skerry')return null
  const p=regionalPosition(whiteReach.nodes[id])
  return {x:p.x+(id==='steps'?-1.24:1.10),y:.085,z:p.z+.16}
}
// The ice road follows the actual sled waypoints. Each plate carries its own
// tracks so the trail visibly breaks with the ice rather than crossing water.
export function blueGate(){
  const pier=new Surface();pier.id='gate'
  const gateSite=whiteReach.nodes.gate
  const spine=[...whiteReach.courses.runners.via[0],[gateSite.col,gateSite.row]].map(([col,row])=>regionalPosition({col,row}))
  function along(t){
    const section=Math.min(2,Math.floor(t*3)),f=t*3-section,a=spine[section],b=spine[section+1]
    return [a.x+(b.x-a.x)*f,a.z+(b.z-a.z)*f]
  }
  const gate=along(.25),gx=gate[0]-.53,gz=gate[1]
  for(const dx of [0,1.08]){
    rings(pier,gx+dx,.01,gz,[[.11,0],[.10,.13],[.071,.17],[.043,.18],[.043,.66],[.054,.70]],6,'#925c42')
    beam(pier,[gx+dx,.52,gz],[gx+dx,.62,gz],.054,'#f5dfaa')
  }
  // Timber loading stage at Warden Steps, with a lit pilot lantern over the lee landing.
  const quay=winterBerth('steps');pier.id='steps'
  for(let i=0;i<9;i++){
    const x=quay.x+.035+i*.095,h=.19+.25*Math.min(i/4,1),z=quay.z
    pier.quad([x,h,z-.21],[x+.092,h,z-.21],[x+.092,h,z+.21],[x,h,z+.21],i%2?'#be986a':'#a57a55')
    pier.quad([x,h,z+.21],[x+.092,h,z+.21],[x+.092,h-.053,z+.21],[x,h-.053,z+.21],'#795b45')
  }
  for(const dz of [-.23,.23])beam(pier,[quay.x+.12,.008,quay.z+dz],[quay.x+.12,.34,quay.z+dz],.035,'#705746')
  const lx=quay.x+.12,lz=quay.z+.23
  beam(pier,[lx,.28,lz],[lx,.73,lz],.036,'#6b5948')
  rings(pier,lx,.65,lz,[[.12,0],[.10,.045],[.091,.15,undefined,0,0,'#f9cf79'],[.13,.17,undefined,0,0,'#89654b'],[.021,.27]],5,'#795d48')
  const bar=new Surface();bar.id='gate'
  beam(bar,[0,0,0],[1.03,0,0],.049,'#cf774b')
  for(const x of [.18,.51,.85])beam(bar,[x,0,0],[x+.12,0,0],.053,'#ffdf9d')
  const arm=bar.mesh();arm.position.set(gx,.45,gz);arm.userData.march=true
  const alert=new Surface();alert.id='gate'
  for(const dy of [0,.14])alert.tri([gx,.87+dy,gz],[gx-.32,.77+dy,gz+.035],[gx,.72+dy,gz],'#c97935')
  beam(alert,[gx,.64,gz],[gx,1.06,gz],.022,'#805d44')
  const flags=alert.mesh();flags.userData.march=true
  // Port and starboard fairway marks sit on the charted lee passage.
  pier.id='skerry'
  for(const [i,[col,row]] of [[7,-3],[8,-2],[9,-1]].entries()){
    const p=regionalPosition({col,row}),x=p.x-.29,z=p.z+.24
    rings(pier,x,.008,z,[[.13,0],[.15,.042],[.095,.15],[.05,.17]],7,'#a4513e')
    beam(pier,[x,.13,z],[x,.43,z],.023,'#eac48e')
    rings(pier,x,.40,z,[[.091,0],[.08,.048],[0,.16]],4,i===1?'#f1cc7a':'#cf764b',.3)
  }
  const mesh=pier.mesh();mesh.userData.march=true;mesh.add(arm,flags)
  const plates=[]
  for(let i=0;i<6;i++){
    const start=.13+i*.124,end=start+.122,[ax,az]=along(start),[bx,bz]=along(end)
    const cx=(ax+bx)/2,cz=(az+bz)/2,x0=ax-cx,x1=bx-cx,z0=az-cz,z1=bz-cz
    const s=new Surface();s.id='gate'
    const rim=[[x0-.46,z0+.013],[x0-.12,z0-.051],[x0+.18,z0+.018],[x0+.46,z0-.038],
      [x1+.52,z1-.07],[x1+.42,z1-.038],[x1+.15,z1+.018],[x1-.15,z1-.051],[x1-.48,z1+.013],[x0-.54,(z0+z1)/2]]
    const height=.098+(i%2)*.012
    for(let j=0;j<rim.length;j++){
      const [x,z]=rim[j],[u,v]=rim[(j+1)%rim.length]
      s.tri([0,height+.019,0],[x,height,z],[u,height,v],j%4?'#cfdfdc':'#dceae2')
      s.quad([x,height,z],[u,height,v],[u*.97,-.012,v*.97],[x*.97,-.012,z*.97],j%2?'#7babb4':'#91bec1')
    }
    for(const dx of [-.115,.115]){
      beam(s,[x0+dx,height+.019,z0],[x1+dx,height+.019,z1],.016,'#76949a')
    }
    if(i%2===0)rings(s,x0+.35,height,z0+.13,[[.108,0,.06],[.081,.062,.054],[.022,.13,.023]],5,'#b1ccd1',i)
    const piece=s.mesh();piece.userData.march=true;mesh.add(piece)
    plates.push({piece,cx,cz,side:i%2?1:-1,index:i})
  }
  mesh.userData.road={plates,arm,flags}
  return mesh
}
export function setIcePosition(mesh,broken,warning){
  const {plates,arm,flags}=mesh.userData.road
  for(const {piece,cx,cz,side,index} of plates){
    piece.position.set(cx+side*(.32+.09*(index%3))*broken,0,cz+(index-2.5)*.10*broken)
    piece.rotation.y=side*(.12+(index%3)*.075)*broken
    piece.rotation.z=side*.054*broken
  }
  arm.rotation.z=(1-broken)*1.26
  flags.visible=warning
}
// The loft uses harbour daymarks: an empty hoop, one ensign, or crossed blades for a divided shore.
function workingPier(b,p,signal){
  const x=p.x-.54,y=p.y,z=p.z+.03
  const timber='#74563e',brass='#cd9852',chalk='#ffe4a6'
  // Cleats follow the slope of the original footboard all the way to Marsh Fell.
  for(let i=0;i<7;i++){
    const t=(i+.5)/7,u=p.x+.54+.60*t,h=y+(.71-y)*t+.012
    beam(b,[u,h,p.z-.115],[u,h,p.z+.087],.014,i%2?'#ceab76':'#ad8156')
  }
  for(const t of [0,.52,1]){
    const u=p.x+.54+.60*t,h=y+(.71-y)*t
    beam(b,[u,h,p.z-.13],[u,h+.17,p.z-.13],.019,timber)
  }
  beam(b,[p.x+.54,y+.15,p.z-.13],[p.x+1.14,.86,p.z-.13],.012,'#ddc294')
  beam(b,[x,y-.10,z],[x,y+1.19,z],.035,timber)
  beam(b,[x-.11,y+.99,z],[x+.13,y+1.08,z],.025,brass)
  rings(b,x,y+1.16,z,[[.047,0],[.044,.044],[.012,.081]],7,brass)
  // Short hauling jib and its tackle stand clear of the roof and drying rack.
  beam(b,[x,y+.49,z],[x-.34,y+.74,z+.22],.035,timber)
  beam(b,[x,y+.12,z],[x-.26,y+.65,z+.18],.022,'#97754e')
  beam(b,[x-.31,y+.69,z+.2],[x-.31,y+.28,z+.2],.011,'#e3c18a')
  rings(b,x-.31,y+.19,z+.2,[[.052,0],[.055,.08],[.031,.10]],7,'#8d6543')
  const mark=new Surface();mark.id='loft'
  if(signal.state==='open'){
    // A real square-section ring casts a hollow shadow through its centre.
    beam(mark,[x,y+1.03,z],[x-.16,y+.98,z-.015],.016,chalk)
    for(let i=0;i<12;i++){
      const tip=n=>[x-.16+.106*Math.cos(n*Math.PI/6),y+.87+.106*Math.sin(n*Math.PI/6),z]
      beam(mark,tip(i),tip(i+1),.026,i%3?'#ebbe73':'#faf0c6')
    }
  }else{
    const ink=seatInks[signal.seat%seatInks.length]
    if(signal.state==='contested'){
      for(const side of [-1,1]){
        const cloth=side===1?ink:seatInks[signal.shore%seatInks.length]
        const a=[x-side*.17,y+.68,z+.045*side],c=[x+side*.37,y+1.07,z+.045*side]
        beam(mark,a,c,.022,timber)
        mark.quad([c[0],c[1],c[2]],[c[0]+side*.095,c[1]-.102,c[2]],[x+side*.145,y+.81,c[2]],[x+side*.092,y+.902,c[2]],cloth)
        beam(mark,[c[0],c[1],c[2]],[c[0]+side*.08,c[1]-.05,c[2]],.017,chalk)
      }
    }else{
      mark.quad([x,y+1.11,z],[x+.23,y+1.07,z+.046],[x+.23,y+.90,z+.046],[x,y+.94,z],ink)
      for(const h of [0,.091])mark.tri([x+.23,y+.90+h,z+.046],[x+.43,y+.91+h*1.7,z+.015],[x+.23,y+.99+h,z+.046],ink)
      mark.tri([x+.045,y+1.085,z+.014],[x+.15,y+1.015,z+.033],[x+.045,y+.967,z+.014],chalk)
    }
    // A moored net tender has a clay hull, open gunwale and removable thwarts.
    const u=x-.17,v=z+.29,h=.046
    rings(b,u,h,v,[[.087,0,.32],[.135,.062,.44],[.127,.094,.43,0,0,'#edca91'],[.096,.083,.37,0,0,'#72513e']],8,'#ae6145',Math.PI/8)
    for(const offset of [-.13,.11])beam(b,[u-.095,h+.105,v+offset],[u+.09,h+.105,v+offset],.019,'#e0af71')
    beam(b,[u,h+.11,v+.32],[x+.012,y+.14,z+.29],.012,'#dec490')
    // A net mender works the publicly stocked rack. The amber cap reads at strategic zoom.
    const cx=p.x+.34,cz=p.z+.32
    for(const dx of [-.045,.04])beam(b,[cx+dx,y+.015,cz+.02],[cx+dx,y+.15,cz],.032,'#445655')
    rings(b,cx,y+.105,cz,[[.086,0,.060],[.076,.12,.068],[.054,.16,.049]],7,'#587e78')
    rings(b,cx,y+.26,cz,[[.050,0],[.056,.059],[.044,.094]],8,'#bb835b')
    rings(b,cx,y+.32,cz,[[.085,0,.073],[.080,.025],[.057,.04],[.038,.082]],7,'#d8a64f')
    beam(b,[cx-.05,y+.24,cz],[cx-.15,y+.19,cz+.055],.025,'#84a49a')
    beam(b,[cx-.15,y+.19,cz+.055],[cx-.20,y+.23,cz+.074],.019,'#c69468')
  }
  const flag=mark.mesh();flag.userData.march=true
  return flag
}
// A model ship or sled is raised on the guild's ways when caught fish fund a commission.
function dispatchStand(b,site,mode,share){
  const x=site.x-.58,y=site.y,z=site.z+.63
  const at=(u,h,v)=>[x+u,y+h,z+v]
  for(const u of [-.21,.19]){
    beam(b,at(u,0,.095),at(u,.36,-.025),.042,'#72523e')
    beam(b,at(u,0,-.11),at(u,.36,-.025),.035,'#876444')
  }
  beam(b,at(-.32,.32,0),at(.33,.32,0),.044,'#b4834d')
  if(mode==='cutter'){
    rings(b,x,y+.34,z,[[.20,0,.048],[.34,.084,.096],[.36,.12,.10,0,0,'#b78350'],[.29,.14,.072]],8,'#365f63')
    beam(b,at(-.035,.46,0),at(-.035,.90,0),.020,'#73513d')
    b.tri(at(-.013,.875,0),at(.25,.49,-.018),at(-.013,.50,.045),'#f6dda1')
    b.tri(at(-.066,.79,0),at(-.24,.49,.012),at(-.07,.52,-.02),'#52898a')
  }else{
    for(const v of [-.082,.092]){
      beam(b,at(-.27,.39,v),at(.24,.39,v),.029,'#804734')
      beam(b,at(.24,.39,v),at(.335,.465,v),.027,'#ad6842')
      for(const u of [-.16,.16])beam(b,at(u,.40,v),at(u,.49,v),.021,'#79563e')
    }
    beam(b,at(-.25,.49,0),at(.23,.49,0),.067,'#bd8250')
    pitchKeg(b,x-.10,y+.49,z,.86)
    beam(b,at(-.23,.49,-.04),at(-.29,.76,-.05),.022,'#664833')
  }
  for(let i=0;i<share;i++)rings(b,x-.09+i*.13,y+.17,z+.048,[[.047,0,.034],[.058,.027,.038],[.048,.082,.033]],6,'#dca449')
}
export function winterWork(m){
  const b=new Surface(),p=regionalPosition(whiteReach.nodes.loft);b.id='loft'
  for(const id of ['frost','drift']){
    const site=regionalPosition(whiteReach.nodes[id]);b.id=id
    const model=dispatchModel(m)
    if(model&&m.stock[id])dispatchStand(b,site,model,m.catchShare)
    for(let i=0;i<m.stock[id];i++)pitchKeg(b,site.x+.14+i*.24,site.y,site.z+.34,1.1)
  }
  b.id='loft'
  const daymark=m.signal?workingPier(b,p,m.signal):null
  for(let i=0;i<m.pitch;i++)pitchKeg(b,p.x+.34+i*.19,p.y,p.z+.24)
  if(m.reedFrame){
    // The ochre headrope and four cork floats distinguish a hand-laid seine from tarred nets.
    b.id='loft'
    const x=p.x-.69,z=p.z+.35,y=p.y+.10
    for(const dx of [-.35,.35]){
      beam(b,[x+dx,y-.06,z],[x+dx,y+.59,z],.029,'#87573b')
      beam(b,[x+dx,y-.02,z-.13],[x+dx,y+.27,z],.023,'#ae8459')
    }
    // Salt-dark pilings and a timber catwalk tie the frame to the existing landing.
    for(const dx of [-.35,.35]){
      beam(b,[x+dx,-.035,z],[x+dx,y+.10,z],.048,'#665445')
    }
    for(const dz of [-.04,.04])beam(b,[x-.38,y-.03,z+dz],[p.x-.08,y-.03,z+dz],.041,'#a47951')
    const knot=(i,row)=>{
      const u=i/6,drop=row/4
      return [x+(u-.5)*(.64-drop*.17),y+.55-.085*Math.sin(u*Math.PI)-drop*.32,z+drop*.065]
    }
    for(let row=0;row<4;row++){
      for(let i=row%2;i<=6;i+=2){
        for(const n of [i-1,i+1])if(n>=0&&n<=6)beam(b,knot(i,row),knot(n,row+1),.012,'#ba965f')
      }
    }
    for(let i=0;i<6;i++)beam(b,knot(i,0),knot(i+1,0),.023,'#d5a05c')
    for(const i of [0,2,4,6]){
      const [u,h,v]=knot(i,0)
      rings(b,u,h-.015,v,[[.034,0,.032],[.043,.045,.038],[.031,.061,.027]],6,'#efbe64')
    }
  }
  for(let i=0;i<Math.min(m.nets-Number(Boolean(m.reedFrame)),4);i++){
    const u=p.x-.40+i*.106,z=p.z+.39+i*.008
    b.quad([u,p.y+.44,z],[u+.31,p.y+.44,z],[u+.24,p.y+.12,z+.04],[u+.06,p.y+.07,z+.05],'#3c736d')
    for(let j=0;j<4;j++){
      beam(b,[u+.024+j*.064,p.y+.42,z+.004],[u+.065+j*.046,p.y+.12,z+.056],.007,'#94b29c')
      rings(b,u+.028+j*.07,p.y+.42,z,[[.022,0],[.024,.026]],5,'#dea661')
    }
    for(let j=0;j<2;j++)beam(b,[u+.03,p.y+.20+j*.12,z+.05],[u+.26,p.y+.23+j*.12,z+.042],.007,'#a8beb0')
  }
  const mesh=b.mesh();mesh.userData.march=true
  if(daymark){
    mesh.add(daymark);mesh.userData.daymark=daymark
    if(m.extraCatch>0){
      const creel=new Surface();creel.id='loft'
      const x=p.x-.85,y=p.y+.12,z=p.z+.23
      rings(creel,x,y,z,[[.064,0,.06],[.088,.05,.075],[.086,.079,.075,0,0,'#e1b365'],[.068,.081,.055,0,0,'#5c665b']],8,'#98623c')
      for(const dx of [-.032,.027])rings(creel,x+dx,y+.077,z,[[.017,0,.050],[.020,.024,.057],[.009,.039,.031]],6,'#a8bcb0')
      const basket=creel.mesh();basket.userData.march=true;mesh.add(basket);mesh.userData.creel=basket
    }
  }
  return mesh
}
export function winterCarrier(sailing,league=false,empty=false){
  const b=new Surface()
  if(sailing){
    rings(b,0,.01,0,[[.41,0,.09],[.50,.13,.16],[.46,.17,.15,0,0,'#dcaa69']],8,'#405e6d',.15)
    beam(b,[-.11,.14,0],[-.11,.85,0],.020,'#85634a')
    if(league){
      // A square-shouldered lug and forked standard distinguish the League from a private spritsail.
      b.quad([-.24,.76,0],[.27,.69,.02],[.35,.32,.06],[-.12,.36,.02],'#dbb477')
      b.quad([-.19,.63,.01],[.29,.57,.04],[.31,.49,.05],[-.16,.54,.02],'#784e73')
    }else b.tri([-.10,.79,0],[.24,.31,.044],[-.10,.34,.016],'#a75040')
  }else{
    for(const z of [-.14,.14]){beam(b,[-.39,.03,z],[.24,.03,z],.026,'#865b42');beam(b,[.24,.03,z],[.43,.16,z],.025,'#aa744c')}
    for(const x of [-.23,.18])beam(b,[x,.055,-.14],[x,.15,.14],.032,'#6d5045')
    rings(b,0,.12,0,[[.34,0,.17],[.36,.045,.18]],6,'#b58051')
    beam(b,[-.26,.15,-.09],[-.34,.55,-.09],.016,'#815e49')
    b.tri([-.34,.55,-.09],[-.56,.50,-.09],[-.33,.44,-.09],'#ac5240')
  }
  const bench=sailing ? .17 : .16
  rings(b,-.18,bench,0,[[.085,0,.079],[.078,.12,.071],[.057,.17,.06]],7,'#496675',.1)
  rings(b,-.18,bench+.17,0,[[.061,0,.061],[.074,.042,.065],[.051,.095,.051]],7,'#dccba5',.2)
  if(!sailing){
    b.quad([-.22,bench+.01,-.20],[.17,bench+.01,-.20],[.16,bench-.065,-.16],[-.23,bench-.065,-.16],'#ae5848')
    beam(b,[-.20,bench-.02,-.204],[.15,bench-.02,-.204],.009,'#eac793')
  }
  if(league){
    const h=sailing ? 1.12 : .77
    beam(b,[-.26,bench,0],[-.26,h+.07,0],.021,'#79583c')
    const tack=[-.25,h-.17,.01],head=[-.25,h+.06,.01],notch=[-.55,h-.06,.045]
    b.quad(head,[-.71,h+.08,.07],notch,tack,'#815576')
    b.tri(tack,notch,[-.70,h-.17,.07],'#ecd082')
    b.quad([-.24,bench+.03,-.18],[.17,bench+.03,-.18],[.17,bench-.045,-.17],[-.24,bench-.045,-.17],'#73546b')
  }
  if(!empty)pitchKeg(b,.08,bench,0,1.12)
  const mesh=b.mesh();return mesh
}

import {whiteReach} from '/winter-catalog.js'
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
export function blueGate(solid){
  const b=new Surface();b.id='gate'
  if(solid){
    const spine=[-4,-3,-2,-1].map(row=>regionalPosition({col:10,row}))
    for(let i=1;i<spine.length;i++){
      const a=spine[i-1],c=spine[i]
      b.quad([a.x-.34,.048,a.z],[a.x+.31,.048,a.z],[c.x+.31,.048,c.z],[c.x-.34,.048,c.z],'#9acbd1')
    }
  }
  for(const [j,row] of [-3,-2,-1].entries()){
    const p=regionalPosition({col:10,row})
    for(let i=0;i<5;i++){
      const t=i/4-.5,x=p.x+t*(solid ? .92 : 1.63),z=p.z+(solid?Math.sin(i+j)*.10:Math.sin(i*4+j)*.47)
      const r=solid ? .66 : .19+.085*noise(i+3*j)
      rings(b,x,-.04,z,[[r,0,r*.73],[r*.97,.075,r*.72,0,0,'#6abaca'],[r*.87,.105,r*.69,.014,0,'#badedb']],5,'#8bc8cf',j+i*.64,.21,i+j)
    }
    if(j===1){for(const dx of [-.67,.61]){beam(b,[p.x+dx,.02,p.z],[p.x+dx,.68,p.z],.031,'#9c6947');b.tri([p.x+dx,.68,p.z],[p.x+dx+.27,.61,p.z],[p.x+dx,.53,p.z],solid?'#c28238':'#a34840')}}
  }
  const mesh=b.mesh();mesh.userData.march=true;return mesh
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
export function winterWork(m){
  const b=new Surface(),p=regionalPosition(whiteReach.nodes.loft);b.id='loft'
  for(const id of ['frost','drift']){
    const site=regionalPosition(whiteReach.nodes[id]);b.id=id
    for(let i=0;i<m.stock[id];i++)pitchKeg(b,site.x+.14+i*.24,site.y,site.z+.34,1.1)
  }
  b.id='loft'
  const daymark=m.signal?workingPier(b,p,m.signal):null
  for(let i=0;i<m.pitch;i++)pitchKeg(b,p.x+.34+i*.19,p.y,p.z+.24)
  for(let i=0;i<Math.min(m.nets,4);i++){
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
export function winterCarrier(sailing){
  const b=new Surface()
  if(sailing){
    rings(b,0,.01,0,[[.41,0,.09],[.50,.13,.16],[.46,.17,.15,0,0,'#dcaa69']],8,'#405e6d',.15)
    beam(b,[-.11,.14,0],[-.11,.85,0],.020,'#85634a')
    b.tri([-.10,.79,0],[.24,.31,.044],[-.10,.34,.016],'#a75040')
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
  pitchKeg(b,.08,bench,0,1.12)
  const mesh=b.mesh();return mesh
}

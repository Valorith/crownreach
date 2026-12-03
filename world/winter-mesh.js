import {whiteReach,dispatchModel} from '/winter-catalog.js'
import {saltTrain,Surface,noise,rings,color,beam,corner,gridCell,hexRadius,home,slit,beacon,regionalPosition,seatInks} from '/coast-mesh.js'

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
  // Iron hoops, pale bung and dark pitch seam identify one closed working keg.
  rings(b,x,y,z,[[.105*s,0],[.126*s,.034*s],[.13*s,.126*s,undefined,0,0,'#a17b52'],[.12*s,.18*s,undefined,0,0,'#4a5456'],[.11*s,.19*s,undefined,0,0,'#d7974a']],8,'#6e5140',.3)
  rings(b,x,y+.047*s,z,[[.128*s,0],[.133*s,.018*s]],8,'#414e55',.3)
  rings(b,x+.032*s,y+.19*s,z-.012*s,[[.024*s,0],[.025*s,.008*s]],6,'#f1d29a')
  b.quad([x-.079*s,y+.192*s,z-.023*s],[x-.068*s,y+.192*s,z-.036*s],[x+.042*s,y+.192*s,z+.065*s],[x+.028*s,y+.192*s,z+.075*s],'#71523a')
}
export function pitchParcel(){
  const surface=new Surface()
  pitchKeg(surface,0,0,0,1.12)
  return surface.mesh()
}
export function pitchTrain(){
  const rig=saltTrain(false,false),keg=pitchParcel()
  keg.position.set(.30,.37,0);rig.add(keg);rig.userData.keg=keg
  return rig
}
function cairnwickKiln(b,p){
  const {x,y,z}=p
  // The scraped packing way runs below the stock rack; snow overhangs a blue cut face.
  // The shelf ends feather into the tile, leaving the open runner lane in front.
  for(const [dx,dz,length,width,rise] of [[-.85,.68,.56,.37,.15],[1.05,.69,.57,.41,.21],[-.95,-.32,.58,.37,.19]]){
    const ribs=[[-1,0],[-.71,.57],[-.19,1],[.37,.85],[.82,.39],[1,0]].map(([t,k])=>{
      const u=x+dx+t*length,v=z+dz+.18*t+.12*(1-t*t),ground=y-.066
      return [[u,ground,v-width*k],[u,ground+rise*k,v-.025*k],[u,ground+(rise+.025)*k,v+width*.65*k],
        [u,ground+(rise-.045)*k,v+width*.58*k],[u,ground+.025*k,v+width*.44*k],[u,ground-.012,v+width*k]]
    })
    const colors=['#ccdce1','#e3ebe9','#b5d4dc','#92b7c4','#c0d7de']
    for(let i=1;i<ribs.length;i++)for(let j=0;j<colors.length;j++)
      b.quad(ribs[i-1][j],ribs[i][j],ribs[i][j+1],ribs[i-1][j+1],colors[j])
  }
  // A pair of shallow cuts follows the runners out of the packing yard.
  for(const dz of [-.14,.14]){
    const mark=[[.42,.96,.022],[.75,.97,.027],[1.09,.99,.022],[1.43,1.025,0]]
    for(let i=1;i<mark.length;i++){
      const [a,v,w]=mark[i-1],[c,t,k]=mark[i]
      b.quad([x+a,y-.027,z+v+dz-w],[x+c,y-.034,z+t+dz-k],[x+c,y-.034,z+t+dz+k],[x+a,y-.027,z+v+dz+w],'#aec5cc')
    }
  }
  // A squat sod-backed cookhouse, split spruce billets and the iron pitch retort.
  staveHall(b,x-.40,y,z-.30,.67)
  const u=x+.19,v=z-.19
  rings(b,u,y-.06,v,[[.42,0,.32],[.40,.15,.30],[.36,.30,.27,.01,0,'#65747b'],
    [.35,.32,.27,.01,0,'#cadbdc'],[.31,.38,.24,.02,.01,'#859296'],
    [.26,.50,.21,.03,.01,'#756c60'],[.20,.56,.17,.04,.01,'#beced0']],8,'#647079',.18,.09,14)
  const mouth=v+.28
  slit(b,u,y+.035,mouth,1,0,.094,.17,'#3c4145')
  slit(b,u,y+.04,mouth+.005,1,0,.057,.068,'#db995c')
  rings(b,u+.025,y+.46,v,[[.20,0,.16],[.18,.16,.15],[.095,.24,.091],[.076,.27,.075],
    [.071,.46,.068],[.092,.47,.086],[.086,.51,.08,0,0,'#d8dfe1']],7,'#414e55',.2)
  beam(b,[u+.14,y+.55,v+.04],[u+.32,y+.48,v+.20],.028,'#af825a')
  beam(b,[u+.32,y+.48,v+.20],[u+.32,y+.33,v+.26],.026,'#8c694a')
  for(let j=0;j<4;j++){
    const a=x+.44+j*.076
    beam(b,[a,y+.01,z-.58],[a-.055,y+.065,z-.31],.052,'#92684c')
  }
  // A split pine burn and a felt-capped tar drawer give the working face a human scale.
  const hand=x+.54,side=z+.11
  for(const dx of [-.046,.046])beam(b,[hand+dx,y-.06,side],[hand+dx,y+.12,side],.029,'#4c5962')
  rings(b,hand,y+.06,side,[[.09,0,.066],[.075,.12,.054],[.082,.19,.068]],7,'#7d483a',.2)
  rings(b,hand,y+.24,side,[[.063,0,.052],[.084,.07,.072],[.061,.12,.066]],7,'#dbceb1')
  slit(b,hand,y+.258,side+.056,1,0,.034,.044,'#825f4c')
  beam(b,[hand-.044,y+.20,side],[u+.29,y+.28,v+.24],.024,'#bba585')
  // Low drifts bank against the shed on its uphill side without crossing the sled way.
  for(const [dx,dz,size] of [[-.62,-.57,.35],[.55,-.39,.27]]){
    rings(b,x+dx,y-.10,z+dz,[[size*1.45,0,size*.74],[size,.16,size*.52,.06,0,'#bed6dd'],
      [size*.60,.20,size*.30,.12,.02,'#ebeeeb']],7,'#9ebdc9',.32,.17,12)
  }
  // The way slopes to the rear runner of the waiting sledge.
  for(const zz of [.22,.44]){
    beam(b,[x-.13,y+.19,z+zz],[x+.72,y+.28,z+zz],.044,'#9a785a')
    for(const dx of [.11,.65])beam(b,[x+dx,y-.16,z+zz],[x+dx,y+.22,z+zz],.044,'#69645d')
  }
  for(let j=0;j<7;j++){
    const a=x-.11+j*.127,h=y+.206+j*.012
    b.quad([a,h,z+.19],[a,h,z+.48],[a+.116,h+.011,z+.48],[a+.116,h+.011,z+.19],j%3?'#c0a485':'#b39574')
  }
  for(const [dx,dz,h] of [[-.74,-.40,.64],[.31,-.64,.86],[.61,-.51,.65]])snowFir(b,x+dx,y,z+dz,h,13+Math.round(10*dx))
}
// A clinker-built hull shelters the strand's pitch works. Its high ends and
// exposed ribs give the driftwood yard a different skyline from Cairnwick's chimney.
function strandPitchYard(b,{x,y,z}){
  const pt=(u,h,v)=>[x+u,y+h,z+v]
  const bow=[[-.82,.045,.76],[-.59,.28,.62],[-.12,.36,.56],[.29,.31,.60],[.52,.14,.69],[.60,.035,.77]]
  const courses=[[1,0,null],[.92,.13,'#8d543f'],[.69,.26,'#b17550'],[.40,.34,'#84a0a8'],[0,.39,'#c6d6db']]
  for(const side of [-1,1]){
    const plank=([u,w,h],[spread,lift])=>pt(u,h+lift,-.37+side*w*spread)
    for(let j=1;j<bow.length;j++)for(let k=1;k<courses.length;k++){
      const a=bow[j-1],c=bow[j],low=courses[k-1],high=courses[k]
      b.quad(plank(a,low),plank(c,low),plank(c,high),plank(a,high),color(high[2],.94+.06*noise(j)))
    }
    for(const i of [1,3]){
      const row=bow[i],foot=plank(row,courses[0])
      beam(b,pt(row[0],-.04,-.37+side*(row[1]+.075)),foot,.045,'#624c43')
      for(let k=1;k<courses.length;k++)beam(b,plank(row,courses[k-1]),plank(row,courses[k]),.016,'#5b5550')
    }
  }
  for(let i=1;i<bow.length;i++)beam(b,pt(bow[i-1][0],bow[i-1][2]+.40,-.37),pt(bow[i][0],bow[i][2]+.40,-.37),.03,'#d4b683')
  // Split-log windbreak along the rear. Leave the loading face open to the runner.
  for(let j=0;j<5;j++){
    const h=.033+j*.085
    beam(b,pt(-.58,h,-.52),pt(.40,h,-.52),.057,j%2?'#947554':'#a18460')
  }
  rings(b,x-.04,y-.035,z-.30,[[.30,0,.24],[.31,.12,.24],[.26,.27,.23,0,0,'#596574'],[.18,.38,.16,.015,0,'#4c565e']],8,'#7f7c72',.1)
  rings(b,x-.04,y+.31,z-.30,[[.17,0,.14],[.18,.055,.15],[.14,.082,.11]],8,'#474c50')
  beam(b,pt(.08,.32,-.22),pt(.34,.25,.05),.037,'#bb8057')
  for(const u of [-.52,-.31,-.10])beam(b,pt(u,.20,-.035),pt(u-.10,.045,.16),.046,'#97744d')
  // The physical rack is only furniture. winterWork draws its actual pitch stock.
  for(const u of [.18,.66])for(const v of [.09,.38])beam(b,pt(u,-.08,v),pt(u,.21,v),.035,'#726051')
  for(let j=0;j<5;j++){
    const u=.13+j*.12
    b.quad(pt(u,.21,.055),pt(u+.105,.21,.055),pt(u+.105,.21,.42),pt(u,.21,.42),j%2?'#b29270':'#c7aa7f')
  }
  for(const v of [.15,.29])beam(b,pt(.15,.21,v),pt(-.21,.11,v+.12),.023,'#8b7155')
  for(let i=0;i<4;i++){
    const u=-.54+i*.082
    beam(b,pt(u-.14,-.015,-.09),pt(u,.08,.21),.052,'#a8825e')
    beam(b,pt(u-.11,.017,-.01),pt(u-.22,.04,.05),.022,'#b19676')
  }
}

// Low wind lips cross the snow in ribbons. Each tap still lands on the underlying station.
function strandDrift(b,x,y,z,length,width,rise,tilt){
  const rows=[[-1,0,0],[-.52,.72,.64],[.13,1,1],[.66,.55,.56],[1,0,0]]
  const ribs=rows.map(([along,w,h])=>{
    const a=x+along*length,c=z+along*length*tilt+.045*(1-along*along)
    return [[a,y,c-width*w],[a,y+rise*h,c],[a,y+.012,c+width*w*.45]]
  })
  for(let i=1;i<ribs.length;i++)for(let band=0;band<2;band++)
    b.quad(ribs[i-1][band],ribs[i][band],ribs[i][band+1],ribs[i-1][band+1],band?'#c2d7dd':'#e4e9e8')
}
// Two adjoining outcrops carry a split cornice; the gully interrupts the skyline.
function strandRidge(b,x,y,z,h,seed){
  const spine=[[-.98,.10,.03],[-.72,.55,.43],[-.35,.70,.91],[-.13,.57,.62],
    [.09,.53,.50],[.42,.60,1],[.68,.40,.64],[.95,.08,.03]]
  const ribs=spine.map(([dx,w,r])=>{
    const u=x+dx,v=z+.20*dx+.09*noise(seed+dx),cap=y+h*r
    return [[u,y-.09,v-w],[u-.06,cap-.11*r,v-w*.14],[u+.025,cap+.07*r,v+.035],
      [u+.06,cap-.18*r,v+.14*w],[u+.11,y+.36*h*r,v+.69*w],[u,y-.11,v+w]]
  })
  const layers=['#b4cbd4','#d1e1e4','#e4e9e6','#8397a4','#9aafb7']
  for(let i=1;i<ribs.length;i++)for(let k=0;k<layers.length;k++){
    const a=ribs[i-1],c=ribs[i]
    b.tri(a[k],c[k],c[k+1],color(layers[k],.94+.08*noise(i+seed)))
    b.tri(a[k],c[k+1],a[k+1],color(layers[k],.96+.05*noise(i*7+k)))
  }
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
      const shoreSnow=col<=9&&r.row>=-5
      const snow=kind==='^'?'#c6d6e1':shoreSnow?'#d3e4e9':'#e0e8ec'
      b.tri([x,y,z],p,q,color(snow,.955+.035*Math.cos(j*Math.PI/3)+noise(seed+j)*.025))
      const mx=a[0]+c[0]-x,mz=a[1]+c[1]-z,{row,col:column}=gridCell(mx,mz)
      if(keys.has([column,row].join()))continue
      const edge=(pt,f,h)=>[x+(pt[0]-x)*f,h,z+(pt[1]-z)*f]
      if(shoreSnow){
        // Wind-packed eaves over a recessed seam of blue ice. Each broken face
        // meets the original corners so neighboring stations keep a continuous bank.
        const mid=[(a[0]+c[0])*.5,(a[1]+c[1])*.5],shelf=edge(mid,1.065,.30)
        const toe=edge(mid,1.08,-.025),seam=edge(mid,.99,.17+.04*noise(seed+j))
        b.tri(p,shelf,q,'#d7e4e6')
        for(const [lip,next,cut,end,foot,last] of [
          [p,shelf,edge(a,1.01,.23),seam,edge(a,1.11,-.02),toe],
          [shelf,q,seam,edge(c,1.01,.23),toe,edge(c,1.11,-.02)]
        ]){
          b.quad(lip,next,end,cut,'#b9d4da')
          b.quad(cut,end,last,foot,color('#75a8b4',.94+.12*noise(seed+j)))
        }
      }else{
        b.quad(p,q,edge(c,1.03,.18),edge(a,1.03,.18),'#a7d6d9')
        b.quad(edge(a,1.03,.18),edge(c,1.03,.18),edge(c,1.11,-.02),edge(a,1.11,-.02),'#6aabb8')
      }
    }
    if(col<=9&&r.row>=-5&&kind==='t'&&(isStation||noise(seed+4)>.45)){
      const length=.34+.29*noise(seed+3),tilt=.09+.30*noise(seed+5)
      strandDrift(b,x-.12,y-.023,z+.60,length,.23,.061,tilt)
      if(!isStation)strandDrift(b,x-.29,y-.003,z+.34,length*.64,.14,.046,tilt+.06)
    }
    if(r.row===-6&&(col===9||col===10)){
      strandRidge(b,x,y,z,col===9?1.68:1.27,seed)
    }else if(!isStation&&kind==='^'){
      const h=.67+noise(seed)*1.13
      rings(b,x,y-.16,z,[[.93,0,.67],[.63,h*.40,.57,.08,0,'#748a99'],[.50,h*.57,.43,.14,.04,'#93a5b2'],[.46,h*.61,.40,.14,.03,'#d1dfe4'],[.29,h*.83,.22,.21,.04,'#dce6ea'],[.06,h,.07,.25,.05,'#eef2ed']],6,'#a1b4b1',seed,.34,seed)
      if(noise(seed+21)>.36){
        const u=x-.34,v=z+.16
        rings(b,u,y-.13,v,[[.46,0,.34],[.30,.32,.29,0,0,'#8ca2b1'],[.20,.40,.20,-.02,0,'#cadde0'],[.025,.64,.064,-.09,.02,'#e0e9e9']],5,'#768b96',seed+.8,.28,seed)
      }
    }else if(!isStation&&noise(seed)>.31){
      for(let j=0;j<3;j++)snowFir(b,x-.36+j*.21,y,z-.25+noise(seed+j)*.24,.46+.46*noise(seed+5*j),seed+j)
    }else if(isStation&&b.id==='frost'){
      cairnwickKiln(b,sp)
    }else if(isStation&&b.id==='drift'){
      strandPitchYard(b,sp)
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
  return {x:p.x+(id==='steps'?-1.24:1.10)+(id==='steps'?-1:1)*Math.sqrt(3)/2*(hexRadius-1),y:.085,z:p.z+.16}
}
// A tilted slab has a sheer blue upwind face and an overhanging lip of snow.
function pressureSlab(b,x,y,z,w,h,lean){
  const a=[x-w,y,z-.074],c=[x+w,y,z-.10],d=[x+w*.71+lean,y+h,z+.042],e=[x-w*.62+lean,y+h*.78,z+.09]
  const back=q=>[q[0]+.016,q[1]-.015,q[2]+.092]
  b.quad(a,e,d,c,'#689ba9');b.quad(back(c),back(d),back(e),back(a),'#a6cbd0')
  b.quad(a,back(a),back(e),e,'#82b9c4');b.quad(c,d,back(d),back(c),'#588796')
  b.quad(e,back(e),back(d),d,'#dcece8')
  const lip=q=>[q[0],q[1]-.037,q[2]-.022]
  b.quad(e,lip(e),lip(d),d,'#c6e4e4')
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
  const gate=along(.25)
  // Both halves of the pilot cairn are built onto the fixed shore beside the runner tracks.
  const gx=gate[0]-.62,gz=gate[1]-.07
  for(const [dx,dz,r,h] of [[-.18,-.14,.42,.37],[-.46,-.09,.27,.26],[.02,.15,.24,.15],[1.31,-.03,.31,.41],[1.50,-.23,.30,.22]]){
    rings(pier,gx+dx,.005,gz+dz,[[r,0,r*.64],[r*.78,h*.45,r*.61,.045,0,'#6298a6'],
      [r*.67,h*.68,r*.50,.08,-.02,'#90c6ce'],[r*.58,h*.75,r*.43,.10,-.02,'#dbebdf'],
      [r*.19,h,r*.21,.16,-.04,'#e9ede2']],5,'#568d9e',dx,.20,4)
  }
  for(const [dx,dz,w,h] of [[-.38,-.26,.21,.56],[-.69,-.15,.23,.33],[1.42,.06,.24,.48],[1.70,.13,.18,.32]])
    pressureSlab(pier,gx+dx,.043,gz+dz,w,h,dx<0?-.13:.10)
  rings(pier,gx,.08,gz,[[.26,0,.22],[.25,.21,.20],[.21,.24,.18,.01,0,'#e0e5d9'],
    [.18,.42,.15],[.19,.45,.16,.01,0,'#c4d3d3'],[.13,.59,.12]],7,'#5f7079',.19,.15,9)
  const lamp=(s,x,y,z)=>{
    rings(s,x,y,z,[[.118,0,.10],[.156,.047,.135],[.105,.083,.092,0,0,'#75593f'],
      [.121,.17,.108,0,0,'#ffdf88'],[.088,.27,.082,0,0,'#ffe8ae'],[.156,.28,.139,0,0,'#715a48'],
      [.128,.32,.12],[.039,.38,.036,0,0,'#d0ba8c']],7,'#495761',.2)
    for(const dx of [-.092,.092])beam(s,[x+dx,y+.075,z+.065],[x+dx*.88,y+.272,z+.064],.009,'#504e46')
  }
  lamp(pier,gx,.62,gz+.065)
  for(const dx of [-.19,.19])
    beam(pier,[gx+dx,.42,gz-.015],[gx+dx*.63,1.46,gz-.04],.027,'#625a4b')
  beam(pier,[gx-.23,1.45,gz-.04],[gx+.21,1.48,gz-.04],.04,'#a47c52')
  beam(pier,[gx-.11,.95,gz-.045],[gx+.12,1.19,gz-.04],.016,'#856f57')
  // The second lamp stays raised only for a booking whose first crossing has no wait.
  const upper=new Surface();upper.id='gate';lamp(upper,0,0,0)
  const lens=upper.mesh();lens.position.set(gx,1.055,gz+.05);lens.userData.regionNode='gate'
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
  // Port and starboard fairway marks sit on the charted lee passage.
  pier.id='skerry'
  for(const [i,[col,row]] of [[7,-3],[8,-2],[9,-1]].entries()){
    const p=regionalPosition({col,row}),x=p.x-.29,z=p.z+.24
    rings(pier,x,.008,z,[[.13,0],[.15,.042],[.095,.15],[.05,.17]],7,'#a4513e')
    beam(pier,[x,.13,z],[x,.43,z],.023,'#eac48e')
    rings(pier,x,.40,z,[[.091,0],[.08,.048],[0,.16]],4,i===1?'#f1cc7a':'#cf764b',.3)
  }
  const mesh=pier.mesh();mesh.userData.march=true;mesh.add(lens)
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
      s.tri([0,height+.019,0],[u,height,v],[x,height,z],j%4?'#bcdadd':'#d4e8e5')
      s.quad([x,height,z],[u,height,v],[u*.97,-.012,v*.97],[x*.97,-.012,z*.97],j%2?'#7babb4':'#91bec1')
    }
    for(const dx of [-.115,.115]){
      beam(s,[x0+dx,height+.019,z0],[x1+dx,height+.019,z1],.016,'#76949a')
    }
    // Pressure has piled angular rafts outside the sled tracks. They part with the supporting floe.
    if(i===1||i===2||i===4){
      const side=i===2?-1:1
      pressureSlab(s,side*.42,height,-.015,.10,.32,side*.09)
      for(const [off,dz,h] of [[.32,-.08,.16],[.42,.025,.24],[.37,.13,.11]]){
        rings(s,side*off,height-.012,dz,[[.13,0,.095],[.12,h*.30,.08,.018,0,'#73aab5'],
          [.09,h*.74,.06,.04*side,.013,'#a1d0d2'],[.053,h,.042,.07*side,.025,'#e3eee5']],5,'#86b8bf',.3,.14,i+3)
      }
    }
    if(i%2===0)rings(s,x0+.35,height,z0+.13,[[.108,0,.06],[.081,.062,.054],[.022,.13,.023]],5,'#b1ccd1',i)
    const piece=s.mesh();piece.userData.march=true;mesh.add(piece)
    plates.push({piece,cx,cz,side:i%2?1:-1,index:i})
  }
  mesh.userData.road={plates,lens}
  return mesh
}
export function setIcePosition(mesh,broken,bookingWait){
  const {plates,lens}=mesh.userData.road
  for(const {piece,cx,cz,side,index} of plates){
    piece.position.set(cx+side*(.32+.09*(index%3))*broken,0,cz+(index-2.5)*.10*broken)
    piece.rotation.y=side*(.12+(index%3)*.075)*broken
    piece.rotation.z=side*.054*broken
  }
  lens.visible=!bookingWait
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
    for(let i=0;i<m.stock[id];i++){
      const {x,y,z}=pitchStockPosition(id,i)
      pitchKeg(b,x,y,z,1.1)
    }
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
// During a witnessed departure the single public keg leaves the yard and rides onto its sledge.
function pitchStockPosition(id,index){
  const p=regionalPosition(whiteReach.nodes[id])
  return {x:p.x+(id==='frost'?.37:.27)+index*.24,y:p.y+(id==='frost'?.25+index*.024:.215),z:p.z+(id==='frost'?.34:.24)}
}
export function loadingSledge(id,sledPoint,remaining){
  const sled=winterCarrier(false,false,true),b=new Surface()
  pitchKeg(b,0,0,0,1.12)
  const keg=b.mesh();keg.userData.regionNode=id;sled.add(keg)
  sled.userData.brake.userData.regionNode=id
  const stock=pitchStockPosition(id,Math.min(1,remaining))
  sled.userData.stow=t=>{
    // Coordinates are relative to polarPoint('frost'). Tip the keg over the skids and stand it in the lashings.
    const f=t*t*(3-2*t)
    keg.position.set((stock.x-sledPoint.x)*(1-f)+.08*f,
      (stock.y-sledPoint.y)*(1-f)+.16*f+.042*Math.sin(Math.PI*f),(stock.z-sledPoint.z)*(1-f))
    keg.rotation.z=.61*Math.sin(Math.PI*f)
  }
  sled.userData.stow(0)
  return sled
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
    for(const z of [-.14,.14]){
      beam(b,[.43,.16,z],[.46,.25,z],.029,'#a45a39')
      beam(b,[-.31,.10,z],[-.35,.32,z],.026,'#79543b')
    }
    beam(b,[-.35,.32,-.14],[-.35,.32,.14],.029,'#c89d64')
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
  const mesh=b.mesh()
  if(!sailing&&!league){
    // Pivoting ice shoe. Upright on the run, toothed against the snow when held.
    const shoe=new Surface()
    beam(shoe,[.035,-.04,0],[-.24,.25,0],.040,'#925233')
    beam(shoe,[-.24,.25,0],[-.32,.28,0],.046,'#405566')
    beam(shoe,[-.30,.264,-.06],[-.30,.264,.09],.034,'#536c75')
    const brake=shoe.mesh();brake.position.set(-.29,.20,.16);mesh.add(brake);mesh.userData.brake=brake
  }
  return mesh
}

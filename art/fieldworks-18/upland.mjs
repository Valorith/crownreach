import {Shape,ExtrudeGeometry} from 'three'
// Original Crownreach craft miniatures. All profiles are grounded, Y-up, facing +Z.
const box=(b,x,y,z,w,h,d,ink,rotation=[0,0,0])=>b.box([x,y,z],[w,h,d],ink,rotation,0)
const rod=(b,a,c,r,ink,tip=r,n=6)=>b.rod(a,c,r,ink,tip,n)
const pot=(b,x,y,z,profile,ink,n=8)=>b.pot([x,y,z],profile,ink,n)
const profile=(b,xy,z,d,ink)=>b.hull([z,z+d].map(depth=>xy.map(([x,y])=>[x,y,depth])),ink)
function leatherPanel(b,xy,z,thickness,ink){
  const shape=new Shape();shape.moveTo(...xy[0])
  for(const point of xy.slice(1))shape.lineTo(...point)
  shape.closePath()
  b.add(new ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:false,steps:1}),ink,[0,0,z])
}
const disc=(b,x,y,z,r,h,ink,n=10)=>pot(b,x,y,z,[[0,0],[r,0],[r,h],[0,h]],ink,n)
function seat(b,x,z,w,d,h){
  box(b,x,h,z,w,.028,d,'end')
  for(const dx of [-w*.32,w*.32])for(const dz of [-d*.32,d*.32])rod(b,[x+dx*1.18,.008,z+dz*1.18],[x+dx,h-.012,z+dz],.014,'wood')
}
function hand(b,x,y,z){pot(b,x,y-.02,z,[[.012,0],[.021,.018],[.018,.036],[0,.042]],'skin',7)}
function seated(b,x,z,col,hat){
  seat(b,x,z,.175,.137,.134)
  for(const [hip,knee] of [[-.056,-.072],[.053,.078]]){
    rod(b,[x+hip,.162,z-.013],[x+knee,.122,z+.09],.037,'slate')
    rod(b,[x+knee,.121,z+.091],[x+knee,.035,z+.11],.03,'slate')
    box(b,x+knee,.029,z+.124,.061,.052,.082,'rind',[0,knee,0])
  }
  pot(b,x,.151,z,[[0,0],[.09,.012],[.078,.07],[.085,.134],[.045,.161],[0,.163]],col)
  pot(b,x,.297,z+.007,[[.031,0],[.053,.027],[.061,.065],[.053,.098],[.026,.123],[0,.125]],'skin')
  for(const dx of [-.021,.021])box(b,x+dx,.37,z+.063,.008,.008,.006,'ink')
  if(hat==='hood'){
    pot(b,x,.392,z,[[.066,0],[.073,.022],[.062,.047],[.025,.063],[0,.065]],'snow')
    profile(b,[[x-.064,.366],[x-.06,.401],[x-.035,.403],[x-.037,.35]],z+.025,.015,'snow')
  }else if(hat==='turban'){
    pot(b,x,.391,z,[[.065,0],[.079,.021],[.072,.047],[.039,.06],[0,.061]],'sand')
    profile(b,[[x+.026,.382],[x+.069,.42],[x+.076,.432],[x+.048,.422]],z+.029,.015,'flax')
  }else{
    pot(b,x,.391,z,[[.08,0],[.1,.008],[.061,.026],[.038,.052],[0,.053]],'ochre')
  }
}
function arm(b,a,e,h,col){
  rod(b,a,e,.027,col,.023);rod(b,e,h,.023,col,.015);hand(b,...h)
}
function spinningWheel(b){
  const x=-.127,y=.283,z=.015,r=.18,n=12,point=a=>[x+r*Math.cos(a),y+r*Math.sin(a),z]
  for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n,c=(i+1)*2*Math.PI/n
    rod(b,point(a),point(c),.013,'end',.013,6)
    if(i%2===0)rod(b,[x,y,z],point(a),.006,'wood',.009)
  }
  for(const side of [-.067,.07]){
    rod(b,[x-.052,.006,side],[x,.284,side],.018,'wood')
    rod(b,[x,y,side],[.177,.24,side],.017,'end')
  }
  rod(b,[x,y,-.082],[x,y,.102],.022,'slate')
  rod(b,[x,y,.094],[x+.037,y-.031,.102],.009,'wood')
  rod(b,[x+.037,y-.031,.102],[.03,.048,.098],.006,'slate')
  box(b,.066,.043,.076,.167,.017,.082,'wood',[0,0,-.10])
  for(const z of [-.058,.053])rod(b,[.163,.009,z],[.158,.282,z],.018,'wood')
  rod(b,[.158,.275,-.085],[.158,.275,.092],.011,'slate')
  rod(b,[.158,.275,-.043],[.158,.275,.044],.036,'flax',.033,9)
  for(const z of [-.05,.048])rod(b,[.158,.275,z-.003],[.158,.275,z+.003],.043,'end',.043,9)
  for(const [i,j] of [[.17,-.012],[-.174,.002]])rod(b,[x,y+i,z],[.158,.275+j,.002],.004,'rind',.004,5)
}
function mittens(b){
  box(b,0,.024,0,.18,.045,.185,'slate')
  rod(b,[0,.025,0],[.009,.466,0],.037,'wood',.024)
  const pair=(x,y,z,angle,col)=>{
    const point=(dx,dy)=>[x+dx*Math.cos(angle)-dy*Math.sin(angle),y+dx*Math.sin(angle)+dy*Math.cos(angle)]
    const palm=[[-.042,0],[.037,0],[.047,.082],[.041,.108],[.022,.134],[-.008,.142],[-.035,.128],[-.052,.099]]
    const thumb=[[.022,.041],[.049,.037],[.08,.074],[.08,.098],[.067,.108],[.042,.09]]
    profile(b,palm.map(([x,y])=>point(x,y)),z,.038,col)
    profile(b,thumb.map(([x,y])=>point(x,y)),z+.002,.031,col)
    const [a,c]=[point(-.04,.009),point(.037,.009)]
    rod(b,[...a,z+.041],[...c,z+.041],.01,col==='sea'?'flax':'wood')
  }
  for(const [x,y,z,angle,col] of [[-.117,.279,.017,.28,'sea'],[.106,.325,-.014,-.41,'flax'],[.073,.151,.061,-.64,'end']]){
    rod(b,[.004,y-.08,0],[x,y+.025,z+.017],.015,'end')
    pair(x,y,z,angle,col)
  }
}
function hideFrame(b){
  for(const x of [-.208,.208]){
    box(b,x,.028,0,.085,.055,.187,'slate')
    rod(b,[x,.035,0],[x,.411,0],.018,'wood')
  }
  for(const y of [.077,.397])rod(b,[-.231,y,0],[.235,y,0],.017,'wood')
  // The asymmetric hide is stretched to the frame by its tips, leaving open gaps at the waist.
  const edge=[[-.157,.342],[-.119,.31],[-.068,.334],[-.038,.355],[.032,.354],[.072,.335],[.113,.306],[.162,.338],[.151,.278],[.105,.256],[.076,.235],[.081,.196],[.104,.166],[.161,.142],[.148,.105],[.093,.119],[.031,.142],[-.038,.14],[-.103,.121],[-.151,.104],[-.16,.139],[-.103,.174],[-.078,.222],[-.103,.258],[-.157,.281]].reverse()
  leatherPanel(b,edge,.004,.010,'#bb8c68')
  for(const [a,c] of [[[0,.355],[-.014,.396]],[[-.153,.335],[-.208,.362]],[[.159,.334],[.207,.365]],[[-.151,.13],[-.209,.097]],[[.15,.127],[.207,.099]],[[.03,.142],[.012,.077]]])
    rod(b,[...a,.011],[...c,.0],.005,'flax',.005,5)
}
function bellowsMender(b){
  const x=-.129,z=-.045;seated(b,x,z,'deep','hood')
  // Accordion leather and two long handles stay visible from the bench side.
  const xy=[[-.045,.033],[.041,.04],[.144,.126],[.15,.178],[.119,.202],[.068,.187],[-.011,.101]]
  const cover=(dz,col)=>profile(b,xy,dz,.015,col)
  cover(.057,'wood');cover(.137,'end')
  for(let i=0;i<4;i++){
    const t=(i%2)*.014,inside=xy.map(([a,c])=>[a*(1-t*7)+t,c*(1-t*5)+t*.4])
    profile(b,inside,.074+i*.015,.014,i%2?'rind':'#99695b')
  }
  for(const z of [.062,.144])rod(b,[.117,.177,z],[.177,.241,z],.009,'end')
  rod(b,[-.033,.053,.1],[-.081,.016,.101],.021,'brass',.012)
  arm(b,[x-.071,.272,z],[x-.106,.212,z+.06],[-.046,.107,.091],'deep')
  arm(b,[x+.068,.274,z],[x+.113,.218,z+.046],[.063,.174,.099],'deep')
  rod(b,[.062,.183,.103],[.056,.142,.117],.004,'flax',.004,5)
}
function clogBench(b){
  seat(b,0,0,.432,.214,.209)
  const clog=(x,z,ink)=>{
    // Low closed toe, raised heel and a recessed opening carved into the same piece of wood.
    const rim=[[-.088,0],[-.079,.025],[-.040,.038],[.027,.041],[.075,.034],[.081,-.022],[.062,-.038],[-.036,-.04],[-.077,-.024]]
    const sole=rim.map(([u,v])=>[x+u,.226,z+v])
    const upper=rim.map(([u,v])=>[x+u*.97,.272+(u+.088)*.23,z+v*.95])
    const lip=rim.map(([u,v])=>[x+.035+u*.38,.307+.025*u,z+v*.65])
    const hollow=rim.map(([u,v])=>[x+.035+u*.30,.274,z+v*.48])
    b.hull([sole,upper,lip,hollow],ink)
    b.hull([hollow,hollow.map(([a,c,d])=>[a,c+.002,d])],'rind')
  }
  clog(-.053,.044,'sand');clog(-.096,-.055,'end')
  for(const z of [-.065,.052])box(b,.126,.242,z,.102,.053,.025,'wood')
  rod(b,[.126,.242,-.097],[.126,.242,.081],.01,'slate')
  rod(b,[.125,.24,.081],[.125,.292,.081],.009,'end')
  box(b,-.162,.011,.157,.08,.021,.031,'sand',[0,.21,0])
}
function potter(b){
  const x=-.119,z=-.077;seated(b,x,z,'clay','turban')
  const wx=.077,wz=.075
  for(const dx of [-.171,.171])box(b,wx+dx,.083,wz,.024,.166,.049,'wood')
  box(b,wx,.165,wz,.362,.021,.045,'end')
  disc(b,wx,.043,wz,.152,.031,'end',12);disc(b,wx,.075,wz,.018,.141,'slate',7)
  disc(b,wx,.205,wz,.091,.016,'wood',10)
  pot(b,wx,.221,wz,[[.036,0],[.057,.024],[.052,.068],[.037,.092],[.038,.107],[.028,.11],[.023,.087],[0,.071]],'brick',9)
  arm(b,[x-.068,.273,z],[x-.092,.234,z+.079],[.045,.290,.081],'clay')
  arm(b,[x+.07,.271,z],[.006,.272,-.01],[.095,.308,.039],'clay')
  box(b,-.026,.013,.18,.086,.025,.048,'rind')
}
function mosaicTray(b){
  seat(b,-.02,-.006,.414,.25,.154)
  box(b,-.031,.183,.001,.296,.022,.202,'slate')
  // In-progress stepped diamond. Empty sandy corner remains visible beside loose stone tesserae.
  box(b,-.031,.198,.001,.28,.009,.185,'sand')
  const pattern=['YYTYY.','YTCCT.','TCWWCT','YTCCTY','YYTTYY']
  const paint={Y:'#d5ae79',T:'deep',C:'clay',W:'snow'}
  pattern.forEach((row,j)=>[...row].forEach((v,i)=>{
    if(v!=='.')box(b,-.146+i*.046,.206,-.066+j*.034,.043,.009,.031,paint[v])
  }))
  for(const [x,z,ink] of [[.153,.041,'deep'],[.156,.084,'snow'],[.162,-.012,'clay']])box(b,x,.176,z,.037,.014,.03,ink,[0,.20,0])
  box(b,-.005,.019,.164,.187,.024,.088,'wood')
  for(const x of [-.067,-.018,.037])box(b,x,.04,.16,.029,.018,.027,'snow',[0,x*2,0])
}
function sewingFrame(b){
  // Open book sections lie below tensioned sewing cords and a threaded top rail.
  box(b,0,.025,0,.399,.05,.201,'wood')
  for(const x of [-.166,.166]){
    rod(b,[x,.035,-.035],[x,.384,-.035],.016,'wood')
    pot(b,x,.323,-.035,[[.024,0],[.031,.007],[.031,.026],[.022,.032]],'end',7)
    pot(b,x,.38,-.035,[[.018,0],[.028,.012],[.022,.028],[0,.036]],'wood',7)
  }
  box(b,0,.337,-.035,.379,.028,.039,'end')
  for(const x of [-.081,-.001,.079])rod(b,[x,.051,.014],[x,.331,-.017],.004,'flax',.004,5)
  for(let i=0;i<4;i++)box(b,-.011,.057+i*.013,.032,.206,.011,.089,i===0?'rind':'flax',[0,.018*i,0])
  profile(b,[[-.108,.109],[-.013,.096],[.091,.11],[.097,.119],[-.011,.106],[-.105,.12]],-.007,.097,'snow')
  box(b,.117,.064,.138,.074,.017,.049,'rind')
  rod(b,[.083,.079,.134],[.151,.075,.151],.004,'slate')
}
function seamWorker(b){
  const x=-.098,z=-.034;seated(b,x,z,'kelp','brim')
  // Two-legged goatskin flask with its seam laced in light thread and a plugged neck.
  const skin=[[-.015,.114],[.019,.072],[.004,.022],[.034,.015],[.058,.06],[.084,.062],[.119,.027],[.142,.042],[.121,.086],[.143,.129],[.131,.178],[.103,.211],[.076,.224],[.073,.257],[.055,.258],[.051,.213],[.014,.188]]
  leatherPanel(b,skin,.080,.053,'#b57d52')
  rod(b,[.059,.244,.107],[.063,.275,.106],.009,'wood')
  for(const [x,y] of [[.106,.184],[.121,.16],[.128,.136],[.126,.112]])rod(b,[x-.008,y+.004,.135],[x+.005,y-.005,.135],.0035,'flax',.0035,5)
  arm(b,[x-.07,.27,z],[x-.098,.213,.027],[.026,.170,.108],'kelp')
  arm(b,[x+.067,.27,z],[.037,.238,.011],[.117,.178,.126],'kelp')
  rod(b,[.112,.195,.129],[.128,.177,.14],.004,'flax')
}
function pipeMould(b){
  // Split mould and wooden core lie parallel to the socketed terracotta pipe.
  const length=.36,r=.075
  function arc(cx,cy,z0,z1,a0,a1,inside,outside,ink,n){
    for(let i=0;i<n;i++){
      const a=a0+i*(a1-a0)/n,c=a+(a1-a0)/n,point=(t,r)=>[cx+r*Math.cos(t),cy+r*Math.sin(t)]
      profile(b,[point(a,inside),point(a,outside),point(c,outside),point(c,inside)],z0,z1-z0,ink)
    }
  }
  arc(-.108,.082,-length/2,length/2,0,2*Math.PI,r*.69,r,'clay',10)
  arc(-.108,.082,.139,.194,0,2*Math.PI,r*.7,r*1.18,'brick',10)
  arc(.108,.067,-.177,.161,Math.PI,2*Math.PI,.052,.064,'end',6)
  for(const z of [-.121,.1]){
    box(b,.108,.013,z,.151,.025,.034,'wood')
    for(const x of [.015,-.235])box(b,x,.019,z,.024,.037,.039,'rind')
  }
  rod(b,[.208,.028,-.176],[.208,.028,.201],.023,'sand',.023,8)
}
export const uplandRecipes=[
  ['treadle-spinning-wheel','White Reach','prop','crafting spinning wool treadle wheel bobbin artisan',spinningWheel],
  ['mitten-blocking-tree','White Reach','prop','crafting wool glove mitten blocker winter sizing',mittens],
  ['pelt-stretching-frame','White Reach','prop','crafting leather pelt stretcher frame laces',hideFrame],
  ['bellows-mender','White Reach','unit','crafting leather repair bellows mender artisan',bellowsMender],
  ['clog-carvers-bench','White Reach','prop','crafting woodworking clog hollow shoe carving bench',clogBench],
  ['kickwheel-potter','Ochre March','unit','crafting pottery clay potter seated kickwheel',potter],
  ['mosaic-setters-tray','Ochre March','prop','crafting stone mosaic tessera setting pattern',mosaicTray],
  ['bookbinders-sewing-frame','Ochre March','prop','crafting bookbinder stitched signatures sewing cords',sewingFrame],
  ['waterskin-seam-worker','Ochre March','unit','crafting leather waterskin flask sewing stitching artisan',seamWorker],
  ['terracotta-pipe-mould','Ochre March','prop','crafting ceramic terracotta pipe socket mould core',pipeMould]
]

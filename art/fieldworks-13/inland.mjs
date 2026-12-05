// Original Fieldworks dwellings. Sections face +Z. Walls and roofs stay in one matte mesh.
const prism=(b,xy,back,front,pigment)=>b.hull([back,front].map(z=>xy.map(([x,y])=>[x,y,z])),pigment)
const block=(b,x,y,z,w,h,d,pigment)=>b.box([x,y,z],[w,h,d],pigment,[0,0,0],0)
const beam=(b,a,c,r,pigment,n=6)=>b.rod(a,c,r,pigment,r,n)
const wall=(b,x,z,w,d,top,pigment,base=0)=>prism(b,[[x-w/2,base],[x+w/2,base],[x+w/2-.008,top-.012],[x+w/2-.019,top],[x-w/2+.017,top],[x-w/2+.008,top-.012]],z-d/2,z+d/2,pigment)
function threshold(b,x,y,z,w,h,pigment='rind'){
  prism(b,[[x-w/2,y],[x+w/2,y],[x+w/2,y+h*.82],[x+.25*w,y+h],[x-.25*w,y+h],[x-w/2,y+h*.82]],z,z+.009,pigment)
}
function windowLight(b,x,y,z,w,h){
  block(b,x,y,z,w,h,.012,'rind')
  block(b,x,y,z+.008,w*.76,h*.72,.006,'sand')
  block(b,x,y,z+.013,.012,h*.77,.006,'wood')
}
function steppedGable(b,x,z,w,d,eave,rise,roof){
  const l=x-w/2,r=x+w/2
  prism(b,[[l,eave],[x,eave+rise],[x,eave+rise+.035],[l,eave+.028]],z-d/2,z+d/2,roof)
  prism(b,[[x,eave+rise],[r,eave],[r,eave+.028],[x,eave+rise+.035]],z-d/2,z+d/2,roof)
}
function dugout(b){
  // Low ground-hugging banks taper at both ends. A squared timber porch interrupts the bank.
  const sections=[[-.256,.52,.70],[-.19,.92,.96],[.083,1,1],[.237,.88,.78]]
  b.hull(sections.map(([z,w,h])=>[[-.432*w,.0,z],[.436*w,0,z],[.399*w,.107*h,z],[.272*w,.228*h,z],[.108*w,.266*h,z],[-.154*w,.25*h,z],[-.334*w,.176*h,z]]),'#85947c')
  b.hull(sections.map(([z,w,h])=>[[-.337*w,.174*h,z],[.327*w,.172*h,z],[.262*w,.240*h,z],[.105*w,.279*h,z],[-.15*w,.263*h,z],[-.301*w,.209*h,z]]),'snow')
  wall(b,-.065,.208,.258,.221,.18,'wood')
  prism(b,[[-.219,.161],[.09,.162],[.079,.203],[-.059,.236],[-.205,.207]],.092,.347,'slate')
  prism(b,[[-.219,.196],[.083,.195],[.071,.216],[-.053,.247],[-.196,.218]],.098,.341,'snow')
  threshold(b,-.065,.002,.32,.135,.153,'tar')
  for(const x of [-.174,.042])block(b,x,.084,.329,.03,.167,.026,'end')
  for(const [x,z,s] of [[.209,-.096,.09],[.206,.013,.076]])
    wall(b,x,z,s,s,.345,'slate',.206)
  block(b,-.065,.012,.37,.18,.023,.08,'slate')
}
function highGableLoft(b){
  const front=.208
  for(const x of [-.194,.191])for(const z of [-.162,.151]){
    b.pot([x,0,z],[[.064,0],[.065,.049],[.045,.082],[0,.082]],'slate',7)
    block(b,x,.132,z,.045,.115,.047,'wood')
  }
  block(b,0,.175,-.018,.49,.049,.437,'rind')
  prism(b,[[-.231,.195],[.232,.195],[.218,.42],[.012,.708],[-.220,.42]],-.225,front,'#b38359')
  steppedGable(b,.006,-.010,.551,.502,.374,.355,'deep')
  steppedGable(b,.006,-.030,.536,.425,.411,.341,'snow')
  for(const x of [-.198,.198])block(b,x,.314,.215,.026,.24,.022,'wood')
  block(b,0,.413,.215,.433,.029,.02,'wood')
  threshold(b,-.079,.198,front+.012,.110,.193)
  windowLight(b,.096,.325,.221,.086,.09)
  prism(b,[[-.062,.477],[.07,.477],[.008,.588]],front+.005,front+.013,'rind')
  prism(b,[[-.039,.486],[.044,.486],[.005,.555]],front+.013,front+.018,'sand')
  for(const x of [-.136,-.02])beam(b,[x,.009,.334],[x,.203,.214],.012,'wood')
  for(let i=0;i<3;i++)beam(b,[-.139,.046+.052*i,.311-.031*i],[-.017,.046+.052*i,.311-.031*i],.010,'end')
}
function whalebackHall(b){
  const silhouette=(z,k)=>[[-.295*k,0,z],[.296*k,0,z],[.291*k,.172*k,z],[.227*k,.276*k,z],[.118*k,.357*k,z],[0,.381*k,z],[-.142*k,.35*k,z],[-.247*k,.252*k,z],[-.296*k,.155*k,z]]
  b.hull([silhouette(-.398,.61),silhouette(-.27,.94),silhouette(.085,1),silhouette(.267,.91),silhouette(.347,.66)],'wood')
  const cap=(z,k)=>[[-.287*k,.175*k,z],[.29*k,.173*k,z],[.236*k,.277*k,z],[.125*k,.362*k,z],[0,.394*k,z],[-.144*k,.365*k,z],[-.254*k,.263*k,z]]
  b.hull([cap(-.416,.61),cap(-.285,.94),cap(.087,1.02),cap(.263,.94),cap(.361,.68)],'snow')
  for(const [z,k] of [[-.272,.96],[-.06,1.02],[.166,1.0],[.267,.94]]){
    const arch=[[-.286,.155],[-.245,.264],[-.129,.373],[0,.403],[.128,.373],[.24,.265],[.289,.157]]
    for(let i=1;i<arch.length;i++)beam(b,[arch[i-1][0]*k,arch[i-1][1]*k,z],[arch[i][0]*k,arch[i][1]*k,z],.01,'end',5)
  }
  wall(b,0,.328,.176,.148,.153,'wood')
  threshold(b,0,0,.406,.117,.132)
  const z=-.09
  block(b,.005,.39,z,.16,.035,.18,'rind')
  block(b,.005,.418,z,.102,.048,.112,'ink')
  steppedGable(b,.006,z,.188,.188,.437,.038,'deep')
}
function snowbridgeHomes(b){
  const homes=[[-.273,.288,.316,.451],[.236,.253,.34,.542]]
  for(const [x,w,d,h] of homes){
    wall(b,x,-.022,w,d,h,'slate')
    wall(b,x,-.022,w*1.07,d*1.04,h+.103,'#a27c64',h*.63)
    const z=-.022+d*.52
    windowLight(b,x,h+.034,z+.001,w*.52,.076)
    threshold(b,x,0,z,.099,.173)
    steppedGable(b,x,-.022,w*1.23,d*1.24,h+.084,.105,'deep')
    steppedGable(b,x,-.034,w*1.16,d*1.13,h+.115,.091,'snow')
  }
  block(b,-.01,.308,-.023,.319,.04,.150,'wood')
  for(const z of [-.097,.049]){
    block(b,-.009,.393,z,.325,.026,.017,'end')
    for(const x of [-.135,0,.124])block(b,x,.353,z,.017,.084,.014,'wood')
  }
  for(const x of [-.099,.094])beam(b,[x-.045,.312,.050],[x+.045,.387,.05],.009,'wood')
  block(b,-.003,.119,-.177,.202,.031,.06,'slate')
}
function snowshoePorch(b){
  block(b,0,.026,0,.45,.052,.285,'slate')
  for(const x of [-.19,.187])for(const z of [-.095,.099])
    block(b,x,.199,z,.033,.324,.037,'wood')
  block(b,0,.209,-.093,.4,.28,.027,'#8a7470')
  prism(b,[[-.248,.351],[.247,.351],[.247,.392],[-.248,.392]],-.144,.169,'deep')
  prism(b,[[-.224,.392],[.243,.390],[.228,.415],[-.153,.435],[-.228,.418]],-.136,.161,'snow')
  block(b,-.016,.121,.002,.268,.029,.083,'end')
  for(const x of [-.129,.103])block(b,x,.088,.002,.03,.07,.054,'wood')
  // Tapered open frames and crossed rawhide, never solid boards.
  for(const [x,lean] of [[-.092,-.024],[.061,.022]]){
    const shape=[[0,.012],[-.022,.096],[-.040,.17],[-.032,.211],[0,.228],[.032,.210],[.04,.17],[.022,.096],[0,.012]]
    const point=([dx,y])=>[x+dx+lean*y/.228,y+.046,.129]
    for(let i=1;i<shape.length;i++)beam(b,point(shape[i-1]),point(shape[i]),.008,'end',5)
    beam(b,point([-.026,.115]),point([.029,.183]),.004,'flax',5)
    beam(b,point([.026,.115]),point([-.029,.183]),.004,'flax',5)
  }
}
function coneHome(b){
  const x=-.032
  b.pot([x,0,-.037],[[0,0],[.288,.006],[.3,.056],[.278,.163],[.239,.271],[.177,.404],[.091,.544],[.031,.597],[0,.602]],'clay',11)
  b.pot([x,.538,-.037],[[.091,0],[.037,.065],[.043,.072],[.035,.079],[0,.08]],'sand',11)
  wall(b,.002,.196,.204,.194,.183,'sand')
  prism(b,[[-.118,.17],[.118,.17],[.109,.207],[.073,.228],[-.072,.228],[-.111,.204]],.088,.32,'#be7956')
  threshold(b,.003,.001,.294,.126,.165,'tar')
  block(b,.002,.014,.329,.155,.027,.098,'sand')
  b.pot([-.224,.022,.139],[[0,0],[.049,0],[.064,.046],[.052,.085],[.035,.088],[.027,.068],[0,.068]],'brick',8)
}
function windcatcherHome(b){
  wall(b,-.013,-.029,.443,.366,.256,'sand')
  block(b,-.013,.261,-.029,.46,.029,.385,'clay')
  wall(b,-.099,-.07,.193,.169,.657,'#e0b186',.245)
  block(b,-.099,.551,.016,.162,.139,.012,'rind')
  block(b,-.098,.553,.024,.024,.146,.016,'sand')
  block(b,-.099,.637,-.07,.222,.022,.196,'brick')
  block(b,-.099,.679,-.07,.232,.048,.2,'sand')
  block(b,.072,.285,-.176,.167,.066,.039,'sand')
  threshold(b,-.1,0,.159,.121,.177)
  windowLight(b,.103,.158,.155,.087,.079)
  for(const x of [-.19,-.02,.18])block(b,x,.24,.170,.023,.023,.06,'wood')
}
function familyCourt(b){
  // Three lived-in wings wrap an open court. Inner paving and basin are visible through the colonnade.
  block(b,0,.012,0,.705,.023,.559,'#cfaa80')
  for(const [x,z,w,d,h] of [[-.258,.005,.167,.523,.251],[.264,-.046,.162,.422,.292],[-.004,-.184,.384,.164,.32]]){
    wall(b,x,z,w,d,h,'#d7a17b')
    block(b,x,h+.008,z,w+.026,.027,d+.023,'sand')
  }
  threshold(b,-.252,.017,.27,.076,.144)
  threshold(b,-.066,.022,-.1,.095,.163)
  windowLight(b,.069,.22,-.099,.081,.067)
  for(const x of [-.142,.024,.162]){
    block(b,x,.099,-.022,.029,.165,.034,'rind')
    block(b,x,.181,-.022,.06,.026,.048,'end')
  }
  block(b,.005,.202,-.065,.386,.031,.141,'wood')
  prism(b,[[-.198,.212],[.199,.212],[.196,.236],[-.192,.248]],-.148,.024,'sea')
  b.pot([.017,.024,.138],[[.065,0],[.071,.016],[.066,.05],[.05,.05],[.045,.028],[0,.028]],'sand',8)
  b.pot([.017,.055,.138],[[.045,0],[.044,.005],[0,.005]],'sea',8)
}
function stairlaneTerrace(b){
  // Two dwellings at different levels share an external stepped lane running along the east wall.
  wall(b,-.075,0,.444,.453,.27,'clay')
  block(b,-.074,.277,-.015,.47,.035,.468,'sand')
  wall(b,-.104,-.071,.299,.283,.482,'sand',.288)
  block(b,-.104,.489,-.071,.323,.029,.304,'clay')
  wall(b,-.167,-.105,.126,.139,.592,'#d7a17b',.50)
  block(b,-.166,.599,-.105,.151,.027,.164,'sand')
  threshold(b,-.137,.001,.23,.12,.19)
  windowLight(b,.02,.174,.23,.073,.07)
  threshold(b,-.097,.297,.075,.09,.151)
  for(let i=0;i<7;i++){
    const h=.04*(i+1),z=.237-i*.054
    block(b,.201,h/2,z,.12,h,.054,'#deb78b')
  }
  block(b,.142,.317,-.143,.159,.039,.141,'sand')
  block(b,-.23,.321,.174,.052,.071,.082,'clay')
  block(b,-.063,.322,.195,.283,.071,.037,'clay')
}
function laneSeat(b){
  // Pierced wooden screen shades the projecting public bench; all its diamonds are real openings.
  for(const x of [-.199,.197]){
    wall(b,x,-.063,.063,.087,.424,'clay')
    block(b,x,.434,-.061,.076,.027,.105,'sand')
    wall(b,x,.058,.062,.139,.169,'sand')
  }
  block(b,0,.162,.046,.414,.043,.196,'wood')
  block(b,0,.187,.048,.366,.021,.17,'sea')
  const left=-.168,right=.166,base=.201,top=.401
  for(const [a,c] of [[[left,base],[right,base]],[[left,top],[right,top]],[[left,base],[left,top]],[[right,base],[right,top]]])
    beam(b,[...a,-.061],[...c,-.061],.012,'rind',5)
  for(const direction of [-1,1])for(const offset of [-.15,-.05,.05,.15,.25]){
    const start=direction<0?-offset:offset
    const point=t=>[start+direction*t,base+t,-.061]
    const t1=Math.max(0,Math.min((left-start)/direction,(right-start)/direction))
    const t2=Math.min(top-base,Math.max((left-start)/direction,(right-start)/direction))
    if(t2>t1+.01)beam(b,point(t1),point(t2),.007,'end',5)
  }
  block(b,0,.426,-.006,.466,.035,.236,'rind')
  block(b,0,.446,-.012,.479,.021,.226,'sand')
}
export const inlandRecipes=[
  ['turf-door-dugout','White Reach','structure','housing winter shelter turf dugout snow timber portal',dugout],
  ['high-gable-loft','White Reach','structure','housing loft gable ladder piers elevated',highGableLoft],
  ['whaleback-hearth-hall','White Reach','structure','housing communal hall bowed roof ribs smoke louvre',whalebackHall],
  ['snowbridge-tenements','White Reach','structure','housing dense tenements paired enclosed homes footbridge',snowbridgeHomes],
  ['snowshoe-porch','White Reach','prop','housing streetscape snowshoe porch winter entry',snowshoePorch],
  ['sunclay-cone-home','Ochre March','structure','housing clay conical dome cottage portal',coneHome],
  ['split-windcatcher-house','Ochre March','structure','housing windcatcher split tower terrace court',windcatcherHome],
  ['shaded-family-court','Ochre March','structure','housing family compound courtyard colonnade basin',familyCourt],
  ['stairlane-terrace','Ochre March','structure','housing stepped apartments terrace external stair lane',stairlaneTerrace],
  ['lattice-lane-seat','Ochre March','prop','housing streetscape lattice shaded public seat screen',laneSeat]
]

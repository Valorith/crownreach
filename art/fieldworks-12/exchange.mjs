// Crownreach original buyers and seasonal exchanges. Coordinates are Y-up; faces look towards +Z.
const rod=(b,a,c,r,mat,tip=r,n=7)=>b.rod(a,c,r,mat,tip,n)
const post=(b,x,z,y,h,r,mat)=>rod(b,[x,y,z],[x,y+h,z],r,mat)
const prism=(b,outline,z0,z1,mat)=>b.hull([z0,z1].map(z=>outline.map(([x,y])=>[x,y,z])),mat)
function bevelBoard(b,x,y,z,w,h,d,mat){
  const l=x-w/2,r=x+w/2,lo=y-h/2,hi=y+h/2,v=Math.min(w,h)*.15
  prism(b,[[l+v,lo],[r-v,lo],[r,lo+v],[r,hi-v],[r-v,hi],[l+v,hi],[l,hi-v],[l,lo+v]],z-d/2,z+d/2,mat)
}
function oval(b,x,y,z,rx,ry,rz,mat){
  const radii=[.12,.78,1,.78,.12],depths=[-1,-.65,0,.65,1]
  b.hull(radii.map((r,j)=>Array.from({length:8},(_,i)=>{
    const a=i*Math.PI/4
    return [x+r*rx*Math.cos(a),y+r*ry*Math.sin(a),z+depths[j]*rz]
  })),mat)
}
function merchant(b,{x=0,z=0,coat='sea',skin='skin',stance=.071,hat='cap'}={}){
  for(const s of [-1,1]){
    rod(b,[x+s*stance,.04,z],[x+s*.047,.258,z-.021],.034,'slate',.05)
    oval(b,x+s*stance,.037,z+.023,.048,.037,.074,'rind')
  }
  b.pot([x,.195,z-.01],[[0,0],[.121,.008],[.111,.069],[.09,.138],[.107,.202],[.069,.223],[0,.223]],coat,8)
  oval(b,x,.474,z,.071,.084,.064,skin)
  oval(b,x,.466,z+.061,.015,.018,.016,skin)
  for(const dx of [-.027,.027])oval(b,x+dx,.484,z+.059,.007,.009,.005,'ink')
  const profile=hat==='brim'?[[.102,0],[.117,.011],[.076,.023],[.06,.070],[0,.077]]:
    [[.076,0],[.084,.02],[.069,.049],[.034,.065],[0,.065]]
  b.pot([x,.518,z],profile,hat==='brim'?'ochre':'deep',9)
}
function arm(b,a,e,h,color,skin='skin'){
  rod(b,a,e,.035,color,.029);rod(b,e,h,.03,color,.022);oval(b,...h,.028,.025,.028,skin)
}
// A pearl-button buyer wears a shell on a ribbon and carries one large fluted half-shell.
function shellBuyer(b){
  merchant(b,{coat:'deep',skin:'sand'})
  rod(b,[-.057,.405,.052],[-.002,.31,.102],.008,'flax')
  rod(b,[.055,.405,.052],[-.002,.31,.102],.008,'flax')
  oval(b,-.002,.303,.101,.021,.023,.009,'snow')
  const shell=[[-.128,.260],[-.229,.337],[-.230,.381],[-.194,.419],[-.137,.436],[-.077,.419],[-.044,.380],[-.058,.327]]
  prism(b,shell,.058,.08,'#b1897e')
  prism(b,shell.map(([x,y])=>[-.131+(x+.131)*.87,.347+(y-.347)*.88]),.08,.087,'#edcfc2')
  for(const [x,y] of [[-.209,.381],[-.177,.409],[-.131,.421],[-.087,.401]])
    rod(b,[-.128,.28,.087],[x,y,.09],.003,'#bda79a')
  oval(b,-.133,.319,.097,.028,.027,.019,'snow')
  arm(b,[-.089,.384,-.009],[-.154,.302,-.002],[-.141,.28,.077],'deep','sand')
  arm(b,[.094,.38,.006],[.117,.28,.014],[.07,.26,.078],'deep','sand')
}
function woolStapler(b){
  merchant(b,{coat:'brick',hat:'brim',stance:.10})
  // One long fleece rolls over the arm as three broad scalloped locks.
  const fleece=[[-.202,.195],[-.134,.168],[-.097,.182],[-.073,.156],[-.027,.178],[.007,.238],[.045,.245],[.055,.349],[.014,.401],[-.052,.420],[-.13,.408],[-.178,.366]]
  prism(b,fleece,.046,.14,'flax')
  for(const [x,y] of [[-.125,.36],[-.069,.376],[-.018,.339],[-.116,.29]])
    oval(b,x,y,.137,.048,.036,.015,'#e1cbac')
  arm(b,[-.085,.38,-.014],[-.142,.30,.013],[-.147,.285,.101],'brick')
  arm(b,[.09,.383,0],[.14,.314,.065],[.046,.309,.13],'brick')
  b.pot([.194,0,.045],[[0,0],[.064,.015],[.082,.081],[.066,.113],[0,.117]],'rind',8)
}
function waxFactor(b){
  merchant(b,{x:-.025,coat:'sand',hat:'brim'})
  // Dark veil under a broad hood, cut with two horizontal rush hoops.
  b.pot([-.025,.41,.001],[[.081,0],[.086,.054],[.082,.106],[0,.108]],'slate',8)
  for(const y of [.426,.506])b.pot([-.025,y,.001],[[.083,0],[.089,.005],[.087,.014]],'end',8)
  const hex=(x,y,r)=>Array.from({length:6},(_,i)=>[x+r*Math.cos(i*Math.PI/3),y+r*Math.sin(i*Math.PI/3)])
  prism(b,[[.018,.212],[.196,.215],[.221,.337],[.15,.418],[.047,.389]],.088,.111,'ochre')
  for(const [x,y] of [[.078,.293],[.141,.292],[.109,.348],[.173,.347]])
    prism(b,hex(x,y,.031),.111,.115,'#e9bd69')
  arm(b,[-.111,.374,0],[-.12,.271,.052],[.02,.252,.100],'sand')
  arm(b,[.071,.369,0],[.129,.261,.023],[.19,.251,.102],'sand')
}
function saplingBuyer(b){
  // Kneeling buyer with a tall forked sapling, a rootball and a folded order ribbon.
  oval(b,-.132,.052,.017,.104,.05,.074,'slate')
  oval(b,.067,.062,-.036,.078,.054,.08,'slate')
  b.pot([-.043,.076,-.038],[[0,0],[.133,.012],[.097,.093],[.099,.163],[.066,.197],[0,.199]],'kelp',8)
  oval(b,-.038,.339,-.017,.071,.084,.062,'skin')
  for(const dx of [-.027,.027])oval(b,-.038+dx,.350,.041,.007,.009,.005,'ink')
  b.pot([-.038,.378,-.02],[[.103,0],[.111,.011],[.072,.024],[.044,.063],[0,.07]],'ochre',9)
  oval(b,.137,.119,.099,.088,.09,.083,'rind')
  rod(b,[.137,.159,.095],[.161,.605,.112],.016,'wood',.007)
  for(const [x,y,z] of [[.061,.47,.112],[.224,.505,.091],[.109,.574,.14],[.164,.661,.109]]){
    rod(b,[.151,y-.096,.107],[x,y,z],.009,'wood',.003)
    oval(b,x,y,z,.056,.026,.027,'leaf')
  }
  arm(b,[.042,.236,-.018],[.108,.215,.033],[.142,.291,.097],'kelp')
  arm(b,[-.131,.233,-.011],[-.11,.141,.055],[.065,.13,.107],'kelp')
  rod(b,[.1,.252,.106],[.168,.239,.11],.008,'flax')
}
function crescentSteps(b){
  // Rising fan of auction benches, each level sharing the same open entrance.
  for(const [inside,outside,h,ink] of [[.245,.356,.086,'sand'],[.359,.463,.17,'clay'],[.466,.568,.252,'sand']]){
    for(let i=0;i<8;i++){
      const a=-.13*Math.PI+i*.16*Math.PI,c=a+.158*Math.PI
      const xy=(r,t,y)=>[r*Math.cos(t),y,-r*Math.sin(t)]
      const face=t=>[xy(inside,t,0),xy(outside,t,0),xy(outside,t,h-.014),xy(outside-.012,t,h),xy(inside,t,h)]
      b.hull([face(c),face(a)],ink)
    }
  }
  b.pot([0,0,-.075],[[0,0],[.12,0],[.12,.044],[.1,.061],[0,.061]],'slate',9)
}
function droversRing(b){
  // Low oval sale ring with a wide unrailed mouth and a drover's spur-shaped gateway.
  const angles=[.86,1.69,2.5,3.32,4.14,4.96,5.76]
  const pts=angles.map(a=>[.48*Math.cos(a),.257*Math.sin(a)])
  for(let i=0;i<pts.length;i++){
    const [x,z]=pts[i],entrance=i===0||i===pts.length-1
    b.pot([x,0,z],[[0,0],[.058,0],[.065,.063],[.041,.096],[0,.096]],'slate',6)
    post(b,x,z,.064,entrance?.306:.203,.027,'wood')
    if(i===0)continue
    for(const y of [.143,.234])rod(b,[pts[i-1][0],y,pts[i-1][1]],[x,y,z],.019,'end')
  }
  const [x,z]=pts[0];rod(b,[x,.349,z],[x+.055,.414,z],.022,'wood',.013)
  rod(b,[x,.349,z],[x-.04,.404,z],.018,'wood',.011)
}
function shadeBourse(b){
  // Unequal masonry piers tension a triangular shade above two facing stone benches.
  const corners=[[-.4,.59,-.162],[.355,.43,-.16],[.025,.52,.262]]
  for(const [x,y,z] of corners){
    b.pot([x,0,z],[[0,0],[.075,0],[.057,.082],[.033,y-.042],[.022,y],[0,y]],'clay',6)
  }
  const center=[-.01,.399,-.023]
  function panel(a,c,mat){
    const outline=[a,c,center]
    b.hull([0,.013].map(d=>outline.map(([x,y,z])=>[x,y+d,z])),mat)
  }
  panel(corners[1],corners[0],'flax');panel(corners[2],corners[1],'ochre');panel(corners[0],corners[2],'sand')
  for(const x of [-.181,.17])bevelBoard(b,x,.063,-.034,.121,.126,.257,'sand')
}
function trumpetRostrum(b){
  for(const [z,h] of [[.224,.055],[.14,.11],[.045,.165],[-.092,.229]])
    bevelBoard(b,-.049,h/2,z,.387,h,.117,'wood')
  bevelBoard(b,-.05,.233,-.139,.48,.043,.26,'end')
  post(b,.091,-.136,.25,.294,.022,'slate')
  // Exaggerated open speaking trumpet with a visible bell throat.
  rod(b,[.092,.51,-.147],[-.003,.518,-.133],.023,'brass')
  rod(b,[-.003,.518,-.133],[-.149,.578,-.086],.024,'brass',.044)
  const mouth=[-.245,.647,-.034]
  rod(b,[-.149,.578,-.086],mouth,.044,'ochre',.097,10)
  rod(b,mouth,[-.25,.651,-.031],.079,'rind',.079,10)
  rod(b,[-.251,.653,-.030],[-.254,.655,-.028],.042,'tar',.04,9)
}
function bidClock(b){
  // Standalone descending-price auction dial with a broad pointer and a suspended bob.
  bevelBoard(b,0,.045,0,.25,.09,.202,'wood')
  for(const x of [-.081,.081])post(b,x,0,.07,.391,.024,'deep')
  rod(b,[0,.382,.054],[.039,.216,.072],.008,'brass')
  oval(b,.039,.208,.072,.034,.039,.016,'ochre')
  rod(b,[0,.484,-.067],[0,.484,.045],.166,'sea',.166,12)
  rod(b,[0,.484,.045],[0,.484,.051],.142,'flax',.142,12)
  for(let i=0;i<8;i++){
    const a=(i*34-35)*Math.PI/180
    rod(b,[.111*Math.cos(a),.484+.111*Math.sin(a),.054],[.128*Math.cos(a),.484+.128*Math.sin(a),.056],.006,'rind',.006,5)
  }
  prism(b,[[-.018,.475],[.081,.552],[.012,.496]],.055,.066,'brick')
  rod(b,[0,.485,.058],[0,.485,.070],.015,'brass',.015)
}
function carpetExchange(b){
  // Counter-height camel saddles have been lifted off and turned into negotiating seats.
  const corners=[[-.42,.015,-.216],[.37,.015,-.216],[.405,.015,.197],[-.395,.015,.223]].reverse()
  b.hull([corners,corners.map(([x,y,z])=>[x,y+.012,z])],'brick')
  for(const x of [-.30,.28])bevelBoard(b,x,.030,0,.039,.011,.41,'flax')
  for(const x of [-.34,-.24,-.14,-.04,.06,.16,.26,.34])
    rod(b,[x,.02,.21],[x+.007,.008,.257],.007,'sand',.005,5)
  for(const [x,z,col] of [[-.208,-.069,'deep'],[.173,.05,'ochre']]){
    for(const dz of [-.062,.062])prism(b,[[x-.106,.029],[x-.061,.029],[x-.041,.085],[x+.052,.085],[x+.077,.029],[x+.116,.029],[x+.098,.143],[x-.081,.143]],z+dz-.013,z+dz+.013,'wood')
    oval(b,x,.143,z,.108,.036,.089,col)
    post(b,x-.085,z,.118,.083,.014,'end')
  }
}
function runnerBourse(b){
  // A winter hire exchange unfolds from twin runners into facing benches around a brazier.
  for(const z of [-.161,.161]){
    prism(b,[[-.426,.068],[-.376,.019],[.301,.005],[.38,.027],[.437,.098],[.416,.113],[.365,.065],[.304,.049],[-.361,.057],[-.412,.088]],z-.015,z+.015,'slate')
    for(const x of [-.271,.258])post(b,x,z,.052,.108,.022,'wood')
    bevelBoard(b,0,.16,z,.689,.034,.09,'end')
  }
  for(const x of [-.267,.25])rod(b,[x,.105,-.169],[x,.105,.17],.018,'wood')
  b.pot([-.012,.004,-.007],[[0,0],[.078,0],[.053,.03],[.049,.09],[.088,.128],[.096,.159],[.076,.16],[.05,.125],[0,.121]],'tar',8)
  oval(b,-.013,.131,0,.044,.017,.037,'brick')
  for(const z of [-.165,.169])rod(b,[.292,.162,z],[.271,.317,z],.018,'wood')
  bevelBoard(b,.281,.311,.003,.035,.076,.413,'sea')
}
function trystTree(b){
  // Bidding ribbons tied to a living bough identify a seasonal orchard meeting place.
  rod(b,[.023,0,-.042],[0,.291,-.057],.084,'wood',.051)
  for(const [x,y,z] of [[-.206,.462,-.061],[.181,.426,-.005],[.012,.528,-.10]]){
    rod(b,[0,.245,-.053],[x,y,z],.047,'wood',.02)
    oval(b,x,y+.065,z,.169,.109,.132,'kelp')
    oval(b,x-.017,y+.131,z-.023,.122,.066,.087,'leaf')
  }
  for(const [x,y,ink] of [[-.19,.446,'flax'],[-.069,.417,'sea'],[.135,.391,'brick']]){
    const strip=[[x-.018,y],[x-.025,y-.082],[x+.001,y-.109],[x+.015,y-.064],[x+.014,y]]
    prism(b,strip,.011,.02,ink)
  }
  const points=[[-.193,.106],[-.14,.188],[.139,.186],[.202,.098]]
  for(let i=1;i<points.length;i++){
    const [x1,z1]=points[i-1],[x2,z2]=points[i]
    rod(b,[x1,.086,z1],[x2,.086,z2],.037,'end')
    post(b,x1,z1,.008,.068,.018,'wood')
  }
  post(b,.202,.098,.008,.068,.018,'wood')
}
function sandglass(b){
  for(const y of [.0,.428])b.pot([0,y,0],[[0,0],[.146,0],[.16,.015],[.152,.035],[0,.035]],'wood',8)
  for(const a of [.51,2.61,4.69]){
    const x=.129*Math.cos(a),z=.129*Math.sin(a)
    post(b,x,z,.032,.399,.014,'brass')
  }
  b.pot([0,.035,0],[[0,0],[.097,.004],[.104,.055],[.083,.111],[.03,.174],[.016,.194],[.036,.211],[.096,.29],[.106,.347],[.09,.39],[0,.392]],'ice',10)
  // A single matte cutaway keeps the upper sand and lower pile clear at miniature size.
  prism(b,[[-.065,.358],[.064,.358],[.026,.304],[.004,.256],[-.006,.253],[-.033,.307]],.080,.084,'ochre')
  prism(b,[[-.078,.080],[.081,.080],[.046,.099],[.001,.139],[-.047,.102]],.08,.084,'sand')
  rod(b,[0,.131,.084],[0,.246,.039],.004,'ochre')
}
export const exchangeRecipes=[
  ['shell-button-buyer','Tern March','unit','buyer shell button pearl broker coastal',shellBuyer],
  ['upland-wool-stapler','White Reach','unit','buyer wool fleece stapler upland',woolStapler],
  ['wax-comb-factor','Rainward Weald','unit','buyer beeswax comb factor bee veil',waxFactor],
  ['sapling-commissioner','Rainward Weald','unit','buyer sapling orchard nursery commissioner',saplingBuyer],
  ['crescent-bid-steps','Ochre March','structure','auction venue crescent sandstone terraces bidders',crescentSteps],
  ['drovers-parley-ring','Tern March','structure','drover livestock exchange cattle parley ring',droversRing],
  ['shade-sail-bourse','Ochre March','structure','exchange triangular shade sail stone bourse',shadeBourse],
  ['trumpet-rostrum','Tern March','structure','auction rostrum speaking trumpet bidding steps',trumpetRostrum],
  ['descending-bid-clock','Tern March','prop','auction descending bid clock dial pointer',bidClock],
  ['caravan-carpet-exchange','Ochre March','prop','exchange caravan carpet saddle seats negotiation',carpetExchange],
  ['runner-bourse','White Reach','structure','exchange runner sleigh winter hire brazier',runnerBourse],
  ['orchard-tryst-tree','Rainward Weald','structure','exchange seasonal orchard tree ribbon meeting',trystTree],
  ['lot-sandglass','White Reach','prop','auction lot sandglass interval bidding close',sandglass]
]

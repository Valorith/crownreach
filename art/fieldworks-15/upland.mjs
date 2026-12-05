// Fieldworks original regional public services. Coordinates use a Y-up parcel with +Z towards the visitor.
const box=(b,x,y,z,w,h,d,ink)=>b.box([x,y,z],[w,h,d],ink,[0,0,0],0)
const side=(b,xy,back,front,ink)=>b.hull([back,front].map(z=>xy.map(([x,y])=>[x,y,z])),ink)
const pole=(b,a,c,r,ink,n=6,tip=r)=>b.rod(a,c,r,ink,tip,n)
const disk=(b,x,y,z,r,h,ink,n=9)=>b.pot([x,y,z],[[0,0],[r,0],[r,h],[0,h]],ink,n)
function bedBox(b,x,z,w,h,d,ink){
  const l=x-w/2,r=x+w/2,k=Math.min(.022,w*.12,h*.12)
  side(b,[[l,0],[r,0],[r,h-k],[r-k,h],[l+k,h],[l,h-k]],z-d/2,z+d/2,ink)
}
function rescueLitter(b){
  // Shelter backboard carries an open rescue litter; runners and folded blanket remain visible in profile.
  box(b,-.195,.031,-.121,.112,.061,.103,'slate')
  box(b,.172,.031,-.121,.112,.061,.103,'slate')
  for(const x of [-.195,.172])box(b,x,.226,-.12,.037,.357,.043,'wood')
  side(b,[[-.27,.358],[.246,.358],[.236,.407],[-.229,.449]],-.17,-.068,'deep')
  side(b,[[-.252,.405],[.236,.382],[.216,.422],[-.22,.469]],-.162,-.07,'snow')
  box(b,-.003,.302,-.127,.37,.089,.028,'end')
  for(const x of [-.217,.191])pole(b,[x,.171,-.117],[x,.168,.076],.016,'wood')
  for(const z of [-.025,.086]){
    pole(b,[-.293,.184,z],[.299,.184,z],.014,'wood')
    const runner=[[-.243,.136],[-.211,.112],[.196,.113],[.236,.146],[.225,.152],[.190,.129],[-.205,.13],[-.234,.148]]
    side(b,runner,z-.008,z+.008,'slate')
    for(const x of [-.143,.147])box(b,x,.152,z,.024,.047,.019,'end')
  }
  b.hull([-.026,.086].map(z=>[[-.224,.179,z],[-.139,.16,z],[.137,.163,z],[.226,.19,z],[.225,.202,z],[.13,.175,z],[-.141,.174,z],[-.224,.192,z]]),'flax')
  box(b,.106,.188,.03,.122,.025,.118,'brick')
  box(b,.127,.202,.03,.023,.005,.121,'sand')
  pole(b,[.169,.35,-.129],[.172,.564,-.125],.009,'wood')
  side(b,[[.174,.499],[.24,.511],[.234,.469],[.274,.497],[.263,.539],[.174,.552]],-.133,-.118,'brick')
}
function streetPlough(b){
  // Two curved wings meet at a forward point. The narrow iron shoe outlines the V in the snow.
  function wing(s,ink){
    // Three positive-Z sections. Both wings have front and rear faces with consistent winding.
    const section=(x,z,y,flare)=>[[x-.012,.029,z],[x+.012,.029,z],[x+flare+.012,y,z],[x+flare-.012,y,z]]
    b.hull([section(s*.278,-.104,.254,s*.021),section(s*.142,.045,.218,s*.011),section(0,.185,.171,0)],ink)
  }
  wing(-1,'end');wing(1,'wood')
  for(const s of [-1,1]){
    pole(b,[s*.279,.043,-.104],[0,.031,.185],.014,'slate')
    pole(b,[s*.298,.251,-.104],[0,.17,.185],.012,'rind')
    pole(b,[s*.145,.111,-.015],[s*.126,.328,-.315],.018,'wood')
    pole(b,[s*.103,.01,.036],[s*.104,.018,-.248],.018,'slate')
    pole(b,[s*.103,.018,-.117],[s*.126,.145,-.085],.015,'wood')
  }
  pole(b,[-.165,.328,-.315],[.168,.328,-.315],.022,'end')
  pole(b,[-.207,.144,-.092],[.207,.144,-.092],.018,'wood')
}
function boundaryRelief(b){
  for(const x of [-.158,.158])side(b,[[x-.044,0],[x+.047,0],[x+.036,.152],[x-.034,.152]],-.112,.11,'slate')
  box(b,0,.145,0,.46,.033,.302,'wood')
  const frame=(x,z,w,h,d,ink)=>box(b,x,h/2+.158,z,w,h,d,ink)
  frame(0,0,.423,.024,.267,'ice')
  const contour=(pts,h,ink)=>b.hull([0,h].map(d=>pts.map(([x,z])=>[x,.18+d,z]).reverse()),ink)
  contour([[-.194,-.114],[-.074,-.119],[-.009,-.09],[.079,-.106],[.165,-.064],[.114,-.013],[.047,.006],[-.018,.088],[-.096,.111],[-.138,.069],[-.195,.049]],.022,'mint')
  contour([[-.178,-.093],[-.041,-.088],[.025,-.06],[.002,.009],[-.072,.062],[-.126,.041]],.043,'kelp')
  contour([[-.152,-.079],[-.078,-.067],[-.065,-.03],[-.11,-.006],[-.146,-.023]],.067,'snow')
  for(const [x,z] of [[-.147,.07],[.031,-.033],[.131,-.081]]){
    disk(b,x,.204,z,.012,.055,'wood',6)
    side(b,[[x,.241],[x+.047,.257],[x,.271]],z-.004,z+.004,'brick')
  }
  for(const x of [-.219,.219])frame(x,0,.024,.035,.303,'end')
  for(const z of [-.14,.14])frame(0,z,.455,.035,.018,'end')
}
function reliefStove(b){
  const x=-.041,z=-.036
  disk(b,x,0,z,.142,.026,'slate',8)
  for(const dx of [-.067,.067])for(const dz of [-.059,.059])box(b,x+dx,.052,z+dz,.028,.061,.029,'tar')
  b.pot([x,.073,z],[[0,0],[.117,0],[.129,.021],[.103,.095],[.10,.225],[.121,.248],[.115,.269],[.071,.287],[0,.287]],'deep',8)
  box(b,x,.18,.076,.109,.111,.019,'slate')
  side(b,[[x-.041,.149],[x+.041,.149],[x+.035,.209],[x,.231],[x-.036,.206]],.086,.092,'tar')
  side(b,[[x-.025,.15],[x+.022,.152],[x+.025,.173],[x+.01,.195],[x+.002,.177],[x-.019,.205],[x-.022,.179]],.092,.095,'clay')
  pole(b,[x,.34,z],[x,.443,z],.027,'slate',8)
  pole(b,[x,.437,z],[x-.082,.474,z-.009],.027,'slate',8)
  pole(b,[x-.081,.47,z-.009],[x-.081,.592,z-.009],.027,'slate',8)
  b.pot([x-.081,.59,z-.009],[[.04,0],[.046,.009],[.016,.034],[0,.035]],'slate',8)
  for(const [bx,bz,w,d] of [[.183,-.044,.08,.294],[-.074,.154,.26,.076]]){
    box(b,bx,.097,bz,w,.028,d,'end')
    for(const s of [-1,1])box(b,bx+s*w*.34,.05,bz+s*d*.32,.028,.084,.024,'wood')
  }
}
function roundtable(b){
  const radius=.217
  b.pot([0,0,-.017],[[0,0],[.101,0],[.108,.027],[.054,.062],[.045,.131],[.084,.155],[0,.155]],'slate',8)
  disk(b,0,.15,-.017,radius,.039,'wood',10)
  disk(b,0,.189,-.017,.175,.008,'end',10)
  // Meeting seats look towards the table; an unobstructed gap faces the lane.
  for(const a of [-.1,.88,2.37,3.38,4.51]){
    const x=.286*Math.cos(a),z=-.017+.286*Math.sin(a)
    disk(b,x,0,z,.042,.017,'slate',6);disk(b,x,.017,z,.027,.076,'wood',6);disk(b,x,.091,z,.064,.026,'end',7)
    const tx=.037*Math.sin(a),tz=-.037*Math.cos(a),bx=x+.036*Math.cos(a),bz=z+.036*Math.sin(a)
    for(const s of [-1,1])pole(b,[bx+s*tx,.103,bz+s*tz],[bx+s*tx,.183,bz+s*tz],.008,'wood')
    pole(b,[bx+tx,.18,bz+tz],[bx-tx,.18,bz-tz],.015,'wood')
  }
  box(b,-.047,.203,-.024,.093,.009,.061,'flax')
  disk(b,.061,.201,.029,.022,.024,'sea',7)
}
function hearingDais(b){
  // An open public hearing: magistrate seat on a dais and two separate standing witness rails.
  box(b,-.04,.041,-.11,.431,.079,.223,'sand')
  box(b,-.04,.018,.029,.315,.036,.069,'clay')
  box(b,-.028,.127,-.11,.152,.042,.114,'rind')
  for(const x of [-.085,.034])for(const z of [-.149,-.073])box(b,x,.095,z,.022,.04,.021,'wood')
  side(b,[[-.121,.141],[.066,.141],[.058,.298],[-.026,.353],[-.113,.302]],-.173,-.143,'wood')
  side(b,[[-.081,.207],[.025,.207],[.019,.280],[-.027,.309],[-.078,.28]],-.143,-.136,'deep')
  for(const [x,z,s] of [[-.162,.126,-1],[.133,.11,1]]){
    const dx=s*.052
    for(const [ax,az] of [[x,z+.062],[x,z-.053],[x+dx,z-.073]])disk(b,ax,0,az,.017,.157,'wood',6)
    pole(b,[x,.155,z+.066],[x,.155,z-.059],.013,'end')
    pole(b,[x,.155,z-.059],[x+dx,.155,z-.073],.013,'end')
    box(b,x-dx,.011,z,.088,.021,.091,'sand')
  }
}
function deedArchive(b){
  // Horizontal rolled deeds sit inside separate square pigeonholes, with a covered reading ledge.
  for(const x of [-.203,.204])bedBox(b,x,-.013,.035,.403,.195,'wood')
  box(b,0,.205,-.105,.404,.39,.024,'rind')
  for(const y of [.033,.148,.258,.386])box(b,0,y,-.006,.394,.022,.187,'end')
  for(const x of [-.074,.064])box(b,x,.207,-.006,.018,.351,.177,'wood')
  for(const [x,y,d] of [[-.134,.085,.107],[-.016,.092,.087],[.131,.086,.111],[-.14,.197,.095],[.121,.197,.10],[-.009,.31,.11],[.129,.303,.088]]){
    pole(b,[x,y,-.059],[x,y,d],.028,'flax',8)
    pole(b,[x,y,d],[x,y,d+.005],.012,'end',7)
  }
  side(b,[[-.248,.391],[.248,.391],[.228,.421],[.013,.463],[-.23,.426]],-.146,.139,'clay')
  box(b,0,.14,.13,.375,.017,.086,'wood')
  for(const x of [-.152,.147])pole(b,[x,.083,.071],[x,.132,.167],.009,'wood')
  box(b,-.066,.155,.127,.107,.009,.06,'flax')
}
function ashLatrine(b){
  // The dogleg entry is open, with a service hatch at the back and a separate ventilating stack.
  bedBox(b,0,-.045,.36,.044,.298,'slate')
  box(b,-.15,.215,-.045,.058,.344,.252,'clay')
  box(b,.011,.215,-.153,.283,.343,.039,'clay')
  box(b,.16,.214,-.025,.044,.339,.255,'clay')
  box(b,-.012,.206,.061,.12,.318,.042,'sand')
  side(b,[[-.201,.375],[.201,.375],[.192,.406],[-.181,.436]],-.199,.123,'sand')
  box(b,-.132,.138,.169,.04,.276,.143,'sand')
  box(b,-.043,.136,.225,.211,.271,.041,'sand')
  box(b,-.043,.278,.225,.222,.021,.053,'clay')
  box(b,.076,.103,-.172,.088,.099,.013,'wood')
  disk(b,.085,.387,-.10,.031,.141,'rind',7)
  b.pot([.085,.522,-.10],[[.046,0],[.048,.008],[.022,.031],[0,.034]],'clay',7)
  box(b,.106,.015,.165,.108,.028,.102,'slate')
}
function geometrySchool(b){
  for(const x of [-.139,.139]){
    pole(b,[x-.014,0,-.033],[x,.326,-.111],.014,'wood')
    pole(b,[x+.018,0,-.178],[x,.313,-.11],.012,'wood')
  }
  box(b,0,.267,-.099,.361,.211,.028,'end')
  box(b,0,.269,-.078,.328,.175,.012,'slate')
  const line=(x,y,xx,yy)=>pole(b,[x,y,-.066],[xx,yy,-.066],.004,'snow',5)
  line(-.113,.22,-.113,.314);line(-.113,.314,-.039,.22);line(-.039,.22,-.113,.22)
  const n=10;for(let i=0;i<n;i++){const a=i*2*Math.PI/n,c=(i+1)*2*Math.PI/n;line(.071+.045*Math.cos(a),.264+.045*Math.sin(a),.071+.045*Math.cos(c),.264+.045*Math.sin(c))}
  box(b,0,.157,-.069,.362,.019,.049,'wood')
  for(const [x,z] of [[-.104,.087],[.128,.161]]){
    box(b,x,.074,z,.157,.022,.08,'end');for(const dx of [-.054,.054])box(b,x+dx,.033,z,.02,.064,.061,'wood')
    box(b,x,.1,z-.047,.153,.018,.036,'sand')
  }
}
function waterClock(b){
  // Water-allotment timepiece. Three basins descend to a stone foot; no running water is implied.
  const bays=[[-.121,-.07,.331,.079],[-.02,.034,.187,.074],[.099,.122,.054,.097]]
  for(const [x,z,h,r] of bays){
    b.pot([x,0,z],[[.062,0],[.064,.022],[.046,.04],[.041,h],[0,h]],'sand',8)
    b.pot([x,h,z],[[0,0],[r*.55,0],[r*.91,.025],[r,.054],[r*.84,.057],[r*.68,.036],[0,.032]],'sea',10)
    if(h>.1)pole(b,[x+r*.65,h+.039,z+r*.24],[x+r*1.1,h+.034,z+r*.59],.011,'sea')
  }
  const x=.081,z=-.13
  bedBox(b,x,z,.081,.426,.061,'clay')
  for(let i=0;i<5;i++)box(b,x-.009,.181+i*.042,z+.032,.042-i*.003,.008,.005,'flax')
  b.pot([x,.425,z],[[.046,0],[.047,.012],[.016,.036],[0,.038]],'sand',7)
}
export const uplandRecipes=[
  ['pass-rescue-litter','White Reach','structure','civic aid rescue litter shelter mountain pass',rescueLitter],
  ['municipal-snowplough','White Reach','vehicle','civic streets winter clearance snow plough',streetPlough],
  ['boundary-map-relief','White Reach','prop','civic survey boundaries relief map public land',boundaryRelief],
  ['hearth-relief-stove','White Reach','prop','civic aid public warming stove benches',reliefStove],
  ['ward-roundtable','White Reach','prop','civic governance assembly ward public meeting seats',roundtable],
  ['witness-hearing-dais','Ochre March','prop','civic justice hearing witness magistrate dais',hearingDais],
  ['deed-scroll-archive','Ochre March','structure','civic records land deeds scroll archive',deedArchive],
  ['ash-vault-latrine','Ochre March','structure','civic sanitation dry latrine ash vault',ashLatrine],
  ['geometry-court-school','Ochre March','prop','civic education slate geometry school benches',geometrySchool],
  ['water-share-clepsydra','Ochre March','prop','civic water allotment basin clepsydra timepiece',waterClock]
]

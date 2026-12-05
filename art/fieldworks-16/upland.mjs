// Fieldworks original civic venues and service crews. Ground is Y=0, figures face +Z.
const box=(b,x,y,z,w,h,d,ink)=>b.box([x,y,z],[w,h,d],ink,[0,0,0],0)
const section=(b,xy,z0,z1,ink)=>b.hull([z0,z1].map(z=>xy.map(([x,y])=>[x,y,z])),ink)
const rod=(b,a,c,r,ink,tip=r,n=6)=>b.rod(a,c,r,ink,tip,n)
const pot=(b,x,y,z,profile,ink,n=8)=>b.pot([x,y,z],profile,ink,n)
function ellipse(b,x,y,z,w,h,d,ink){
  const row=(dz,r)=>Array.from({length:7},(_,i)=>{
    const a=i*Math.PI*2/7
    return [x+Math.cos(a)*w*r,y+Math.sin(a)*h*r,z+dz]
  })
  b.hull([row(-d,.22),row(-d*.62,.8),row(0,1),row(d*.65,.78),row(d,.16)],ink)
}
function hat(b,x,y,z,kind){
  const t=kind==='brim'?[[.089,0],[.112,.01],[.065,.027],[.048,.063],[0,.064]]:[[.071,0],[.082,.019],[.067,.055],[.028,.07],[0,.072]]
  pot(b,x,y,z,t,kind==='brim'?'ochre':'deep')
}
function person(b,{x=0,z=0,coat='sea',skin='skin',hatStyle='cap',legs=[-.059,.063]}={}){
  for(const [i,dx] of legs.entries()){
    const dz=i===0?.028:-.016
    rod(b,[x+dx,.034,z+dz],[x+dx*.67,.218,z-.008],.030,'slate',.040)
    ellipse(b,x+dx,.034,z+dz+.015,.042,.032,.06,'rind')
  }
  pot(b,x,.184,z,[[0,0],[.105,.004],[.115,.033],[.088,.113],[.101,.167],[.065,.202],[0,.204]],coat)
  pot(b,x,.364,z+.002,[[.025,0],[.056,.019],[.066,.061],[.062,.11],[.035,.137],[0,.14]],skin)
  for(const dx of [-.024,.024])box(b,x+dx,.443,z+.059,.009,.009,.008,'ink')
  ellipse(b,x,.423,z+.064,.012,.015,.013,skin)
  if(hatStyle!=='coif')hat(b,x,.468,z,hatStyle)
}
function sleeve(b,a,e,h,col,skin='skin'){
  rod(b,a,e,.033,col,.027);rod(b,e,h,.027,col,.021);ellipse(b,...h,.028,.023,.025,skin)
}
function voteBooth(b){
  box(b,0,.028,-.01,.39,.052,.32,'slate')
  for(const x of [-.158,.158])for(const z of [-.141,.105])box(b,x,.238,z,.029,.385,.03,'wood')
  box(b,0,.254,-.138,.312,.322,.02,'wood')
  box(b,-.156,.239,-.015,.024,.279,.245,'#86a296')
  // A partly gathered privacy curtain leaves the writing shelf and entry visible.
  const ribbon=(x,z,w,h)=>section(b,[[x-w/2,.408-h],[x+w/2,.399-h],[x+w/2,.405],[x-w/2,.411]],z,z+.013,'sea')
  for(const [x,z,w,h] of [[-.124,.103,.071,.252],[-.077,.112,.057,.233],[-.037,.104,.044,.217]])ribbon(x,z,w,h)
  box(b,.039,.231,-.086,.176,.021,.095,'end')
  box(b,.042,.248,-.071,.068,.008,.047,'flax')
  section(b,[[-.216,.417],[.213,.417],[.187,.449],[.025,.509],[-.168,.472]],-.186,.158,'deep')
  section(b,[[-.201,.448],[.185,.442],[.16,.472],[.024,.522],[-.162,.488]],-.174,.145,'snow')
  // Ballot slot set in the box by the exit, with one ivory paper held at the slot.
  box(b,.184,.090,.155,.117,.177,.103,'wood')
  box(b,.184,.185,.155,.13,.021,.11,'end')
  box(b,.184,.197,.156,.069,.006,.012,'tar')
  box(b,.177,.221,.156,.044,.048,.006,'flax')
}
function cairnRanger(b){
  const x=-.041
  person(b,{x,coat:'brick',legs:[-.084,.075]})
  // A striped pass staff and a small stone cairn mark the ranger's civic wayfinding role.
  rod(b,[.108,.006,.102],[.16,.576,.074],.012,'wood',.011)
  for(const y of [.401,.478])rod(b,[.108+.052*y/.576,y,.102-.028*y/.576],[.108+.052*(y+.037)/.576,y+.037,.102-.028*(y+.037)/.576],.014,'snow')
  sleeve(b,[.041,.341,-.011],[.103,.293,.026],[.138,.34,.085],'brick')
  sleeve(b,[-.128,.34,-.004],[-.151,.271,.033],[-.119,.281,.089],'brick')
  box(b,-.078,.24,.10,.085,.062,.048,'rind')
  rod(b,[-.119,.35,.025],[-.056,.25,.117],.009,'flax')
  for(const [x,z,y,r,h,ink] of [[.186,-.093,0,.104,.059,'slate'],[.171,-.086,.055,.079,.057,'ice'],[.185,-.078,.110,.054,.046,'slate'],[.18,-.08,.153,.031,.039,'snow']]){
    pot(b,x,y,z,[[0,0],[r*.82,0],[r,h*.4],[r*.7,h],[0,h]],ink,6)
  }
}
function mootHouse(b){
  // Broad octagonal chamber under a raised clerestory; the front gavel lintel sits above the entry.
  pot(b,0,0,-.032,[[0,0],[.295,0],[.3,.028],[.28,.048],[.28,.229],[0,.23]],'wood',8)
  pot(b,0,.218,-.032,[[.327,0],[.331,.023],[.198,.091],[.152,.098],[0,.098]],'deep',8)
  pot(b,0,.249,-.032,[[.313,0],[.204,.065],[.152,.075],[0,.075]],'snow',8)
  pot(b,0,.312,-.032,[[0,0],[.138,0],[.138,.093],[0,.093]],'rind',8)
  for(const angle of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
    const s=Math.sin(angle),c=Math.cos(angle)
    b.box([.13*s,.361,-.032+.13*c],[.071,.041,.012],'flax',[0,angle,0],0)
  }
  pot(b,0,.399,-.032,[[.169,0],[.176,.018],[.066,.092],[0,.100]],'deep',8)
  pot(b,0,.438,-.032,[[.149,0],[.062,.062],[0,.069]],'snow',8)
  section(b,[[-.068,0],[.069,0],[.069,.136],[.045,.161],[-.047,.161],[-.068,.137]],.232,.266,'rind')
  box(b,0,.174,.257,.193,.029,.061,'end')
  for(const dx of [-.084,.084])box(b,dx,.08,.255,.022,.16,.035,'end')
  box(b,.003,.012,.297,.192,.023,.071,'slate')
}
function fireSledge(b){
  // A mobile water barrel with gravity tap, nesting pails, and a roof ladder strapped alongside.
  for(const x of [-.132,.132]){
    const yz=[[-.28,.022],[.19,.012],[.243,.026],[.287,.082],[.274,.09],[.225,.05],[-.28,.054]]
    b.hull([x-.01,x+.01].map(dx=>yz.map(([z,y])=>[dx,y,z]).reverse()),'slate')
    for(const z of [-.18,.136])box(b,x,.086,z,.029,.076,.035,'wood')
  }
  box(b,0,.133,-.014,.326,.034,.464,'wood')
  const x=-.009,z=-.105
  pot(b,x,.148,z,[[0,0],[.087,0],[.101,.035],[.113,.096],[.108,.165],[.086,.208],[0,.208]],'end',10)
  for(const [y,r] of [[.202,.110],[.291,.112]])pot(b,x,y,z,[[r,0],[r+.003,.006],[r,.018]],'slate',10)
  rod(b,[x,.186,-.006],[x,.190,.045],.014,'brass')
  rod(b,[x,.19,.043],[x,.166,.047],.012,'brass')
  for(const z of [.113,.169])pot(b,.084,.148,z,[[.029,0],[.042,.061],[.041,.066],[.033,.066],[.024,.011],[0,.011]],'brick',7)
  for(const x of [-.18,-.105])rod(b,[x,.152,.214],[x,.514,-.228],.009,'end')
  for(let i=0;i<6;i++)rod(b,[-.183,.177+i*.061,.186-i*.074],[-.102,.177+i*.061,.186-i*.074],.006,'wood')
  rod(b,[.145,.197,.18],[.155,.214,.316],.013,'wood')
}
function midwife(b){
  person(b,{coat:'kelp',skin:'sand',hatStyle:'coif'})
  // A white coif and a wrapped child held in both arms give the responder a compact silhouette.
  pot(b,0,.459,-.011,[[.071,0],[.086,.027],[.077,.064],[.037,.081],[0,.08]],'flax',8)
  section(b,[[-.085,.441],[-.044,.391],[-.014,.376],[-.039,.423],[-.062,.474]],.016,.035,'flax')
  ellipse(b,-.003,.280,.095,.112,.048,.045,'snow')
  ellipse(b,.075,.302,.114,.043,.04,.035,'flax')
  ellipse(b,.08,.305,.143,.023,.023,.010,'skin')
  for(const x of [-.042,-.005])rod(b,[x,.249,.121],[x+.025,.307,.123],.006,'ice')
  sleeve(b,[-.086,.34,-.004],[-.113,.256,.057],[-.061,.263,.122],'kelp','sand')
  sleeve(b,[.084,.34,-.002],[.112,.28,.056],[.083,.27,.119],'kelp','sand')
  section(b,[[.121,0],[.219,0],[.227,.071],[.210,.093],[.145,.093],[.119,.071]],.011,.084,'rind')
  for(const x of [.148,.199])rod(b,[x,.089,.045],[x,.122,.045],.006,'wood')
  rod(b,[.148,.122,.045],[.199,.122,.045],.006,'wood')
}
function councilDivan(b){
  const back=-.14
  box(b,0,.023,-.007,.512,.046,.313,'sand')
  box(b,0,.074,back+.04,.456,.059,.079,'wood')
  box(b,0,.115,back+.04,.458,.03,.081,'sea')
  for(const x of [-.194,.194]){
    box(b,x,.072,.011,.076,.06,.19,'wood');box(b,x,.111,.019,.075,.027,.176,'sea')
    box(b,x,.236,back,.046,.378,.043,'clay')
    rod(b,[x,.309,back],[x,.394,.065],.018,'wood')
  }
  // A scalloped valance over three places facing inward beneath a single broad cantilevered sunshade.
  const width=.296
  for(let i=0;i<5;i++){
    const l=-width+i*width*.4,r=l+width*.4,ink=i%2?'sand':'flax'
    const row=x=>[[x,.443,-.19],[x,.389,.13],[x,.374,.158],[x,.389,.16],[x,.405,.13],[x,.458,-.19]].reverse()
    b.hull([row(l),row(r)],ink)
    section(b,[[l,.390],[l+.012,.369],[(l+r)/2,.351],[r-.012,.369],[r,.39]],.143,.155,ink)
  }
  box(b,0,.393,back,.423,.032,.042,'wood')
  box(b,.012,.012,.181,.271,.022,.073,'clay')
}
function proclamationBalcony(b){
  const facade=[[-.225,0],[.225,0],[.225,.430],[.193,.471],[.163,.481],[.163,.518],[.096,.518],[.096,.477],[-.076,.477],[-.076,.518],[-.145,.518],[-.145,.469],[-.225,.431]]
  section(b,facade,-.077,.058,'clay')
  box(b,-.008,.201,.108,.382,.035,.156,'wood')
  for(const x of [-.144,.127])rod(b,[x,.118,.055],[x,.187,.158],.018,'end')
  for(const x of [-.178,.173]){
    box(b,x,.259,.177,.025,.097,.024,'wood')
    box(b,x,.307,.116,.021,.024,.133,'end')
  }
  box(b,-.002,.307,.179,.365,.026,.026,'end')
  section(b,[[-.095,.307],[.085,.307],[.077,.217],[.045,.178],[-.008,.159],[-.084,.201]],.185,.194,'flax')
  for(let i=0;i<3;i++)box(b,-.006,.279-i*.021,.196,.097-i*.014,.005,.005,'brick')
  section(b,[[-.054,.219],[.057,.219],[.057,.362],[.029,.394],[-.029,.394],[-.054,.362]],.057,.066,'rind')
  box(b,-.001,.405,.069,.137,.026,.046,'sand')
}
function waterKeeper(b){
  person(b,{x:-.082,coat:'deep',skin:'skin',hatStyle:'brim'})
  // Palmwood stop-board lifted on its yoke. Assigned water is portrayed by the dry physical gate only.
  box(b,.127,.072,.044,.167,.137,.031,'wood')
  for(const x of [.058,.195])box(b,x,.078,.064,.018,.127,.012,'end')
  for(const x of [.069,.183])rod(b,[x,.116,.043],[x,.365,.049],.009,'wood')
  rod(b,[.05,.364,.048],[.202,.366,.049],.012,'end')
  for(const y of [.252,.287])box(b,.183,y,.051,.021,.012,.012,'flax')
  sleeve(b,[.002,.339,-.003],[.058,.282,.029],[.093,.359,.055],'deep')
  sleeve(b,[-.165,.337,-.006],[-.187,.277,.025],[-.155,.25,.078],'deep')
  box(b,-.15,.207,.075,.065,.078,.025,'flax')
}
function reliefKitchen(b){
  // Shared raised fire trench and a tipping serving pot. Geometry shows service equipment at rest.
  for(const x of [-.192,.172])box(b,x,.084,-.051,.094,.168,.175,'clay')
  box(b,-.01,.053,-.105,.32,.106,.049,'clay')
  for(const x of [-.124,.105])rod(b,[x,.158,-.153],[x,.158,.059],.012,'slate')
  for(const [x,z,h,r] of [[-.105,-.055,.118,.082],[.083,-.059,.146,.071]]){
    pot(b,x,h,z,[[.035,0],[r*.78,.015],[r,.072],[r*.92,.096],[r*.78,.098],[r*.65,.059],[0,.055]],'slate',9)
    for(const s of [-1,1])rod(b,[x+s*r*.84,h+.067,z],[x+s*(r+.029),h+.069,z],.009,'rind')
  }
  for(const x of [-.228,.21])box(b,x,.25,-.16,.033,.497,.031,'wood')
  rod(b,[-.246,.478,-.16],[.231,.478,-.16],.019,'end')
  rod(b,[.036,.473,-.161],[.048,.31,-.087],.007,'tar')
  ellipse(b,.049,.303,-.082,.021,.029,.014,'brass')
  box(b,-.015,.112,.14,.372,.027,.096,'wood')
  for(const x of [-.14,.117])box(b,x,.053,.14,.024,.106,.044,'wood')
  for(const x of [-.122,-.030,.068])pot(b,x,.128,.14,[[.016,0],[.037,.033],[.037,.039],[.03,.039],[.017,.013],[0,.012]],'sand',7)
}
function sweeper(b){
  person(b,{x:-.052,coat:'clay',hatStyle:'brim',legs:[-.072,.083]})
  rod(b,[-.066,.383,.072],[.151,.142,.116],.012,'wood')
  const outline=[[.139,.152],[.172,.132],[.244,.068],[.256,.022],[.189,.000],[.124,.058],[.120,.097]]
  section(b,outline,.085,.153,'ochre')
  rod(b,[.132,.128,.085],[.158,.103,.157],.008,'deep')
  for(const [a,c] of [[[.142,.077,.155],[.194,.023,.157]],[[.158,.09,.155],[.222,.032,.157]],[[.170,.098,.155],[.243,.049,.155]]])rod(b,a,c,.004,'sand')
  sleeve(b,[-.134,.337,-.004],[-.12,.285,.044],[-.058,.363,.081],'clay')
  sleeve(b,[.033,.333,-.004],[.081,.271,.06],[.040,.268,.094],'clay')
  pot(b,-.203,0,.109,[[.057,0],[.077,.077],[.074,.101],[.063,.101],[.045,.014],[0,.014]],'end',8)
  for(const y of [.042,.073])pot(b,-.203,y,.109,[[.063,0],[.077,.01],[.075,.016]],'wood',8)
}
export const uplandRecipes=[
  ['borough-poll-booth','White Reach','structure','civic government election ballot curtain poll booth',voteBooth],
  ['pass-cairn-ranger','White Reach','unit','civic responder pass ranger cairn staff',cairnRanger],
  ['charter-moot-house','White Reach','structure','civic governance borough chamber charter assembly',mootHouse],
  ['roof-fire-sledge','White Reach','vehicle','civic responder fire tender sledge ladder water',fireSledge],
  ['district-midwife','White Reach','unit','civic responder care district midwife child',midwife],
  ['shade-council-divan','Ochre March','structure','civic government council divan assembly',councilDivan],
  ['proclamation-balcony','Ochre March','structure','civic government notice proclamation balcony',proclamationBalcony],
  ['canal-allotment-keeper','Ochre March','unit','civic responder keeper allotment stopboard water',waterKeeper],
  ['district-relief-kitchen','Ochre March','structure','civic responder relief community kitchen',reliefKitchen],
  ['lane-sweeper','Ochre March','unit','civic responder sanitation street broom lane sweeper',sweeper]
]

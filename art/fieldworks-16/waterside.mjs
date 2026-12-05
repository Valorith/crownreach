// Original waterside civic miniatures. +Z is the approach from the street.
import {SphereGeometry,TorusGeometry} from 'three'

const block=(b,x,y,z,w,h,d,c,rot=[0,0,0])=>b.box([x,y,z],[w,h,d],c,rot,0)
const rod=(b,a,e,r,c,top=r,n=6)=>b.rod(a,e,r,c,top,n)
const post=(b,x,z,y,h,r,c)=>rod(b,[x,y,z],[x,h,z],r,c)
const hoop=(b,p,r,t,c,rot=[0,0,0])=>b.add(new TorusGeometry(r,t,4,12),c,p,rot)
const oval=(b,p,s,c,rot=[0,0,0])=>b.add(new SphereGeometry(1,7,4),c,p,rot,s)
function slab(b,outline,back,front,c){
  b.hull([back,front].map(z=>outline.map(([x,y])=>[x,y,z])),c)
}
function wagon(b){
  for(const z of [-.193,.193]){
    hoop(b,[-.041,.155,z],.143,.012,'rind')
    for(const a of [0,Math.PI/3,2*Math.PI/3])rod(b,[-.041-.138*Math.cos(a),.155-.138*Math.sin(a),z],[-.041+.138*Math.cos(a),.155+.138*Math.sin(a),z],.011,'end')
  }
  rod(b,[-.041,.155,-.208],[-.041,.155,.208],.023,'ink')
  block(b,-.061,.224,0,.444,.06,.313,'rind')
  block(b,-.098,.312,0,.307,.127,.258,'brick')
  b.pot([-.186,.367,0],[[0,0],[.061,0],[.061,.082],[.046,.11],[.027,.13],[0,.13]],'brass',8)
  post(b,.015,0,.362,.548,.032,'sea')
  rod(b,[-.262,.573,0],[.271,.462,0],.019,'wood')
  for(const [x,y] of [[-.252,.57],[.261,.465]])rod(b,[x,y,-.074],[x,y,.074],.015,'rind')
  for(const z of [-.098,.098])rod(b,[.128,.237,z],[.37,.109,z],.018,'wood')
  // The narrow front rest supports the parked cart clear of its hauling handles.
  post(b,.154,0,0,.231,.018,'rind')
  for(const r of [.063,.049])hoop(b,[-.101,.31,.143],r,.008,'ochre')
}
function claimCage(b){
  block(b,0,.041,0,.556,.082,.354,'slate')
  block(b,0,.247,-.136,.485,.354,.031,'sea')
  for(const x of [-.24,.24])for(const z of [-.136,.142])block(b,x,.25,z,.032,.361,.033,'wood')
  for(const x of [-.235,.235])for(const z of [-.055,.037,.116])post(b,x,z,.091,.408,.009,'slate')
  for(const x of [-.162,-.071,.019,.112,.187])post(b,x,.143,.09,.412,.009,'slate')
  block(b,0,.254,.141,.466,.013,.019,'slate')
  block(b,.063,.247,.158,.037,.051,.013,'brass')
  block(b,0,.43,-.004,.555,.032,.373,'rind')
  block(b,.004,.466,-.003,.443,.043,.098,'sand')
  block(b,-.094,.155,-.004,.182,.135,.144,'clay')
  for(const x of [-.151,-.042])block(b,x,.158,.007,.016,.142,.156,'brass')
  b.pot([.099,.082,.005],[[0,0],[.051,0],[.068,.043],[.057,.096],[.024,.117],[.028,.136],[0,.136]],'mint',8)
}
function bathChair(b){
  // Slatted boarding steps sit beside a fixed over-water hoist. A back and armrests identify the seat.
  for(let i=0;i<3;i++){const h=.054+i*.065;block(b,.15,h/2,.204-i*.072,.263,h,.08,'slate')}
  block(b,.127,.106,-.096,.34,.212,.302,'slate')
  block(b,.127,.223,-.096,.356,.024,.317,'end')
  block(b,.153,.446,-.108,.066,.454,.071,'wood')
  block(b,-.044,.677,-.108,.473,.049,.075,'wood')
  rod(b,[.139,.445,-.108],[-.118,.651,-.108],.025,'end')
  rod(b,[.152,.458,-.185],[.152,.458,-.04],.053,'rind',.053,8)
  rod(b,[.153,.459,-.042],[.153,.396,-.033],.013,'brass')
  for(const x of [-.283,-.144])for(const z of [-.137,-.019])rod(b,[-.211,.647,-.108],[x,.275,z],.006,'ochre')
  for(const x of [-.265,-.215,-.165])block(b,x,.197,-.057,.043,.026,.151,'sea')
  block(b,-.215,.26,-.14,.152,.116,.025,'sea')
  for(const x of [-.284,-.144]){post(b,x,-.023,.201,.274,.008,'wood');block(b,x,.275,-.071,.018,.018,.132,'end')}
}
function reunionPost(b){
  block(b,-.118,.039,-.031,.162,.078,.153,'slate')
  block(b,-.118,.336,-.031,.074,.512,.084,'sea')
  for(const y of [.176,.525])block(b,-.118,y,-.031,.083,.031,.093,'flax')
  // The carved tern has a forked tail, swept slate wings, a dark crown and a pointed bill.
  const x=-.119,z=-.031
  oval(b,[x,.627,z],[.069,.065,.148],'snow',[-.14,0,0])
  oval(b,[x,.691,z+.102],[.053,.049,.059],'snow')
  oval(b,[x,.719,z+.106],[.051,.024,.054],'slate')
  rod(b,[x,.69,z+.137],[x,.687,z+.233],.023,'clay',.002,5)
  for(const s of [-1,1]){
    const wing=[0,.018].map(l=>[[x+s*.013,.647+l,z+.047],[x+s*.135,.72+l,z-.005],[x+s*.24,.75+l,z-.122],[x+s*.094,.645+l,z-.077]])
    if(s<0)for(const row of wing)row.reverse()
    b.hull(wing,'slate')
    rod(b,[x+s*.014,.605,z-.09],[x+s*.046,.627,z-.198],.024,'snow',.003)
  }
  block(b,.122,.129,.009,.294,.037,.131,'wood')
  for(const bx of [.021,.22])block(b,bx,.057,.009,.045,.114,.097,'slate')
  block(b,.122,.205,-.051,.294,.066,.022,'end')
}
function rockingDory(b){
  // Twin curved runners ground the toy; the pegs and saddle replace a working boat's fittings.
  const rail=[[-.32,.088],[-.21,.027],[-.056,0],[.064,0],[.22,.035],[.32,.095],[.32,.123],[.207,.068],[.056,.031],[-.049,.031],[-.201,.062],[-.32,.117]]
  for(const z of [-.105,.105])slab(b,rail,z-.015,z+.015,'wood')
  for(const x of [-.15,.151])block(b,x,.101,0,.038,.13,.235,'end')
  const shell=z=>[[-.318,.28,z],[-.21,.155,z],[-.057,.133,z],[.183,.166,z],[.302,.301,z],[.11,.242,z],[-.134,.225,z]]
  b.hull([shell(-.1),shell(.1)],'sea')
  block(b,-.045,.25,0,.132,.039,.235,'clay')
  post(b,.157,0,.245,.355,.022,'wood')
  rod(b,[.157,.352,-.094],[.157,.352,.093],.018,'brass')
  for(const x of [-.227,.205])block(b,x,.217,.104,.017,.06,.015,'flax',[0,0,.28])
}
function refugePlatform(b){
  // A high dry deck with a clear landing, a half-width wind hood, and broad steps.
  for(const x of [-.25,.23])for(const z of [-.177,.152]) {
    post(b,x,z,0,.303,.03,'wood')
    rod(b,[x,.069,z],[x*.43,.283,z],.016,'end')
  }
  block(b,0,.292,0,.602,.049,.422,'wood')
  for(const x of [-.246,.09])post(b,x,-.162,.308,.584,.019,'wood')
  for(const x of [-.246,.09])post(b,x,.01,.308,.532,.019,'wood')
  block(b,-.081,.552,-.077,.405,.034,.268,'leaf',[.265,0,0])
  block(b,-.079,.424,-.171,.342,.163,.021,'ochre')
  for(let i=0;i<6;i++){const y=.025+i*.047;block(b,.123,y,.473-i*.058,.181,.03,.078,'end')}
  for(const x of [.046,.199])rod(b,[x,.014,.489],[x,.283,.165],.012,'rind')
  for(const x of [-.274,.26])post(b,x,.163,.313,.419,.013,'wood')
  rod(b,[-.274,.413,.162],[.01,.413,.162],.009,'flax')
  post(b,.01,.162,.313,.421,.013,'wood')
  block(b,-.15,.353,-.076,.124,.065,.094,'mint')
}
function gritGrille(b){
  // The two cheeks converge over the culvert; a removable sloping grate traps coarse debris.
  block(b,0,.016,0,.407,.032,.559,'deep')
  for(const s of [-1,1]){
    const face=y=>[[s*.285,y,.274],[s*.204,y,.274],[s*.092,y,-.123],[s*.148,y,-.183]]
    const rows=[face(0),face(.135)]
    if(s>0)for(const r of rows)r.reverse()
    b.hull(rows,'slate')
    block(b,s*.117,.144,-.171,.07,.288,.184,'mint')
  }
  block(b,0,.284,-.173,.306,.062,.205,'slate')
  block(b,0,.135,-.25,.172,.227,.014,'tar')
  for(const x of [-.081,-.04,0,.04,.081])rod(b,[x,.043,.105],[x,.222,-.094],.009,'ink')
  for(const [y,z] of [[.054,.09],[.133,.005],[.219,-.09]])rod(b,[-.095,y,z],[.095,y,z],.013,'rind')
  hoop(b,[.002,.238,-.089],.034,.007,'brass')
  for(const [x,z,s] of [[-.101,.146,.028],[.014,.109,.023],[.085,.163,.036]])oval(b,[x,.046,z],[s,s*.51,s*.72],'sand')
}
function registerDesk(b){
  // Bound palm-leaf registers are long and narrow, pierced through and tied between boards.
  block(b,.016,.047,0,.506,.094,.281,'rind')
  block(b,.016,.176,-.039,.353,.171,.154,'wood')
  block(b,.008,.279,-.005,.533,.043,.295,'end',[.08,0,0])
  for(let i=0;i<3;i++){
    const y=.315+i*.026
    block(b,-.057,y,-.024,.297,.023,.072,i===1?'leaf':'sand',[0,-.09,0])
    for(const x of [-.135,.039])block(b,x,y,-.023,.01,.025,.076,'rind',[0,-.09,0])
  }
  for(const [x,z,a] of [[-.122,.086,-.18],[-.043,.076,.21]])block(b,x,.308,z,.154,.009,.036,'flax',[0,a,0])
  const x=.197,z=-.071
  b.pot([x,.302,z],[[0,0],[.038,0],[.037,.066],[.028,.084],[.021,.084],[.019,.059],[0,.059]],'sea',8)
  for(const dx of [-.022,.012,.035])rod(b,[x,.354,z],[x+dx,.453+dx*.24,z+.01],.005,'end',.003,5)
  block(b,-.228,.383,-.105,.035,.183,.027,'rind')
  block(b,-.181,.466,-.104,.132,.07,.023,'sea')
  for(const x of [-.209,-.178,-.146])block(b,x,.466,-.088,.009,.04,.008,'flax')
}
function quiltFrame(b){
  const x0=-.264,x1=.264
  for(const x of [x0,x1]){
    block(b,x,.032,0,.083,.064,.302,'wood')
    rod(b,[x,.039,.103],[x,.413,-.08],.016,'end')
    rod(b,[x,.042,-.12],[x,.282,.07],.016,'end')
  }
  rod(b,[x0,.413,-.08],[x1,.413,-.08],.019,'wood')
  rod(b,[x0,.252,.139],[x1,.252,.139],.021,'wood')
  const point=(x,v,dy=0)=>[x,.405-.154*v+dy,-.071+.205*v]
  // Piecework is geometry on one inclined frame, with a loose triangular corner falling below it.
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    const x=-.232+i*.116,v=j/3
    const corners=[point(x,v),point(x+.115,v),point(x+.115,v+.331),point(x,v+.331)].reverse()
    b.hull([corners,corners.map(([x,y,z])=>[x,y+.006,z])],['sea','sand','clay','mint'][(i+j)%4])
  }
  const fold=z=>[[.077,.25,z],[.157,.135,z+.023],[.226,.247,z]]
  b.hull([fold(.135),fold(.142)],'ochre')
  block(b,-.155,.066,.163,.127,.132,.096,'rind')
  rod(b,[-.19,.152,.161],[-.116,.152,.161],.025,'flax',.025,6)
}
function treadleStand(b){
  // Water tips from a suspended jar toward the small basin. A cord ends at the foot lever.
  for(const x of [-.191,.192]){
    block(b,x,.037,-.031,.071,.074,.138,'slate')
    post(b,x,-.034,.067,.502,.02,'wood')
  }
  rod(b,[-.216,.492,-.036],[.216,.492,-.036],.017,'end')
  for(const x of [-.064,.064])rod(b,[x,.482,-.036],[x,.346,.013],.006,'flax')
  const p=[0,.247,.013]
  b.pot(p,[[0,0],[.052,0],[.087,.048],[.092,.119],[.064,.158],[.037,.177],[.044,.184],[.044,.195],[.027,.195],[.027,.16],[0,.16]],'mint',10)
  rod(b,[0,.336,.078],[0,.313,.132],.021,'sea',.014)
  rod(b,[.073,.329,.038],[.161,.053,.181],.006,'flax')
  block(b,.168,.041,.181,.061,.035,.189,'wood',[.17,0,0])
  block(b,0,.032,.143,.219,.064,.184,'slate')
  b.pot([0,.064,.144],[[0,0],[.063,0],[.1,.054],[.107,.064],[.09,.067],[.055,.021],[0,.021]],'sea',9)
  block(b,-.174,.174,.031,.099,.02,.129,'wood')
  block(b,-.175,.192,.063,.058,.018,.042,'flax')
}
export const watersideRecipes=[
  ['brigade-pump-wagon','Tern March','vehicle','civic fire brigade wheeled hand pump wagon hose',wagon],
  ['salvage-claim-cage','Tern March','structure','civic lost property recovered goods claim cage custody',claimCage],
  ['tidebath-lowering-chair','Tern March','structure','civic bathing access suspended seat hoist steps',bathChair],
  ['tern-reunion-post','Tern March','prop','civic lost child family reunion meeting point carved tern bench',reunionPost],
  ['play-yard-rocking-dory','Tern March','prop','civic playground child rocking dory timber toy runners',rockingDory],
  ['flood-refuge-platform','Rainward Weald','structure','civic emergency flood refuge deck shelter assembly steps',refugePlatform],
  ['street-grit-grille','Rainward Weald','structure','civic street sanitation drainage culvert grit removable grille',gritGrille],
  ['palm-leaf-register-desk','Rainward Weald','prop','civic registry clerk bound palm leaf registers stylus',registerDesk],
  ['relief-quilt-frame','Rainward Weald','prop','civic relief quilting mending blankets stitching frame',quiltFrame],
  ['foot-treadle-washstand','Rainward Weald','prop','civic hygiene handwashing treadle basin tipping jar soap',treadleStand]
]

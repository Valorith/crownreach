// Original land transport studies. Axles run across Z; the contact patch is at Y=0.
import {tools} from '../fieldworks-20/terrain-tools.mjs'

const desert = 'Ochre March'
const coast = 'Tern March'
function tyre(b, x, z, radius, spoke='end'){
  const t=tools(b), width=.032, y=radius
  const arc=(i,r,d)=>[x+Math.cos(i*Math.PI/5-Math.PI/2)*r,y+Math.sin(i*Math.PI/5-Math.PI/2)*r,z+d]
  // Ten solid rim segments and five open spokes remain legible viewed from either side.
  for(let i=0;i<10;i++){
    const row=d=>[arc(i,radius,d),arc(i+1,radius,d),arc(i+1,radius*.79,d),arc(i,radius*.79,d)]
    b.hull([row(-width/2),row(width/2)],'tar')
    if(i%2===0)t.leg([x,y,z],arc(i,radius*.86,0),.012,spoke,.014,5)
  }
  t.leg([x,y,z-.028],[x,y,z+.028],.026,'brass')
}
function axle(b,x,z,r) {
  const t=tools(b)
  t.leg([x,r,-z],[x,r,z],.025,'rind')
  for(const side of [-1,1])tyre(b,x,z*side,r)
}
function lowboy(b){
  const t=tools(b)
  axle(b,-.28,.163,.097);axle(b,.29,.163,.097)
  for(const z of [-.116,.116]){
    t.sheet([[-.37,.102],[-.20,.102],[-.142,.051],[.16,.051],[.215,.105],[.37,.105],[.37,.15],[.195,.15],[.13,.097],[-.115,.097],[-.19,.15],[-.37,.15]],z-.017,.034,'brick')
  }
  t.box(.005,.087,0,.31,.040,.26,'wood')
  t.sheet([[-.20,.103],[.175,.104],[.188,.396],[.05,.45],[-.18,.406]],-.08,.126,'sand')
  for(const x of [-.105,.095]){
    t.leg([x,.093,.146],[x,.426,.055],.013,'tar')
    t.leg([x,.426,.055],[x,.426,-.082],.013,'tar')
    t.leg([x,.426,-.082],[x,.098,-.143],.013,'tar')
  }
  t.leg([-.31,.125,0],[-.476,.085,0],.024,'end')
}
function sailTrike(b){
  const t=tools(b)
  axle(b,.168,.239,.131);tyre(b,-.29,0,.098)
  for(const z of [-.117,.117])t.leg([-.29,.103,0],[.186,.17,z],.022,'wood')
  t.box(.09,.19,0,.24,.047,.173,'sea')
  t.box(.185,.235,0,.045,.102,.169,'deep',.13)
  t.leg([-.079,.153,0],[-.115,.723,0],.019,'rind',.012)
  // Three stepped gores give the forward-raked wing a shallow camber.
  t.sheet([[-.105,.693],[-.045,.592],[.204,.278],[-.079,.304]],.009,.016,'flax')
  t.sheet([[-.097,.591],[-.047,.588],[.167,.319],[.117,.328]],.026,.015,'clay')
  t.leg([-.081,.296,0],[.235,.268,.021],.014,'end')
}
function mailRhea(b){
  const t=tools(b)
  b.orb([.022,.333,0],[.158,.112,.118],'rind')
  for(const side of [-1,1]){
    const z=.055*side,step=.034*side
    t.leg([.04,.31,z],[.112+step,.151,z],.021,'sand')
    t.leg([.112+step,.151,z],[-.014+step,.022,z],.019,'ochre',.013)
    for(const toe of [-1,1])t.leg([-.014+step,.022,z],[-.083+step,.008,z+toe*.022],.010,'tar',.006)
    b.orb([.047,.334,side*.089],[.121,.077,.042],'slate',[0,0,-.25])
    t.box(.108,.328,side*.121,.111,.091,.052,'brick',-.2)
    t.box(.102,.361,side*.124,.118,.027,.056,'flax',-.2)
  }
  t.leg([-.08,.375,0],[-.157,.593,0],.047,'slate',.026)
  b.orb([-.171,.60,0],[.058,.046,.047],'flax')
  t.leg([-.195,.594,0],[-.262,.582,0],.026,'ochre',.007)
  t.leg([.148,.33,0],[.219,.421,0],.049,'rind',.012)
  t.box(.046,.434,0,.106,.025,.17,'brick',-.10)
}
function jarCrate(b){
  const t=tools(b)
  t.box(0,.039,0,.54,.078,.305,'wood')
  for(const x of [-.239,.239])for(const z of [-.133,.133])t.leg([x,.053,z],[x,.325,z],.019,'rind')
  for(const z of [-.133,.133])for(const y of [.117,.28])t.box(0,y,z,.515,.027,.027,'end')
  for(const x of [-.237,.237])t.leg([x,.312,-.137],[x,.312,.137],.022,'end')
  for(const x of [-.113,.113]){
    t.lathe(x,0,[[.023,.077],[.067,.11],[.096,.232],[.084,.287],[.042,.32],[.041,.382],[.052,.385],[.05,.402],[.030,.401]],'clay',9)
    b.hoop([x-.066,.304,0],.035,.011,'brick')
    b.hoop([x+.066,.304,0],.035,.011,'brick')
    b.hoop([x,.194,0],.093,.015,'flax',[Math.PI/2,0,0])
  }
}
function nightCamp(b){
  const t=tools(b)
  // Long sleeping awning with weighted corners and an open star slit through the crown.
  const shape=[[-.34,0],[-.24,.252],[-.12,.44],[-.045,.475],[-.086,.396],[-.198,.24],[-.30,0]]
  t.sheet(shape,-.209,.418,'brick')
  t.sheet(shape.map(([x,y])=>[-x,y]).reverse(),-.209,.418,'sand')
  for(const z of [-.185,.185]){
    t.leg([0,0,z],[0,.51,z],.016,'wood')
    t.leg([-.27,.126,z],[.27,.126,z],.010,'flax')
  }
  t.leg([0,.50,-.212],[0,.50,.213],.015,'wood')
  for(const side of [-1,1])for(const z of [-.205,.205]){
    t.leg([side*.23,.245,z],[side*.407,.017,z*1.12],.008,'flax')
    t.block(side*.409,0,z*1.12,.043,.047,.042,'rind')
  }
  b.rod([-.05,.063,.238],[.105,.063,.238],.062,'sea',.062,8)
}
function mountingSteps(b){
  const t=tools(b)
  for(let i=0;i<3;i++){
    const h=.105*(i+1)
    t.box(-.163+i*.157,h/2,0,.166,h,.3,i===0?'clay':'sand')
    t.box(-.163+i*.157,h+.008,0,.175,.018,.316,'flax')
  }
  t.box(.204,.243,-.155,.084,.486,.071,'brick')
  b.hoop([.20,.427,-.104],.042,.011,'brass')
  t.box(.082,.34,-.006,.15,.033,.29,'sea')
}
function nosebagTender(b){
  const t=tools(b)
  t.worker(-.061,.027,-1,'brick')
  // Wrap the tall felt crown and set a wooden feeding scoop into the open measure.
  t.lathe(-.084,.043,[[.082,.418],[.087,.46],[.061,.501],[.029,.518],[0,.518]],'flax',9)
  t.leg([-.05,.331,.095],[.085,.298,.112],.031,'clay')
  t.lathe(.159,.113,[[.046,0],[.084,.05],[.087,.181],[.078,.222],[.068,.222],[.066,.195]],'ochre',9)
  t.leg([.105,.302,.113],[.158,.203,.113],.012,'end')
  for(const x of [-.227,-.107]){
    t.lathe(x,-.096,[[.046,.117],[.068,.143],[.067,.247],[.055,.263]],'sea',8)
    t.leg([x-.055,.25,-.098],[x,.369,-.095],.009,'flax')
    t.leg([x,.369,-.095],[x+.055,.25,-.098],.009,'flax')
  }
  t.leg([-.258,.36,-.095],[-.05,.371,-.07],.018,'rind')
}
function mastJinker(b){
  const t=tools(b)
  axle(b,.139,.183,.189)
  for(const z of [-.125,.125]){
    t.leg([-.433,.19,z*.54],[.277,.246,z],.032,'wood')
    t.leg([.14,.203,z],[.14,.394,z*1.19],.027,'rind')
  }
  for(const [z,y,r] of [[-.052,.272,.052],[.059,.275,.06],[.002,.365,.046]]){
    t.leg([-.475,y-.016,z],[.436,y+.015,z],r,'end',r*.74,9)
  }
  for(const z of [-.14,.14])t.leg([.14,.389,z],[.14,.406,.002],.013,'sea')
  t.box(-.38,.093,0,.042,.186,.094,'wood')
}
function cliffTruck(b){
  const t=tools(b)
  for(const z of [-.145,.145]){
    t.leg([-.315,.024,z],[.298,.23,z],.024,'slate')
    t.leg([.298,.016,z],[.298,.23,z],.023,'rind')
  }
  for(const [x,y] of [[-.173,.123],[.163,.234]])for(const z of [-.14,.14]){
    b.rod([x,y,z-.023],[x,y,z+.023],.055,'tar',.055,10)
  }
  t.sheet([[-.253,.132],[.229,.292],[.20,.35],[-.253,.35]],-.141,.282,'sea')
  t.box(-.024,.36,0,.483,.032,.35,'end')
  for(const x of [-.23,.19])for(const z of [-.152,.152])t.leg([x,.355,z],[x,.53,z],.018,'deep')
  for(const z of [-.153,.153])t.leg([-.23,.507,z],[.19,.507,z],.019,'deep')
  t.block(.022,.379,-.004,.111,.129,.12,'flax')
  t.leg([.192,.296,0],[.395,.31,0],.014,'tar')
}
function parcelGate(b){
  const t=tools(b)
  t.box(0,.018,0,.7,.036,.352,'slate')
  t.lathe(-.06,0,[[.07,.03],[.073,.082],[.041,.105],[.038,.342],[.061,.36],[.033,.39],[0,.398]],'wood',8)
  for(let arm=0;arm<3;arm++){
    const a=arm*2*Math.PI/3+.18
    t.leg([-.06,.29,0],[-.06+.228*Math.cos(a),.29,.228*Math.sin(a)],.017,'brass')
  }
  for(const x of [-.30,.285])t.box(x,.205,-.106,.054,.366,.054,'deep')
  t.box(.237,.305,-.11,.14,.165,.109,'sea');t.box(.238,.347,-.05,.085,.015,.014,'tar')
  t.leg([-.29,.21,-.105],[-.223,.21,-.105],.024,'wood')
}
function postilion(b){
  const t=tools(b)
  b.orb([.027,.257,0],[.178,.097,.086],'end')
  for(const x of [-.085,.145])for(const side of [-1,1]){
    const z=.047*side,knee=x+.044*side
    t.leg([x,.233,z],[knee,.106,z],.022,'wood',.016)
    t.leg([knee,.106,z],[knee-.025,.016,z+.005*side],.016,'rind',.019)
    t.box(knee-.034,.014,z+.005*side,.049,.028,.038,'tar')
  }
  t.leg([-.084,.296,0],[-.158,.434,0],.072,'end',.046)
  b.orb([-.195,.432,0],[.074,.044,.043],'wood',[0,0,.26])
  for(const z of [-.023,.023])t.leg([-.156,.463,z],[-.146,.506,z],.015,'rind',.006)
  t.leg([.169,.287,0],[.239,.191,0],.039,'rind',.022)
  b.box([.028,.338,0],[.144,.041,.185],'sea')
  for(const side of [-1,1]){
    t.leg([.034,.352,side*.043],[-.02,.27,side*.105],.025,'slate')
    t.leg([-.02,.27,side*.105],[.009,.2,side*.109],.023,'tar')
  }
  t.lathe(.032,0,[[.071,.344],[.072,.401],[.052,.471]],'brick',8)
  b.orb([.027,.499,0],[.043,.05,.043],'skin')
  t.lathe(.025,0,[[.068,.533],[.078,.548],[.044,.551],[.042,.578],[0,.581]],'deep',9)
  t.leg([.021,.432,.039],[-.078,.392,.064],.019,'brick')
  t.leg([-.078,.392,.064],[-.192,.416,.05],.006,'tar')
  t.box(.119,.331,.084,.112,.074,.051,'flax')
}
function removalVan(b){
  const t=tools(b)
  axle(b,-.206,.184,.106);axle(b,.195,.184,.14)
  t.box(.017,.165,0,.56,.062,.306,'rind')
  for(const z of [-.147,.147])t.box(.021,.254,z,.535,.149,.024,'sea')
  const section=(x)=>[[-.168,.31],[-.137,.463],[-.075,.522],[.056,.536],[.142,.47],[.172,.31]].map(([z,y])=>[x,y,z])
  // Hollow skin so the rear opening still shows the rolled carpet and crate inside.
  const ends=[-.216,.264],a=section(ends[0]),c=section(ends[1])
  for(let i=0;i<5;i++)b.hull([[a[i],a[i+1],c[i+1],c[i]],[a[i],a[i+1],c[i+1],c[i]].map(([x,y,z])=>[x,y+.018,z])],i===1?'mint':'flax')
  for(const x of [-.2,.068,.254]){
    const ribs=section(x)
    for(let i=0;i<5;i++)t.leg(ribs[i],ribs[i+1],.015,'wood',.015,5)
  }
  b.rod([-.06,.241,.073],[.285,.241,.073],.054,'brick',.054,9)
  t.box(.193,.249,-.067,.123,.117,.106,'ochre')
  for(const z of [-.108,.108])t.leg([-.428,.096,z],[-.178,.162,z],.021,'wood')
}
function gaugeFrame(b){
  const t=tools(b)
  // A hanging comb checks stacked loads before a wagon enters the covered lane.
  for(const x of [-.266,.266]){
    t.box(x,.034,0,.113,.068,.29,'slate')
    t.box(x,.302,0,.064,.48,.071,'wood')
    t.leg([x,.084,.11],[x,.294,.018],.019,'rind')
  }
  t.box(0,.556,0,.619,.071,.085,'sea')
  for(const x of [-.185,.185])t.leg([x,.528,0],[x,.432,0],.008,'tar')
  t.box(0,.426,0,.444,.032,.055,'flax')
  for(const x of [-.18,-.12,-.06,0,.06,.12,.18])t.leg([x,.42,0],[x,.363,0],.009,'brass')
}
export const pieces=[
  ['pass-slab-lowboy',desert,'vehicle','heavy stone low bed freight bogie',lowboy],
  ['dune-sail-trike',desert,'vehicle','wind mail sail triangular sand tricycle',sailTrike],
  ['dispatch-rhea',desert,'animal','overland swift dispatch bird letter satchels',mailRhea],
  ['amphora-shipping-crate',desert,'prop','fragile pottery road stillage collar dunnage',jarCrate],
  ['star-road-bivouac',desert,'structure','overnight caravan camp ground awning',nightCamp],
  ['caravan-mounting-steps',desert,'prop','boarding passenger steps saddle transfer',mountingSteps],
  ['nosebag-tender',desert,'unit','relay feed crew grain scoop tack',nosebagTender],
  ['mast-pole-jinker',coast,'vehicle','long timber spar heavy axle jinker',mastJinker],
  ['cliff-incline-truck',coast,'vehicle','gradient cable rail freight trolley',cliffTruck],
  ['parcel-turnstile',coast,'prop','depot collection pedestrian turnstile',parcelGate],
  ['coast-postilion',coast,'unit','mounted courier dispatch rider road post',postilion],
  ['sailcloth-removal-van',coast,'vehicle','canopy household goods removals freight van',removalVan],
  ['lane-loading-gauge',coast,'prop','freight height check clearance gauge hanging comb',gaugeFrame]
]

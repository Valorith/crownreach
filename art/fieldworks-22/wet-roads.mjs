import {tools} from '../fieldworks-20/terrain-tools.mjs'

const rain='Rainward Weald', snow='White Reach'

// The parcels use the same ground and camera units as the preceding road collection.
function crossbar(t,x1,x2,y,z,r,ink){t.leg([x1,y,z],[x2,y,z],r,ink)}
function runner(t,z,length){
  const h=length/2
  t.sheet([[-h,.095],[-h+.025,.024],[-h+.11,0],[h,.006],[h,.042],[-h+.11,.041],[-h+.045,.061],[-h+.028,.102]],z-.018,.036,'rind')
}
function elephant(b){
  const t=tools(b)
  b.orb([.04,.303,0],[.246,.159,.145],'slate')
  for(const x of [-.10,.173])for(const side of [-1,1]){
    const dx=x+.017*side,z=.081*side
    t.leg([dx,.262,z],[dx+.021,.044,z],.054,'slate',.043)
    t.lathe(dx+.012,z,[[.039,.001],[.053,.01],[.047,.056]],'slate')
  }
  b.orb([-.18,.364,0],[.124,.13,.119],'slate')
  for(const side of [-1,1]){
    b.orb([-.137,.362,.098*side],[.069,.094,.031],'mint',[0,0,-.15])
    b.orb([-.25,.397,.087*side],[.012,.015,.010],'tar')
  }
  t.leg([-.262,.358,.012],[-.317,.20,.025],.057,'slate',.032)
  t.leg([-.317,.20,.025],[-.373,.179,.02],.033,'slate',.025)
  t.leg([-.373,.179,.02],[-.394,.216,.015],.025,'slate',.017)
  t.leg([.246,.34,-.044],[.30,.185,-.055],.014,'rind',.011)
  // A substantial railed howdah holds the stacked bales directly over the back.
  t.box(.058,.451,0,.26,.036,.287,'ochre')
  for(const z of [-.13,.13]){
    for(const x of [-.067,.181])t.box(x,.504,z,.023,.113,.022,'wood')
    crossbar(t,-.084,.195,.547,z,.015,'end')
    t.box(.049,.338,z,.034,.217,.022,'ochre',-.06)
  }
  for(const x of [-.007,.111])t.box(x,.489,0,.105,.080,.206,'kelp')
  t.box(.058,.552,0,.181,.058,.153,'flax')
}
function parasolBarrow(b){
  const t=tools(b)
  b.rod([0,.171,-.024],[0,.171,.024],.17,'rind',.17,10)
  for(const z of [-.027,.027])b.rod([0,.171,z-.004],[0,.171,z+.004],.115,'end',.115,10)
  for(const z of [-.12,.12]){
    t.leg([-.245,.15,z],[.40,.25,z],.020,'wood')
    t.box(-.183,.080,z,.037,.162,.037,'wood',.13)
    t.box(.048,.241,z*1.27,.292,.109,.11,'sea')
    t.box(.048,.306,z*1.27,.315,.029,.132,'flax')
  }
  t.leg([-.17,.164,0],[-.209,.579,0],.018,'wood')
  t.lathe(-.21,0,[[.198,.494],[.194,.51],[.091,.563],[.019,.578],[0,.59]],'brick',8)
  t.leg([-.21,.576,0],[-.21,.605,0],.011,'brass')
}
function portageTeam(b){
  const t=tools(b)
  for(const x of [-.17,.18]){
    t.worker(x,0,1,'sea')
    for(const z of [-.067,.067])t.leg([x,.30,z],[x+.068,.518,z*1.5],.023,'sea',.017)
  }
  // An inverted light canoe, the ridge above two shoulders and the gunwales below.
  const section=(x,w,edge,keel)=>[[x,edge,-w],[x,edge+.042,-w*.82],[x,keel,0],[x,edge+.042,w*.82],[x,edge,w],[x,edge+.007,0]]
  b.hull([section(-.46,.013,.613,.647),section(-.31,.087,.54,.65),section(-.02,.124,.512,.66),section(.30,.09,.54,.65),section(.454,.014,.616,.644)],'ochre')
  for(const z of [-.124,.124])t.leg([-.27,.537,z*.73],[0,.522,z],.011,'deep')
  for(const x of [-.18,.18])t.leg([x,.526,-.086],[x,.526,.086],.017,'wood')
}
function buffaloTeam(b){
  const t=tools(b)
  for(const z of [-.176,.176]){
    // Low shoulder hump and tapered rump are shaped as separate cross-sections of one hide.
    const rib=(x,y,w,h)=>[[x,y+h,z],[x,y+h*.45,z+w],[x,y-h*.45,z+w],[x,y-h,z],[x,y-h*.45,z-w],[x,y+h*.45,z-w]]
    b.hull([rib(-.145,.236,.071,.081),rib(-.071,.241,.096,.119),rib(.094,.224,.102,.097),rib(.197,.221,.077,.08)],'rind')
    for(const x of [-.094,.159])for(const side of [-1,1]){
      const step=.023*side,foot=z+.060*side
      t.leg([x,.196,foot],[x+step,.066,foot],.027,'rind',.018)
      t.box(x+step-.004,.035,foot,.047,.068,.039,'tar',-.05)
    }
    b.orb([-.195,.222,z],[.085,.066,.076],'rind')
    b.orb([-.256,.194,z],[.063,.039,.063],'slate')
    for(const side of [-1,1]){
      const horn=(x,y,d)=>[x,y,z+d*side]
      t.leg(horn(-.185,.254,.051),horn(-.159,.275,.106),.023,'flax',.020)
      t.leg(horn(-.159,.275,.106),horn(-.126,.311,.129),.020,'flax',.013)
      t.leg(horn(-.126,.311,.129),horn(-.106,.350,.114),.014,'tar',.005)
    }
    t.leg([.194,.262,z],[.241,.145,z],.011,'rind')
    t.leg([.241,.145,z],[.235,.109,z],.015,'tar',.009)
    for(const side of [-1,1])t.leg([-.113,.32,z+side*.058],[-.13,.236,z+side*.062],.013,'ochre')
  }
  // One shared shoulder yoke bends down into the central draw ring.
  for(const side of [-1,1]){
    t.leg([-.111,.322,.291*side],[-.111,.329,.133*side],.024,'end')
    t.leg([-.111,.329,.133*side],[-.102,.295,0],.023,'end')
  }
  t.leg([-.106,.298,0],[.357,.093,0],.018,'wood')
  b.hoop([.36,.082,0],.032,.008,'brass')
}
function matReel(b){
  const t=tools(b)
  for(const z of [-.176,.176]){
    t.sheet([[.015,0],[.305,0],[.218,.245],[.137,.245]],z-.018,.036,'wood')
    b.rod([.17,.225,z-.021],[.17,.225,z+.021],.156,'wood',.156,10)
  }
  b.rod([.17,.225,-.15],[.17,.225,.15],.123,'end',.123,10)
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,x=.17+.117*Math.cos(a),y=.225+.117*Math.sin(a)
    t.leg([x,y,-.151],[x,y,.151],.026,'flax')
  }
  for(let i=0;i<7;i++){
    const x=-.372+i*.057,y=.023+Math.max(0,x+.115)*.34
    t.leg([x,y,-.149],[x,y,.149],.022,'end')
  }
  for(const z of [-.11,.11])t.leg([-.39,.038,z],[.09,.067,z],.011,'tar')
  t.leg([.17,.225,.19],[.17,.225,.243],.022,'brass')
  t.leg([.17,.225,.242],[.224,.267,.242],.015,'wood')
}
function ladderGuide(b){
  const t=tools(b)
  t.worker(-.034,0,1,'brick')
  // Two hinged spans open like a book. The wider feet and pin are visible from either side.
  for(const side of [-1,1]){
    const z=side*.10
    t.leg([.19,.015,z],[.077,.62,z+.018],.017,'end')
    t.leg([.354,.017,z],[.077,.62,z+.018],.017,'wood')
  }
  for(let i=1;i<6;i++){
    const f=i/6,y=.017+f*.60,z=f*.018
    for(const foot of [.19,.354]){
      const x=foot+(.077-foot)*f
      t.leg([x,y,-.10+z],[x,y,.10+z],.013,'end')
    }
  }
  t.leg([.077,.617,-.124],[.077,.617,.141],.023,'brass')
  t.leg([-.025,.31,.066],[.115,.352,.103],.027,'brick',.021)
}
function axleJack(b){
  const t=tools(b)
  // The broad sole keeps the jack upright while a green axle saddle slides on the timber post.
  t.box(-.075,.031,0,.298,.062,.231,'rind')
  t.sheet([[-.191,.057],[.039,.057],[-.006,.335],[-.054,.397],[-.121,.393],[-.153,.313]],-.065,.13,'end')
  t.box(-.078,.241,0,.135,.042,.144,'tar')
  t.box(-.076,.392,0,.111,.035,.147,'tar')
  t.box(-.078,.454,0,.054,.099,.058,'brass')
  t.sheet([[-.18,.542],[-.145,.551],[-.12,.52],[-.038,.52],[-.015,.552],[.023,.543],[.003,.479],[-.153,.476]],-.052,.105,'deep')
  t.leg([-.072,.273,.055],[.319,.404,.075],.020,'wood',.016)
  t.leg([.235,.376,.071],[.325,.406,.076],.023,'brick',.020)
  t.leg([-.073,.267,-.080],[-.073,.267,.087],.029,'brass')
  // The separate wheel chock belongs under the other wheel while the jack is in use.
  t.sheet([[.108,0],[.276,0],[.268,.073],[.221,.064]],.086,.119,'ochre')
}
function pannierDeer(b){
  const t=tools(b)
  b.orb([.03,.262,0],[.211,.092,.097],'rind')
  for(const x of [-.096,.16])for(const side of [-1,1]){
    const z=.051*side,k=x+.035*side
    t.leg([x,.243,z],[k,.112,z],.029,'rind',.021)
    t.leg([k,.112,z],[k-.023,.012,z],.020,'flax',.014)
    t.box(k-.034,.015,z,.051,.03,.031,'tar')
  }
  t.leg([-.114,.267,0],[-.203,.409,0],.068,'flax',.040)
  b.orb([-.235,.42,0],[.079,.048,.047],'rind')
  for(const side of [-1,1]){
    const g=(x,y,z)=>[x,y,z*side]
    t.leg(g(-.208,.451,.025),g(-.161,.529,.097),.020,'end',.014)
    t.leg(g(-.161,.529,.097),g(-.122,.606,.113),.015,'end',.009)
    t.leg(g(-.161,.529,.097),g(-.218,.576,.116),.014,'end',.007)
    t.leg(g(-.139,.573,.105),g(-.182,.613,.127),.011,'end',.006)
    t.lathe(.043,.097*side,[[.046,.173],[.073,.215],[.068,.312],[.074,.326],[.05,.336]],'sea',8)
  }
  t.box(.051,.343,0,.153,.047,.215,'clay')
}
function iceSail(b){
  const t=tools(b)
  for(const z of [-.218,.218]){runner(t,z,.271);t.leg([.04,.052,z],[.04,.146,z*.26],.022,'wood')}
  t.sheet([[-.38,.081],[-.34,.008],[-.16,.004],[-.13,.033],[-.325,.041]],-.017,.034,'tar')
  t.leg([-.333,.08,0],[.172,.168,0],.03,'wood')
  t.box(.093,.161,0,.315,.037,.154,'wood')
  t.box(.152,.215,0,.109,.08,.136,'brick')
  t.leg([-.075,.144,0],[-.095,.595,0],.017,'wood',.012)
  t.sheet([[-.083,.582],[.199,.298],[.265,.225],[-.072,.258]],-.011,.018,'ice')
  t.sheet([[-.077,.386],[.095,.351],[.131,.314],[-.074,.35]],.008,.009,'sea')
  t.leg([-.071,.244,0],[.275,.224,0],.011,'end')
}
function hideTravois(b){
  const t=tools(b)
  for(const side of [-1,1]){
    t.leg([-.431,.304,.038*side],[.385,.020,-.214*side],.021,'wood')
    t.leg([-.403,.286,.031*side],[-.31,.225,-.007*side],.025,'flax')
  }
  for(const x of [-.095,.06,.24]){
    const z=(x+.31)*.30,y=.296-(x+.43)*.34
    t.leg([x,y,-z],[x,y,z],.023,'end')
  }
  // A lashed hide hammock hangs below the widening A-frame.
  b.hull([[-.11,.02,.192],[.055,.093,.130],[.30,.174,.057]].map(([x,w,h])=>[[x,h,-w],[x,h-.029,-w*.32],[x,h-.029,w*.32],[x,h,w],[x,h+.012,w],[x,h+.012,-w]]),'clay')
  b.orb([.132,.153,0],[.096,.072,.091],'flax')
  for(const x of [.092,.171])t.leg([x,.139,-.084],[x,.211,0],.011,'deep')
  // Removable rest props the draw ends when the carrier is unhitched.
  t.leg([-.345,.011,0],[-.345,.26,0],.024,'rind')
}
function driftDepot(b){
  const t=tools(b)
  t.lathe(.024,-.043,[[.286,0],[.273,.086],[.217,.184],[.126,.254],[.046,.284],[0,.29]],'snow',12)
  t.sheet([[-.18,.014],[-.18,.16],[-.118,.259],[.103,.259],[.169,.166],[.169,.014]],.105,.135,'slate')
  t.sheet([[-.117,.01],[-.117,.143],[-.080,.206],[.063,.206],[.117,.151],[.117,.01]],.233,.022,'deep')
  t.box(.038,.109,.258,.035,.044,.012,'brass')
  for(const side of [-1,1]){
    t.leg([.246*side,.008,.205],[.268*side,.407,.185],.017,'wood')
    const x=.268*side
    t.sheet([[x-.012,.392],[x+.113,.363],[x+.021,.315]],.175,.025,'brick')
  }
}
function windlass(b){
  const t=tools(b)
  for(const z of [-.162,.162]){
    t.leg([-.275,.02,z],[.295,.02,z],.029,'rind')
    for(const x of [-.23,.23])t.leg([x,.047,z],[.035,.344,z],.032,'end')
  }
  b.rod([.034,.345,-.19],[.034,.345,.19],.034,'tar',.034,8)
  for(const z of [-.131,-.083,-.035,.013,.061,.109])b.rod([.034,.345,z],[.034,.345,z+.047],.102,'ochre',.117,9)
  for(const z of [-.156,.157])b.rod([.034,.345,z-.012],[.034,.345,z+.012],.137,'wood',.137,10)
  t.leg([.034,.345,.191],[.126,.426,.209],.017,'brass')
  t.leg([.126,.426,.209],[.126,.426,.274],.019,'wood')
  t.leg([-.017,.272,.097],[-.393,.039,.089],.012,'flax')
}
function handlineGuide(b){
  const t=tools(b)
  for(const x of [-.34,.34]){
    t.leg([x,0,-.043],[x,.503,-.043],.02,'rind',.015)
    t.lathe(x,-.043,[[.045,.442],[.048,.46],[.033,.499],[0,.508]],'ochre',6)
    t.box(x,.177,-.043,.047,.065,.047,'flax')
  }
  t.leg([-.34,.357,-.043],[-.034,.282,-.046],.011,'brick')
  t.leg([-.034,.282,-.046],[.34,.357,-.043],.011,'brick')
  // Parka, mitt gripping the red rope, and broad oval web shoes.
  for(const x of [-.056,.057]){
    b.orb([x-.013,.019,.109],[.042,.018,.095],'end')
    t.leg([x,.029,.109],[x,.177,.102],.026,'tar')
  }
  t.lathe(0,.10,[[.107,.147],[.089,.29],[.057,.324]],'sea',8)
  b.orb([0,.346,.099],[.076,.078,.065],'flax')
  b.orb([-.013,.348,.146],[.046,.046,.033],'skin')
  t.leg([-.063,.294,.071],[-.076,.286,-.038],.029,'sea',.022)
  b.orb([-.076,.286,-.038],[.026,.027,.029],'brick')
}
export const pieces=[
  ['bale-howdah-elephant',rain,'animal','pack train elephant raised cargo howdah strapped bales',elephant],
  ['parasol-wheelbarrow',rain,'vehicle','single wheel balanced parcels shade canopy',parasolBarrow],
  ['portage-yoke-team',rain,'unit','overland canoe carry inverted hull two bearers portage',portageTeam],
  ['yoked-marsh-buffalo',rain,'animal','draught buffalo yoked team pack freight broad horns',buffaloTeam],
  ['corduroy-mat-reel',rain,'prop','portable road roll timber slats mud traction',matReel],
  ['folding-ladder-guide',rain,'unit','porters hinged ladder trail guide cargo access',ladderGuide],
  ['wagon-axle-jack',rain,'prop','roadside wheel change jack lifting saddle and chock',axleJack],
  ['antler-pannier-deer',snow,'animal','reindeer antlers saddle panniers herd winter trail',pannierDeer],
  ['ice-sail-freighter',snow,'vehicle','three ice runners sail wind freight',iceSail],
  ['hide-pole-travois',snow,'vehicle','lashed poles hide bed tapered hauling drag',hideTravois],
  ['drift-door-depot',snow,'structure','half buried cache depot twin marker flags',driftDepot],
  ['ice-haul-windlass',snow,'prop','portable low winch rope drum anchored haul',windlass],
  ['blizzard-handline-guide',snow,'unit','parka mitt guide marked handline freight trail',handlineGuide]
]

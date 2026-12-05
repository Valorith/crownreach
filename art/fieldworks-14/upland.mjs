// Original inhabited blocks and lanes. The common dimensional pieces use positive-Z facades.
const box=(b,x,y,z,w,h,d,ink)=>b.box([x,y,z],[w,h,d],ink,[0,0,0],0)
const prism=(b,xy,back,front,ink)=>b.hull([back,front].map(z=>xy.map(([x,y])=>[x,y,z])),ink)
const beam=(b,a,c,r,ink,n=6)=>b.rod(a,c,r,ink,r,n)
function opening(b,x,y,z,w,h,ink='rind'){
  prism(b,[[x-w/2,y],[x+w/2,y],[x+w/2,y+h*.76],[x+w*.27,y+h],[x-w*.27,y+h],[x-w/2,y+h*.76]],z,z+.007,ink)
}
function light(b,x,y,z,w,h){
  box(b,x,y,z,w,h,.013,'wood');box(b,x,y,z+.01,w*.74,h*.7,.008,'flax')
}
function roof(b,x,z,w,d,h,rise,ink){
  const l=x-w/2,r=x+w/2
  prism(b,[[l,h],[x,h+rise],[x,h+rise+.035],[l,h+.035]],z-d/2,z+d/2,ink)
  prism(b,[[x,h+rise],[r,h],[r,h+.035],[x,h+rise+.035]],z-d/2,z+d/2,ink)
}
function cottage(b,x,z,w,d,h,rise,ink,cap){
  prism(b,[[x-w/2,0],[x+w/2,0],[x+w/2,h],[x,h+rise],[x-w/2,h]],z-d/2,z+d/2,ink)
  roof(b,x,z,w+.047,d+.051,h-.011,rise+.008,cap)
}
function trimmedArch(b,x,z,w,inner,spring,crown,d,ink,top=crown+.045){
  // Rise of a true opening between abutments; no solid panel across the passage.
  const left=x-w/2,right=x+w/2,lo=x-inner/2,hi=x+inner/2
  box(b,(lo+left)/2,spring/2,z,lo-left,spring,d,ink)
  box(b,(right+hi)/2,spring/2,z,right-hi,spring,d,ink)
  const a=[[left,spring],[lo,spring],[x-inner*.38,spring+(crown-spring)*.58],[x-inner*.19,spring+(crown-spring)*.91],[x,crown],
           [x+inner*.19,spring+(crown-spring)*.91],[x+inner*.38,spring+(crown-spring)*.58],[hi,spring],[right,spring]]
  for(let i=0;i<a.length-1;i++)
    prism(b,[a[i],a[i+1],[a[i+1][0],top],[a[i][0],top]],z-d/2,z+d/2,ink)
}
function cooperRoundhouse(b){
  b.pot([-.035,0,-.036],[[0,0],[.246,0],[.264,.105],[.258,.32],[.235,.371],[0,.373]],'end',10)
  for(const [y,r] of [[.072,.26],[.282,.263]])
    b.pot([-.035,y,-.036],[[r,0],[r+.004,.009],[r,.024]],'slate',10)
  b.pot([-.035,.34,-.036],[[.3,0],[.3,.03],[.208,.087],[.073,.149],[0,.153]],'deep',10)
  b.pot([-.035,.383,-.036],[[.268,0],[.204,.048],[.066,.113],[0,.117]],'snow',10)
  box(b,-.039,.104,.219,.132,.208,.034,'wood')
  opening(b,-.039,.001,.240,.108,.185)
  for(const x of [-.141,.089])light(b,x,.215,.194,.06,.073)
  // A cooper's open half-cask beside the door has a readable interior and iron hoops.
  b.pot([.188,0,.175],[[.065,0],[.077,.018],[.079,.103],[.069,.103],[.059,.022],[0,.022]],'wood',9)
  b.pot([.188,.064,.175],[[.079,0],[.081,.003],[.080,.015]],'slate',9)
}
function sawtoothRooms(b){
  const x0=-.368,w=.243
  box(b,0,.145,0,.736,.289,.389,'#a88b77')
  for(let i=0;i<3;i++){
    const l=x0+i*w,r=l+w
    prism(b,[[l,.281],[r,.281],[r,.477],[l,.322]],-.194,.196,'wood')
    prism(b,[[l-.012,.31],[r+.006,.463],[r+.006,.494],[l-.012,.341]],-.221,.222,'snow')
    // Vertical northlights sit between the pitched roofs.
    box(b,r+.003,.411,-.014,.013,.076,.338,'ice')
    box(b,r+.013,.416,-.01,.008,.006,.338,'slate')
    for(const z of [-.124,0,.11])box(b,r+.015,.411,z,.007,.079,.011,'slate')
    light(b,l+.123,.207,.2,.139,.068)
  }
  opening(b,-.256,.001,.199,.108,.145);opening(b,.233,.001,.199,.107,.146)
}
function chimneyDuplex(b){
  cottage(b,-.194,-.011,.313,.369,.268,.117,'#aa886c','slate')
  cottage(b,.180,-.046,.302,.323,.242,.094,'wood','snow')
  const profile=[[-.071,.0],[.068,0],[.067,.386],[.046,.451],[.041,.594],[-.05,.594],[-.05,.445],[-.077,.388]]
  prism(b,profile,-.133,.098,'#856e62')
  box(b,-.004,.594,-.018,.133,.043,.27,'slate')
  for(const z of [-.077,.043])
    b.pot([-.003,.606,z],[[.04,0],[.037,.063],[.047,.067],[.046,.083],[.029,.083],[.026,.061]],'brick',7)
  for(const [x,z] of [[-.20,.179],[.181,.122]]){
    opening(b,x-.042,0,z,.091,.17);light(b,x+.061,.177,z+.006,.068,.07)
  }
  box(b,.003,.015,.19,.093,.03,.13,'slate')
}
function frostgateFlats(b){
  trimmedArch(b,0,.002,.549,.218,.218,.336,.32,'slate',.392)
  box(b,.012,.466,.002,.591,.157,.341,'wood')
  for(const x of [-.171,0,.169])light(b,x,.487,.177,.094,.09)
  const top=[[-.32,.544],[.324,.544],[.266,.628],[.201,.656],[-.241,.648]]
  prism(b,top,-.208,.211,'deep')
  prism(b,[[-.288,.590],[.294,.590],[.254,.645],[.201,.668],[-.242,.662]],-.195,.202,'snow')
  for(const x of [-.226,.226]){
    box(b,x,.18,.169,.051,.36,.024,'#788b93')
    box(b,x,.35,.178,.076,.034,.026,'ice')
  }
}
function sledwrightHouse(b){
  const x=-.138
  prism(b,[[x-.154,0],[x+.154,0],[x+.154,.322],[x-.154,.39]],-.196,.164,'wood')
  opening(b,x,.001,.17,.12,.174)
  light(b,x,.261,.168,.118,.080)
  // The runner is visible from either side of the open workshop under a raked roof.
  const canopy=[[-.326,.405],[.355,.251],[.355,.279],[-.325,.437]]
  prism(b,canopy,-.22,.211,'slate')
  prism(b,[[-.306,.433],[.296,.294],[.280,.316],[-.29,.450]],-.211,.171,'snow')
  for(const z of [-.149,.145])box(b,.314,.123,z,.037,.248,.039,'wood')
  for(const x of [.103,.239]){
    const yz=[[-.153,.009],[.103,.009],[.183,.032],[.216,.087],[.204,.097],[.164,.055],[.09,.037],[-.153,.033]]
    b.hull([x-.011,x+.011].map(dx=>yz.map(([z,y])=>[dx,y,z]).reverse()),'slate')
    for(const z of [-.106,.071])box(b,x,.056,z,.022,.049,.024,'end')
  }
  for(const z of [-.113,-.056,.001,.058])box(b,.171,.088,z,.184,.021,.039,'end')
}
function cornerOriel(b){
  const blockOutline=[[-.239,0],[.137,0],[.239,.104],[.239,.472],[-.238,.471]]
  // The splayed corner bay has three real faces and its own projecting cap.
  prism(b,blockOutline,-.153,.139,'#9a8581')
  box(b,-.001,.48,-.006,.527,.033,.341,'slate')
  box(b,-.021,.518,-.015,.45,.055,.279,'snow')
  opening(b,-.128,0,.144,.122,.189)
  const bay=(y,xr,zr)=>[[.1-xr,y,.122],[.10+xr,y,.122],[.10+xr,y,.122+zr*.55],[.10+xr*.52,y,.122+zr],[.10-xr*.63,y,.122+zr],[.10-xr,y,.122+zr*.56]].reverse()
  b.hull([bay(.223,.055,.026),bay(.293,.128,.161),bay(.419,.127,.16)],'wood')
  box(b,.092,.364,.284,.10,.069,.009,'flax')
  box(b,.091,.362,.291,.012,.077,.008,'rind')
  b.hull([bay(.415,.144,.182),bay(.439,.144,.182),bay(.477,.062,.047)],'deep')
  light(b,-.131,.351,.146,.088,.104)
}
function bathCourt(b){
  cottage(b,-.167,-.134,.298,.208,.213,.067,'wood','snow')
  cottage(b,.138,-.132,.256,.201,.179,.073,'#9b7e69','slate')
  opening(b,-.127,0,-.023,.084,.137)
  for(const x of [-.292,.255])box(b,x,.084,.046,.045,.169,.305,'wood')
  // Communal slatted tub, exterior steps and a chimney stove share the sheltered court.
  const tx=-.026,tz=.085
  b.pot([tx,.008,tz],[[.129,0],[.153,.018],[.156,.132],[.15,.149],[.128,.15],[.123,.107],[0,.106]],'end',10)
  b.pot([tx,.066,tz],[[.156,0],[.16,.006],[.157,.02]],'slate',10)
  b.pot([tx,.12,tz],[[.127,0],[.127,.004],[0,.004]],'sea',10)
  for(const [z,h,w] of [[.29,.04,.119],[.244,.079,.139]])box(b,-.018,h/2,z,w,h,.054,'wood')
  box(b,.18,.061,.002,.096,.124,.105,'slate')
  beam(b,[.187,.109,.011],[.183,.345,.016],.015,'tar')
}
function gateLodge(b){
  trimmedArch(b,0,.094,.366,.166,.193,.31,.224,'clay',.37)
  for(const x of [-.237,.237]){
    box(b,x,.181,-.033,.148,.362,.43,'sand')
    box(b,x,.372,-.03,.168,.036,.461,'clay')
    opening(b,x,.147,.187,.057,.083,'wood')
    for(const z of [-.193,-.076,.047,.166])box(b,x,.415,z,.129,.064,.043,'sand')
  }
  box(b,0,.385,.093,.378,.031,.234,'sand')
  for(const x of [-.115,0,.115])box(b,x,.42,.188,.063,.058,.048,'clay')
  box(b,-.214,.011,.229,.137,.022,.068,'sand')
}
function cliffVillage(b){
  const rock=[[-.399,0],[.391,0],[.369,.18],[.275,.28],[.241,.426],[.159,.455],[.109,.551],[-.01,.579],[-.101,.48],[-.203,.471],[-.235,.373],[-.352,.319]]
  prism(b,rock,-.161,.088,'#be8e75')
  for(const [x,y,w] of [[-.231,.134,.118],[-.046,.091,.131],[.189,.171,.129],[-.144,.336,.099],[.073,.382,.109]]){
    opening(b,x,y,.09,w,.085,'rind')
    box(b,x,y-.008,.118,w+.057,.02,.091,'sand')
    box(b,x,y+.072,.104,w+.032,.013,.036,'#daa98a')
  }
  for(const x of [-.061,.006])beam(b,[x,.01,.20],[x-.014,.346,.114],.008,'wood',5)
  for(let i=0;i<6;i++)beam(b,[-.065-i*.002,.041+i*.05,.193-i*.014],[.005-i*.002,.041+i*.05,.193-i*.014],.007,'end',5)
  prism(b,[[-.418,0],[-.227,0],[-.232,.084],[-.295,.115],[-.395,.071]],.047,.184,'#d3a385')
}
function pottersRooms(b){
  box(b,-.059,.132,-.024,.411,.263,.352,'clay')
  box(b,-.059,.272,-.024,.44,.037,.373,'sand')
  box(b,-.16,.363,-.068,.174,.158,.216,'sand')
  box(b,-.16,.448,-.068,.197,.028,.233,'brick')
  opening(b,-.125,0,.157,.126,.198)
  light(b,-.159,.363,.048,.082,.052)
  // Vessel profiles at a roof landing, with the cooling hearth built against the side wall.
  for(const [x,z,r,h] of [[-.009,-.104,.044,.107],[.07,.013,.048,.126],[-.001,.089,.036,.089]])
    b.pot([x,.289,z],[[r*.42,0],[r*.58,.009],[r,h*.40],[r*.91,h*.68],[r*.45,h*.85],[r*.5,h],[r*.28,h],[r*.26,h*.87]],'brick',7)
  b.pot([.181,0,.01],[[.109,0],[.111,.13],[.092,.198],[.05,.253],[.036,.29],[.037,.314],[.021,.314],[.02,.277]],'brick',10)
  opening(b,.184,0,.118,.075,.085,'tar')
  blockStool(b,.178,.154)
}
function blockStool(b,x,z){
  box(b,x,.05,z,.131,.028,.068,'end')
  for(const dx of [-.043,.044])box(b,x+dx,.023,z,.022,.046,.052,'wood')
}
function dovecoteHome(b){
  const x=-.041,z=-.023
  b.pot([x,0,z],[[0,0],[.189,0],[.197,.103],[.171,.318],[.132,.551],[.128,.593],[0,.593]],'sand',10)
  for(const [y,r] of [[.241,.181],[.418,.156],[.58,.135]])
    b.pot([x,y,z],[[r-.003,0],[r+.01,.006],[r+.007,.022],[r-.004,.027]],'clay',10)
  for(const [y,r,n] of [[.306,.174,7],[.468,.149,6]]){
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n+.18,c=Math.cos(a),s=Math.sin(a)
      b.rod([x+c*(r-.012),y,z+s*(r-.012)],[x+c*(r+.003),y,z+s*(r+.003)],.02,'rind',.02,7)
      beam(b,[x+c*r,y-.034,z+s*r],[x+c*(r+.045),y-.034,z+s*(r+.045)],.008,'wood',5)
    }
  }
  b.pot([x,.591,z],[[.151,0],[.157,.017],[.121,.056],[.049,.096],[0,.104]],'clay',10)
  box(b,.145,.094,.019,.191,.188,.225,'clay')
  box(b,.145,.192,.019,.212,.026,.241,'sand')
  opening(b,.143,0,.136,.088,.134)
}
function clothshadeLane(b){
  for(const [x,w,h,d] of [[-.226,.191,.298,.427],[.217,.159,.376,.391]]){
    box(b,x,h/2,0,w,h,d,'sand')
    box(b,x,h+.012,0,w+.027,.032,d+.025,'clay')
    opening(b,x,0,d/2+.002,.083,.162)
    light(b,x,h-.061,d/2+.006,.071,.058)
  }
  // Three fabric spans are spaced apart along the alley, each hanging in a true shallow catenary.
  for(const [z,tint] of [[-.142,'flax'],[-.020,'sea'],[.123,'brick']]){
    const section=dz=>[[-.146,.329,z+dz],[-.033,.296,z+dz],[.044,.31,z+dz],[.165,.381,z+dz],[.164,.391,z+dz],[.042,.318,z+dz],[-.033,.306,z+dz],[-.146,.34,z+dz]]
    b.hull([section(-.045),section(.043)],tint)
  }
  box(b,0,.008,-.002,.222,.015,.415,'#d7b897')
}
function reedVaults(b){
  // Long shared walls carry a pair of woven barrel roofs. End walls have independent doors.
  for(const [x,r,length] of [[-.153,.157,.427],[.152,.132,.356]]){
    const arch=[[x-r,0],[x+r,0],[x+r,.171]]
    for(let j=1;j<=8;j++){
      const a=j*Math.PI/8
      arch.push([x+Math.cos(a)*r,.17+Math.sin(a)*r*.96])
    }
    prism(b,arch,-length/2,length/2,'#cfa783')
    const band=(z,ink,thick,offset=0)=>{
      for(let i=0;i<8;i++){
        const a=i*Math.PI/8,c=(i+1)*Math.PI/8
        const tip=(t,off)=>[x+Math.cos(t)*(r+off),.17+Math.sin(t)*(r*.96+off)]
        prism(b,[tip(c,offset),tip(a,offset),tip(a,offset+.013),tip(c,offset+.013)],z-thick/2,z+thick/2,ink)
      }
    }
    band(0,'ochre',length+.027)
    for(const z of [-.155,-.03,.097].filter(z=>Math.abs(z)<length/2-.005))band(z,'wood',.014,.014)
    opening(b,x-.022,.001,length/2+.003,.092,.158)
    opening(b,x+.074,.188,length/2+.003,.039,.044,'rind')
  }
}
function guestIwan(b){
  box(b,0,.017,0,.491,.033,.417,'sand')
  box(b,0,.199,-.151,.432,.342,.044,'clay')
  for(const x of [-.196,.196])box(b,x,.206,-.029,.049,.358,.251,'clay')
  trimmedArch(b,0,.116,.492,.289,.204,.435,.095,'deep',.479)
  // A contrasting outer frame and slender blue inner jambs keep the deep guest alcove apparent.
  for(const x of [-.219,.219])box(b,x,.245,.17,.025,.472,.014,'#91b8ac')
  box(b,0,.464,.17,.458,.02,.014,'#91b8ac')
  box(b,0,.491,.091,.512,.038,.18,'sand')
  opening(b,0,.133,-.124,.107,.151,'#987d66')
  box(b,0,.088,-.078,.257,.079,.078,'rind')
  box(b,0,.136,-.075,.257,.025,.088,'brick')
  box(b,0,.031,.226,.341,.062,.106,'clay')
}
export const uplandRecipes=[
  ['cooper-roundhouse','White Reach','structure','housing cooper trade round workshop cask',cooperRoundhouse],
  ['sawtooth-weavers-rooms','White Reach','structure','housing terrace weavers northlight sawtooth trade',sawtoothRooms],
  ['chimney-back-duplex','White Reach','structure','housing duplex shared chimney hearth winter',chimneyDuplex],
  ['frostgate-flats','White Reach','structure','housing flats arch passage gateway',frostgateFlats],
  ['sledwright-through-house','White Reach','structure','housing sledwright open workshop runner',sledwrightHouse],
  ['corner-oriel-rooms','White Reach','structure','housing corner bay oriel overhang',cornerOriel],
  ['winter-bath-court','White Reach','structure','housing bath court wash tub shelters',bathCourt],
  ['caravanserai-gate-lodge','Ochre March','structure','housing travelers caravanserai gate lodge',gateLodge],
  ['cliff-pocket-village','Ochre March','structure','housing rock cut cliff ledge village',cliffVillage],
  ['potters-roof-rooms','Ochre March','structure','housing kiln pottery living rooms terrace',pottersRooms],
  ['dovecote-family-tower','Ochre March','structure','housing pigeon dovecote tower perch',dovecoteHome],
  ['clothshade-lane','Ochre March','structure','housing lane shade cloth span',clothshadeLane],
  ['reed-vault-bunks','Ochre March','structure','housing reed vault workers bunks',reedVaults],
  ['blue-tile-guest-iwan','Ochre March','structure','housing arcaded guest iwan blue tile alcove',guestIwan]
]

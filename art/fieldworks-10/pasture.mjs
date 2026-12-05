// Original livestock, grazing and fruit-growing miniatures for Crownreach.
const pole=(b,a,c,r,ink='wood',end=r)=>b.rod(a,c,r,ink,end,7)
const plank=(b,p,size,ink,rotation=[0,0,0])=>b.box(p,size,ink,rotation,.012)
const oval=(b,p,r,ink,tilt=0)=>b.orb(p,r,ink,[0,0,tilt])
function legs(b,feet,hips,ink,hoof,r){
  feet.forEach(([x,z],i)=>{
    const [u,h,v]=hips[i],knee=[x+(u-x)*.28,h*.47,z+(v-z)*.45]
    pole(b,[u,h,v],knee,r,ink,r*.78)
    pole(b,knee,[x,.043,z],r*.78,ink,r*.60)
    oval(b,[x+.010,.027,z],[r*1.10,.026,r*.78],hoof)
  })
}
function eye(b,x,y,z){
  for(const side of [-1,1])oval(b,[x,y,side*z],[.015,.017,.010],'ink')
}
function ram(b){
  legs(b,[[-.246,-.115],[-.18,.13],[.15,-.119],[.246,.123]],[[-.223,.278,-.10],[-.225,.28,.10],[.179,.29,-.10],[.187,.28,.10]],'rind','tar',.046)
  oval(b,[-.065,.365,0],[.324,.222,.205],'flax')
  for(const [x,y,z,r] of [[-.272,.34,.064,.13],[-.205,.447,.071,.12],[-.085,.469,.088,.12],[.067,.453,.080,.13],[.157,.34,.12,.12]]){
    for(const s of [-1,1])oval(b,[x,y,z*s],[r,r*.91,r*.83],'flax')
  }
  oval(b,[.233,.421,0],[.154,.19,.147],'sand',-.23)
  oval(b,[.314,.434,0],[.137,.101,.102],'rind',-.32)
  for(const s of [-1,1]){
    oval(b,[.211,.491,s*.138],[.085,.035,.043],'rind',-.28)
    const pts=Array.from({length:10},(_,i)=>{
      const t=i/9,a=t*Math.PI*1.59+.55,r=.115-.041*t
      return [.23+r*Math.cos(a),.501+r*Math.sin(a),s*(.105+.085*t)]
    })
    for(let i=1;i<pts.length;i++)pole(b,pts[i-1],pts[i],.039-.0029*(i-1),'ochre',.039-.0029*i)
  }
  eye(b,.348,.466,.097)
}
function sow(b){
  legs(b,[[-.235,-.10],[-.242,.128],[.105,-.095],[.146,.137]],[[-.23,.179,-.091],[-.23,.176,.11],[.13,.192,-.09],[.13,.187,.109]],'clay','rind',.040)
  oval(b,[-.051,.256,0],[.324,.163,.168],'#be8270')
  oval(b,[.228,.240,0],[.175,.137,.126],'#cc8e76',-.2)
  oval(b,[.363,.208,0],[.059,.051,.097],'#9b6258')
  for(const s of [-1,1]){
    b.hull([s*.046,s*.11].sort((a,c)=>a-c).map(z=>[[.165,.339,z],[.281,.324,z],[.22,.427,z]]),'#a96858')
    oval(b,[.413,.213,.039*s],[.010,.008,.009],'rind')
  }
  eye(b,.294,.279,.102)
  b.hoop([-.366,.30,0],.044,.011,'#b27662',[.22,-.3,0])
  // A suckling's smaller feet and upturned face distinguish the pair at map zoom.
  for(const x of [-.173,-.016])for(const z of [.173,.259])pole(b,[x,.084,z],[x,.014,z],.015,'clay')
  oval(b,[-.090,.106,.213],[.136,.078,.071],'#dfab8f')
  oval(b,[.032,.124,.198],[.080,.059,.053],'#dfab8f',.19)
  oval(b,[.090,.135,.179],[.032,.025,.037],'#bd816e')
  oval(b,[.031,.172,.233],[.025,.032,.012],'clay',-.30)
}
function donkey(b){
  legs(b,[[-.269,-.095],[-.170,.116],[.159,-.101],[.23,.118]],[[-.249,.334,-.082],[-.218,.334,.093],[.155,.336,-.082],[.169,.335,.092]],'slate','tar',.041)
  oval(b,[-.058,.369,0],[.299,.145,.139],'slate')
  oval(b,[.168,.475,0],[.108,.170,.101],'slate',-.29)
  oval(b,[.245,.578,0],[.131,.090,.090],'slate',-.19)
  oval(b,[.342,.545,0],[.091,.062,.073],'sand',-.22)
  for(const s of [-1,1]){
    b.orb([.197,.70,s*.054],[.036,.129,.026],'slate',[s*.23,0,.13+s*.09])
    b.orb([.217,.709,s*.06],[.022,.084,.017],'#be9678',[s*.23,0,.13+s*.09])
  }
  pole(b,[-.317,.431,0],[-.381,.205,0],.020,'rind',.012)
  oval(b,[-.384,.174,0],[.031,.059,.021],'tar')
  for(const s of [-1,1])pole(b,[.131,.494,s*.08],[.245,.44,0],.014,'brick')
  b.pot([.238,.383,0],[[.034,0],[.024,.04],[.009,.058],[0,.06]],'brass',8)
  eye(b,.285,.595,.081)
}
function collie(b){
  legs(b,[[-.223,-.081],[-.151,.091],[.212,-.085],[.277,.084]],[[-.177,.231,-.064],[-.180,.232,.069],[.141,.227,-.064],[.162,.23,.07]],'sand','flax',.029)
  oval(b,[-.021,.265,0],[.237,.100,.086],'#514c42',-.10)
  for(const s of [-1,1])oval(b,[-.162,.224,s*.058],[.072,.081,.040],'rind',-.34)
  oval(b,[.152,.279,0],[.105,.117,.092],'flax',-.36)
  oval(b,[.239,.29,0],[.096,.081,.068],'rind',-.24)
  oval(b,[.319,.264,0],[.082,.041,.049],'flax',-.21)
  oval(b,[.383,.253,0],[.023,.023,.035],'tar')
  for(const s of [-1,1])b.hull([s*.023,s*.063].sort((a,c)=>a-c).map(z=>[[.179,.352,z],[.255,.343,z],[.187,.436,z]]),'tar')
  oval(b,[-.292,.283,0],[.135,.059,.054],'rind',.37)
  oval(b,[-.398,.247,.013],[.069,.031,.039],'flax',.25)
  eye(b,.275,.305,.059)
}
function hen(b){
  // The flattened nest and half-hidden eggs read differently from the standing paddy birds.
  b.pot([-.012,0,0],[[0,0],[.172,.006],[.239,.042],[.217,.065],[.156,.042],[0,.027]],'ochre',11)
  for(const [x,z,turn] of [[-.137,.153,-.7],[.014,.193,0],[.156,.119,.75]])
    b.orb([x,.063,z],[.071,.012,.016],'end',[0,turn,0])
  oval(b,[.109,.061,.119],[.046,.034,.037],'flax',-.34)
  oval(b,[.031,.059,.153],[.043,.034,.037],'flax',.33)
  oval(b,[-.014,.139,-.013],[.175,.120,.139],'#b88450',-.23)
  for(const s of [-1,1])oval(b,[-.025,.15,s*.093],[.135,.060,.054],'end',.27)
  for(const [x,y,z,t] of [[-.16,.231,-.044,-.85],[-.201,.221,.012,-.97],[-.147,.236,.06,-.72]])oval(b,[x,y,z],[.068,.025,.048],'kelp',t)
  oval(b,[.108,.260,-.015],[.078,.093,.07],'clay')
  for(const [x,y] of [[.071,.344],[.108,.358],[.139,.349]])oval(b,[x,y,-.015],[.020,.032,.018],'brick')
  b.hull([-.038,.017].map(z=>[[.155,.249,z],[.217,.268,z],[.157,.281,z]]),'ochre')
  oval(b,[.152,.234,.001],[.026,.031,.027],'brick')
  oval(b,[.137,.277,.047],[.012,.013,.008],'ink')
}
function shearing(b){
  for(const x of [-.27,.26])for(const z of [-.115,.117])pole(b,[x,.014,z],[.90*x,.267,.91*z],.030,'wood')
  plank(b,[0,.274,0],[.71,.063,.316],'end')
  oval(b,[-.137,.313,.003],[.185,.069,.151],'flax',.12)
  for(const [x,y,z] of [[-.241,.352,.041],[-.156,.367,.077],[-.062,.346,.073],[-.077,.331,-.068]])oval(b,[x,y,z],[.075,.051,.077],'flax')
  // Folded fleece falls over the edge of the shearing board.
  oval(b,[-.139,.262,.152],[.136,.111,.047],'sand')
  b.hoop([.127,.321,.008],.028,.008,'slate',[Math.PI/2,0,0])
  for(const s of [-1,1])b.hull([.325,.335].map(y=>[[.134,y,s*.024],[.22,y,s*.048],[.30,y,s*.018],[.23,y,s*.018]]),'slate')
}
function trough(b){
  // A broad trough carved into an asymmetric stone block, with a distinct wet interior.
  const section=(x,w,h)=>[[x,.019,-w*.79],[x,.021,w*.79],[x,h-.014,w],[x,h,w*.72],[x,.074,w*.57],[x,.074,-w*.57],[x,h,-w*.72],[x,h-.014,-w]]
  b.hull([section(-.46,.137,.157),section(-.37,.192,.199),section(.305,.183,.193),section(.445,.138,.145)].map(row=>row.reverse()),'slate')
  for(const x of [-.397,.391])plank(b,[x,.112,0],[.095,.155,.260],'#79847d')
  plank(b,[-.004,.119,0],[.681,.012,.20],'#86ada5')
  pole(b,[-.34,.015,-.222],[-.34,.362,-.222],.039,'wood')
  pole(b,[-.34,.345,-.222],[-.337,.33,-.087],.025,'end')
}
function byre(b){
  for(const x of [-.36,.36]){
    for(const z of [-.218,.218])pole(b,[x,0,z],[x,z<0 ? .527 : .612,z],.038,'wood')
  }
  for(const x of [-.305,-.185,-.065,.055,.175,.295])plank(b,[x,.257,-.221],[.116,.484,.052],'end')
  for(const z of [-.159,-.058,.043,.144])plank(b,[-.358,.203,z],[.047,.375,.094],'rind')
  // The roof extends over the open leeward loafing bay.
  b.hull([-.415,.421].map(x=>[[x,.534,-.30],[x,.652,.298],[x,.619,.302],[x,.492,-.30]]),'kelp')
  for(const x of [-.359,-.107,.146,.363])pole(b,[x,.539,-.293],[x,.656,.289],.018,'leaf')
  pole(b,[-.368,.589,.222],[.37,.589,.222],.031,'wood')
  oval(b,[-.144,.038,-.06],[.173,.047,.134],'ochre')
}
function vine(b){
  b.pot([0,0,0],[[0,0],[.234,.004],[.241,.027],[.148,.057],[0,.063]],'rind',9)
  pole(b,[-.02,.038,.013],[.03,.278,0],.045,'wood',.036)
  for(const [x,y,z] of [[-.223,.397,.078],[.204,.439,.048],[.073,.373,-.173]]){
    pole(b,[.033,.243,0],[x*.58,.299,z*.56],.034,'wood',.021)
    pole(b,[x*.58,.299,z*.56],[x,y,z],.023,'wood',.012)
    // Broad toothed blades break the outline; the yellow-green midrib points out of the crown.
    for(const [turn,rise,color] of [[-.70,.017,'kelp'],[.87,.063,'leaf'],[2.71,.082,'kelp']]){
      const blade=[[0,0],[.038,-.053],[.059,-.041],[.088,-.064],[.111,-.037],[.153,.003],[.105,.029],[.079,.055],[.045,.038],[.029,.050]]
      const vertex=(u,v,thick)=>[x+u*Math.cos(turn)-v*Math.sin(turn),y+rise+u*.14-Math.abs(v)*.36+thick,z+u*Math.sin(turn)+v*Math.cos(turn)]
      b.hull([0,.009].map(t=>blade.map(([u,v])=>vertex(u,v,t)).reverse()),color)
      pole(b,vertex(0,0,.01),vertex(.134,0,.01),.005,'mint',.003)
      pole(b,[x,y,z],vertex(.006,.004,.006),.006,'wood')
    }
    // A handful of berries defines the hanging tapered bunch without filling the canopy.
    for(const [dx,dy] of [[-.033,-.039],[.031,-.046],[0,-.083],[.001,-.117]])oval(b,[x+dx,y+dy,z+.027],[.033,.031,.035],'#72576c')
  }
}
function hod(b){
  const stations=[[0,.08,.046],[.035,.097,.055],[.31,.172,.103],[.412,.182,.109]]
  b.hull(stations.map(([y,w,d])=>[[-w,y,-d],[w,y,-d],[w,y,d],[-w,y,d]].reverse()),'ochre')
  b.hull([.403,.419].map(y=>[[-.178,y,-.105],[.178,y,-.105],[.178,y,.105],[-.178,y,.105]].reverse()),'rind')
  for(const y of [.109,.223,.322]){
    const t=(y-.035)/.275,w=.097+t*.075,d=.055+t*.048
    pole(b,[-w,y,d+.003],[w,y,d+.003],.008,'end')
    pole(b,[w+.003,y,d],[w+.003,y,-d],.008,'end')
  }
  for(const s of [-1,1]){
    pole(b,[s*.082,.057,.067],[s*.167,.411,.117],.012,'end')
    b.hoop([s*.068,.225,-.089],.086,.012,'wood',[0,Math.PI/2,0])
  }
  for(const [x,z,y] of [[-.095,-.035,.425],[-.024,.033,.430],[.043,-.038,.423],[.099,.028,.428],[-.055,-.011,.462],[.039,.011,.462]])oval(b,[x,y,z],[.045,.034,.044],'#795c70')
}
function orchardLadder(b){
  // Two converging ladder rails and a single rear pole leave space to straddle a branch.
  for(const s of [-1,1]){
    pole(b,[s*.270,0,.146],[s*.074,.845,-.045],.025,'wood',.018)
    pole(b,[s*.271,.016,.144],[s*.255,.071,.132],.029,'slate')
  }
  pole(b,[.133,.017,-.362],[0,.852,-.047],.030,'end',.021)
  for(let i=1;i<=5;i++){
    const t=i/6.2,w=.27-.196*t,h=.845*t,z=.146-.191*t
    pole(b,[-w,h,z],[w,h,z],.018,'end')
  }
  pole(b,[-.085,.823,-.040],[.085,.823,-.040],.021,'tar')
  b.pot([.186,.427,.087],[[.064,0],[.079,.102],[.077,.116],[.061,.103],[.046,.017],[0,.017]],'ochre',9)
  b.hoop([.181,.56,.087],.058,.009,'wood')
}
function graftBench(b){
  for(const x of [-.292,.287])for(const z of [-.112,.111])pole(b,[x,.012,z],[x,.294,z],.026,'wood')
  plank(b,[0,.304,0],[.70,.039,.295],'wood')
  plank(b,[-.123,.156,0],[.375,.027,.199],'end')
  for(const [x,h,lean] of [[-.247,.232,-.06],[-.083,.162,.037],[.074,.206,.044]]){
    b.pot([x,.323,0],[[.042,0],[.063,.103],[.070,.111],[.069,.127],[0,.127]],'brick',8)
    pole(b,[x,.432,0],[x+lean,.429+h,0],.015,'end',.008)
    pole(b,[x+lean*.66,.435+h*.57,0],[x-.054,.48+h*.64,.013],.009,'wood',.005)
    oval(b,[x+lean,.432+h,.014],[.027,.035,.011],'leaf',-.41)
    pole(b,[x+lean*.45,.434+h*.4,0],[x+lean*.49,.439+h*.46,0],.018,'flax')
  }
  b.box([.241,.336,.015],[.121,.024,.079],'flax',[0,.2,0])
}
function citrusCloche(b){
  // An open, curved straw shelter leaves the dwarf citrus and its orange fruit visible at board zoom.
  b.pot([-.045,0,.048],[[.103,0],[.129,.096],[.143,.104],[.140,.122],[0,.122]],'clay',9)
  pole(b,[-.046,.108,.050],[-.04,.316,.032],.023,'wood')
  for(const [x,y,z] of [[-.132,.304,.064],[.055,.335,.035],[-.040,.416,.027]])oval(b,[x,y,z],[.118,.083,.088],'kelp',x)
  for(const [x,y,z] of [[-.160,.279,.117],[.084,.305,.105],[-.044,.367,.114]])oval(b,[x,y,z],[.039,.041,.035],'#d88843')
  const curve=(a,t,extra=0)=>[(.263-.052*t+extra)*Math.cos(a),.01+.52*t,(.242-.056*t+extra)*Math.sin(a)-.037]
  for(let i=0;i<7;i++){
    const a=Math.PI+(i-.3)*Math.PI/7.45,c=a+.38
    b.hull([0,1].map(t=>[curve(a,t),curve(c,t),curve(c,t,.024),curve(a,t,.024)]),'sand')
    pole(b,curve(a,0),curve(a,1.04),.012,'ochre')
  }
  for(const t of [.29,.82])for(let i=0;i<7;i++){
    const a=Math.PI+(i-.3)*Math.PI/7.45
    pole(b,curve(a,t),curve(a+.414,t),.009,'wood')
  }
}
function nutWindrower(b){
  // A fork handle carries an open egg-shaped wire reel; three windfallen nuts sit inside.
  pole(b,[-.390,.572,0],[-.071,.24,0],.026,'end',.018)
  for(const s of [-1,1])pole(b,[-.071,.24,0],[.205,.153,s*.164],.014,'slate')
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5
    const p=(r,z)=>[.202+r*Math.cos(a),.145+r*Math.sin(a),z]
    const nodes=[p(.037,-.151),p(.093,-.102),p(.135,-.033),p(.135,.033),p(.093,.102),p(.037,.151)]
    for(let j=1;j<nodes.length;j++)pole(b,nodes[j-1],nodes[j],.008,'slate')
  }
  for(const z of [-.149,.149])b.rod([.202,.145,z-.015],[.202,.145,z+.015],.043,'end',.043,8)
  for(const [x,z] of [[.15,-.036],[.215,.031],[.263,-.061]])oval(b,[x,.082,z],[.035,.039,.031],'ochre',x)
}
export const pastureRecipes=[
  ['fell-ram','White Reach','animal','pasture upland wool ram flock',ram],
  ['reedbed-sow','Rainward Weald','animal','pasture pig sow piglet litter reeds',sow],
  ['bell-donkey','Ochre March','animal','ranch livestock donkey long ears bell',donkey],
  ['fold-collie','Tern March','animal','ranch collie working sheepdog herd',collie],
  ['broody-hen','Tern March','animal','pasture poultry hen eggs nesting',hen],
  ['shearing-bench','White Reach','prop','ranch shearing wool fleece shears bench',shearing],
  ['pasture-trough','Ochre March','prop','pasture stock trough water stone',trough],
  ['windbreak-byre','White Reach','structure','ranch pasture open shelter byre stock',byre],
  ['goblet-vine','Ochre March','prop','vineyard crop grapes bush vine',vine],
  ['grape-hod','Ochre March','prop','vineyard vintage harvest carrying hod',hod],
  ['orchard-tripod-ladder','Tern March','prop','orchard picking steps ladder pail',orchardLadder],
  ['grafting-bench','Tern March','structure','orchard nursery scions grafting rootstock',graftBench],
  ['citrus-cloche','Ochre March','prop','orchard dwarf citrus shelter wind screen',citrusCloche],
  ['nut-windrower','Tern March','prop','orchard nut gathering roller windfall',nutWindrower]
]

// Original Tern and Rainward craft miniatures. Parcel fronts face +Z.
import {SphereGeometry} from 'three'

const box=(b,x,y,z,w,h,d,c,rot=[0,0,0])=>b.box([x,y,z],[w,h,d],c,rot,0)
const peg=(b,a,e,r,c,t=r,sides=6)=>b.rod(a,e,r,c,t,sides)
const post=(b,x,z,lo,hi,r,c,t=r)=>peg(b,[x,lo,z],[x,hi,z],r,c,t)
const round=(b,p,s,c,rot=[0,0,0])=>b.add(new SphereGeometry(1,7,4),c,p,rot,s)
function prism(b,outline,z,d,c){
  b.hull([z,z+d].map(p=>outline.map(([x,y])=>[x,y,p])),c)
}
function shellBorer(b){
  // The shell blank rests on a log directly under the weighted spindle of a pump drill.
  b.pot([0,0,0],[[0,0],[.142,0],[.154,.035],[.122,.211],[.136,.231],[0,.231]],'wood',9)
  round(b,[.005,.237,.008],[.099,.023,.066],'snow',[0,.2,0])
  for(const x of [-.052,-.014,.024])post(b,x,.027,.254,.258,.011,'rind')
  post(b,.023,.005,.259,.327,.004,'slate',.011)
  post(b,.023,.005,.324,.617,.012,'wood')
  b.pot([.023,.327,.005],[[0,0],[.091,0],[.106,.018],[.081,.042],[0,.042]],'slate',9)
  box(b,.023,.453,.005,.405,.024,.043,'end')
  for(const s of [-1,1])peg(b,[.023+s*.187,.46,.005],[.023,.612,.006],.006,'flax')
  for(const [x,z] of [[.173,.084],[.205,-.012],[-.16,.139]]){
    post(b,x,z,0,.019,.031,'sand');post(b,x,z+.002,.019,.022,.007,'rind')
  }
}
function netter(b){
  // A net panel hangs from a corked headline. Only the lower working corner reaches the netter's lap.
  for(const [x,h] of [[-.237,.494],[.232,.577]]){
    box(b,x,.025,-.07,.099,.05,.146,'wood');post(b,x,-.071,.025,h,.014,'rind')
  }
  const knot=(i,j)=>{const x=-.225+i*.073+j*.014;return [x,.465+i*.0105-j*.053,-.067+j*.035]}
  peg(b,knot(0,0),knot(6,0),.008,'rind')
  for(let i=0;i<7;i++){
    const q=knot(i,0)
    if(i%2===0)round(b,q,[.027,.018,.019],'ochre')
    peg(b,q,knot(i,Math.min(4,8-i)),.004,'sea',.004,4)
  }
  for(let diagonal=1;diagonal<=7;diagonal++){
    const first=Math.max(0,diagonal-6),last=Math.min(4,diagonal)
    peg(b,knot(diagonal-first,first),knot(diagonal-last,last),.004,'sea',.004,4)
  }
  const x=-.182,z=.152
  box(b,x,.107,z,.121,.023,.11,'wood');box(b,x,.049,z,.077,.098,.083,'rind')
  for(const side of [-1,1]){
    peg(b,[x+.014,.132,z],[x+.074,.1,z+side*.042],.025,'slate')
    peg(b,[x+.074,.10,z+side*.042],[x+.059,.027,z+side*.063],.019,'slate')
    box(b,x+.073,.015,z+side*.063,.067,.030,.04,'rind')
  }
  round(b,[x,.209,z],[.063,.097,.052],'clay',[0,0,-.24])
  round(b,[x+.027,.325,z],[.049,.061,.047],'skin')
  round(b,[x+.019,.356,z],[.058,.03,.055],'slate')
  for(const [side,target] of [[-1,[-.071,.295,.048]],[1,[-.069,.25,.083]]]){
    const elbow=[x+.044,.213,z+side*.052]
    peg(b,[x+.001,.254,z+side*.032],elbow,.021,'clay')
    peg(b,elbow,target,.014,'skin')
  }
  peg(b,[-.091,.24,.104],[-.027,.28,.049],.009,'end',.005)
}
function spoonMould(b){
  box(b,-.034,.056,0,.438,.112,.286,'wood')
  box(b,-.033,.14,.003,.361,.058,.21,'slate')
  box(b,-.033,.254,-.113,.362,.197,.031,'slate',[-.22,0,0])
  for(const [y,z,vertical] of [[.172,.01,false],[.257,-.092,true]]){
    round(b,[-.102,y,z],[.055,vertical?.042:.009,vertical?.009:.042],'tar')
    box(b,.016,y,z,.183,vertical?.019:.011,vertical?.011:.019,'tar')
    round(b,[.105,y,z],[.022,vertical?.017:.008,vertical?.008:.017],'tar')
  }
  for(const x of [-.165,.099])peg(b,[x-.022,.17,-.098],[x+.022,.17,-.098],.014,'brass')
  b.pot([.249,0,.017],[[0,0],[.064,0],[.075,.046],[.087,.132],[.079,.155],[.062,.156],[.055,.104],[0,.104]],'tar',9)
  b.pot([.249,.104,.017],[[0,0],[.057,0],[0,.006]],'slate',8)
  peg(b,[.264,.126,-.044],[.315,.225,-.146],.013,'wood')
}
function dishingBed(b){
  // Horizontal wheel bed. The gap between two felloes exposes the end of an unshod spoke.
  b.pot([0,0,0],[[0,0],[.155,0],[.169,.046],[.095,.083],[.109,.173],[.187,.187],[.185,.211],[0,.211]],'rind',9)
  post(b,0,0,.206,.337,.041,'end',.036)
  const outer=.235,track=(i,r,y)=>[r*Math.cos(i*Math.PI/4),y,r*Math.sin(i*Math.PI/4)]
  for(let i=0;i<8;i++){
    peg(b,track(i,.027,.289),track(i,i===1?.201:outer,.25),.014,'end',.012)
    if(i===0||i===1)continue
    const rim=y=>[track(i,outer-.023,y),track(i+1,outer-.023,y),track(i+1,outer+.02,y),track(i,outer+.02,y)]
    b.hull([rim(.234),rim(.268)],'wood')
  }
  const stock=y=>[[.114,y,.197],[.061,y,.254],[-.051,y,.28],[-.047,y,.302],[.066,y,.288],[.145,y,.223]]
  b.hull([stock(0),stock(.034)],'end')
  box(b,.271,.029,-.027,.08,.058,.065,'rind')
  peg(b,[.283,.033,-.015],[.316,.037,.112],.012,'end')
}
function scrapingBeam(b){
  for(const [z,h] of [[-.13,.326],[.148,.151]])for(const x of [-.104,.104])
    box(b,x,h/2,z,.042,h,.043,'wood')
  peg(b,[0,.201,.233],[0,.397,-.207],.096,'rind',.102,9)
  // Irregular hide follows the crown of the beam, with both flanks drooping over the edges.
  const stations=[[-.19,.084,.394],[-.138,.177,.378],[-.067,.139,.347],[.027,.159,.305],[.12,.117,.268],[.184,.156,.24],[.217,.073,.226]]
  function band([z,w,h]){
    const top=[[-w,h-.004,z],[-w*.66,h+.083,z],[0,h+.122,z],[w*.62,h+.083,z],[w,h-.003,z]]
    return [...top,...top.map(([x,y,z])=>[x,y-.01,z]).reverse()].reverse()
  }
  b.hull(stations.map(band),'sand')
  const y=.439,z=-.014
  peg(b,[-.124,y,z],[0,y+.022,z+.013],.009,'slate',.009,5)
  peg(b,[0,y+.022,z+.013],[.129,y-.002,z+.025],.009,'slate',.009,5)
  for(const [x,j] of [[-.12,-1],[.127,1]])peg(b,[x,y,z+(j+1)*.013],[x+j*.045,y+.024,z+(j+1)*.013],.016,'wood')
}
function lacquerCupboard(b){
  for(const x of [-.206,.206])for(const z of [-.127,.131])post(b,x,z,0,.083,.023,'wood')
  box(b,0,.088,0,.481,.042,.336,'rind')
  box(b,0,.307,-.147,.461,.418,.03,'deep')
  for(const x of [-.213,.213])box(b,x,.309,-.013,.036,.426,.299,'wood')
  for(const [y,col] of [[.126,'brick'],[.255,'sea'],[.384,'brick']]){
    box(b,0,y,0,.406,.018,.259,'end')
    for(const x of [-.101,.086])
      b.pot([x,y+.009,.037],[[0,0],[.041,0],[.074,.04],[.078,.05],[.065,.053],[.034,.028],[0,.024]],col,8)
  }
  box(b,0,.53,-.013,.523,.038,.372,'sea')
  // One shutter swings clear of the trays. A small louvred vent is built into its leaf.
  const angle=-.93,cx=-.273,cz=.234
  box(b,cx,.309,cz,.23,.41,.024,'rind',[0,angle,0])
  for(const y of [.25,.295,.34,.385])box(b,cx-.008,y,cz+.01,.172,.022,.031,'end',[0,angle,0])
}
function parasolRibs(b){
  box(b,0,.04,0,.229,.08,.218,'slate')
  post(b,0,0,.066,.495,.028,'wood',.023)
  post(b,0,0,.379,.538,.014,'brass')
  const tip=a=>[.25*Math.cos(a),.374,.25*Math.sin(a)],mid=a=>[.143*Math.cos(a),.472,.143*Math.sin(a)]
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,e=(i+1)*Math.PI/5
    const ribs=[0,.525,0]
    peg(b,ribs,mid(a),.009,'end',.007,5);peg(b,mid(a),tip(a),.007,'wood',.005,5)
    peg(b,[0,.351,0],mid(a),.006,'wood',.004,4)
    if(i>=1&&i<7){
      const sheet=y=>[ribs,mid(e),tip(e),tip(a),mid(a)].map(([x,h,z])=>[x,h+y,z])
      b.hull([sheet(.003),sheet(.011)],i%2?'leaf':'mint')
    }
  }
  box(b,.13,.05,.025,.095,.1,.084,'rind')
  peg(b,[.121,.079,.032],[.147,.132,.038],.008,'flax')
}
function calabashEngraver(b){
  // A lashed hollow gourd on a low lap rest. The pointed stylus contacts the incised zigzag band.
  box(b,-.145,.11,-.063,.133,.032,.115,'wood')
  for(const x of [-.194,-.093])box(b,x,.052,-.064,.03,.104,.093,'rind')
  for(const z of [-.127,.008]){
    peg(b,[-.141,.157,-.065],[-.036,.111,z],.029,'slate')
    peg(b,[-.036,.111,z],[-.051,.038,z+.02],.022,'slate')
    box(b,-.037,.02,z+.034,.077,.04,.056,'rind')
  }
  round(b,[-.139,.234,-.057],[.074,.108,.061],'sea',[.12,0,-.18])
  round(b,[-.112,.389,-.043],[.053,.065,.048],'skin')
  round(b,[-.119,.421,-.048],[.062,.035,.055],'ochre',[-.08,.15,-.15])
  box(b,-.109,.24,.002,.099,.126,.019,'end',[.05,0,-.13])
  box(b,.096,.077,.059,.179,.154,.14,'wood')
  round(b,[.097,.215,.065],[.094,.103,.089],'ochre')
  round(b,[.109,.314,.053],[.051,.062,.054],'end')
  peg(b,[.117,.354,.048],[.144,.392,.055],.015,'wood',.008)
  const line=[[.019,.197,.108],[.053,.217,.141],[.079,.19,.149],[.111,.211,.153],[.142,.19,.143],[.165,.206,.123]]
  for(let i=1;i<line.length;i++)peg(b,line[i-1],line[i],.004,'rind',.004,4)
  for(const [start,elbow,end] of [
    [[-.142,.293,-.097],[-.067,.228,-.138],[.064,.275,.01]],
    [[-.143,.293,-.005],[-.079,.25,.077],[-.015,.258,.108]]
  ]){peg(b,start,elbow,.021,'sea');peg(b,elbow,end,.016,'skin')}
  peg(b,[-.044,.28,.098],[.054,.217,.14],.009,'rind',.002,5)
}
function silkBasin(b){
  b.pot([-.078,0,.047],[[0,0],[.128,0],[.168,.085],[.173,.127],[.162,.141],[.144,.141],[.127,.096],[0,.094]],'sea',10)
  b.pot([-.078,.096,.047],[[0,0],[.139,0],[.145,.018],[0,.018]],'mint',10)
  for(const [x,z] of [[-.141,.053],[-.082,.101],[-.05,.051],[-.151,-.004]])round(b,[x,.124,z],[.03,.019,.019],'flax',[0,x*4,0])
  for(const x of [-.158,.193]){
    box(b,x,.028,-.136,.104,.056,.139,'rind');post(b,x,-.14,.034,.397,.017,'wood')
  }
  peg(b,[-.189,.382,-.14],[.231,.382,-.14],.014,'wood')
  // Thread lies over four rails, leaving the scaffold open at the ends.
  const rail=(x,i,r)=>[x,.382+Math.cos(i*Math.PI/2+.43)*r,-.14+Math.sin(i*Math.PI/2+.43)*r]
  for(let i=0;i<4;i++){
    const a=rail(-.091,i,.105),e=rail(.139,i,.105)
    peg(b,a,e,.011,'end')
    for(const x of [-.09,.14])peg(b,[x,.382,-.14],rail(x,i,.105),.009,'wood')
    const width=i=>[rail(-.031,i,.111),rail(.071,i,.111),rail(.071,i+1,.111),rail(-.031,i+1,.111)]
    b.hull([width(i),width(i).map(([x,y,z])=>[x,.382+(y-.382)*.957,-.14+(z+.14)*.957])],'flax')
  }
  peg(b,[-.081,.136,.101],[-.009,.393,-.031],.0035,'flax',.0035,4)
  peg(b,[.225,.383,-.14],[.225,.333,-.104],.011,'brass')
  peg(b,[.222,.333,-.104],[.272,.333,-.104],.01,'wood')
}
function beadHearth(b){
  b.pot([-.041,0,-.009],[[0,0],[.132,0],[.167,.047],[.152,.16],[.125,.204],[.092,.21],[.076,.174],[0,.167]],'clay',9)
  b.pot([-.041,.168,-.009],[[0,0],[.08,0],[.073,.016],[0,.019]],'tar',8)
  for(const [x,z,r] of [[-.086,-.007,.023],[-.008,-.035,.019],[-.043,.03,.017]])round(b,[x,.188,z],[r,.014,r],'brick')
  const body=y=>[[.085,y,.034],[.143,y,.074],[.243,y,.096],[.296,y,.047],[.278,y,-.017],[.175,y,-.025]]
  b.hull([body(.013),body(.036),body(.076).map(([x,y,z])=>[x,y+(x-.09)*.073,z])],'rind')
  b.hull([body(.077),body(.092)],'end')
  peg(b,[.089,.038,.017],[.108,.064,.013],.015,'slate')
  for(const z of [.12,.211]){
    box(b,-.144,.073,z,.049,.146,.043,'slate')
    box(b,.071,.073,z,.049,.146,.043,'slate')
    peg(b,[-.199,.154,z],[.131,.154,z],.006,'slate',.005,5)
    for(const [i,ink] of ['sea','snow','brick'].entries())
      peg(b,[-.082+i*.043,.154,z],[-.057+i*.043,.154,z],.021,ink,.021,8)
  }
}
export const watersideRecipes=[
  ['shell-button-borer','Tern March','prop','button maker nacre shell blank hand pump drill weighted spindle',shellBorer],
  ['cork-float-netter','Tern March','unit','net maker working craftsperson cork headline shuttle mesh',netter],
  ['pewter-spoon-mould','Tern March','prop','casting pewter spoon mould hinged die ladle foundry',spoonMould],
  ['wheelwright-dishing-bed','Tern March','prop','wheelwright hub spokes felloe assembly dishing wheel bed',dishingBed],
  ['hide-scraping-beam','Tern March','prop','tanner leather hide fleshing beam two handled scraper',scrapingBeam],
  ['lacquer-curing-cupboard','Rainward Weald','structure','lacquer bowls humid shaded chamber curing shutter workshop',lacquerCupboard],
  ['parasol-rib-stringer','Rainward Weald','prop','parasol maker radial bamboo ribs stretchers partial canopy',parasolRibs],
  ['calabash-engraver','Rainward Weald','unit','gourd engraver seated artisan calabash carved zigzag stylus',calabashEngraver],
  ['silk-reeling-basin','Rainward Weald','prop','silk reeler cocoon basin skein rails thread',silkBasin],
  ['bead-winders-firepit','Rainward Weald','prop','glass bead winder hearth bellows mandrels cooling',beadHearth]
]

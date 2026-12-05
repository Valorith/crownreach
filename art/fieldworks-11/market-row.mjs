// Original market-day miniatures. Profiles are in Y-up ground coordinates.
const rod=(b,a,c,r,ink='wood',tip=r,n=8)=>b.rod(a,c,r,ink,tip,n)
const plank=(b,p,size,ink,rot=[0,0,0])=>b.box(p,size,ink,rot,.008)
const egg=(b,p,size,ink,tilt=0)=>b.orb(p,size,ink,[0,0,tilt])
function plinth(b,x,z,r,h,ink){
  b.pot([x,0,z],[[0,0],[r,0],[r,.68*h],[r*.87,h],[0,h]],ink,9)
}
function bowl(b,x,y,z,r,h,ink){
  b.pot([x,y,z],[[0,0],[r*.54,0],[r,.85*h],[r,h],[r*.80,h],[r*.42,h*.20],[0,.20*h]],ink,10)
}
function face(b,x,y,z,skin='skin'){
  egg(b,[x,y,z],[.074,.089,.070],skin)
  egg(b,[x,y-.01,z+.065],[.015,.016,.019],skin)
  for(const s of [-1,1])egg(b,[x+s*.03,y+.008,z+.061],[.008,.010,.006],'ink')
}
function coat(b,x,y,z,ink){
  b.pot([x,y,z],[[0,0],[.118,.006],[.114,.06],[.089,.125],[.108,.157],[.064,.202],[0,.206]],ink,9)
}
function sleeve(b,a,elbow,hand,ink){
  rod(b,a,elbow,.039,ink,.030);rod(b,elbow,hand,.029,ink,.024);egg(b,hand,[.028,.026,.026],'skin')
}
function reedParasol(b){
  plinth(b,-.093,-.066,.15,.052,'slate')
  rod(b,[-.095,.04,-.066],[-.083,.758,-.062],.028,'end',.018)
  const cx=-.083,cz=-.062,n=10
  const vertex=(i,r,y)=>[cx+Math.cos(i*2*Math.PI/n)*r,y,cz+Math.sin(i*2*Math.PI/n)*r]
  for(let i=0;i<n;i++){
    const sector=t=>[vertex(i,.028,.774+t),vertex(i,.257,.708+t),vertex(i,.401,.618+t),
                    vertex(i+.5,.405,.605+t),vertex(i+1,.401,.618+t),vertex(i+1,.257,.708+t),vertex(i+1,.028,.774+t)].reverse()
    b.hull([sector(0),sector(.016)],i%3===0?'ochre':'flax')
    if(i%2===0)rod(b,vertex(i,.044,.793),vertex(i,.397,.637),.009,'sand')
  }
  b.pot([cx,.77,cz],[[.055,0],[.056,.020],[.021,.047],[0,.05]],'sea',8)
  plank(b,[.057,.215,.107],[.514,.044,.18],'wood')
  for(const x of [-.129,.241])for(const z of [.052,.161])rod(b,[x,.017,z],[x,.208,z],.020,'wood')
  b.pot([-.061,.235,.098],[[0,0],[.058,0],[.074,.044],[.061,.082],[.037,.091],[0,.092]],'sea',10)
  rod(b,[-.007,.266,.098],[.038,.317,.094],.025,'sea',.014);b.hoop([-.128,.286,.098],.043,.012,'deep')
  for(const x of [.124,.22])bowl(b,x,.238,.13,.036,.045,'flax')
  plinth(b,.302,.24,.077,.094,'end')
}
function indigoAlcove(b){
  for(const x of [-.266,.266])plank(b,[x,.194,-.05],[.074,.387,.337],'clay')
  // Barrel-vaulted mudbrick stall with a deep, shaded reveal and open face.
  const arc=(r,a,z)=>[r*Math.cos(a),.354+r*Math.sin(a),z]
  for(let i=0;i<9;i++){
    const a=i*Math.PI/9,c=(i+1)*Math.PI/9
    b.hull([-.249,.148].map(z=>[arc(.238,a,z),arc(.318,a,z),arc(.318,c,z),arc(.238,c,z)]),i%4===1?'brick':'clay')
  }
  plank(b,[0,.271,-.218],[.52,.54,.038],'#9c7056')
  rod(b,[-.263,.484,.14],[.263,.484,.14],.021,'wood')
  for(const [x,w,drop,ink] of [[-.173,.087,.18,'deep'],[-.049,.103,.142,'sea'],[.087,.083,.218,'#646691']]){
    const strip=u=>[[u,.495,.14],[u,.468,.169],[u,drop,.187],[u,drop-.012,.168],[u,.466,.148],[u,.482,.135]]
    b.hull([strip(x-w/2),strip(x+w/2)],ink)
    plank(b,[x,drop+.046,.185],[w*.88,.020,.011],'mint')
  }
  bowl(b,.168,0,.276,.112,.146,'slate')
  b.pot([.168,.119,.276],[[0,0],[.095,0],[.095,.005],[0,.005]],'#56567b',10)
  rod(b,[.149,.137,.273],[.204,.256,.238],.009,'end')
}
function bootFitter(b){
  plank(b,[0,.171,-.062],[.237,.044,.208],'wood')
  for(const x of [-.085,.085])for(const z of [-.131,.015])rod(b,[x,.015,z],[x,.173,z],.020)
  for(const s of [-1,1]){
    rod(b,[s*.071,.215,-.054],[s*.103,.141,.088],.048,'slate')
    rod(b,[s*.103,.141,.088],[s*.101,.053,.098],.043,'slate',.034)
    egg(b,[s*.101,.045,.125],[.046,.038,.064],'rind')
  }
  coat(b,0,.192,-.056,'sea')
  egg(b,[0,.443,-.066],[.092,.107,.085],'flax')
  face(b,0,.438,-.022)
  // The customer's high boot has a visibly open fur-lined shaft, resting on the fitter's knee.
  b.pot([.037,.257,.089],[[0,0],[.055,0],[.048,.045],[.056,.118],[.064,.138],[.044,.141],[.040,.113],[0,.112]],'rind',9)
  egg(b,[.041,.271,.139],[.059,.039,.087],'wood')
  b.pot([.037,.379,.089],[[.058,0],[.066,.010],[.066,.025],[.046,.027],[.042,.009]],'flax',9)
  sleeve(b,[-.089,.350,-.041],[-.112,.297,.042],[-.028,.307,.095],'sea')
  sleeve(b,[.092,.351,-.040],[.134,.306,.052],[.089,.367,.098],'sea')
  plank(b,[-.192,.038,.119],[.138,.056,.126],'end')
}
function matWeaver(b){
  const offset=-.198
  b.pot([offset,0,-.065],[[0,0],[.127,0],[.145,.069],[.094,.128],[0,.137]],'brick',9)
  coat(b,offset,.074,-.069,'leaf');face(b,offset,.354,-.047)
  b.pot([offset,.399,-.05],[[.113,0],[.127,.010],[.054,.064],[.022,.079],[0,.08]],'ochre',10)
  // The finished mat winds onto the front beam of a compact merchant's ground loom.
  for(const z of [-.147,.166])rod(b,[-.128,.054,z],[.359,.054,z],.019,'wood')
  for(const x of [-.104,.332])rod(b,[x,.078,-.17],[x,.078,.192],.026,'end')
  for(let i=0;i<7;i++){
    const x=-.070+i*.053
    plank(b,[x,.080,.016],[.052,.021,.273],i===2||i===5?'kelp':'sand')
  }
  for(const z of [-.089,.122])rod(b,[-.094,.096,z],[.33,.096,z],.005,'ochre')
  rod(b,[.275,.106,-.120],[.275,.106,.151],.054,'sand',.054,10)
  b.hoop([.275,.106,.155],.031,.006,'end')
  sleeve(b,[offset-.084,.236,-.051],[offset-.097,.167,.035],[-.131,.124,.108],'leaf')
  sleeve(b,[offset+.089,.240,-.051],[-.052,.163,-.047],[-.029,.124,.032],'leaf')
}
function auctionCaller(b){
  plinth(b,-.015,-.018,.208,.107,'end')
  for(const s of [-1,1]){
    rod(b,[s*.060,.33,-.023],[s*.074,.151,.012],.039,'slate',.031)
    egg(b,[s*.074,.137,.030],[.039,.031,.062],'rind')
  }
  coat(b,0,.299,-.013,'brick');face(b,0,.561,0)
  b.pot([0,.603,0],[[.095,0],[.105,.013],[.072,.036],[.062,.065],[0,.073]],'deep',10)
  sleeve(b,[-.091,.459,-.010],[-.152,.526,.018],[-.167,.618,.043],'brick')
  // Fish-shaped auction paddle identifies this caller without numbers or text.
  rod(b,[-.165,.593,.042],[-.178,.745,.046],.013,'end')
  egg(b,[-.183,.729,.049],[.082,.042,.018],'mint',.14)
  b.hull([.035,.06].map(z=>[[-.240,.73,z],[-.29,.774,z],[-.287,.693,z]]),'sea')
  egg(b,[-.132,.741,.069],[.009,.010,.004],'ink')
  sleeve(b,[.094,.455,-.01],[.124,.39,.047],[.093,.405,.118],'brick')
}
function scribeDesk(b){
  for(const z of [-.132,.137]){
    rod(b,[-.253,.017,z],[.134,.361,z],.024,'wood')
    rod(b,[.243,.017,z],[-.124,.361,z],.024,'wood')
    egg(b,[.002,.217,z],[.027,.027,.026],'brass')
  }
  plank(b,[0,.367,0],[.515,.065,.345],'end')
  plank(b,[0,.476,-.161],[.495,.214,.031],'deep',[.146,0,0])
  // An open bifold ledger, lifted gutters and broad quill show the purpose of the folding desk.
  for(const s of [-1,1])plank(b,[-.061+s*.069,.408,.035],[.14,.022,.157],'flax',[0,0,s*.095])
  for(let i=0;i<3;i++)plank(b,[-.117,.423,-.011+i*.034],[.074,.006,.004],'end')
  b.pot([.185,.399,.066],[[0,0],[.033,0],[.043,.026],[.026,.056],[0,.057]],'ink',8)
  rod(b,[.185,.45,.066],[.224,.619,.037],.006,'end')
  egg(b,[.22,.582,.041],[.025,.074,.011],'flax',-.32)
  plank(b,[-.216,.030,.269],[.204,.048,.093],'wood')
}
function barberChair(b){
  plinth(b,-.049,0,.138,.046,'slate')
  rod(b,[-.049,.041,0],[-.049,.214,0],.050,'wood')
  plank(b,[-.049,.227,.010],[.247,.061,.209],'brick')
  plank(b,[-.049,.351,-.085],[.238,.224,.049],'brick',[-.19,0,0])
  for(const x of [-.157,.059]){
    rod(b,[x,.246,.068],[x,.311,.067],.015,'end')
    rod(b,[x,.314,-.087],[x,.311,.079],.018,'wood')
  }
  for(const x of [-.121,.023])rod(b,[x,.199,.074],[x,.127,.167],.011,'slate')
  plank(b,[-.051,.125,.172],[.196,.022,.061],'end')
  plinth(b,.193,-.111,.075,.038,'slate')
  rod(b,[.193,.03,-.111],[.193,.517,-.111],.021,'wood')
  b.rod([.193,.574,-.135],[.193,.598,-.101],.114,'brass',.114,12)
  b.rod([.193,.598,-.101],[.193,.601,-.095],.092,'ice',.092,12)
  bowl(b,.204,.287,-.031,.088,.061,'flax')
  rod(b,[.193,.293,-.115],[.204,.292,-.032],.020,'wood')
}
function grinder(b){
  for(const z of [-.111,.110]){
    rod(b,[-.242,.012,z],[-.093,.294,z],.030,'wood')
    rod(b,[.169,.008,z],[-.016,.30,z],.030,'wood')
    rod(b,[-.275,.272,z],[.237,.272,z],.027,'end')
  }
  b.rod([-.105,.306,-.047],[-.105,.306,.058],.193,'slate',.193,14)
  b.rod([-.105,.306,-.152],[-.105,.306,.157],.028,'tar',.028,8)
  b.rod([-.105,.306,.083],[-.105,.306,.105],.061,'end',.061,10)
  rod(b,[-.105,.306,.128],[-.051,.264,.128],.014,'slate')
  rod(b,[-.05,.264,.128],[.079,.087,.117],.010,'slate')
  b.box([.121,.082,.082],[.204,.025,.098],'wood',[0,0,.086])
  plank(b,[.185,.299,-.003],[.158,.044,.267],'end')
  rod(b,[.18,.298,-.092],[.18,.574,-.092],.016,'wood')
  rod(b,[.18,.574,-.092],[-.07,.566,-.081],.014,'wood')
  b.pot([-.037,.473,-.072],[[.016,0],[.022,.036],[.044,.065],[.048,.091],[0,.091]],'sea',8)
}
function arcade(b){
  // A pair of unequal covered bays with stone footings, timber arches and a central sign.
  const xs=[-.53,.034,.494],zs=[-.133,.144]
  for(const x of xs)for(const z of zs){
    plinth(b,x,z,.071,.09,'slate')
    rod(b,[x,.072,z],[x,.526,z],.047,'wood',.041)
  }
  for(const [l,r] of [[xs[0],xs[1]],[xs[1],xs[2]]]){
    const m=(l+r)/2
    for(const z of zs){
      const arch=[[l,.375],[l+.056,.438],[m,.505],[r-.056,.438],[r,.375]]
      for(let i=1;i<arch.length;i++)rod(b,[...arch[i-1],z],[...arch[i],z],.025,'end')
    }
    const roof=z=>[[l-.045,.500,z],[m,.664,z],[r+.044,.500,z],[r+.041,.531,z],[m,.708,z],[l-.046,.53,z]]
    b.hull([roof(-.219),roof(.218)],'sea')
    rod(b,[m,.706,-.235],[m,.706,.238],.014,'mint')
  }
  rod(b,[.038,.527,.144],[.038,.526,.278],.017,'end')
  rod(b,[.038,.527,.251],[.038,.452,.252],.008,'tar')
  b.hull([.237,.261].map(z=>[[-.014,.428,z],[.037,.365,z],[.090,.428,z],[.037,.481,z]]),'ochre')
}
function flatbreadCart(b){
  const wheel=(x,z,r)=>{
    b.hoop([x,r,z],r-.014,.018,'wood')
    for(let i=0;i<5;i++){const a=i*2*Math.PI/5;rod(b,[x,r,z],[x+Math.cos(a)*(r-.014),r+Math.sin(a)*(r-.014),z],.009,'end')}
    b.rod([x,r,z-.023],[x,r,z+.023],.032,'slate',.032,8)
  }
  for(const z of [-.178,.178])wheel(-.141,z,.148)
  plank(b,[-.015,.201,0],[.551,.060,.297],'wood')
  for(const z of [-.127,.127]){
    rod(b,[.177,.193,z],[.403,.232,z],.019,'end')
    rod(b,[.191,.177,z],[.209,.019,z],.021,'wood')
  }
  const dome=[[-.31,.237],[-.307,.344],[-.24,.438],[-.144,.474],[-.038,.45],[.026,.361],[.040,.237]]
  b.hull([-.125,.117].map(z=>dome.map(([x,y])=>[x,y,z]).reverse()),'clay')
  b.hull([.121,.126].map(z=>[[-.245,.241,z],[-.062,.241,z],[-.073,.306,z],[-.110,.348,z],[-.179,.352,z],[-.222,.321,z]]),'ink')
  b.pot([-.244,.383,-.035],[[.039,0],[.035,.115],[.048,.124],[.047,.15],[0,.15]],'brick',8)
  b.box([.16,.243,.002],[.173,.021,.219],'end',[0,.077,0])
  for(const [x,z] of [[.127,-.041],[.186,.058]])egg(b,[x,.261,z],[.058,.013,.041],'ochre')
}
export const marketRowRecipes=[
  ['reed-parasol-teahouse','Rainward Weald','structure','market stall tea refreshment parasol service',reedParasol],
  ['indigo-dyers-alcove','Ochre March','structure','market service indigo dyer vaulted alcove',indigoAlcove],
  ['ice-boot-fitter','White Reach','unit','market service outfitter winter boots merchant',bootFitter],
  ['rush-mat-weaver','Rainward Weald','unit','market service mat weaving rush ground loom',matWeaver],
  ['fish-auction-caller','Tern March','unit','fish market service auctioneer caller paddle',auctionCaller],
  ['folding-scribe-desk','Tern March','prop','market service scribe letters ink writing',scribeDesk],
  ['market-barber-chair','Ochre March','prop','market service barber chair mirror basin',barberChair],
  ['treadle-grinder','White Reach','prop','market service grinder stone treadle repairs',grinder],
  ['twin-market-arcade','Tern March','structure','market architecture covered arcade twin passage',arcade],
  ['flatbread-oven-cart','Ochre March','vehicle','market service baker flatbread oven street cart',flatbreadCart]
]

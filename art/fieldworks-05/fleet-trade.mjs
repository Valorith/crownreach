// Original working hulls for the Crownreach harbour cabinet. Station length runs along X.
const board=(b,p,size,ink,angle=0)=>b.box(p,size,ink,[0,angle,0],0)
const spar=(b,a,c,r,ink='wood',tip=r)=>b.rod(a,c,r,ink,tip,7)

// The chine, waterline and sheer vary by station. Each coloured strake follows the same hull.
function vessel(b,stations,lower,upper){
  const lowerRow=([x,w,h])=>[[x,h*.03,-w*.2],[x,h*.44,-w*.83],[x,h*.72,-w*.96],[x,h*.72,w*.96],[x,h*.44,w*.83],[x,h*.03,w*.2]]
  b.hull(stations.map(lowerRow),lower)
  const sideRow=([x,w,h])=>[[x,h*.72,-w*.96],[x,h,-w],[x,h,w],[x,h*.72,w*.96]]
  b.hull(stations.map(sideRow),upper)
  const deckRow=([x,w,h])=>[[x,h-.003,-w*.90],[x,h+.008,-w*.91],[x,h+.008,w*.91],[x,h-.003,w*.90]]
  b.hull(stations.map(deckRow),'end')
}
function awningFerry(b){
  vessel(b,[[-.69,.12,.13],[-.54,.216,.13],[.39,.215,.13],[.59,.155,.157],[.68,.044,.18]],'rind','sea')
  // The projecting boarding stair and open arcade are specific to the ferry.
  for(const [i,w] of [[0,.24],[1,.21],[2,.18]])board(b,[-.65-i*.04,.13-i*.032,0],[.06,.025,w],'flax')
  for(const x of [-.40,.03,.42]){
    for(const side of [-1,1])spar(b,[x,.14,side*.174],[x,.397,side*.174],.014,'deep')
    board(b,[x,.208,0],[.083,.028,.293],'wood')
  }
  for(const side of [-1,1])spar(b,[-.42,.285,side*.176],[.44,.285,side*.176],.01,'end')
  for(let i=0;i<5;i++){
    const left=-.462+i*.186
    const arch=(x)=>[[-.213,.391],[-.159,.449],[0,.482],[.159,.449],[.213,.391],[.206,.38],[.15,.431],[0,.465],[-.15,.431],[-.206,.38]].map(([z,y])=>[x,y,z])
    b.hull([arch(left),arch(left+.186)],i%2?'brick':'flax')
  }
  spar(b,[.53,.158,-.045],[.65,.266,-.12],.014,'wood')
}
function grainCoaster(b){
  vessel(b,[[-.67,.065,.225],[-.55,.23,.224],[-.28,.31,.209],[.15,.315,.202],[.45,.22,.235],[.68,.022,.326]],'brick','deep')
  board(b,[-.45,.29,0],[.25,.115,.39],'wood')
  board(b,[-.46,.358,0],[.28,.025,.41],'flax')
  // Rounded cargo cover with contrasting battens and a raised hatch coaming.
  board(b,[.04,.235,0],[.535,.041,.436],'rind')
  const cover=x=>[[x,.25,-.21],[x,.334,-.158],[x,.367,0],[x,.334,.158],[x,.25,.21]]
  b.hull([cover(-.197),cover(.29)],'ochre')
  for(const x of [-.14,.04,.225]){
    spar(b,[x,.257,-.21],[x,.339,-.158],.009,'rind')
    spar(b,[x,.339,-.158],[x,.374,0],.009,'rind')
    spar(b,[x,.374,0],[x,.339,.158],.009,'rind')
    spar(b,[x,.339,.158],[x,.257,.21],.009,'rind')
  }
  spar(b,[.415,.233,0],[.396,.72,0],.023,'wood',.015)
  spar(b,[.415,.377,0],[.08,.548,0],.018,'end')
  spar(b,[.396,.707,0],[.087,.55,0],.006,'tar')
  spar(b,[.393,.67,0],[.622,.293,0],.007,'tar')
  b.hoop([-.48,.263,.21],.031,.008,'brass')
}
function dispatchCanoe(b){
  vessel(b,[[-.69,.016,.219],[-.49,.084,.128],[-.19,.131,.11],[.15,.126,.112],[.45,.085,.155],[.69,.012,.282]],'wood','brick')
  board(b,[-.20,.129,0],[.061,.019,.206],'deep')
  spar(b,[.075,.116,0],[.174,.746,0],.012,'deep')
  spar(b,[-.369,.37,.008],[.31,.815,.008],.013,'wood')
  spar(b,[-.285,.254,-.005],[.085,.205,-.005],.011,'wood')
  // A swept lateen with a convex belly. Two flanks carry the diagonal on both views.
  const profile=[[-.36,.365],[-.258,.25],[.084,.211],[.298,.804]]
  const slice=z=>profile.map(([x,y])=>[x,y,z])
  b.hull([slice(-.009),slice(.009)],'flax')
  b.hull([-.010,.010].map(z=>[[-.257,.252,z],[-.169,.241,z],[.299,.802,z],[-.11,.53,z]]),'sea')
  spar(b,[-.51,.161,.071],[-.635,.064,.224],.011,'wood')
  b.orb([-.638,.06,.226],[.027,.015,.057],'deep',[0,-.74,0])
}
function lineFisher(b){
  vessel(b,[[-.58,.103,.17],[-.47,.201,.163],[.06,.196,.166],[.39,.136,.213],[.59,.015,.259]],'slate','flax')
  board(b,[.183,.255,0],[.255,.174,.265],'brick')
  board(b,[.18,.354,0],[.303,.039,.302],'sea')
  for(const side of [-1,1])board(b,[.195,.282,side*.135],[.102,.059,.009],'deep')
  // The paired trolling booms fan over water; each carries one short line and a cedar float.
  for(const side of [-1,1]){
    const base=[-.025,.181,side*.11],tip=[-.365,.485,side*.414]
    spar(b,base,tip,.013,'end',.009)
    spar(b,tip,[-.37,.20,side*.415],.005,'tar')
    b.orb([-.37,.193,side*.415],[.018,.035,.018],'ochre')
    b.rod([-.282,.185,side*.107],[-.282,.256,side*.107],.049,'sea',.049,10)
  }
  board(b,[-.42,.188,0],[.183,.065,.18],'end')
  for(const z of [-.053,0,.053])board(b,[-.42,.224,z],[.14,.015,.016],'flax')
}
function paddleTug(b){
  vessel(b,[[-.54,.14,.143],[-.43,.194,.146],[.22,.192,.157],[.45,.146,.19],[.555,.052,.207]],'tar','ochre')
  // Paddle wheels and their guards share an axis. The exposed floats show the means of propulsion.
  const hubX=.023,hubY=.197
  for(const sign of [-1,1]){
    const z=sign*.206
    b.rod([hubX,hubY,z],[hubX,hubY,z+sign*.088],.038,'brass',.038,10)
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,dx=.126*Math.cos(a),dy=.126*Math.sin(a)
      spar(b,[hubX,hubY,z+sign*.048],[hubX+dx,hubY+dy,z+sign*.048],.01,'brick')
      b.box([hubX+dx,hubY+dy,z+sign*.05],[.039,.018,.11],'wood',[0,0,a],0)
    }
    const guard=(zz)=>[[hubX-.159,.211,zz],[hubX-.136,.302,zz],[hubX-.074,.357,zz],[hubX+.076,.357,zz],[hubX+.14,.30,zz],[hubX+.159,.211,zz],
      [hubX+.14,.211,zz],[hubX+.12,.287,zz],[hubX+.067,.338,zz],[hubX-.065,.338,zz],[hubX-.122,.284,zz],[hubX-.14,.211,zz]]
    b.hull([guard(Math.min(z-.01,z+sign*.11)),guard(Math.max(z-.01,z+sign*.11))],'sea')
  }
  board(b,[.218,.252,0],[.199,.158,.243],'deep')
  board(b,[.216,.345,0],[.241,.04,.284],'flax')
  board(b,[.226,.27,.125],[.10,.049,.008],'ice')
  for(const z of [-.061,.061])spar(b,[-.337,.16,z],[-.337,.306,z],.021,'tar')
  spar(b,[-.337,.281,-.10],[-.337,.281,.10],.021,'end')
  b.hoop([-.421,.163,0],.057,.012,'sand',[Math.PI/2,0,0])
}

export const tradePieces=[
  ['awning-ferry','Rainward','vehicle','passengers boarding stair striped canvas canopy',awningFerry,'transport'],
  ['grain-coaster','Coast','vehicle','grain bulk hold covered hatch cargo coast',grainCoaster,'transport'],
  ['dispatch-canoe','Rainward','vehicle','packet letter fast lateen dispatch sail',dispatchCanoe,'transport'],
  ['line-fisher','White Reach','vehicle','offshore fishing spread booms trolling floats',lineFisher,'fishing'],
  ['paddle-tug','Coast','vehicle','towing sidewheel paddle haul harbour',paddleTug,'utility']
]

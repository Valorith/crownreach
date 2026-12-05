// Crownreach Guilds. Local game units, +Y up, working faces toward +Z.
const block=(b,p,d,m,rot=[0,0,0])=>b.box(p,d,m,rot,0)
const pin=(b,a,c,r,m,tip=r,n=6)=>b.rod(a,c,r,m,tip,n)
const disk=(b,x,y,z,r,h,m,n=8)=>b.pot([x,y,z],[[0,0],[r,0],[r,h],[0,h]],m,n)
const xy=(b,pts,z0,z1,m)=>b.hull([z0,z1].map(z=>pts.map(([x,y])=>[x,y,z])),m)
function ringXY(b,cx,cy,z0,z1,r,inner,m,n){
  for(let i=0;i<n;i++){
    const at=(d,k)=>[cx+d*Math.cos(2*Math.PI*k/n),cy+d*Math.sin(2*Math.PI*k/n)]
    xy(b,[at(r,i),at(r,i+1),at(inner,i+1),at(inner,i)],z0,z1,m)
  }
}

function brimBlock(b){
  const x=.018,z=-.023
  disk(b,x,0,z,.153,.032,'wood')
  b.pot([x,.032,z],[[.085,0],[.093,.019],[.056,.054],[.043,.13],[.096,.148],[.102,.159],[0,.159]],'end',9)
  // Oval, slightly upturned brim, blocked wool crown, and a clamping cord around the form.
  const sections=(y,rx,rz,curve)=>Array.from({length:14},(_,i)=>{
    const a=-2*Math.PI*i/14
    return [x+rx*Math.cos(a),y+curve*Math.cos(a)**2,z+rz*Math.sin(a)]
  })
  b.hull([sections(.19,.214,.177,.029),sections(.204,.211,.174,.029)],'deep')
  b.hull([sections(.204,.128,.107,0),sections(.25,.123,.105,0),sections(.322,.112,.094,0),sections(.35,.087,.078,0)],'sea')
  b.hull([sections(.22,.129,.109,0),sections(.239,.127,.108,0)],'brass')
  pin(b,[x-.04,.102,z],[x-.121,.102,z+.065],.009,'brass')
  block(b,[x-.128,.102,z+.068],[.035,.022,.028],'rind')
  // Separate crown block with the small lifting hole, waiting beside the stand.
  b.pot([-.129,0,.143],[[0,0],[.071,0],[.065,.082],[.045,.098],[.013,.098],[.013,.077],[0,.077]],'end',8)
}

function voicingChest(b){
  const xs=[-.144,-.072,0,.072,.144]
  for(const x of [-.149,.149])block(b,[x,.026,0],[.058,.052,.184],'rind')
  block(b,[0,.089,-.034],[.397,.112,.19],'wood')
  block(b,[0,.15,-.034],[.412,.02,.207],'end')
  xs.forEach((x,i)=>{
    const h=.32-.044*i,r=.026-i*.001
    b.pot([x,.16,-.057],[[0,0],[.01,0],[r,.04],[r,h],[r-.007,h],[r-.008,h-.038],[0,h-.038]],i%2?'ice':'slate',8)
    block(b,[x,.222,-.033],[.02,.019,.004],'ink')
    block(b,[x,.092,.10],[.042,.021,.089],i===1||i===3?'tar':'flax',[-.09,0,0])
  })
  // Contrasting folded leather gussets and board keep the bellows recognizable from the side.
  for(let i=0;i<3;i++)block(b,[0,.039+i*.021,.1],[.277,.013,.103],'brick')
  block(b,[0,.023,.104],[.299,.014,.121],'rind')
  pin(b,[.176,.09,-.022],[.221,.129,.105],.012,'brass')
  pin(b,[.22,.13,.104],[.221,.13,.151],.018,'wood')
}

function carpetFrame(b){
  for(const x of [-.198,.198]){
    block(b,[x,.014,0],[.077,.028,.199],'wood')
    pin(b,[x,.024,-.012],[x,.408,-.041],.021,'end')
    pin(b,[x,.024,.085],[x,.157,-.012],.012,'rind')
  }
  for(const [y,z] of [[.092,-.016],[.396,-.041]])pin(b,[-.225,y,z],[.227,y,z],.023,'wood')
  // Woven field has a stepped edge; exposed warp continues across the open top of the frame.
  block(b,[0,.168,.001],[.322,.147,.014],'brick')
  for(const [x,h] of [[-.119,.057],[-.038,.078],[.043,.038],[.123,.025]])block(b,[x,.241+h/2,.001],[.08,h,.014],'brick')
  for(const x of [-.128,-.096,-.064,-.032,0,.032,.064,.096,.128]){
    pin(b,[x,.099,-.014],[x,.391,-.039],.0038,'flax',.0038,4)
    pin(b,[x,.094,.002],[x+.004,.069,.006],.004,'flax',.004,4)
  }
  for(const x of [-.096,0,.096]){
    xy(b,[[x-.036,.18],[x,.147],[x+.036,.18],[x,.213]],.009,.013,'sand')
    xy(b,[[x-.016,.18],[x,.165],[x+.016,.18],[x,.195]],.013,.016,'deep')
  }
  block(b,[0,.126,.01],[.322,.014,.006],'ochre')
  pin(b,[-.15,.046,.104],[-.083,.046,.104],.037,'brick',.037,8)
  pin(b,[.042,.034,.086],[.12,.034,.086],.032,'flax',.032,8)
}

function astrolabeYoke(b){
  const x=0,y=.242
  disk(b,x,0,0,.143,.026,'slate',10)
  disk(b,x,.026,0,.101,.04,'wood',8)
  for(const s of [-1,1]){
    pin(b,[s*.069,.046,0],[s*.161,.159,-.014],.019,'wood')
    pin(b,[s*.161,.159,-.014],[s*.161,.245,-.006],.016,'wood')
    pin(b,[s*.162,y,-.007],[s*.128,y,-.007],.015,'brass')
  }
  ringXY(b,x,y,-.018,-.002,.144,.121,'brass',18)
  ringXY(b,.016,.25,-.002,.006,.09,.081,'ochre',14)
  pin(b,[-.115,.175,.007],[.115,.31,.007],.006,'brass')
  pin(b,[-.077,.329,.007],[.09,.141,.007],.005,'brass')
  pin(b,[-.103,.151,.014],[.094,.336,.014],.008,'deep',.004)
  pin(b,[0,.242,.011],[0,.242,.026],.015,'brass',.015,9)
  ringXY(b,0,.403,-.013,.001,.022,.012,'brass',10)
  // Loose engraving cushion and resting stylus at the front of the bench.
  block(b,[.035,.027,.139],[.154,.047,.087],'brick',[0,-.12,0])
  pin(b,[-.031,.052,.138],[.105,.055,.146],.006,'slate',.002)
}

function combClamp(b){
  block(b,[0,.02,.012],[.356,.04,.173],'wood')
  for(const x of [-.13,.13])block(b,[x,.08,0],[.05,.094,.093],'rind')
  block(b,[0,.143,.027],[.322,.046,.045],'wood')
  block(b,[0,.145,-.025],[.315,.047,.04],'end')
  xy(b,[[-.111,.144],[.104,.144],[.118,.173],[.096,.201],[-.079,.211],[-.112,.196]],-.004,.007,'sand')
  for(let i=0;i<11;i++){
    const x=-.093+i*.0185,h=.291+.045*Math.sin(i/10*Math.PI)
    xy(b,[[x-.006,.198],[x+.007,.198],[x+.003,h],[x,h+.009],[x-.003,h]],-.003,.005,'flax')
  }
  // The loose shed-antler offcut keeps the source material recognizable.
  pin(b,[-.073,.017,.111],[.087,.03,.151],.022,'sand',.018)
  pin(b,[.038,.027,.138],[.099,.045,.101],.014,'flax',.004)
  pin(b,[.086,.03,.15],[.14,.044,.149],.016,'flax',.004)
  pin(b,[.147,.147,.009],[.211,.15,.012],.01,'slate')
  pin(b,[.201,.13,.012],[.201,.17,.012],.009,'wood')
}

function drumCradle(b){
  const cy=.205,z=.006
  for(const x of [-.11,.11]){
    block(b,[x,.016,0],[.061,.032,.205],'wood')
    pin(b,[x,.029,-.073],[x*.82,.116,.047],.019,'end')
    pin(b,[x,.029,.088],[x*.82,.116,-.055],.019,'wood')
  }
  pin(b,[-.146,.054,.008],[.15,.054,.008],.018,'rind')
  pin(b,[0,cy,-.048],[0,cy,.045],.157,'brick',.157,14)
  pin(b,[0,cy,.045],[0,cy,.057],.16,'end',.16,14)
  pin(b,[0,cy,.057],[0,cy,.061],.15,'flax',.15,14)
  pin(b,[0,cy,-.062],[0,cy,-.05],.16,'rind',.16,14)
  const point=(a,z)=>[.157*Math.cos(a),cy+.157*Math.sin(a),z]
  for(let i=0;i<10;i++){
    const a=(i+.25)*Math.PI/5
    pin(b,point(a,-.059),point(a+.30,.051),.006,'flax',.006,4)
    pin(b,point(a+.30,.051),point(a+Math.PI/5,-.059),.006,'flax',.006,4)
  }
  pin(b,[.155,.018,.112],[.233,.028,.023],.009,'end',.01)
  pin(b,[.228,.028,.031],[.244,.031,.011],.02,'mint',.018)
}

function puppetBoard(b){
  // A pinned hornbill gives the puppet its distinctive bill, articulated wing and long tail.
  for(const x of [-.184,.184]){
    block(b,[x,.015,0],[.068,.03,.172],'wood')
    pin(b,[x,.024,0],[x,.337,-.018],.015,'end')
  }
  pin(b,[-.205,.327,-.018],[.205,.327,-.018],.014,'wood')
  pin(b,[-.193,.107,0],[.193,.107,0],.012,'wood')
  const skin=(pts,z,m)=>xy(b,pts,z,z+.008,m)
  skin([[-.128,.183],[-.035,.206],[.018,.235],[.064,.242],[.067,.214],[.026,.18],[-.023,.171],[-.114,.163]],.014,'ochre')
  skin([[.005,.232],[.039,.258],[.069,.261],[.089,.251],[.136,.244],[.143,.232],[.097,.236],[.058,.229],[.028,.216]],.014,'end')
  skin([[.065,.25],[.076,.269],[.104,.257],[.123,.246],[.103,.244]],.023,'brick')
  skin([[-.052,.202],[-.114,.258],[-.092,.254],[-.068,.239],[-.08,.262],[-.034,.239],[.006,.21]],.025,'deep')
  skin([[-.055,.182],[-.153,.135],[-.119,.159],[-.163,.151],[-.122,.179],[-.146,.18],[-.072,.196]],.025,'kelp')
  pin(b,[-.037,.208,.031],[-.037,.208,.046],.012,'brass')
  pin(b,[.071,.25,.021],[.071,.25,.032],.006,'tar')
  for(const [x,y,top] of [[-.102,.24,.327],[.038,.243,.326]]){
    pin(b,[x,y,-.002],[x+.008,top,-.02],.0035,'flax',.0035,4)
  }
  pin(b,[-.037,.208,.027],[-.029,.067,.042],.005,'rind',.004,5)
}

function incensePress(b){
  // Perforated tray: each square annulus meets its neighbour and opens into a recessed cone.
  for(const z of [-.067,.078])block(b,[0,.014,z],[.346,.028,.032],'wood')
  const baseY=.028,start=-.165
  for(let i=0;i<3;i++){
    const x=start+.051+i*.104,low=.027,high=.114,outer=.052,r=.035
    const ring=(half,y)=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([sx,sz])=>[x+sx*half,y,sz*half])
    const inner=ring(r,high),rim=ring(outer,high)
    for(let j=0;j<4;j++){
      const k=(j+1)%4
      b.hull([[rim[j],rim[k],inner[k],inner[j]].map(([u,,v])=>[u,low,v]),[rim[j],rim[k],inner[k],inner[j]]],'clay')
      const a=inner[j],c=inner[k]
      b.hull([[[a[0],high,a[2]],[c[0],high,c[2]],[x,.044,0]],[[a[0],high-.002,a[2]],[c[0],high-.002,c[2]],[x,.042,0]]],'rind')
    }
    block(b,[x,baseY,-.002],[.102,.006,.102],'clay')
  }
  // Raised die at the back exposes its tapered teeth over the three mould wells.
  for(const x of [-.183,.178])block(b,[x,.127,-.081],[.031,.25,.033],'wood')
  block(b,[0,.239,-.059],[.379,.033,.103],'end')
  for(let i=0;i<3;i++)b.pot([start+.051+i*.104,.15,-.046],[[0,0],[.005,0],[.033,.068],[.035,.077],[0,.078]],'sand',8)
  block(b,[0,.076,-.084],[.148,.015,.064],'wood')
  for(const [x,z,r] of [[-.105,.108,.028],[-.028,.132,.024],[.045,.106,.03]])b.pot([x,0,z],[[0,0],[r,0],[r*.72,.019],[.005,.072],[0,.076]],'brick',8)
}

export const finishingRecipes=[
  ['hatters-brim-block','Tern March','prop','millinery hat crown brim block wool clamping cord',brimBlock],
  ['organ-pipe-voicing-chest','Tern March','prop','music pipe organ voicing wind chest bellows keys',voicingChest],
  ['carpet-knotters-upright','Ochre March','prop','textile carpet rug knot warp pattern yarn frame',carpetFrame],
  ['astrolabe-engravers-yoke','Ochre March','prop','instrument astrolabe brass engraving openwork yoke',astrolabeYoke],
  ['antler-comb-rasping-clamp','White Reach','prop','antler comb teeth rasp clamp shed horn',combClamp],
  ['frame-drum-lacing-cradle','White Reach','prop','music drum drumhead lacing tension hide percussion cradle',drumCradle],
  ['shadow-puppet-piercing-board','Rainward Weald','prop','theatre shadow puppet hornbill pierced hide mounting frame',puppetBoard],
  ['incense-cone-mould-press','Rainward Weald','prop','incense resin perfumery cone mould press terracotta',incensePress]
]

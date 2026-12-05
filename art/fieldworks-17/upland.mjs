// Crownreach original upland workshops. Workpieces, jigs, and material stay together in one grounded mesh.
const box=(b,x,y,z,w,h,d,ink,rot=[0,0,0])=>b.box([x,y,z],[w,h,d],ink,rot,0)
const prism=(b,xy,z0,z1,ink)=>b.hull([z0,z1].map(z=>xy.map(([x,y])=>[x,y,z])),ink)
const rod=(b,a,c,r,ink,tip=r,n=6)=>b.rod(a,c,r,ink,tip,n)
const pot=(b,x,y,z,profile,ink,n=8)=>b.pot([x,y,z],profile,ink,n)
function stool(b,x,z,w,d,top,ink='end'){
  for(const dx of [-w*.32,w*.32])for(const dz of [-d*.31,d*.31])
    rod(b,[x+dx*1.27,.006,z+dz*1.27],[x+dx,top-.014,z+dz],.014,'wood')
  box(b,x,top,z,w,.029,d,ink)
}
function jointer(b){
  // The long inclined plane carries a single concave stave past the iron.
  for(const x of [-.195,.16])for(const z of [-.054,.063]){
    const top=x<0?.238:.124
    rod(b,[x+Math.sign(x)*.040,.008,z*1.60],[x,top,z],.024,'rind',.021)
  }
  prism(b,[[-.326,.25],[.302,.08],[.31,.139],[-.317,.313]],-.085,.085,'wood')
  prism(b,[[-.302,.303],[.267,.149],[.285,.161],[-.285,.315]],-.075,.072,'end')
  // Wide cutter breaks the plane bed. Handles and workpiece identify the fitting operation.
  box(b,.003,.230,0,.047,.011,.125,'slate',[0,0,-.26])
  const section=z=>[[-.203,.299,z],[-.086,.281,z],[.107,.224,z],[.172,.192,z],[.17,.206,z],[.112,.239,z],[-.082,.296,z],[-.196,.313,z]]
  b.hull([section(-.022),section(.029)],'sand')
  for(const z of [-.069,.069])rod(b,[-.256,.299,z],[-.244,.351,z],.011,'wood')
  rod(b,[-.244,.35,-.082],[-.244,.35,.082],.016,'end')
  for(const z of [.114,.155])prism(b,[[-.185,0],[.144,0],[.192,.017],[.109,.029],[-.103,.021],[-.175,.029]],z,z+.033,'sand')
}
function runnerForm(b){
  // Upright bending former with the strip held between three removable clamping pegs.
  for(const x of [-.191,.18])box(b,x,.028,-.003,.079,.056,.258,'rind')
  box(b,0,.083,-.024,.51,.068,.149,'wood')
  const rim=[],base=.129,cx=-.113,r=.159,n=7
  for(let i=0;i<=n;i++){
    const a=-Math.PI*.53-i*Math.PI*.88/n
    rim.push([cx+r*Math.cos(a),base+r+r*Math.sin(a)])
  }
  // Fill the form with a single convex fan rather than extending the visible strip into a solid runner.
  prism(b,[[-.267,.149],[-.122,.111],[-.038,.125],[-.027,.165],[-.089,.255],[-.14,.361],[-.187,.409],[-.24,.397],[-.277,.315]],-.084,.012,'slate')
  const path=[[.249,.145],[.111,.137],[-.029,.127],...rim]
  for(let i=1;i<path.length;i++){
    const [x,y]=path[i-1],[xx,yy]=path[i],a=Math.atan2(yy-y,xx-x),length=Math.hypot(xx-x,yy-y)
    box(b,(x+xx)/2,(y+yy)/2,.037,length+.002,.021,.067,'end',[0,0,a])
  }
  for(const [x,y] of [[-.226,.355],[-.204,.177],[.008,.142]]){
    rod(b,[x,y,-.088],[x,y,.089],.021,'wood')
    rod(b,[x,y,.08],[x,y,.105],.030,'brass',.03,7)
  }
  rod(b,[.151,.11,-.066],[.154,.219,-.066],.013,'wood')
  rod(b,[.153,.214,-.074],[.153,.214,.065],.012,'slate')
}
function feltLoft(b){
  // Slatted gable dries fulled sheets in the open upper gallery. The outer rail stands clear of the wall.
  const sideWall=[[-.249,0],[.234,0],[.234,.233],[.145,.326],[-.191,.302],[-.249,.264]]
  prism(b,sideWall,-.154,.109,'#907864')
  prism(b,[[-.269,.258],[-.181,.311],[.149,.337],[.249,.239],[.257,.262],[.154,.358],[-.19,.34],[-.274,.285]],-.173,.13,'deep')
  for(const x of [-.194,.181]){
    box(b,x,.294,.086,.032,.548,.037,'wood')
    rod(b,[x,.420,.09],[x,.355,.186],.012,'end')
  }
  box(b,-.008,.548,.086,.412,.027,.049,'end')
  box(b,-.006,.582,.069,.467,.031,.157,'snow',[.075,0,0])
  for(let i=0;i<6;i++)box(b,-.15+.061*i,.473,.070,.021,.115,.025,'wood',[0,0,.038])
  for(const [x,w,h,ink] of [[-.143,.116,.157,'#8eafb4'],[-.004,.117,.201,'flax'],[.116,.082,.132,'#bc8176']]){
    const fold=u=>[[u,.389,.179],[u,.375,.206],[u,.378-h,.2],[u,.374-h,.193],[u,.367,.192],[u,.378,.174]]
    b.hull([fold(x-w/2),fold(x+w/2)],ink)
  }
  rod(b,[-.222,.384,.182],[.206,.384,.182],.012,'wood')
  prism(b,[[-.077,0],[.027,0],[.027,.129],[.008,.148],[-.057,.148],[-.077,.126]],.111,.121,'rind')
  box(b,-.026,.009,.137,.123,.018,.065,'slate')
}
function snowshoeLacer(b){
  // Seated maker pulls a rawhide strip across the real open frame on one knee.
  stool(b,-.12,-.037,.177,.145,.133)
  for(const [x,foot] of [[-.166,-.205],[-.077,-.036]]){
    rod(b,[x,.162,-.032],[foot,.126,.077],.035,'slate')
    rod(b,[foot,.125,.077],[foot,.032,.09],.03,'slate')
    pot(b,foot,.008,.098,[[.035,0],[.036,.022],[.026,.047],[0,.047]],'rind',7)
  }
  pot(b,-.121,.15,-.033,[[.084,0],[.103,.027],[.071,.092],[.087,.138],[.052,.166],[0,.17]],'sea',8)
  pot(b,-.118,.308,-.02,[[.027,0],[.052,.022],[.06,.066],[.052,.103],[.026,.121],[0,.125]],'skin',8)
  pot(b,-.118,.4,-.022,[[.064,0],[.073,.018],[.064,.045],[.035,.061],[0,.062]],'flax',8)
  box(b,-.096,.379,.036,.008,.008,.006,'ink');box(b,-.14,.379,.036,.008,.008,.006,'ink')
  const outline=[[.035,.106],[.065,.184],[.094,.26],[.151,.294],[.194,.277],[.211,.236],[.184,.197],[.094,.138],[.035,.106]]
  for(let i=1;i<outline.length;i++)rod(b,[...outline[i-1],.131],[...outline[i],.131],.011,'end',.011,5)
  for(const [x,y,xx,yy] of [[.079,.171,.129,.253],[.106,.149,.154,.254],[.068,.171,.161,.202],[.081,.206,.19,.225],[.092,.237,.193,.255]])
    rod(b,[x,y,.137],[xx,yy,.137],.004,'flax',.004,5)
  for(const [a,e,h] of [[[-.191,.271,-.021],[-.206,.207,.042],[-.039,.17,.113]],[[-.05,.266,-.014],[.002,.218,.052],[.084,.207,.132]]]){
    rod(b,a,e,.027,'sea',.022);rod(b,e,h,.022,'sea',.014);pot(b,h[0],h[1]-.014,h[2],[[.014,0],[.019,.012],[.015,.025],[0,.028]],'skin',7)
  }
  rod(b,[-.039,.17,.113],[.09,.183,.138],.004,'flax',.004,5)
}
function glazeBench(b){
  stool(b,0,-.005,.485,.22,.191)
  for(const [x,r,h,ink] of [[-.143,.071,.081,'sea'],[.013,.059,.054,'#619b9e']]){
    pot(b,x,.204,.017,[[.044,0],[r,h*.44],[r*.96,h],[r*.81,h],[r*.73,h*.66],[0,h*.55]],'clay',9)
    pot(b,x,.204+h*.64,.017,[[r*.77,0],[r*.78,.003],[0,.003]],ink,9)
  }
  // Flat glazed plaques drain vertically; biscuit-coloured feet are left unglazed.
  for(const [x,z,ink] of [[.103,-.042,'sea'],[.164,-.03,'#8fae94']]){
    box(b,x,.278,z,.058,.139,.024,'clay',[.12,0,0])
    box(b,x,.287,z+.014,.055,.11,.008,ink,[.12,0,0])
  }
  for(let i=0;i<3;i++)box(b,.154,.22+i*.014,.056,.107,.012,.079,'sand',[0,.035*i,0])
  rod(b,[-.20,.208,-.089],[-.2,.377,-.089],.011,'wood')
  rod(b,[-.20,.377,-.089],[-.093,.377,-.089],.009,'wood')
  rod(b,[-.136,.376,-.089],[-.15,.301,-.037],.006,'slate')
  rod(b,[-.136,.376,-.089],[-.113,.299,-.036],.006,'slate')
}
function voussoirFrame(b){
  const cx=0,cy=.121,inner=.158,outer=.237
  function slice(a,c,r0,r1,z0,z1,ink){
    const xy=(t,r)=>[cx+r*Math.cos(t),cy+r*Math.sin(t)]
    prism(b,[xy(a,r0),xy(a,r1),xy(c,r1),xy(c,r0)],z0,z1,ink)
  }
  for(const x of [-.197,.197]){
    box(b,x,.062,-.026,.083,.122,.17,'clay')
    box(b,x,.12,-.026,.092,.018,.187,'sand')
  }
  // The gap for the keystone is deliberate. A pair of timber centres supports the two runs.
  for(const z of [-.097,.044]){
    for(let i=0;i<8;i++)slice(i*Math.PI/8,(i+1)*Math.PI/8,inner-.024,inner,z,z+.022,'wood')
    rod(b,[-.158,.124,z],[.159,.124,z],.012,'end')
    for(const x of [-.097,.097])rod(b,[x,.005,z],[x,.121,z],.014,'wood')
  }
  for(let i=0;i<9;i++)if(i!==4)slice(i*Math.PI/9+.007,(i+1)*Math.PI/9-.007,inner+.001,outer,-.103,.076,i%3===1?'sand':'#cda688')
  prism(b,[[.231,.002],[.303,.002],[.292,.072],[.246,.072]],.082,.19,'#c59974')
  box(b,-.157,.012,.133,.102,.024,.061,'slate')
}
function raisingStake(b){
  prism(b,[[-.158,0],[.084,0],[.105,.033],[.087,.197],[.064,.219],[-.121,.216],[-.146,.178]],-.122,.070,'wood')
  box(b,-.055,.217,-.028,.102,.007,.012,'rind',[0,.18,0])
  rod(b,[-.025,.213,-.025],[-.025,.333,-.025],.021,'slate')
  rod(b,[-.027,.327,-.028],[.065,.345,-.028],.024,'slate',.03)
  // A partially raised bowl sits upside down on the mushroom stake. The blank remains flat by the foot block.
  pot(b,.065,.338,-.028,[[.118,0],[.116,.018],[.09,.05],[.041,.073],[0,.077]],'#b9734e',11)
  pot(b,.065,.338,-.028,[[.117,0],[.121,.009],[.117,.015]],'#e2a677',11)
  pot(b,.161,.001,.121,[[0,0],[.085,0],[.089,.004],[.083,.009],[0,.009]],'#cb8e68',10)
  rod(b,[-.198,.015,.178],[-.069,.021,.128],.009,'end',.013)
  rod(b,[-.085,.023,.108],[-.052,.025,.153],.019,'slate',.018)
  for(const [x,z] of [[-.118,-.008],[-.075,.035]])box(b,x,.202,z,.018,.024,.016,'rind')
}
function glazersShop(b){
  const wall=[[-.209,0],[.181,0],[.181,.262],[.037,.39],[-.20,.334]]
  prism(b,wall,-.164,.081,'sand')
  prism(b,[[-.237,.32],[.037,.376],[.047,.405],[-.226,.351]],-.178,.101,'clay')
  prism(b,[[.037,.376],[.206,.245],[.215,.266],[.047,.405]],-.178,.101,'clay')
  for(const [x,y,ink] of [[-.131,.223,'#69a594'],[-.068,.23,'#d1a44d'],[-.005,.237,'#719298']]){
    sectionWindow(b,x,y,ink)
  }
  prism(b,[[.062,0],[.145,0],[.145,.158],[.123,.186],[.084,.18],[.062,.152]],.083,.095,'rind')
  box(b,-.075,.104,.130,.224,.025,.106,'wood')
  for(const x of [-.149,.003])rod(b,[x,.009,.168],[x,.095,.168],.012,'wood')
  for(const [x,z,ink] of [[-.129,.135,'#71a795'],[-.063,.14,'#e3bc6a']])prism(b,[[x-.024,.118],[x+.028,.118],[x+.015,.125],[x-.019,.128]],z-.023,z+.023,ink)
  // Large suspended hexagonal lantern with translucent colour represented by solid enamel panes.
  box(b,-.194,.312,.158,.025,.033,.169,'wood');rod(b,[-.194,.296,.221],[-.194,.245,.221],.007,'slate')
  const x=-.194,z=.221,r=.058
  pot(b,x,.121,z,[[0,0],[r*.78,.012],[r,.034],[0,.034]],'rind',6)
  pot(b,x,.152,z,[[r,0],[r,.067],[0,.067]],'#daa953',6)
  for(let i=0;i<6;i++){
    const a=i*2*Math.PI/6;rod(b,[x+r*Math.sin(a),.154,z+r*Math.cos(a)],[x+r*Math.sin(a),.219,z+r*Math.cos(a)],.004,'rind',.004,5)
  }
  pot(b,x,.217,z,[[r,0],[r*1.09,.009],[r*.27,.031],[0,.032]],'deep',6)
}
function sectionWindow(b,x,y,ink){
  prism(b,[[x-.029,y-.069],[x+.029,y-.069],[x+.029,y+.039],[x-.029,y+.024]],.083,.091,'wood')
  prism(b,[[x-.021,y-.059],[x+.02,y-.059],[x+.02,y+.026],[x-.021,y+.016]],.091,.097,ink)
}
export const uplandRecipes=[
  ['stave-jointer-horse','White Reach','prop','crafting joinery cooper stave fitting inclined plane',jointer],
  ['runner-bending-form','White Reach','prop','crafting sled runner curved bending former jig',runnerForm],
  ['felt-drying-loft','White Reach','structure','crafting fulled wool felt drying sheets loft gallery',feltLoft],
  ['snowshoe-lacer','White Reach','unit','crafting winter artisan open frame rawhide snowshoe lacing',snowshoeLacer],
  ['glaze-dipping-bench','Ochre March','prop','crafting ceramics tiles glaze dipping station glaze bath',glazeBench],
  ['voussoir-setting-frame','Ochre March','prop','crafting masonry dressed stone arch timber centring keystone',voussoirFrame],
  ['copper-raising-stake','Ochre March','prop','crafting metalwork copper bowl blank forming stake',raisingStake],
  ['lantern-glazers-shop','Ochre March','structure','crafting glass cutting glazing lantern panes shop',glazersShop]
]

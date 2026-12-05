// Original movable apparatus for inspection, payment, packing and receiving.
import * as T from 'three'
import {drawQuayBidFan} from '../../world/quay-bid-fan.js'

const block=(b,p,s,ink,tilt=[0,0,0])=>b.box(p,s,ink,tilt,0)
const peg=(b,a,c,r,ink,top=r,n=6)=>b.rod(a,c,r,ink,top,n)
const post=(b,x,z,y,h,r,ink,top=r)=>peg(b,[x,y,z],[x,y+h,z],r,ink,top)
const oval=(b,p,size,col,rot=[0,0,0])=>b.add(new T.SphereGeometry(1,8,5),col,p,rot,size)
function fan(b){
  const groups=new Map()
  drawQuayBidFan((a,c,d,ink)=>{
    if(!groups.has(ink))groups.set(ink,[])
    groups.get(ink).push(...a,...c,...d)
  },5)
  for(const [ink,xyz] of groups){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.computeVertexNormals();b.add(g,ink)
  }
}
function lotDrum(b){
  // Hand-indexed lot drum. The flat figured panel is separate from the two narrow axle piers.
  block(b,[0,.035,0],[.51,.070,.294],'rind')
  for(const x of [-.195,.195]){
    block(b,[x,.196,0],[.041,.291,.059],'sea')
    block(b,[x,.094,0],[.068,.064,.13],'wood')
  }
  peg(b,[-.237,.284,0],[.237,.284,0],.023,'brass',.023,8)
  peg(b,[-.168,.284,0],[.168,.284,0],.12,'ochre',.12,6)
  // Flat lot plate with the split-notch emblem, no printed market-price glyph.
  block(b,[0,.289,.104],[.249,.119,.018],'flax')
  block(b,[-.044,.289,.116],[.02,.084,.009],'deep')
  block(b,[.023,.289,.116],[.022,.083,.009],'deep',[0,0,-.43])
  block(b,[.244,.246,0],[.026,.086,.027],'wood');peg(b,[.244,.209,0],[.304,.209,0],.016,'brass')
}
function pigeonholes(b){
  // Freestanding sloping sorter: tall back, two visibly divided rows and folded delivery dockets.
  block(b,[0,.035,0],[.548,.07,.321],'wood')
  block(b,[0,.235,-.118],[.534,.413,.037],'deep')
  for(const x of [-.25,-.085,.085,.25]){
    const row=u=>[[u,.051,-.12],[u,.43,-.12],[u,.356,-.018],[u,.246,.129],[u,.052,.129]]
    b.hull([row(x-.012),row(x+.012)],'wood')
  }
  for(const [y,z] of [[.106,.128],[.29,-.013]])block(b,[0,y,z],[.508,.071,.027],'end')
  for(const [x,y,z,a] of [[-.169,.174,.079,.12],[0,.194,.076,-.09],[.172,.345,-.045,.08]])
    block(b,[x,y,z],[.119,.127,.008],'flax',[-.31,0,a])
  block(b,[.17,.352,-.035],[.075,.01,.005],'slate',[-.31,0,.08])
}
function tally(b){
  // Paired staves have matching diagonal score marks, bundled on an open binding hoop.
  block(b,[0,.042,.025],[.415,.084,.287],'rind')
  block(b,[0,.171,-.058],[.039,.261,.039],'wood')
  peg(b,[-.138,.29,-.058],[.141,.29,-.058],.019,'brass')
  for(let i=0;i<6;i++){
    const x=-.108+i*.043,h=.166+(i%3)*.031
    block(b,[x,.268-h/2,-.013],[.035,h,.019],i%2?'sand':'end',[-.15,0,(i-2.5)*.045])
    peg(b,[x,.268,-.014],[x,.29,-.061],.007,'rind',.006,5)
    for(const k of [0,1])block(b,[x,.182-k*.023,.002],[.023,.006,.004],'rind',[0,0,.35])
  }
  block(b,[.053,.094,.097],[.174,.016,.029],'sand',[0,-.40,0])
}
function assay(b){
  // Open assay case presents the black touchstone and a fan of three test needles.
  block(b,[0,.038,.041],[.483,.076,.343],'wood')
  block(b,[-.053,.083,.055],[.291,.035,.195],'ink',[0,.09,0])
  for(let i=0;i<3;i++)block(b,[-.113+i*.062,.103,.064],[.014,.004,.112],i===0?'brass':i===1?'clay':'slate',[0,.33,0])
  block(b,[0,.192,-.124],[.481,.268,.032],'rind',[-.18,0,0])
  block(b,[0,.202,-.101],[.415,.209,.014],'deep',[-.18,0,0])
  const pivot=[-.121,.147,-.071]
  for(const [x,y,ink] of [[.09,.164,'brass'],[.055,.239,'sand'],[-.015,.27,'clay']]){
    const tip=[x,y,-.09]
    peg(b,pivot,tip,.010,'flax',.009,5);peg(b,tip,[x+.025,y+.01,-.09],.013,ink,.008,5)
  }
}
function candleLamp(b){
  // A light-tight chimney and inclined egg socket distinguish the tester from a generic lantern.
  b.pot([0,0,0],[[0,0],[.116,0],[.149,.025],[.132,.052],[.069,.071],[.074,.148],[.112,.185],[.123,.302],[.105,.354],[.081,.383],[0,.383]],'sea',9)
  post(b,0,0,.383,.064,.061,'slate',.049);post(b,0,0,.444,.019,.075,'brass')
  peg(b,[0,.249,.054],[0,.311,.174],.079,'rind',.065,9)
  peg(b,[0,.307,.166],[0,.319,.193],.063,'brass',.069,9)
  oval(b,[0,.338,.191],[.044,.069,.043],'flax',[.68,0,0])
  b.hoop([-.126,.225,-.018],.059,.010,'brass')
}
function stapleRule(b){
  // Clamp and slide set the ends of a fleece staple on a long inlaid board.
  block(b,[0,.032,0],[.610,.064,.168],'wood')
  block(b,[-.014,.070,0],[.539,.016,.100],'flax')
  for(let i=0;i<8;i++)block(b,[-.237+i*.063,.083,-.035],[.009,.005,i%2?.019:.038],'rind')
  block(b,[-.224,.133,.011],[.027,.108,.116],'deep')
  block(b,[.143,.095,.002],[.038,.057,.172],'brass')
  block(b,[.143,.153,.011],[.018,.074,.096],'brass')
  oval(b,[-.091,.102,.022],[.132,.020,.034],'snow')
  oval(b,[.071,.102,.023],[.079,.013,.018],'flax')
  peg(b,[.232,.093,.024],[.292,.133,.024],.011,'rind')
}
function sackCollar(b){
  // An open bag hangs from a tilting collar, leaving both hands free at a packing bench.
  for(const [x,z] of [[-.176,.132],[.176,.132],[0,-.204]]){
    peg(b,[x,.012,z],[x*.76,.447,z*.76],.024,'wood',.018)
  }
  b.pot([0,.105,0],[[0,0],[.062,.009],[.120,.041],[.128,.139],[.097,.227],[.117,.311],[.133,.341],[.113,.342],[.088,.257],[.069,.193],[0,.184]],'flax',10)
  b.hoop([0,.447,0],.129,.012,'deep',[Math.PI/2,0,0])
  for(const [x,z] of [[-.104,.061],[.104,.061],[0,-.117]])block(b,[x,.437,z],[.028,.054,.021],'brass')
  block(b,[0,.024,.106],[.366,.041,.048],'rind')
}
function skidTongs(b){
  // Broad rail clamp arches over a slatted crate. Opposed jaws hook beneath the bottom skids.
  for(const x of [-.113,.113])block(b,[x,.022,0],[.046,.044,.256],'rind')
  block(b,[0,.121,0],[.353,.154,.246],'end')
  for(const x of [-.143,.143])block(b,[x,.125,.127],[.044,.161,.016],'wood')
  for(const s of [-1,1]){
    peg(b,[s*.186,.08,.006],[s*.187,.182,.006],.016,'slate')
    peg(b,[s*.187,.182,.006],[-s*.074,.409,.006],.018,'deep')
    peg(b,[-s*.074,.409,.006],[0,.474,.006],.014,'slate')
    block(b,[s*.164,.078,.006],[.065,.027,.085],'slate')
  }
  peg(b,[0,.339,-.018],[0,.339,.031],.026,'brass',.026,8)
  b.hoop([0,.498,.004],.033,.008,'brass')
}
function grainSieve(b){
  // Inclined broad sieve over a split receiving drawer: visible open lattice, not a painted texture.
  for(const [x,h] of [[-.235,.261],[.233,.098]])for(const z of [-.124,.124])
    block(b,[x,h/2,z],[.039,h,.041],'rind')
  for(const z of [-.142,.142])block(b,[0,.19,z],[.546,.052,.034],'wood',[0,0,-.324])
  for(const x of [-.23,.233])block(b,[x,.19-x*.336,0],[.025,.042,.281],'end')
  for(let i=0;i<8;i++){
    const x=-.196+i*.055
    block(b,[x,.181-x*.335,0],[.012,.012,.274],'brass')
  }
  for(let i=0;i<5;i++)block(b,[0,.180,-.110+i*.055],[.462,.011,.010],'brass',[0,0,-.324])
  block(b,[.072,.027,.014],[.230,.054,.217],'wood')
  block(b,[.067,.056,.026],[.181,.009,.145],'sand')
}
function carpets(b){
  // A two-faced display saddle. Geometric borders follow each hanging length of cloth.
  for(const x of [-.213,.213]){
    peg(b,[x,.013,-.186],[x,.473,0],.020,'rind')
    peg(b,[x,.013,.186],[x,.473,0],.020,'rind')
  }
  peg(b,[-.26,.461,0],[.26,.461,0],.023,'end')
  for(const [x,w,h,paint,border] of [[-.115,.172,.160,'brick','flax'],[.104,.168,.244,'sea','sand']]){
    const hem=(.470-h)*.395
    const slices=offset=>[[x-w/2,.470,0],[x-w/2,h,hem],[x+w/2,h,hem],[x+w/2,.470,0]].map(([u,y,z])=>[u,y,z+offset])
    b.hull([slices(-.005),slices(.005)],paint)
    for(const edge of [-1,1])peg(b,[x+edge*w*.396,.464,.01],[x+edge*w*.396,h+.006,hem+.01],.0045,border,.0045,4)
    for(const f of [.11,.21]){
      const y=h+f*(.47-h),z=(.47-y)*.395
      block(b,[x,y,z+.007],[w*.94,.016,.010],border,[-.375,0,0])
    }
    for(const edge of [-1,0,1])peg(b,[x+w*.34*edge,h,hem],[x+w*.34*edge,h-.032,hem+.004],.004,'flax',.003,4)
  }
}
function dividerCrate(b){
  // Nine separated cells cushion bottles. Three tall necks occupy different diagonals.
  block(b,[0,.028,0],[.476,.056,.407],'end')
  for(const s of [-1,1]){
    block(b,[s*.228,.113,0],[.021,.172,.397],'wood')
    block(b,[0,.099,s*.194],[.476,.135,.02],'wood')
  }
  for(const x of [-.073,.073])block(b,[x,.103,0],[.014,.129,.373],'sand')
  for(const z of [-.062,.062])block(b,[0,.104,z],[.444,.13,.012],'sand')
  for(const [x,z,c] of [[-.145,-.126,'sea'],[0,.002,'clay'],[.145,.126,'kelp']]){
    b.pot([x,.049,z],[[0,0],[.045,0],[.052,.098],[.052,.155],[.027,.188],[.019,.201],[.019,.249],[.026,.251],[.023,.263],[0,.263]],c,8)
    post(b,x,z,.306,.016,.016,'wood')
  }
}
function shuttle(b){
  // Low payment hatch. A movable brass-edged tray is extended through the opening below the grille.
  block(b,[0,.050,0],[.537,.100,.306],'rind')
  for(const x of [-.213,.213])block(b,[x,.259,-.041],[.044,.366,.059],'wood')
  block(b,[0,.439,-.041],[.48,.046,.063],'end')
  block(b,[0,.206,-.041],[.435,.027,.047],'end')
  for(const x of [-.155,-.079,0,.079,.155])block(b,[x,.313,-.041],[.012,.193,.015],'brass')
  block(b,[0,.326,-.041],[.411,.014,.019],'brass')
  block(b,[.035,.116,.119],[.167,.028,.244],'brass')
  block(b,[.035,.141,.129],[.139,.014,.201],'deep')
  for(const x of [-.047,.117])block(b,[x,.145,.121],[.012,.035,.230],'wood')
  block(b,[.035,.151,.234],[.168,.046,.018],'rind')
}
export const receivingRecipes=[
  ['quay-bid-fan','Tern March','prop','standard rose salt posted market bid copper price blades',fan],
  ['lot-number-drum','Tern March','prop','receiving lot indexing drum placard tally crank',lotDrum],
  ['invoice-pigeonholes','Tern March','prop','paper delivery invoices docket sorting post',pigeonholes],
  ['cleft-tally-bundle','Rainward Weald','prop','payment scoring receipt tally split staves bundle',tally],
  ['assay-streak-case','Ochre March','prop','gold assay touchstone streak needles comparison',assay],
  ['egg-candling-lamp','Tern March','prop','egg inspection shell lamp candling tester',candleLamp],
  ['fleece-staple-rule','White Reach','prop','wool fleece staple length gauge clamp quality',stapleRule],
  ['sack-mouth-collar','Ochre March','prop','open sack collar packing bag loading',sackCollar],
  ['crate-skid-tongs','Tern March','prop','crate receiving lifting tongs jaw skids',skidTongs],
  ['grain-proof-sieve','Ochre March','prop','grain sample sieve inspection sieve lattice drawer',grainSieve],
  ['carpet-saddle-rack','White Reach','prop','rug carpet saddle draped textile display',carpets],
  ['jar-divider-crate','Rainward Weald','prop','bottle packing crate divided cells goods storage',dividerCrate],
  ['pay-window-shuttle','Tern March','prop','payment exchange cashier grille shuttle drawer hatch',shuttle]
]

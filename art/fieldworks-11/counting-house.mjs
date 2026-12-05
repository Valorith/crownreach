// Counting-house and market yard. Original portable shop fixtures, grounded in local Y-up space.
import * as THREE from 'three'
import {drawSaltCounter} from '../../world/salt-counter.js'

const board=(b,p,size,ink='wood',rot=[0,0,0])=>b.box(p,size,ink,rot,0)
const rail=(b,a,c,r,ink='wood',tip=r,sides=7)=>b.rod(a,c,r,ink,tip,sides)
const drum=(b,x,y,z,r,h,ink,top=r,n=12)=>rail(b,[x,y,z],[x,y+h,z],r,ink,top,n)
function sampleCounter(b){
  const groups=new Map()
  drawSaltCounter((a,c,d,ink)=>{
    if(!groups.has(ink))groups.set(ink,[])
    groups.get(ink).push(...a,...c,...d)
  },2)
  for(const [ink,xyz] of groups){
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3))
    g.computeVertexNormals();b.add(g,ink)
  }
}
function countingRunnel(b){
  // A counting board is a low sloping desk. Coins slide between a teller's row dividers.
  for(const x of [-.242,.242])board(b,[x,.068,0],[.061,.136,.373],'rind')
  board(b,[0,.142,0],[.655,.062,.431],'wood',[.15,0,0])
  const level=z=>.178-.15*z
  for(const x of [-.281,-.143,0,.143,.281])board(b,[x,level(0)+.008,0],[.018,.035,.383],'brass',[.15,0,0])
  board(b,[0,level(.184)+.009,.187],[.584,.04,.025],'end')
  for(const [x,z,count,metal] of [[-.21,.08,3,'brass'],[-.07,.02,2,'slate'],[.074,.074,4,'brass'],[.209,-.036,1,'sand']]){
    for(let i=0;i<count;i++)drum(b,x+i*.002,level(z)+.009+i*.011,z,.047,.012,metal,.047,9)
  }
  // Raised back rail with a fixed central counting bead and slightly offset loose beads.
  for(const x of [-.263,.263])board(b,[x,.26,-.179],[.027,.15,.033],'rind')
  rail(b,[-.269,.304,-.176],[.274,.304,-.176],.008,'brass',.008,6)
  for(const x of [-.203,-.161,-.12,.04,.19])rail(b,[x-.014,.304,-.176],[x+.014,.304,-.176],.030,x>.1?'mint':'clay',.03,8)
}
function nestedMeasures(b){
  // Graduated trade vessels with level rims: open copper pails, not closed amphorae.
  for(const [x,z,r,h,col] of [[-.205,-.072,.180,.367,'clay'],[.13,-.107,.139,.278,'brass'],[.212,.131,.096,.194,'sea'],[-.044,.163,.065,.125,'sand']]){
    b.pot([x,0,z],[[0,0],[r*.69,0],[r*.77,.016],[r*.96,h*.91],[r*1.02,h*.94],[r*1.02,h],[r*.91,h],[r*.69,.027],[0,.027]],col,12)
    const ax=x-r*.30
    rail(b,[ax,h*.74,z+r*.88],[ax,h*.74,z+r*1.22],r*.069,'rind')
    rail(b,[ax,h*.74,z+r*1.22],[ax,h*.39,z+r*1.22],r*.069,'rind')
    rail(b,[ax,h*.39,z+r*1.22],[ax,h*.39,z+r*.86],r*.069,'rind')
    for(let n=1;n<=3;n++)board(b,[x+r*.35,h*(.27+.13*n),z+r*(.73+.023*n)],[r*(n===2?.13:.21),r*.046,.012],'flax')
  }
}
function platformWeigher(b){
  // Large loads stand on the deck; the fixed pillar carries a glazed pointer dial.
  board(b,[-.04,.046,.01],[.65,.092,.523],'slate')
  board(b,[-.046,.112,.021],[.608,.034,.485],'wood')
  for(let i=0;i<5;i++)board(b,[-.28+i*.117,.139,.022],[.104,.018,.445],i%2?'end':'sand')
  board(b,[.302,.118,-.157],[.127,.104,.114],'deep')
  board(b,[.301,.352,-.155],[.067,.431,.072],'sea')
  rail(b,[.301,.570,-.211],[.301,.570,-.096],.129,'deep',.118,16)
  rail(b,[.301,.570,-.095],[.301,.570,-.081],.102,'flax',.102,16)
  for(let j=0;j<5;j++){
    const a=Math.PI*(.10+j*.20)
    rail(b,[.301+.077*Math.cos(a),.57+.077*Math.sin(a),-.073],[.301+.091*Math.cos(a),.57+.091*Math.sin(a),-.073],.004,'ink',.004,5)
  }
  rail(b,[.301,.57,-.071],[.246,.631,-.071],.007,'brick',.004,6)
  rail(b,[.301,.57,-.078],[.301,.57,-.064],.015,'brass',.015,8)
}
function stillage(b){
  // A horizontal cask rests in two V cradles, bung upwards, tap facing the front basin.
  for(const z of [-.174,.141]){
    board(b,[0,.035,z],[.47,.069,.075],'rind')
    for(const s of [-1,1])board(b,[s*.144,.13,z],[.065,.267,.078],'wood',[0,0,-s*.44])
  }
  const levels=[[-.247,.143],[-.204,.166],[-.049,.186],[.097,.182],[.21,.155],[.239,.14]]
  for(let i=1;i<levels.length;i++){
    const [a,r]=levels[i-1],[c,t]=levels[i]
    rail(b,[0,.272,a],[0,.272,c],r,'end',t,14)
  }
  for(const [z,r] of [[-.186,.171],[.117,.180],[.192,.159]])
    rail(b,[0,.272,z-.013],[0,.272,z+.013],r+.005,'slate',r+.004,14)
  drum(b,.009,.447,-.033,.026,.027,'rind',.028,8)
  rail(b,[0,.237,.231],[0,.237,.312],.025,'brass',.02)
  rail(b,[0,.24,.305],[0,.201,.309],.02,'brass',.015)
  board(b,[0,.268,.275],[.075,.015,.02],'deep')
  b.pot([0,0,.308],[[0,0],[.074,0],[.116,.038],[.131,.083],[.117,.09],[.062,.023],[0,.023]],'sea',12)
}
function spiceCarousel(b){
  // Six pie-shaped bins and one scalloped crown around a labelled central spindle.
  drum(b,0,0,0,.174,.062,'rind',.19,12)
  drum(b,0,.06,0,.098,.106,'wood',.091,9)
  drum(b,0,.164,0,.31,.035,'wood',.318,12)
  const polar=(a,r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r]
  for(let k=0;k<6;k++){
    const a=k*Math.PI/3,c=(k+1)*Math.PI/3,h=(a+c)/2
    const rim=[polar(a,.295,.251),polar(h,.322,.26),polar(c,.295,.251)]
    const low=rim.map(([x,,z])=>[x,.178,z])
    b.hull([low,rim].map(row=>[...row,[row[2][0]*.95,row[2][1],row[2][2]*.95],[row[0][0]*.95,row[0][1],row[0][2]*.95]]),'brass')
    const p=polar(h,.172,.221),ink=['ochre','brick','kelp','sand','clay','rind'][k]
    b.add(new THREE.SphereGeometry(1,8,4),ink,p,[0,-h,0],[.093,.043,.062])
    rail(b,polar(a,.057,.229),polar(a,.293,.234),.010,'rind',.010,5)
  }
  drum(b,0,.191,0,.031,.209,'rind',.026,8)
  b.pot([0,.385,0],[[0,0],[.075,0],[.071,.015],[.038,.025],[.026,.066],[0,.077]],'brass',9)
}
function fishSlab(b){
  // Draining slate on a thick ice bed. Three whole fish cross the collector gutter.
  for(const x of [-.219,.219])board(b,[x,.086,0],[.095,.173,.36],'slate')
  board(b,[0,.186,0],[.673,.045,.41],'deep',[.105,0,0])
  for(const [x,z,w,d] of [[-.21,-.055,.19,.21],[.01,-.055,.207,.204],[.22,-.056,.161,.227],[-.17,.095,.226,.091],[.09,.1,.209,.095]])
    board(b,[x,.224-.10*z,z],[w,.042,d],'ice',[.105,0,0])
  for(const [cx,z,a,shade] of [[-.102,-.111,-.16,'sea'],[.083,.026,-.06,'slate'],[-.074,.105,.13,'mint']]){
    const y=.268-.105*z,local=(dx,dy,dz)=>[cx+dx*Math.cos(a)-dz*Math.sin(a),y+dy,z+dx*Math.sin(a)+dz*Math.cos(a)]
    const rings=[[-.151,.010,.022],[-.082,.032,.056],[.040,.036,.061],[.128,.026,.038],[.166,.006,.005]]
    b.hull(rings.map(([x,h,w])=>[local(x,-h,0),local(x,0,-w),local(x,h,0),local(x,0,w)]),shade)
    b.hull([-.005,.005].map(h=>[local(-.138,h,0),local(-.194,h,-.039),local(-.183,h,.002),local(-.204,h,.043)]),'deep')
    b.orb(local(.103,.021,.028),[.009,.007,.009],'ink')
  }
  board(b,[0,.218,.198],[.672,.030,.025],'slate')
}
function sealLever(b){
  // Hinged mint-green gooseneck with hand lever and paired brass dies. A wide base catches wax drips.
  board(b,[0,.044,.015],[.302,.088,.461],'rind')
  board(b,[0,.099,.044],[.247,.037,.322],'sea')
  const outline=[[-.175,.114],[-.194,.338],[-.153,.448],[-.061,.512],[.082,.513],[.139,.453],[.137,.370],[.065,.373],[.066,.419],[-.048,.41],[-.089,.364],[-.101,.126]]
  const slice=x=>outline.map(([d,y])=>[x,y,d])
  b.hull([slice(-.05),slice(.05)],'deep')
  drum(b,0,.125,.104,.064,.034,'brass',.061,10)
  drum(b,0,.269,.104,.044,.12,'brass',.035,10)
  rail(b,[-.068,.451,.060],[.071,.451,.060],.022,'brass',.023,10)
  rail(b,[0,.451,.060],[0,.572,.254],.017,'wood',.014)
  b.orb([0,.592,.285],[.031,.036,.055],'brick',[-.49,0,0])
  board(b,[-.054,.124,-.023],[.098,.007,.084],'flax',[0,.23,0])
  drum(b,-.062,.129,-.013,.023,.009,'brick',.02,8)
}
function rollerBed(b){
  for(const x of [-.257,.231])for(const z of [-.133,.133]){
    const h=x<0?.275:.166
    board(b,[x,h*.5,z],[.045,h,.051],'rind')
  }
  for(const z of [-.17,.17])board(b,[0,.226,z],[.622,.056,.036],'sea',[0,0,-.222])
  for(let i=0;i<7;i++){
    const x=-.259+i*.084,y=.233-.22*x
    rail(b,[x,y,-.168],[x,y,.170],.039,i%2?'end':'wood',.039,10)
  }
  board(b,[.281,.219,0],[.038,.087,.347],'rind')
  board(b,[-.111,.328,.007],[.165,.128,.163],'flax',[0,0,-.22])
  board(b,[-.103,.390,.007],[.018,.009,.164],'brick',[0,0,-.22])
}
function baleCage(b){
  // Slatted enclosure with double strap hinges, solid padlock and one visible bound bale.
  board(b,[0,.043,0],[.51,.086,.443],'wood')
  for(const x of [-.223,.223])for(const z of [-.189,.189])
    board(b,[x,.329,z],[.035,.502,.034],'slate')
  for(const y of [.106,.508])for(const s of [-1,1]){
    board(b,[0,y,s*.191],[.475,.033,.025],'deep')
    board(b,[s*.224,y,0],[.028,.035,.40],'deep')
  }
  for(const z of [-.19,.19])for(const x of [-.153,-.074,0,.074,.153])
    board(b,[x,.314,z],[.014,.399,.018],'slate')
  for(const x of [-.224,.224])for(const z of [-.121,-.040,.04,.121])
    board(b,[x,.314,z],[.017,.40,.014],'slate')
  for(const x of [-.145,0,.145])board(b,[x,.548,0],[.059,.029,.397],'rind')
  b.box([-.016,.205,-.013],[.303,.233,.254],'flax',[0,.06,0],.022)
  board(b,[-.079,.325,-.01],[.02,.011,.242],'brick',[0,.06,0])
  board(b,[.139,.33,.213],[.072,.080,.026],'brass')
  b.hoop([.139,.371,.211],.027,.007,'slate')
}
export const countingHouseRecipes=[
  ['salt-sample-counter','Ochre March','prop','public rose salt sample counter stock trays seller',sampleCounter],
  ['counting-runnel','Tern March','prop','cash coins counting desk channels teller abacus',countingRunnel],
  ['nested-peck-measures','Ochre March','prop','graduated peck measure grain volumes copper cups',nestedMeasures],
  ['platform-weigher','Tern March','prop','platform weight dial freight bulk scales',platformWeigher],
  ['tap-cask-stillage','Tern March','prop','cask tap stillage basin cooper liquid sample',stillage],
  ['spice-carousel','Ochre March','prop','spices six compartments samples display turntable',spiceCarousel],
  ['ice-fish-slab','White Reach','prop','fishmonger fish ice slab drain seafood',fishSlab],
  ['seal-lever','Tern March','prop','receipt sealing wax letter press lever dies',sealLever],
  ['parcel-roller-bed','Rainward Weald','prop','parcel handling roller chute brake sorting',rollerBed],
  ['bonded-bale-cage','Rainward Weald','structure','bonded storage guarded bale cage lock enclosure',baleCage]
]

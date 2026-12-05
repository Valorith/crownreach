import * as THREE from 'three'
import {drawHarvestDray} from '../../world/harvest-dray.js'

const stake=(b,x,z,h,r=.025)=>b.rod([x,0,z],[x,h,z],r,'wood',r*.85,7)
const board=(b,p,size,paint,tilt=0)=>b.box(p,size,paint,[0,0,tilt],0)
function basket(b,x,y,z,r,h,paint='end'){
  b.pot([x,y,z],[[0,0],[r*.66,.01],[r,h*.85],[r*1.04,h],[r*.88,h],[r*.58,.034],[0,.034]],paint,10)
}
function hand(b,x,z,coat,hat,carry){
  for(const side of [-1,1])b.rod([x+side*.071,.033,z+side*.045],[x+side*.052,.27,z],.043,'rind',.056,7)
  b.pot([x,0,z],[[0,.23],[.124,.23],[.10,.34],[.127,.41],[.074,.466],[0,.466]],coat,9)
  b.orb([x,.52,z+.01],[.09,.10,.088],'skin')
  for(const side of [-1,1])b.orb([x+side*.034,.527,z+.091],[.010,.013,.007],'ink')
  b.orb([x,.505,z+.098],[.021,.022,.021],'skin')
  b.pot([x,0,z],[[0,.567],[.135,.569],[.134,.592],[.08,.601],[.046,.672],[0,.674]],hat,10)
  for(const side of [-1,1]){
    const end=carry(side)
    b.rod([x+side*.108,.405,z],[x+side*.135,.332,z+.06],.044,coat,.037,7)
    b.rod([x+side*.135,.332,z+.06],end,.037,'skin',.031,7)
  }
}
function thresh(b){
  b.pot([0,0,0],[[0,0],[.48,0],[.52,.037],[.47,.077],[0,.077]],'sand',12)
  for(let i=0;i<8;i++){const a=i*Math.PI/4
    b.orb([.455*Math.cos(a),.066,.455*Math.sin(a)],[.085,.041,.057],'slate',[0,-a,0])}
  // Fan the cut stems at one end, with paired ears beyond a common binding.
  for(const i of [-2,-1,0,1,2]){
    const z=-.10+i*.027
    b.rod([-.34,.086,z],[.078,.10,z*.45+.015],.012,'ochre',.014,6)
    b.orb([.098,.11,z*.8+.023],[.077,.022,.022],'flax',[0,-i*.12,0])
    b.rod([.13,.109,z*.8+.02],[.206,.117,z+.055],.009,'ochre',.002,5)
  }
  b.rod([-.065,.103,-.11],[-.084,.103,.01],.017,'rind')
  b.rod([.07,.091,-.28],[.32,.119,.19],.022,'wood')
  b.rod([.32,.119,.19],[.01,.105,.25],.033,'rind')
}
function winnow(b){
  for(const side of [-1,1])hand(b,side*.238,-.035,side<0?'sea':'brick','ochre',s=>[side*.238+s*.078,.464,.125])
  b.hull([[-.39,.48],[-.18,.415],[.08,.421],[.37,.54]].map(([x,y])=>
    [[x,y+.051,.076],[x,y,.10],[x,y,.23],[x,y+.06,.27]]),'end')
  b.orb([-.08,.458,.169],[.17,.038,.065],'flax')
}
function dray(b){
  const colors=new Map()
  drawHarvestDray((a,c,d,ink)=>{
    if(!colors.has(ink))colors.set(ink,[])
    colors.get(ink).push(...a,...c,...d)
  },true)
  for(const [ink,xyz] of colors){
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));g.computeVertexNormals();b.add(g,ink)
  }
}
function beans(b){
  for(const [x,z] of [[-.32,-.18],[.30,-.19],[.02,.31]]){
    b.rod([x,0,z],[0,.86,0],.025,'end')
    for(let i=1;i<=4;i++){const k=i/5,px=x*(1-k),pz=z*(1-k)
      b.orb([px+.045,k*.78,pz],[.096,.043,.055],i%2?'leaf':'kelp',[0,0,.45])
      if(i===2||i===3)b.orb([px,k*.78-.06,pz+.047],[.024,.085,.019],'mint',[0,0,.21])}
  }
  b.hoop([0,.76,0],.054,.018,'flax',[Math.PI/2,0,0])
}
function paddy(b){
  for(const [i,z] of [-.255,.01,.275].entries()){
    const y=.044+i*.055
    board(b,[0,y/2,z],[.91,y,.265],'rind');board(b,[0,y,z],[.85,.016,.21],'sea')
    for(const x of [-.31,-.1,.11,.31])for(const s of [-1,1])
      b.rod([x,y,z],[x+s*.047,y+.15,z+.014],.021,'leaf',.006,5)
  }
}
function coldframe(b){
  for(const x of [-.36,.36])board(b,[x,.106,0],[.05,.21,.57],'rind')
  for(const z of [-.26,.26])board(b,[0,.087,z],[.73,.17,.05],'wood')
  for(const x of [-.23,0,.23])b.orb([x,.15,.11],[.091,.08,.085],'kelp')
  for(const x of [-.32,.32])b.rod([x,.21,-.24],[x,.48,.02],.026,'wood')
  b.hull([-.34,.34].map(x=>[[x,.21,-.26],[x,.24,-.27],[x,.50,.016],[x,.473,.035]]),'ice')
  for(const x of [-.34,0,.34])b.rod([x,.24,-.27],[x,.50,.016],.02,'end')
}
function pear(b){
  b.rod([-.05,0,.02],[.01,.61,0],.078,'rind',.052)
  for(const [x,y,z,r] of [[-.22,.59,.02,.19],[.19,.69,-.07,.20],[0,.839,.07,.17]]){
    b.rod([0,.38,0],[x,y,z],.034,'wood',.017)
    b.orb([x,y,z],[r,r*.88,r],'kelp');b.orb([x+.03,y-.083,z+r*.74],[.047,.072,.044],'ochre')
  }
  basket(b,.30,0,.17,.105,.14)
}
function reaper(b){
  hand(b,0,0,'kelp','flax',s=>s<0?[-.16,.32,.15]:[.19,.36,.14])
  b.rod([.13,.31,.10],[.28,.42,.22],.026,'wood')
  b.hull([[.25,.40],[.33,.44],[.34,.53],[.27,.59],[.19,.60]].map(([x,y],i)=>
    [[x,y,.20],[x+(i===4?.003:.036),y,.205],[x+.002,y,.221]]),'slate')
  for(const x of [-.25,-.20,-.15])b.rod([-.16,.27,.15],[x,.54,.19],.024,'ochre',.039)
}
function crook(b){
  hand(b,-.07,-.03,'brick','slate',s=>s>0?[.10,.43,.11]:[-.18,.31,.14])
  b.rod([.12,0,.11],[.12,.78,.11],.024,'end')
  let prev=[.12,.78,.11]
  for(let i=1;i<=5;i++){const a=i*Math.PI/5,p=[.19-.07*Math.cos(a),.78+.074*Math.sin(a),.11]
    b.rod(prev,p,.021,'end');prev=p}
  b.orb([-.16,.27,.14],[.095,.084,.05],'wood')
}
function beast(b,body,neck,paint,face){
  const [l,h,w]=body,[x,y]=neck
  b.orb([0,h*.91,0],[l,h*.46,w],paint)
  for(const a of [-1,1])for(const s of [-1,1])b.rod([a*l*.56,.02,s*w*.64],[a*l*.59,h*.86,s*w*.60],.034,'rind',.054,7)
  b.rod([l*.57,h,0],[x,y,0],.08,paint,.067)
  b.orb([x,y,0],[.119,.105,.093],face)
  for(const side of [-1,1]){
    b.orb([x+.052,y+.021,side*.08],[.018,.016,.012],'ink')
    b.orb([x-.037,y+.022,side*.102],[.059,.026,.041],paint,[side*.24,0,0])
  }
}
function ox(b){
  beast(b,[.35,.38,.171],[.32,.41],'clay','wood')
  b.orb([.395,.372,0],[.092,.061,.093],'sand')
  for(const s of [-1,1]){
    b.rod([.31,.47,s*.067],[.29,.51,s*.193],.039,'flax',.026)
    b.rod([.29,.51,s*.193],[.315,.585,s*.211],.026,'flax',.007)
  }
  b.rod([-.31,.36,0],[-.37,.16,.043],.019,'rind')
  b.rod([.17,.47,-.213],[.17,.47,.213],.042,'end')
}
function goat(b){
  beast(b,[.235,.33,.12],[.235,.447],'snow','slate')
  for(const s of [-1,1]){
    b.rod([.224,.505,s*.043],[.168,.625,s*.087],.03,'sand',.022)
    b.rod([.168,.625,s*.087],[.101,.648,s*.092],.022,'sand',.006)
  }
  b.rod([.29,.40,.008],[.30,.302,.02],.034,'snow',.009)
  b.rod([-.19,.31,0],[-.261,.397,0],.027,'snow',.012)
}
function geese(b){
  for(const [x,z,k] of [[-.17,0,1],[.21,.13,.65]]){
    b.orb([x,.14*k,z],[.181*k,.114*k,.098*k],'snow')
    b.rod([x+.066*k,.15*k,z],[x+.091*k,.373*k,z],.049*k,'flax',.036*k)
    b.orb([x+.114*k,.384*k,z],[.067*k,.055*k,.047*k],'snow')
    for(const s of [-1,1])b.orb([x+.138*k,.40*k,z+s*.04*k],[.009*k,.01*k,.009*k],'ink')
    b.rod([x+.16*k,.382*k,z],[x+.235*k,.367*k,z],.025*k,'ochre',.009*k)
    for(const s of [-1,1])b.orb([x+.017*k,.026*k,z+s*.044*k],[.062*k,.023*k,.027*k],'clay')
  }
}
function granbin(b){
  for(const x of [-.20,.20])for(const z of [-.16,.16])stake(b,x,z,.245,.039)
  b.pot([0,.19,0],[[0,0],[.26,.02],[.301,.11],[.28,.49],[0,.50]],'wood',10)
  for(const y of [.34,.56])b.hoop([0,y,0],.292,.017,'deep',[Math.PI/2,0,0])
  b.pot([0,.65,0],[[0,0],[.355,0],[.36,.037],[.08,.245],[0,.25]],'ochre',10)
  board(b,[0,.374,.286],[.118,.145,.031],'rind')
}
function churn(b){
  b.pot([0,0,0],[[0,0],[.154,.006],[.17,.09],[.134,.435],[0,.44]],'end',9)
  for(const [y,r] of [[.08,.169],[.35,.146]])b.hoop([0,y,0],r,.018,'slate',[Math.PI/2,0,0])
  b.rod([0,.427,0],[0,.73,0],.024,'wood')
  b.rod([-.101,.73,0],[.101,.73,0],.027,'rind');basket(b,.24,0,.13,.087,.106,'sand')
}
function press(b){
  for(const x of [-.24,.24])stake(b,x,0,.72,.042)
  board(b,[0,.687,0],[.60,.071,.104],'rind')
  basket(b,0,.119,0,.205,.22);board(b,[0,.115,0],[.55,.057,.48],'wood')
  b.rod([0,.30,0],[0,.81,0],.043,'wood')
  for(const y of [.41,.49,.57])b.hoop([0,y,0],.048,.012,'flax',[1.25,0,0])
  b.rod([-.193,.79,0],[.193,.79,0],.028,'end')
  b.rod([0,.18,.13],[0,.134,.345],.032,'end');basket(b,0,0,.345,.084,.11,'brick')
}
function hayrack(b){
  for(const x of [-.33,.33])for(const s of [-1,1])
    b.rod([x,0,-s*.19],[x,.49,s*.23],.03,'wood')
  for(const s of [-1,1])b.rod([-.38,.46,s*.21],[.38,.46,s*.21],.032,'rind')
  for(const x of [-.25,-.12,.01,.14,.27])b.orb([x,.36,.01],[.092,.147,.14],'ochre',[.12,0,.18])
}
function gate(b){
  for(const x of [-.41,.41])stake(b,x,0,.66,.045)
  for(const y of [.20,.43])board(b,[-.02,y,0],[.72,.052,.041],'end')
  for(const x of [-.34,-.19,-.04,.11,.26])stake(b,x,.02,.50,.017)
  for(let row=0;row<3;row++){
    const y=.254+.047*row
    for(let i=0;i<4;i++)b.rod([-.34+i*.15,y,.019+.022*((i+row)%2)],[-.19+i*.15,y+.008,.019+.022*((i+row+1)%2)],.012,'end',.012,5)
  }
  b.rod([-.36,.14,.042],[.30,.49,.042],.022,'wood')
  b.hoop([.36,.42,0],.055,.014,'slate')
}
function scarecrow(b){
  stake(b,0,0,.87,.036);b.rod([-.36,.63,0],[.36,.69,0],.023,'end')
  b.hull([[-.245,.64],[-.12,.65],[0,.66],[.12,.665],[.25,.67]].map(([x,y])=>
    [[x,y-.055,-.042],[x,y+.019,0],[x,y-.035,.058],[x,y-(Math.abs(x)<.13?.247:.081),.018]]),'sea')
  b.orb([0,.757,.01],[.089,.096,.074],'flax');b.pot([0,.819,0],[[0,0],[.144,.01],[.081,.03],[.035,.105],[0,.106]],'ochre')
}
function duckhouse(b){
  for(const x of [-.21,.21])for(const z of [-.15,.15])stake(b,x,z,.24,.035)
  board(b,[0,.36,0],[.48,.27,.33],'end');board(b,[0,.33,.17],[.157,.203,.012],'rind')
  for(const s of [-1,1])board(b,[s*.15,.55,0],[.37,.047,.48],'kelp',-s*.46)
  b.box([0,.15,.31],[.17,.03,.39],'wood',[.59,0,0],0)
}
export const farmModels=[
  ['threshing-ring','Tern March','prop','processing floor sheaf flail',thresh],
  ['winnowing-team','Ochre March','unit','field labor tray crew',winnow],
  ['grain-sidecart','Tern March','vehicle','freight mill cart transfer',dray],
  ['bean-tripod','Rainward Weald','prop','crop raised beans',beans],
  ['step-paddy','Rainward Weald','prop','crop rice terraces',paddy],
  ['thaw-frame','White Reach','prop','crop protected seedlings',coldframe],
  ['croft-pear','Tern March','prop','crop orchard fruit basket',pear],
  ['sickle-reaper','Ochre March','unit','field labor cut sheaves',reaper],
  ['crook-herder','White Reach','unit','field labor herds',crook],
  ['yoked-ox','Ochre March','animal','livestock draft ox',ox],
  ['crag-goat','White Reach','animal','livestock upland goat',goat],
  ['paddy-geese','Rainward Weald','animal','livestock waterfowl',geese],
  ['staddle-bin','Tern March','structure','storage grain raised',granbin],
  ['dasher-churn','White Reach','prop','processing dairy',churn],
  ['screw-fruitpress','Tern March','prop','processing orchard press',press],
  ['crossbuck-manger','White Reach','prop','infrastructure fodder rack',hayrack],
  ['wattle-foldgate','Ochre March','prop','infrastructure herd enclosure',gate],
  ['field-coat','Tern March','prop','infrastructure scarecrow',scarecrow],
  ['stilt-duckhouse','Rainward Weald','structure','infrastructure flood poultry',duckhouse],
]

// Original cargo hulls. Bow +X, waterline Y=0. One vertex-colour batch per miniature.
import * as T from 'three'
import {drawSaltSling} from '../../world/openwater-freight.js'

const spar=(b,p,q,r,ink='wood',tip=r)=>b.rod(p,q,r,ink,tip,7)
const plank=(b,p,size,ink,angle=0)=>b.box(p,size,ink,[0,angle,0],0)
function hull(b,stations,side,rim='end',deck='wood'){
  const keel=([x,w,h])=>[[x,0,-w*.40],[x,h*.52,-w*.84],[x,h*.88,-w],[x,h*.88,w],[x,h*.52,w*.84],[x,0,w*.40]]
  b.hull(stations.map(keel),side)
  const strake=([x,w,h])=>[[x,h*.88,-w],[x,h,-w*1.01],[x,h,w*1.01],[x,h*.88,w]]
  b.hull(stations.map(strake),rim)
  b.hull(stations.map(([x,w,h])=>[[x,h-.002,-.95*w],[x,h+.005,-.95*w],[x,h+.005,.95*w],[x,h-.002,.95*w]]),deck)
}
function cloth(b,outline,ink,belly=.018){
  const profile=offset=>outline.map(([x,y,z],i)=>[x,y,z+offset+(i===2?belly:0)])
  b.hull([profile(-.004),profile(.004)],ink)
}
function slingLighter(b){
  const paints=new Map()
  drawSaltSling({tri(a,c,d,ink){
    if(!paints.has(ink))paints.set(ink,[])
    paints.get(ink).push(...a,...c,...d)
  }},true)
  for(const [paint,vertices] of paints){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    g.computeVertexNormals();b.add(g,paint)
  }
}
function horseFlat(b){
  hull(b,[[-.61,.192,.13],[-.48,.232,.134],[.39,.232,.134],[.55,.194,.133]],'kelp','flax','end')
  // Green side gates, tie rail and half-lowered split ramp leave a passage for livestock.
  for(const s of [-1,1]){
    for(const x of [-.44,-.13,.17,.40])spar(b,[x,.14,s*.191],[x,.389,s*.191],.015,'wood')
    for(const y of [.225,.35])plank(b,[-.019,y,s*.191],[.88,.029,.025],'mint')
    spar(b,[.40,.386,s*.19],[.677,.075,s*.189],.007,'tar')
  }
  for(const z of [-.086,.086]){
    b.box([.578,.105,z],[.29,.03,.155],'wood',[0,0,-.31],0)
    for(let i=0;i<4;i++)b.box([.488+i*.060,.147-i*.018,z],[.018,.022,.143],'flax',[0,0,-.31],0)
  }
  const rump=[-.22,.279,0]
  b.orb(rump,[.164,.091,.061],'clay')
  for(const x of [-.32,-.126])for(const z of [-.039,.039])spar(b,[x,.28,z],[x-.017,.145,z],.017,'rind',.011)
  spar(b,[-.122,.285,0],[-.065,.422,0],.045,'clay',.033)
  b.orb([-.030,.409,0],[.072,.038,.033],'clay',[0,0,-.31])
  for(const z of [-.015,.015])spar(b,[-.072,.427,z],[-.085,.477,z],.011,'rind',.002)
  spar(b,[-.35,.306,0],[-.403,.20,0],.023,'rind',.011)
}
function jarRunner(b){
  hull(b,[[-.67,.040,.23],[-.51,.169,.195],[-.12,.227,.17],[.26,.203,.164],[.52,.137,.207],[.677,.017,.31]],'slate','ochre')
  // Three rows of lidded oil jars, strapped into a raised lattice rack.
  for(const z of [-.136,.136])plank(b,[-.02,.25,z],[.69,.048,.021],'end')
  for(const x of [-.31,-.09,.14])for(const z of [-.077,.077]){
    b.pot([x,.175,z],[[0,0],[.038,0],[.067,.048],[.072,.102],[.056,.143],[.031,.153],[.032,.177],[.044,.177],[.044,.191],[0,.191]],'clay',9)
    b.pot([x,.364,z],[[.032,0],[.037,.012],[.022,.022],[0,.022]],'sand',8)
  }
  for(const x of [-.38,-.18,.04,.238])plank(b,[x,.239,0],[.023,.021,.313],'rind')
  spar(b,[.42,.19,0],[.39,.49,0],.016,'wood')
  spar(b,[-.50,.215,.06],[-.66,.115,.22],.014,'wood')
  b.orb([-.66,.115,.22],[.023,.015,.062],'ochre',[0,-.60,0])
}
function timberCrib(b){
  // The bound trunks ARE the hull. Staggered end grain and diagonal sweep keep a raft distinct.
  for(let i=0;i<7;i++){
    const z=(i-3)*.068,x=.025*Math.sin(i*2.15),r=.041+(i%2)*.006
    spar(b,[-.62+x,.056,z],[.66-x,.056,z+.014],r,i%3?'rind':'wood',r*.8)
    spar(b,[.653-x,.056,z+.014],[.669-x,.056,z+.014],r*.77,'end')
  }
  for(const x of [-.42,.03,.405]){
    plank(b,[x,.113,0],[.076,.037,.50],'end')
    for(const z of [-.178,.155])b.hoop([x,.076,z],.043,.008,'tar',[0,Math.PI/2,0])
  }
  for(const x of [-.275,.135])for(const z of [-.148,.148])spar(b,[x,.114,z],[x,.362,z],.015,'wood')
  for(const z of [-.142,0,.142])plank(b,[-.07,.36,z],[.495,.027,.142],z===0?'kelp':'mint')
  spar(b,[.43,.117,-.095],[.42,.28,-.09],.018,'wood')
  spar(b,[.26,.309,.11],[.61,.123,-.29],.017,'end')
  b.orb([.64,.104,-.326],[.029,.019,.088],'wood',[0,-.63,0])
}
function iceSchooner(b){
  hull(b,[[-.64,.061,.192],[-.45,.172,.17],[.02,.205,.15],[.345,.171,.168],[.54,.103,.245],[.654,.015,.324]],'deep','ice','sand')
  // Two unequal gaff rigs aft of the armoured, upswept ice bow.
  for(const [x,top,height,sail] of [[-.30,.57,.343,'flax'],[.132,.743,.485,'snow']]){
    spar(b,[x,.173,0],[x-.015,top,0],.015,'wood',.009)
    spar(b,[x-.008,top-.093,0],[x-.233,top-.115,0],.009,'wood')
    spar(b,[x,.229,0],[x-.276,.214,0],.009,'wood')
    cloth(b,[[x-.013,.234,0],[x-.255,.227,0],[x-.220,.25+height*.62,0],[x-.225,top-.125,0],[x-.012,top-.099,0]],sail,.043)
  }
  spar(b,[.43,.198,0],[.688,.345,0],.019,'slate')
  cloth(b,[[.139,.65,-.013],[.547,.275,-.013],[.232,.263,-.013]],'ice')
  plank(b,[-.49,.195,0],[.14,.047,.215],'brick')
}
function woolBawley(b){
  hull(b,[[-.61,.101,.179],[-.42,.174,.163],[-.2,.205,.153],[.27,.198,.158],[.495,.136,.196],[.61,.023,.252]],'wood','brick')
  for(const [x,y,z] of [[-.25,.248,-.09],[-.25,.248,.09],[-.034,.248,-.09],[-.034,.248,.09],[-.138,.387,0]]){
    b.box([x,y,z],[.218,.164,.175],'flax',[0,0,0],.025)
    for(const dx of [-.062,.062]){
      plank(b,[x+dx,y+.082,z],[.019,.009,.153],'ochre')
      for(const s of [-1,1])plank(b,[x+dx,y,z+s*.088],[.019,.15,.008],'ochre')
    }
  }
  // A short sprit sail leaves the stack visible to a buyer on the quay.
  spar(b,[.28,.162,0],[.266,.62,0],.014,'wood',.009)
  spar(b,[.27,.261,0],[.085,.581,.022],.010,'wood')
  cloth(b,[[.266,.602,.009],[.097,.568,.018],[.083,.32,.027],[.26,.283,.008]],'brick')
}
function oilTanker(b){
  hull(b,[[-.63,.109,.154],[-.49,.205,.152],[.27,.224,.146],[.51,.16,.167],[.64,.06,.209]],'tar','ochre','slate')
  // Bulging longitudinal copper tank, two raised filling necks, bund and shutoff pipe.
  b.rod([-.44,.244,0],[.29,.244,0],.147,'clay',.147,12)
  for(const x of [-.32,-.10,.13])b.rod([x,.244,0],[x+.027,.244,0],.152,'rind',.152,12)
  for(const x of [-.207,.088]){
    b.rod([x,.363,0],[x,.417,0],.060,'brass',.06,10)
    b.rod([x,.417,0],[x,.434,0],.073,'flax',.064,10)
  }
  for(const z of [-.17,.17])plank(b,[-.08,.182,z],[.78,.039,.023],'wood')
  spar(b,[.24,.255,.087],[.39,.255,.087],.020,'brass')
  spar(b,[.39,.255,.087],[.39,.177,.087],.02,'brass')
  b.hoop([.34,.29,.093],.036,.007,'brick',[0,Math.PI/2,0])
}
function flowerBier(b){
  hull(b,[[-.697,.039,.253],[-.52,.179,.184],[-.29,.236,.165],[.275,.236,.165],[.533,.164,.187],[.682,.035,.263]],'deep','brass','end')
  // A quiet waterborne bier. The shielded chamber has a high clerestory, two stepped eaves
  // and a central ridge urn. Bunches on the open terraces flank the enclosed section.
  plank(b,[-.018,.24,0],[.58,.146,.366],'brick')
  for(const s of [-1,1]){
    for(const x of [-.218,-.018,.182]){
      plank(b,[x,.266,s*.184],[.125,.068,.010],'rind')
      plank(b,[x,.272,s*.193],[.013,.064,.008],'flax')
    }
  }
  function roof(x,z,low,high,over,tone){
    const row=(u,top)=>[[u,low,-z],[u,top,-z*.72],[u,top,z*.72],[u,low,z]].reverse()
    b.hull([row(-x,high),row(x,high)],tone)
    for(const s of [-1,1])plank(b,[0,low,s*z],[x*2+.025,over,.014],'brass')
  }
  roof(.342,.219,.312,.368,.014,'sea')
  plank(b,[0,.40,0],[.355,.095,.205],'sand')
  roof(.232,.144,.446,.515,.012,'deep')
  b.pot([0,.511,0],[[0,0],[.044,0],[.038,.016],[.058,.037],[.055,.064],[.032,.085],[.035,.098],[0,.098]],'brass',9)
  for(const x of [-.455,.444]){
    b.orb([x,.218,0],[.114,.043,.119],'kelp')
    for(const [dx,dz,y] of [[0,-.062,.25],[-.056,.031,.25],[.05,.046,.241],[.02,.019,.284]])
      b.orb([x+dx,y,dz],[.034,.032,.033],dz<0?'flax':'clay')
  }
}
export const transportPieces=[
  ['salt-sling-lighter','Ochre March','vehicle','sling rig salt sacks slip shallow barge lighter',slingLighter,'transport'],
  ['horse-flat','Rainward','vehicle','horse stock livestock ramp rails ferry',horseFlat,'transport'],
  ['jar-runner','Ochre March','vehicle','lidded jars pottery oil warehouse runner',jarRunner,'transport'],
  ['timber-crib','Rainward','vehicle','log raft forestry timber sweep pole river',timberCrib,'transport'],
  ['ice-schooner','White Reach','vehicle','schooner ice bow arctic two mast sail',iceSchooner,'transport'],
  ['wool-bawley','Coast','vehicle','corded wool bales sprit sail cloth textile',woolBawley,'transport'],
  ['lamp-oil-tanker','Coast','vehicle','copper tank lamp oil filling necks fuel tanker',oilTanker,'transport'],
  ['flower-bier','Rainward','vehicle','ceremonial river funeral flower bier roof canopy',flowerBier,'transport']
]

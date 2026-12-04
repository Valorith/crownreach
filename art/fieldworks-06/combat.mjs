// Fictional Crownreach fleet miniatures. All fittings are navigation, shelter or heraldry.
const spar=(b,a,c,r,ink='wood',tip=r)=>b.rod(a,c,r,ink,tip,7)
const board=(b,p,size,ink,rotation=[0,0,0])=>b.box(p,size,ink,rotation,.012)

function hull(b,stations,ink,rail='flax',z=0){
  // Sections give each hull its own sheer, beam and keel; the deck follows the same stations.
  b.hull(stations.map(([x,w,h,k])=>[[x,k,z],[x,k+.025,z+w*.53],[x,h-.034,z+w],[x,h,z+w*.96],[x,h,z-w*.96],[x,h-.034,z-w],[x,k+.025,z-w*.53]].reverse()),ink)
  b.hull(stations.map(([x,w,h])=>[[x,h-.002,z-w*.96],[x,h-.002,z+w*.96],[x,h+.003,z+w*.96],[x,h+.003,z-w*.96]].reverse()),'end')
  for(const sign of [-1,1]){
    for(let i=1;i<stations.length;i++){
      const [x,w,h]=stations[i-1],[u,v,y]=stations[i]
      spar(b,[x,h+.006,z+sign*w*.96],[u,y+.006,z+sign*v*.96],.010,rail)
    }
  }
}
function canvas(b,outline,ink,z=0){
  // Tensioned cloth has a shallow belly and retains a visible edge.
  const front=outline.map(([x,y,belly=0])=>[x,y,z+belly])
  b.hull([front,front.map(([x,y,d])=>[x,y,d+.009])],ink)
}
function pennant(b,x,y,z,length,ink){
  canvas(b,[[x,y],[x-length*.45,y+.008,-.012],[x-length,y-.038,.015],[x-length*.46,y-.04],[x,y-.061]],ink,z)
}
function commandBarge(b){
  hull(b,[[-.60,.118,.216,.078],[-.50,.24,.199,.037],[-.23,.262,.169,.017],[.21,.259,.174,.017],[.49,.192,.201,.03],[.60,.115,.236,.085]],'deep','brass')
  // A low copper dome and brass observing hoop make the map cabin distinct from a sail.
  b.pot([-.276,.17,0],[[.18,0],[.177,.156],[.193,.165],[.196,.188],[0,.188]],'wood',10)
  b.pot([-.276,.348,0],[[.212,0],[.212,.028],[.173,.107],[.109,.155],[.041,.173],[0,.176]],'sea',12)
  b.hoop([-.276,.552,0],.059,.009,'brass',[0,.17,.29])
  for(const side of [-1,1])for(const x of [-.34,-.249])b.orb([x,.282,side*.157],[.028,.031,.014],'ink')
  board(b,[.171,.237,0],[.258,.045,.223],'wood')
  board(b,[.168,.263,0],[.213,.009,.158],'flax',[0,.14,0])
  for(const x of [.085,.244])spar(b,[x,.171,0],[x,.229,0],.021,'wood')
  for(const z of [-.19,.19]){
    spar(b,[.37,.192,z],[.37,.324,z],.013,'brass')
    pennant(b,.37,.32,z,.082,'brick')
  }
}
function patrolSmack(b){
  hull(b,[[-.54,.092,.207,.089],[-.38,.176,.191,.033],[-.07,.208,.164,.013],[.23,.176,.168,.017],[.44,.084,.211,.047],[.58,.009,.266,.103]],'brick','flax')
  spar(b,[.136,.171,0],[.101,.724,0],.019,'end',.011)
  spar(b,[.107,.623,0],[-.284,.754,0],.012,'wood')
  spar(b,[.128,.278,0],[-.389,.262,0],.013,'wood')
  canvas(b,[[.10,.615],[-.284,.745],[-.374,.272,.031],[.123,.285,.012]],'sand')
  // Broad, dark reef along the foot remains readable beside the white triangular staysail.
  canvas(b,[[.123,.330,.017],[-.365,.32,.034],[-.374,.273,.035],[.123,.284,.016]],'brick',.011)
  canvas(b,[[.133,.58],[.484,.24,.014],[.183,.258]],'flax',-.008)
  board(b,[-.315,.214,0],[.21,.070,.195],'sea')
}
function rimeguard(b){
  hull(b,[[-.54,.113,.198,.066],[-.37,.207,.179,.021],[-.03,.235,.167,.012],[.224,.207,.185,.026],[.435,.132,.255,.074],[.54,.048,.322,.123]],'slate','snow')
  // One ribbed tortoiseshell shelter. The roof flattens forward of the inset amber lookout.
  const sections=[[-.422,.139,.172,.303],[-.302,.185,.165,.388],[.072,.188,.175,.391],[.284,.13,.207,.321],[.37,.071,.235,.261]]
  const shell=([x,r,edge,peak])=>[[-r,edge],[-r*.91,edge+(peak-edge)*.52],[-r*.54,edge+(peak-edge)*.90],[0,peak],[r*.54,edge+(peak-edge)*.90],[r*.91,edge+(peak-edge)*.52],[r,edge]].map(([z,y])=>[x,y,z])
  b.hull(sections.map(shell),'sea')
  for(const x of [-.268,-.109,.058]){
    const p=shell([x,.19,.175,.398])
    for(let i=1;i<p.length;i++)spar(b,p[i-1],p[i],.010,'ice')
  }
  b.pot([-.15,.393,0],[[.062,0],[.064,.064],[0,.066]],'ochre',8)
  b.pot([-.15,.455,0],[[.079,0],[.074,.027],[.022,.051],[0,.052]],'slate',8)
  for(const sign of [-1,1])spar(b,[.278,.192,sign*.171],[.52,.296,sign*.062],.018,'ice')
}
function twinlight(b){
  for(const z of [-.204,.204])hull(b,[[-.48,.032,.158,.092],[-.30,.079,.132,.033],[.195,.079,.141,.031],[.389,.05,.174,.059],[.494,.009,.222,.114]],'deep','end',z)
  for(const x of [-.235,.21])spar(b,[x,.147,-.233],[x,.147,.233],.025,'end')
  for(const x of [-.14,-.06,.02,.10])board(b,[x,.172,0],[.073,.031,.426],'wood')
  for(const z of [-.192,.192]){
    spar(b,[-.162,.143,z],[.07,.446,z],.017,'end')
    spar(b,[.218,.155,z],[.07,.446,z],.017,'end')
  }
  spar(b,[.07,.442,-.322],[.07,.442,.322],.021,'sea')
  for(const z of [-.272,.272]){
    b.pot([.07,.235,z],[[.045,0],[.058,.028],[.052,.122],[.037,.131],[0,.131]],'brass',6)
    b.pot([.07,.36,z],[[.068,0],[.069,.016],[.03,.054],[0,.054]],'deep',6)
    spar(b,[.07,.406,z],[.07,.44,z],.009,'tar')
  }
}
function drumGalley(b){
  hull(b,[[-.63,.014,.273,.115],[-.486,.101,.185,.046],[-.22,.154,.147,.018],[.21,.153,.149,.017],[.47,.095,.189,.049],[.63,.013,.276,.128]],'ochre','brick')
  for(const side of [-1,1]){
    const x=side*.61
    spar(b,[x,.246,0],[side*.659,.346,0],.027,'brick',.018)
    spar(b,[side*.659,.346,0],[side*.638,.390,0],.018,'brick',.012)
  }
  for(const [x,r,h] of [[-.148,.119,.139],[.090,.092,.118]]){
    b.pot([x,.148,0],[[.071,0],[r,.029],[r,h],[r*.92,h+.018],[0,h+.018]],'brick',10)
    b.pot([x,.148+h,0],[[r,0],[r,.024],[0,.026]],'flax',10)
    for(let i=0;i<6;i++){
      const a=2*Math.PI*i/6,c=a+.45
      spar(b,[x+(r+.002)*Math.cos(a),.177,(r+.002)*Math.sin(a)],[x+(r+.003)*Math.cos(c),.149+h,(r+.003)*Math.sin(c)],.007,'end')
    }
  }
  for(const z of [-1,1])for(const x of [-.285,.283]){
    spar(b,[x,.156,.075*z],[x-.09,.089,.294*z],.012,'wood')
    b.orb([x-.092,.083,z*.292],[.032,.009,.059],'sea',[0,-z*.40,0])
  }
}
function fanwing(b){
  hull(b,[[-.53,.09,.288,.101],[-.363,.169,.244,.041],[-.175,.194,.19,.019],[.144,.182,.173,.015],[.40,.12,.202,.044],[.571,.014,.266,.10]],'kelp','brass')
  spar(b,[.108,.176,0],[.082,.793,0],.020,'wood',.011)
  // Sail battens radiate from a single coloured tack; stepped edges resemble a folding fan.
  const tack=[.093,.27,0],edge=[[-.316,.30,.007],[-.369,.452,.028],[-.311,.607,.033],[-.192,.731,.019],[-.032,.777,0],[.086,.738,-.008]]
  for(let i=1;i<edge.length;i++){
    canvas(b,[tack,edge[i-1],edge[i]],i%2?'mint':'kelp')
    spar(b,[tack[0],tack[1],.013],edge[i].map((v,k)=>k===2?v+.014:v),.010,'end')
  }
  board(b,[-.353,.282,0],[.207,.096,.178],'brick')
  spar(b,[-.37,.317,0],[-.394,.47,0],.013,'wood')
  pennant(b,-.39,.46,0,.13,'flax')
}
function courier(b){
  hull(b,[[-.619,.021,.18,.084],[-.402,.118,.141,.024],[-.14,.154,.135,.012],[.205,.136,.143,.016],[.455,.069,.169,.054],[.625,.007,.224,.115]],'slate','sand')
  // A slender two-master. The kicked-up red stern and paired cream sails make a long, low silhouette.
  for(const [x,height,reach] of [[-.195,.497,.232],[.168,.626,.292]]){
    spar(b,[x,.138,0],[x-.070,height,0],.014,'wood',.008)
    canvas(b,[[x-.070,height-.016],[x-reach,.220,.017],[x-.016,.257,.008]],'flax')
    spar(b,[x-.016,.247,0],[x-reach-.006,.21,.012],.009,'wood')
  }
  canvas(b,[[.105,.55],[.466,.186,.007],[.204,.22]],'brick',-.008)
  board(b,[-.407,.166,0],[.18,.045,.109],'brick')
  pennant(b,.101,.625,0,.109,'brick')
}
function watchfloat(b){
  // Pontoon house on a chamfered rectangular raft, with a raised gate, twin parapets and an open front.
  for(const z of [-.216,.216])hull(b,[[-.443,.068,.153,.061],[-.365,.096,.144,.018],[.363,.096,.144,.018],[.443,.068,.153,.061]],'deep','tar',z)
  const corners=[[-.36,-.30],[.35,-.30],[.446,-.219],[.446,.218],[.35,.30],[-.36,.30],[-.451,.212],[-.451,-.212]]
  b.hull([.15,.215].map(y=>corners.map(([x,z])=>[x,y,z]).reverse()),'end')
  for(const z of [-.171,.171]){
    board(b,[-.098,.331,z],[.301,.226,.128],'brick')
    board(b,[-.098,.458,z],[.334,.035,.161],'sand')
    for(const x of [-.199,-.007])board(b,[x,.494,z],[.093,.052,.137],'brick')
    board(b,[.056,.346,z],[.018,.058,.075],'ink')
  }
  board(b,[-.163,.474,0],[.139,.049,.211],'wood')
  spar(b,[-.185,.498,0],[-.185,.693,0],.014,'end')
  pennant(b,-.185,.686,0,.168,'sea')
  for(const z of [-.24,.24])spar(b,[.315,.211,z],[.315,.282,z],.024,'deep')
}
export const combatPieces=[
  ['astrolabe-command-barge','Coast','vehicle','fleet command chart dome observation admiralty',commandBarge,'combat'],
  ['skerry-patrol-smack','Coast','vehicle','fleet patrol coastal gaff sail shelter',patrolSmack,'combat'],
  ['rimeguard-deckboat','White Reach','vehicle','fleet polar watch covered deck lookout ice',rimeguard,'combat'],
  ['twinlight-picket','Rainward','vehicle','fleet night watch catamaran lanterns picket',twinlight,'combat'],
  ['muster-drum-galley','Ochre March','vehicle','fleet muster signals drums oars',drumGalley,'combat'],
  ['fanwing-coastguard','Rainward','vehicle','fleet coastguard fan sail reeds patrol',fanwing,'combat'],
  ['swiftwater-courier','Coast','vehicle','fleet courier schooner paired sails dispatch',courier,'combat'],
  ['gatehouse-watchfloat','Ochre March','vehicle','fleet watch floating gate harbour pontoon guard',watchfloat,'combat']
]

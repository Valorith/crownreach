// Crownreach fisheries. Transverse stations express displacement and freeboard;
// each boat is drawn rigged for its particular work, without a crew or catch implied.
const spar=(b,a,c,r,mat='wood',tip=r)=>b.rod(a,c,r,mat,tip,6)
const board=(b,p,size,mat,angle=0)=>b.box(p,size,mat,[0,angle,0],0)
function hull(b,stations,paint,trim='flax',z=0){
  const shell=([x,w,h])=>[[x,.012,z-w*.35],[x,h*.37,z-w*.84],[x,h,z-w],[x,h,z+w],[x,h*.37,z+w*.84],[x,.012,z+w*.35]]
  b.hull(stations.map(shell),paint)
  const deck=([x,w,h])=>[[x,h,z-w*.99],[x,h+.008,z-w*.98],[x,h+.008,z+w*.98],[x,h,z+w*.99]]
  b.hull(stations.map(deck),'end')
  for(let i=1;i<stations.length;i++){
    const [x,w,h]=stations[i-1],[u,v,t]=stations[i]
    for(const side of [-1,1])spar(b,[x,h+.013,z+side*w],[u,t+.013,z+side*v],.011,trim)
  }
}
function canvas(b,shape,color,z=0){
  b.hull([z-.006,z+.006].map(depth=>shape.map(([x,y])=>[x,y,depth])),color)
}
function wheelBoat(b){
  for(const z of [-.202,.202]){
    hull(b,[[-.57,.044,.14],[-.37,.092,.15],[.06,.086,.126],[.38,.072,.14],[.55,.022,.20]],'sea','end',z)
    spar(b,[-.23,.145,z],[.065,.46,z],.023,'wood')
    spar(b,[.34,.143,z],[.065,.46,z],.023,'wood')
  }
  for(const x of [-.46,-.34])board(b,[x,.166,0],[.092,.031,.47],'end')
  const cx=.065,cy=.453,rad=.286
  spar(b,[cx,cy,-.265],[cx,cy,.268],.035,'tar')
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3+.10
    const point=(r,angle,z)=>[cx+r*Math.cos(angle),cy+r*Math.sin(angle),z]
    for(const z of [-.151,.151]){
      spar(b,point(.023,a,z),point(rad,a,z),.014,'end')
      spar(b,point(rad,a,z),point(rad,a+Math.PI/3,z),.012,'wood')
    }
    // Alternating open spokes and curved, mint-painted scoops leave gaps through the wheel.
    if(i%2===0) b.hull([-.149,.149].map(z=>[point(.15,a+.30,z),point(.225,a+.14,z),point(rad,a,z),point(rad-.006,a-.055,z),point(.218,a+.085,z),point(.148,a+.24,z)]),'mint')
  }
  board(b,[-.35,.213,0],[.24,.061,.19],'brick')
}
function kelpLighter(b){
  hull(b,[[-.63,.157,.122],[-.49,.232,.133],[-.10,.241,.142],[.32,.218,.16],[.53,.133,.197],[.605,.052,.231]],'ochre','deep')
  for(const z of [-.145,.145]){
    spar(b,[-.48,.14,z],[-.44,.385,z],.023)
    spar(b,[-.44,.385,z],[.12,.183,z],.024,'end')
  }
  for(let j=0;j<6;j++){
    const x=-.44+j*.103,y=.385-j*.036
    spar(b,[x,y,-.181],[x,y,.184],.017,'wood')
  }
  // Lobed blades folded over the sloping rack. The overhanging tips read below the side rail.
  for(const [i,ink] of ['kelp','leaf','kelp','sea','leaf'].entries()){
    const x=-.40+i*.117,y=.393-i*.041
    const ribs=[[x-.022,y,-.065,.019],[x,y+.015,.063,.043],[x-.009,y+.007,.17,.028],[x+.018,y-.047,.224,.041],[x+.012,y-.128,.24,.006]]
    b.hull(ribs.map(([a,h,z,w])=>[[a-w,h,z],[a,h+.008,z],[a+w,h,z],[a,h-.009,z]]),ink)
  }
  spar(b,[.26,.167,-.11],[.49,.339,-.12],.017,'wood')
  for(let i=0;i<3;i++)spar(b,[.49,.339,-.12],[.55,.388,-.15+i*.03],.008,'brass')
}
function squidLamper(b){
  hull(b,[[-.59,.073,.185],[-.48,.151,.174],[-.18,.174,.162],[.25,.149,.182],[.48,.066,.206],[.56,.008,.295]],'slate','flax')
  for(const x of [-.324,.273]){
    spar(b,[x,.174,-.10],[x,.45,0],.016,'end')
    spar(b,[x,.174,.10],[x,.45,0],.016,'end')
    spar(b,[x,.45,-.25],[x,.45,.25],.015,'wood')
  }
  for(const z of [-.226,.226]){
    spar(b,[-.45,.453,z],[.397,.453,z],.015,'deep')
    for(const x of [-.32,-.12,.085,.28]){
      spar(b,[x,.452,z],[x,.393,z],.009,'ink')
      b.orb([x,.348,z],[.041,.057,.041],'ochre')
      b.pot([x,.387,z],[[0,0],[.045,0],[.027,.024],[0,.024]],'brick',8)
    }
  }
  board(b,[.027,.186,0],[.23,.04,.151],'sea')
}
function pearlFloat(b){
  // Buoyant hide rolls surround a clear water opening under the diver's hoist.
  for(const z of [-.236,.236]){
    b.orb([0,.105,z],[.48,.107,.108],'rind')
    for(const x of [-.236,.236])b.hoop([x,.104,z],.094,.011,'flax',[0,Math.PI/2,0])
    board(b,[0,.209,z],[.907,.041,.145],'end')
  }
  for(const x of [-.362,.362])board(b,[x,.212,0],[.176,.045,.487],'end')
  spar(b,[-.13,.238,-.236],[.03,.676,0],.024,'wood')
  spar(b,[-.13,.238,.236],[.03,.676,0],.024,'wood')
  spar(b,[.24,.235,0],[.03,.676,0],.022,'wood')
  spar(b,[.021,.652,-.012],[.016,.44,-.012],.009,'tar')
  // Bell lip, broad crown and one porthole make the diving apparatus an identifiable object.
  b.pot([.016,.237,-.012],[[0,0],[.11,0],[.116,.025],[.091,.043],[.089,.124],[.065,.167],[.025,.186],[0,.186]],'brass',12)
  b.rod([.019,.336,.059],[.019,.336,.091],.035,'deep',.03,10)
  spar(b,[.015,.42,-.014],[.015,.442,-.014],.015,'wood')
  board(b,[-.358,.29,.108],[.134,.109,.082],'brick')
}
function pushSkiff(b){
  hull(b,[[-.46,.105,.16],[-.32,.151,.137],[-.05,.176,.121],[.24,.145,.116],[.38,.075,.14]],'brick','end')
  const a=[.28,.178,0],left=[.659,.153,-.335],right=[.659,.153,.335]
  for(const end of [left,right])spar(b,[-.16,.223,0],end,.018,'end')
  spar(b,left,right,.014,'wood')
  // Mesh slumps into a shallow pouch near the throat rather than a flat triangular plank.
  const pt=(t,u)=>[a[0]+.378*t,.17-.077*Math.sin(Math.PI*t)*(1-u*u)-.017*t,.327*t*u]
  for(const u of [-.66,0,.66])for(let j=0;j<3;j++)spar(b,pt(j/3,u),pt((j+1)/3,u),.008,'mint')
  for(const t of [.34,.66,.91])for(const [u,v] of [[-1,0],[0,1]])spar(b,pt(t,u),pt(t,v),.008,'mint')
  board(b,[-.282,.157,0],[.091,.046,.218],'flax')
  b.pot([-.11,.145,.067],[[0,0],[.05,0],[.068,.073],[.059,.086],[.049,.073],[0,.065]],'sea',9)
}
function eelSmack(b){
  hull(b,[[-.59,.065,.23],[-.39,.155,.194],[-.125,.175,.177],[.1,.17,.182],[.39,.121,.213],[.59,.012,.27]],'deep','end')
  b.hull([-.148,.22].map(x=>[[x,.183,-.15],[x,.282,-.123],[x,.282,.123],[x,.183,.15]]),'tar')
  for(let i=0;i<7;i++)board(b,[-.136+i*.055,.291,0],[.028,.018,.243],'sand')
  for(const z of [-.125,.125])spar(b,[-.156,.291,z],[.225,.291,z],.012,'sea')
  spar(b,[.345,.21,0],[.336,.752,0],.019,'end',.011)
  spar(b,[.073,.632,0],[.492,.719,0],.013,'wood')
  canvas(b,[[.075,.626],[.484,.707],[.425,.398],[.106,.375]],'flax')
  canvas(b,[[.089,.592],[.483,.666],[.471,.624],[.093,.545]],'sea',.015)
  b.pot([-.40,.202,0],[[.079,0],[.086,.017],[.076,.11],[.039,.138],[.025,.124],[0,.121]],'ochre',9)
}
function tongDory(b){
  hull(b,[[-.575,.016,.264],[-.411,.145,.18],[-.14,.187,.148],[.205,.163,.164],[.43,.095,.213],[.545,.018,.296]],'flax','brick')
  for(const x of [-.237,.098])board(b,[x,.198,0],[.075,.033,.249],'deep')
  const a=[-.265,.223,-.073],c=[.302,.517,.083],d=[-.213,.19,.099],e=[.243,.588,-.092]
  spar(b,a,c,.017,'wood',.014)
  spar(b,d,e,.017,'wood',.014)
  for(const [x,y,z] of [c,e]){
    spar(b,[x,y,z-.074],[x,y,z+.074],.019,'slate')
    for(let j=0;j<4;j++)spar(b,[x,y,z-.066+.043*j],[x+.043,y+.057,z-.07+.043*j],.008,'slate')
  }
  b.pot([-.355,.198,.018],[[0,0],[.079,0],[.104,.07],[.103,.094],[.086,.097],[0,.065]],'end',10)
  for(const [x,z] of [[-.388,.03],[-.343,-.009],[-.321,.057]])b.orb([x,.282,z],[.034,.019,.026],'snow')
}
function herringDrifter(b){
  hull(b,[[-.597,.167,.249],[-.436,.226,.214],[-.12,.227,.194],[.205,.207,.214],[.459,.123,.257],[.594,.017,.354]],'sea','flax')
  for(const z of [-.14,.14]){
    b.hull([z-.018,z+.018].map(d=>[[-.604,.239,d],[-.355,.208,d],[-.42,.424,d],[-.494,.443,d]]),'brick')
  }
  spar(b,[-.468,.384,-.19],[-.468,.384,.19],.02,'ink')
  b.rod([-.468,.384,-.118],[-.468,.384,.118],.105,'mint',.105,12)
  for(let i=0;i<5;i++)b.hoop([-.468,.384,-.094+i*.047],.102,.009,'kelp')
  for(const z of [-.132,.132])b.rod([-.468,.384,z-.009],[-.468,.384,z+.009],.126,'wood',.126,12)
  b.hull([.019,.312].map(x=>[[x,.208,-.153],[x,.387,-.13],[x,.387,.13],[x,.208,.153]]),'flax')
  for(const side of [-1,1])board(b,[.145,.337,side*.142],[.157,.056,.014],'deep')
  board(b,[.153,.403,0],[.339,.036,.316],'brick')
  spar(b,[.096,.419,-.069],[.069,.562,-.067],.024,'tar')
}
export const fishPieces=[
  ['reed-fishwheel','Rainward','vehicle','fishing river scoop wheel reed current',wheelBoat,'fishing'],
  ['kelp-lighter','Coast','vehicle','fishing seaweed harvest kelp drying rack',kelpLighter,'fishing'],
  ['squid-lamper','Coast','vehicle','fishing night squid hanging lamps jiggers',squidLamper,'fishing'],
  ['pearl-dive-float','Rainward','vehicle','fishing pearl diver bell open water well raft',pearlFloat,'fishing'],
  ['shrimp-push-skiff','Ochre March','vehicle','fishing shrimp estuary bow triangular push net',pushSkiff,'fishing'],
  ['eel-well-smack','Rainward','vehicle','fishing live eel well slats lug sail estuary',eelSmack,'fishing'],
  ['oyster-tong-dory','Coast','vehicle','fishing oyster tongs shellfish gathering dory',tongDory,'fishing'],
  ['herring-drifter','White Reach','vehicle','fishing herring drift net reel wheelhouse',herringDrifter,'fishing']
]

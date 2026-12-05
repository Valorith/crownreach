import {tools} from './terrain-tools.mjs'
import {BufferGeometry,Float32BufferAttribute} from 'three'
import {drawBastComb} from '../../world/plait-bast-comb.js'
const rain='Rainward Weald',tern='Tern March',ochre='Ochre March',white='White Reach'
function piece(id,region,kind,search,make){return [id,region,kind,search,b=>make(tools(b),b)]}
export const recipes=[
  piece('plait-bast-comb',rain,'prop','raw bast comb hanging rack Sedge House',(_,b)=>{
    const groups=new Map()
    drawBastComb((a,c,d,ink)=>{if(!groups.has(ink))groups.set(ink,[]);groups.get(ink).push(...a,...c,...d)},3)
    for(const [ink,vertices] of groups){
      const geometry=new BufferGeometry()
      geometry.setAttribute('position',new Float32BufferAttribute(vertices,3));geometry.computeVertexNormals();b.add(geometry,ink)
    }
  }),
  piece('laterite-pillar',rain,'scenery','exposed ferric laterite shelf stone',({block,stalk})=>{
    block(0,0,0,.38,.12,.24,'clay');block(-.08,.09,-.01,.20,.28,.16,'brick')
    block(-.13,.34,0,.28,.11,.22,'rind',.3);block(.23,.05,.11,.089,.08,.09,'ochre');stalk(.29,-.14,.23,.05)
  }),
  piece('liana-haul-loop',rain,'prop','canopy vine climbing rope harvest',({leg,lathe},b)=>{
    lathe(-.14,0,[[.19,0],[.085,.09],[.062,.59],[.072,.64]],'rind')
    leg([-.12,.47,0],[.24,.62,.02],.046,'wood',.032)
    for(let i=0;i<2;i++)b.hoop([.13+i*.045,.40,.02+i*.02],.177-i*.025,.018,'kelp',[0,.13,0])
    leg([.27,.42,.04],[.23,.075,.12],.018,'leaf');leg([.23,.075,.12],[.32,.026,.16],.024,'kelp')
  }),
  piece('reedbed-mud-shoes',rain,'prop','wetland worker woven mud pattens',({leg,box},b)=>{
    for(const [x,z,a] of [[-.18,-.07,.28],[.17,.05,-.16]]){
      const loc=(dx,y,dz)=>[x+dx*Math.cos(a)-dz*Math.sin(a),y,z+dx*Math.sin(a)+dz*Math.cos(a)]
      const rim=Array.from({length:9},(_,i)=>loc(.125*Math.cos(i*2*Math.PI/9),.048,.30*Math.sin(i*2*Math.PI/9)))
      rim.forEach((p,i)=>leg(p,rim[(i+1)%rim.length],.025,'wood'))
      for(const d of [-.14,-.07,0,.07,.14])leg(loc(-.102,.056,d),loc(.102,.056,d),.017,'flax')
      b.hoop(loc(0,.097,.01),.076,.015,'kelp',[0,a,0])
    }
  }),
  piece('bamboo-cutting-clump',rain,'scenery','harvest bamboo culms stump grove',({leg,block,stalk})=>{
    block(0,0,0,.29,.06,.22,'kelp')
    for(const [x,z,h,dx] of [[-.17,.02,.38,-.11],[0,-.11,.71,.08],[.14,.04,.5,.145],[-.06,.13,.17,.02]]){
      leg([x,.04,z],[x+dx,h,z],.044,'leaf',.039)
      for(let y=.15;y<h;y+=.16)leg([x+dx*y/h,y,z],[x+dx*(y+.018)/h,y+.018,z],.047,'kelp')
      leg([x+dx,h,z],[x+dx,h+.012,z],.034,'flax')
    }stalk(.02,.035,.44,-.24)
  }),
  piece('forest-log-chute',rain,'structure','sloping skid trough timber extraction',({box,leg})=>{
    for(const x of [-.16,.16]){
      leg([x,.47,-.36],[x,.065,.40],.055,'wood')
      for(const [z,h] of [[-.32,.43],[.16,.16]])leg([x*1.35,0,z],[x,h,z],.035,'rind')
    }for(let i=0;i<7;i++){const z=-.33+i*.112,y=.428-i*.060;leg([-.16,y,z],[.16,y,z],.045,'end')}
    leg([-.047,.41,-.26],[.032,.30,-.02],.091,'rind',.083,9)
  }),
  piece('bark-peeler',rain,'unit','forest harvester bark stripping worker',({worker,leg,sheet})=>{
    worker(-.18,.04,1,'sea')
    leg([.13,.01,-.07],[.18,.57,-.09],.104,'rind',.08)
    sheet([[.09,.48],[.17,.49],[.16,.34],[.32,.21],[.30,.14],[.09,.28]],-.022,.017,'end')
    leg([-.20,.31,.07],[.06,.32,.025],.031,'skin');leg([-.13,.29,.05],[.09,.22,.04],.028,'skin')
  }),
  piece('stream-gravel-cradle',rain,'vehicle','river prospector gravel rocker cradle',({sheet,leg,box})=>{
    for(const z of [-.155,.155])sheet([[-.36,.17],[-.33,.27],[.27,.34],[.35,.48],[.31,.10],[.17,.064],[-.17,.057]],z,.032,'wood')
    box(0,.17,0,.63,.055,.29,'end',.09)
    for(const x of [-.19,-.08,.03,.14])box(x,.22+x*.1,0,.026,.065,.29,'slate')
    for(const z of [-.11,.11])sheet([[-.31,.10],[.29,.12],[.21,.042],[.05,.0],[-.13,.013]],z,.044,'rind')
    leg([.28,.28,.14],[.36,.59,.14],.021,'wood')
  }),
  piece('peat-bank',tern,'scenery','cut peat turf beds bog fuel',({box,block})=>{
    box(-.03,.091,-.045,.75,.18,.38,'rind');box(-.04,.196,-.10,.72,.032,.27,'kelp')
    for(const [x,z] of [[-.27,.19],[-.08,.20],[.23,.12]])box(x,.052,z,.167,.103,.18,'tar')
    for(const x of [-.29,-.12,.08,.26])box(x,.127,.149,.011,.095,.014,'ink')
  }),
  piece('osier-cutter',tern,'unit','coppice willow hand cutter willow rods',({worker,leg,lathe})=>{
    worker(.10,.04,-1,'brick')
    for(let i=0;i<7;i++)leg([-.17+i*.006,.025,-.03],[-.38+i*.059,.5+.08*(i%3),-.08+i*.02],.014,'ochre',.009)
    leg([.14,.31,.09],[-.14,.28,.025],.032,'skin');leg([.04,.31,.07],[-.17,.21,0],.03,'skin')
    lathe(-.15,0,[[.055,.18],[.061,.208]],'kelp')
  }),
  piece('chalk-overhang',tern,'scenery','chalk bluff dark flint nodules coast',({sheet,block})=>{
    sheet([[-.44,0],[.38,0],[.36,.14],[.12,.17],[.18,.30],[.44,.32],[.39,.44],[-.31,.45],[-.42,.34]],-.21,.4,'snow')
    for(const [x,y] of [[-.28,.24],[-.07,.21],[.07,.35],[.29,.39]])block(x,y,.197,.049,.025,.046,'slate')
    block(-.27,0,.28,.15,.081,.09,'flax')
  }),
  piece('timber-rafting-boom',tern,'structure','floating boom holding logs estuary',({leg,lathe})=>{
    for(const [x,z] of [[-.39,-.15],[-.16,.25],[.36,.19]])lathe(x,z,[[.05,0],[.044,.26],[.022,.29]],'rind',7)
    leg([-.39,.093,-.15],[-.16,.083,.25],.049,'tar');leg([-.16,.08,.25],[.36,.08,.19],.049,'tar')
    for(let i=0;i<4;i++)leg([-.16+i*.065,.054,-.26],[.02+i*.065,.054,.12],.043,'wood',.043,8)
  }),
  piece('stone-lewis-key',tern,'prop','quarry recessed lewis lifting key and lifting eye',({box,leg,block},b)=>{
    block(0,0,0,.25,.19,.18,'slate')
    for(const x of [-.044,0,.044])box(x,.208,.015,.036,.125,.06,x?'slate':'brass',x)
    leg([-.094,.257,.016],[.09,.257,.016],.022,'tar')
    b.hoop([0,.328,.015],.066,.018,'brass')
  }),
  piece('quarry-face-ladder',tern,'prop','portable hooked face ladder raw stone',({leg,block})=>{
    block(0,0,-.08,.23,.32,.12,'sand')
    for(const x of [-.105,.105]){
      leg([x,0,.19],[x,.58,-.12],.021,'wood');leg([x,.58,-.12],[x,.56,-.21],.021,'tar')
    }for(let i=0;i<7;i++)leg([-.105,.055+i*.074,.16-i*.040],[.105,.055+i*.074,.16-i*.040],.017,'end')
  }),
  piece('split-log-arch',tern,'vehicle','two wheel arch lift suspended bole',({leg,wheel,box})=>{
    for(const z of [-.21,.21]){
      wheel(0,.165,z,.15,'tar');leg([0,.16,z],[-.04,.40,z*.39],.036,'wood')
      leg([-.04,.40,z*.39],[.38,.19,z*.62],.027,'wood')
    }leg([-.04,.40,-.10],[-.04,.40,.10],.038,'end');leg([-.35,.13,0],[.27,.13,0],.081,'rind')
    for(const z of [-.062,.062])leg([-.04,.38,z],[-.04,.13,z],.012,'flax')
  }),
  piece('ochre-stripe-bank',ochre,'scenery','yellow pigment oxide banded open face',({sheet,block})=>{
    sheet([[-.43,0],[.4,0],[.36,.26],[.01,.35],[-.36,.28]],-.18,.32,'brick')
    sheet([[-.41,.12],[.38,.05],[.38,.12],[.04,.21],[-.4,.20]],.143,.013,'ochre')
    block(.14,.0,.22,.146,.066,.082,'ochre')
  }),
  piece('wadi-bucket-run',ochre,'structure','quarry well bag lift counterpoise shaduf',({leg,lathe,block})=>{
    block(-.16,0,0,.15,.085,.16,'sand');leg([-.16,.06,0],[-.15,.48,0],.048,'wood')
    leg([-.39,.36,0],[.35,.62,0],.026,'rind');block(-.36,.295,0,.09,.11,.081,'slate')
    leg([.33,.21,0],[.33,.62,0],.01,'flax');lathe(.33,0,[[.035,.091],[.086,.14],[.086,.205],[.067,.197]],'clay')
  }),
  piece('silica-sand-cone',ochre,'scenery','glass sand extraction silica hummock sample face',({lathe,block,leg})=>{
    lathe(-.065,0,[[.35,0],[.30,.07],[.12,.22],[.035,.28]],'flax',9)
    block(.20,0,.05,.14,.061,.14,'snow');leg([.09,.01,.13],[.16,.41,.09],.015,'rind')
    for(const y of [.23,.28,.33])leg([.13,y,.10],[.17,y+.001,.10],.009,'brick')
  }),
  piece('stone-splitter',ochre,'unit','stone worker wedges mallet dividing ledge',({worker,leg,block,box})=>{
    worker(-.14,-.08,1,'ochre');block(.12,0,.12,.275,.115,.16,'clay')
    for(const x of [-.005,.095,.195])box(x,.14,.13,.032,.083,.032,'slate',-.15)
    leg([-.2,.33,-.02],[.029,.44,.10],.03,'skin');leg([-.04,.57,.10],[.13,.29,.10],.019,'wood')
    leg([-.12,.54,.10],[.035,.61,.10],.048,'rind')
  }),
  piece('winze-collar',ochre,'structure','shallow mine shaft collar ladder head ring',({box,leg})=>{
    for(const [dx,dz,w,d] of [[0,-.19,.56,.084],[0,.19,.56,.084],[-.24,0,.082,.37],[.24,0,.082,.37]])box(dx,.11,dz,w,.20,d,'rind')
    box(0,.011,0,.42,.022,.34,'tar')
    for(const x of [-.10,.10])leg([x,.02,.02],[x,.49,-.16],.023,'wood')
    for(let i=0;i<5;i++)leg([-.10,.10+i*.076,-i*.027],[.10,.10+i*.076,-i*.027],.014,'end')
  }),
  piece('drywash-sample-fan',ochre,'prop','screened sediment trays gravel grade sample',({box,leg,block})=>{
    for(let i=0;i<3;i++){
      const x=-.22+i*.21,z=Math.abs(i-1)*.073
      box(x,.04,z,.199,.047,.37,'wood',0,(i-1)*.18)
      for(let j=0;j<4;j++)block(x+.047*(j%2)-.024,.058,z+Math.floor(j/2)*.115-.08,.023+i*.012,.034+i*.008,.029+i*.014,['flax','clay','slate'][i])
      leg([x-.069,.062,z-.19],[x-.09,.062,z+.18],.013,'rind')
    }
  }),
  piece('alabaster-window',ochre,'scenery','translucent alabaster quarry exposed stone rib',({sheet,block})=>{
    sheet([[-.37,0],[-.24,.39],[-.11,.53],[.04,.50],[.24,.35],[.35,0],[.16,.02],[.09,.34],[-.065,.40],[-.15,.31],[-.16,.018]],-.13,.23,'flax')
    block(-.28,0,.09,.11,.10,.10,'clay');block(.25,0,-.02,.15,.12,.12,'sand')
  }),
  piece('moraine-boulder-train',white,'scenery','glacial erratics exposed stone source ice',({block})=>{
    for(const [x,z,s,h] of [[-.27,-.14,.19,.29],[-.03,0,.14,.20],[.18,.09,.105,.14],[.34,.16,.073,.084]]){
      block(x,0,z,s,h,s*.78,'slate',s*8);block(x-.01,h*.90,z,s*.68,h*.16,s*.53,'snow')
    }
  }),
  piece('ice-block-tongs',white,'prop','pierced ice hauling tongs ring',({block,leg},b)=>{
    block(0,0,0,.23,.18,.19,'ice');b.hoop([0,.49,0],.073,.017,'tar')
    for(const s of [-1,1]){
      leg([s*.04,.45,0],[-s*.22,.22,.012],.023,'slate');leg([-s*.22,.22,.012],[-s*.15,.135,.012],.018,'tar')
    }
  }),
  piece('outcrop-survey-beacon',white,'prop','survey sighting poles crossed timber slat target',({leg,box,block})=>{
    for(const [x,z] of [[-.23,.16],[.21,.14],[.01,-.19]]){leg([x,0,z],[0,.48,0],.026,'wood');block(x,0,z,.059,.041,.06,'slate')}
    box(0,.51,0,.047,.30,.045,'rind');box(0,.61,0,.30,.075,.03,'tar',.6);box(0,.61,.03,.30,.075,.03,'flax',-.6)
  }),
  piece('drift-core-sampler',white,'unit','glacial moraine measuring sampler worker',({worker,leg,box,lathe})=>{
    worker(-.09,0,1,'slate');leg([.15,.025,.12],[.15,.56,.12],.023,'ice')
    for(const h of [.21,.33,.44])box(.15,h,.13,.043,.018,.052,'brick')
    leg([-.16,.30,.07],[.15,.36,.12],.035,'slate');leg([-.017,.30,.05],[.15,.26,.12],.03,'skin')
    lathe(.23,-.10,[[.052,0],[.054,.17],[.038,.18],[.038,.13]],'rind',7)
  }),
  piece('mica-fan-cut',white,'scenery','mica plates exposed crystalline sheet face',({sheet,block})=>{
    block(0,0,0,.30,.10,.20,'slate')
    for(const [x,y,dx,z] of [[-.19,.26,-.13,-.07],[-.12,.38,-.19,.02],[0,.47,.02,-.09],[.10,.31,.10,.06],[.17,.26,.17,0]]){
      sheet([[x-.064,.05],[x+dx-.052,y-.052],[x+dx+.018,y+.014],[x+dx+.079,y-.023],[x+.072,.05]],z,.034,z<0?'ice':'mint')
    }
  }),
  piece('ice-saw-pit',white,'structure','ice harvest saw pit blocks cut channel',({box,leg,sheet})=>{
    for(const x of [-.23,.22])box(x,.072,0,.26,.14,.46,'ice')
    for(const x of [-.085,.08])leg([x,.02,.14],[x,.51,-.11],.016,'wood')
    sheet([[-.07,.12],[.071,.13],[.06,.42],[-.06,.40]],-.05,.021,'slate')
    box(0,.51,-.115,.30,.048,.045,'rind')
  }),
  piece('stone-boat-sledge',white,'vehicle','low drag platform slab haul winter quarry',({sheet,box,leg,block})=>{
    for(const z of [-.17,.17])sheet([[-.43,.15],[-.34,.045],[.31,.013],[.43,.10],[.44,.15],[.30,.087],[-.30,.10]],z,.038,'rind')
    for(const x of [-.24,-.08,.08,.24])box(x,.094,0,.14,.055,.41,'end')
    block(-.07,.12,0,.21,.17,.14,'slate');leg([.32,.11,.16],[.46,.20,0],.019,'flax');leg([.32,.11,-.16],[.46,.20,0],.019,'flax')
  }),
  piece('spruce-bough-drag',white,'vehicle','forestry sledge brush haul conifer boughs',({leg,sheet})=>{
    for(const z of [-.13,.13])leg([-.37,.06,z],[.36,.15,z*.55],.033,'rind')
    for(let i=0;i<4;i++){
      const z=-.14+i*.087
      leg([-.32,.13,z],[.34,.19,z*.4],.032,'wood',.015)
      for(const x of [-.21,-.045,.11])sheet([[x-.19,.15],[x+.10,.17],[x-.12,.28]],z,.06,'kelp')
    }leg([.12,.15,-.17],[.12,.26,.18],.022,'flax')
  })
]

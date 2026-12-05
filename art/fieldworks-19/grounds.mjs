// Dimensions use one land parcel. Long sections are cut across the grain with matte end faces.
const plank=(b,x,y,z,w,h,d,col,angle=0)=>b.box([x,y,z],[w,h,d],col,[0,0,angle],0)
const pole=(b,a,c,r,col,tip=r,n=7)=>b.rod(a,c,r,col,tip,n)
const bowl=(b,x,z,profile,col,n=8)=>b.pot([x,0,z],profile,col,n)
// Profile extrusion for uneven cut faces, open eaves and survey instruments.
function slab(b,outline,z,back,ink){
  b.hull([z,back].map(depth=>outline.map(([x,y])=>[x,y,depth])),ink)
}
function log(b,a,c,r){
  pole(b,a,c,r,'rind',r*.91,9)
  const d=c.map((v,i)=>v+(v-a[i])*.012)
  pole(b,c,d,r*.85,'end',r*.84,9)
}
function hooded(b,x,z,coat){
  for(const dx of [-.054,.054]){
    pole(b,[x+dx,.026,z+.038],[x+dx*.82,.23,z],.033,'tar')
    plank(b,x+dx,.027,z+.061,.075,.053,.14,'rind')
  }
  bowl(b,x,z,[[.10,.18],[.103,.233],[.067,.345],[.08,.365],[.048,.401]],coat)
  bowl(b,x,z,[[.042,.379],[.064,.412],[.060,.488],[.039,.508]],'skin')
  for(const dx of [-.026,.022])plank(b,x+dx,.454,z+.055,.009,.014,.009,'ink')
  pole(b,[x+.003,.431,z+.05],[x+.003,.438,z+.072],.018,'skin',.009,6)
  bowl(b,x,z,[[.09,.477],[.064,.510],[.037,.55],[0,.562]],'flax')
}
const tern='Tern March',rain='Rainward Weald',white='White Reach',ochre='Ochre March'

export const recipes=[
  ['pollard-stool',tern,'scenery','willow coppice cut regrowth',b=>{
    bowl(b,0,0,[[.26,0],[.214,.05],[.112,.22],[.14,.29],[.121,.317]],'rind',9)
    for(const [x,z,h] of [[-.21,.03,.48],[.15,.12,.57],[.04,-.19,.45],[-.05,-.04,.62]]){
      log(b,[0,.19,0],[x*.66,.37,z*.66],.055)
      pole(b,[x*.66,.34,z*.66],[x,h,z],.022,'kelp',.011)
      for(const side of [-1,1]){
        const tip=[x+side*.073,h+.052,z+.023]
        pole(b,[x,h-.04,z],tip,.009,'kelp',.004,5)
        b.orb(tip,[.031,.054,.018],'leaf',[0,x,-side*.64])
      }
    }
  }],
  ['shingle-bank',tern,'scenery','exposed gravel pebble bank',b=>{
    slab(b,[[-.48,0],[.44,0],[.46,.08],[.15,.16],[-.24,.18],[-.45,.11]],-.29,.24,'sand')
    for(const [x,z,r,h] of [[-.29,.1,.14,.16],[0,.12,.09,.13],[.24,.02,.11,.12],[-.12,-.12,.16,.19],[.17,-.15,.09,.14]]){
      b.orb([x,h,z],[r,r*.46,r*.75],x>0?'slate':'mint')
    }
  }],
  ['timber-measuring-dogs',tern,'prop','forester log diameter caliper',b=>{
    log(b,[-.34,.15,-.12],[.32,.15,.15],.145)
    plank(b,-.04,.365,.03,.53,.048,.057,'brass',-.04)
    for(const x of [-.23,.14])slab(b,[[x,.37],[x+.04,.37],[x+.06,.21],[x+.024,.17]],-.018,.061,'wood')
    for(const x of [-.12,-.05,.02,.09])plank(b,x,.386,.036,.012,.014,.052,'ink')
  }],
  ['quarry-whim',tern,'structure','stone lifting horse gin windlass',b=>{
    bowl(b,0,0,[[.25,0],[.21,.074],[.15,.09]],'slate')
    pole(b,[0,.05,0],[0,.56,0],.051,'wood')
    bowl(b,0,0,[[.10,.12],[.14,.14],[.10,.17],[.10,.32],[.14,.34],[.10,.37]],'end')
    for(const y of [.19,.23,.27])bowl(b,0,0,[[.103,y],[.103,y+.019]],'flax')
    pole(b,[-.13,.53,0],[.49,.37,0],.041,'wood')
    pole(b,[.45,.367,0],[.45,.23,.02],.019,'brass')
    pole(b,[.33,.23,.02],[.55,.23,.02],.028,'end')
  }],
  ['quarry-team-manger',tern,'prop','draft team field fodder headrail',b=>{
    for(const x of [-.25,.25]){
      pole(b,[x,.014,-.18],[x,.35,.12],.032,'wood')
      pole(b,[x,.014,.18],[x,.35,-.12],.032,'wood')
    }
    for(const side of [-1,1])b.box([0,.264,side*.091],[.66,.20,.025],'end',[side*.48,0,0],0)
    for(const x of [-.22,-.11,.04,.17])b.orb([x,.316,.006],[.095,.071,.076],'ochre',[0,0,x])
    pole(b,[-.29,.44,-.145],[.29,.44,-.145],.024,'wood')
    for(const x of [-.28,.28])pole(b,[x,.23,-.1],[x,.445,-.145],.023,'wood')
  }],
  ['rattan-gatherer',rain,'unit','cane climbing figure gathering',b=>{
    hooded(b,-.05,0,'sea')
    for(const [x,h] of [[.13,.64],[.19,.57],[.235,.615]]){
      pole(b,[x-.04,.03,.038],[x,h,.012],.012,'kelp')
      for(const f of [.34,.55,.78])plank(b,x-.04+.04*f,h*f,.018,.031,.014,.03,'mint')
    }
    pole(b,[-.115,.34,.01],[.12,.246,.074],.032,'skin')
    pole(b,[.015,.35,.01],[.15,.34,.038],.029,'skin')
  }],
  ['river-clay-cut',rain,'scenery','clay extraction stepped clay bed',b=>{
    for(const [w,h,z,d,col] of [[.46,.09,-.24,.31,'clay'],[.39,.18,-.25,.14,'brick'],[.32,.275,-.26,-.04,'clay']])
      slab(b,[[-w,0],[w*.92,0],[w,h*.72],[w*.44,h],[-w*.62,h*.86],[-w,h*.65]],z,d,col)
    for(const x of [-.19,.03,.23])plank(b,x,.10,.203,.068,.022,.12,'brick',.04)
    pole(b,[.31,.08,.1],[.395,.342,.04],.016,'wood')
  }],
  ['buttress-cutting-deck',rain,'structure','forest tree access springboard platform',b=>{
    bowl(b,-.09,-.04,[[.255,0],[.15,.143],[.111,.61],[.125,.67]],'rind',7)
    for(const x of [-.19,.065])slab(b,[[x-.116,0],[x+.09,0],[x+.05,.32]],-.036,.086,'wood')
    for(const x of [-.17,-.075,.02])plank(b,x,.32,.166,.088,.039,.44,'end')
    pole(b,[-.09,.01,.37],[-.09,.31,.27],.027,'wood')
    pole(b,[.04,.01,.37],[.04,.31,.27],.027,'wood')
    for(const y of [.095,.185,.27])pole(b,[-.11,y,.37-y*.29],[.06,y,.37-y*.29],.014,'flax')
  }],
  ['suspended-forest-litter',rain,'vehicle','carriers gathering forest poles suspended basket',b=>{
    for(const x of [-.14,.14]){
      pole(b,[x,.32,-.43],[x,.32,.43],.022,'kelp')
      for(const z of [-.14,.14])pole(b,[x,.32,z],[x*.75,.17,z*.85],.01,'flax')
    }
    b.hull([-.19,.19].map(z=>[[-.14,.19,z],[-.092,.06,z],[.092,.06,z],[.14,.19,z],[.115,.174,z],[.07,.088,z],[-.07,.088,z],[-.115,.174,z]]),'end')
    for(const z of [-.12,0,.12])pole(b,[-.113,.13,z],[.113,.13,z],.013,'ochre')
  }],
  ['forked-resin-tap',rain,'prop','tree gum gathering cup cut bark',b=>{
    log(b,[0,.02,0],[-.025,.51,0],.095)
    log(b,[-.02,.35,0],[.14,.53,-.013],.050)
    for(const y of [.25,.30,.35]){
      pole(b,[-.055,y+.027,.071],[0,y,.095],.012,'end')
      pole(b,[.047,y+.032,.078],[0,y,.095],.012,'end')
    }
    bowl(b,0,.139,[[.037,.09],[.077,.12],[.085,.178],[.067,.178],[.049,.14]],'clay')
    pole(b,[0,.23,.08],[0,.19,.145],.012,'brass')
  }],
  ['slate-leaf-face',white,'scenery','quarry exposed slate cleavage snow',b=>{
    for(const [x,h,z,w] of [[-.30,.32,-.08,.12],[-.15,.45,-.03,.16],[.02,.49,-.06,.17],[.18,.34,-.03,.16],[.29,.20,.04,.13]]){
      slab(b,[[x-.1,0],[x+.055,0],[x+w,h],[x+w-.072,h-.012]],z,z+.16,'slate')
      slab(b,[[x+w-.074,h-.011],[x+w,h],[x+w-.01,h+.021],[x+w-.069,h+.011]],z,z+.16,'snow')
    }
  }],
  ['driftwood-haul-sledge',white,'vehicle','winter salvage runners forked timber',b=>{
    for(const x of [-.145,.145]){
      pole(b,[x,.04,-.34],[x,.04,.26],.028,'wood')
      pole(b,[x,.04,.26],[x,.106,.37],.026,'end',.018)
    }
    for(const z of [-.22,.17])plank(b,0,.093,z,.38,.052,.062,'sea')
    log(b,[-.09,.175,-.31],[.09,.16,.25],.077)
    log(b,[.01,.17,-.045],[-.14,.24,.16],.044)
    pole(b,[-.15,.124,.13],[.14,.182,.13],.017,'flax')
  }],
  ['frost-vein-adit',white,'structure','stone entry frost mine stone lintel',b=>{
    for(const x of [-.25,.25])slab(b,[[x-.14,0],[x+.12,0],[x+.09,.29],[x-.055,.38]],-.23,.19,'slate')
    slab(b,[[-.35,.28],[.33,.29],[.27,.43],[-.20,.48]],-.25,.21,'mint')
    slab(b,[[-.34,.408],[.28,.38],[.24,.46],[-.21,.51]],-.24,.21,'snow')
    plank(b,0,.145,-.20,.37,.29,.03,'ink')
    for(const x of [-.13,.13])pole(b,[x,0,.18],[x,.318,.16],.033,'wood')
    plank(b,0,.327,.17,.37,.052,.066,'end')
  }],
  ['ice-core-auger',white,'prop','survey corkscrew handle core probe',b=>{
    pole(b,[0,.018,0],[0,.58,0],.018,'slate')
    pole(b,[-.16,.58,0],[.16,.58,0],.027,'end')
    for(let i=0;i<18;i++){
      const at=j=>[.06*Math.cos(j*Math.PI/4),.04+j*.014,.06*Math.sin(j*Math.PI/4)]
      pole(b,at(i),at(i+1),.018,'mint',.018,5)
    }
    bowl(b,0,0,[[.13,.002],[.112,.032],[.071,.044]],'ice')
  }],
  ['scree-shelter',white,'structure','quarry refuge dry stone turf shelter',b=>{
    for(const x of [-.23,.23])slab(b,[[x-.094,0],[x+.09,0],[x+.08,.20],[x-.058,.24]],-.24,.24,'slate')
    plank(b,0,.11,-.205,.48,.22,.08,'rind')
    slab(b,[[-.35,.215],[-.03,.407],[-.03,.448],[-.35,.248]],-.31,.31,'kelp')
    slab(b,[[-.03,.407],[.34,.184],[.34,.225],[-.03,.448]],-.31,.31,'kelp')
    for(const x of [-.20,.20])pole(b,[x,.011,.23],[x,.263,.23],.034,'wood')
    pole(b,[-.025,.418,-.32],[-.025,.418,.335],.032,'rind')
    for(const x of [-.23,-.10,.11,.245])b.orb([x,.406-Math.abs(x)*.64,.02],[.066,.034,.117],'snow')
  }],
  ['ochre-survey-alidade',ochre,'prop','survey plane table sight and plumb',b=>{
    for(const [x,z] of [[-.20,.12],[.20,.12],[0,-.19]])pole(b,[x,0,z],[0,.38,0],.024,'wood')
    plank(b,0,.391,0,.43,.043,.28,'end')
    plank(b,-.014,.433,0,.32,.028,.07,'brass')
    for(const x of [-.143,.11])slab(b,[[x-.021,.44],[x+.022,.44],[x+.016,.52],[x-.016,.52]],-.018,.02,'slate')
    pole(b,[.12,.378,.064],[.12,.17,.064],.007,'flax')
    bowl(b,.12,.064,[[0,.125],[.022,.163],[0,.18]],'brass')
  }],
  ['gypsum-rose-seam',ochre,'scenery','mineral desert rose outcrop extraction',b=>{
    bowl(b,0,0,[[.32,0],[.36,.036],[.24,.088]],'sand',7)
    for(let i=0;i<7;i++){
      const a=i*.898,x=.122*Math.sin(a),z=.122*Math.cos(a)
      b.box([x,.156,z],[.123,.26,.055],i%2?'flax':'clay',[.61*Math.cos(a),a,-.38*Math.sin(a)],.012)
    }
    b.box([0,.207,0],[.087,.24,.051],'flax',[0,.29,.22],.012)
  }],
  ['quarry-tip-skip',ochre,'vehicle','stone tipping wagon rail quarry loading',b=>{
    for(const x of [-.174,.174])for(const z of [-.162,.162])
      pole(b,[x-.022,.079,z],[x+.022,.079,z],.079,'slate',.079,9)
    plank(b,0,.125,0,.34,.071,.49,'wood')
    for(const side of [-1,1]){
      const x=side*.181
      const shape=[[.30,-.27],[.172,-.072],[.188,.12],[.397,.28],[.369,-.27]]
      b.hull([x-.012,x+.012].map(depth=>shape.map(([y,z])=>[depth,y,z])),'clay')
    }
    b.box([0,.273,.185],[.38,.026,.278],'wood',[-.91,0,0],0)
    b.box([0,.251,-.171],[.38,.026,.254],'end',[.64,0,0],0)
    plank(b,0,.178,.022,.38,.025,.192,'rind')
    for(const x of [-.205,.205])pole(b,[x,.12,0],[x,.27,.086],.022,'brass')
  }],
  ['shade-screen-grader',ochre,'unit','prospector sieve gravel panning field sorting',b=>{
    hooded(b,-.13,-.04,'brick')
    bowl(b,.018,.16,[[.08,.26],[.138,.286],[.15,.317],[.127,.32],[.105,.30]],'end')
    for(const [x,z] of [[-.047,.145],[.048,.174],[.008,.107]])b.orb([x,.311,z],[.023,.013,.018],'slate')
    pole(b,[-.198,.339,-.014],[-.087,.301,.164],.03,'skin')
    pole(b,[-.052,.348,-.009],[.097,.303,.136],.028,'skin')
  }]
]

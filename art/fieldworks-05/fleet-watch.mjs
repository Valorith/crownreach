// Five original Crownreach fleet portraits. All fleet formations and insignia are fictional.
const spar=(b,a,c,r,mat='wood',end=r)=>b.rod(a,c,r,mat,end,7)
const plank=(b,p,size,ink,angle=0)=>b.box(p,size,ink,[0,angle,0],.008)
const round=(b,p,size,ink,tilt=0)=>b.orb(p,size,ink,[0,0,tilt])

// Hulls have hand-positioned transverse stations. They narrow below a continuous warm deck.
function hull(b,stations,z,ink,rail='end'){
  const section=([x,w,h])=>[[x,.045,z],[x,.075,z+w*.72],[x,h,z+w],[x,h,z-w],[x,.075,z-w*.72]].reverse()
  b.hull(stations.map(section),ink)
  const deck=([x,w,h])=>[[x,h+.006,z-w],[x,h,z-w],[x,h,z+w],[x,h+.006,z+w]].reverse()
  b.hull(stations.map(deck),'end')
  for(let i=1;i<stations.length;i++){
    const [x,w,h]=stations[i-1],[u,v,t]=stations[i]
    for(const side of [-1,1])spar(b,[x,h+.012,z+side*w],[u,t+.012,z+side*v],.010,rail)
  }
}
function pennant(b,x,y,z,l,ink){
  b.hull([z,z+.009].map(d=>[[x,y,d],[x-l*.48,y+.009,d-.011],[x-l,y-.043,d+.016],[x-l*.46,y-.045,d],[x,y-.07,d]]),ink)
}
function awning(b,x0,x1,z,width,eave,ridge,ink){
  const section=x=>[[x,eave,z-width],[x,ridge,z-.022],[x,ridge+.004,z+.024],[x,eave,z+width],[x,eave-.014,z+width],[x,ridge-.012,z],[x,eave-.014,z-width]].reverse()
  b.hull([section(x0),section(x1)],ink)
}
function tidewardEscort(b){
  hull(b,[[-.59,.035,.245],[-.44,.164,.199],[-.13,.203,.173],[.20,.196,.18],[.44,.14,.213],[.59,.01,.312]],0,'deep','flax')
  for(const side of [-1,1]){
    for(const [x,w,h] of [[-.33,.174,.18],[-.11,.20,.166],[.11,.197,.168],[.32,.16,.195]]){
      const z=side*(w+.004)
      b.rod([x,h,z],[x,h,z+side*.019],.063,'brick',.060,10)
      b.rod([x,h,z+side*.019],[x,h,z+side*.024],.025,'brass',.02,8)
    }
    for(const x of [-.40,-.09])spar(b,[x,.178,side*.134],[x,.378,side*.134],.013)
  }
  awning(b,-.442,-.05,0,.158,.362,.445,'brick')
  awning(b,-.296,-.25,0,.162,.366,.45,'flax')
  spar(b,[.176,.18,0],[.16,.602,0],.014,'end')
  pennant(b,.159,.60,0,.215,'brick')
  plank(b,[.37,.238,0],[.13,.044,.137],'sea')
}
function ternScout(b){
  const center=[[-.56,.014,.146],[-.34,.095,.110],[.18,.098,.12],[.47,.047,.17],[.65,.006,.241]]
  hull(b,center,0,'sea','flax')
  for(const side of [-1,1]){
    const z=side*.27
    hull(b,[[-.39,.013,.107],[-.20,.046,.088],[.19,.044,.117],[.39,.005,.192]],z,'deep','brass')
    for(const x of [-.20,.18])spar(b,[x,.12,0],[x-.05,.128,z],.017,'end')
  }
  spar(b,[.08,.119,0],[-.06,.684,0],.017,'wood')
  // The scout's rakish swallowtail leaves an open notch below its broad, high shoulder.
  const wing=[[-.064,.673],[-.40,.375],[-.21,.363],[-.345,.263],[.036,.30]]
  b.hull([-.011,.001].map(z=>wing.map(([x,y])=>[x,y,z])),'flax')
  b.hull([-.018,-.012].map(z=>[[-.08,.64,z],[-.30,.43,z],[-.22,.433,z],[-.079,.555,z]]),'sea')
  pennant(b,-.057,.70,0,.14,'brick')
}
function flagship(b){
  hull(b,[[-.63,.11,.348],[-.47,.223,.284],[-.22,.244,.237],[.18,.219,.217],[.47,.138,.256],[.64,.013,.368]],0,'slate','brass')
  // Elevated council gallery: dark clerestory between pale strakes, open lower deck.
  b.hull([-.254,-.607].reverse().map(x=>[[x,.262,-.162],[x,.262,.162],[x,.435,.158],[x,.435,-.158]]),'deep')
  for(const side of [-1,1]){
    for(const x of [-.549,-.43,-.314])plank(b,[x,.366,side*.166],[.019,.122,.019],'flax')
    spar(b,[-.604,.314,side*.175],[-.256,.314,side*.175],.014,'end')
  }
  awning(b,-.634,-.225,0,.205,.437,.49,'sea')
  spar(b,[.027,.225,0],[.015,.878,0],.024,'wood',.013)
  spar(b,[.012,.781,-.219],[.012,.781,.219],.015,'end')
  // The broad fore-facing standard reads as heraldry at both camera distances.
  const standard=z=>[[.013,.77,z],[.089,.655,z],[.059,.488+Math.abs(z)*.26,z],[.049,.489+Math.abs(z)*.26,z],[.08,.65,z],[.003,.77,z]]
  for(const [a,c,ink] of [[-.203,-.079,'sea'],[-.079,.071,'flax'],[.071,.203,'sea']])b.hull([standard(a),standard(c)],ink)
  pennant(b,.014,.859,0,.196,'ochre')
  spar(b,[-.52,.47,0],[-.50,.72,0],.015,'end')
  pennant(b,-.50,.71,0,.17,'brick')
  plank(b,[.382,.266,0],[.13,.056,.142],'brick')
}
function liftNetCatamaran(b){
  for(const z of [-.224,.224]){
    hull(b,[[-.52,.025,.187],[-.36,.079,.13],[.18,.081,.116],[.38,.061,.142],[.51,.008,.209]],z,'deep','end')
  }
  for(const x of [-.32,.09])spar(b,[x,.13,-.228],[x,.13,.228],.022)
  for(const x of [-.30,-.23,-.16,-.09])plank(b,[x,.157,0],[.061,.032,.491],'end')
  for(const side of [-1,1]){
    spar(b,[-.16,.17,side*.20],[.30,.574,0],.019,'wood')
    spar(b,[.347,.15,side*.226],[.30,.574,0],.016,'wood')
  }
  const ys=.30,x0=.19,z0=.0
  const point=(u,v)=>[x0+u*.182,ys-.092*(1-u*u)*(1-v*v),z0+v*.17]
  const levels=[-1,-.5,0,.5,1]
  for(const t of levels){
    for(let i=1;i<levels.length;i++){
      const a=levels[i-1],c=levels[i],edge=Math.abs(t)===1
      spar(b,point(t,a),point(t,c),edge ? .013 : .008,edge?'end':'mint')
      spar(b,point(a,t),point(c,t),edge ? .013 : .008,edge?'end':'mint')
    }
  }
  for(const u of [-1,1])for(const v of [-1,1])spar(b,point(u,v),[.30,.562,0],.007,'flax')
}
function potHauler(b){
  hull(b,[[-.52,.115,.174],[-.38,.185,.178],[.09,.201,.183],[.36,.145,.213],[.55,.012,.31]],0,'brick','flax')
  b.hull([.012,.318].map(x=>[[x,.184,-.146],[x,.184,.146],[x,.337,.126],[x,.337,-.126]]),'sand')
  for(const side of [-1,1])plank(b,[.148,.303,side*.141],[.17,.061,.01],'deep')
  plank(b,[.319,.298,0],[.009,.058,.147],'deep')
  b.box([.15,.358,0],[.344,.036,.332],'sea',[0,0,.025],.014)
  spar(b,[.187,.369,-.071],[.192,.486,-.071],.023,'ink')
  for(const [x,z] of [[-.31,-.084],[-.30,.084]]){
    b.pot([x,.18,z],[[0,0],[.084,0],[.079,.095],[.045,.131],[.027,.12],[.034,.091],[0,.09]],'ochre',9)
    b.hoop([x,.243,z],.081,.008,'wood',[Math.PI/2,0,0])
  }
  spar(b,[-.052,.19,-.123],[-.045,.48,-.138],.026,'end')
  spar(b,[-.045,.446,-.138],[-.183,.512,-.255],.016,'end')
  spar(b,[-.18,.507,-.25],[-.183,.29,-.25],.0075,'flax')
  round(b,[-.183,.258,-.25],[.032,.051,.032],'sea')
}
export const watchPieces=[
  ['tideward-escort','Coast','vehicle','fleet watch escort shield roundel canopy',tidewardEscort,'combat'],
  ['tern-scout','Rainward','vehicle','fleet watch reconnaissance outriggers scout pennant',ternScout,'combat'],
  ['council-flagship','Coast','vehicle','fleet command council gallery banners flagship',flagship,'combat'],
  ['lift-net-catamaran','Rainward','vehicle','fishery river twinhull net fishing',liftNetCatamaran,'fishing'],
  ['pot-hauler','White Reach','vehicle','fishery shellfish hauling pots fishing cabin',potHauler,'fishing']
]

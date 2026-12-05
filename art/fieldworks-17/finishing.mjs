// Original, Y-up finishing stations. The operator stands on the +Z side.
const block=(b,p,d,m,rot=[0,0,0])=>b.box(p,d,m,rot,0)
const rod=(b,a,c,r,m,tip=r,n=6)=>b.rod(a,c,r,m,tip,n)
const pot=(b,p,profile,m,n=10)=>b.pot(p,profile,m,n)
const disk=(b,x,y,z,r,h,m,n=8)=>pot(b,[x,y,z],[[0,0],[r,0],[r,h],[0,h]],m,n)
const side=(b,xy,back,front,m)=>b.hull([back,front].map(z=>xy.map(([x,y])=>[x,y,z])),m)

function mirrorFrame(b){
  // The mirror tilts between two fork bearings. Pale glints are inlaid on an opaque matte face.
  const z=-.044
  for(const x of [-.15,.15]){
    block(b,[x,.015,z],[.079,.03,.22],'wood')
    rod(b,[x,.033,z-.08],[x,.247,z],.014,'end')
    rod(b,[x,.033,z+.076],[x,.247,z],.014,'end')
  }
  rod(b,[-.166,.253,z],[.169,.253,z],.014,'brass')
  const axis=(dy,dz)=>[0,.264+dy,z+dz]
  rod(b,axis(-.006,-.023),axis(.006,.024),.151,'rind',.151,16)
  rod(b,axis(.006,.025),axis(.008,.032),.138,'ice',.138,16)
  // Parallel polish marks follow the plane of the silver plate.
  for(const [x,y,len] of [[-.041,.286,.076],[-.010,.278,.048]]){
    const pz=z+.036-(y-.264)*.25
    rod(b,[x-len*.45,y-.015,pz+.004],[x+len*.45,y+.015,pz-.004],.0045,'snow',.0045,5)
  }
  block(b,[0,.054,.075],[.365,.031,.112],'wood')
  block(b,[.094,.083,.085],[.079,.025,.065],'flax',[0,.27,0])
  disk(b,-.104,.069,.079,.034,.033,'clay')
  disk(b,-.104,.102,.079,.028,.008,'snow')
}

function fluteCradle(b){
  // A long bore runs through the bundled bamboo tube. Six dark finger holes break its top line.
  for(const x of [-.154,.157]){
    block(b,[x,.017,-.032],[.073,.034,.249],'wood')
    for(const s of [-1,1])rod(b,[x,.03,-.018+s*.091],[x,.131,-.018-s*.048],.015,'end')
  }
  rod(b,[-.239,.13,-.029],[.224,.13,-.029],.027,'ochre',.023,10)
  for(const x of [-.194,-.121,.103,.166])rod(b,[x,.13,-.029],[x+.009,.13,-.029],.028,'kelp',.028,10)
  for(let i=0;i<6;i++)disk(b,-.094+i*.030,.151,-.023,.007,.004,'tar',7)
  rod(b,[.222,.13,-.029],[.226,.13,-.029],.015,'tar',.015,8)
  // The bent drill bow rests on a short stand behind the pipe.
  block(b,[.015,.045,-.137],[.093,.087,.061],'rind')
  rod(b,[.019,.085,-.138],[.015,.268,-.132],.011,'wood')
  const points=[[-.208,.113,-.14],[-.155,.202,-.139],[-.053,.268,-.137],[.034,.28,-.134],[.156,.211,-.133],[.213,.143,-.13]]
  for(let j=1;j<points.length;j++)rod(b,points[j-1],points[j],.0085,'kelp',.0085,5)
  rod(b,points[0],points.at(-1),.0038,'flax',.0038,4)
  rod(b,[-.196,.111,-.14],[-.239,.088,-.149],.012,'rind')
}

function feltRoller(b){
  for(const x of [-.163,.16]){
    for(const z of [-.104,.108]){
      rod(b,[x*1.06,.006,z*1.15],[x,.178,z],.017,'rind',.02)
    }
    rod(b,[x,.089,-.119],[x,.089,.119],.012,'wood')
  }
  block(b,[0,.176,0],[.451,.035,.289],'wood')
  for(let i=0;i<8;i++)block(b,[-.181+i*.051,.198,0],[.027,.014,.258],'end')
  // The loose outside sheet trails down the work side. A striped roll sits across the ribs.
  b.hull([-.121,-.065,.018,.097,.167].map((x,i)=>{
    const y=[.225,.222,.214,.209,.196][i]
    return [[x,y-.008,-.105],[x,y+.004,-.105],[x,y+.004,.127],[x,y-.008,.127]]
  }),'ice')
  rod(b,[-.108,.276,-.14],[-.108,.276,.143],.073,'mint',.072,12)
  for(const z of [-.085,.081])rod(b,[-.108,.276,z-.009],[-.108,.276,z+.009],.075,'deep',.075,12)
  rod(b,[-.108,.276,.143],[-.108,.276,.148],.055,'snow',.055,12)
  rod(b,[-.108,.276,.149],[-.108,.276,.153],.035,'mint',.035,10)
  rod(b,[-.108,.276,-.20],[-.108,.276,.212],.015,'wood',.015,7)
  block(b,[.131,.22,-.032],[.068,.022,.119],'flax',[0,-.18,0])
  rod(b,[.129,.232,-.077],[.118,.263,-.028],.011,'rind')
}

function foldingBeam(b){
  // Long sheet-metal lip and lower hinged apron, served by the single outboard counterweight.
  for(const x of [-.17,.174]){
    side(b,[[x-.057,0],[x+.057,0],[x+.026,.195],[x-.023,.195]],-.088,.085,'deep')
    block(b,[x,.012,0],[.148,.024,.209],'slate')
  }
  block(b,[0,.114,-.046],[.346,.03,.03],'sea')
  block(b,[0,.205,0],[.504,.047,.173],'wood')
  block(b,[0,.244,.034],[.462,.029,.062],'slate')
  const sheet=[[-.135,.237,-.158],[.124,.237,-.158],[.125,.237,.069],[-.135,.237,.069]]
  b.hull([sheet.map(([x,y,z])=>[x,y-.006,z]).reverse(),sheet.reverse()],'ice')
  block(b,[-.005,.26,.077],[.261,.042,.009],'ice',[-.16,0,0])
  block(b,[0,.208,.095],[.483,.062,.027],'deep',[-.21,0,0])
  for(const x of [-.187,.195])rod(b,[x-.022,.227,.094],[x+.022,.227,.094],.015,'brass',.015)
  rod(b,[.239,.202,.083],[.23,.392,-.092],.012,'slate')
  pot(b,[.23,.379,-.092],[[0,0],[.036,.009],[.043,.035],[.026,.059],[0,.06]],'rind',8)
  rod(b,[-.22,.204,.091],[-.251,.119,.197],.013,'wood',.019)
}

function ribForm(b){
  const center=.013
  for(const x of [-.166,.163])for(const z of [-.066,.067])rod(b,[x,.006,z*1.26],[x*.91,.152,z],.016,'wood',.02)
  block(b,[0,.151,0],[.425,.032,.235],'end')
  // Stack convex sections up the instrument's waist so the concave contour has no fan-cap holes.
  const stations=[[.173,.024],[.188,.066],[.224,.093],[.256,.089],[.286,.065],[.31,.046],
    [.337,.064],[.364,.071],[.394,.057],[.414,.026]]
  for(let j=1;j<stations.length;j++){
    const [lo,w]=stations[j-1],[hi,r]=stations[j]
    const slice=(inset,front,back,mat)=>side(b,[[center-w+inset,lo],[center+w-inset,lo],[center+r-inset,hi],[center-r+inset,hi]],back,front,mat)
    slice(0,.008,-.040,'ochre')
    slice(.011,.012,-.002,'rind')
  }
  block(b,[center,.446,-.019],[.028,.074,.033],'end')
  block(b,[center-.006,.482,-.02],[.049,.024,.037],'wood',[0,0,-.13])
  for(const [s,y] of [[-1,.247],[1,.355]]){
    const x=center+.104*s
    block(b,[x,y,-.014],[.033,.092,.045],'deep')
    rod(b,[center+.073*s,y,.019],[center+.151*s,y,.019],.009,'brass',.009)
    block(b,[center+.147*s,y,.019],[.009,.03,.022],'end')
  }
  block(b,[center,.184,-.062],[.13,.046,.051],'wood')
}

export const finishingRecipes=[
  ['mirror-finishers-tilt-frame','Tern March','prop','glass mirror polishing pivot frame silver finishing',mirrorFrame],
  ['bamboo-flute-cradle','Rainward Weald','prop','music bamboo flute cradle bow drill pipe finishing',fluteCradle],
  ['felters-rolling-table','White Reach','prop','wet wool felt rolling mat ribbed table finishing',feltRoller],
  ['tinsmiths-folding-beam','Ochre March','prop','sheet metal household roofing seam folding beam',foldingBeam],
  ['luthiers-rib-form','Tern March','prop','instrument violin fiddle curved wood ribs form clamp music',ribForm]
]

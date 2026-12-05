// Original public service equipment. Y is up and +Z faces the visitor.
const block=(b,p,d,m,rot=[0,0,0])=>b.box(p,d,m,rot,0)
const pole=(b,a,c,r,m,tip=r,n=7)=>b.rod(a,c,r,m,tip,n)
const turn=(b,p,rings,m,n=9)=>b.pot(p,rings,m,n)
const disk=(b,x,y,z,r,h,m,n=8)=>turn(b,[x,y,z],[[0,0],[r,0],[r,h],[0,h]],m,n)
const silhouette=(b,points,z0,z1,m)=>b.hull([z0,z1].map(z=>points.map(([x,y])=>[x,y,z])),m)

function handpress(b){
  // A short overhanging platen has room for a freshly printed sheet under the brass die.
  for(const x of [-.154,.154])block(b,[x,.039,0],[.075,.078,.306],'rind')
  block(b,[0,.095,0],[.419,.056,.31],'end')
  for(const x of [-.11,.11])block(b,[x,.215,-.11],[.044,.201,.054],'deep')
  block(b,[0,.332,-.055],[.278,.047,.16],'sea')
  disk(b,0,.269,.006,.034,.066,'brass')
  block(b,[0,.255,.013],[.15,.028,.122],'tar')
  block(b,[0,.144,.046],[.167,.022,.173],'slate')
  block(b,[-.012,.162,.075],[.162,.009,.19],'flax',[0,-.08,0])
  pole(b,[0,.35,-.071],[.184,.489,.027],.015,'brass')
  pole(b,[.14,.456,.004],[.20,.499,.04],.022,'brick')
  disk(b,-.153,.123,.054,.034,.023,'ink')
}

function chairWheel(b,x,z,r){
  // Open rim and four spokes leave daylight on both sides of the chair.
  for(let i=0;i<10;i++){
    const section=dx=>[[r,i],[r,i+1],[r-.023,i+1],[r-.023,i]].map(([radius,j])=>{
      const a=j*Math.PI/5
      return [x+dx,r+radius*Math.cos(a),z+radius*Math.sin(a)]
    })
    b.hull([section(-.014),section(.014)],'slate')
  }
  for(const a of [0,Math.PI/4,Math.PI/2,Math.PI*.75]){
    const y=(r-.02)*Math.cos(a),dz=(r-.02)*Math.sin(a)
    pole(b,[x,r-y,z-dz],[x,r+y,z+dz],.01,'end',.01,5)
  }
  pole(b,[x-.021,r,z],[x+.021,r,z],.028,'brass')
}
function rollingChair(b){
  for(const s of [-1,1]){
    chairWheel(b,s*.175,-.067,.146)
    pole(b,[s*.105,.155,.073],[s*.105,.089,.197],.014,'wood')
    pole(b,[s*.11,.173,-.095],[s*.11,.397,-.15],.017,'wood')
    pole(b,[s*.115,.18,.087],[s*.115,.262,.073],.012,'wood')
    pole(b,[s*.115,.262,.083],[s*.115,.275,-.119],.015,'end')
  }
  block(b,[0,.166,-.012],[.244,.039,.214],'wood')
  block(b,[0,.192,-.011],[.222,.022,.194],'clay')
  for(const y of [.241,.285,.329,.373])block(b,[0,y,-.104-(y-.21)*.24],[.23,.03,.024],'end',[-.21,0,0])
  block(b,[0,.083,.197],[.248,.019,.104],'wood')
  pole(b,[-.024,.044,.161],[.024,.044,.161],.044,'rind',.044,9)
}

function waterSampler(b){
  // Broad sun hat, two belt flasks and a long dipper held over the ground.
  for(const [x,z] of [[-.059,.057],[.058,-.051]]){
    block(b,[x,.026,z+.016],[.067,.052,.105],'rind')
    pole(b,[x,.051,z],[x*.72,.193,0],.031,'flax',.039)
  }
  turn(b,[0,.135,0],[[0,0],[.088,0],[.069,.106],[.083,.165],[.046,.19],[0,.19]],'sea',8)
  disk(b,0,.222,0,.074,.025,'rind')
  for(const [x,z] of [[-.065,.057],[-.031,.08]])turn(b,[x,.165,z],[[0,0],[.019,0],[.019,.04],[.011,.047],[.011,.057],[0,.057]],'ice',6)
  turn(b,[0,.31,-.003],[[0,0],[.04,0],[.063,.035],[.057,.097],[.034,.111],[0,.111]],'skin',8)
  turn(b,[0,.397,-.003],[[0,0],[.114,0],[.12,.009],[.067,.018],[.057,.058],[.037,.067],[0,.067]],'ochre',10)
  pole(b,[-.064,.289,.002],[-.108,.22,.065],.031,'sea',.023)
  pole(b,[-.108,.22,.065],[-.107,.232,.111],.019,'skin',.017)
  pole(b,[.061,.292,0],[.109,.23,.023],.031,'sea',.023)
  pole(b,[.109,.23,.023],[.14,.265,.085],.02,'skin',.016)
  pole(b,[.1,.31,.061],[.267,.092,.168],.009,'end')
  turn(b,[.262,.054,.172],[[0,0],[.024,0],[.044,.029],[.042,.047],[.032,.047],[.018,.015],[0,.012]],'brass',8)
}

function satchelBench(b){
  for(const x of [-.186,.183]){
    block(b,[x,.091,-.01],[.03,.182,.194],'wood')
    pole(b,[x,.12,-.087],[x,.385,-.104],.014,'kelp')
  }
  for(const z of [-.065,.003,.072])block(b,[0,.163,z],[.465,.021,.057],'end')
  pole(b,[-.23,.366,-.105],[.23,.366,-.105],.019,'end')
  for(const [x,y,m] of [[-.107,.19,'brick'],[.11,.213,'deep']]){
    pole(b,[x-.051,y+.039,-.079],[x,y+.165,-.10],.008,'rind')
    pole(b,[x,y+.165,-.10],[x+.057,y+.03,-.077],.008,'rind')
    silhouette(b,[[x-.071,y],[x+.057,y-.014],[x+.074,y+.063],[x+.033,y+.084],[x-.074,y+.065]],-.085,-.015,m)
    silhouette(b,[[x-.071,y+.065],[x+.01,y+.023],[x+.071,y+.061],[x+.039,y+.081]],-.014,-.009,'clay')
    block(b,[x+.01,y+.026,-.005],[.02,.021,.008],'brass')
  }
  block(b,[-.183,.182,.052],[.082,.012,.053],'flax',[0,.14,0])
}

function bucketLadder(b){
  for(const x of [-.123,.123]){
    pole(b,[x,.012,.102],[x,.508,-.095],.017,'end')
    pole(b,[x,.012,-.166],[x,.444,-.068],.015,'wood')
  }
  for(const y of [.095,.176,.258,.341,.423])pole(b,[-.126,y,.102-(y-.012)*.397],[.126,y,.102-(y-.012)*.397],.012,'wood')
  pole(b,[-.222,.31,-.006],[.217,.31,-.006],.015,'slate')
  for(const x of [-.185,.178]){
    turn(b,[x,.115,-.005],[[0,0],[.04,0],[.055,.079],[.05,.088],[.041,.083],[.031,.018],[0,.017]],'brick',8)
    pole(b,[x-.048,.193,-.005],[x,.308,-.005],.0065,'slate',.0065,5)
    pole(b,[x,.308,-.005],[x+.048,.193,-.005],.0065,'slate',.0065,5)
    disk(b,x,.178,-.005,.053,.007,'brass')
  }
}
function watchBrazier(b){
  for(let i=0;i<3;i++){
    const a=.3+i*2*Math.PI/3,x=Math.cos(a),z=Math.sin(a)
    pole(b,[x*.179,.008,z*.179],[x*.071,.204,z*.071],.017,'slate')
    pole(b,[x*.148,.075,z*.148],[0,.092,0],.01,'tar')
  }
  turn(b,[0,.132,0],[[0,0],[.057,.01],[.099,.05],[.135,.115],[.134,.13],[.117,.133],[.099,.092],[.05,.039],[0,.032]],'tar',10)
  turn(b,[0,.219,0],[[0,0],[.10,.005],[.108,.02],[.073,.031],[0,.037]],'brick',9)
  for(const [x,z,h] of [[-.045,.023,.042],[.04,.014,.029],[-.008,-.039,.035]])turn(b,[x,.244,z],[[0,0],[.03,.009],[.023,h],[0,h*.85]],'ochre',6)
  for(let i=0;i<7;i++){
    const a=i*2*Math.PI/7,x=Math.cos(a),z=Math.sin(a)
    pole(b,[x*.113,.243,z*.113],[x*.12,.328,z*.12],.0065,'slate',.008,5)
  }
  turn(b,[0,.318,0],[[.119,0],[.127,.009],[.124,.02],[.116,.02],[.119,0]],'slate',9)
}

function petitionDesk(b){
  for(const x of [-.159,.164]){
    block(b,[x,.125,-.02],[.043,.25,.142],'wood')
    block(b,[x,.016,-.006],[.069,.032,.248],'end')
  }
  block(b,[0,.104,-.062],[.338,.036,.034],'rind')
  block(b,[0,.249,-.019],[.421,.035,.249],'kelp',[.23,0,0])
  block(b,[-.034,.273,-.014],[.152,.007,.194],'flax',[.23,.025,0])
  block(b,[.004,.212,.109],[.074,.083,.009],'flax')
  disk(b,.12,.282,-.075,.023,.038,'ink')
  pole(b,[.123,.302,-.072],[.157,.41,-.096],.006,'end',.009,5)
  block(b,[-.05,.217,.107],[.20,.017,.015],'rind')
  pole(b,[-.021,.241,.099],[-.021,.179,.114],.005,'brick')
  pole(b,[-.021,.178,.107],[-.021,.178,.127],.017,'brick',.017,7)
}
function triageScreen(b){
  // Three joined fabric leaves zigzag in plan. The bottom clearance reveals each sled foot.
  const hinges=[[-.263,.059],[-.102,-.051],[.083,.028],[.251,-.043]]
  for(const [x,z] of hinges){
    block(b,[x,.014,z],[.049,.028,.104],'wood')
    pole(b,[x,.022,z],[x,.375,z],.012,'end')
  }
  for(let i=0;i<3;i++){
    const [[ax,az],[bx,bz]]=hinges.slice(i,i+2),dx=bx-ax,dz=bz-az
    const center=[(ax+bx)/2,.202,(az+bz)/2],length=Math.hypot(dx,dz),rot=[0,-Math.atan2(dz,dx),0]
    block(b,center,[length-.015,.262,.012],i===1?'snow':'mint',rot)
    block(b,[center[0],.326,center[2]],[length-.013,.023,.016],'deep',rot)
    pole(b,[ax,.365,az],[bx,.365,bz],.009,'wood')
    for(const t of [.25,.75])pole(b,[ax+dx*t,.367,az+dz*t],[ax+dx*t,.326,az+dz*t],.006,'flax',.006,5)
  }
  const angle=-Math.atan2(.079,.185)
  block(b,[-.014,.215,-.001],[.101,.034,.013],'flax',[0,angle,.63])
  block(b,[-.014,.215,.001],[.031,.036,.014],'clay',[0,angle,.63])
}
function sightBoard(b){
  for(const x of [-.113,.113]){
    block(b,[x,.016,0],[.059,.032,.224],'wood')
    pole(b,[x,.025,0],[x,.459,-.015],.014,'wood')
  }
  silhouette(b,[[-.166,.139],[.166,.139],[.166,.448],[.124,.481],[-.13,.481],[-.166,.447]],-.029,-.003,'slate')
  block(b,[0,.308,.003],[.295,.304,.014],'snow')
  // Broken ring optotypes have different-sized gaps. They are cut from ink-colored strips.
  for(const [x,y,r,start] of [[-.014,.359,.064,.2],[-.071,.232,.029,2.1],[.038,.236,.036,4.1]]){
    for(let k=0;k<7;k++){
      const a=start+2*Math.PI*k/9,c=a+2*Math.PI/9
      silhouette(b,[[x+r*Math.cos(a),y+r*Math.sin(a)],[x+r*Math.cos(c),y+r*Math.sin(c)],
        [x+.62*r*Math.cos(c),y+.62*r*Math.sin(c)],[x+.62*r*Math.cos(a),y+.62*r*Math.sin(a)]],.011,.015,'deep')
    }
  }
}

export const serviceRecipes=[
  ['charter-handpress','Tern March','prop','public records enrollment handpress stamped charter die',handpress],
  ['civic-rolling-chair','Ochre March','vehicle','public mobility rolling chair handrim footrest',rollingChair],
  ['ward-water-sampler','Ochre March','unit','public water inspection sampling staff worker ladle flasks',waterSampler],
  ['courier-satchel-bench','Rainward Weald','prop','public messaging mail satchels exchange bench',satchelBench],
  ['fire-bucket-ladder','Tern March','prop','public fire response ladder buckets',bucketLadder],
  ['watch-brazier','White Reach','prop','public watch warmth brazier embers patrol',watchBrazier],
  ['petition-slope-desk','Rainward Weald','prop','public petitions writing desk seal ink',petitionDesk],
  ['folding-triage-screen','White Reach','prop','public clinic shelter privacy folding screen',triageScreen],
  ['sight-test-ringboard','White Reach','prop','public clinic eyesight screening chart rings',sightBoard]
]

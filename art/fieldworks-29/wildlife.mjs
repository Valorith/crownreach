// Original parcel-scale studies. Specimens face +X. Tubes follow the drawn centre line.
import {Vector3, BufferGeometry, Float32BufferAttribute, IcosahedronGeometry} from 'three'
const coast='Tern March', desert='Ochre March', rain='Rainward Weald', north='White Reach'
const teal='#37766c', jade='#669352', sage='#91af79', olive='#697440', pine='#365449'
const ink='#343a44', cream='#efddbc', gold='#dba34c', rust='#bf6847', rose='#c47c88'
const bark='#6d5546', umber='#8b6548', white='#e7e9db', plum='#7d5765'
function egg(b,center,size,color,tilt=0){
  b.add(new IcosahedronGeometry(1,1),color,center,[0,0,tilt],size)
}
// An elliptical section changes width and depth independently. Used for beaks, leaves and limbs.
function stroke(b,rows,color,sides=7){
  const points=rows.map(([x,y,z])=>new Vector3(x,y,z)), verts=[],idx=[]
  for(let j=0;j<rows.length;j++){
    const tangent=points[Math.min(j+1,rows.length-1)].clone().sub(points[Math.max(0,j-1)]).normalize()
    const reference=Math.abs(tangent.z)>.94?new Vector3(1,0,0):new Vector3(0,0,1)
    const u=reference.cross(tangent).normalize(),v=tangent.clone().cross(u)
    for(let i=0;i<sides;i++){
      const t=i*2*Math.PI/sides
      verts.push(...points[j].clone().addScaledVector(u,rows[j][3]*Math.cos(t)).addScaledVector(v,rows[j][4]*Math.sin(t)).toArray())
      const a=j*sides+i,n=j*sides+(i+1)%sides
      if(j+1<rows.length)idx.push(a,n,n+sides,a,n+sides,a+sides)
    }
  }
  for(let i=1;i<sides-1;i++){const end=(rows.length-1)*sides;idx.push(0,i+1,i,end,end+i,end+i+1)}
  const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(verts,3));g.setIndex(idx)
  g.computeVertexNormals();b.add(g,color)
}
function stem(b,path,color,radius=.014){stroke(b,path.map((p,i)=>[...p,radius*(1-.4*i/path.length),radius*(1-.4*i/path.length)]),color,6)}
function leaf(b,base,angle,length,lift,width,color){
  const [x,y,z]=base
  const row=(f,h,w,d)=>[x+length*f*Math.cos(angle),y+h*lift,z+length*f*Math.sin(angle),w,d]
  stroke(b,[row(0,0,.009,.008),row(.42,.73,width*.30,width),row(.76,.96,width*.17,width*.65),row(1,1,.002,.002)],color,5)
}
function pair(b,fn){for(const s of [-1,1])fn(s)}
function eye(b,x,y,z,r=.016){pair(b,s=>egg(b,[x,y,s*z],[r,r,r*.65],ink))}
const birdFeet=(b,x,y,gap,color)=>pair(b,s=>{
  stem(b,[[x,y,s*gap],[x-.012,.027,s*gap],[x+.050,.014,s*(gap+.012)]],color,.014)
})
export const pieces=[
['cliff-puffin',coast,'animal','seabird colony coastal bill',b=>{
  birdFeet(b,.045,.17,.075,rust);egg(b,[0,.22,0],[.14,.205,.136],ink,-.21)
  egg(b,[.067,.22,0],[.115,.163,.119],cream,-.19);egg(b,[.074,.412,0],[.126,.132,.118],ink)
  pair(b,s=>{egg(b,[.109,.42,s*.088],[.093,.091,.038],white);egg(b,[-.052,.24,s*.099],[.076,.15,.048],ink,-.35)})
  stroke(b,[[.166,.40,0,.069,.071],[.227,.40,0,.072,.046],[.298,.374,0,.015,.010]],rust)
  stroke(b,[[.209,.412,0,.067,.055],[.232,.405,0,.057,.049]],gold);eye(b,.133,.434,.125)
}],
['tidepool-crab',coast,'animal','tide pool shell claws',b=>{
  egg(b,[0,.13,0],[.139,.09,.203],rust);pair(b,s=>{
    for(let j=0;j<3;j++){const x=-.095+j*.063;stem(b,[[x,.12,s*.13],[x-.035,.155,s*(.22+j*.012)],[x-.088,.016,s*.31]],umber,.018)}
    stem(b,[[.085,.12,s*.136],[.17,.145,s*.235],[.205,.215,s*.216]],rust,.034)
    egg(b,[.213,.225,s*.216],[.078,.065,.048],rust)
    for(const t of [-1,1])stroke(b,[[.24,.24,s*.213,.043,.032],[.283,.266+t*.029,s*.20,.025,.021],[.301,.28+t*.021,s*.19,.003,.005]],gold)
    egg(b,[.111,.204,s*.066],[.018,.023,.018],ink)
  })
}],
['cliff-thrift',coast,'scenery','flower salt turf pompon',b=>{
  egg(b,[0,.045,0],[.228,.050,.164],olive)
  for(let j=0;j<12;j++)leaf(b,[0,.04,0],j*2.4,.13+(j%3)*.034,.08+(j%2)*.04,.019,sage)
  for(const [x,h,z] of [[-.14,.26,.014],[.012,.36,-.05],[.118,.25,.063],[-.05,.22,.112]]){
    stem(b,[[x*.4,.08,z*.4],[x*.67,h*.63,z],[x,h,z]],olive)
    egg(b,[x,h,z],[.065,.052,.061],rose)
    for(let i=0;i<3;i++)egg(b,[x+.032*Math.cos(2*i),h+.034,z+.029*Math.sin(2*i)],[.027,.022,.025],'#dfabb2')
  }
}],
['blue-sea-holly',coast,'scenery','spined bract thistle dunes',b=>{
  for(const [x,y,z] of [[0,.34,0],[-.135,.22,.06],[.143,.25,-.08]]){
    stem(b,[[0,0,0],[x*.34,.115,z*.32],[x,y,z]],teal,.021)
    for(let i=0;i<7;i++)leaf(b,[x,y-.017,z],i*.898,.097,(i%2?.028:-.026),.040,'#799c9d')
    egg(b,[x,y+.034,z],[.048,.077,.05],'#607b99')
  }
  for(let i=0;i<5;i++)leaf(b,[0,.045,0],i*1.26,.19,.084,.063,sage)
}],
['bladderwrack-fan',coast,'scenery','seaweed frond paired floats',b=>{
  egg(b,[0,.025,0],[.115,.032,.085],bark)
  for(const [x,h,z] of [[-.25,.24,.065],[.012,.39,-.055],[.22,.235,.055]]){
    stroke(b,[[0,.035,0,.025,.011],[x*.38,h*.52,z,.033,.012],[x*.81,h*.75,z-.012,.039,.012],[x,h,z,.026,.008]],olive)
    for(const s of [-1,1]){
      stroke(b,[[x*.76,h*.74,z,.020,.008],[x+s*.054,h*.99,z+.015*s,.030,.011],[x+s*.083,h+.050,z+.016*s,.015,.007]],olive)
      egg(b,[x*.66+s*.027,h*.65,z+.006],[.026,.037,.024],gold)
    }
  }
}],
['dune-jerboa',desert,'animal','desert rodent hopping tail',b=>{
  egg(b,[.028,.146,0],[.117,.124,.091],umber,-.3);egg(b,[.113,.249,0],[.084,.083,.077],gold)
  pair(b,s=>{egg(b,[.083,.337,s*.041],[.023,.080,.026],umber,-.18)
    egg(b,[.001,.112,s*.077],[.079,.082,.046],gold)
    stem(b,[[.018,.131,s*.065],[-.071,.042,s*.081],[.101,.019,s*.095]],cream,.022)})
  stem(b,[[-.059,.117,0],[-.185,.092,-.01],[-.291,.137,.032],[-.33,.224,.045]],umber,.018)
  egg(b,[-.337,.251,.046],[.041,.059,.035],ink);eye(b,.144,.267,.069)
}],
['sunplate-tortoise',desert,'animal','reptile domed shell',b=>{
  for(const x of [-.131,.125])pair(b,s=>egg(b,[x,.072,s*.11],[.057,.081,.053],olive))
  egg(b,[-.015,.13,0],[.208,.081,.165],gold);egg(b,[-.024,.158,0],[.194,.143,.161],umber)
  for(const [x,y,z] of [[0,.294,0],[-.105,.259,0],[.091,.251,0],[0,.246,.102],[0,.246,-.102]])egg(b,[x,y-.014,z],[.066,.029,.064],gold)
  egg(b,[.204,.132,0],[.084,.061,.059],sage,.14);eye(b,.235,.152,.052,.011)
}],
['ochre-aloe',desert,'scenery','succulent rosette flower spike',b=>{
  for(let i=0;i<10;i++)leaf(b,[0,.018,0],i*2.4,.21-(i%3)*.026,.10+(i%4)*.056,.057,i%2?teal:sage)
  stem(b,[[0,.07,0],[-.016,.33,.01],[-.042,.50,.005]],olive,.017)
  for(let j=0;j<7;j++){const s=j%2?1:-1;egg(b,[-.035+s*.026,.34+j*.023,.01*s],[.022,.039,.022],j<4?rust:gold,s*.31)}
}],
['redwand-ocotillo',desert,'scenery','desert cane red flower',b=>{
  for(const [x,h,z] of [[-.19,.43,.03],[-.065,.59,-.08],[.027,.48,.09],[.132,.55,-.02],[.195,.35,.093]]){
    stem(b,[[0,0,0],[x*.69,h*.39,z*.50],[x*.90,h*.72,z],[x,h,z]],umber,.018)
    for(let j=1;j<=3;j++)egg(b,[x*(.55+j*.14)+.016,h*(.25+j*.14),z*.80],[.029,.014,.015],olive,.42)
    egg(b,[x,h,z],[.028,.06,.027],rust,x)
  }
}],
['fancrest-hoopoe',desert,'animal','bird crest long bill',b=>{
  birdFeet(b,0,.155,.051,bark);egg(b,[-.018,.197,0],[.141,.093,.083],gold,.30)
  egg(b,[.09,.28,0],[.073,.078,.069],rust);eye(b,.116,.294,.061,.011)
  stroke(b,[[.135,.269,0,.022,.021],[.211,.258,0,.014,.013],[.269,.235,0,.003,.003]],ink)
  for(let i=0;i<5;i++){let a=1.30+i*.34;let x=.078+Math.cos(a)*.147,y=.282+Math.sin(a)*.147
    stem(b,[[.083,.309,0],[x,y,0]],gold,.018);egg(b,[x,y,0],[.023,.023,.018],ink)}
  pair(b,s=>{egg(b,[-.045,.199,s*.062],[.113,.050,.028],ink,.32);egg(b,[-.051,.203,s*.087],[.023,.043,.009],cream,.40)})
  leaf(b,[-.09,.192,0],Math.PI,.15,-.074,.053,ink)
}],
['canopy-hornbill',rain,'animal','forest bird casque perch',b=>{
  stem(b,[[-.19,.035,-.11],[.016,.042,.008],[.141,.032,.087]],bark,.034)
  birdFeet(b,.005,.15,.046,umber);egg(b,[0,.225,0],[.118,.151,.095],ink,-.45)
  egg(b,[.073,.327,0],[.104,.096,.081],cream);eye(b,.102,.348,.074,.013)
  stroke(b,[[.12,.313,0,.060,.064],[.222,.332,0,.058,.046],[.305,.287,0,.011,.013]],gold)
  egg(b,[.180,.384,0],[.082,.035,.045],rust,-.08)
  leaf(b,[-.06,.19,0],Math.PI,.207,-.124,.061,ink)
}],
['raincup-tree-frog',rain,'animal','amphibian toe pads',b=>{
  egg(b,[-.026,.124,0],[.154,.093,.115],jade,.17);egg(b,[.116,.193,0],[.100,.087,.121],sage)
  pair(b,s=>{egg(b,[.137,.251,s*.083],[.047,.052,.044],gold);egg(b,[.158,.263,s*.11],[.012,.026,.015],ink)
    egg(b,[-.096,.100,s*.096],[.111,.069,.048],teal,.4)
    for(const [x,w] of [[.094,.21],[-.101,.20]]){
      stem(b,[[x,.145,s*.079],[x-.040,.081,s*w],[x+.024,.027,s*(w+.01)]],jade,.022)
      for(let j=-1;j<2;j++)egg(b,[x+.042+j*.020,.014,s*(w+.024+j*.014)],[.018,.011,.019],gold)
    }
  })
}],
['copper-fiddleheads',rain,'scenery','fern unfurling crozier',b=>{
  for(const [x,h,z,r] of [[-.121,.285,.07,.064],[.032,.422,-.02,.084],[.131,.219,.049,.051]]){
    const path=[[x*.2,0,z*.2],[x*.72,h*.55,z],[x-r,h,z]]
    for(let i=1;i<=13;i++){const t=i/13,angle=Math.PI-t*1.8*Math.PI,rr=r*(1-t*.81)
      path.push([x+rr*Math.cos(angle),h+rr*Math.sin(angle),z+.013*t])}
    stem(b,path,jade,.021);egg(b,path.at(-1),[.024,.024,.023],gold)
  }
  for(let i=0;i<4;i++)leaf(b,[0,.02,0],i*1.7,.18,.107,.035,olive)
}],
['rainbell-pitchers',rain,'scenery','pitcher plant cupped lip hood',b=>{
  for(let i=0;i<7;i++)leaf(b,[0,.012,0],i*.89,.205,.077,.043,jade)
  for(const [x,h,z,r] of [[-.109,.25,.055,.056],[.019,.38,-.055,.068],[.119,.23,.071,.047]]){
    b.pot([x,0,z],[[.008,.018],[r*.57,h*.27],[r*.67,h*.65],[r,h],[r*.74,h-.008],[r*.49,h-.056]],plum,10)
    b.hoop([x,h,z],r*.87,.011,rose,[Math.PI/2,0,0])
    stem(b,[[x-r*.65,h,z],[x-r*.55,h+.052,z]],olive,.010)
    egg(b,[x-r*.23,h+.052,z],[r*.81,.016,r*.66],sage,-.17)
  }
}],
['amber-bracket-log',rain,'scenery','decomposer fungi fallen wood',b=>{
  stem(b,[[-.21,.095,-.055],[.01,.098,.014],[.174,.107,.079]],bark,.095)
  for(const [x,y,z,r] of [[-.135,.13,.038,.091],[-.051,.20,.022,.076],[.034,.138,.085,.103],[.127,.188,.091,.064]]){
    egg(b,[x,y,z],[r,.030,r*.87],cream);egg(b,[x,y+.013,z-.008],[r*.91,.030,r*.76],rust)
  }
}],
['snowshoe-hare',north,'animal','winter hare spoon ears tracks',b=>{
  egg(b,[-.036,.153,0],[.139,.142,.112],white);egg(b,[.09,.249,0],[.092,.093,.078],cream)
  pair(b,s=>{egg(b,[.084-s*.016,.361,s*.039],[.03,.118,.027],white,-.19+s*.18)
    egg(b,[.064-s*.015,.442,s*.042],[.021,.042,.022],ink,-.19+s*.18)
    egg(b,[-.007,.034,s*.094],[.118,.035,.046],'#aebeb8')})
  egg(b,[-.166,.175,0],[.048,.05,.048],white);eye(b,.13,.266,.066,.012)
}],
['tundra-muskox',north,'animal','shaggy herd horns',b=>{
  for(const x of [-.14,.113])pair(b,s=>egg(b,[x,.09,s*.10],[.045,.098,.042],ink))
  egg(b,[-.035,.233,0],[.226,.158,.143],umber);egg(b,[.154,.251,0],[.121,.132,.130],bark)
  for(let i=0;i<6;i++)pair(b,s=>egg(b,[-.185+i*.061,.179,s*.108],[.057,.11,.043],i%2?umber:bark))
  egg(b,[.213,.181,0],[.089,.068,.080],ink)
  pair(b,s=>stroke(b,[[.169,.326,s*.041,.035,.043],[.179,.311,s*.123,.034,.034],[.196,.269,s*.163,.025,.025],[.227,.302,s*.171,.007,.008]],cream))
}],
['winter-ptarmigan',north,'animal','snow bird feathered feet',b=>{
  pair(b,s=>egg(b,[.048,.03,s*.058],[.066,.032,.043],cream))
  egg(b,[-.018,.137,0],[.163,.110,.123],white,.16);egg(b,[.103,.228,0],[.078,.087,.074],white)
  pair(b,s=>{egg(b,[-.051,.149,s*.091],[.110,.063,.033],'#ccd0be',.22);egg(b,[.13,.247,s*.060],[.022,.014,.012],plum)})
  stroke(b,[[.16,.228,0,.024,.031],[.209,.215,0,.004,.006]],ink);leaf(b,[-.139,.121,0],Math.PI,.098,-.022,.071,ink)
}],
['wind-combed-cottongrass',north,'scenery','tussock cotton sedge',b=>{
  egg(b,[0,.03,0],[.17,.043,.124],olive)
  for(let i=0;i<9;i++)leaf(b,[0,.02,0],i*2.4,.145,.133+(i%3)*.037,.016,sage)
  for(const [x,h,z] of [[-.095,.32,.05],[.034,.39,-.08],[.121,.277,.064]]){
    stem(b,[[x*.35,.04,z*.3],[x-.045,h*.64,z],[x,h,z]],umber,.012)
    egg(b,[x+.021,h,z],[.063,.041,.042],white,.27)
  }
}],
['purple-cushion-saxifrage',north,'scenery','alpine mat star flowers',b=>{
  for(const [x,z,r] of [[-.097,.015,.11],[.023,-.061,.123],[.109,.045,.117],[-.032,.102,.089]]){
    egg(b,[x,r*.56,z],[r,r*.61,r*.91],pine)
    for(let j=0;j<5;j++){const a=j*Math.PI*.4;egg(b,[x+.031*Math.cos(a),r*1.15,z+.031*Math.sin(a)],[.026,.018,.025],rose)}
    egg(b,[x,r*1.21,z],[.019,.013,.018],gold)
  }
}]
]

export {egg, stroke, stem, leaf, pair, eye, birdFeet}

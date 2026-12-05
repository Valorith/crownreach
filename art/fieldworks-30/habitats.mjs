import {CylinderGeometry, Shape, ExtrudeGeometry} from 'three'
import {egg,stroke,stem,leaf,pair,eye,birdFeet} from '../fieldworks-29/wildlife.mjs'

const coast='Tern March',ochre='Ochre March',rain='Rainward Weald',ice='White Reach'
const fir='#385e50',reed='#93a16b',jade='#518576',bark='#705044',russet='#b3654f',wax='#dfb860'
const fog='#b6c5bf',snow='#e8e9d8',night='#414959',sand='#c69b70',berry='#ac6380',blue='#547e98'
const olive='#747c4f', earth='#826948', cream='#e8d3ab', umber='#926c53'
const tau=2*Math.PI
function ring(count,visit){for(let i=0;i<count;i++)visit(tau*i/count,i)}
function blade(b,a,base,r,h,w,c){leaf(b,base,a,r,h,w,c)}
function limbs(b,front,rear,hip,gap,coat){
  for(const x of [front,rear])pair(b,s=>{
    stroke(b,[[x,hip,s*gap,.033,.031],[x-.018,hip*.43,s*gap,.023,.024],[x+.007,.031,s*gap,.022,.022]],coat)
    egg(b,[x+.017,.025,s*gap],[.036,.024,.027],night)
  })
}
function ear(b,x,y,z,h,c,splay=.025){
  pair(b,s=>stroke(b,[[x,y,s*z,.036,.029],[x-.014,y+h*.55,s*(z+splay*.65),.041,.021],[x-.02,y+h,s*(z+splay),.003,.004]],c))
}
export const pieces=[
['harbour-seal',coast,'animal','haul out marine mammal flippers',b=>{
  stroke(b,[[-.30,.055,0,.035,.045],[-.17,.092,0,.078,.105],[.01,.145,0,.125,.154],[.12,.167,0,.112,.127],[.19,.244,0,.092,.092],[.24,.258,0,.061,.073]],fog,10)
  pair(b,s=>{egg(b,[-.266,.046,s*.061],[.085,.028,.059],night,.14)
    stroke(b,[[.06,.13,s*.105,.051,.046],[.009,.071,s*.163,.046,.045],[-.056,.024,s*.224,.029,.019]],blue)
    egg(b,[.23,.24,s*.043],[.052,.039,.042],snow)})
  eye(b,.205,.284,.075,.014);egg(b,[.272,.257,0],[.023,.018,.028],night)
}],
['spearbill-heron',coast,'animal','wader estuary folded neck',b=>{
  birdFeet(b,-.015,.262,.058,bark);egg(b,[-.012,.287,0],[.15,.087,.085],blue,.09)
  stroke(b,[[.071,.286,0,.061,.055],[.143,.338,0,.045,.042],[.094,.397,0,.036,.037],[.124,.456,0,.037,.039]],fog)
  egg(b,[.153,.468,0],[.070,.047,.042],snow)
  stroke(b,[[.195,.465,0,.022,.024],[.316,.458,0,.003,.003]],wax)
  stem(b,[[.149,.491,0],[.086,.485,0],[.059,.457,.01]],night,.011);eye(b,.17,.477,.039,.009)
  pair(b,s=>egg(b,[-.05,.30,s*.062],[.13,.057,.03],night,.13))
}],
['ribbed-mussel-bed',coast,'animal','intertidal shellfish colony',b=>{
  egg(b,[0,.035,0],[.229,.04,.165],bark)
  for(const [x,z,h,a] of [[-.13,.04,.099,.45],[-.075,-.073,.13,.65],[.022,.04,.145,.84],[.112,-.052,.115,.65],[.137,.076,.087,.35]]){
    egg(b,[x,.066,z],[h,.055,.046],night,a)
    stem(b,[[x-h*.68,.040,z+.023],[x,.094,z+.035],[x+h*.56,.110,z+.016]],blue,.009)
  }
}],
['sunstar-pool',coast,'animal','rock pool sea star radial arms',b=>{
  ring(7,(a,i)=>{
    const row=(r,y,w,offset)=>[Math.cos(a+offset)*r,y,Math.sin(a+offset)*r,w*.54,w]
    stroke(b,[row(.022,.047,.067,0),row(.095,.040,.050,.03),row(.165,.03,.029,.07),row(.231,.018,.007,i%2?.18:-.08)],russet)
    egg(b,[.102*Math.cos(a),.065,.102*Math.sin(a)],[.013,.009,.013],wax)
  });egg(b,[0,.047,0],[.084,.045,.084],russet)
}],
['beadlet-anemone',coast,'animal','intertidal attached tentacle crown',b=>{
  b.pot([0,0,0],[[.093,0],[.112,.024],[.085,.083],[.105,.139],[.096,.148],[.013,.13]],russet,12)
  ring(14,(a,i)=>{const height=.085+(i%3)*.025
    stroke(b,[[.075*Math.cos(a),.13,.075*Math.sin(a),.021,.020],[.13*Math.cos(a),.17,.13*Math.sin(a),.017,.017],[.14*Math.cos(a+.18),.13+height,.14*Math.sin(a+.18),.007,.007]],i%2?berry:'#db9789')})
  egg(b,[0,.142,0],[.053,.014,.053],wax)
}],
['marsh-glasswort',coast,'scenery','salt marsh jointed succulent',b=>{
  for(const [x,z,h] of [[-.122,.035,.22],[.005,-.05,.32],[.115,.058,.25]]){
    for(let i=0;i<4;i++)egg(b,[x*(.52+i*.16),h*(.12+.235*i),z],[.028,h*.16,.027],i===3?russet:jade,-x)
    pair(b,s=>{for(let j=0;j<2;j++)egg(b,[x+s*(.028+.025*j),h*(.48+.16*j),z+.007],[.020,.045,.021],j?reed:jade,-s*.55)})
  }
}],
['ribbon-eelgrass',coast,'scenery','estuary seagrass underwater meadow',b=>{
  for(let j=0;j<9;j++){
    const x=(j%3-1)*.066,z=(Math.floor(j/3)-1)*.054,h=.225+(j%4)*.048
    stroke(b,[[x,.004,z,.023,.010],[x-.05,.10,z+.025,.033,.009],[x+.009,h*.72,z+.038,.031,.009],[x+.10+(j%2)*.036,h,z+.073,.004,.004]],j%2?jade:reed,5)
  }
}],
['saltwind-pine',coast,'scenery','wind pruned coastal evergreen',b=>{
  stroke(b,[[-.09,0,0,.052,.053],[-.068,.18,0,.042,.04],[.041,.265,0,.04,.032],[.14,.326,.01,.018,.024]],bark)
  for(const [x,y,z,w] of [[-.095,.23,.05,.105],[.026,.29,-.055,.14],[.159,.33,.008,.163],[.219,.275,.09,.092]]){
    stem(b,[[-.063,.139,0],[x,y-.025,z]],bark,.02);egg(b,[x,y,z],[w,.055,w*.68],fir)
  }
}],
['dusk-fennec',ochre,'animal','fox oversized ears dunes',b=>{
  limbs(b,.083,-.094,.127,.055,sand);egg(b,[-.022,.16,0],[.141,.082,.082],sand)
  egg(b,[.114,.236,0],[.091,.083,.086],cream);ear(b,.09,.268,.049,.145,sand,.047)
  stroke(b,[[.144,.226,0,.054,.059],[.234,.217,0,.015,.023]],sand);eye(b,.155,.252,.068,.012)
  stroke(b,[[-.117,.15,0,.042,.047],[-.201,.105,.047,.065,.063],[-.295,.125,.085,.042,.045],[-.322,.16,.088,.009,.012]],wax)
}],
['scimitar-oryx',ochre,'animal','long horned antelope open steppe',b=>{
  limbs(b,.118,-.131,.234,.077,sand);egg(b,[-.03,.253,0],[.173,.09,.10],snow)
  stroke(b,[[.073,.248,0,.079,.064],[.124,.341,0,.057,.046],[.151,.38,0,.043,.039]],sand)
  egg(b,[.168,.375,0],[.076,.050,.046],snow,-.25)
  pair(b,s=>stroke(b,[[.141,.407,s*.028,.020,.018],[.083,.497,s*.044,.016,.014],[-.015,.552,s*.062,.012,.010],[-.124,.57,s*.073,.003,.003]],bark))
  eye(b,.187,.39,.042,.009)
}],
['frillneck-lizard',ochre,'animal','sand lizard spread collar',b=>{
  stroke(b,[[-.328,.033,.036,.006,.008],[-.20,.05,.025,.032,.028],[-.064,.071,0,.057,.058],[.064,.098,0,.052,.060],[.136,.145,0,.046,.05]],olive)
  for(const x of [-.10,.061])pair(b,s=>stem(b,[[x,.084,s*.029],[x-.042,.064,s*.10],[x+.02,.015,s*.125]],bark,.016))
  stroke(b,[[.102,.135,0,.111,.134],[.132,.147,0,.116,.140],[.158,.151,0,.044,.052]],russet,10)
  egg(b,[.187,.158,0],[.078,.047,.056],sand);eye(b,.20,.18,.048,.010)
}],
['dung-roller',ochre,'animal','dune beetle nutrient cycling',b=>{
  egg(b,[.141,.117,-.013],[.119,.119,.119],earth)
  egg(b,[-.097,.077,0],[.089,.057,.066],jade);egg(b,[-.169,.072,0],[.051,.038,.047],night)
  for(let j=0;j<3;j++)pair(b,s=>{const x=-.151+j*.045
    stem(b,[[x,.078,s*.049],[x+.022,.089,s*.096],[j===2?.058:x-.03,j===2?.112:.012,s*(j===2?.082:.128)]],night,.010)})
  stem(b,[[-.151,.123,0],[-.055,.129,0]],night,.007)
}],
['prickly-pear-clump',ochre,'scenery','flat pad cactus fruit',b=>{
  for(const [x,y,z,w,h,a] of [[0,.09,0,.076,.108,0],[-.071,.21,.005,.071,.112,.48],[.076,.211,-.012,.074,.114,-.49],[-.125,.329,.002,.054,.076,.32],[.121,.344,-.015,.054,.069,-.25]]){
    egg(b,[x,y,z],[w,h,.035],jade,a)
    for(const d of [-1,1])egg(b,[x+d*.021,y+.014*d,z+.032],[.008,.01,.006],wax)
  }
  egg(b,[.14,.407,-.015],[.026,.043,.023],berry,-.40)
}],
['sand-morels',ochre,'scenery','dryland fungi honeycomb cap',b=>{
  for(const [x,z,h,r] of [[-.078,.015,.28,.079],[.083,.05,.202,.060],[.051,-.079,.15,.044]]){
    b.pot([x,0,z],[[r*.47,0],[r*.33,h*.26],[r*.38,h*.49]],snow,8)
    b.pot([x,0,z],[[.015,h*.31],[r,h*.47],[r*.78,h*.78],[r*.32,h],[.002,h*1.03]],wax,9)
    // Shallow dark facets follow the conical cap, with a raised ochre rim.
    for(let layer=0;layer<3;layer++)ring(7,(a,i)=>{
      const angle=a+layer*.43, radius=r*[.92,.82,.70][layer], cy=h*(.49+layer*.125)
      const c=Math.cos(angle),t=Math.sin(angle)
      b.add(new CylinderGeometry(r*.29,r*.30,.006,6),bark,[x+c*radius,cy,z+t*radius],[Math.PI/2,0,Math.PI/2-angle],[.90,1,1.13])
    })
  }
}],
['tumbleweed-snare',ochre,'scenery','wind dispersed dry seed skeleton',b=>{
  ring(9,(a,i)=>{const pt=(r,h,t)=>[r*Math.cos(a+t),h,r*Math.sin(a+t)]
    stem(b,[pt(.038,.015,0),pt(.145,.073,0),pt(.19,.17,.25),pt(.127,.263,.34),pt(.039,.29,.46)],sand,.013)
    stem(b,[pt(.145,.073,0),pt(.193,.12,-.22),pt(.183,.186,-.46)],wax,.010)
    if(i%2===0)stem(b,[pt(.19,.17,.25),pt(.094,.16,.78),pt(.072,.22,.98)],bark,.009)})
}],
['oasis-date-palm',ochre,'scenery','oasis palm arching fronds',b=>{
  stroke(b,[[-.04,0,0,.055,.057],[-.029,.2,0,.042,.044],[0,.40,0,.04,.038]],umber)
  ring(8,(a,i)=>{const p=(d,h)=>[Math.cos(a)*d,h,Math.sin(a)*d]
    stem(b,[p(0,.388),p(.105,.451),p(.205,.379),p(.245,.305)],fir,.011)
    for(let j=1;j<=4;j++)pair(b,s=>blade(b,a+s*.73,p(j*.046,.442-Math.abs(j-2)*.022),.071,-.054,.025,i%2?reed:jade))})
  pair(b,s=>egg(b,[s*.049,.331,.021],[.033,.048,.028],russet))
}],
['armoured-pangolin',rain,'animal','forest floor scaled insect eater',b=>{
  limbs(b,.10,-.105,.104,.066,bark)
  stroke(b,[[-.32,.03,0,.008,.012],[-.20,.066,0,.044,.044],[-.09,.142,0,.108,.10],[.025,.166,0,.109,.102],[.136,.13,0,.060,.073],[.232,.085,0,.014,.026]],sand,9)
  // Overlapping tapered plates wrap over the humped back and down both flanks.
  for(const [x,y,r,d] of [[-.19,.079,.042,.045],[-.141,.111,.080,.083],[-.09,.142,.108,.10],[-.033,.154,.119,.105],[.025,.166,.109,.102],[.079,.149,.089,.095],[.125,.135,.063,.074]]){
    for(const angle of [-1.12,-.58,0,.58,1.12]){
      const cy=y+r*Math.cos(angle),cz=d*Math.sin(angle)
      stroke(b,[[x-.053,cy-.013,cz,.006,.008],[x-.020,cy+.006,cz,.025,.035],[x+.011,cy+.010,cz,.024,.033],[x+.033,cy-.004,cz,.008,.018]],angle===0?umber:(Math.abs(angle)>.8?bark:umber))
    }
  }
  eye(b,.172,.128,.047,.009)
}],
['saddleback-tapir',rain,'animal','forest browser prehensile snout',b=>{
  limbs(b,.108,-.134,.16,.075,night);egg(b,[-.044,.20,0],[.184,.12,.114],night)
  egg(b,[-.079,.209,0],[.095,.119,.117],snow);egg(b,[.126,.23,0],[.094,.086,.081],night,-.38)
  stroke(b,[[.167,.218,0,.060,.056],[.22,.189,0,.042,.047],[.229,.135,0,.022,.026]],night)
  pair(b,s=>egg(b,[.110,.31,s*.051],[.024,.038,.020],fog,-.09));eye(b,.163,.245,.069,.01)
}],
['glasswing-morpho',rain,'animal','canopy butterfly resting wings',b=>{
  egg(b,[0,.068,0],[.095,.022,.024],night)
  const wing=(s,outline,pigment)=>{
    const profile=new Shape()
    outline.forEach(([x,z],i)=>i?profile.lineTo(x,z):profile.moveTo(x,z))
    profile.closePath()
    b.add(new ExtrudeGeometry(profile,{depth:.008,bevelEnabled:false}),pigment,[0,.071,0],[s*.99,0,0])
  }
  pair(b,s=>{
    wing(s,[[.035,.006],[.106,.063],[.160,.185],[.144,.253],[.056,.235],[-.018,.145],[-.027,.037]],blue)
    wing(s,[[.003,.025],[.010,.122],[-.048,.186],[-.121,.169],[-.145,.113],[-.104,.035]],jade)
    for(const [x,z,r] of [[.115,.182,.023],[.079,.17,.017],[-.086,.124,.018]])
      egg(b,[x,.086+z*.52,s*z*.84],[r,.010,r*.68],fog)
    stem(b,[[.079,.085,0],[.133,.122,s*.03]],night,.007)
  })
  stem(b,[[-.146,.017,-.12],[.011,.047,.006],[.127,.034,.11]],bark,.024)
}],
['stiltroot-mangrove',rain,'scenery','estuaries aerial roots nursery',b=>{
  ring(6,(a,i)=>{const end=.16+(i%2)*.04
    stem(b,[[.01,.22,0],[Math.cos(a)*.093,.151,Math.sin(a)*.093],[Math.cos(a)*end,0,Math.sin(a)*end]],bark,.025)})
  stem(b,[[0,.145,0],[.007,.269,0],[.048,.354,0]],umber,.047)
  for(const [x,h,z] of [[-.094,.33,.022],[.091,.362,.035],[.017,.39,-.087]]){
    stem(b,[[0,.251,0],[x,h,z]],bark,.024);egg(b,[x,h,z],[.116,.07,.106],fir)}
}],
['nest-cup-fern',rain,'scenery','epiphyte broad undivided frond cup',b=>{
  egg(b,[0,.052,0],[.103,.061,.106],bark)
  ring(11,(a,i)=>{const d=.17+(i%3)*.024,h=.16+(i%4)*.025
    const at=(r,y,w,t)=>[Math.cos(a)*r,y,Math.sin(a)*r,w,t]
    stroke(b,[at(.028,.059,.012,.014),at(.053,.131,.020,.048),at(d*.71,h+.09,.019,.056),at(d,h+.07,.015,.035),at(d+.034,h,.003,.004)],i%2?jade:reed,6)})
}],
['lagoon-lily',rain,'scenery','floating pad white water flower',b=>{
  for(const [x,z,r] of [[-.096,-.02,.134],[.119,.05,.105]]){
    b.add(new CylinderGeometry(r,r*.96,.015,18,1,false,.45,5.72),jade,[x,.021,z],[0,x*4,0],[1,1,.87])
    for(const a of [1.4,2.5,3.65,4.85])stem(b,[[x,.031,z],[x+Math.sin(a)*r*.78,.031,z+Math.cos(a)*r*.69]],fir,.004)}
  stem(b,[[.025,0,-.035],[.022,.092,-.039]],fir,.013)
  ring(8,a=>blade(b,a,[.022,.091,-.039],.082,.048,.036,snow))
  ring(6,a=>blade(b,a,[.022,.093,-.039],.044,.064,.028,'#f0c9ba'))
  egg(b,[.022,.145,-.039],[.027,.02,.027],wax)
}],
['rainband-land-snail',rain,'animal','leaf litter gastropod spiral shell',b=>{
  egg(b,[0,.056,0],[.219,.058,.08],reed)
  egg(b,[-.063,.164,0],[.129,.131,.095],sand)
  const spiral=[];for(let j=0;j<=20;j++){const t=j/20,a=t*tau*1.48,r=.099*(1-.85*t);spiral.push([-.063+r*Math.cos(a),.163+r*Math.sin(a),.057+.043*t])}
  stem(b,spiral,bark,.011);egg(b,[.15,.094,0],[.070,.053,.052],reed)
  pair(b,s=>{stem(b,[[.169,.117,s*.022],[.205,.181,s*.050]],reed,.01);egg(b,[.206,.185,s*.05],[.014,.014,.014],night)})
}],
['ice-edge-walrus',ice,'animal','pinniped tusks haulout',b=>{
  egg(b,[-.041,.15,0],[.211,.143,.148],umber)
  egg(b,[.126,.236,0],[.116,.119,.113],bark)
  pair(b,s=>{egg(b,[.204,.209,s*.050],[.074,.049,.062],sand)
    stroke(b,[[.215,.198,s*.062,.023,.023],[.217,.127,s*.062,.019,.017],[.222,.068,s*.071,.006,.008]],snow)
    egg(b,[-.197,.058,s*.105],[.095,.032,.070],bark);egg(b,[.055,.064,s*.14],[.09,.029,.057],bark)})
  eye(b,.181,.266,.092,.014)
}],
['snowy-owl',ice,'animal','tundra raptor facial discs',b=>{
  egg(b,[0,.197,0],[.113,.178,.125],snow,-.10);egg(b,[.036,.338,0],[.121,.107,.119],snow)
  pair(b,s=>{egg(b,[.10,.347,s*.061],[.058,.064,.053],fog);egg(b,[.143,.352,s*.069],[.029,.029,.029],wax)
    egg(b,[.162,.353,s*.076],[.017,.019,.016],night);egg(b,[-.054,.18,s*.098],[.081,.133,.039],fog,-.23)
    egg(b,[.036,.042,s*.055],[.064,.039,.047],snow)})
  stroke(b,[[.137,.322,0,.025,.021],[.164,.298,0,.007,.009]],night)
}],
['lichenland-caribou',ice,'animal','migratory grazer branched antlers',b=>{
  limbs(b,.102,-.134,.212,.07,bark);egg(b,[-.031,.235,0],[.17,.092,.087],umber)
  stroke(b,[[.066,.236,0,.073,.07],[.118,.319,0,.059,.054],[.129,.359,0,.044,.048]],cream)
  egg(b,[.162,.368,0],[.081,.051,.048],bark,-.21);eye(b,.179,.384,.043,.009)
  pair(b,s=>{const base=[.106,.40,s*.035],mid=[.038,.464,s*.081]
    stem(b,[base,mid,[-.028,.475,s*.112],[-.11,.524,s*.127]],sand,.015)
    stem(b,[mid,[.07,.525,s*.104]],sand,.012);stem(b,[[-.033,.481,s*.11],[-.039,.54,s*.136]],sand,.011)
    stem(b,[base,[.143,.447,s*.053],[.159,.466,s*.069]],sand,.010)})
}],
['gravel-redd-char',ice,'animal','cold stream fish spawning gravel cutaway',b=>{
  egg(b,[0,.028,0],[.235,.032,.102],blue)
  stroke(b,[[-.165,.077,0,.018,.015],[-.06,.10,0,.064,.040],[.059,.112,0,.065,.044],[.16,.104,0,.034,.031],[.198,.093,0,.010,.016]],jade)
  stroke(b,[[-.139,.084,0,.021,.015],[-.189,.091,0,.053,.012],[-.219,.103,0,.066,.007]],russet)
  stroke(b,[[-.047,.146,0,.02,.01],[-.057,.206,0,.04,.009],[.003,.158,0,.023,.008]],bark)
  eye(b,.145,.122,.030,.009);for(const x of [-.16,.032,.143])egg(b,[x,.032,.075],[.039,.021,.027],fog)
}],
['prostrate-willow',ice,'scenery','tundra creeping shrub catkins',b=>{
  for(const [a,r] of [[0,.20],[1.6,.155],[3.3,.225],[4.9,.191]]){
    const p=(d,h)=>[Math.cos(a)*d,h,Math.sin(a)*d]
    stem(b,[p(0,.026),p(r*.57,.044),p(r,.089)],bark,.016)
    for(let j=1;j<4;j++){blade(b,a+(j%2?1:-1),p(r*.23*j,.036),.058,.027,.029,reed)}
    egg(b,p(r,.113),[.024,.052,.027],fog)
  }
}],
['antler-lichen',ice,'scenery','tundra branched lichen forage',b=>{
  ring(6,(a,i)=>{const p=(r,h,o)=>[Math.cos(a+o)*r,h,Math.sin(a+o)*r]
    const h=.145+(i%3)*.031;stem(b,[p(.029,0,0),p(.055,.085,0),p(.094,h,0)],fog,.023)
    pair(b,s=>{stem(b,[p(.054,.071,0),p(.092,h*.75,s*.38),p(.119,h+.049,s*.54)],reed,.014)
      stem(b,[p(.092,h*.75,s*.38),p(.146,h+.009,s*.20)],snow,.011)})
  })
}],
['polar-poppy',ice,'scenery','rocky tundra cup flowers seed pod',b=>{
  for(let j=0;j<9;j++)blade(b,j*2.40,[0,.021,0],.12,.065,.024,reed)
  for(const [x,h,z] of [[-.075,.217,.032],[.064,.288,-.034]]){
    stem(b,[[x*.2,.01,z*.2],[x,h*.62,z],[x,h,z]],fir,.012)
    ring(4,a=>blade(b,a,[x,h,z],.067,.039,.054,wax))
    egg(b,[x,h+.020,z],[.024,.016,.025],bark)}
  stem(b,[[0,0,0],[.116,.161,.059]],fir,.012);egg(b,[.116,.177,.059],[.023,.031,.024],jade)
}]
]

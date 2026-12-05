// Original working poses and apparatus. Street-facing details generally face +Z.
import {LatheGeometry,SphereGeometry,Vector2} from 'three'

const block=(b,x,y,z,w,h,d,c,rot=[0,0,0])=>b.box([x,y,z],[w,h,d],c,rot,0)
const rod=(b,a,e,r,c,t=r,n=6)=>b.rod(a,e,r,c,t,n)
const oval=(b,p,s,c,rot=[0,0,0])=>b.add(new SphereGeometry(1,7,4),c,p,rot,s)
function hull(b,points,z,t,ink){
  b.hull([z,z+t].map(d=>points.map(([x,y])=>[x,y,d])),ink)
}
function foot(b,x,z){
  block(b,x,.025,z,.059,.05,.111,'rind',[0,-.13,0])
}
function sailClamp(b){
  // Broad seat to the left, raked double jaw on the right. The free lap falls over the clamp.
  block(b,-.127,.184,-.023,.421,.049,.139,'end')
  for(const x of [-.274,.011])for(const z of [-.072,.029])block(b,x,.084,z,.036,.168,.036,'wood')
  block(b,.098,.039,-.018,.171,.078,.208,'rind')
  for(const z of [-.067,.026]){
    block(b,.12,.216,z,.045,.348,.037,'wood',[0,0,-.26])
    block(b,.175,.396,z,.117,.046,.045,'end')
  }
  rod(b,[.126,.248,-.103],[.126,.248,.081],.014,'brass',.014,6)
  block(b,.127,.248,.093,.064,.015,.02,'brass')
  const widths=[[-.165,.113,.151,.224],[-.043,.092,.147,.289],[.087,.061,.151,.364],[.206,.049,.137,.404]]
  for(let i=1;i<widths.length;i++){
    const [a,h,d,top]=widths[i-1],[c,j,e,crest]=widths[i]
    const fold=y=>[[a,h+y,d],[c,j+y,e],[c,crest+y,-.004],[a,top+y,-.004]]
    b.hull([fold(0),fold(.009)],i===2?'sand':'flax')
  }
  // Bound hem and visible hand stitches follow the hanging diagonal rather than floating in space.
  for(const [a,h,d,c,j,e] of [[-.165,.113,.151,-.043,.092,.147],[-.043,.092,.147,.087,.061,.151],[.087,.061,.151,.206,.049,.137]])
    rod(b,[a,h,d+.003],[c,j,e+.003],.006,'wood',.006,4)
  for(let i=0;i<5;i++) {
    const f=.14+i*.132,x=.056
    rod(b,[x,.353-.276*f,.002+.15*f],[x+.013,.347-.276*f,.009+.15*f],.0035,'rind',.0035,4)
  }
  block(b,.049,.045,.176,.117,.026,.051,'wood',[0,.32,.12])
  rod(b,[.122,.242,.066],[.062,.059,.16],.006,'rind')
}
function oarmaker(b){
  // Crosswise shaving horse with a seated apron-clad worker facing along the oar.
  block(b,-.018,.174,.008,.591,.049,.128,'end')
  for(const x of [-.222,.212])for(const z of [-.034,.051])block(b,x,.077,z,.037,.154,.035,'rind')
  block(b,.13,.258,.008,.266,.055,.101,'wood',[0,0,.16])
  block(b,.159,.226,.008,.052,.294,.041,'rind',[0,0,-.27])
  rod(b,[.183,.361,-.053],[.183,.361,.068],.018,'wood')
  rod(b,[-.039,.278,.034],[.289,.323,.031],.016,'sand',.02)
  hull(b,[[.261,.315],[.385,.307],[.442,.32],[.451,.337],[.396,.355],[.261,.337]],.013,.032,'end')
  const x=-.187
  foot(b,x+.062,.11);foot(b,x+.019,-.10)
  for(const z of [-.078,.095]){
    rod(b,[x,.215,0],[x+.096,.165,z],.03,'slate')
    rod(b,[x+.096,.165,z],[x+.044,.046,z],.022,'slate')
  }
  oval(b,[x,.308,.005],[.077,.119,.075],'sea',[0,0,-.24])
  block(b,x+.054,.265,.008,.026,.13,.117,'rind',[0,0,-.26])
  oval(b,[x+.028,.465,.013],[.061,.076,.056],'skin')
  oval(b,[x+.083,.459,.024],[.023,.017,.021],'skin')
  oval(b,[x+.025,.51,.014],[.072,.034,.067],'flax')
  block(b,x+.073,.492,.014,.063,.015,.086,'flax')
  for(const z of [-.059,.089]){
    const end=[.056,.314,z]
    rod(b,[x+.008,.374,z*.68],[x+.104,.302,z*1.14],.026,'sea')
    rod(b,[x+.104,.302,z*1.14],end,.017,'skin')
  }
  rod(b,[.057,.316,-.067],[.057,.316,.103],.011,'slate',.011,5)
}
function sheaveLathe(b){
  for(const x of [-.222,.209])for(const z of [-.091,.076])block(b,x,.124,z,.047,.248,.048,'rind')
  block(b,-.012,.245,-.005,.565,.059,.219,'wood')
  for(const x of [-.169,.153])block(b,x,.325,-.019,.054,.119,.108,'end')
  rod(b,[-.207,.36,-.018],[.196,.36,-.018],.016,'slate',.016,7)
  // Profile of the half-finished sheave includes two lips and a hollow rope groove.
  const rings=[[0,0],[.089,0],[.102,.012],[.102,.027],[.077,.041],[.077,.051],[.102,.063],[.102,.08],[.09,.092],[0,.092]]
  b.add(new LatheGeometry(rings.map(([r,y])=>new Vector2(r,y)),12),'brass',[-.074,.36,-.018],[0,0,-Math.PI/2])
  block(b,.182,.329,-.09,.035,.632,.033,'wood',[0,0,-.08])
  const pole=[[.206,.633,-.09],[.081,.689,-.078],[-.066,.709,-.051],[-.146,.695,-.021]]
  for(let i=1;i<pole.length;i++)rod(b,pole[i-1],pole[i],.014-i*.002,'kelp')
  rod(b,[-.146,.695,-.021],[-.121,.361,-.004],.006,'flax')
  rod(b,[-.122,.349,.001],[-.095,.066,.139],.006,'flax')
  block(b,-.069,.056,.144,.21,.03,.056,'wood',[0,0,.17])
}
function dippingYoke(b){
  b.pot([0,0,.014],[[0,0],[.168,0],[.185,.043],[.178,.156],[.16,.176],[.143,.176],[.138,.105],[0,.105]],'slate',10)
  b.pot([0,.107,.014],[[0,0],[.138,0],[.139,.023],[0,.023]],'ochre',10)
  for(const x of [-.237,.237]){
    block(b,x,.028,-.037,.111,.056,.153,'rind')
    rod(b,[x,.05,-.041],[x,.492,-.041],.016,'wood')
  }
  rod(b,[-.253,.486,-.041],[.257,.486,-.041],.02,'wood')
  rod(b,[0,.477,-.041],[0,.403,.013],.007,'flax')
  const axis=[[-.169,.399,.004],[.169,.399,.004]]
  rod(b,...axis,.016,'end')
  for(let i=0;i<5;i++){
    const x=(i-2)*.069,h=i%2?.114:.143
    rod(b,[x,.395,.004],[x,.367,.016],.005,'rind')
    rod(b,[x,.367-h,.016],[x,.364,.016],.018,'flax',.011,7)
  }
  // A pair hangs over the drip board, visibly clear of the melting pot.
  block(b,.251,.069,.115,.115,.03,.126,'end')
  block(b,.249,.036,.113,.054,.072,.074,'wood')
}
function paperVat(b){
  block(b,-.054,.045,-.017,.494,.09,.337,'rind')
  block(b,-.052,.171,-.018,.441,.174,.29,'wood')
  block(b,-.053,.25,-.019,.393,.018,.244,'mint')
  for(const x of [-.282,.178])block(b,x,.242,-.018,.034,.076,.326,'end')
  for(const z of [-.166,.13])block(b,-.052,.243,z,.489,.076,.027,'end')
  // The half-lifted deckle is open mesh at the top, a feather-edged new sheet at the lower end.
  const p=(x,v)=>[x,.271+v*.205,.105-v*.182]
  for(const x of [-.226,.113])rod(b,p(x,0),p(x,1),.014,'rind')
  for(const v of [0,1])rod(b,p(-.236,v),p(.123,v),.014,'rind')
  for(const x of [-.184,-.139,-.094,-.049,-.004,.041,.086])rod(b,p(x,.57),p(x,.992),.004,'wood',.004,4)
  for(const v of [.66,.8,.933])rod(b,p(-.218,v),p(.105,v),.004,'end',.004,4)
  const skin=h=>[p(-.211,.05),p(.101,.05),p(.103,.55),p(.005,.62),p(-.103,.56),p(-.21,.61)].map(([x,y,z])=>[x,y+h,z])
  b.hull([skin(0),skin(.007)],'flax')
  block(b,.234,.034,.044,.116,.068,.179,'wood')
  for(let i=0;i<3;i++)block(b,.234,.078+i*.013,.043,.10,.01,.156,i%2?'sand':'flax',[0,i*.022,0])
}
function printTable(b){
  for(const x of [-.24,.209])for(const z of [-.109,.087])block(b,x,.112,z,.051,.224,.05,'wood')
  block(b,-.012,.234,-.008,.566,.04,.303,'rind')
  block(b,-.07,.262,.004,.391,.012,.223,'flax')
  // The repeat is complete beneath the block, advancing onto the blank section of cloth.
  for(let j=0;j<2;j++)for(let i=0;i<3;i++){
    const x=-.213+i*.067,z=-.05+j*.085
    block(b,x,.271,z,.033,.006,.033,'ochre',[0,.785,0])
    block(b,x+.016,.271,z+.016,.009,.006,.017,'ochre',[0,-.45,0])
  }
  block(b,.062,.286,.025,.072,.041,.078,'wood',[0,-.12,0])
  block(b,.064,.312,.025,.048,.017,.048,'end',[0,-.12,0])
  oval(b,[.064,.337,.025],[.026,.032,.024],'rind')
  block(b,.201,.273,-.013,.098,.042,.147,'wood')
  block(b,.201,.294,-.013,.078,.008,.128,'ochre')
  // Finished dyed sample: colour stayed out of the lozenges that had carried the wax.
  block(b,-.101,.205,.148,.208,.127,.017,'sea')
  block(b,-.101,.261,.121,.208,.012,.063,'sea')
  for(const x of [-.164,-.101,-.038])block(b,x,.209,.159,.028,.028,.005,'flax',[0,0,.785])
}
function scutchingDrum(b){
  for(const x of [-.196,.195]){
    block(b,x,.03,-.006,.121,.06,.326,'rind');block(b,x,.168,-.024,.048,.238,.111,'wood')
  }
  rod(b,[-.242,.26,-.022],[.251,.26,-.022],.024,'rind')
  const radius=.09,center=[.26,-.022]
  for(const x of [-.149,.145])rod(b,[x-.008,...center],[x+.008,...center],radius,'sea',radius,7)
  for(let i=0;i<7;i++){
    const a=i*Math.PI*2/7,y=.26+Math.cos(a)*radius,z=-.022+Math.sin(a)*radius
    block(b,-.002,y,z,.288,.033,.039,i%2?'wood':'end',[a,0,0])
  }
  block(b,-.005,.199,.147,.263,.032,.174,'wood',[.20,0,0])
  for(let i=0;i<5;i++){
    const x=-.097+i*.04
    rod(b,[x,.202,.217],[x*.73,.217,.081],.008,'kelp',.005,5)
    rod(b,[x*.72,.199,-.095],[x*.61,.057,-.18-i*.005],.006,'flax',.003,4)
  }
  rod(b,[.247,.261,-.022],[.247,.333,.046],.014,'wood')
  rod(b,[.246,.333,.046],[.327,.333,.046],.013,'brass')
}
function basketBraider(b){
  // Reed uprights extend above two woven bands. The kneeling maker draws the loose end around them.
  const cx=.084,cz=.076
  b.pot([cx,0,cz],[[0,0],[.083,0],[.117,.039],[.145,.117],[.142,.141],[.127,.145],[.106,.05],[.07,.024],[0,.024]],'end',10)
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5
    const radial=(r,y)=>[cx+r*Math.sin(a),y,cz+r*Math.cos(a)]
    rod(b,radial(.116,.042),radial(.171,.224+(i%3)*.024),.008,i%2?'sand':'ochre',.005,5)
  }
  for(const [r,y] of [[.13,.085],[.145,.137]])b.pot([cx,y,cz],[[r-.006,0],[r+.005,0],[r+.007,.011],[r-.005,.012]],'kelp',10)
  const tail=[[.206,.15,.134],[.258,.19,.064],[.236,.251,-.047],[.143,.272,-.083],[.021,.209,-.022]]
  for(let i=1;i<tail.length;i++)rod(b,tail[i-1],tail[i],.006,'sand')
  const p=-.137,z=-.106
  for(const s of [-1,1]){
    oval(b,[p+s*.052,.032,z],[.047,.032,.102],'slate')
    oval(b,[p+s*.044,.081,z+.017],[.043,.065,.059],'slate')
  }
  oval(b,[p,.192,z],[.084,.117,.066],'clay',[-.16,0,-.22])
  oval(b,[p+.012,.218,z+.052],[.064,.073,.015],'sea',[-.16,0,-.22])
  oval(b,[p+.029,.355,z+.016],[.061,.072,.057],'skin')
  oval(b,[p+.054,.351,z+.065],[.019,.017,.018],'skin')
  oval(b,[p+.016,.39,z-.001],[.068,.045,.06],'rind')
  oval(b,[p-.033,.377,z-.047],[.036,.035,.033],'rind')
  const hands=[[-.039,.2,.092],[.022,.207,-.019]]
  for(let i=0;i<2;i++){
    const s=i?1:-1,elbow=[p+s*.068+.047,.194,z+.065]
    rod(b,[p+s*.048,.256,z+.006],elbow,.026,'clay')
    rod(b,elbow,hands[i],.017,'skin')
  }
}
export const watersideRecipes=[
  ['sail-seam-clamp','Tern March','prop','sailmaking stitching jaws bench cloth sail seam stitching',sailClamp],
  ['oarblade-shaving-hand','Tern March','unit','oar maker craftsperson drawknife shaving horse boatbuilding',oarmaker],
  ['block-sheave-lathe','Tern March','prop','turner spring pole treadle lathe grooved pulley sheave',sheaveLathe],
  ['candle-dipping-yoke','Tern March','prop','chandler wick wax tallow candle dipping yoke',dippingYoke],
  ['papermakers-deckle-vat','Rainward Weald','prop','papermaking sheet mould deckle pulp mesh vat',paperVat],
  ['resist-block-print-table','Rainward Weald','prop','resist dye block pigment patterned textile printing',printTable],
  ['bast-scutching-drum','Rainward Weald','prop','bast fibre scutching hand crank drum slats preparation',scutchingDrum],
  ['basket-splint-braider','Rainward Weald','unit','basket maker artisan kneeling reed splints wicker weaving',basketBraider]
]

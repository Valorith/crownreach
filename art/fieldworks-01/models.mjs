// Original models, authored at the doubled board's hex radius of 2.
import {Bench,exportModel} from './workshop.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
const out=new URL('./models/',import.meta.url)
mkdirSync(out,{recursive:true})
const half=Math.PI/2
function sack(b,x,y,z,s,cloth='flax'){
  b.orb([x,y+.12*s,z],[.16*s,.15*s,.13*s],cloth)
  b.rod([x,y+.22*s,z],[x+.012*s,y+.29*s,z],.044*s,cloth,.075*s)
  b.rod([x,y+.227*s,z],[x,y+.246*s,z],.05*s,'rind')
}
function jar(b,x,y,z,s,glaze){
  b.pot([x,y,z],[[0,0],[.12*s,0],[.19*s,.10*s],[.205*s,.28*s],[.12*s,.38*s],[.10*s,.42*s],[.13*s,.44*s],[.13*s,.47*s],[.091*s,.47*s],[.085*s,.41*s],[0,.40*s]],glaze)
  b.hoop([x,y+.29*s,z],.194*s,.012*s,'flax',[half,0,0])
}
function person(b,x,y,z,s,coat,hat){
  const p=(a,h,c)=>[x+a*s,y+h*s,z+c*s]
  for(const k of [-1,1]){
    b.rod(p(.08*k,.075,.035*k),p(.065*k,.30,0),.052*s,'ink',.065*s)
    b.orb(p(.085*k,.05,.045+.035*k),[.066*s,.05*s,.095*s],'rind')
  }
  b.pot(p(0,0,0),[[0,.21*s],[.15*s,.21*s],[.135*s,.32*s],[.145*s,.44*s],[.10*s,.49*s],[0,.49*s]],coat)
  b.rod(p(0,.30,0),p(0,.325,0),.145*s,'wood')
  b.orb(p(0,.57,.018),[.098*s,.115*s,.095*s],'skin')
  b.orb(p(0,.562,.106),[.026*s,.030*s,.022*s],'skin')
  for(const k of [-1,1]){
    b.orb(p(k*.047,.594,.097),[.012*s,.012*s,.009*s],'ink')
    b.orb(p(k*.092,.565,.005),[.019*s,.026*s,.015*s],'skin')
  }
  b.rod(p(0,.627,0),p(0,.648,0),.145*s,hat,.136*s)
  b.orb(p(0,.654,-.008),[.102*s,.066*s,.103*s],hat)
  b.rod(p(-.12,.435,0),p(-.17,.342,.055),.047*s,coat)
  b.rod(p(-.17,.342,.055),p(-.123,.355,.13),.038*s,'skin')
  b.rod(p(.12,.435,0),p(.17,.405,.064),.05*s,coat)
  b.rod(p(.17,.405,.064),p(.20,.455,.13),.036*s,'skin')
  b.box(p(-.046,.442,.125),[.055*s,.13*s,.018*s],'clay',[0,0,-.15])
}
function pennant(b,x,y,z,s){
  b.hull([z-.009,z+.009].map(d=>[[x,y-.12*s,d],[x+.29*s,y-.05*s,d],[x,y+.035*s,d]]),'brick')
}
function sailPilot(b){
  person(b,0,0,0,1,'sea','ochre')
  b.rod([.24,.015,.17],[.168,.99,.038],.019,'end',.014)
  b.rod([.168,.97,.038],[.108,.925,.038],.015,'brass')
  b.rod([-.14,.36,.14],[-.14,.248,.14],.012,'brass')
  b.pot([-.14,.115,.14],[[0,0],[.066,0],[.075,.028],[.056,.041],[.055,.101],[.075,.115],[.035,.145],[0,.145]],'brass')
  b.rod([-.14,.156,.14],[-.14,.213,.14],.054,'flax')
}
function sailLoft(b){
  // Open at the front: a sail hangs on a removable spar above the cutting table.
  for(const x of [-.61,.61])for(const z of [-.37,.36]){
    b.rod([x,0,z],[x,.95,z],.057,'wood',.047)
    b.rod([x,.06,z],[x,.11,z],.066,'tar')
  }
  for(let i=0;i<6;i++)b.box([-.54+i*.216,.12,0],[.212,.08,.90],i%2?'end':'wood',undefined,.008)
  for(const z of [-.41,.40]){
    b.rod([-.68,.92,z],[0,1.40,z],.058,'wood')
    b.rod([0,1.40,z],[.68,.92,z],.058,'wood')
    b.rod([-.66,.93,z],[.66,.93,z],.043,'end')
  }
  for(const k of [-1,1])for(let i=0;i<4;i++){
    const x=k*(.10+i*.179)
    b.box([x,1.414-Math.abs(x)*.69,0],[.239,.056,1.01],i%2?'deep':'sea',[0,0,-k*.605],.01)
  }
  b.rod([0,1.43,-.53],[0,1.43,.53],.041,'brass')
  b.hull([.415,.434].map(z=>[[-.53,.45,z],[-.10,.51,z],[.24,.86,z],[-.53,.86,z]]),'flax')
  b.rod([-.48,.52,.44],[-.18,.81,.44],.012,'clay')
  b.box([.22,.44,.07],[.61,.055,.42],'end')
  for(const x of [.01,.44])b.box([x,.30,.08],[.06,.26,.25],'wood')
  for(let i=0;i<2;i++)b.rod([-.59,.23+i*.085,-.16],[-.30,.23+i*.085,-.16],.072,'flax')
  b.rod([.60,.92,-.34],[.60,1.44,-.34],.018,'end');pennant(b,.60,1.4,-.34,.75)
}
function packMule(b){
  // Forward is +Z. Long ears, paired panniers, and the gap under the belly carry at distance.
  b.orb([0,.54,0],[.21,.235,.41],'clay')
  for(const x of [-.12,.12])for(const z of [-.24,.24]){
    const step=x*z>0?.05:-.05
    b.rod([x,.075,z+step],[x,.48,z],.043,'wood',.073)
    b.orb([x,.051,z+step+.014],[.061,.052,.071],'tar')
  }
  b.rod([0,.56,.21],[0,.88,.38],.16,'clay',.112)
  b.orb([0,.88,.46],[.125,.144,.175],'clay',[-.24,0,0])
  b.orb([0,.84,.57],[.115,.086,.091],'sand')
  for(let i=0;i<4;i++)b.orb([0,.68+i*.06,.19+i*.035],[.045,.076,.062],'rind')
  for(const k of [-1,1]){
    b.orb([k*.071,1.055,.40],[.042,.135,.039],'wood',[.13,0,-k*.22])
    b.orb([k*.107,.92,.51],[.021,.021,.026],'ink')
    b.rod([k*.117,.94,.425],[k*.100,.83,.587],.011,'deep')
  }
  b.rod([0,.62,-.33],[.035,.34,-.43],.026,'rind')
  b.orb([.035,.32,-.43],[.04,.08,.041],'ink')
  b.box([0,.779,-.035],[.39,.041,.41],'sea',undefined,.018)
  for(const k of [-1,1]){
    b.box([k*.227,.547,-.04],[.18,.24,.36],'ochre',[0,0,k*.10],.035)
    for(const z of [-.15,.075])b.box([k*.322,.55,z],[.018,.205,.026],'rind',[0,0,k*.10],.005)
    sack(b,k*.22,.63,-.045,.66)
  }
}
function cistern(b){
  b.pot([-.17,0,-.08],[[0,0],[.53,0],[.55,.10],[.52,.61],[.49,.66],[.49,.73],[.435,.73],[.43,.65],[0,.65]],'clay',12)
  b.pot([-.17,.649,-.08],[[0,0],[.427,0],[.427,.008],[0,.008]],'deep',20)
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    b.box([-.17+.49*Math.cos(a),.739,-.08+.49*Math.sin(a)],[.113,.067,.245],i%3?'sand':'end',[0,-a,0],.012)
  }
  for(const x of [-.75,.42])b.rod([x,0,-.25],[x,1.08+(x+.75)*.12,-.25],.042,'wood')
  b.rod([-.79,1.07,-.25],[.46,1.22,-.25],.04,'end')
  b.hoop([.01,1.11,-.22],.081,.021,'brass')
  b.rod([.027,1.06,-.22],[.027,.72,-.22],.009,'rind')
  jar(b,.57,0,.22,.95,'sea');jar(b,.39,0,.49,.62,'brick')
  b.box([-.15,.042,.56],[.69,.084,.27],'sand')
}
function sled(b){
  for(const k of [-1,1]){
    const x=k*.205
    const rail=[[-.61,.049],[-.43,.035],[.36,.035],[.51,.053],[.62,.12],[.66,.19]]
    for(let j=1;j<rail.length;j++)b.rod([x,rail[j-1][1],rail[j-1][0]],[x,rail[j][1],rail[j][0]],.033,'end')
    for(const z of [-.32,.24])b.rod([x,.046,z],[x,.193,z+.045],.033,'rind')
    b.rod([x,.20,-.36],[x,.54,-.52],.028,'sea')
  }
  b.rod([-.22,.54,-.52],[.22,.54,-.52],.035,'end')
  for(let i=0;i<5;i++)b.box([-.19+i*.095,.205,-.01],[.087,.055,.89],'wood',undefined,.008)
  for(const z of [-.16,.14]){
    b.pot([0,.235,z],[[0,0],[.119,0],[.143,.05],[.153,.20],[.125,.30],[0,.30]],'rind',10)
    for(const y of [.29,.46])b.hoop([0,y,z],.143,.015,'slate',[half,0,0])
    b.rod([0,.534,z],[0,.544,z],.066,'ochre')
  }
}
function pitchKiln(b){
  b.pot([0,0,-.06],[[0,0],[.52,0],[.55,.13],[.50,.54],[.42,.72],[.26,.84],[.15,.86],[0,.86]],'slate',12)
  b.pot([0,0,-.06],[[.51,.55],[.47,.68],[.37,.79],[.24,.86],[.14,.88]],'snow',12)
  for(const [x,z,s] of [[.36,.20,.12],[-.22,.33,.105],[.41,-.24,.09]]){
    b.orb([x,.586,z],[s,.085,s*.76],'snow')
  }
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5
    b.box([.515*Math.sin(a),.095,-.06+.515*Math.cos(a)],[.25,.16,.068],i%3?'slate':'rind',[0,a,0],.024)
  }
  b.pot([-.04,.83,-.09],[[.15,0],[.14,.23],[.18,.25],[.18,.30],[.11,.30],[.11,.22]],'tar',8)
  b.box([0,.24,.415],[.32,.38,.18],'wood',undefined,.042)
  b.box([0,.215,.515],[.23,.25,.03],'ink',undefined,.034)
  for(const x of [-.068,0,.068])b.rod([x,.112,.539],[x,.306,.539],.011,'brass')
  for(let i=0;i<3;i++)b.rod([.42,.075+i*.05,-.27+i*.08],[.48,.08+i*.05,.23+i*.08],.065,'end')
  b.rod([-.42,.49,.12],[-.61,.38,.26],.036,'brass')
  jar(b,-.61,0,.28,.68,'brick')
}
function canoe(b){
  const sections=[[-.78,.008,.27],[-.61,.13,.11],[-.32,.196,.04],[0,.214,.025],[.39,.18,.06],[.62,.102,.15],[.78,.008,.33]]
  b.hull(sections.map(([z,w,h])=>[[-w*.54,h,z],[w*.54,h,z],[w,h+.12,z],[w*.89,h+.148,z],[w*.51,h+.034,z],[-w*.51,h+.034,z],[-w*.89,h+.148,z],[-w,h+.12,z]]),'wood')
  for(const k of [-1,1])for(let i=1;i<sections.length;i++){
    const a=sections[i-1],c=sections[i];b.rod([k*a[1],a[2]+.13,a[0]],[k*c[1],c[2]+.13,c[0]],.023,'sea')
  }
  for(const z of [-.24,.25])b.box([0,.151,z],[.32,.041,.15],'end')
  person(b,0,.172,-.23,.69,'kelp','flax')
  b.rod([.095,.572,-.215],[.37,.055,.26],.014,'end')
  b.orb([.37,.055,.26],[.041,.083,.023],'brick',[-.72,0,.40])
  for(let i=0;i<3;i++)b.hoop([0,.193+i*.032,.25],.108,.021,'sand',[half,0,0])
}
function cordwalk(b){
  for(const x of [-.58,.58])for(const z of [-.30,.30])b.rod([x,0,z],[x,.86,z],.042,'wood')
  for(let i=0;i<8;i++)b.box([-.61+i*.174,.29,0],[.165,.059,.81],i%2?'end':'wood',undefined,.005)
  b.rod([-.56,.05,.30],[.54,.28,.30],.025,'end')
  b.rod([-.58,.91,-.33],[.58,.91,-.33],.049,'wood')
  for(let i=0;i<9;i++){
    const x=-.60+i*.15
    b.box([x,1.01,-.14],[.178,.042,.54],i%3?'kelp':'leaf',[-.35,0,0],.015)
    b.box([x,.983,.135],[.175,.04,.43],i%3?'leaf':'kelp',[.45,0,0],.016)
  }
  for(const x of [-.54,.47]){
    b.rod([x,.31,.04],[x,.70,.04],.042,'sea')
    b.rod([x,.31,.2],[x,.56,.04],.025,'end')
  }
  b.rod([-.57,.62,.04],[.55,.62,.04],.034,'end')
  for(let i=0;i<7;i++){
    const x=-.19+i*.055
    b.hoop([x,.62,.04],.106,.031,'sand',[0,half,0])
  }
  for(const x of [-.24,.20])b.rod([x-.019,.62,.04],[x+.019,.62,.04],.145,'sea')
  for(let i=0;i<3;i++)b.rod([-.39+i*.05,.33,.32],[-.33+i*.05,.40,-.21],.023,'leaf')
}
const collection=[
 ['harbour-pilot','Harbour pilot','Coast','unit',sailPilot],
 ['sail-cutters-loft','Sail-cutter’s loft','Coast','structure',sailLoft],
 ['salt-pack-mule','Salt pack mule','Ochre March','unit',packMule],
 ['draw-well','Tamarisk draw well','Ochre March','structure',cistern],
 ['pitch-sledge','Pitch sledge','White Reach','unit',sled],
 ['pitch-kiln','Snowcap pitch kiln','White Reach','structure',pitchKiln],
 ['reed-poler','Reed poler','Rainward','unit',canoe],
 ['cordwalk','Stilt cordwalk','Rainward','structure',cordwalk]
]
const index=collection.map(([id,name,region,kind,make])=>{
  const b=new Bench();make(b)
  return {id,name,region,kind,file:'models/'+id+'.glb',...exportModel(b,id,new URL(id+'.glb',out))}
})
const icons=['linen','salt','resin','coil'].map(mark=>({mark,file:'icons/'+mark+'.svg'}))
writeFileSync(new URL('./manifest.json',import.meta.url),JSON.stringify({edition:1,models:index,icons},null,2)+'\n')
console.table(index.map(({id,triangles,draws})=>({id,triangles,draws})))

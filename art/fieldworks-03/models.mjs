import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Bench,exportModel} from '../fieldworks-01/workshop.mjs'
import {waterfrontMarks} from '../../world/waterfront-marks.js'
const dir=new URL('./',import.meta.url)
for(const sub of ['models','icons'])mkdirSync(new URL(sub+'/',dir),{recursive:true})
const pole=(b,x,z,h,r=.035)=>b.rod([x,0,z],[x,h,z],r,'wood',r*.85)
function drum(b){
  b.pot([0,0,0],[[0,0],[.22,0],[.27,.05],[.265,.37],[.24,.40],[0,.40]],'brick')
  for(const y of [.04,.38])b.rod([0,y-.018,0],[0,y+.018,0],.274,'brass',.274,16)
  b.rod([0,.394,0],[0,.406,0],.25,'flax',.25,16)
  for(let i=0;i<12;i++){const p=k=>[.267*Math.cos(k*Math.PI/6),k%2?.07:.35,.267*Math.sin(k*Math.PI/6)]
    b.rod(p(i),p(i+1),.012,'flax',.012,5)}
  for(const z of [-.09,.045]){b.rod([-.19,.425,z],[.17,.443,z+.064],.013,'wood');b.orb([.18,.443,z+.066],[.028,.023,.023],'end')}
}
function standard(b){
  b.orb([0,.11,0],[.24,.11,.2],'slate');pole(b,0,0,1.12)
  b.orb([0,1.13,0],[.042,.062,.042],'brass')
  const rows=[[0,.95,.71],[.15,.99,.72],[.34,.95,.69],[.49,.98,.75]]
  for(let i=0;i<3;i++){const strip=rows.slice(i,i+2).map(([x,t,lo])=>[[x,lo,.012*Math.cos(12*x)],[x,t,.012*Math.cos(12*x)],[x,t,.035+.012*Math.cos(12*x)],[x,lo,.035+.012*Math.cos(12*x)]])
    b.hull(strip,i===1?'flax':'sea')}
  b.box([.215,.83,.05],[.08,.08,.018],'brass',[0,0,.78])
}
function shelter(b){
  for(const z of [-.37,.37]){b.rod([-.39,.015,z],[0,.69,z],.029,'wood');b.rod([.39,.015,z],[0,.69,z],.029,'wood')}
  for(const sign of [-1,1])b.box([sign*.20,.34,0],[.77,.036,.84],sign>0?'flax':'mint',[0,0,-sign*1.02])
  b.rod([0,.68,-.47],[0,.68,.47],.032,'end')
  b.orb([.03,.077,.19],[.245,.077,.11],'brick')
}
function coracle(b){
  const rows=[[-.49,.09],[-.34,.30],[0,.36],[.34,.29],[.49,.09]]
  b.hull(rows.map(([z,w])=>[[-w,.20,z],[-w*.84,.057,z],[-w*.4,0,z],[w*.4,0,z],[w*.84,.057,z],[w,.20,z],[w*.82,.19,z],[w*.6,.092,z],[-w*.6,.092,z],[-w*.82,.19,z]]),'end')
  b.box([0,.17,.06],[.57,.035,.104],'wood')
  b.rod([-.24,.24,.39],[.27,.205,-.40],.017,'rind')
  b.orb([.265,.202,-.4],[.057,.02,.12],'sea',[0,-.55,0])
}
function buoy(b){
  b.pot([0,0,0],[[0,0],[.16,0],[.235,.10],[.205,.18],[.074,.27],[0,.27]],'sea')
  b.rod([0,.21,0],[0,.75,0],.026,'flax')
  b.box([.125,.69,0],[.23,.13,.024],'brick',[0,0,.09]);b.orb([0,.78,0],[.037,.037,.037],'brass')
  b.hoop([0,.29,.048],.043,.012,'brass')
}
function capstan(b){
  b.pot([0,0,0],[[0,0],[.25,0],[.26,.04],[.17,.10],[.12,.27],[.21,.31],[.22,.37],[0,.37]],'wood')
  for(const y of [.13,.17,.21])b.hoop([0,y,0],.15,.021,'flax',[Math.PI/2,0,0])
  for(const a of [.25,1.82])b.rod([-.38*Math.cos(a),.34,-.38*Math.sin(a)],[.38*Math.cos(a),.34,.38*Math.sin(a)],.025,'end')
  b.orb([0,.38,0],[.053,.027,.053],'brass')
}
function skep(b){
  b.pot([0,0,0],[[0,0],[.27,0],[.29,.05],[.26,.25],[.19,.39],[.09,.46],[0,.47]],'ochre')
  for(const [y,r] of [[.07,.29],[.14,.281],[.21,.273],[.28,.251],[.35,.214],[.41,.157]])b.hoop([0,y,0],r,.024,'end',[Math.PI/2,0,0])
  b.orb([0,.068,.276],[.065,.063,.022],'tar')
}
function orchard(b){
  for(const x of [-.46,.46])pole(b,x,0,.86)
  for(const y of [.32,.60])b.rod([-.46,y,0],[.46,y,0],.016,'end')
  b.rod([0,0,.07],[.025,.73,.06],.047,'rind',.024)
  for(const [x,y,r] of [[-.3,.43,.16],[-.14,.51,.17],[.17,.57,.18],[.32,.67,.145],[-.12,.73,.15]]){
    b.rod([0,y-.19,.06],[x,y,.07],.021,'rind',.012)
    b.orb([x,y,.07],[r,r*.82,.11],x>0?'kelp':'leaf')
    b.orb([x+.045,y-.042,.167],[.044,.05,.042],'brick')
  }
}
function stook(b){
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,c=Math.cos(a),s=Math.sin(a)
    b.rod([.215*c,.018,.215*s],[.055*c,.31,.055*s],.048,'ochre',.028)
    b.rod([.055*c,.31,.055*s],[.115*c,.54+.04*c,.115*s],.028,'end',.018)
    b.orb([.12*c,.56+.04*c,.12*s],[.042,.091,.039],'flax',[.22*s,0,-.22*c])
  }
  b.hoop([0,.31,0],.086,.026,'sea',[Math.PI/2,0,0])
}
function scales(b){
  b.box([0,.034,0],[.34,.068,.22],'rind')
  b.rod([0,.05,0],[0,.66,0],.044,'wood',.03)
  b.rod([-.31,.55,0],[.31,.64,0],.024,'brass')
  b.orb([0,.625,0],[.05,.05,.05],'brass')
  for(const sign of [-1,1]){const x=sign*.28,h=.33+.04*sign
    for(const [dx,z] of [[-.105,.035],[.105,.035],[0,-.105]])b.rod([x,h+.24,0],[x+dx,h,z],.009,'tar',.009,5)
    b.pot([x,h-.053,0],[[0,0],[.07,.01],[.126,.06],[.116,.067],[.06,.023],[0,.015]],'ochre')
  }
}
function bolts(b){
  for(const x of [-.33,.33])for(const z of [-.19,.19])pole(b,x,z,.32)
  b.box([0,.31,0],[.82,.07,.50],'wood')
  for(const [z,y,mat] of [[-.105,.452,'sea'],[.108,.445,'brick'],[-.01,.602,'mint']]){
    b.rod([-.25,y,z],[.245,y,z],.1,mat,.1,12);b.rod([.246,y,z],[.26,y,z],.033,'end')
  }
  b.box([-.125,.335,.224],[.24,.045,.18],'flax',[.4,0,0])
}
function chest(b){
  b.box([0,.17,0],[.58,.34,.38],'wood',[],.03)
  b.hull([-.29,.29].map(x=>[[x,.32,-.19],[x,.42,-.16],[x,.48,-.07],[x,.48,.07],[x,.42,.16],[x,.32,.19]]),'sea')
  for(const x of [-.195,.195]){b.box([x,.21,.193],[.046,.27,.015],'brass');b.box([x,.479,0],[.047,.016,.16],'brass')}
  b.box([0,.32,.195],[.103,.096,.039],'ochre');b.orb([0,.32,.219],[.014,.023,.008],'tar')
}
// The four figures share a head scale; their stance, load and outline encode their occupations.
function worker(b,coat,lean=0){
  for(const side of [-1,1]){
    const x=side*.079,z=side*.043
    b.orb([x,.05,z+.035],[.067,.05,.097],'rind')
    b.rod([x,.071,z],[side*.062,.30,0],.052,'ink',.065)
  }
  b.pot([lean,0,0],[[0,.24],[.134,.24],[.115,.37],[.142,.44],[.087,.495],[0,.495]],coat)
  b.orb([lean,.566,.014],[.096,.104,.092],'skin')
  b.orb([lean,.55,.101],[.031,.029,.027],'skin')
  for(const x of [-.043,.043])b.orb([lean+x,.582,.093],[.012,.012,.009],'tar')
}
function caller(b){
  worker(b,'deep');b.orb([0,.642,0],[.119,.088,.111],'slate')
  b.rod([0,.62,0],[0,.641,0],.128,'brass')
  b.rod([-.123,.43,0],[-.13,.32,.094],.05,'sea')
  b.orb([-.13,.306,.1],[.039,.04,.04],'skin')
  b.rod([.11,.43,0],[.15,.49,.1],.048,'sea')
  b.rod([.015,.537,.112],[.11,.493,.185],.022,'brass',.036)
  b.rod([.11,.493,.185],[.25,.55,.21],.036,'ochre',.064)
  b.rod([.25,.55,.21],[.33,.64,.21],.064,'brass',.10)
  b.rod([.33,.64,.21],[.336,.646,.21],.086,'rind')
}
function steerer(b){
  worker(b,'brick',-.025);b.orb([-.025,.636,-.012],[.119,.075,.119],'sea')
  b.box([-.03,.47,.103],[.16,.082,.038],'flax',[0,0,-.18])
  b.rod([-.15,.44,0],[-.21,.34,.10],.046,'brick')
  b.rod([.09,.43,0],[.135,.54,.12],.048,'brick')
  b.orb([.132,.56,.135],[.047,.046,.04],'skin')
  b.orb([-.15,.31,.14],[.048,.043,.04],'skin')
  b.rod([-.24,.19,.14],[.29,.76,.14],.022,'end')
  b.orb([-.277,.15,.14],[.072,.163,.026],'sea',[0,0,-.69])
}
function picker(b){
  worker(b,'kelp');b.orb([0,.632,0],[.146,.033,.142],'ochre')
  b.pot([0,0,0],[[.088,.636],[.083,.703],[.045,.724],[0,.724]],'end')
  b.rod([-.13,.44,0],[-.18,.56,.085],.047,'kelp')
  b.rod([-.18,.56,.085],[-.23,.71,.12],.036,'skin')
  b.orb([-.25,.755,.127],[.061,.058,.055],'brick');b.orb([-.274,.81,.12],[.036,.022,.021],'leaf')
  b.rod([.12,.43,0],[.175,.34,.075],.048,'kelp')
  b.pot([.167,.19,.095],[[0,0],[.08,0],[.124,.157],[.112,.167],[.078,.03],[0,.03]],'end')
  for(const x of [.12,.19])b.orb([x,.349,.10],[.047,.049,.042],'brick')
}
function hawker(b){
  worker(b,'ochre');b.orb([0,.642,0],[.116,.073,.116],'flax')
  b.rod([0,.628,0],[0,.647,0],.116,'brick')
  b.rod([-.34,.51,-.035],[.34,.56,-.035],.027,'wood')
  for(const side of [-1,1]){
    const x=side*.295,y=.12+side*.023
    b.rod([x,y+.21,-.035],[x,.535+side*.022,-.035],.011,'flax')
    b.pot([x,y,-.035],[[0,0],[.055,0],[.094,.07],[.09,.133],[.043,.164],[.048,.197],[.034,.20],[.031,.18]],side>0?'sea':'brick')
    b.rod([side*.12,.44,0],[side*.152,.50,.045],.044,'ochre')
  }
}
const objects=[
 ['watch-horn','Coast','unit',caller],['ferry-steerer','Rainward','unit',steerer],
 ['fruit-picker','Ochre March','unit',picker],['jar-hawker','Ochre March','unit',hawker],
 ['muster-drum','Coast','prop',drum],['hill-standard','Coast','prop',standard],['picket-shelter','White Reach','structure',shelter],
 ['reed-coracle','Rainward','vehicle',coracle],['spar-buoy','Coast','prop',buoy],['quay-capstan','Coast','structure',capstan],
 ['straw-skep','Coast','structure',skep],['orchard-espalier','Ochre March','structure',orchard],['grain-stook','Coast','prop',stook],
 ['beam-scales','Ochre March','prop',scales],['cloth-bolt-stall','Rainward','structure',bolts],['toll-chest','White Reach','prop',chest]]
const hash=url=>createHash('sha256').update(readFileSync(url)).digest('hex')
const primaryPacks={Military:'land-military',Naval:'naval-harbors',Farming:'farming-husbandry',Commerce:'commerce-markets'}
const uses={
  'watch-horn':['watch','signals','civic'], 'muster-drum':['assembly','signals','culture'],
  'hill-standard':['banner','border','frontier'], 'picket-shelter':['outpost','camp','shelter'],
  'ferry-steerer':['river','crew','transport'], 'reed-coracle':['river','ferry','transport'],
  'spar-buoy':['channel','navigation','weather'], 'quay-capstan':['berth','mooring','engineering'],
  'fruit-picker':['orchard','harvest','labor'], 'straw-skep':['apiary','pollination','ecology'],
  'orchard-espalier':['orchard','trellis','cultivation'], 'grain-stook':['field','harvest','drying'],
  'jar-hawker':['peddler','pottery','transport'], 'beam-scales':['weighing','market','valuation'],
  'cloth-bolt-stall':['textiles','draper','craft'], 'toll-chest':['toll','crossing','civic']
}
const models=objects.map(([id,region,kind,make])=>{
  const {name,group:category,art}=waterfrontMarks[id]
  const b=new Bench();make(b)
  for(const part of b.parts.values()){
    let bottom=Infinity
    for(let i=1;i<part.position.length;i+=3)bottom=Math.min(bottom,part.position[i])
    for(let i=1;i<part.position.length;i+=3)part.position[i]-=bottom
  }
  const file='models/'+id+'.glb',iconFile='icons/'+id+'.svg'
  const stats=exportModel(b,id,new URL(file,dir))
  writeFileSync(new URL(iconFile,dir),'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#453e35" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><title>'+name+'</title>'+art+'</svg>\n')
  return {id,name,primaryPack:primaryPacks[category],category,region,kind,icon:id,file,iconFile,version:1,tags:[category,region,kind,...uses[id]],placement:'Developer board specimen',playerUse:id==='beam-scales'?'Market inspection control (icon)':'Available for item icon selection',footprint:1,variants:[],...stats,bytes:readFileSync(new URL(file,dir)).length,sha256:hash(new URL(file,dir)),iconSha256:hash(new URL(iconFile,dir))}
})
writeFileSync(new URL('manifest.json',dir),JSON.stringify({collection:'fieldworks-03',source:'art/fieldworks-03/models.mjs',iconSource:'world/waterfront-marks.js',provenance:'Original Crownreach geometry and marks. All rights reserved by the project owner.',models},null,2)+'\n')

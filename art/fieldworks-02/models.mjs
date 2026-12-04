import {mkdirSync, writeFileSync} from 'node:fs'
import {Bench, exportModel} from '../fieldworks-01/workshop.mjs'
const out=new URL('./models/',import.meta.url)
mkdirSync(out,{recursive:true})
const quarter=Math.PI/2
function boots(b){
  for(const side of [-1,1]){
    b.rod([side*.083,.06,side*.028],[side*.062,.31,0],.06,'ink',.071)
    b.orb([side*.084,.05,.043+side*.028],[.068,.05,.108],'rind')
  }
}
function head(b){
  b.orb([0,.57,.012],[.098,.116,.098],'skin')
  b.orb([0,.56,.104],[.028,.031,.025],'skin')
  for(const x of [-.042,.042]) b.orb([x,.594,.1],[.013,.012,.009],'ink')
}
function quayWard(b){
  boots(b);head(b)
  b.pot([0,0,0],[[0,.23],[.153,.23],[.138,.38],[.157,.45],[.105,.50],[0,.50]],'sea')
  b.rod([0,.33,0],[0,.355,0],.148,'rind')
  b.orb([0,.652,0],[.124,.09,.115],'slate')
  b.rod([0,.626,0],[0,.643,0],.142,'brass',.132)
  b.rod([-.13,.444,0],[-.17,.34,.073],.051,'deep')
  b.rod([.13,.44,0],[.20,.39,.09],.053,'deep')
  b.rod([.20,.39,.09],[.222,.45,.132],.042,'skin')
  b.rod([.226,.015,.132],[.226,.88,.132],.019,'wood')
  b.orb([.226,.89,.132],[.032,.031,.032],'brass')
  b.orb([-.13,.345,.136],[.14,.176,.040],'brick')
  b.orb([-.13,.345,.172],[.058,.06,.026],'brass')
}
function iceSurvey(b){
  boots(b)
  b.pot([0,0,0],[[0,.21],[.167,.21],[.151,.36],[.158,.44],[.116,.51],[0,.51]],'ochre')
  b.orb([0,.573,-.053],[.128,.145,.113],'flax');head(b)
  b.box([0,.38,-.13],[.18,.21,.098],'rind')
  b.rod([-.12,.45,0],[-.21,.375,.108],.05,'ochre')
  b.rod([.12,.45,0],[.21,.423,.11],.05,'ochre')
  for(const side of [-1,1]){
    const x=side*.198
    b.rod([x,.018,.17],[x,.58,.115],.014,'rind')
    b.rod([x,.06,.166],[x,.073,.166],.048,'brass')
    b.orb([x,.4,.116],[.04,.045,.039],'deep')
    b.orb([side*.085,.024,.063],[.088,.021,.196],'wood')
  }
}
function ferryTower(b){
  for(const x of [-.33,.33])for(const z of [-.27,.27]){
    b.box([x,.09,z],[.21,.18,.20],'slate')
    b.rod([x,.14,z],[x*.74,.94,z*.74],.061,'wood')
  }
  for(const z of [-.28,.28]){
    b.rod([-.32,.20,z],[.25,.79,z*.75],.031,'end')
    b.rod([.32,.20,z],[-.25,.79,z*.75],.031,'end')
  }
  b.box([0,.93,0],[.81,.09,.64],'rind')
  for(const x of [-.27,.27])b.rod([x,.95,0],[x,1.29,0],.046,'wood')
  b.rod([-.30,1.23,0],[.30,1.23,0],.035,'brass')
  b.pot([0,0,0],[[.143,1],[.147,1.025],[.091,1.08],[.072,1.17],[.044,1.19],[0,1.19]],'brass')
  for(const x of [-.18,.18])b.box([x,1.33,0],[.47,.055,.77],'sea',[0,0,-Math.sign(x)*.36])
}
function potter(b){
  b.pot([0,0,0],[[0,0],[.41,0],[.47,.14],[.42,.36],[.29,.51],[.19,.56],[.17,.75],[.206,.77],[.206,.81],[.13,.81],[.13,.73]],'brick')
  b.box([.015,.14,.443],[.27,.24,.07],'tar')
  for(const x of [-.145,.145]) b.box([x,.125,.425],[.064,.25,.088],'sand')
  b.box([0,.257,.43],[.34,.065,.095],'sand')
  for(const [x,z,h] of [[-.51,.19,.34],[-.38,.40,.22],[.37,.36,.21]]){
    b.pot([x,0,z],[[0,0],[.08,0],[.13,h*.35],[.115,h*.73],[.065,h*.80],[.082,h],[.056,h],[.05,h*.86]],'clay')
  }
}
function tideStaff(b){
  b.orb([0,.10,0],[.21,.1,.17],'slate')
  b.box([0,.53,0],[.073,.96,.069],'end')
  for(let k=0;k<4;k++)b.box([.013,.24+k*.16,.038],[k%2?.052:.081,.035,.011],'tar')
  b.rod([-.13,.8,0],[.13,.8,0],.025,'wood')
  b.orb([0,1.02,0],[.07,.072,.07],'brick')
  b.rod([-.15,0,.11],[-.06,.39,.026],.022,'wood')
}
function travertine(b){
  for(const [x,z,r,h] of [[-.24,-.08,.31,.13],[.12,-.02,.35,.19],[.03,.21,.24,.09]]){
    b.pot([x,0,z],[[0,0],[r,0],[r*.94,h*.48],[r*.80,h*.56],[r*.76,h],[r*.56,h],[r*.52,h*.68],[0,h*.68]],'sand',9)
    b.rod([x,h*.66,z],[x,h*.705,z],r*.55,'mint',r*.55,9)
  }
  for(const k of [-1,0,1])b.rod([-.33,.04,.22],[-.33+k*.065,.24-Math.abs(k)*.043,.225],.017,'kelp',.004)
}
const rows=[
  ['quay-ward','Quay ward','Coast','unit','watch',quayWard],
  ['ice-surveyor','Ice surveyor','White Reach','unit','sound',iceSurvey],
  ['ferry-belfry','Ferry belfry','Coast','structure','beacon',ferryTower],
  ['clay-bottle-kiln','Bottle kiln','Ochre March','structure','kiln',potter],
  ['sill-tide-staff','Sill tide staff','Rainward','scenery','gauge',tideStaff],
  ['spring-terraces','Spring terraces','Ochre March','scenery','waystone',travertine]
]
const models=rows.map(([id,name,region,kind,icon,make])=>{
  const b=new Bench();make(b)
  return {id,name,region,kind,icon,file:'models/'+id+'.glb',...exportModel(b,id,new URL(id+'.glb',out))}
})
writeFileSync(new URL('manifest.json',import.meta.url),JSON.stringify({edition:2,models},null,2)+'\n')

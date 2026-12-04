import * as T from '/three.module.min.js'
import {ochre,reedbankWard,hasTimberYard,rowanBay} from '/regional-catalog.js'
import {greatSites as sites} from '/geography.js'

export const seatInks=['#bf5343','#4c87a1','#deae50','#699d80','#9373a3','#627eba']
const tau=Math.PI*2
function noise(n){const x=Math.sin(n*123.73+5.81)*45728.31;return x-Math.floor(x)}
// Board dimensions are independent of model units. Keep the simulation's row/col untouched.
export const hexRadius=2
const columnPitch=Math.sqrt(3)*hexRadius,rowPitch=1.5*hexRadius
function gridPoint(col,row){return {x:(col+Math.abs(row%2)/2-10.5)*columnPitch,z:(row-6.5)*rowPitch}}
export function gridCell(x,z){
  const row=Math.round(z/rowPitch+6.5)
  return {row,col:Math.round(x/columnPitch+10.5-Math.abs(row%2)/2)}
}
const colors=new Map()
// Daylight grade. Every authored tint in every region passes through here
// once, so the whole board shares one clear-noon palette: fuller mid-tones and
// fresh meadow greens in place of olive. Light tints (snow, plaster, sailcloth)
// keep their authored colour, and greys have almost no saturation to scale.
const band=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
function daylight(c){
  const k=c.getHSL({},T.SRGBColorSpace),deg=k.h*360
  const leaf=band(50,68,deg)*(1-band(140,172,deg))
  const hue=deg+11*band(52,66,deg)*(1-band(78,96,deg))
  const s=Math.min(.9,k.s*(1+(.2+.34*leaf)*(1-band(.76,.9,k.l))))
  const l=Math.min(.97,k.l+(.022+.02*leaf)*(1-k.l)*Math.min(1,k.s*5))
  return c.setHSL(hue/360,s,l,T.SRGBColorSpace)
}
function pigment(value){if(!colors.has(value))colors.set(value,daylight(new T.Color(value)));return colors.get(value)}
const color=(s,f)=>pigment(s).clone().multiplyScalar(f)
export const geography=sites.map((s,i)=>({...gridPoint(s.col,s.row),y:[.32,.73,.52,.36,.44,.49,.35][s.kind]+noise(i+2)*.12}))
const shores=new Map()
const cornerKey=(x,z)=>Math.round(x*1000)+','+Math.round(z*1000)
const corner=(p,j,r=hexRadius)=>[p.x+Math.sin(j*tau/6)*r,p.z+Math.cos(j*tau/6)*r]
for(const s of sites)for(let j=0;j<6;j++){const [x,z]=corner(geography[s.id],j),k=cornerKey(x,z);if(!shores.has(k))shores.set(k,[]);shores.get(k).push(s.id)}

const paintedMaterial=()=>new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide})

// Each triangle carries its source hex, including roof, tree and cliff faces.
class Surface{
  positions=[];colors=[];tiles=[];id=-1
  tri(a,b,c,tint){
    this.positions.push(...a,...b,...c)
    const col=typeof tint==='string'?pigment(tint):tint
    for(let i=0;i<3;i++)this.colors.push(col.r,col.g,col.b)
    this.tiles.push(this.id)
  }
  quad(a,b,c,d,t){this.tri(a,b,c,t);this.tri(a,c,d,t)}
  mesh(material=paintedMaterial()){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.positions,3))
    g.setAttribute('color',new T.Float32BufferAttribute(this.colors,3))
    g.computeVertexNormals()
    const m=new T.Mesh(g,material)
    m.userData.tiles=this.tiles;m.castShadow=true;m.receiveShadow=true
    return m
  }
}
// Rings are useful for cut stone, bell towers, trees, spars and carved hulls.
function rings(b,x,y,z,levels,n,col,rot=0,irregular=0,seed=0){
  let old
  for(let j=0;j<levels.length;j++){
    const [rx,h,rz=rx,dx=0,dz=0,tint=col]=levels[j]
    const ring=Array.from({length:n},(_,i)=>{
      const a=rot+i*tau/n,v=1+irregular*(noise(seed+i)-.5)
      return [x+dx+Math.cos(a)*rx*v,y+h,z+dz+Math.sin(a)*rz*v]
    })
    if(old)for(let i=0;i<n;i++){const k=(i+1)%n;b.quad(old[i],ring[i],ring[k],old[k],color(tint,.94+.1*noise(seed+i+j)))}
    if(j===levels.length-1 && rx>0)for(let i=0;i<n;i++)b.tri(ring[(i+1)%n],ring[i],[x+dx,y+h,z+dz],tint)
    old=ring
  }
}
function beam(b,a,c,r,col){
  const p=new T.Vector3(...a),q=new T.Vector3(...c),d=q.clone().sub(p).normalize()
  const n=d.clone().cross(Math.abs(d.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize().multiplyScalar(r)
  const m=d.clone().cross(n).normalize().multiplyScalar(r)
  const point=(v,i)=>v.clone().addScaledVector(n,Math.cos(i*tau/4)).addScaledVector(m,Math.sin(i*tau/4)).toArray()
  for(let i=0;i<4;i++)b.quad(point(p,i),point(q,i),point(q,i+1),point(p,i+1),col)
}
function home(b,x,y,z,size,rot,roof,wall='#f0d7a4'){
  const pt=(u,h,v)=>[x+size*(u*Math.cos(rot)-v*Math.sin(rot)),y+h*size,z+size*(u*Math.sin(rot)+v*Math.cos(rot))]
  const w=.52,d=.39,h=.8
  for(const [a,c] of [[[-w,-d],[w,-d]],[[w,-d],[w,d]],[[w,d],[-w,d]],[[-w,d],[-w,-d]]])
    b.quad(pt(...[a[0],0,a[1]]),pt(a[0],h,a[1]),pt(c[0],h,c[1]),pt(c[0],0,c[1]),wall)
  // Bright plaster reveals and a recessed wooden threshold are visible at close zoom.
  b.quad(pt(-.098,0,d+.009),pt(.098,0,d+.009),pt(.098,.46,d+.009),pt(-.098,.46,d+.009),'#976748')
  for(const side of [-1,1]){
    b.quad(pt(-w-.09,h,side*(d+.09)),pt(w+.09,h,side*(d+.09)),pt(w+.09,1.19,0),pt(-w-.09,1.19,0),roof)
    b.tri(pt(side*w,h,d),pt(side*w,h,-d),pt(side*w,1.17,0),wall)
    for(const arm of [-.26,.26])b.quad(pt(arm-.066,.32,side*(d+.012)),pt(arm+.066,.32,side*(d+.012)),pt(arm+.066,.57,side*(d+.012)),pt(arm-.066,.57,side*(d+.012)),'#385359')
  }
}
function pine(b,x,y,z,h,seed){
  rings(b,x,y,z,[[h*.037,0],[h*.031,h*.38]],5,'#745843')
  const palette=['#376e57','#478562','#639262','#74a56d']
  for(let i=0;i<3;i++){const yy=h*(.17+.22*i),r=h*(.26-.05*i)
    rings(b,x,y+yy,z,[[r,0],[r*.74,h*.15],[0,h*(.45-.052*i)]],6,palette[(seed+i)%4],seed+.35*i,.2,seed)}
}
function orchard(b,x,y,z,h,seed){
  rings(b,x,y,z,[[.025,0],[.021,h*.6]],5,'#806141')
  const paint=['#9db457','#92ae58','#9dba67','#d3ae5b'][seed%4]
  for(let i=0;i<3;i++){
    const t=seed*.7+i*2.1,r=i===0?.33:.23
    const u=x+(i?Math.cos(t)*h*.20:0),v=z+(i?Math.sin(t)*h*.17:0)
    const base=y+h*(i===0?.43:.36)
    rings(b,u,base,v,[[h*.09,0],[h*r,h*.14],[h*r*.92,h*.32],[h*.12,h*.46],[0,h*.48]],7,paint,t,.09,seed+i)
  }
}
function field(b,x,y,z,i){
  for(let n=-2;n<=2;n++){
    const u=x+n*.105,col=n%2?'#daba67':'#b9ac65'
    b.quad([u-.033,y+.025,z-.26],[u-.033,y+.031,z+.23],[u+.033,y+.031,z+.23],[u+.033,y+.025,z-.26],col)
    for(let m=0;m<3;m++)beam(b,[u,y+.03,z-.16+m*.14],[u+.018,y+.094,z-.16+m*.14],.011,'#cfb269')
  }
  home(b,x+.33,y,z-.1,.22,i,'#aa6347')
}
function beacon(b,x,y,z,h){
  const r=.17*h
  rings(b,x,y,z,[[r*1.35,0],[r*1.32,.13*h],[r,.16*h],[r*.72,.49*h],[r*.65,.68*h,undefined,0,0,'#a65d43'],[r*.6,.88*h],[r*.96,.91*h]],8,'#ebdfbb')
  rings(b,x,y+h*.90,z,[[r*.95,0],[r*.95,.045*h],[r*.72,.05*h],[r*.72,.19*h,undefined,0,0,'#ffda80'],[r*1.08,.2*h],[0,.34*h]],8,'#395c59')
  for(let i=0;i<4;i++){const a=i*tau/4;beam(b,[x+r*.65*Math.cos(a),y+.95*h,z+r*.65*Math.sin(a)],[x+r*.65*Math.cos(a),y+1.09*h,z+r*.65*Math.sin(a)],.012,'#4c5a50')}
}
function stoneWall(b,x,y,z,scale){
  const r=.34*scale
  rings(b,x,y,z,[[r,0],[r,.16*scale],[r*1.05,.18*scale],[r,.21*scale]],8,'#c8b48e',Math.PI/8)
  for(let j=0;j<14;j++){const a=j*tau/14
    rings(b,x+Math.cos(a)*r,y+.19*scale,z+Math.sin(a)*r,[[.036*scale,0],[.036*scale,.064*scale]],4,'#e7d5aa',a)
  }
}
function slit(b,x,y,z,dx,dz,w,h,tint){
  const a=[x-dx*w,y,z-dz*w],c=[x+dx*w,y,z+dz*w]
  b.quad(a,c,[c[0],y+h,c[2]],[a[0],y+h,a[2]],tint)
  b.tri([a[0],y+h,a[2]],[c[0],y+h,c[2]],[x,y+h*1.23,z],tint)
}
function longgrass(b,x,y,z,salt){
  const palette=['#acc283','#909e60','#d3bb7a','#76955f']
  for(let j=0;j<9;j++){
    const a=noise(salt+j*3)*tau,d=noise(salt+j*17)*.52
    const u=x+Math.sin(a)*d,v=z+Math.cos(a)*d,t=.035+noise(salt*j+2)*.044
    for(let k=0;k<3;k++)b.tri([u+k*.021-.010,y+.009,v],[u+k*.021+.010,y+.009,v],[u+.012+k*.025,y+t,v-.014],palette[(salt+j)%4])
  }
}
function inlet(b,x,y,z,id,j,a,c){
  const t=.25+noise(id*5+j)*.45,u=a[0]*(1-t)+c[0]*t,v=a[2]*(1-t)+c[2]*t
  const dx=u-x,dz=v-z
  for(let n=0;n<3;n++){
    const f=1.15+noise(id*j+7*n)*.27,xx=x+dx*f+n*.04,zz=z+dz*f-n*.055
    const size=.046+.065*noise(id+j+n)
    rings(b,xx,-.015,zz,[[size,0,size*.7],[size*.75,size*.59,size*.58],[.012,size*.87,.014]],5,'#8f9b8b',j,.3,n)
  }
}
function tower(b,x,y,z,scale){
  rings(b,x,y,z,[[.21*scale,0],[.21*scale,.09*scale],[.169*scale,.13*scale],[.153*scale,.47*scale],[.177*scale,.49*scale],[.17*scale,.52*scale],[.16*scale,.57*scale],[.2*scale,.59*scale],[.2*scale,.64*scale],[.155*scale,.69*scale,undefined,0,0,'#426f6a'],[.105*scale,.82*scale,undefined,0,0,'#568e7a'],[.025*scale,.96*scale,undefined,0,0,'#5a9889']],8,'#efdbb4',.16)
  for(let i=0;i<8;i++){const a=(i+.5)*tau/8+.16
    slit(b,x+Math.cos(a)*.154*scale,y+.33*scale,z+Math.sin(a)*.154*scale,-Math.sin(a),Math.cos(a),.019*scale,.090*scale,'#425a54')
  }
  beam(b,[x,y+.93*scale,z],[x,y+1.12*scale,z],.01*scale,'#b69555')
  b.tri([x,y+1.11*scale,z],[x+.14*scale,y+1.07*scale,z+.015],[x,y+1.02*scale,z],'#b35a40')
}
function pier(b,x,y,z,dx,dz){
  const len=Math.hypot(dx,dz),a=dx/len,c=dz/len
  for(let i=0;i<6;i++){
    const u=x+a*i*.074,v=z+c*i*.074
    beam(b,[u-c*.105,y,v+a*.105],[u+c*.105,y,v-a*.105],.04,i%2?'#a77b4f':'#bd8d58')
    if(i%3===0)for(const side of [-1,1])beam(b,[u-c*.1*side,-.08,v+a*.1*side],[u-c*.1*side,y+.055,v+a*.1*side],.024,'#64503d')
  }
}
function marketHall(b,x,y,z,id){
  home(b,x,y,z,.48,.08,'#987750')
  for(let i=0;i<4;i++){
    const u=x-.31+i*.15,cloth=i%2?'#e7cb90':'#a45742'
    b.quad([u,y+.26,z+.16],[u+.15,y+.26,z+.16],[u+.15,y+.16,z+.34],[u,y+.16,z+.34],cloth)
    beam(b,[u,y,z+.34],[u,y+.17,z+.34],.009,'#76654a')
  }
  for(let i=0;i<4;i++)rings(b,x+.21+i%2*.09,y,z+.31+Math.floor(i/2)*.08,[[.042,0],[.053,.04],[.041,.10]],7,'#997a4b',id)
}
function saltHouse(b,x,y,z){
  home(b,x,y,z,.43,-.17,'#bd825e');home(b,x+.20,y,z-.1,.29,-.17,'#a96b50')
  rings(b,x-.29,y,z-.07,[[.12,0],[.096,.40],[.14,.42],[0,.59]],8,'#d9c693')
  for(let j=0;j<4;j++){const a=j*tau/4+.42
    const pt=(r,wide)=>[x-.29+r*Math.cos(a)-wide*Math.sin(a),y+.36+r*Math.sin(a)+wide*Math.cos(a),z+.053]
    b.quad(pt(.04,0),pt(.28,0),pt(.28,.068),pt(.13,.052),'#d6b883')
  }
}
function harbour(b,s,p){
  const {x,y,z}=p,id=s.id,port=s.port
  if(port===0||port===3){
    stoneWall(b,x,y,z-.10,1.05);tower(b,x-.14,y+.17,z-.14,1.1);tower(b,x+.21,y+.15,z-.14,.70)
    home(b,x+.025,y+.18,z-.12,.34,.1,'#497e74')
  }else if(port===1||port===6||port===9){
    marketHall(b,x,y,z,id);if(port===1)tower(b,x+.25,y,z-.2,.62)
  }else if(port===4||port===7||port===10){
    saltHouse(b,x,y,z)
    for(let j=0;j<5;j++)beam(b,[x+.21,y+.04+.025*(j%2),z+.20+j*.045],[x+.48,y+.04+.025*(j%2),z+.20+j*.045],.032,'#a88662')
  }else{
    beacon(b,x-.13,y,z-.10,port===11?.80:1.04)
    home(b,x+.13,y,z-.07,.28,-.6,'#5b7972')
  }
}
const land=['#aebe74','#a1a58a','#afbd83','#b7ba83','#a4bb76','#7ea474','#c1b56b']
// The Tern headland is a worked estuary: sandy headrigs, willow margins and a cart track.
// Tint samples use world coordinates, so the brushwork continues across parcel and chunk edges.
const gardens=sites.find(s=>s.name==='Tern Spice Gardens')
const fold=gardens&&geography[gardens.id]
const headland=fold?sites.filter(s=>Math.hypot(geography[s.id].x-fold.x,geography[s.id].z-fold.z)<5.4*hexRadius):[]
const inHeadland=new Set(headland.filter(s=>Math.hypot(geography[s.id].x-fold.x,geography[s.id].z-fold.z)<3.9*hexRadius).map(s=>s.id))
const localSoils=['#b9b781','#969f7d','#b5b88b','#b6ad78','#a8b378','#7e9564','#c3a465']
const mixPoint=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const smooth=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
function groundWash(pos,base){
  const [x,y,z]=pos,dx=x-fold.x,dz=z-fold.z
  const weight=1-smooth(2.15,3.65,Math.hypot(dx,dz)/hexRadius)
  if(!weight)return base
  const wx=x+.15*Math.sin(z*3.7+x),wz=z+.12*Math.cos(x*3-z*1.7)
  const wash=new T.Color(0,0,0)
  let sum=0
  for(const s of headland){
    const p=geography[s.id],d=Math.hypot(wx-p.x,wz-p.z)/hexRadius
    if(d>=1.8)continue
    const w=(1-d/1.8)**2,ink=pigment(localSoils[s.kind])
    wash.r+=w*ink.r;wash.g+=w*ink.g;wash.b+=w*ink.b;sum+=w
  }
  if(!sum)return base
  wash.multiplyScalar(1/sum)
  const brush=Math.sin(5*dx+2*dz+.9*Math.sin(3*dz))*.5+Math.sin(2*dx-4*dz)*.5
  wash.lerp(pigment('#d7c98b'),.23*smooth(-.15,.75,brush))
  wash.lerp(pigment('#81996b'),.22*smooth(.05,.86,-brush))
  wash.lerp(pigment('#d3bf92'),.85*(1-smooth(.16,.35,y+.022*brush)))
  return base.clone().lerp(wash,weight)
}
// Paint the salt district across the two holdings in world space. The bank,
// wagon road and loft keep their surveyed heights and tile ownership.
function reedbankGround(){
  const farm=geography[reedbankWard.estate],quay=geography[reedbankWard.quay]
  if(!farm||!quay||sites[reedbankWard.estate].name!=='Amber Dye Gardens')return null
  const dx=farm.x-quay.x,dz=farm.z-quay.z,length=Math.hypot(dx,dz)
  function distance(x,z){
    const along=Math.max(0,Math.min(length,((x-quay.x)*dx+(z-quay.z)*dz)/length))
    return Math.hypot(x-quay.x-along*dx/length,z-quay.z-along*dz/length)
  }
  const fields=new Set(sites.filter(s=>distance(geography[s.id].x,geography[s.id].z)<hexRadius*2.25).map(s=>s.id))
  function wash([x,y,z],base){
    const strength=1-smooth(hexRadius*.55,hexRadius*1.22,distance(x,z))
    if(!strength)return base
    const u=x-quay.x,v=z-quay.z
    const drift=Math.sin(u*1.65+v*.72+Math.sin(v*1.8)*.8)+.52*Math.cos(2.45*v-u*.55)
    const meadow=pigment('#819a72').clone().lerp(pigment('#bec18b'),smooth(-1.12,1.18,drift))
    meadow.lerp(pigment('#d2bc8c'),.48*(1-smooth(.17,.44,y)))
    return base.clone().lerp(meadow,strength*.85)
  }
  return {tiles:fields,wash}
}
const saltMeadow=reedbankGround()

function paintedFace(b,a,c,d,tone,n=3,wash=groundWash){
  // Subdivide on the face plane and keep each triangle attached to its holding.
  const rows=[]
  for(let i=0;i<=n;i++){
    const row=[]
    for(let j=0;j<=n-i;j++){
      const point=a.map((v,k)=>v+(c[k]-v)*i/n+(d[k]-v)*j/n)
      row.push({point,tint:wash(point,tone)})
    }
    rows.push(row)
  }
  const lay=(u,v,w)=>{
    for(const p of [u,v,w]){b.positions.push(...p.point);b.colors.push(p.tint.r,p.tint.g,p.tint.b)}
    b.tiles.push(b.id)
  }
  for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){
    lay(rows[i][j],rows[i+1][j],rows[i][j+1])
    if(j<n-i-1)lay(rows[i+1][j],rows[i+1][j+1],rows[i][j+1])
  }
}
function walkGround(p,edge,mid){
  const centre=[p.x,p.y,p.z],faces=[]
  for(let j=0;j<6;j++){
    const k=(j+1)%6
    faces.push([centre,mid[j],mid[k]],[mid[j],edge[j],edge[k]],[mid[j],edge[k],mid[k]])
  }
  return (u,v,h)=>{
    const x=p.x+u,z=p.z+v
    for(const [a,c,d] of faces){
      const cx=c[0]-a[0],cz=c[2]-a[2],dx=d[0]-a[0],dz=d[2]-a[2]
      const det=cx*dz-dx*cz,s=((x-a[0])*dz-(z-a[2])*dx)/det,t=((z-a[2])*cx-(x-a[0])*cz)/det
      if(s>=-.0001&&t>=-.0001&&s+t<=1.0001)return [x,a[1]+s*(c[1]-a[1])+t*(d[1]-a[1])+h,z]
    }
    throw Error('A Tern ground stroke extends past its holding')
  }
}
function gardenStrip(b,surface,path,width,h,paint,taper=true){
  let left,right
  for(let n=0;n<path.length;n++){
    const [x,z]=path[n],prev=path[Math.max(0,n-1)],next=path[Math.min(path.length-1,n+1)]
    const dx=next[0]-prev[0],dz=next[1]-prev[1],len=Math.hypot(dx,dz)
    const w=width*(taper&&(n===0||n===path.length-1)?.62:1)
    const a=surface(x-dz*w/len,z+dx*w/len,h),c=surface(x+dz*w/len,z-dx*w/len,h)
    if(left)b.quad(left,a,c,right,paint)
    left=a;right=c
  }
}
function gardenLane(b,s,p,edge,mid){
  const address=s.address,estate=address==='D4',wood=address==='C4'
  if(!['D3','D4','D5','C4'].includes(address))return
  const surface=walkGround(p,edge,mid)
  // A feathered understorey breaks the abrupt end of the tall pines.
  if(wood||estate){
    const margin=wood?[[.44,-.36],[.55,-.17],[.59,.14],[.67,.32],[.72,.42]]:
      [[-.74,-.31],[-.65,-.44],[-.52,-.55]]
    for(const [i,[u,v]] of margin.entries()){
      const [x,y,z]=surface(u,v,-.008),r=.09+.045*noise(s.id+i)
      rings(b,x,y,z,[[r*.63,0,r*.47],[r,r*.53,r*.75],[r*.56,r,r*.49],[0,r*1.2]],
        6,['#778655','#8a994e','#82975f'][i%3],i,.18,s.id+i)
      for(let k=0;k<4;k++){
        const a=i*2+k*1.5,root=surface(u+Math.cos(a)*.065,v+Math.sin(a)*.06,.014)
        b.tri(root,[root[0]+.017,root[1],root[2]+.013],[root[0]+.045*Math.cos(a),root[1]+.09,root[2]+.041*Math.sin(a)],'#acb26d')
      }
    }
  }
  if(wood)return
  const neighbors=estate?['D3','D5']:['D4']
  for(const dest of neighbors){
    const neighbor=sites.find(t=>t.address===dest)
    const side=edge.findIndex((_,j)=>[j,(j+1)%6].every(k=>shores.get(cornerKey(...corner(p,k))).includes(neighbor.id)))
    const a=edge[side],c=edge[(side+1)%6],u=(a[0]+c[0])/2-p.x,v=(a[2]+c[2])/2-p.z
    const dx=c[0]-a[0],dz=c[2]-a[2],len=Math.hypot(dx,dz),inward=Math.sign(dz*u-dx*v)
    const entry=[u-inward*dz/len*.17,v+inward*dx/len*.17]
    const inside=estate?(dest==='D3'?[[-.43,-.43],[-.49,-.25],[-.49,-.08]]:[[-.54,.39],[-.53,.16],[-.49,-.08]]):
      address==='D3'?[[.48,.39],[.39,.24],[.23,.19]]:[[.28,-.30],[.18,-.17],[-.04,-.035]]
    const points=[[u,v],entry,...inside],path=[points[0]]
    for(let i=1;i<points.length;i++){
      path.push(mixPoint(points[i-1],points[i],.25),mixPoint(points[i-1],points[i],.75))
    }
    path.push(points.at(-1))
    gardenStrip(b,surface,path,.069,.013,'#b59c73',false)
    gardenStrip(b,surface,path,.049,.021,'#d1bc90',false)
  }
  if(estate){
    // A low dry-stone return shelters the seed beds without blocking the view of the landing.
    for(let i=0;i<9;i++){
      const [x,y,z]=surface(-.37+.008*Math.sin(i),-.35+i*.082,.006),r=.052+.008*noise(i+14)
      rings(b,x,y,z,[[r,0,r*1.12],[r*1.03,.036,r*1.12],[r*.76,.06+.018*noise(i),r*.88]],5,
        ['#ab9d81','#a89977','#b9b192'][i%3],.25*i,.11,i)
    }
  }
}
function estateBeds(b,p,edge,mid){
  const surface=walkGround(p,edge,mid)
  const strip=(path,width,h,paint)=>gardenStrip(b,surface,path,width,h,paint)
  const crop=['#c5aa57','#ac984e','#d8b965','#a5ad66','#cab264','#c1b86e']
  for(let i=0;i<6;i++){
    const x=-.29+i*.11,reach=.50-.036*Math.abs(2-i)
    const row=Array.from({length:8},(_,j)=>{const t=j/7;return [x+.16*t*t-.08*t,-reach+t*(reach+.28)+i*.025]})
    strip(row,.047,.012,'#9d895b');strip(row,.034,.024,crop[i])
    for(let j=1;j<7;j+=2){
      const [u,v]=row[j],a=surface(u,v,.025)
      b.tri(a,[a[0]+.036,a[1]+.075,a[2]-.015],[a[0]+.018,a[1],a[2]+.024],crop[(i+2)%6])
    }
  }
  strip([[-.56,-.50],[-.36,-.54],[-.08,-.55],[.22,-.50],[.40,-.32],[.42,-.10]],.043,.016,'#c5ad80')
  home(b,p.x+.33,p.y,p.z-.1,.22,b.id,'#aa6347')
}
function estuaryBank(b,p,foot,previousFoot,n,seed){
  const mid=mixPoint(previousFoot,foot,.5)
  const apron=(point,index)=>{
    const reach=index===0||index===4?.018:.10+.08*noise(seed+index)
    return [point[0]+(point[0]-p.x)*reach,.012,point[2]+(point[2]-p.z)*reach]
  }
  const outerA=apron(previousFoot,n-1),outerB=apron(foot,n),toe=mixPoint(outerA,outerB,.5)
  b.quad(previousFoot,foot,outerB,outerA,n%2?'#c8b893':'#c3b38b')
  if((seed+n)%3!==0)return
  const root=mixPoint(mid,toe,.16)
  for(let i=0;i<5;i++){
    const a=noise(seed*11+i)*tau,r=.018+i*.008
    const x=root[0]+r*Math.cos(a),z=root[2]+r*Math.sin(a),h=.09+.085*noise(seed+i)
    b.tri([x-.012,root[1],z],[x+.012,root[1],z+.01],[x+.042,root[1]+h,z-.018],i%2?'#9b9c62':'#afa969')
  }
}
function perimeter(p,j){
  const [x,z]=corner(p,j),group=shores.get(cornerKey(x,z))
  const coastal=group.length<3
  const v=noise((x*19+z*29)/hexRadius)
  return [x+(v-.5)*.12,coastal?.11+v*.15:group.reduce((a,id)=>a+geography[id].y,0)/3,z+(noise((x*37-z*17)/hexRadius)-.5)*.12]
}
export function shoreSide(id){
  const p=geography[id]
  for(let j=0;j<6;j++){
    const [x,z]=corner(p,j),[u,v]=corner(p,j+1)
    const a=shores.get(cornerKey(x,z)),b=shores.get(cornerKey(u,v))
    if(!a.some(n=>n!==id && b.includes(n)))return [(x+u)/2-p.x,(z+v)/2-p.z]
  }
  return null
}
function chalkTexture(mat){
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 chalkPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nchalkPoint=position;')
    shader.fragmentShader='varying vec3 chalkPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 grain=chalkPoint.xz*65.+vec2(chalkPoint.y*37.,chalkPoint.y*25.);
      float ink=fract(sin(dot(floor(grain),vec2(41.73,84.31)))*4375.13);
      float fade=1.-smoothstep(.45,1.8,length(fwidth(grain)));
      diffuseColor.rgb*=1.+(ink-.5)*.045*fade;
    `)
  }
}
// Follow only consecutive landmarks on each of the two authoritative land approaches.
const reachLanes=new Map()
for(const lane of ['river','ridge']){
  const way=sites.filter(s=>s.landmark===lane).sort((a,b)=>a.step-b.step)
  if(!way.length)continue
  const path=[sites.find(s=>s.landmark==='quay'),...way,sites.find(s=>s.landmark==='mill')]
  for(const [at,s] of path.entries()){
    if(!reachLanes.has(s.id))reachLanes.set(s.id,[])
    for(const near of [path[at-1],path[at+1]].filter(Boolean))reachLanes.get(s.id).push({id:near.id,lane})
  }
}
function approachRoad(b,p,id,edge,mid){
  for(const next of reachLanes.get(id)??[]){
    const side=edge.findIndex((_,j)=>[j,(j+1)%6].every(k=>shores.get(cornerKey(...corner(p,k))).includes(next.id)))
    if(side<0)continue
    const k=(side+1)%6,high=next.lane==='ridge'
    const centre=(a,c)=>a.map((n,i)=>(n+c[i])/2)
    const from=[p.x,p.y+.025,p.z],inner=centre(mid[side],mid[k]),end=centre(edge[side],edge[k])
    inner[1]+=.025;end[1]+=.025
    const dx=end[0]-from[0],dz=end[2]-from[2],len=Math.hypot(dx,dz),width=high?.105:.083
    // Sample the actual fan triangles under both verges, including the steep outer apron.
    const triangles=[[[p.x,p.y,p.z],mid[side],mid[k]],[mid[side],edge[side],edge[k]],[mid[side],edge[k],mid[k]]]
    function offset(q,w,h=0){
      const x=q[0]+dz/len*w,z=q[2]-dx/len*w
      for(const [a,b,c] of triangles){
        const ux=b[0]-a[0],uz=b[2]-a[2],vx=c[0]-a[0],vz=c[2]-a[2]
        const det=ux*vz-uz*vx,s=((x-a[0])*vz-(z-a[2])*vx)/det,t=(ux*(z-a[2])-uz*(x-a[0]))/det
        if(s>=-.012&&t>=-.012&&s+t<=1.012)return [x,a[1]+s*(b[1]-a[1])+t*(c[1]-a[1])+.025+h,z]
      }
      return [x,q[1]+h,z]
    }
    const apron=inner.map((n,i)=>(n+end[i])*.5)
    const road=[from,inner,apron,end]
    for(let i=0;i<road.length-1;i++){
      const a=road[i],c=road[i+1]
      b.quad(offset(a,-width),offset(a,width),offset(c,width),offset(c,-width),high?'#c0ac88':'#af895a')
      if(high){
        for(const sign of [-1,1])b.quad(offset(a,sign*width,.003),offset(c,sign*width,.003),
          offset(c,sign*(width-.018),.003),offset(a,sign*(width-.018),.003),'#ded0aa')
      }else{
        for(const t of [.28,.74]){
          const q=a.map((n,j)=>n+(c[j]-n)*t)
          beam(b,offset(q,-width*1.12),offset(q,width*1.12),.020,'#cda777')
        }
      }
    }
  }
}
function quayExchange(b,x,y,z){
  // The double-span weighing gate is recognizable from either bank.
  for(const u of [-.31,.31]){
    rings(b,x+u,y,z,[[.12,0,.14],[.10,.11,.12]],6,'#a8a08a')
    beam(b,[x+u,y+.06,z],[x+u,y+.67,z],.064,'#78543d')
    beam(b,[x+u,y+.33,z],[x+u*.36,y+.63,z],.038,'#af8154')
  }
  home(b,x-.21,y,z-.25,.42,0,'#a86542','#ead3a6')
  beam(b,[x-.41,y+.68,z],[x+.41,y+.68,z],.066,'#526e68')
  for(const u of [-.17,0,.17]){
    const tint=u===0?'#ead099':'#547f79'
    b.quad([x+u-.085,y+.75,z-.12],[x+u+.085,y+.75,z-.12],[x+u+.085,y+.62,z+.16],[x+u-.085,y+.62,z+.16],tint)
    b.tri([x+u-.085,y+.62,z+.16],[x+u+.085,y+.62,z+.16],[x+u,y+.52,z+.16],tint)
  }
}
function millHouse(b,x,y,z){
  rings(b,x,y,z-.06,[[.49,-.035,.35],[.47,.12,.33]],8,'#aa9d83',Math.PI/8)
  home(b,x,y+.09,z-.12,.72,0,'#4a736c','#f1d49d')
  // The projecting sack-hoist loft breaks the roofline above the receiving bench.
  home(b,x+.145,y+.60,z-.045,.24,Math.PI/2,'#9e6143','#dfc18a')
  beam(b,[x-.43,y+.948,z-.12],[x+.43,y+.948,z-.12],.029,'#7f9585')
  beam(b,[x+.14,y+.80,z+.02],[x+.14,y+.80,z+.20],.022,'#6c523e')
  home(b,x+.31,y+.06,z+.02,.34,Math.PI/2,'#a85e40','#d8bb8f')
  for(const dx of [-.31,.03,.29])beam(b,[x+dx,y+.12,z+.165],[x+dx,y+.63,z+.165],.023,'#795b40')
  // Raised launder, outfall and loading bench.
  for(const dx of [-.36,-.20])beam(b,[x+dx,y+.67,z-.38],[x+dx,y+.62,z+.36],.037,'#8b6646')
  b.quad([x-.35,y+.656,z-.35],[x-.21,y+.656,z-.35],[x-.21,y+.605,z+.36],[x-.35,y+.605,z+.36],'#80aaa1')
  for(const u of [.10,.38])for(const v of [.24,.44])beam(b,[x+u,y,z+v],[x+u,y+.14,z+v],.031,'#654f3c')
  for(let j=0;j<4;j++)beam(b,[x+.045,y+.15,z+.23+.07*j],[x+.44,y+.15,z+.23+.07*j],.043,'#b48b62')
}
// Millpool is the open water hex between Willow and Bracken. The fixed sheers
// carry the overhead haul rope; only the punt and its travelling block move.
export function millpoolFerry(banks){
  const [west,east]=banks.map(id=>geography[id]),z=west.z
  const wharves=new Surface(),boat=new Surface(),mid=(west.x+east.x)/2
  const ends=[],gates=[]
  for(const [i,p] of [west,east].entries()){
    const side=i?-1:1,x=p.x+side*.81*hexRadius
    wharves.id=banks[i];ends.push(x)
    for(const dz of [-.21,.21]){
      beam(wharves,[x,-.04,z+dz],[x,.36,z+dz],.05,'#735439')
      beam(wharves,[x,.19,z+dz],[x,.84,z+dz*.28],.049,'#98724d')
      beam(wharves,[x-side*.35,p.y+.02,z+dz],[x,.19,z+dz],.037,'#806348')
    }
    for(let j=0;j<6;j++){
      const f=j/6,u=x-side*.45*(1-f),h=.19+(p.y-.16)*(1-f)
      wharves.quad([u,h,z-.23],[u+side*.069,h-.01,z-.23],[u+side*.069,h-.01,z+.23],[u,h,z+.23],j%2?'#c9a477':'#ddbd8a')
    }
    rings(wharves,x,.8,z,[[.095,0],[.095,.08],[.052,.12]],8,'#c79c50')
    wharves.tri([x,.92,z],[x,.75,z],[x+side*.22,.84,z+.03],i?'#ad634d':'#e3c374')
    beam(wharves,[x,.85,z],[mid,.69,z],.017,'#69523b')
    // Both docks have a counterweighted boarding arm. Across the ramp means
    // the next crossing is closed; vertical leaves a clear way to the punt.
    const gx=x-side*.24,deck=.19+(p.y-.16)*.53,hinge=deck+.22
    beam(wharves,[gx,deck-.05,z-.24],[gx,hinge+.035,z-.24],.045,'#604c39')
    const arm=new Surface();arm.id=banks[i]
    for(let stripe=0;stripe<5;stripe++){
      const from=-.1+stripe*.14
      beam(arm,[0,0,from],[0,0,from+.14],.06,stripe%2?'#a0523a':'#fae2ac')
    }
    beam(arm,[0,0,-.16],[0,0,-.05],.095,'#506068')
    const gate=arm.mesh();gate.position.set(gx,hinge,z-.24);gates.push(gate)
  }
  boat.id=banks[0]
  rings(boat,0,.025,0,[[.30,0,.14],[.43,.095,.205],[.44,.15,.21],[.38,.16,.16]],8,'#41685f',0)
  for(let j=0;j<7;j++){
    const x=(j-3)*.093,width=j===0||j===6?.11:.145
    boat.quad([x-.043,.195,-width],[x+.043,.195,-width],[x+.043,.195,width],[x-.043,.195,width],j%2?'#cdac78':'#bc9364')
  }
  for(const dz of [-.135,.135])beam(boat,[-.19,.18,dz],[0,.46,0],.028,'#816341')
  beam(boat,[0,.43,0],[0,.70,0],.016,'#8c6a42')
  rings(boat,0,.664,0,[[.043,0],[.05,.05],[.029,.08]],6,'#dcb56a')
  const group=new T.Group(),punt=boat.mesh()
  group.add(wharves.mesh(),punt,...gates)
  return {group,pose(f){
    punt.position.set(ends[1]-.35+(mid-ends[1]+.35)*f,0,z);punt.userData.tile=f>.5?banks[0]:banks[1]
    for(const gate of gates)gate.rotation.x=-f*1.34
  }}
}
export function rillwaterWorks(id){
  const p=geography[id],wheel=new Surface(),sack=new Surface(),seal=new Surface()
  const rim=(t,r,z)=>[Math.cos(t)*r,Math.sin(t)*r,z]
  for(let j=0;j<10;j++){
    const a=j*tau/10,c=(j+1)*tau/10
    for(const z of [-.071,.071]){
      beam(wheel,rim(a,.045,z),rim(a,.226,z),.017,'#b58a54')
      beam(wheel,rim(a,.23,z),rim(c,.23,z),.031,'#72523d')
    }
    beam(wheel,rim(a,.247,-.087),rim(a,.247,.087),.033,'#ab7949')
  }
  beam(wheel,[0,0,-.11],[0,0,.105],.047,'#c69753')
  rings(sack,0,0,0,[[.065,0,.063],[.096,.042,.073],[.094,.113,.070],[.048,.155,.045],[.034,.167,.033],[.048,.19,.04]],8,'#e6c58b',.23,.1,17)
  beam(sack,[-.028,.155,.018],[.035,.153,.02],.013,'#635744')
  // A broad branded band on the flour sack reads at touch width.
  sack.quad([-.05,.055,.069],[.05,.055,.069],[.046,.092,.073],[-.05,.092,.073],'#55807a')
  // Hinged mill tally: an ear of grain carved into the face.
  beam(seal,[0,0,0],[0,.31,0],.03,'#76583e')
  seal.quad([-.12,.15,0],[.12,.15,0],[.12,.34,0],[-.12,.34,0],'#4f7870')
  beam(seal,[0,.17,.012],[0,.31,.012],.009,'#efcd85')
  for(const h of [.20,.25])for(const sign of [-1,1])
    beam(seal,[0,h,.014],[sign*.043,h+.041,.014],.012,'#efcd85')
  const rotor=wheel.mesh(),load=sack.mesh(),tally=seal.mesh(),group=new T.Group()
  group.position.set(p.x,p.y,p.z);rotor.position.set(-.235,.355,.306);tally.position.set(.19,.16,.29)
  for(const m of [rotor,load,tally]){m.userData.tile=id;group.add(m)}
  load.visible=tally.visible=false
  function pose(t,paid){
    rotor.rotation.z=t*Math.PI*1.2
    load.visible=tally.visible=paid
    load.position.set(.15+.20*t,.192+Math.sin(t*Math.PI)*.092,.20+.19*t)
    tally.rotation.x=(1-Math.max(0,Math.min(1,(t-.52)/.48)))*-1.25
  }
  return {group,pose}
}
function landProfile(p){
  const edge=Array.from({length:6},(_,i)=>perimeter(p,i))
  const mid=edge.map(([x,h,z])=>[p.x+(x-p.x)*.60,p.y+(h-p.y)*.12,p.z+(z-p.z)*.60])
  return {edge,mid}
}
export function buildLand(){
  const blocks=new Map(),reef=new Surface()
  for(const s of sites){
    // Keep each hex and its overhanging props together in world coordinates.
    const block=Math.floor(s.col/8)+','+Math.floor(s.row/6)
    if(!blocks.has(block))blocks.set(block,new Surface())
    const b=blocks.get(block),id=s.id,p=geography[id],{x,y,z}=p
    b.id=reef.id=id
    const {edge,mid}=landProfile(p)
    for(let j=0;j<6;j++){
      const k=(j+1)%6,tone=color(land[s.kind],.94+.085*noise(id*9+j))
      const [a,c]=[edge[j],edge[k]],joins=shores.get(cornerKey(...corner(p,j))).some(i=>i!==id&&shores.get(cornerKey(...corner(p,k))).includes(i))
      const stone=s.kind===1||s.kind===2
      const dune=!joins&&inHeadland.has(id)&&!stone&&Math.hypot((a[0]+c[0])/2-fold.x,(a[2]+c[2])/2-fold.z)<2.9*hexRadius
      if(saltMeadow?.tiles.has(id)&&!inHeadland.has(id)){
        paintedFace(b,[x,y,z],mid[j],mid[k],tone,3,saltMeadow.wash)
        paintedFace(b,mid[j],a,c,tone,3,saltMeadow.wash)
        paintedFace(b,mid[j],c,mid[k],tone,3,saltMeadow.wash)
      }else if(inHeadland.has(id)){
        paintedFace(b,[x,y,z],mid[j],mid[k],tone)
        if(!dune){
          paintedFace(b,mid[j],a,c,tone)
          paintedFace(b,mid[j],c,mid[k],tone)
        }
      }else{b.tri([x,y,z],mid[j],mid[k],tone);b.quad(mid[j],a,c,mid[k],tone)}
      if(joins)continue
      const expand=(v,r,h)=>[x+(v[0]-x)*r,h,z+(v[2]-z)*r]
      let last=a,lower=expand(a,1.05,.06),bank=expand(a,1.012,a[1]*.55)
      for(let n=1;n<=4;n++){
        const t=n/4,bend=n===4?0:(noise(id*17+j*4+n)-.4)*(stone?.16:.095)
        let lip=mixPoint(a,c,t)
        if(dune){
          // Shallow scallops end at the shared corners. Leave the built quay face intact.
          const scoop=s.port>=0||n===4?0:Math.sin(Math.PI*t)*(.07+.055*noise(id+j))
          lip=expand(lip,1-scoop,lip[1]-.28*scoop)
          const inner=mixPoint(mid[j],mid[k],(n-1)/4),nextInner=mixPoint(mid[j],mid[k],t)
          paintedFace(b,inner,last,lip,tone,2)
          paintedFace(b,inner,lip,nextInner,tone,2)
        }
        const foot=expand(lip,1.05+bend,.06)
        const ledge=expand(lip,1+bend*.25,lip[1]*.78)
        if(dune){
          const next=expand(lip,1.012+bend*.38,lip[1]*(n===4?.55:.46+.13*noise(id+n+j)))
          b.quad(last,lip,next,bank,color('#c2b48b',.97+.045*noise(id+n)))
          b.quad(bank,next,foot,lower,color('#cdb997',.94+.07*noise(j+n)))
          bank=next
        }else{
          b.quad(last,ledge,foot,lower,color(stone?'#aca58e':'#c3b795',.88+.12*noise(id+n+j)))
          const crown=expand(last,1,last[1]*.78)
          b.tri(last,lip,ledge,'#c6c0a0');b.tri(last,ledge,crown,'#b5ad93')
        }
        b.quad(lower,foot,expand(foot,1.08,-.045),expand(lower,1.08,-.045),'#dbcb9e')
        if(dune)estuaryBank(reef,p,foot,lower,n,id*6+j)
        last=lip;lower=foot
      }
      // Soft sea-green shelves and ivory surf break only at actual coastlines.
      const v0=expand(a,1.12,.009),v1=expand(c,1.12,.009)
      const lerp=(p,q,t)=>p.map((v,i)=>v*(1-t)+q[i]*t)
      const lo=.12+noise(id+j)*.22,hi=.57+noise(id*j+3)*.27
      reef.quad(lerp(v0,v1,lo),lerp(v0,v1,hi),lerp(expand(a,1.151,.013),expand(c,1.151,.013),hi-.08),lerp(expand(a,1.144,.013),expand(c,1.144,.013),lo+.03),'#d9e7c6')
      if((id+j)%3===0)inlet(b,x,y,z,id,j,a,c)
    }
    if(inHeadland.has(id))gardenLane(b,s,p,edge,mid)
    if(s.landmark)approachRoad(b,p,id,edge,mid)
    if(s.kind!==1&&!s.landmark)longgrass(b,x,y,z,id+4)
    if(s.landmark==='quay'){
      quayExchange(b,x,y,z)
      const a=shoreSide(id)
      if(a)pier(b,x+a[0]*.86,.175,z+a[1]*.86,...a)
    }else if(s.landmark==='ridge'){
      // Leave the trail clear. Standing stones bracket the saddle; coppice grows to one side.
      if(s.kind===1){
        for(const side of [-1,1])rings(b,x+side*.41,y-.035,z+.04,[[.24,0,.29],[.19,.41,.22],[.09,.64,.13],[.04,.74,.06]],6,'#a59e89',.2)
      }else for(let j=0;j<(s.kind===5?5:2);j++)pine(b,x-.37+.08*j,y-.02,z-.32-.07*(j%2),.38+.05*j,id+j)
      for(const u of [-.24,.24])rings(b,x+u,y,z+.29,[[.07,0],[.055,.14],[.06,.16],[.042,.20]],5,'#d6c7a2')
    }else if(s.kind===1){
      for(let n=0;n<3;n++){
        const u=x+(n-1)*.29,v=z+(noise(id+n)-.5)*.3,h=(n===1?.92:.57)+noise(id*3+n)*.32
        rings(b,u,y-.045,v,[[.42,0,.34],[.30,h*.38,.26,.04],[.14,h*.76,.13,-.02,0,'#a39f8b'],[.065,h*.93,.07,.015,0,'#ded8c2'],[0,h,0,.04,0,'#ece4ce']],6,'#868a78',id+n,.40,id+n)
      }
    }else if(s.port>=0){
      const a=shoreSide(id)??[.75,.38]
      harbour(b,s,p)
      for(let n=0;n<6;n++){const t=n*tau/6;home(b,x+Math.cos(t)*.39*hexRadius,y-.022,z+Math.sin(t)*.35*hexRadius,.17+.07*noise(id+n),t*.65,n%2?'#ab684c':'#648a78')}
      if(shoreSide(id)){
        pier(b,x+a[0]*.86,.175,z+a[1]*.86,...a)
        const u=x+a[0]*.62,v=z+a[1]*.62
        for(let n=0;n<5;n++){
          const f=n*.055
          beam(b,[u+a[0]*f-a[1]*.105,y-.025-n*.026,v+a[1]*f+a[0]*.105],[u+a[0]*f+a[1]*.105,y-.025-n*.026,v+a[1]*f-a[0]*.105],.042,'#d3be98')
        }
      }
    }else if(s.kind===2){
      beacon(b,x,y,z,.85+noise(id)*.30);home(b,x+.27,y,z+.04,.22,.7,'#9a5e44')
    }else if(s.landmark==='mill'){
      millHouse(b,x,y,z)
    }else if(s.landmark==='river'){
      field(b,x,y,z,id)
      for(const dx of [-.32,.32]){
        beam(b,[x+dx,y,z+.3],[x+dx,y+.49,z+.3],.039,'#584a39')
        beam(b,[x+dx,y+.31,z+.3],[x+dx,y+.4,z+.3],.044,'#e9d7a7')
      }
    }else if(s.estate){
      if(id===gardens?.id)estateBeds(b,p,edge,mid);else field(b,x,y,z,id)
      for(let i=0;i<3;i++)orchard(b,x-.34,y,z-.20+i*.22,.35,id+i)
    }
    else if(s.kind===3){
      home(b,x-.18,y,z,.23,id,'#97684e');home(b,x+.12,y,z-.16,.18,id+.9,'#9f7556')
      for(let i=0;i<3;i++)pine(b,x+.22+i*.07,y,z+.2-.1*i,.37+i*.048,id+i)
    }else{
      const count=s.kind===5?11:5
      for(let i=0;i<count;i++){const a=noise(id*41+i)*tau,d=Math.sqrt(noise(id*23+i+18))*.53*hexRadius
        const u=x+Math.cos(a)*d,v=z+Math.sin(a)*d,h=.27+noise(id*37+i)*.39
        if(s.kind===5 || (i+id)%4===0)pine(b,u,y-.015,v,h,id+i);else orchard(b,u,y-.015,v,h,id+i)
      }
    }
  }
  const ground=new T.Group(),shallows=reef.mesh()
  shallows.castShadow=false
  const material=paintedMaterial()
  chalkTexture(material)
  for(const surface of blocks.values()){
    const patch=surface.mesh(material)
    // Three culls the actual vertices independently for the view and shadow cameras.
    patch.geometry.computeBoundingBox();patch.geometry.computeBoundingSphere()
    ground.add(patch)
  }
  return {ground,shallows}
}
// A market stall: four posts, a counter with a keg and a crate, and a striped
// awning that slopes to a short valance. Cloth is drawn on both faces.
export function marketStall(id){
  const b=new Surface();b.id=id
  const cloth=(p,q,r,s,tint)=>{b.quad(p,q,r,s,tint);b.quad(s,r,q,p,tint)}
  const w=.3,d=.2,span=2*w+.1
  for(const [x,z,h] of [[-w,-d,.46],[w,-d,.46],[-w,d,.35],[w,d,.35]])beam(b,[x,0,z],[x,h,z],.018,'#7a5a3a')
  beam(b,[-w,.15,d],[w,.15,d],.03,'#b98d5c')
  beam(b,[-w,.15,-d*.3],[w,.15,-d*.3],.03,'#a67c50')
  cloth([-w,.18,-d*.3],[w,.18,-d*.3],[w,.18,d],[-w,.18,d],'#dab57e')
  for(let i=0;i<6;i++){
    const x=-w-.05+i*span/6,y=x+span/6,tint=i%2?'#fff1d2':'#e0694a'
    cloth([x,.49,-d-.04],[y,.49,-d-.04],[y,.36,d+.08],[x,.36,d+.08],tint)
    cloth([x,.36,d+.08],[y,.36,d+.08],[y,.31,d+.08],[x,.31,d+.08],tint)
  }
  rings(b,-.13,.18,.05,[[.045,0],[.058,.045],[.045,.1],[0,.1]],7,'#a97a48')
  beam(b,[.12,.18,.05],[.12,.26,.05],.06,'#c9a05f')
  cloth([.06,.26,-.01],[.18,.26,-.01],[.18,.26,.11],[.06,.26,.11],'#e2bf7d')
  return b.mesh()
}
export function picket(id,ink,cutOff=false){
  const b=new Surface();b.id=id
  rings(b,0,0,0,[[.096,0],[.085,.05]],8,'#6a5f46')
  beam(b,[0,.035,0],[0,.69,0],.016,'#644d32')
  if(cutOff){
    // Two hanging ends on a bare crossbar interrupt the upright title pennant.
    beam(b,[-.34,.56,0],[.36,.56,0],.025,'#ae8b5a')
    for(const x of [-.30,.15]){
      b.quad([x,.57,.018],[x+.16,.57,.018],[x+.16,.46,.10],[x,.46,.10],'#e5d7b2')
      b.quad([x,.46,.10],[x+.16,.46,.10],[x+.12,.22,.26],[x-.035,.27,.24],ink)
    }
  }else{
    b.quad([.013,.66,0],[.23,.63,.038],[.20,.49,.026],[.013,.54,0],ink)
  }
  rings(b,0,.687,0,[[.026,0],[0,.045]],5,'#e4bd6c')
  return b.mesh()
}
export function shipMesh(ink){
  const b=new Surface()
  const levels=[[-.40,.012],[-.27,.1],[-.10,.14],[.15,.13],[.32,.075],[.44,0]]
  for(let i=1;i<levels.length;i++){
    const [u,a]=levels[i-1],[v,c]=levels[i]
    for(const side of [-1,1]){
      b.quad([u,.0,side*a*.50],[u,.12,side*a],[v,.12,side*c],[v,.0,side*c*.50],'#593f32')
      b.quad([u,.095,side*a],[u,.114,side*(a+.004)],[v,.114,side*(c+.004)],[v,.095,side*c],'#e5b065')
    }
    b.quad([u,.12,-a],[u,.12,a],[v,.12,c],[v,.12,-c],'#ae895b')
  }
  for(const [u,h] of [[-.14,.57],[.08,.75]]){
    beam(b,[u,.105,0],[u,h+.03,0],.014,'#6a4b2b')
    beam(b,[u-.22,h-.036,.02],[u+.06,h-.036,.02],.012,'#7c593c')
    // Three curved canvas panels give each square sail a lit belly and an exposed leech.
    for(let i=0;i<3;i++){
      const a=i/3,c=(i+1)/3
      const pt=(s,t)=>[u-.21+s*.29-.075*(1-t),h-.055-(1-t)*.27,.016+Math.sin(s*Math.PI)*.055+Math.sin(t*Math.PI)*.055]
      b.quad(pt(a,0),pt(c,0),pt(c,1),pt(a,1),i===1?'#f7e3b0':'#ead1a0')
    }
    b.tri([u,h+.035,0],[u-.14,h+.02,.018],[u,h-.025,0],ink)
    beam(b,[u,h,0],[u-.20,.12,-.09],.0045,'#68624a')
  }
  for(const side of [-1,1]){
    for(let j=0;j<4;j++){
      const u=-.20+j*.095
      beam(b,[u,.12,side*.12],[u,.18,side*.12],.008,'#a27c49')
      rings(b,u,.069,side*.119,[[.013,0],[.013,.018]],6,'#deb564')
    }
    beam(b,[-.23,.18,side*.12],[.10,.18,side*.12],.008,'#d6ae67')
  }
  home(b,-.245,.115,0,.11,0,'#a8664c','#c89a62')
  b.tri([.1,.70,0],[.39,.18,0],[.17,.25,.035],'#f7dfaa')
  beam(b,[.3,.13,0],[.51,.18,0],.012,'#735338')
  return b.mesh()
}
export function companyMesh(ink){
  const b=new Surface()
  for(const [x,z] of [[0,0],[-.13,.12],[.11,.13]]){
    rings(b,x,0,z,[[.08,0],[.06,.07],[.075,.20],[.04,.23]],6,ink)
    rings(b,x,.21,z,[[.046,0],[.053,.055],[.04,.095]],6,'#cfa97c')
    rings(b,x,.295,z,[[.07,0],[.05,.052],[.008,.08]],7,'#6d7269')
    beam(b,[x+.07,.02,z],[x+.08,.41,z],.009,'#7b6346')
  }
  return b.mesh()
}

// A timber cable ferry with a working winch, loading ramp and finite repair stock.
export function ferryPiece(stage,loads){
  const closed=stage==='closed'
  const b=new Surface()
  const log=(x,z,xx,zz,y,r,col)=>beam(b,[x,y,z],[xx,y,zz],r,col)
  for(const side of [-1,1]){
    rings(b,side*.3,-.08,-.26,[[.05,0],[.049,.48],[.036,.53]],7,'#73563c')
    rings(b,side*.3,-.08,.20,[[.05,0],[.05,.47],[.036,.50]],7,'#815e3e')
  }
  for(let i=0;i<8;i++)log(-.33,-.25+.062*i,.33,-.25+.062*i,.19,.046,i%2?'#c28d55':'#b28351')
  // Scarves on the posts mark the crossing even when the ramp is down.
  for(const side of [-1,1]){
    rings(b,side*.3,.36,-.26,[[.052,0],[.052,.065]],7,'#e1c58a')
    beam(b,[side*.30,.42,-.26],[side*.31,.71,-.26],.018,'#795c40')
  }
  log(-.32,-.26,.32,-.26,.69,.027,'#8c7051')
  b.quad([-.11,.67,-.26],[.12,.67,-.26],[.12,.52,-.242],[-.11,.52,-.242],closed?'#bf654b':'#f1cf7c')
  // A lofted canvas storm cone leaves the landing visibly open. Once washed
  // out, the quay crew hang crossed timber blades on the shore-side post.
  if(stage==='warning'){
    beam(b,[.30,.64,-.26],[.30,1.03,-.26],.021,'#705439')
    beam(b,[.30,1.03,-.29],[.30,1.03,-.02],.022,'#d0af7b')
    beam(b,[.30,1.02,-.04],[.30,.95,-.04],.009,'#534b40')
    rings(b,.30,.69,-.04,[[.126,0],[.119,.055],[.087,.12,.087,0,0,'#f1d7a3'],[.012,.26]],8,'#bd623b')
  }else if(closed){
    beam(b,[.30,.63,-.26],[.30,.96,-.26],.023,'#705439')
    for(const sign of [-1,1]){
      beam(b,[.30,.70,-.26-sign*.14],[.30,1.01,-.26+sign*.14],.038,'#e3c591')
    }
  }
  // Instead of replacing the settlement, visibly break the boardwalk and strand the punt.
  const off=closed?.60:.06
  for(let j=0;j<4;j++){
    if(closed && j===1)continue
    const z=.25+j*.09,y=.17-j*(closed?.036:.019)
    log(-.21,z,.21,z+(closed&&j===2?.07:0),y,.051,!closed && loads===2?'#e1bd7f':'#c29b67')
  }
  for(let i=0;i<(closed?loads:0);i++)for(let j=0;j<3;j++)log(-.24,-.23+j*.070,.02,-.23+j*.070,.25+i*.060,.031,'#bf925b')
  const boat=new Surface()
  rings(boat,0,0,0,[[.18,0,.32],[.26,.08,.43],[.27,.13,.45,0,0,'#457a72'],[.272,.153,.45,0,0,'#dab27a']],10,'#8d5a3e')
  rings(boat,0,.152,0,[[.231,0,.401],[.231,.006,.401]],10,'#a57951')
  for(let i=-2;i<=2;i++)beam(boat,[i*.059,.163,-.32],[i*.059,.163,.31],.008,'#bc9164')
  for(const side of [-1,1])beam(boat,[-.19,.22,side*.18],[.19,.22,side*.18],.029,'#e2bd83')
  // Ferryman in an indigo coat, ochre cap, and two hands on the sweep.
  const u=-.054,v=.105
  rings(boat,u,.164,v,[[.044,0],[.049,.075],[.070,.105],[.045,.18]],7,'#426c79')
  rings(boat,u,.336,v,[[.044,0],[.049,.053],[.030,.075]],7,'#c38b61')
  rings(boat,u,.394,v,[[.066,0],[.057,.025],[.042,.051]],8,'#d5a45c')
  beam(boat,[u+.035,.31,v],[.095,.27,-.022],.018,'#547b82')
  beam(boat,[-.18,.11,-.29],[.24,.35,.14],.014,'#8d6845')
  beam(boat,[-.18,.11,-.29],[-.25,.074,-.37],.029,'#c9a068')
  rings(boat,.115,.17,-.16,[[.058,0],[.068,.035],[.062,.105]],8,'#a97944')
  rings(boat,.115,.23,-.16,[[.07,0],[.07,.014]],8,'#536e67')
  const punt=boat.mesh(),dock=b.mesh(),group=new T.Group()
  for(const m of [punt,dock]){m.userData.tile=58;m.userData.unit='Alder ferry'}
  punt.position.set(0,.012,.82+off);group.add(dock,punt);group.userData.punt=punt
  return group
}

function boundChest(b,x,y,z,scale=1){
  const a=.12*scale,d=.09*scale,h=.15*scale
  const v=(u,n,w)=>[x+u*a,y+n*h,z+w*d]
  b.quad(v(-1,0,1),v(1,0,1),v(1,1,1),v(-1,1,1),'#ce9252')
  b.quad(v(-1,1,-1),v(1,1,-1),v(1,0,-1),v(-1,0,-1),'#b97b42')
  for(const side of [-1,1])b.quad(v(side,0,-1),v(side,0,1),v(side,1,1),v(side,1,-1),'#c48d50')
  b.quad(v(-1,1,-1),v(-1,1,1),v(1,1,1),v(1,1,-1),'#e9bc78')
  for(const strap of [-.62,.62]){
    b.quad(v(strap-.085,.98,1.016),v(strap+.085,.98,1.016),v(strap+.085,.03,1.016),v(strap-.085,.03,1.016),'#5f7163')
    b.quad(v(strap-.085,1.017,-1),v(strap+.085,1.017,-1),v(strap+.085,1.017,1),v(strap-.085,1.017,1),'#647568')
  }
}
export function freightMiniature(ink,cart=false,laden=true){
  const b=new Surface()
  if(cart){
    const wheel=(x,z)=>{
      const hub=[x,.11,z]
      for(let i=0;i<8;i++){
        const pt=n=>[x+.10*Math.cos(n*Math.PI/4),.11+.10*Math.sin(n*Math.PI/4),z]
        beam(b,pt(i),pt(i+1),.023,'#775a3c')
        if(i%2===0)beam(b,hub,pt(i),.01,'#c29b61')
      }
    }
    for(const side of [-1,1]){
      wheel(-.03,side*.14);beam(b,[-.20,.14,side*.1],[.38,.11,side*.095],.026,'#b38b55')
    }
    if(laden)boundChest(b,-.025,.16,0,1.24)
    rings(b,-.19,.17,0,[[.065,0],[.076,.04],[.062,.13]],7,'#bd905b')
  }else{
    const hull=[[-.49,.02,.20],[-.35,.155,.185],[-.12,.19,.145],[.17,.175,.15],[.39,.09,.19],[.51,0,.23]]
    for(let j=1;j<hull.length;j++){
      const [x,a,h]=hull[j-1],[u,c,t]=hull[j]
      for(const s of [-1,1]){
        b.quad([x,.008,s*a*.46],[x,h*.61,s*a*.90],[u,t*.61,s*c*.90],[u,.008,s*c*.46],'#6a4b38')
        b.quad([x,h*.61,s*a*.90],[x,h-.022,s*a],[u,t-.022,s*c],[u,t*.61,s*c*.90],'#527e78')
        b.quad([x,h-.021,s*a],[x,h,s*a],[u,t,s*c],[u,t-.021,s*c],'#e4c185')
      }
      b.quad([x,h,-a],[x,h,a],[u,t,c],[u,t,-c],'#b89262')
    }
    if(laden){boundChest(b,-.20,.19,0,1.15);boundChest(b,-.00,.153,-.035,.65)}
    beam(b,[.15,.16,0],[.15,.71,0],.017,'#8a633b')
    // One ochre lug sail frees the broad afterdeck for its lashed cargo.
    const top=[.35,.74,-.01],peak=[-.12,.61,.02],foot=[.06,.29,.025],belly=[.10,.53,.086]
    if(laden){
      b.tri(top,peak,belly,'#e3a849');b.tri(peak,foot,belly,'#ebbf6b');b.tri(foot,top,belly,'#f6d598')
      beam(b,peak,top,.013,'#977747')
      // A broad stripe and a rolled foot read from either side of the lug.
      b.quad([-.080,.573,.044],[.255,.651,.038],[.231,.622,.046],[-.067,.552,.050],'#f7deb0')
      beam(b,foot,belly,.009,'#b7834c')
    }else{
      beam(b,[-.11,.41,.015],[.34,.47,0],.046,'#d8ae6f')
      for(const x of [-.03,.20])beam(b,[x,.38+x*.13,.033],[x,.46+x*.13,-.01],.009,'#866749')
    }
    // The coxswain stands beside a tiller at the stern, clear of the deck load.
    rings(b,-.35,.185,-.032,[[.045,0],[.043,.074],[.032,.096]],6,'#547e79')
    rings(b,-.35,.277,-.032,[[.035,0],[.039,.049],[.023,.065]],7,'#bc8d64')
    rings(b,-.35,.321,-.032,[[.043,0],[.038,.023]],7,'#784b3b')
    beam(b,[-.44,.04,0],[-.52,.23,0],.019,'#8d6548')
    beam(b,[-.52,.23,0],[-.35,.244,.028],.014,'#c9a671')
    b.tri([.15,.72,0],[.02,.754,0],[.15,.78,0],ink)
    beam(b,[.15,.70,0],[.44,.21,.005],.005,'#7c7254')
  }
  return b.mesh()
}
// Each permanent freight depot has a short timber wharf. Coordinates here
// also place the delivered crate on its planks, including after a cold return.
const freightQuays=[36,65,108]
function dockPoint(id,along,across,y){
  const p=geography[id],edge=shoreSide(id),len=Math.hypot(...edge),x=edge[0]/len,z=edge[1]/len
  return [p.x+(along+len-.8660254)*x-across*z,y,p.z+(along+len-.8660254)*z+across*x]
}
export const hasFreightQuay=id=>freightQuays.includes(id)
export function dischargePoint(id){
  const p=geography[id],side=shoreSide(id)
  if(freightQuays.includes(id)&&side)return new T.Vector3(...dockPoint(id,1.13,-.20,.283))
  return new T.Vector3(p.x+(side?.[0]??.65)*.59,p.y+.044,p.z+(side?.[1]??.2)*.59)
}
export function freightWharves(){
  const b=new Surface()
  for(const id of freightQuays){
    if(!shoreSide(id))continue
    b.id=id
    const at=(a,c,y)=>dockPoint(id,a,c,y)
    for(let i=0;i<10;i++){
      const a=.67+i*.075
      beam(b,at(a,-.44,.245),at(a,.035,.245),.046,i%3?'#ab8155':'#c89c66')
    }
    for(const a of [.81,1.32])for(const c of [-.42,.015])
      beam(b,at(a,c,-.04),at(a,c,.31),.036,'#796049')
    // The fixed jib and painted weight make the loading point readable offshore.
    beam(b,at(.94,-.39,.26),at(.94,-.39,.91),.048,'#856240')
    beam(b,at(.94,-.39,.88),at(1.38,-.08,.83),.034,'#ba8c50')
    beam(b,at(.94,-.39,.59),at(1.21,-.20,.86),.026,'#966f45')
    beam(b,at(1.36,-.09,.83),at(1.36,-.09,.64),.008,'#725d43')
    const [u,h,v]=at(1.36,-.09,.61);rings(b,u,h,v,[[.032,0],[.034,.035]],6,'#c59343')
  }
  return b.mesh()
}
export function receiptCrate(){
  const b=new Surface();boundChest(b,0,0,0,1.25);return b.mesh()
}

export function regionalPosition(node){
  if(node.tile!=null){const p=geography[node.tile],offset=node.offset??[0,0];return {x:p.x+offset[0]*hexRadius,y:node.elevation??p.y,z:p.z+offset[1]*hexRadius}}
  return {...gridPoint(node.col,node.row),y:.40}
}
function saltPalm(b,x,y,z,size,n){
  const tip=[x+.067*size,y+size*.78,z]
  beam(b,[x,y,z],tip,.044*size,'#a77d50')
  for(let i=0;i<7;i++){
    const a=i*.898+n,dx=Math.cos(a)*size,dz=Math.sin(a)*size
    const mid=[tip[0]+dx*.23,tip[1]+size*.15,tip[2]+dz*.23],end=[tip[0]+dx*.49,tip[1]-.06*size,tip[2]+dz*.49]
    const left=[mid[0]-dz*.09,mid[1]-.04,mid[2]+dx*.09],right=[mid[0]+dz*.09,mid[1]-.04,mid[2]-dx*.09]
    for(const side of [left,right]){const tint=i%2?'#71814f':'#60856a';b.tri(tip,side,mid,tint);b.tri(mid,side,end,tint)}
  }
}
function shadeCanopy(b,x,y,z,canvas='#a26156'){
  for(const dx of [-.30,.30])for(const dz of [-.20,.20])beam(b,[x+dx,y,z+dz],[x+dx,y+.32,z+dz],.017,'#785239')
  for(let i=0;i<4;i++){
    const a=x-.33+i*.165,c=a+.165,tint=i%2?'#e4c499':canvas
    b.quad([a,y+.35,z-.23],[c,y+.35,z-.23],[c,y+.43,z],[a,y+.43,z],tint)
    b.quad([a,y+.43,z],[c,y+.43,z],[c,y+.33,z+.23],[a,y+.33,z+.23],tint)
  }
}
function sandRidge(b,x,y,z,seed){
  const angle=-.50+.26*noise(seed),radius=.47+.30*noise(seed+13),ridge=[]
  for(let i=0;i<7;i++){
    const s=i/3-1,h=(1-s*s)*(.15+.19*noise(seed+3)),bend=s*s*.38+s*.08
    const pt=(d,lift)=>[x+s*radius*Math.cos(angle)-(d+bend)*Math.sin(angle),y-.06+lift,z+s*radius*Math.sin(angle)+(d+bend)*Math.cos(angle)]
    ridge.push([pt(-.46*(1-s*s),0),pt(-.095*(1-s*s),h*.89),pt(0,h),pt(.25*(1-s*s),0)])
  }
  for(let i=1;i<ridge.length;i++){
    const [a,l,m,c]=ridge[i-1],[aa,ll,mm,cc]=ridge[i]
    b.quad(a,l,ll,aa,'#e1b689');b.quad(l,m,mm,ll,'#efcb9a');b.quad(m,c,cc,mm,'#c18b6a')
  }
}
// Match the radial slope of the rendered desert hex so tracks and drifts meet the ground.
function marchGround(u,v){
  const {row,col}=gridCell(u,v)
  let nearest
  for(let j=row-1;j<=row+1;j++)for(let k=col-1;k<=col+1;k++){
    const q=regionalPosition({col:k,row:j})
    if(!nearest||Math.hypot(q.x-u,q.z-v)<Math.hypot(nearest.x-u,nearest.z-v))nearest=q
  }
  const du=u-nearest.x,dv=v-nearest.z
  for(let j=0;j<6;j++){
    const a=corner(nearest,j),c=corner(nearest,(j+1)%6)
    const ax=a[0]-nearest.x,az=a[1]-nearest.z,cx=c[0]-nearest.x,cz=c[1]-nearest.z,det=ax*cz-az*cx
    const l=(du*cz-dv*cx)/det,r=(dv*ax-du*az)/det
    if(l>=-.00001&&r>=-.00001){
      const rim=q=>.24+noise(Math.round(q[0]*70)+Math.round(q[1]*90))*.055
      return nearest.y+l*(rim(a)-nearest.y)+r*(rim(c)-nearest.y)
    }
  }
  return nearest.y
}

// Red Notch is an east-west teamsters' cut. The rear brow and lower near spur
// leave the height and centre of an actual passing salt train free.
function redNotch(b,p){
  const at=(u,v,h)=>[p.x+u,marchGround(p.x+u,p.z+v)+h,p.z+v]
  const lane=[[-1.68,.24],[-1.31,.16],[-.87,.08],[-.38,.025],[0,.015],[.42,.05],[.87,.12],[1.26,.14],[1.67,.115]]
  gardenStrip(b,at,lane,.33,.018,'#c28760')
  // Compacted clay and dark wheel grooves stay distinct under pale blown sand.
  gardenStrip(b,at,lane,.285,.027,'#be916a')
  for(const dz of [-.155,.155])
    gardenStrip(b,at,lane.map(([u,v])=>[u,v+dz]),.024,.039,'#895f47')
  for(const [dx,dz,w,d,h,lean] of [
    [.06,-.77,.91,.38,1.06,.15],[-.79,-.64,.52,.34,.61,.11],
    [-.43,.86,.72,.30,.46,-.12],[.34,.78,.31,.23,.27,-.065]
  ]){
    const [x,y,z]=at(dx,dz,-.075)
    rings(b,x,y,z,[[w,0,d],[w*1.03,h*.16,d*.99,0,0,'#aa6853'],
      [w*.89,h*.34,d*.85,lean*.35,0,'#c98361'],
      [w*.70,h*.51,d*.64,lean*.52,0,'#a95f4c'],
      [w*.78,h*.62,d*.78,lean*.72,.025,'#e5a478'],
      [w*.68,h*.80,d*.71,lean,.027,'#ce875d'],
      [w*.49,h*.98,d*.53,lean*1.2,0,'#dfa579'],
      [w*.35,h,d*.40,lean*1.3,0,'#ecbe8f']],9,'#a66854',.17,.13,39+Math.round(w*100))
  }
}

// During a dust tide, the crosswind lays three tapering sand tongues over the
// wheel grooves. A crest and a steep lee face keep the shape legible at rest.
export function notchDrifts(){
  const b=new Surface(),p=regionalPosition(ochre.nodes.pass)
  b.id='pass'
  for(const [offset,start,reach,height,width] of [
    [-.78,-.63,.83,.10,.25],[-.27,-.60,1.34,.15,.40],[.86,-.45,.81,.065,.20]
  ]){
    let prev
    for(let i=0;i<=8;i++){
      const t=i/8,bulge=Math.sin(Math.PI*t),z=start+reach*t
      const crest=offset+.26*bulge+.41*t,w=width*bulge,h=height*bulge
      const row=[[-w,.044],[-w*.42,.044+h*.65],[0,.044+h],[w*.56,.044]].map(([dx,dy])=>{
        const x=p.x+crest+dx,v=p.z+z
        return [x,marchGround(x,v)+dy,v]
      })
      if(prev){
        b.quad(prev[0],row[0],row[1],prev[1],'#dcb684')
        b.quad(prev[1],row[1],row[2],prev[2],'#e9c593')
        b.quad(prev[2],row[2],row[3],prev[3],'#c69870')
      }
      prev=row
    }
  }
  return b.mesh()
}

// Rose Steps reads from the high, dry ridge down through a settling pool and a crystal pan.
function roseYard(b,p){
  const {x,y,z}=p
  for(const [dx,dz,rx,rz,level,brine] of [
    [.30,-.77,.76,.36,.26,'#9ab5a6'],[.62,-.39,.60,.29,.18,'#d4a89b'],[.75,-.06,.49,.21,.11,'#eed2b6']
  ]){
    rings(b,x+dx,y-.16,z+dz,[[rx*1.07,0,rz*1.1],[rx,level+.12,rz,0,0,'#b97958'],
      [rx*.98,level+.17,rz*.96,0,0,'#f3ddbf'],[rx*.84,level+.17,rz*.80,0,0,'#fff1d3'],
      [rx*.79,level+.13,rz*.72,0,0,brine]],8,'#c88d70',.28,.11,8)
  }
  // The dark mouth of the adobe cool room stays visible under its stepped sun parapet.
  const u=x+.17,v=z-.27
  rings(b,u,y-.05,v,[[.34,0,.26],[.30,.51,.22],[.31,.55,.23,0,0,'#f2c28b'],
    [.26,.58,.20],[.22,.70,.16,.02,0,'#cb855e']],4,'#b97453',Math.PI/4)
  slit(b,u+.01,y,v+.19,1,0,.075,.29,'#573e35')
  beam(b,[u-.10,y+.29,v+.19],[u+.11,y+.29,v+.19],.020,'#e0ad79')
  for(const dx of [-.105,.105])beam(b,[u+dx,y,v+.187],[u+dx,y+.30,v+.187],.019,'#d8a57a')
  const awning=[[x-.55,y+.43,z+.07],[x-.50,y+.67,z-.40],[u+.13,y+.56,v+.08]]
  for(const [a,h,c] of awning)beam(b,[a,y-.08,c],[a,h+.045,c],.021,'#734d34')
  const belly=[x-.25,y+.42,z-.13]
  for(let i=0;i<3;i++){
    const a=awning[i],d=awning[(i+1)%3]
    b.tri(a,belly,d,i===1?'#853e38':'#b45544')
    beam(b,a,d,.009,'#e9bd84')
  }
  // Sun-dried cones and a timber packing saddle beneath the triangular shade.
  for(const [dx,dz,h] of [[-.42,-.42,.20],[-.63,-.46,.32],[-.63,-.24,.15]])
    rings(b,x+dx,y-.045,z+dz,[[h*.83,0,h*.65],[h*.59,h*.37,h*.51,.025,0,'#e0b8af'],
      [.022,h,.03,.04,0,'#fff1d5']],6,'#d4a998',.31)
  rings(b,x-.30,y-.05,z+.06,[[.22,0,.13],[.20,.18,.13],[.22,.21,.14,0,0,'#b98953']],4,'#815c42',.7)
  // The packer stands between the weighing bench and the rear animal's pannier.
  const worker=x-.48,ground=y-.046,side=z+.13
  for(const dx of [-.037,.037])beam(b,[worker+dx,ground,side],[worker+dx,ground+.13,side],.026,'#734e3c')
  rings(b,worker,ground+.066,side,[[.073,0,.051],[.059,.12,.043],[.071,.17,.046]],6,'#486963',.3)
  rings(b,worker,ground+.23,side,[[.047,0,.045],[.055,.046,.049],[.055,.082,.045,0,0,'#d3a06c']],7,'#9e684b')
  rings(b,worker,ground+.285,side,[[.062,0,.055],[.070,.036,.060],[.043,.059,.047,.012,0,'#e7bb8a']],7,'#ce8d60',.1)
  beam(b,[worker-.049,ground+.215,side],[x-.58,ground+.21,z+.22],.021,'#b78157')
  beam(b,[worker+.051,ground+.21,side],[x-.35,ground+.185,z+.11],.021,'#b78157')
  for(const dx of [.50,.63,.76])
    rings(b,x+dx,y+.08,z-.04,[[.059,0,.04],[.031,.094,.03],[0,.13]],5,'#fff1d5',dx)
  for(const [id,length,dye] of [['pass',2.05,'#b4815b'],['well',1.84,'#cdac79']]){
    const dest=regionalPosition(ochre.nodes[id]),d=Math.hypot(dest.x-x,dest.z-z)
    const dx=(dest.x-x)/d,dz=(dest.z-z)/d
    let previous
    for(let j=0;j<=16;j++){
      const t=j/16,at=t*length,half=.115-.052*t
      const edge=n=>{const a=x-.27+dx*at-dz*n,c=z+.36+dz*at+dx*n;return [a,marchGround(a,c)+.018,c]}
      const row=[edge(-half),edge(half)]
      if(previous)b.quad(previous[1],row[1],row[0],previous[0],dye)
      previous=row
    }
  }
  for(const [dx,dz,r] of [[-1.52,.15,.092],[-1.65,.14,.062],[-2.03,.18,.078]]){
    rings(b,x+dx,marchGround(x+dx,z+dz),z+dz,[[r,0,r*.78],[r*.84,.055,r*.70],[r*.59,.078,r*.57,0,0,'#dcad85']],5,'#a77b60',.28)
  }
  const post=roseArmPivot()
  rings(b,post.x,y-.15,post.z,[[.14,0,.11],[.115,.23,.09],[.075,.26,.06,0,0,'#e7c298']],6,'#b47c58')
  beam(b,[post.x,y,post.z],[post.x,post.y+.07,post.z],.043,'#6d4f3c')
  // Two turquoise water jars mark the well branch beyond the split.
  for(const [dx,dz,s] of [[-.63,.86,.14],[-.83,.88,.105]]){
    const base=marchGround(x+dx,z+dz)
    rings(b,x+dx,base,z+dz,[[s*.55,0],[s,s*.72],[s*.82,s*1.20],[s*.43,s*1.36,undefined,0,0,'#88a89b'],
      [s*.53,s*1.46],[s*.34,s*1.47,undefined,0,0,'#c1b48b'],[s*.30,s*1.40,undefined,0,0,'#3d605c']],7,'#57817b',.3)
  }
}
function roseArmPivot(){
  const p=regionalPosition(ochre.nodes.rose)
  return new T.Vector3(p.x-.95,p.y+.56,p.z+.015)
}
// A booking semaphore: horizontal over the ridge track during a forecast hold, raised for a clear crossing.
// Two timber arms stand across the channel when barred and swing up for passage.
export function slipDayboard(mark){
  const b=new Surface(),p=regionalPosition(ochre.nodes.slip)
  for(const x of [-.25,.25]){
    beam(b,[x,-.06,0],[x,1.04,0],.044,'#866644')
    rings(b,x,.03,0,[[.09,0],[.08,.16]],6,'#9d9179')
    const inward=x<0?1:-1,reach=(mark==='pass'?-.10:.28)*inward,rise=mark==='pass'?.48:-.02
    beam(b,[x,.82,0],[x+reach,.82+rise,.015],.047,'#f0cd8a')
    beam(b,[x+reach*.56,.82+rise*.56,.015],[x+reach*.8,.82+rise*.8,.015],.051,'#815645')
  }
  if(mark==='call'||mark==='sold'){
    beam(b,[-.25,1.04,0],[-.25,1.45,0],.035,'#866644')
    beam(b,[-.29,1.45,0],[.05,1.45,0],.03,'#866644')
    beam(b,[.015,1.44,0],[.015,1.34,0],.014,'#6f634f')
    if(mark==='call'){
      const corners=[[.015,1.35,0],[.18,1.18,0],[.015,1.01,0],[-.15,1.18,0]]
      corners.forEach((a,i)=>beam(b,a,corners[(i+1)%4],.036,'#ffde8f'))
    }else{
      rings(b,.015,1.00,0,[[.085,0],[.115,.045],[.125,.10],[.125,.135,undefined,0,0,'#57665d'],[.119,.185],[.125,.215,undefined,0,0,'#57665d'],[.086,.30]],8,'#c49357')
    }
  }
  const mesh=b.mesh();mesh.position.set(p.x-.52,p.y,p.z-.58);mesh.userData.regionNode='slip'
  return mesh
}
export function roseRoadArm(){
  const b=new Surface()
  for(const [a,c,ink] of [[-.16,.04,'#745140'],[.04,.19,'#bd533e'],[.19,.28,'#f5dab2'],[.28,.40,'#bd533e'],[.40,.50,'#f5dab2']]){
    const end=c===.50?.044:.065
    b.quad([a,-.065,.025],[c,-end,.025],[c,end,.025],[a,.065,.025],ink)
    b.quad([a,.065,-.025],[c,end,-.025],[c,-end,-.025],[a,-.065,-.025],ink)
    b.quad([a,.065,.025],[c,end,.025],[c,end,-.025],[a,.065,-.025],ink)
  }
  rings(b,-.14,-.095,0,[[.076,0,.055],[.11,.07,.068],[.075,.16,.052]],7,'#a47c4a')
  const arm=b.mesh();arm.position.copy(roseArmPivot());arm.rotation.order='YXZ';arm.rotation.y=-.16
  arm.userData.regionNode='rose';return arm
}
export function buildMarch(){
  const b=new Surface(),keys=new Set(),all=[]
  const named=new Map(Object.entries(ochre.nodes).map(([key,n])=>[n.col+','+n.row,key]))
  for(const r of ochre.rows)for(let i=0;i<r.shape.length;i++)keys.add((r.col+i)+','+r.row)
  for(const r of ochre.rows)for(let i=0;i<r.shape.length;i++){
    const col=r.col+i,k=r.shape[i],id=col+','+r.row,node=named.get(id),p=regionalPosition({col,row:r.row}),{x,y,z}=p
    all.push(p);b.id=node??null
    const seed=col*7+r.row*31
    const corners=Array.from({length:6},(_,j)=>corner(p,j))
    for(let j=0;j<6;j++){
      const a=corners[j],c=corners[(j+1)%6],v=(pt,h)=>[pt[0],h,pt[1]]
      const heights=pt=>.24+noise(Math.round(pt[0]*70)+Math.round(pt[1]*90))*.055
      const aa=v(a,heights(a)),cc=v(c,heights(c))
      b.tri([x,y,z],aa,cc,color(k==='s'?'#dcaf85':k==='o'?'#d2ad7d':'#d8a77b',.94+.07*Math.sin(x*.45+z*.32)+noise(seed+j)*.03))
      // Only the perimeter has a cut bank. Interior slopes share their rim.
      const mx=a[0]+c[0]-x,mz=a[1]+c[1]-z,{row:rr,col:nc}=gridCell(mx,mz)
      if(!keys.has(nc+','+rr)){
        const ledge=pt=>[x+(pt[0]-x)*1.04,.09,z+(pt[1]-z)*1.04]
        const lip=pt=>[x+(pt[0]-x)*1.12,-.01,z+(pt[1]-z)*1.12]
        b.quad(aa,cc,ledge(c),ledge(a),'#b98768');b.quad(ledge(a),ledge(c),lip(c),lip(a),'#e3c294')
      }
    }
    // The western approach to the packing yard is worn level by salt trains.
    const roseApproach=col===24&&r.row===2
    if(k==='X'&&!node){
      const h=.65+noise(seed)*.62
      const width=.68+.19*noise(seed+4),lean=.23*(noise(seed+2)-.4)
      rings(b,x,y-.12,z,[[width,0,.52],[width*.75,h*.26,.40,lean,0,'#aa796b'],[width*.67,h*.34,.38,lean,0,'#d2a487'],[width*.57,h*.59,.31,lean,.02,'#a96f58'],[width*.58,h*.66,.34,lean+.03,.02,'#d59e76'],[width*.42,h*.88,.25,lean+.06,.025,'#bc8567'],[width*.31,h,.23,lean+.09,.025,'#e1b58a']],7,'#b27e65',seed,.23,seed)
      if(noise(seed+1)>.45)rings(b,x-.46,y-.09,z+.21,[[.20,0,.18],[.19,.17,.15],[.13,.24,.11,.03,0,'#ddb791']],5,'#b28269',seed)
    }else if(node==='rose'){
      roseYard(b,p)
    }else if((k==='s'||node&&ochre.nodes[node].role==='producer')&&!roseApproach){
      for(let n=0;n<(noise(seed+7)>.46?2:1);n++){
        const u=x+(noise(seed+n*17)-.5)*.65,v=z+(noise(seed+n*23+1)-.5)*.65
        const brine=node?'#b8c8b9':noise(seed+n)<.4?'#cfaaa0':'#e4c5b8'
        rings(b,u,y-.035,v,[[.43,0,.27],[.406,.041,.251,0,0,'#d5a492'],[.37,.060,.218,0,0,'#fff0ce'],[.33,.053,.186,0,0,'#e5c6b2'],[.27,.052,.15,.022,0,brine]],10,'#ebcfb5',seed,.31,seed+n)
        for(let j=0;j<3;j++)rings(b,u+.16+j*.056,y+.02,v+.10,[[.055,0],[.025,.065+j*.018]],4,'#edc6bd',j)
      }
    }else if(k==='o'){
      rings(b,x,y-.06,z,[[.44,0,.32],[.37,.075,.25,0,0,'#72aaa0']],9,'#b8c291',seed,.10,seed)
      for(let j=0;j<3;j++)saltPalm(b,x-.32+j*.18,y-.03,z+.25,.51+noise(seed+j)*.24,seed+j)
    }else if(!node&&!roseApproach){
      if(noise(seed)>.43)sandRidge(b,x,y,z,seed)
      else if(noise(seed+3)>.53)for(let j=0;j<3;j++)rings(b,x+(noise(seed+j)-.5)*.42,y-.06,z+(noise(seed+5+j)-.5)*.37,[[.08,0,.05],[.04,.09,.035]],5,'#bb9071',j)
    }
    if(node){
      const role=ochre.nodes[node].role
      if(role==='producer'&&node!=='rose'){
        shadeCanopy(b,x+.27,y,z-.25,node==='fennec'?'#698682':'#a26156')
        for(const [dx,dz,h] of [[-.24,-.29,.18],[-.10,-.36,.25],[.01,-.28,.13]])
          rings(b,x+dx,y-.005,z+dz,[[h*.88,0,h*.67],[h*.61,h*.40,h*.50,.015,0,'#edcebb'],[.030,h,.021,.025,0,'#fff2dc']],6,'#d6ac9b',seed+dx)
        beam(b,[x-.13,y+.02,z-.06],[x+.02,y+.42,z-.26],.014,'#a3774c')
        beam(b,[x-.24,y+.03,z-.08],[x-.04,y+.03,z-.05],.017,'#ba9261')
      }
      if(role==='well'){saltPalm(b,x-.28,y,z+.18,.84,3);rings(b,x+.14,y,z,[[.18,0],[.18,.17],[.11,.175,undefined,0,0,'#78a99a']],8,'#cdaf80')}
      if(role==='pass')redNotch(b,p)
      if(role==='landing'){
        shadeCanopy(b,x-.23,y,z+.13,'#577e79');pier(b,x+.28,.18,z-.72,.48,-.86)
        // Timber shear legs straddle the slip. The sling carries the load beneath the crossbeam.
        beam(b,[x-.16,y-.04,z-.52],[x+.32,y+.75,z-.74],.048,'#976a44')
        beam(b,[x+.54,.16,z-.97],[x+.32,y+.75,z-.74],.045,'#a27b4f')
        beam(b,[x+.32,y+.71,z-.76],[x+.68,y+.62,z-1.11],.033,'#bc9159')
        // The striped sail loft and hoist read as a quay even when no private lighter is present.
        home(b,x+.26,y,z+.10,.29,-.39,'#59857b','#e0ba88')
        for(const dx of [-.12,.025])rings(b,x+dx,y,z-.20,[[.078,0],[.090,.10],[.068,.175]],8,'#b48860')
        rings(b,x+.63,y+.54,z-1.06,[[.047,0],[.050,.08]],7,'#9b793f')
      }
    }
  }
  const yard=regionalPosition(ochre.nodes.market);b.id='market'
  const {x,y,z}=yard
  home(b,x,y,z,.35,.14,'#86594a','#e3bd92')
  rings(b,x-.09,y+.25,z-.05,[[.06,0],[.055,.27],[.067,.28],[.065,.31]],4,'#956b56',.32)
  for(const end of [-.17,.17]){
    beam(b,[x+end,y,z+.17],[x+end,y+.25,z+.24],.018,'#846744')
    beam(b,[x+end,y,z+.30],[x+end,y+.25,z+.24],.018,'#846744')
  }
  beam(b,[x-.20,y+.25,z+.24],[x+.20,y+.25,z+.24],.016,'#ae8050')

  const mesh=b.mesh();mesh.userData.march=true
  return {mesh,points:all}
}
function saltBales(b,x,y,z,size=1){
  for(const sign of [-1,1]){
    const u=x+sign*.075*size
    rings(b,u,y,z,[[.082*size,0,.089*size],[.091*size,.09*size,.085*size],[.066*size,.16*size,.062*size],[.032*size,.169*size,.027*size,0,0,'#d09b82']],8,'#ead1a5',.22)
    beam(b,[u-.078*size,y+.09*size,z],[u+.078*size,y+.09*size,z],.017*size,'#966446')
    // Across the crown and down the near side, so a bag reads equally on deck or on the jetty.
    b.quad([u-.020*size,y+.171*size,z-.035*size],[u+.020*size,y+.171*size,z-.035*size],
      [u+.020*size,y+.161*size,z+.058*size],[u-.020*size,y+.161*size,z+.058*size],'#386c66')
    b.quad([u-.020*size,y+.161*size,z+.058*size],[u+.020*size,y+.161*size,z+.058*size],
      [u+.020*size,y+.075*size,z+.089*size],[u-.020*size,y+.075*size,z+.089*size],'#386c66')
  }
}
export function hoistedSalt(sling=true){
  const b=new Surface();saltBales(b,0,0,0,1.18)
  if(sling)for(const x of [-.17,.17])for(const z of [-.065,.065])
    beam(b,[x,.075,z],[0,.37,0],.010,'#826648')
  return b.mesh()
}
// A forked sea-green pennon with a wheat-gold chevron travels with the salt relay.
function relayPennon(b,x,y,z){
  const p=(u,v)=>[x+u,y+v,z+u*.67]
  beam(b,p(0,-.33),p(0,.025),.013,'#805c40')
  b.quad(p(0,0),p(-.34,-.035),p(-.245,-.095),p(0,-.084),'#36736c')
  b.quad(p(0,-.084),p(-.245,-.095),p(-.34,-.176),p(0,-.146),'#39786f')
  for(const side of [-.003,.003]){
    const q=(u,v)=>{const a=p(u,v);a[2]+=side;return a}
    b.quad(q(-.083,-.008),q(-.125,-.012),q(-.18,-.088),q(-.137,-.084),'#f3cc83')
    b.quad(q(-.137,-.084),q(-.18,-.088),q(-.12,-.155),q(-.077,-.152),'#f3cc83')
  }
}
function saltLighter(laden){
  const b=new Surface(),sections=[[-.61,.025,.20],[-.44,.19,.16],[-.18,.21,.13],[.20,.21,.13],[.43,.14,.17],[.59,.035,.25]]
  for(let i=1;i<sections.length;i++){
    const [x,a,h]=sections[i-1],[u,c,t]=sections[i]
    for(const d of [-1,1]){
      const plank=(lo,hi,w0,w1,tint)=>b.quad([x,h*lo,d*a*w0],[x,h*hi,d*a*w1],[u,t*hi,d*c*w1],[u,t*lo,d*c*w0],tint)
      plank(.06,.40,.57,.82,'#344e51')
      plank(.40,.86,.82,1,'#477b78')
      plank(.86,1.04,1,1,'#deb57b')
    }
    if(i===3||i===4){
      const along=(v,z,drop=0)=>[x+(u-x)*v,h+(t-h)*v-drop,z]
      const deck=(v,side)=>along(v,side*(a+(c-a)*v))
      const start=i===3?.28:0,end=i===3?1:.40,half=.116
      for(const side of [-1,1]){
        b.quad(deck(start,side),along(start,side*half),along(end,side*half),deck(end,side),'#bb9568')
        b.quad(along(start,side*half),along(start,side*half,.063),along(end,side*half,.063),along(end,side*half),'#795c49')
      }
      b.quad(along(start,-half,.063),along(start,half,.063),along(end,half,.063),along(end,-half,.063),'#795f48')
      const stop=i===3?start:end
      b.quad(along(stop,-half),along(stop,half),along(stop,half,.063),along(stop,-half,.063),'#886849')
      const d=i===3?0:end,e=i===3?start:1
      b.quad(deck(d,-1),deck(d,1),deck(e,1),deck(e,-1),'#ae8b63')
    }else b.quad([x,h,-a],[x,h,a],[u,t,c],[u,t,-c],'#ae8b63')
  }
  // Low sprung canvas over hoops, with the forward well left open for the real load.
  for(const x of [-.46,-.28,-.10])for(const side of [-1,1])
    beam(b,[x,.13,side*.16],[x,.37,side*.16],.015,'#594c3d')
  const hood=[[-.49,.89],[-.46,1],[-.28,1.04],[-.10,1],[-.075,.93]]
  const arch=[[-.18,.35],[-.15,.435],[-.083,.486],[0,.498],[.083,.486],[.15,.435],[.18,.35]]
  for(let i=1;i<hood.length;i++)for(let j=1;j<arch.length;j++){
    const cloth=(k,l)=>[hood[k][0],.34+(arch[l][1]-.34)*hood[k][1],arch[l][0]*hood[k][1]]
    const tint=i===1||i===4?'#e0c893':['#427b83','#578e99','#68a3a5','#74a7a4','#5b8d94','#3b6972'][j-1]
    b.quad(cloth(i-1,j-1),cloth(i,j-1),cloth(i,j),cloth(i-1,j),tint)
  }
  for(const side of [-1,1]){
    const z=side*.208
    beam(b,[-.04,.17,z],[.20,.17,z],.014,'#c99356')
    for(const u of [-.17,.23]){
      beam(b,[u,.18,z],[u+.012,.095,z+side*.019],.010,'#dfbc82')
      rings(b,u+.012,.044,z+side*.019,[[.026,0],[.037,.025],[.032,.074],[.018,.087]],6,'#815b43')
    }
  }
  beam(b,[.37,.18,-.085],[.39,.73,-.085],.014,'#866747')
  relayPennon(b,.39,.78,-.085)
  if(laden)saltBales(b,.12,.148,.025,1.18)
  return b.mesh()
}
export function saltTrain(boat,laden=true){
  if(boat)return saltLighter(laden)
  const b=new Surface(),root=new T.Group(),walk=[]
  for(const [a,x] of [-.38,.32].entries()){
    const tint=a?'#b98960':'#a57852',blanket=a?'#547d78':'#b76849'
    rings(b,x,.18,0,[[.17,0,.090],[.199,.11,.11],[.155,.20,.09]],8,tint,.18)
    rings(b,x-.035,.34,0,[[.111,0,.079],[.083,.080,.061],[.037,.102,.045]],7,tint)
    rings(b,x+.125,.28,0,[[.083,0,.068],[.063,.105,.05,.017],[.046,.21,.042,.058]],7,tint)
    rings(b,x+.215,.463,0,[[.079,0,.04],[.078,.053,.047],[.047,.091,.038,-.022]],7,tint)
    for(const z of [-.028,.028])beam(b,[x+.172,.53,z],[x+.143,.589,z*1.45],.012,'#775744')
    b.quad([x-.12,.35,.06],[x+.085,.36,.06],[x+.09,.247,.12],[x-.13,.24,.12],blanket)
    b.quad([x-.12,.35,-.06],[x+.085,.36,-.06],[x+.09,.247,-.12],[x-.13,.24,-.12],blanket)
    if(laden)for(const side of [-1,1])rings(b,x-.027,.205,side*.105,[[.092,0,.052],[.107,.078,.056],[.061,.137,.039]],7,'#e9cfa3')
    for(const phase of [0,1]){
      const legs=new Surface()
      for(const side of [-1,1]){
        const dx=(phase===0?side:-side)*.113,dz=side*.059
        beam(legs,[dx,0,dz],[dx+.015,-.105,dz],.024,'#9e7856')
        beam(legs,[dx+.015,-.105,dz],[dx-.015,-.195,dz],.017,'#896c50')
        rings(legs,dx-.002,-.200,dz,[[.030,0,.017],[.027,.026,.017]],5,'#785f47')
      }
      const rig=legs.mesh();rig.position.set(x,.205,0);root.add(rig);walk.push({rig,phase:(phase+a)*Math.PI})
    }
  }
  relayPennon(b,-.43,.78,-.044)
  beam(b,[-.15,.49,.012],[.17,.30,.018],.008,'#806a4e')
  root.add(b.mesh());root.userData.walk=walk;return root
}

function timberSkidway(b,origin,surface,loaded){
  const downs=geography[reedbankWard.timber],x=downs.x-origin.x+.20,z=downs.z-origin.z+.50
  // Twin drag tracks curve off the quay lane and over the actual parcel boundary.
  let previous=null
  for(let i=0;i<=10;i++){
    const t=i/10,u=.28+(x+.25-.28)*t+.25*Math.sin(Math.PI*t),v=.31+(z-.14-.31)*t
    const row=[-.075,-.038,.041,.078].map(dx=>[u+dx,surface(u+dx,v).y+.024,v])
    b.id=surface(u,v).id
    if(previous)for(const j of [0,2])b.quad(previous[j],row[j],row[j+1],previous[j+1],'#bba277')
    previous=row
  }
  const y=surface(x,z-.16).y+.018,pt=(u,h,v)=>[x+u,y+h,z+v-u*.30]
  b.id=reedbankWard.timber
  // Receiving skids and a red shear frame. The loading side stays open to the cart track.
  for(const u of [-.30,.31]){
    for(const v of [-.20,.20]){
      const [px,,pz]=pt(u,0,v)
      beam(b,[px,surface(px,pz).y-.02,pz],pt(u,.13,v),.038,'#806447')
    }
    beam(b,pt(u,.09,-.25),pt(u,.13,.23),.041,'#8c6b46')
  }
  for(const v of [-.19,.18])beam(b,pt(-.37,.075,v),pt(.38,.075,v),.037,'#ae885a')
  beam(b,pt(-.33,0,-.26),pt(-.24,.61,.01),.042,'#97573d')
  beam(b,pt(-.33,0,.27),pt(-.24,.61,-.01),.042,'#ad6a48')
  beam(b,pt(-.43,.53,0),pt(.11,.60,0),.037,'#c6a26c')
  rings(b,x+.08,y+.48,z-.024,[[.042,0],[.045,.085]],7,'#695942')
  if(loaded){
    // One raft, shown here until it sells at the cooper or becomes planking at the bend.
    for(const [v,h,end] of [[-.106,.19,.40],[.080,.19,.35],[-.018,.33,.43]]){
      const ring=(u,r)=>Array.from({length:7},(_,i)=>pt(u,h+r*Math.cos(i*tau/7),v+r*Math.sin(i*tau/7)))
      const a=ring(-.41,.093),c=ring(end,.087),heart=ring(end+.004,.037)
      for(let i=0;i<7;i++){
        const k=(i+1)%7
        b.quad(a[i],a[k],c[k],c[i],['#bc895c','#a2764d','#885e40','#81593e','#936747','#a97950','#c39568'][i])
        b.quad(c[i],c[k],heart[k],heart[i],'#ecc691')
        b.tri(heart[i],heart[k],pt(end+.005,h,v),'#bd8b56')
        b.tri(a[k],a[i],pt(-.41,h,v),'#d7b180')
      }
    }
    for(const u of [-.16,.18]){
      const hoop=[[-.16,.15],[-.18,.22],[-.081,.38],[-.01,.423],[.054,.39],[.16,.23],[.15,.15]]
      for(let i=1;i<hoop.length;i++){
        const [v,h]=hoop[i-1],[w,j]=hoop[i]
        b.quad(pt(u-.018,h,v),pt(u+.018,h,v),pt(u+.018,j,w),pt(u-.018,j,w),'#65503b')
      }
    }
    beam(b,pt(.08,.48,0),pt(.08,.32,-.005),.012,'#756146')
  }else{
    // Coil the tackle on its peg while the slings and skids stand clear.
    beam(b,pt(.08,.48,0),pt(-.23,.32,.05),.010,'#8d7755')
  }
}

function wardLane(b,stops,surface,width=1){
  let last=null
  for(let i=1;i<stops.length;i++){
    const a=stops[i-1],c=stops[i],length=Math.hypot(c[0]-a[0],c[1]-a[1]),steps=Math.ceil(length/.09)
    for(let j=i===1?0:1;j<=steps;j++){
      const t=j/steps,x=a[0]+(c[0]-a[0])*t,z=a[1]+(c[1]-a[1])*t
      const verge=.128+.014*Math.sin(x*5+z*3)
      const row=[-verge,-.077,-.049,.049,.077,verge].map(d=>{
        const u=x+width*d*(c[1]-a[1])/length,v=z-width*d*(c[0]-a[0])/length
        return [u,surface(u,v).y+.023,v]
      })
      b.id=surface(x,z).id
      // The pale wheel runs frame a worn, grass-tinted crown; the shoulders
      // follow the same sampled ground as the road across parcel boundaries.
      if(last){
        const shoulder=color('#a7a378',.97+.055*Math.sin(x*2.1-z*1.6))
        const paints=[shoulder,'#d0b386','#baa87b','#d0b386',shoulder]
        for(let h=0;h<paints.length;h++)b.quad(last[h],row[h],row[h+1],last[h+1],paints[h])
      }
      last=row
    }
  }
}

// The open weighing porch is reached from the loft by the Rowan road.
function rowanPorch(){
  const p=geography[reedbankWard.weighhouse]
  return {x:p.x-.36,y:p.y+.13,z:p.z-.44}
}
function wardSurface(origin){
  const parcels=[reedbankWard.quay,reedbankWard.estate,reedbankWard.timber,reedbankWard.weighhouse]
  const faces=[]
  for(const id of parcels){
    const p=geography[id],centre=[p.x,p.y,p.z],edge=Array.from({length:6},(_,i)=>perimeter(p,i))
    const mid=edge.map(([x,y,z])=>[p.x+(x-p.x)*.60,p.y+(y-p.y)*.12,p.z+(z-p.z)*.60])
    for(let i=0;i<6;i++){
      const k=(i+1)%6
      faces.push([id,centre,mid[i],mid[k]],[id,mid[i],edge[i],edge[k]],[id,mid[i],edge[k],mid[k]])
    }
  }
  return function surface(x,z){
    for(const [id,a,c,d] of faces){
      const dx=x+origin.x-a[0],dz=z+origin.z-a[2],ux=c[0]-a[0],uz=c[2]-a[2],vx=d[0]-a[0],vz=d[2]-a[2],det=ux*vz-uz*vx
      const u=(dx*vz-dz*vx)/det,v=(ux*dz-uz*dx)/det
      if(u>=-.0001&&v>=-.0001&&u+v<=1.0001)return {id,y:a[1]+u*(c[1]-a[1])+v*(d[1]-a[1])}
    }
    return {id:reedbankWard.quay,y:.17}
  }
}

function rowanRoad(origin,farm){
  const porch=rowanPorch(),x=porch.x-origin.x,z=porch.z-origin.z
  return [[farm.x-origin.x+.41,farm.z-origin.z-.53],[farm.x-origin.x+.61,farm.z-origin.z-.28],
    [farm.x-origin.x+.58,farm.z-origin.z+.38],[x-.27,z-.19],[x-.27,z+.04]]
}

// Cut the timber threshold where the cart road actually crosses the parcel boundary.
function cartThreshold(b,road,surface,planned){
  const [a,c]=road.slice(2,4),dx=c[0]-a[0],dz=c[1]-a[1],length=Math.hypot(dx,dz)
  const dir=[dx/length,dz/length]
  let t=0
  while(t<1&&surface(a[0]+dx*t,a[1]+dz*t).id!==reedbankWard.weighhouse)t+=1/48
  const point=(along,side,h)=>{
    const x=a[0]+dx*t+along*dir[0]+side*dir[1],z=a[1]+dz*t+along*dir[1]-side*dir[0]
    return [x,surface(x,z).y+h,z]
  }
  if(!planned){
    for(let i=0;i<9;i++){
      const u=-.46+i*.106,at=point(u,0,0);b.id=surface(at[0],at[2]).id
      b.quad(point(u,-.23,.058),point(u+.101,-.23,.058),point(u+.101,.23,.058),point(u,.23,.058),i%3?'#b99565':'#caa877')
    }
  }
  for(const side of [-1,1]){
    for(const u of [-.40,.40]){
      const base=point(u,side*.24,.015);b.id=surface(base[0],base[2]).id
      if(planned){
        beam(b,base,point(u,side*.24,.24),.016,'#ad7549')
        beam(b,point(u,side*.24,.19),point(u,side*.24,.26),.019,'#f3d99b')
      }else{
        rings(b,...base,[[.075,0,.066],[.068,.12,.060],[.051,.16,.049]],6,'#a39b84')
        beam(b,point(u,side*.24,.13),point(u,side*.24,.30),.034,'#796047')
        rings(b,...point(u,side*.24,.285),[[.054,0],[.049,.052]],6,'#508079')
      }
    }
    if(!planned){
      // Split the guide rail at the boundary so each half picks its own holding.
      for(const [s,e] of [[-.40,0],[0,.40]]){
        const mid=point((s+e)/2,side*.24,0);b.id=surface(mid[0],mid[2]).id
        beam(b,point(s,side*.24,.23),point(e,side*.24,.23),.024,'#aa8859')
      }
    }
  }
}

export function rowanSurvey(){
  const b=new Surface(),origin=regionalPosition(ochre.nodes.market),farm=geography[reedbankWard.estate]
  const road=rowanRoad(origin,farm),surface=wardSurface(origin)
  for(const [i,[x,z]] of road.entries()){
    const y=surface(x,z).y
    beam(b,[x,y+.02,z],[x,y+.28,z],.018,'#9c7148')
    if(i===road.length-1)continue
    const [u,v]=road[i+1],dy=surface(u,v).y
    beam(b,[x,y+.23,z],[(x+u)/2,(y+dy)/2+.14,(z+v)/2],.011,'#f4d99b')
    beam(b,[(x+u)/2,(y+dy)/2+.14,(z+v)/2],[u,dy+.23,v],.011,'#f4d99b')
  }
  cartThreshold(b,road,surface,true)
  const porch=rowanPorch(),x=porch.x-origin.x,z=porch.z-origin.z
  for(const u of [-.30,.30]){
    for(const v of [-.19,.19])beam(b,[x+u,surface(x+u,z+v).y,z+v],[x+u,porch.y+.44,z+v],.018,'#986e45')
    for(const v of [-.19,.19])beam(b,[x+u,porch.y+.44,z+v],[x+u,porch.y+.60,z],.013,'#f4d99b')
  }
  beam(b,[x-.30,porch.y+.60,z],[x+.30,porch.y+.60,z],.011,'#f4d99b')
  const mesh=b.mesh();mesh.position.set(origin.x,0,origin.z);return mesh
}

function weighhouse(b,origin,surface,farm){
  const parts={start:b.positions.length}
  const porch=rowanPorch(),x=porch.x-origin.x,z=porch.z-origin.z,y=porch.y
  const pt=(u,h,v)=>[x+u,y+h,z+v]
  const road=rowanRoad(origin,farm)
  wardLane(b,road,surface,2.25)
  cartThreshold(b,road,surface,false)
  parts.roadEnd=b.positions.length
  b.id=reedbankWard.weighhouse
  // Open salt bench and a counterweighted scale. The two painted gables face the road.
  for(const u of [-.26,.26])for(const v of [-.16,.16]){
    const base=surface(x+u,z+v).y-.022
    rings(b,x+u,base,z+v,[[.070,0],[.059,Math.max(.026,y-base)]],6,'#a29c87')
    beam(b,pt(u,0,v),pt(u,.46,v),.027,'#71533c')
  }
  for(let j=0;j<7;j++){
    const u=-.30+j*.085
    b.quad(pt(u,.04,-.19),pt(u+.081,.04,-.19),pt(u+.081,.04,.19),pt(u,.04,.19),j%2?'#b58e65':'#c8a47a')
  }
  // The receiving skid projects beyond the eaves so the lane ends at visible cargo.
  for(const u of [.015,.34])beam(b,pt(u,-.055,.15),pt(u,.045,.46),.033,'#645242')
  for(let j=0;j<4;j++){
    const v=.185+j*.071
    b.quad(pt(-.08,.054,v),pt(.40,.054,v),pt(.40,.054,v+.067),pt(-.08,.054,v+.067),j%2?'#59665d':'#68776c')
  }
  for(const v of [.245,.395])beam(b,pt(-.51,-.10,v),pt(-.075,.055,v),.021,'#ad8b61')
  parts.frameEnd=b.positions.length
  for(const side of [-1,1]){
    b.quad(pt(-.34,.44,.23*side),pt(.34,.44,.23*side),pt(.34,.60,0),pt(-.34,.60,0),side>0?'#528783':'#75a29c')
    b.tri(pt(side*.265,.44,-.16),pt(side*.265,.44,.16),pt(side*.265,.59,0),'#d7b987')
    beam(b,pt(-.34,.44,.23*side),pt(.34,.44,.23*side),.017,'#bc996f')
    for(const u of [-.21,0,.21])beam(b,pt(u,.445,.23*side),pt(u,.605,0),.007,'#668a7d')
    beam(b,pt(-.26,.25,side*.16),pt(-.13,.44,side*.16),.016,'#977450')
  }
  // A painted salt-crystal trade sign identifies the public receiving bay even when empty.
  // Keep it flat on the canopy so it cannot be mistaken for stored cargo.
  for(const side of [-1,1]){
    const paint=(u,v)=>pt(u,.60-.16*v/.23+.004,side*v)
    const left=paint(-.15,.16),low=paint(-.014,.196),right=paint(.15,.155)
    const first=paint(-.082,.065),notch=paint(-.013,.112),peak=paint(.061,.027)
    b.tri(left,first,low,'#f3d2ac')
    b.tri(first,notch,low,'#d6a18c')
    b.tri(low,peak,notch,'#fff0ce')
    b.tri(low,right,peak,'#ebbc9b')
  }
  beam(b,pt(-.34,.60,0),pt(.34,.60,0),.020,'#d5bb8c')
  // The cream and teal valance breaks up the long roof edge at district scale.
  for(let j=0;j<5;j++){
    const u=-.32+j*.127
    b.quad(pt(u,.44,.233),pt(u+.124,.44,.233),pt(u+.124,.405,.233),pt(u,.405,.233),j%2?'#e0c695':'#456e68')
    b.tri(pt(u,.405,.233),pt(u+.124,.405,.233),pt(u+.062,.378,.233),j%2?'#e0c695':'#456e68')
  }
  beam(b,pt(-.25,.31,.16),pt(-.25,.31,.33),.018,'#af8b58')
  beam(b,pt(-.25,.31,.32),pt(.10,.31,.32),.015,'#665744')
  for(const u of [-.23,.075]){
    beam(b,pt(u,.30,.32),pt(u-.04,.20,.32),.006,'#76634b')
    beam(b,pt(u,.30,.32),pt(u+.04,.20,.32),.006,'#76634b')
    rings(b,x+u,y+.18,z+.32,[[.037,0],[.064,.024]],7,'#cbac6e')
  }
  return {...parts,end:b.positions.length,x,y,z}
}

// A loading apron marks the physical end of the smokehouse berth. Its visible
// boards select the market; the unpaved ground beyond still selects its parcel.
function quayThreshold(b,surface){
  b.id='market'
  const pt=(along,across,lift=0)=>{
    const x=-.48+along*.78-across*.625,z=-.34+along*.625+across*.78
    return [x,Math.max(.182,surface(x,z).y)+.041+lift,z]
  }
  for(let i=0;i<9;i++){
    const at=-.42+i*.084
    b.quad(pt(at,-.245),pt(at+.080,-.245),pt(at+.080,.245),pt(at,.245),i%3?'#b68f63':'#cba676')
  }
  for(const along of [-.38,.28]){
    const foot=pt(along,-.26)
    rings(b,...foot,[[.049,-.03],[.057,.115],[.054,.145],[.034,.155]],6,'#6b6350',.2)
  }
  const heel=pt(-.32,.26)
  beam(b,heel,[heel[0],heel[1]+.39,heel[2]],.031,'#765641')
  b.quad([heel[0]-.012,heel[1]+.36,heel[2]],[heel[0]+.23,heel[1]+.34,heel[2]],[heel[0]+.18,heel[1]+.245,heel[2]],[heel[0]-.012,heel[1]+.265,heel[2]],'#57877b')
}

// The drying yard occupies the headrig beside the paid floor. Its trestles are
// empty equipment; marketLoads alone supplies visible stock from the ledger.
function dryingYard(b,x,z,surface,roofed){
  const yardX=x-.76,yardZ=z-.26
  const at=(u,v,h=0)=>[yardX+u,surface(yardX+u,yardZ+v).y+.027+h,yardZ+v]
  const edge=[[-.40,-.26],[.24,-.29],[.40,-.13],[.37,.25],[-.22,.33],[-.45,.16]]
  const centre=at(0,0)
  for(let i=0;i<edge.length;i++){
    const a=edge[i],c=edge[(i+1)%edge.length]
    b.tri(centre,at(...a),at(...c),i%3?'#c4aa86':'#ccb791')
    if(i===0||i===5)beam(b,at(...a,.034),at(...c,.034),.038,'#a8997c')
  }
  for(const v of [-.135,.10]){
    for(const u of [-.25,.12])beam(b,at(u,v,-.018),at(u,v,.16),.032,'#786149')
    beam(b,at(-.31,v,.15),at(.19,v,.15),.038,'#986c47')
  }
  for(let i=0;i<6;i++){
    const u=-.28+i*.082
    b.quad(at(u,-.18,.18),at(u+.069,-.18,.18),at(u+.069,.15,.18),at(u,.15,.18),'#c29967')
  }
  if(!roofed)return
  // A separate loading bay opens onto the yard. Two sailcloth panels hang
  // from a timber ridge, with a clear cart passage at the front.
  for(const u of [-.34,.22]){
    for(const v of [-.23,.19])beam(b,at(u,v,-.018),at(u,v,.414),.028,'#805f43')
    beam(b,at(u,-.25,.409),at(u,.22,.409),.026,'#8b684b')
    beam(b,at(u,-.21,.42),at(u,-.05,.56),.019,'#805f43')
    beam(b,at(u,-.05,.56),at(u,.20,.413),.019,'#805f43')
  }
  for(const [left,right,tint] of [[-.41,-.055,'#507e76'],[-.055,.29,'#e2c899']]){
    b.quad(at(left,-.29,.45),at(right,-.29,.45),at(right,-.05,.58),at(left,-.05,.58),tint)
    b.quad(at(left,-.05,.58),at(right,-.05,.58),at(right,.25,.42),at(left,.25,.42),tint)
    b.quad(at(left,.25,.42),at(right,.25,.42),at(right,.245,.36),at(left,.245,.36),tint)
  }
}

// The estate lane follows the triangles used by buildLand, from the low wharf onto Amber's headrig.
function reedbankWardMesh(b,origin,level,style,parts,yard){
  // Spans address only the boards or canopy. The road, stone feet and earlier floor stay fixed.
  function mark(start){parts.push([start,b.positions.length])}
  const surface=wardSurface(origin)
  const farm=geography[reedbankWard.estate],fx=farm.x-origin.x,fz=farm.z-origin.z
  const stops=[[-.72,-.47],[-.42,-.27],[-.12,.04],[.28,.31],[.62,.46],[fx-.21,fz-.69],[fx+.18,fz-.72],[fx+.41,fz-.53]]
  wardLane(b,stops,surface)
  quayThreshold(b,surface)
  if(yard)timberSkidway(b,origin,surface,yard==='loaded')
  const district=level===2?weighhouse(b,origin,surface,farm):null
  b.id=reedbankWard.estate
  const x=fx+.035,z=fz-.51,y=farm.y+.035
  // Retain the field rows and the cottage. Even the unbuilt headrig has a small handcart.
  const cartX=x-.94,cartZ=z+.22,axle=surface(cartX,cartZ).y+.092
  for(const side of [-1,1]){
    const wheelZ=cartZ+side*.095
    for(let i=0;i<8;i++){
      const rim=(j,d)=>[cartX+Math.cos(j*Math.PI/4)*.09,axle+Math.sin(j*Math.PI/4)*.09,wheelZ+side*d]
      b.quad(rim(i,0),rim(i+1,0),rim(i+1,.022),rim(i,.022),'#665844')
      b.tri([cartX,axle,wheelZ+side*.022],rim(i,.022),rim(i+1,.022),i%2?'#9b7350':'#a87e54')
    }
    beam(b,[cartX-.10,axle+.04,wheelZ],[cartX+.29,axle+.097,wheelZ],.017,'#967349')
    beam(b,[cartX-.13,axle+.10,wheelZ],[cartX+.08,axle+.10,wheelZ],.026,'#b59162')
  }
  for(const dx of [-.08,0,.08])beam(b,[cartX+dx,axle+.05,cartZ-.089],[cartX+dx,axle+.05,cartZ+.089],.040,'#caa26e')
  if(!level)return
  dryingYard(b,x,z,surface,level===2)
  // The lane, cart and shade awning retain their land address. Only the built sill upward is the works.
  b.wardBuilding={firstFace:b.tiles.length,x:origin.x+x,y,z:origin.z+z}
  // A public drying floor on staddle stones. The same sill and posts support the upgraded roof.
  for(const dx of [-.29,.29])for(const dz of [-.18,.18]){
    const base=surface(x+dx,z+dz).y-.035
    rings(b,x+dx,base,z+dz,[[.073,0],[.056,y+.072-base],[.085,y+.10-base]],6,'#a6a087')
    beam(b,[x+dx,y+.09,z+dz],[x+dx,y+(level===2?.55:.22),z+dz],.033,'#76553c')
  }
  for(let n=0;n<9;n++){
    const u=x-.354+n*.08,start=b.positions.length
    b.quad([u,y+.15,z-.24],[u+.076,y+.15,z-.24],[u+.076,y+.15,z+.24],[u,y+.15,z+.24],n%2?'#d4af77':'#bb915c')
    if(level===1)mark(start)
  }
  // Fixed drying trays are empty unless marketLoads assigns a real stock unit here.
  for(const dz of [-.105,.095]){
    beam(b,[x-.26,y+.17,z+dz],[x+.14,y+.17,z+dz],.019,'#927352')
    for(const dx of [-.25,.13])beam(b,[x+dx,y+.17,z+dz],[x+dx,y+.17,z+dz+.07],.016,'#927352')
  }
  if(style==='sail'){
    // The low trestles remain visible under the later, streaked sailcloth canopy.
    const pt=(u,h,v)=>[x+u,y+h,z+v]
    for(const u of [-.23,.18]){
      beam(b,pt(u,.15,-.18),pt(u,.32,-.07),.024,'#735838')
      beam(b,pt(u,.15,.16),pt(u,.32,-.07),.024,'#735838')
    }
    beam(b,pt(-.32,.32,-.07),pt(.29,.32,-.07),.025,'#b29670')
    b.quad(pt(-.22,.31,-.09),pt(.17,.31,-.09),pt(.17,.19,.09),pt(-.22,.19,.09),'#799d95')
    if(level===2){
      for(const u of [-.29,.29]){
        beam(b,pt(u,.15,0),pt(u,.76,0),.032,'#795f42')
        beam(b,pt(u,.56,-.23),pt(u,.75,0),.021,'#b29468')
        beam(b,pt(u,.75,0),pt(u,.56,.23),.021,'#b29468')
      }
      const start=b.positions.length
      for(let i=0;i<5;i++){
        const left=-.365+i*.146,right=left+.146,cloth=i%2?'#627f77':'#eed6a7'
        for(const side of [-1,1]){
          b.quad(pt(left,.76,0),pt(right,.76,0),pt(right,.605,side*.16),pt(left,.605,side*.16),cloth)
          b.quad(pt(left,.605,side*.16),pt(right,.605,side*.16),pt(right,.55,side*.275),pt(left,.55,side*.275),cloth)
          b.tri(pt(left,.55,side*.275),pt(right,.55,side*.275),pt((left+right)/2,.48,side*.275),cloth)
        }
      }
      mark(start)
    }
    return district
  }
  if(level===1)return
  // A high ventilated salt loft. Split clay roof, pale vent and indigo shutters face the river.
  const point=(dx,dy,dz)=>[x+dx,y+dy,z+dz]
  for(const side of [-1,1]){
    const start=b.positions.length
    // Overlapping courses throw their own short eave shadows. Keep the open
    // centre vent and the original timber footprint legible from chart height.
    const clays=side>0?['#aa664e','#ae7056','#a66651']:['#bd815d','#c38964','#b87c5e']
    for(let course=0;course<3;course++){
      const low=course/3,high=(course+1)/3
      const tile=(u,v,lift)=>point(u,.53+.19*v+lift,side*(.26-.195*v))
      const offset=course%2*.066
      for(let j=-1;j<6;j++){
        const u=Math.max(-.40,-.40+j*.134+offset),v=Math.min(.40,-.40+(j+1)*.134+offset)
        if(v<=u)continue
        const crown=.008+(j+2)%3*.0018
        b.quad(tile(u,low,.001),tile(v,low,.001),tile(v,low,crown),tile(u,low,crown),'#8a5545')
        b.quad(tile(u,low,crown),tile(v,low,crown),tile(v,high,.002),tile(u,high,.002),clays[(j+course+3)%3])
      }
    }
    mark(start)
    const end=side===1?.055:.33
    b.quad(point(-.33,.23,side*.185),point(end,.23,side*.185),point(end,.49,side*.185),point(-.33,.49,side*.185),'#557d79')
    for(const h of [.29,.365,.44])beam(b,point(-.31,h,side*.19),point(end-.02,h,side*.19),.010,'#adc1a0')
  }
  // The loading end stays open. The projecting davit and hook read at boat height.
  beam(b,point(.29,.17,.16),point(.29,.67,.16),.029,'#78593c')
  beam(b,point(.29,.64,-.04),point(.29,.64,.36),.029,'#b08350')
  beam(b,point(.29,.44,.16),point(.29,.63,.33),.016,'#886342')
  beam(b,point(.29,.65,.34),point(.29,.28,.34),.007,'#695b45')
  beam(b,point(.29,.28,.34),point(.26,.26,.34),.012,'#675749')
  const ventStart=b.positions.length
  for(const u of [-.27,0,.27])beam(b,point(u,.67,0),point(u,.82,0),.021,'#725a43')
  for(const side of [-1,1])b.quad(point(-.34,.77,side*.105),point(.34,.77,side*.105),point(.34,.85,0),point(-.34,.85,0),'#e6c482')
  beam(b,point(.28,.60,0),point(.28,1.03,0),.012,'#66533d')
  b.tri(point(.28,1.02,0),point(.51,.95,-.02),point(.28,.90,0),'#4b8277')
  mark(ventStart)
  return district
}

// Reedbank is part of Galehaven's public salt quay. Both banks retain their footprint at every stage.
export function reedbank(lots,phase='clear',timberUse=null,towSignal=false,ward=0,style=null){
  const b=new Surface(),origin=regionalPosition(ochre.nodes.market)
  b.id='market'
  const channel=[[-1.70,-2.02],[-1.47,-1.64],[-1.18,-1.35],[-1.04,-1.00],[-1.13,-.63],[-1.01,-.32],[-.78,-.08]]
  const widths=[.09,.38,.48,.48,.41,.33,.11]
  function strip(rows,tints){
    for(let i=1;i<rows.length;i++)for(let k=0;k<tints.length;k++)
      b.quad(rows[i-1][k],rows[i][k],rows[i][k+1],rows[i-1][k+1],tints[k])
  }
  // Vary the near and far banks independently around a continuous navigable channel.
  for(const side of [-1,1]){
    const bank=[],path=[],flood=[]
    for(const [i,[x,z]] of channel.entries()){
      const a=channel[Math.max(0,i-1)],c=channel[Math.min(channel.length-1,i+1)]
      const len=Math.hypot(c[0]-a[0],c[1]-a[1]),nx=(c[1]-a[1])/len*side,nz=-(c[0]-a[0])/len*side
      const pt=(offset,y)=>[x+nx*offset,y,z+nz*offset]
      const lip=.09+.014*Math.sin(i),w=widths[i]*(side===1?1:.75)
      bank.push([pt(lip-.055,-.022),pt(lip,.075),pt(lip+.075,.145),pt(lip+w,.15),pt(lip+w+.15,.047),pt(lip+w+.21,-.025)])
      path.push([pt(lip+w*.41,.154),pt(lip+w*.72,.156)])
      if(i>=2&&i<=6){
        const height=[.035,.135,.155,.125,.035][i-2]
        flood.push([pt(-.008,height),pt(lip+(height-.035)*1.25,height)])
      }
    }
    strip(bank,['#a49f80','#83785d','#99a576','#85946b','#b6ad89'])
    if(lots>=1&&side===1){
      // Alder planks retain the worked bank, following its original bend. The
      // dark wet line sits below a bleached rubbing wale, clear of the high walk.
      for(let i=2;i<=4;i++){
        const a=bank[i-1][1],c=bank[i][1]
        const end=(t,h)=>[a[0]+t*(c[0]-a[0]),h,a[2]+t*(c[2]-a[2])]
        for(let j=0;j<4;j++){
          const u=j/4,v=(j+.95)/4
          b.quad(end(u,-.018),end(v,-.018),end(v,.047),end(u,.047),'#526b60')
          b.quad(end(u,.047),end(v,.047),end(v,.105),end(u,.105),j%2?'#997b59':'#a38965')
        }
        beam(b,end(0,.104),end(1,.104),.016,'#ccaf80')
      }
    }
    if(side===-1){
      // Three fans of saltmarsh grass grow in the quieter silt outside the landing.
      for(const i of [1,3,5]){
        const [x,y,z]=bank[i][2]
        for(let j=0;j<7;j++){
          const u=x+.038*(j%3),v=z+.034*Math.floor(j/3),lean=(j-3)*.018
          const tip=[u+lean,y+.085+noise(i*9+j)*.075,v+.04]
          b.tri([u-.016,y-.015,v],[u+.016,y-.015,v],tip,j%2?'#849660':'#a8a75d')
          b.tri([u,y-.012,v-.014],[u,y-.012,v+.016],tip,'#70885e')
        }
      }
    }
    if(phase==='broken'||phase==='highwalk')strip(flood,side===1?['#75aaa3']:['#6ca19c'])
    if(lots>=1&&side===1){
      const raised=phase==='shored'||phase==='highwalk'
      if(raised){
        // Join the two dry ends and bend outside the market awning on timber bents.
        const ends=[3,5].map(i=>path[i][0])
        const joints=[ends[0],[-1.03,.32,-.90],[-1.10,.36,-.67],[-1.04,.32,-.49],ends[1]]
        for(const [i,[px,h,pz]] of joints.entries()){
          if(i===0||i===joints.length-1)continue
          for(const dx of [-.09,.09])beam(b,[px+dx,.02,pz],[px+dx,h+(dx<0?.15:0),pz],.023,'#7b563a')
        }
        for(let i=1;i<joints.length;i++){
          const [ax,ay,az]=joints[i-1],[bx,by,bz]=joints[i]
          const at=(t,dx,dy)=>[ax+(bx-ax)*t+dx,ay+(by-ay)*t+dy,az+(bz-az)*t]
          for(const dx of [-.076,.076])beam(b,at(0,dx,0),at(1,dx,0),.024,'#805a3a')
          if(i===2||i===3)beam(b,at(0,-.09,.14),at(1,-.09,.14),.017,'#e5c993')
          for(let j=0;j<4;j++)b.quad(at(j/4,-.10,.021),at((j+.92)/4,-.10,.021),at((j+.92)/4,.10,.021),at(j/4,.10,.021),j%2?'#e1b784':'#c9955d')
        }
      }
      if(phase==='broken'||raised){
        strip(path.slice(0,4),['#d7b785']);strip(path.slice(5),['#d7b785'])
      }else strip(path,['#d7b785'])
    }
  }
  const piling=(x,z)=>beam(b,[x,-.025,z],[x,.21,z],.025,'#705845')
  function jetty(x,z,n){
    for(let i=0;i<n;i++)b.quad([x-.12,.19,z+i*.063],[x+.12,.19,z+i*.063],[x+.12,.19,z+i*.063+.053],[x-.12,.19,z+i*.063+.053],'#c5996a')
    for(const u of [-.10,.10])for(const d of [0,(n-1)*.063])piling(x+u,z+d)
  }
  jetty(-1.40,-1.13,4)
  // A narrow punt and its painter follow the inside of the bend in all three views.
  const hull=[[-1.09,-.97],[-1.035,-.89],[-1.060,-.72],[-1.12,-.60],[-1.16,-.72],[-1.14,-.90]]
  for(let i=0;i<hull.length;i++){
    const [x,z]=hull[i],[u,v]=hull[(i+1)%hull.length]
    b.quad([x,.030,z],[u,.030,v],[u,.095,v],[x,.095,z],'#975f46')
    b.tri([x,.055,z],[u,.055,v],[-1.10,.055,-.80],'#775a41')
  }
  beam(b,[-1.14,.083,-.82],[-1.045,.083,-.80],.016,'#e4bd87')
  beam(b,[-1.09,.09,-.97],[-1.30,.20,-.96],.006,'#cfb487')
  home(b,-1.54,.15,-1.07,.29,-.38,'#87664d','#e5ca96')
  for(const [x,z,h] of [[-1.94,-1.61,.39],[-1.89,-1.51,.28],[-.85,-1.74,.29]]){
    beam(b,[x,.11,z],[x+.035,.16+h*.58,z],.026,'#795b43')
    rings(b,x+.03,.14+h*.30,z,[[.055,0],[h*.40,h*.23,h*.32],[h*.33,h*.55,h*.30],[.055,h*.66]],7,'#709470',.5)
  }
  if(lots>=1){
    home(b,-.83,.15,-1.43,.39,.33,'#577d78','#edc596')
    // The cooper's bentwood sign and pale door lintel face the towpath.
    beam(b,[-1.01,.44,-1.35],[-1.10,.44,-1.25],.018,'#af885a')
    rings(b,-1.086,.325,-1.27,[[.042,0],[.051,.064],[.040,.102]],6,'#c89b54')
    const keg=(x,z)=>rings(b,x,.15,z,[[.059,0],[.073,.06],[.073,.085,undefined,0,0,'#62675b'],[.058,.13]],8,'#bb884d')
    keg(-.71,-1.15);keg(-.58,-1.24);keg(-.50,-1.16)
    for(const x of [-1.42,-1.18,-.94])beam(b,[x,.24,-1.47],[x+.055,.24,-1.32],.04,'#d9b385')
    beam(b,[-1.42,.23,-1.44],[-.86,.23,-1.44],.047,'#a27c57')
    beam(b,[-1.36,.23,-1.32],[-.81,.23,-1.32],.047,'#a27c57')
  }
  if(lots>=2){
    shadeCanopy(b,-.72,.16,-.80,'#aa5b42')
    for(const x of [-.95,-.69]){
      beam(b,[x,.15,-.48],[x,.38,-.56],.016,'#806340')
      beam(b,[x,.15,-.62],[x,.38,-.56],.016,'#806340')
    }
    beam(b,[-.98,.38,-.56],[-.66,.38,-.56],.018,'#b98952')
    rings(b,-.74,.16,-.79,[[.16,0,.083],[.18,.11,.084],[.18,.13,.084,0,0,'#d4a56e']],4,'#9c754e',.12)
    for(let i=0;i<4;i++)rings(b,-.85+i*.066,.29,-.79,[[.045,0,.03],[.035,.047,.028]],5,i%2?'#dfba88':'#b66e57')
    for(const [x,z,col] of [[-.85,-.55,'#527c7b'],[-.61,-.58,'#bc784d']]){
      rings(b,x,.16,z,[[.036,0],[.057,.12],[.035,.17]],6,col)
      rings(b,x,.32,z,[[.036,0],[.044,.039],[.032,.072]],6,'#bd916b')
    }
    beam(b,[-.52,.16,-.90],[-.52,.86,-.90],.021,'#8d714d')
    b.tri([-.52,.84,-.90],[-.28,.78,-.85],[-.52,.68,-.90],'#b85f43')
  }
  // The outer landing faces the player. A closed boom cuts across the channel;
  // after repair the timber forms a raised plank run beside the original cottages.
  if(phase!=='clear'){
    const x=-1.20,z=-.30
    beam(b,[x,.04,z],[x-.04,.64,z],.036,'#715339')
    if(phase==='warning'||phase==='broken'){
      b.tri([x-.04,.62,z],[x-.32,.55,z-.02],[x-.04,.44,z],'#e1a24f')
      if(towSignal&&phase==='broken'){
        // A slung, open diamond of pale timber is visible edge-on as well as from above.
        const top=[x-.40,1.31,z+.06],left=[x-.64,1.03,z+.09],bottom=[x-.40,.74,z+.06],right=[x-.16,1.03,z+.03]
        beam(b,[x,.17,z],[x,1.53,z],.045,'#76533d')
        beam(b,[x+.04,1.52,z],[x-.43,1.47,z+.06],.033,'#9d754c')
        beam(b,[x-.40,1.48,z+.06],top,.013,'#594b3b')
        for(const [a,c] of [[top,left],[left,bottom],[bottom,right],[right,top]])beam(b,a,c,.050,'#f1cd85')
        beam(b,[x-.51,1.03,z+.08],[x-.29,1.03,z+.04],.033,'#73472f')
      }
      if(phase==='broken'){
        beam(b,[x-.02,.31,z],[x+.56,.10,z-.20],.051,'#8b5040')
        for(const t of [.17,.50,.80]){
          const a=[x+.56*t,.31-.21*t,z-.20*t]
          beam(b,a,[a[0]+.065,a[1]-.024,a[2]-.023],.054,'#efd69e')
        }
        for(const [dx,dz] of [[.22,-.28],[.29,-.19]])beam(b,[x+dx,.04,z+dz],[x+dx+.09,.23,z+dz+.04],.034,'#a57954')
      }
    }else if(phase==='patched'){
      for(let i=0;i<6;i++){
        const u=x+.31+i*.022,v=z-.32+i*.077
        beam(b,[u,.19,v],[u+.22,.19,v-.064],.038,i%2?'#e0b174':'#cda06a')
      }
      beam(b,[x+.56,.18,z-.36],[x+.56,.39,z-.36],.020,'#785a40')
      beam(b,[x+.66,.18,z+.02],[x+.66,.39,z+.02],.020,'#785a40')
      beam(b,[x+.56,.38,z-.36],[x+.66,.38,z+.02],.014,'#ddcda1')
    }
    if(timberUse==='sale'||(!timberUse&&!hasTimberYard(lots,ward))){
      const tx=timberUse==='sale'?-.64:-1.55,tz=timberUse==='sale'?-1.28:-.82
      for(const [dx,h] of [[0,0],[.09,0],[.045,.085]])
        beam(b,[tx+dx,.18+h,tz],[tx+dx+.09,.18+h,tz+.31],.050,'#bd8b52')
    }
  }
  const parts=[]
  const yard=hasTimberYard(lots,ward)?(!timberUse&&(phase==='warning'||phase==='broken')?'loaded':'empty'):null
  const district=lots>0?reedbankWardMesh(b,origin,ward,style,parts,yard):null
  const mesh=b.mesh()
  if(b.wardBuilding)mesh.userData.wardBuilding={...b.wardBuilding,endFace:b.tiles.length}
  mesh.userData.district=district;mesh.userData.wardParts=parts;mesh.position.set(origin.x,0,origin.z);mesh.userData.march=true
  return mesh
}

// Four brass corner shoes surround the sill only while the actual building is inspected.
export function wardCorners(footprint){
  const b=new Surface()
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const x=sx*.47,z=sz*.33
    for(const [dx,dz] of [[-sx*.18,0],[0,-sz*.14]]){
      beam(b,[x,.18,z],[x+dx,.18,z+dz],.027,'#79583b')
      beam(b,[x,.21,z],[x+dx,.21,z+dz],.020,'#ffe5a5')
    }
  }
  const mesh=b.mesh()
  mesh.position.set(footprint.x,footprint.y,footprint.z)
  mesh.castShadow=false
  return mesh
}

// The private survey and the public carpenter's rig share the settled building's sill.
export function wardRig(survey){
  const b=new Surface(),farm=geography[reedbankWard.estate]
  const p=(x,h,z)=>[x,h,z]
  if(survey){
    for(const x of [-.39,.39])for(const z of [-.25,.25]){
      beam(b,p(x,-.09,z),p(x,.22,z),.018,'#794e34')
      beam(b,p(x,.18,z),p(x-Math.sign(x)*.13,.18,z),.021,'#f1d494')
      beam(b,p(x,.18,z),p(x,.18,z-Math.sign(z)*.11),.021,'#f1d494')
    }
  }else{
    // Shear legs and a two-legged sling pick up the cap from the loading end.
    for(const z of [-.37,.38])beam(b,p(.42,-.05,z),p(.30,1.04,-z*.07),.029,'#af8857')
    beam(b,p(.30,1.03,0),p(-.56,.015,-.30),.009,'#aa976e')
    beam(b,p(.30,1.01,.02),p(.55,.025,.49),.009,'#aa976e')
    rings(b,.30,.95,0,[[.045,0],[.047,.065]],7,'#e1c393')
    const first=b.positions.length
    beam(b,p(.30,.95,0),p(.30,.81,0),.009,'#796147')
    for(const z of [-.13,.13])beam(b,p(.30,.81,0),p(.30,.66,z),.009,'#ae9061')
    b.slingStart=first
  }
  const mesh=b.mesh();mesh.position.set(farm.x+.035,farm.y+.035,farm.z-.51)
  if(!survey){
    const attribute=mesh.geometry.getAttribute('position'),start=b.slingStart
    const rest=attribute.array.slice(start)
    mesh.userData.lift=offset=>{
      for(let i=1;i<rest.length;i+=3)if(rest[i]<.90)attribute.array[start+i]=rest[i]+offset
      attribute.clearUpdateRanges();attribute.addUpdateRange(start,rest.length);attribute.needsUpdate=true
    }
  }
  return mesh
}

// Fennec's counterpoised brine scoop. A tarred bucket stays raised while the
// public lining can still work; its frame remains after the salt is racked.
function brineLift(b,charged){
  const p=regionalPosition(ochre.nodes.fennec),x=p.x+.07,y=p.y,z=p.z+.36
  b.id='fennec'
  for(const side of [-1,1])beam(b,[x-.07,y,z+side*.15],[x,y+.69,z+side*.035],.048,'#916346')
  beam(b,[x-.17,y+.015,z-.18],[x+.14,y+.015,z+.18],.045,'#b69166')
  // Low pack skids lead to the side of the brine lift without blocking its bucket.
  // Batch the wood with the original lift so an empty receiver costs no extra draw.
  const rail=(a,c,r,ink)=>beam(b,[p.x+.04+a[0],p.y+a[1],p.z+.81+a[2]],[p.x+.04+c[0],p.y+c[1],p.z+.81+c[2]],r,ink)
  for(const z of [-.12,.12]){
    rail([-.23,.34,z+.10],[.52,.15,z],.047,'#ad774e')
    rail([-.16,-.02,z+.09],[-.16,.32,z+.09],.049,'#785443')
    rail([.40,-.02,z],[.40,.17,z],.047,'#785443')
    rail([.52,.15,z],[.58,.25,z],.043,'#657779')
  }
  rail([.43,.135,-.18],[.43,.135,.18],.049,'#d09b63')
  const h=charged?.94:.58,low=charged?.53:.76
  beam(b,[x-.27,y+low,z],[x+.52,y+h,z],.044,'#bb8e55')
  rings(b,x-.27,y+low-.12,z,[[.085,0,.075],[.115,.10,.095],[.073,.16,.065]],6,'#70685a')
  beam(b,[x+.43,y+h-.035,z],[x+.43,y+h-.29,z],.014,'#694c34')
  rings(b,x+.43,y+h-.42,z,[[.084,0,.074],[.13,.13,.103],[.117,.16,.095,0,0,'#403e35'],[.092,.142,.074,0,0,charged?'#8dbcb4':'#795a42']],8,'#4b4640')
  for(const dz of [-.11,.11])beam(b,[x+.22,y+.12,z+dz],[x+.65,y+.09,z+dz],.035,'#c49b68')
  b.quad([x+.22,y+.11,z-.10],[x+.65,y+.08,z-.10],[x+.65,y+.08,z+.10],[x+.22,y+.11,z+.10],charged?'#81a9a4':'#a78863')
}
// Local wheel track from the eastern pan approach to the receiving side of the well.
export function tamariskTrack(u){
  const p=regionalPosition(ochre.nodes.well)
  return {x:p.x+u,y:p.y+.014,z:p.z+1.44-.12*u}
}
// The plaster and rails sit on the same salt-crusted bench in either plan.
function tamariskWorks(b,works){
  const p=regionalPosition(ochre.nodes.well),x=p.x+.51,y=p.y,z=p.z-.14
  const clay='#af7050',lime='#f1d6a2',wood='#724c36',glaze='#386f6c'
  b.id='well'
  for(const [dx,dz,size] of [[.16,.28,.40],[.35,.33,.22],[-.20,.29,.24],[.44,-.13,.19]]){
    rings(b,x+dx,y+.005,z+dz,[[size,0,size*.48],[size*.88,.019,size*.43]],6,'#e4bc87',dx+.2)
  }
  // Paired wheel ruts lead around the spring to the transfer side of either works.
  // They belong to the yard even when the public cart is away.
  for(const dz of [-.18,.18]){
    for(const [a,c] of [[.28,.63],[.67,1.03],[1.05,1.39]]){
      const rut=(u,v)=>{const t=tamariskTrack(u);return [t.x,t.y,t.z+dz+v]}
      b.quad(rut(a,-.014),rut(c,-.021),rut(c,.013),rut(a,.023),'#c59a68')
    }
  }
  // A chipped saltstone curb edges the descending skid without obstructing the team.
  for(const [dx,dz,s] of [[.38,.57,.09],[.51,.64,.12],[.63,.71,.075]]){
    rings(b,x+dx,y+.006,z+dz,[[s,0,s*.67],[s*.75,.042,s*.48]],5,'#d5b58a',dx)
  }
  if(works.plan==='cistern'){
    // A cut-lime tank with an exposed gauge beneath a pair of clay header towers.
    rings(b,x,y,z,[[.41,0,.32],[.42,.09,.32],[.38,.26,.29],[.39,.29,.30,0,0,lime],
      [.31,.29,.23,0,0,lime],[.29,.072,.215,0,0,'#a1805e']],12,clay,.10)
    for(const dx of [-.22,.22]){
      rings(b,x+dx,y,z-.23,[[.115,0,.12],[.132,.24,.13],[.103,.55,.105],[.12,.59,.12,0,0,lime],
        [.099,.60,.098],[.086,.67,.085,0,0,glaze]],6,clay,.15)
    }
    beam(b,[x-.24,y+.58,z-.23],[x+.26,y+.58,z-.23],.047,wood)
    beam(b,[x+.20,y+.50,z-.25],[x+.14,y+.44,z+.024],.038,glaze)
    beam(b,[x-.11,y+.07,z+.01],[x-.11,y+.52,z+.01],.016,wood)
    for(const h of [.24,.38,.50])beam(b,[x-.14,y+h,z+.01],[x-.08,y+h,z+.01],.009,lime)
  }else{
    // A lee wall and half awning shelter the rear of the loading skid.
    const wall=[[x-.39,y,z-.28],[x+.35,y,z-.28],[x+.31,y+.45,z-.27],[x-.36,y+.52,z-.27]]
    b.quad(...wall,clay)
    for(const dx of [-.34,.31]){
      beam(b,[x+dx,y,z-.25],[x+dx,y+.64,z-.25],.037,wood)
      beam(b,[x+dx,y,z+.025],[x+dx,y+.43,z+.025],.032,wood)
      beam(b,[x+dx,y+.55,z-.27],[x+dx,y+.42,z+.13],.035,wood)
    }
    for(let i=0;i<5;i++){
      const a=x-.43+i*.165,c=a+.165,dye=i===1||i===3?'#ae6247':'#f1cc87'
      b.quad([a,y+.62,z-.34],[c,y+.62,z-.34],[c,y+.48,z-.07],[a,y+.48,z-.07],dye)
      b.quad([a,y+.48,z-.07],[c,y+.48,z-.07],[c,y+.45,z+.105],[a,y+.45,z+.105],dye)
      b.tri([a,y+.45,z+.105],[c,y+.45,z+.105],[(a+c)/2,y+.38,z+.115],dye)
    }
    for(const dx of [-.18,.18]){
      beam(b,[x+dx,y+.13,z+.05],[x+dx,y+.065,z+.61],.039,wood)
    }
    for(const dz of [.11,.26,.41])beam(b,[x-.22,y+.14-(dz-.11)*.12,z+dz],[x+.22,y+.14-(dz-.11)*.12,z+dz],.026,'#cca574')
    // A single bay alongside the skid, clear of the working cart's wheel ruts.
    const bx=x+.53,bz=z+.10
    if(works.fit==='gallery'){
      // Three rounded windbreak ribs frame an open-sided, reed-lined salt gallery.
      for(const end of [-.35,0,.35]){
        for(const side of [-1,1])rings(b,bx+side*.17,y,bz+end,[[.077,0,.065],[.059,.32,.052]],6,clay)
        for(let i=0;i<6;i++){
          const rib=j=>[bx+.19*Math.cos(j*Math.PI/6),y+.32+.19*Math.sin(j*Math.PI/6),bz+end]
          beam(b,rib(i),rib(i+1),.030,lime)
        }
      }
      for(let i=0;i<8;i++){
        const slat=(j,d)=>[bx+.185*Math.cos(j*Math.PI/8),y+.32+.185*Math.sin(j*Math.PI/8),bz+d]
        b.quad(slat(i,-.37),slat(i,.37),slat(i+1,.37),slat(i+1,-.37),i%3?'#bd834e':'#dfab6a')
      }
      for(const h of [.12,.22])beam(b,[bx+.17,y+h,bz-.35],[bx+.17,y+h,bz+.35],.035,wood)
    }else if(works.fit==='derrick'){
      // Drum, splayed feet and a high braced jib over the transfer end of the skid.
      for(const [dx,dz] of [[-.15,-.20],[.19,-.14],[.05,.19]]){
        rings(b,bx+dx,y,bz+dz,[[.095,0,.078],[.075,.075,.065]],6,clay)
        beam(b,[bx+dx,y+.06,bz+dz],[bx,y+.88,bz],.038,wood)
      }
      // Swing the jib across the skid so the tackle reads clear of the mast.
      const head=[bx-.10,y+1.13,bz+.44],tail=[bx+.055,y+.76,bz-.23]
      beam(b,tail,head,.057,wood)
      beam(b,[bx,y+.48,bz],[bx-.08,y+1.04,bz+.30],.033,'#c39460')
      rings(b,tail[0],tail[1]-.02,tail[2],[[.12,0,.085],[.105,.15,.08]],6,glaze)
      rings(b,head[0],head[1]-.055,head[2],[[.056,0,.045],[.068,.056,.054],[.046,.10,.042]],6,'#dfae67')
      // The empty slatted cradle is permanent handling gear. Only the actual
      // reserve and cart carry salt. The two falls and open bridle read in silhouette.
      const cx=head[0],cz=head[2],deck=y+.31,bridle=y+.57
      for(const side of [-1,1]){
        beam(b,[cx+side*.028,head[1]-.036,cz],[cx+side*.019,bridle,cz],.015,'#514238')
        beam(b,[cx,bridle,cz],[cx+side*.131,deck+.022,cz],.021,wood)
        beam(b,[cx+side*.125,deck,cz-.068],[cx+side*.125,deck,cz+.068],.023,glaze)
      }
      for(const dz of [-.055,.055]){
        beam(b,[cx-.135,deck,cz+dz],[cx+.135,deck,cz+dz],.026,'#c4915c')
      }
    }
  }
}

// One lot has two physical forms: impounded brine with a cork gauge, or a tied pack skid.
export function tamariskReserve(plan){
  const b=new Surface()
  if(plan==='cistern'){
    rings(b,0,0,0,[[.30,0,.22],[.303,.014,.222]],12,'#559d95',.10)
    rings(b,-.11,.012,.01,[[.079,0,.065],[.074,.045,.06],[.044,.058,.039,0,0,'#ebc96b']],8,'#d6994d')
  }else{
    for(const dx of [-.13,.13])beam(b,[dx,.015,-.10],[dx,.015,.13],.027,'#8b563b')
    saltBales(b,0,.044,0,1.32)
    beam(b,[-.20,.044,.078],[.20,.044,.078],.019,'#cb9959')
  }
  const mesh=b.mesh()
  mesh.userData.regionNode='well'
  return mesh
}

// The shallow shore bed stands beside the collecting quay. Slats drain brine;
// after a surge the exposed bed holds water, while a covered harvest leaves its screen raised.
function shoreBed(b,state){
  const p=regionalPosition(ochre.nodes.market),x=p.x+.45,y=p.y+.018,z=p.z+.28
  b.id='market'
  const wet=state==='draining',covered=state==='covered'||state==='saved'
  rings(b,x,y,z,[[.33,0,.205],[.32,.047,.20]],8,'#a57553',.15)
  rings(b,x,y+.047,z,[[.285,0,.157],[.282,.008,.154]],8,wet?'#69aaa8':'#dbc798',.15)
  for(const dx of [-.19,0,.19]){
    if(!wet)beam(b,[x+dx,y+.061,z-.12],[x+dx,y+.061,z+.12],.017,'#f4e6c5')
    else beam(b,[x+dx-.045,y+.060,z+.02],[x+dx+.045,y+.060,z+.028],.009,'#c2ded3')
  }
  for(const dx of [-.26,.26])beam(b,[x+dx,y,z-.13],[x+dx,y+.31,z-.13],.023,'#815941')
  const lip=covered ? .19 : -.075
  for(let i=0;i<4;i++){
    const left=x-.31+i*.155,right=left+.155
    b.quad([left,y+.30,z-.17],[right,y+.30,z-.17],[right,y+.255,z+lip],[left,y+.255,z+lip],i%2?'#a15c43':'#e6c58c')
  }
}
// A single public salt lot approaches the Tamarisk reserve on a two-wheeled dray.
export function wellSaltCart(){
  const b=new Surface(),x=0,y=0,z=0
  for(const side of [-1,1]){
    const axle=z+side*.16
    for(let i=0;i<8;i++){
      const rim=j=>[x+.12*Math.cos(j*Math.PI/4),y+.12+.12*Math.sin(j*Math.PI/4),axle]
      beam(b,rim(i),rim(i+1),.020,'#665642')
      if(i%2===0)beam(b,[x,y+.12,axle],rim(i),.011,'#c5a16f')
    }
    beam(b,[x-.42,y+.14,z+side*.09],[x+.18,y+.19,z+side*.09],.025,'#97754d')
  }
  b.quad([x-.15,y+.18,z-.13],[x+.17,y+.18,z-.13],[x+.17,y+.18,z+.13],[x-.15,y+.18,z+.13],'#b19166')
  saltBales(b,x,y+.19,z,1.13)
  // The dyer's half-cover, pinned back on two hoops, leaves the salt packs in sight.
  for(const end of [-.19,.17]){
    beam(b,[end,.23,-.17],[end,.45,-.10],.018,'#825837')
    beam(b,[end,.45,-.10],[end,.49,.025],.018,'#825837')
  }
  for(const [a,c,col] of [[-.20,-.125,'#edd59a'],[-.125,.12,'#477778'],[.12,.18,'#edd59a']]){
    b.quad([a,.27,-.184],[c,.27,-.184],[c,.46,-.115],[a,.46,-.115],col)
    b.quad([a,.46,-.115],[c,.46,-.115],[c,.50,.035],[a,.50,.035],col)
  }
  // Carter leans into the drawbar. One public load, regardless of who built the yard.
  for(const [dx,dz] of [[-.45,-.035],[-.52,.05]])beam(b,[dx,.018,dz],[dx+.03,.16,0],.027,'#684732')
  rings(b,-.47,.12,0,[[.078,0,.071],[.071,.13,.064,-.014],[.044,.17,.051,-.03]],7,'#aa6148')
  rings(b,-.50,.285,0,[[.048,0],[.055,.072],[.079,.076,.072,0,0,'#dfb865'],[.052,.108]],7,'#916d49')
  beam(b,[-.50,.25,.046],[-.415,.15,.091],.021,'#a77954')
  const mesh=b.mesh()
  mesh.userData.regionNode='well-cart'
  return mesh
}
export function marketLoads(m,factorSite,lift){
  const b=new Surface()
  let saltRange=null
  if(m.shoreBed&&m.uplandRack>=1)shoreBed(b,m.shore?.state??(m.uplandRack===2?'covered':'clear'))
  if(lift?.landings)brineLift(b,lift.primed)
  if(m.wellWorks)tamariskWorks(b,m.wellWorks)
  for(const [id,count] of Object.entries({...m.supply,market:m.stock})){
    const p=regionalPosition(ochre.nodes[id]);b.id=id
    for(let i=0;i<count;i++){
      const inlandCount=id==='market'?Math.min(count,m.uplandRack??0):0
      if(i>=count-inlandCount){
        const farm=geography[reedbankWard.estate],slot=i-(count-inlandCount)
        const annex=slot===0&&rowanBay(m)==='occupied',porch=annex?rowanPorch():null
        b.id=annex?reedbankWard.weighhouse:reedbankWard.estate
        const height=annex?porch.y+.056:farm.y+.20,begin=b.positions.length
        for(let n=0;n<2;n++){
          if(annex){
            const x=porch.x+.052+n*.21,z=porch.z+.33+n*.027
            // The band is woven through the sack, visible even in the reduced-motion still.
            rings(b,x,height,z,[[.087,0,.067],[.107,.047,.084],[.102,.081,.080,0,0,'#4c746e'],[.086,.12,.073],[.053,.16,.047],[.025,.18,.022]],8,'#f4e5c7',.2)
            beam(b,[x-.024,height+.17,z],[x+.027,height+.17,z],.010,'#856750')
          }else{
            const x=farm.x-.14+n*.14,z=farm.z-.57
            rings(b,x,height,z,[[.061,0,.046],[.074,.044,.050],[.056,.10,.038],[.020,.125,.016]],7,'#eee0b8',.35)
            beam(b,[x-.019,height+.111,z],[x+.025,height+.111,z],.009,'#997d5e')
          }
        }
        if(annex)saltRange=[begin,b.positions.length]
        continue
      }
      if(id==='market'&&i===4&&m.riverLots===2){
        rings(b,p.x-.81,.16,p.z-.56,[[.064,0,.045],[.077,.075,.052],[.047,.11,.039]],7,'#edd1a9')
        continue
      }
      const x=p.x-.31+(i%2)*.13,z=p.z-.15+Math.floor(i/2)*.15
      rings(b,x,p.y,z,[[.079,0,.058],[.087,.082,.063],[.061,.13,.049],[.045,.145,.035,0,0,'#ebc2b3']],7,'#b38b66',i)
      beam(b,[x-.065,p.y+.095,z],[x+.065,p.y+.095,z],.014,'#d7b080')
    }
  }
  if(factorSite){
    b.id=factorSite
    const {x,y,z}=regionalPosition(ochre.nodes[factorSite]),u=x+.57,v=z-.05
    beam(b,[u,y,v],[u,y+.54,v],.024,'#79593f')
    beam(b,[u-.16,y+.45,v],[u+.16,y+.49,v],.019,'#b59352')
    for(const side of [-1,1]){
      const a=u+side*.14;beam(b,[a,y+.46,v],[a,y+.30,v],.007,'#715a44')
      rings(b,a,y+.27,v,[[.022,0],[.068,.04,.05]],7,'#d4ac63')
    }
  }
  const p=regionalPosition(ochre.nodes.market);b.id='market'
  for(let i=0;i<Math.min(4,m.cured);i++){
    const x=p.x-.12+i*.08,z=p.z+.24,y=p.y
    beam(b,[x,y+.25,z],[x,y+.20,z],.006,'#94744e')
    rings(b,x,y+.08,z,[[.009,0,.008],[.035,.06,.013],[.019,.11,.01],[.03,.13,.01]],6,'#8fa19a',.2)
  }
  const mesh=b.mesh();mesh.userData.march=true;mesh.userData.rowanSalt=saltRange;return mesh
}

export {Surface,paintedFace,noise,rings,color,beam,corner,perimeter,home,slit,beacon}

// A struck house pennant or a divided towline marks one change remembered by the returning captain.
export function returnStandard(id,change,seat){
  const b=new Surface(),p=geography[id],x=p.x+.43,y=p.y,z=p.z+.38
  b.id=id
  const at=(u,h,v)=>[x+u,y+h,z+v],ink=seatInks[seat]??'#77534b'
  rings(b,x,y-.02,z,[[.135,0,.11],[.125,.09,.10],[.084,.16,.077]],6,'#756b5b')
  if(change==='opened'){
    // A freed mooring line hangs from one horn, with its other end on the quay.
    beam(b,at(0,.12,0),at(0,.52,0),.061,'#77533a')
    beam(b,at(-.22,.55,0),at(.22,.55,0),.065,'#e3bb7b')
    beam(b,at(-.16,.53,.04),at(-.21,.14,.09),.025,'#eee0ae')
    beam(b,at(-.21,.14,.09),at(-.42,.05,.14),.025,'#eee0ae')
  }else if(change==='repelled'){
    for(const sign of [-1,1]){
      beam(b,at(-sign*.26,.04,.03*sign),at(sign*.25,.72,.03*sign),.044,'#815333')
      beam(b,at(sign*.185,.63,.03*sign),at(sign*.25,.72,.03*sign),.052,'#e9c37d')
    }
  }else if(change==='lost'){
    beam(b,at(0,.05,0),at(-.13,.91,-.025),.036,'#604337')
    rings(b,x-.13,y+.88,z-.025,[[.04,0],[.048,.035],[.015,.11]],7,'#e2b46a')
    const a=at(-.115,.78,0),c=at(.22,.62,.025),d=at(.17,.49,.09),e=at(.28,.39,.015),f=at(-.054,.49,.015)
    b.tri(a,c,d,ink);b.tri(a,d,f,ink);b.tri(f,d,e,ink)
    b.quad(at(-.094,.74,.012),at(-.048,.72,.022),at(.008,.51,.036),at(-.038,.52,.032),'#f5dab0')
    beam(b,at(-.24,.08,.04),at(.22,.23,.09),.033,'#b48854')
  }else{
    for(const u of [-.19,.17]){beam(b,at(u,0,0),at(u,.59,0),.044,'#6e5141');rings(b,x+u,y+.54,z,[[.06,0],[.065,.05],[.036,.09]],6,'#d5a35d')}
    beam(b,at(-.19,.46,0),at(-.07,.23,.045),.022,'#eee0ad')
    beam(b,at(.17,.46,0),at(.065,.32,.035),.022,'#eee0ad')
  }
  return b.mesh()
}

// Tally stakes and a waxed cord are laid over the inspected supply connection.
export function supplyCord(chain,broken){
  const b=new Surface(),points=chain.map(id=>{
    const p=geography[id]
    return [p.x-.25,p.y+.33,p.z+.19]
  })
  points.forEach(([x,y,z],i)=>{
    beam(b,[x,y-.39,z],[x,y+.04,z],.035,'#75553b')
    rings(b,x,y-.035,z,[[.052,0],[.061,.052],[.04,.081]],6,'#e4b96e')
    if(i===0){
      beam(b,[x-.12,y,z],[x+.12,y,z],.035,'#735537')
      for(const dx of [-.09,.09])beam(b,[x+dx,y-.02,z],[x+dx,y+.10,z],.023,'#e7cb8b')
    }
  })
  for(let i=1;i<points.length;i++){
    const [a,c]=[points[i-1],points[i]]
    const point=(u,drop)=>[a[0]+(c[0]-a[0])*u,a[1]+(c[1]-a[1])*u-drop,a[2]+(c[2]-a[2])*u]
    if(broken&&i===1){
      for(const [start,end] of [[a,.28],[c,.72]]){
        const loose=point(end,.23)
        beam(b,start,loose,.025,'#d5b786')
        beam(b,loose,[loose[0]+.045,loose[1]-.045,loose[2]+.02],.028,'#904d39')
      }
    }else{
      const mid=point(.5,.12)
      for(const [from,to] of [[a,mid],[mid,c]]){
        beam(b,from,to,.044,'#795d40')
        beam(b,[from[0],from[1]+.029,from[2]],[to[0],to[1]+.029,to[2]],.028,'#efcf85')
      }
    }
  }
  return b.mesh()
}

// Raised on mushroom stones, with the loading apron facing the near bank.
// Both the private survey and the settled work use the same ground plan.
const estatePlot={x:.30,z:.33,scale:1,yaw:-.18}
const surveyedPlots={
  0:{x:0,z:.60,scale:.64,yaw:0},    // South yard outside Hearth's ring of cottages.
  24:{x:.25,z:-.40,scale:.90,yaw:0} // Glade behind the Alder orchard.
}
function setGranaryFootprint(mesh,tile){
  const ground=geography[tile],plot=surveyedPlots[tile]??estatePlot
  mesh.position.set(ground.x+plot.x*hexRadius,ground.y,ground.z+plot.z*hexRadius)
  mesh.scale.setScalar(plot.scale)
  mesh.rotation.y=plot.yaw
  return mesh
}

// Survey cord outlines the gable and loading deck of the registered granary.
// A tapered mill cap and four reefable canvas sweeps above the existing stone footing.
function millHead(b,survey){
  if(!survey){
    rings(b,-.10,.43,-.02,[[.20,0],[.15,.33],[.19,.36],[.05,.50]],8,'#758780')
    beam(b,[-.10,.74,-.01],[-.10,.74,.255],.048,'#805a3e')
  }
  for(let i=0;i<4;i++){
    const angle=.47+i*Math.PI/2,dx=Math.cos(angle),dy=Math.sin(angle)
    const pt=(r,offset)=>[-.10+dx*r-dy*offset,.74+dy*r+dx*offset,.26]
    const a=pt(.075,0),tip=pt(.38,0),outer=pt(.37,.085),inner=pt(.13,.06)
    beam(b,pt(0,0),tip,.017,survey?'#e7d39e':'#775738')
    if(survey){
      beam(b,tip,outer,.008,'#eed7a5');beam(b,outer,inner,.008,'#eed7a5')
    }else{
      b.quad(a,tip,outer,inner,'#f2d69b')
      for(const r of [.18,.26,.34])beam(b,pt(r,0),pt(r,.068),.008,'#bf9363')
    }
  }
}
export function granaryStakes(tile,mill=false){
  const b=new Surface(),corners=[[-.35,-.23],[.35,-.23],[.35,.38],[-.35,.38]]
  for(const [i,[x,z]] of corners.entries()){
    beam(b,[x,-.04,z],[x,.23,z],.022,'#95602f')
    beam(b,[x,.20,z],[x,.26,z],.026,'#f4d89b')
    const [nx,nz]=corners[(i+1)%corners.length]
    beam(b,[x,.16,z],[nx,.16,nz],.014,'#f3cf7e')
  }
  const [x,z]=corners[0]
  beam(b,[x,0,z],[x,.52,z],.018,'#805336')
  b.tri([x,.52,z],[x+.20,.46,z+.01],[x,.39,z],'#57978b')
  if(mill)millHead(b,true)
  return setGranaryFootprint(b.mesh(),tile)
}

// The granary keeps its survey footprint. The paved turnout is oriented to its
// actual packet depot; only a recorded transfer brings the laden dray forward.
function millCartway(b,site,dispatched){
  const plot=surveyedPlots[site.tile]??estatePlot,ground=geography[site.tile],depot=geography[site.mill]
  const yaw=plot.yaw,c=Math.cos(yaw),s=Math.sin(yaw)
  const dx=depot.x-ground.x-plot.x*hexRadius,dz=depot.z-ground.z-plot.z*hexRadius
  const bearing=Math.atan2(dz*c+dx*s,dx*c-dz*s)
  const forward=[Math.cos(bearing),Math.sin(bearing)],normal=[-forward[1],forward[0]]
  // Run a siding along the façade. Its inbound end serves the stone yard and
  // its outbound end faces the depot; neither traffic nor sacks sit on the door.
  const side=normal[1]>=0?1:-1
  const origin=[normal[0]*.51*side,normal[1]*.51*side]
  const wx=plot.x*hexRadius+(c*origin[0]+s*origin[1])*plot.scale
  const wz=plot.z*hexRadius+(-s*origin[0]+c*origin[1])*plot.scale
  const along=wx*(c*forward[0]+s*forward[1])+wz*(-s*forward[0]+c*forward[1])
  const radius=hexRadius*.82
  const room=Math.sqrt(Math.max(0,along*along+radius*radius-wx*wx-wz*wz))
  const inbound=Math.min(.94,(room+along)/plot.scale),outbound=Math.min(1.06,(room-along)/plot.scale)
  const {edge,mid}=landProfile(ground),faces=[]
  for(let i=0;i<6;i++){
    const j=(i+1)%6
    faces.push([[ground.x,ground.y,ground.z],mid[i],mid[j]],[mid[i],edge[i],edge[j]],[mid[i],edge[j],mid[j]])
  }
  function grade(x,z){
    for(const [a,b,d] of faces){
      const bx=b[0]-a[0],bz=b[2]-a[2],dx=d[0]-a[0],dz=d[2]-a[2]
      const area=bx*dz-bz*dx,px=x-a[0],pz=z-a[2]
      const u=(px*dz-pz*dx)/area,v=(bx*pz-bz*px)/area
      if(u>=-.0001&&v>=-.0001&&u+v<=1.0001)return (a[1]+u*(b[1]-a[1])+v*(d[1]-a[1])-ground.y)/plot.scale
    }
    return 0
  }
  const pt=(t,h,w)=>{
    const x=origin[0]+forward[0]*t+normal[0]*w,z=origin[1]+forward[1]*t+normal[1]*w
    const level=grade(ground.x+plot.x*hexRadius+(c*x+s*z)*plot.scale,ground.z+plot.z*hexRadius+(-s*x+c*z)*plot.scale)
    return [x,h+level,z]
  }
  const sections=(start,end,draw)=>{
    const steps=Math.max(1,Math.ceil((end-start)/.29))
    for(let i=0;i<steps;i++)draw(start+(end-start)*i/steps,start+(end-start)*(i+1)/steps)
  }
  const strip=(start,end,left,right,h,ink)=>sections(start,end,(a,d)=>{
    b.quad(pt(a,h,left),pt(d,h,left),pt(d,h,right),pt(a,h,right),ink)
  })
  // A battered stone bed meets sloping ground all along the siding.
  for(const w of [-.16,.16]){
    const toe=w*1.23
    sections(-inbound,outbound,(a,d)=>b.quad(pt(a,-.06,toe),pt(d,-.06,toe),pt(d,.038,w),pt(a,.038,w),'#94866b'))
  }
  for(const t of [-inbound,outbound]){
    b.quad(pt(t,-.06,-.197),pt(t,-.06,.197),pt(t,.038,.16),pt(t,.038,-.16),'#a39273')
  }
  strip(-inbound,outbound,-.16,.16,.038,'#b8a37c')
  for(const w of [-.125,.107])strip(-inbound+.05,outbound-.04,w,w+.022,.041,'#8e805f')
  // Spare paired millstones and the unloading ledge stay put between tides.
  const [mx,my,mz]=pt(-inbound+.12,.04,-side*.18)
  rings(b,mx,my,mz,[[.14,0],[.14,.062],[.125,.068],[.129,.133],[.119,.145],[.033,.145]],10,'#a9a89b')
  rings(b,mx,my+.143,mz,[[.031,0],[.031,.003]],8,'#615e53')
  if(site.keeper==null)return
  const stop=outbound-.09
  beam(b,pt(stop,-.10,-.21),pt(stop,.43,-.21),.029,'#836449')
  b.quad(pt(stop-.08,.29,-.21),pt(stop+.09,.29,-.21),pt(stop+.09,.42,-.21),pt(stop-.08,.42,-.21),'#527872')
  b.tri(pt(stop+.09,.29,-.21),pt(stop+.17,.355,-.21),pt(stop+.09,.42,-.21),'#e5c487')
  const cart=dispatched?outbound-.22:-inbound+.32
  strip(cart-.14,cart+.14,-.092,.092,.19,'#947148')
  for(const w of [-.123,.123]){
    const hub=pt(cart,.145,w)
    for(let i=0;i<8;i++){
      const rim=n=>pt(cart+.09*Math.cos(n*Math.PI/4),.145+.09*Math.sin(n*Math.PI/4),w)
      beam(b,rim(i),rim(i+1),.016,'#5d5748')
      if(i%2===0)beam(b,hub,rim(i),.010,'#d0a76a')
    }
    beam(b,pt(cart-.15,.21,w*.74),pt(cart+.26,.16,w*.74),.021,'#ab8050')
  }
  if(dispatched)for(const w of [-.04,.045]){
    const [x,y,z]=pt(cart-.025,.19,w)
    rings(b,x,y,z,[[.062,0],[.082,.045],[.069,.12],[.034,.145],[.045,.159]],7,'#dbb371')
  }
}
export function estateGranary(site,dispatched=false){
  const b=new Surface(),active=site.keeper!=null
  const roof=!active?'#98866c':site.kind==='crown'?'#bd8e4b':'#527e76'
  const at=(x,y,z)=>[x,y,z]
  for(const x of [-.25,.25])for(const z of [-.16,.16]){
    rings(b,x,-.15,z,[[.055,0],[.045,.24],[.084,.255],[.073,.285]],7,'#998d72')
  }
  const cross=[[-.22,.13],[-.22,.40],[-.17,.51],[0,.63],[.17,.51],[.22,.40],[.22,.13]]
  for(let i=1;i<cross.length;i++){
    const [z,y]=cross[i-1],[v,h]=cross[i]
    b.quad(at(-.31,y,z),at(.31,y,z),at(.31,h,v),at(-.31,h,v),i===1||i===6?'#c99c68':roof)
    for(const x of [-.31,.31])b.tri(at(x,.27,0),at(x,y,z),at(x,h,v),'#a97f55')
  }
  for(const x of [-.30,-.10,.10,.30])beam(b,at(x,.13,.224),at(x,.405,.224),.015,'#6d513b')
  beam(b,at(-.35,.633,0),at(.35,.633,0),.019,'#dbb173')
  b.quad(at(-.34,.135,.17),at(.34,.135,.17),at(.34,.135,.38),at(-.34,.135,.38),'#be945f')
  b.quad(at(-.105,.14,.230),at(.105,.14,.230),at(.105,.38,.230),at(-.105,.38,.230),active?'#475247':'#775844')
  if(active){
    for(const x of [-.12,.12])beam(b,at(x,.39,.22),at(x,.46,.34),.011,'#785c40')
    b.quad(at(-.15,.39,.22),at(.15,.39,.22),at(.15,.46,.34),at(-.15,.46,.34),'#d9ad72')
    beam(b,at(.265,.43,0),at(.265,.79,0),.011,'#775a3e')
    b.tri(at(.265,.78,0),at(.46,.72,.038),at(.265,.66,0),seatInks[site.keeper%seatInks.length])
  }else{
    beam(b,at(-.10,.16,.24),at(.10,.35,.24),.019,'#d2aa73')
  }
  if(active && site.stock===undefined){
    b.quad(at(-.10,.15,.235),at(.10,.15,.235),at(.10,.37,.235),at(-.10,.37,.235),'#a98256')
  }
  // Counts are only present in the keeper's projection of the world.
  for(let i=0;i<(site.stock??0);i++){
    const x=-.21+i*.14
    rings(b,x,.136,.30,[[.049,0],[.061,.039],[.061,.047,undefined,0,0,'#586054'],[.062,.079],[.060,.088,undefined,0,0,'#586054'],[.05,.125]],8,'#c29c64')
  }
  // A tied harvest sheaf on the ridgepole remembers seed sent to a neighbouring estate.
  if(active && site.lastHelp && site.mill==null){
    const x=-.215,z=.015
    for(const lean of [-.10,0,.10]){
      const height=lean===0?.37:.30
      beam(b,[x,.62,z],[x+lean,.62+height,z],.012,'#b48540')
      rings(b,x+lean*.63,.62+height*.66,z,[[.012,0],[.039,.068,.025,lean*.18],[.020,.115,.017,lean*.34],[0,.15,0,lean*.47]],5,lean===0?'#f3d384':'#e4b765')
    }
    rings(b,x,.68,z,[[.042,0,.032],[.043,.032,.032]],7,'#a04c38')
  }
  if(site.mill!=null){millHead(b,false);millCartway(b,site,dispatched)}
  const mesh=b.mesh()
  mesh.userData.tile=site.tile;mesh.userData.unit='Granary'
  return setGranaryFootprint(mesh,site.tile)
}

// A laid-down hurdle becomes two upright road leaves when the title returns to common use.
// The pilot station hoists its brass lantern on recovery or lowers a barred dayboard after a repulse.
export function pearlDaymark(tile,relit,tender=false){
  const b=new Surface(),p=geography[tile],x=p.x-.55,y=p.y,z=p.z-.16
  b.id=tile
  const at=(dx,h,dz)=>[x+dx,y+h,z+dz]
  rings(b,x,y-.02,z,[[.19,0,.15],[.155,.13,.13],[.11,.20,.105]],7,'#837361')
  beam(b,at(0,.12,0),at(0,.87,0),.045,'#71523b')
  beam(b,at(-.16,.83,0),at(.23,.83,0),.033,'#bf975a')
  if(tender){
    // A forked white merchant flag and a lashed chest distinguish an open tender.
    beam(b,at(0,.82,0),at(0,1.32,0),.038,'#735439')
    for(const face of [0,.014]){
      b.tri(at(0,1.3,face),at(-.57,1.25,face),at(-.39,1.11,face),'#f5ead0')
      b.tri(at(0,1.3,face),at(-.39,1.11,face),at(0,.96,face),'#f5ead0')
      b.tri(at(0,.96,face),at(-.39,1.11,face),at(-.55,.96,face),'#edd5a4')
    }
    rings(b,x+.29,y,z,[[.19,0,.14],[.19,.22,.14],[.14,.27,.12]],4,'#aa7946')
    beam(b,at(.12,.24,0),at(.45,.24,0),.032,'#ead9ac')
  }else if(relit){
    beam(b,at(.16,.82,0),at(.16,.66,0),.014,'#655443')
    rings(b,x+.16,y+.40,z,[[.085,0],[.115,.05],[.092,.18,undefined,0,0,'#ffe2a0'],[.12,.20],[.035,.28]],6,'#bd924a')
    b.tri(at(-.035,.79,0),at(-.035,.58,0),at(-.36,.68,-.015),'#eee3b7')
  }else{
    beam(b,at(-.16,.82,0),at(-.16,.42,0),.014,'#79674b')
    beam(b,at(.16,.82,0),at(.16,.42,0),.014,'#79674b')
    beam(b,at(-.22,.42,0),at(.22,.42,0),.069,'#594f49')
    beam(b,at(-.22,.32,0),at(.22,.32,0),.042,'#d8b783')
  }
  const mesh=b.mesh();mesh.userData.tile=tile;return mesh
}

// The public landing has two swing hurdles. Their position follows settled title alone.
export function downsGate(tile,owner){
  const b=new Surface(),p=geography[tile],open=owner==null
  const {edge,mid}=landProfile(p),grade=walkGround(p,edge,mid)
  const at=(x,h,z)=>grade(.65+x,.82+z,h)
  const paint=open?'#7faba2':seatInks[owner%seatInks.length]
  b.id=tile
  // Follow the slope with a pale strip of cart ruts visible between open leaves.
  const path=[[-.09,-.68],[-.04,-.40],[0,-.12],[0,.16],[-.04,.36],[-.12,.60]]
  for(const [dx,width,h,color] of [[0,.37,.033,'#bda47b'],[-.21,.027,.044,'#977b58'],[.21,.027,.044,'#977b58']]){
    gardenStrip(b,(x,z,dy)=>at(x,dy,z),path.map(([x,z])=>[x+dx,z]),width,h,color)
  }
  for(const side of [-1,1]){
    const x=side*.42,base=at(x,-.016,0)
    rings(b,...base,[[.12,0,.11],[.104,.11,.096],[.074,.145,.065]],6,'#9c927b')
    beam(b,at(x,.07,0),at(x,.56,0),.055,'#806448')
    rings(b,...at(x,.52,0),[[.078,0],[.078,.055],[.048,.082]],6,'#e1c185')
    const hinge=at(x,0,0)
    const leaf=(t,h)=>[hinge[0]+(open?0:-side*.40*t),hinge[1]+h,hinge[2]+(open?-.40*t:0)]
    for(const h of [.19,.41])beam(b,leaf(0,h),leaf(1,h),.038,h>.3?paint:'#af8b62')
    beam(b,leaf(.10,.18),leaf(.91,.41),.026,'#e1c389')
    beam(b,leaf(.96,.16),leaf(.96,.44),.027,'#825e44')
    if(!open){
      beam(b,at(x,.55,0),at(x,.72,0),.017,'#846346')
      b.tri(at(x,.71,0),at(x-side*.19,.63,0),at(x,.58,0),paint)
    }
  }
  const mesh=b.mesh();mesh.userData.tile=tile;mesh.userData.apron=new T.Vector3(...at(0,0,.48));return mesh
}

export function coastalWatch(tile){
  const b=new Surface(),p=geography[tile],x=p.x-.31,z=p.z+.48,y=p.y
  b.id=tile
  const at=(u,h,v)=>[x+u,y+h,z+v]
  // A removable timber fire basket on splayed legs marks the captain's one staffed post.
  for(const [u,v] of [[-.19,-.12],[.19,-.12],[0,.21]]){
    beam(b,at(u,0,v),at(u*.63,.57,v*.63),.035,'#75543a')
    beam(b,at(u,.09,v),at(-u*.54,.39,-v*.54),.019,'#bd945c')
  }
  rings(b,x,y+.41,z,[[.11,0],[.19,.14],[.18,.19,undefined,0,0,'#a68659']],7,'#495653')
  rings(b,x,y+.57,z,[[.14,0,.115],[.13,.09,.10,.01,0,'#c97941'],[.043,.22,.045,-.02,0,'#e8ae60'],[.012,.30,.01,.04,0,'#f3d78e']],6,'#c77341')
  for(const [u,v] of [[-.16,-.08],[.16,-.08],[0,.17]])
    beam(b,at(u*.87,.49,v*.87),at(u,.73,v),.022,'#494e4b')
  // A slung split shield distinguishes the beacon from the crowns of the autumn trees.
  const left=at(-.14,.42,.15),right=at(.12,.42,.15),tip=at(-.01,.12,.19),mid=at(-.01,.43,.17)
  b.tri(left,mid,tip,'#eee0ac');b.tri(mid,right,tip,'#547a7b')
  beam(b,at(-.17,.43,.16),at(.14,.43,.16),.019,'#6a5140')
  const m=b.mesh();m.userData.tile=tile;m.userData.unit='Coastal watch'
  return m
}

export function harbourRing(id,occupied){
  const b=new Surface(),p=geography[id],side=shoreSide(id)??[.6,.1]
  const x=p.x+side[0]*.86,z=p.z+side[1]*.86,y=p.y,at=(u,h,v)=>[x+u,y+h,z+v]
  b.id=id
  // A portable harbor survey mark: an open brass ring, or two slats across its opening.
  for(const dx of [-.18,.18]){
    beam(b,at(dx,-.03,.06),at(dx,.48,.02),.040,'#7f5d42')
    beam(b,at(dx,.04,-.16),at(dx,.30,.02),.026,'#957351')
  }
  beam(b,at(-.26,.42,.02),at(.26,.42,.02),.05,'#4b7976')
  const rim=i=>{const a=i*Math.PI/6;return at(Math.cos(a)*.21,.67+Math.sin(a)*.21,.035)}
  for(let i=0;i<12;i++)beam(b,rim(i),rim(i+1),.038,i<6?'#efc47c':'#b7894d')
  if(occupied){
    for(const d of [-1,1])beam(b,at(-.15,.67-d*.13,.052),at(.15,.67+d*.13,.052),.028,'#8b5544')
  }
  return b.mesh()
}

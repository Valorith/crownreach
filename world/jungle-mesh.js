import {drawBastComb,publicBastBundles} from '/plait-bast-comb.js'
import {drawCordCradle} from '/cord-cradle.js'
import {drawFlakingHorse,publicRackLoads} from '/alder-flaking-horse.js'
import {rainward} from '/jungle-catalog.js'
import {Surface,paintedFace,noise,rings,color,beam,corner,gridCell,hexRadius,regionalPosition} from '/coast-mesh.js'

function leaf(b,x,y,z,angle,length,width,tint){
  const dx=Math.cos(angle),dz=Math.sin(angle),mid=[x+dx*length*.46,y+length*.25,z+dz*length*.46]
  const a=[mid[0]-dz*width,mid[1]-.04,mid[2]+dx*width],d=[mid[0]+dz*width,mid[1]-.04,mid[2]-dx*width]
  const tip=[x+dx*length,y+length*.025,z+dz*length]
  b.tri([x,y,z],a,mid,tint);b.tri(a,tip,mid,tint);b.tri([x,y,z],mid,d,color(tint,.88));b.tri(mid,tip,d,color(tint,.88))
}
function canopy(b,x,y,z,h,seed){
  const lean=.115*h*Math.sin(seed),turn=noise(seed)*2.14
  rings(b,x,y,z,[[.145*h,0,.11*h],[.083*h,.29*h,.065*h],[.060*h,.72*h,.057*h,lean]],6,'#806650',seed)
  for(let i=0;i<3;i++){
    const a=turn+i*2.09,dx=Math.cos(a),dz=Math.sin(a)
    b.tri([x+.09*h*dx,y+.5*h,z+.09*h*dz],[x+.34*h*dx,y,z+.34*h*dz],[x-.06*h*dz,y,z+.06*h*dx],'#947856')
    const u=x+lean+dx*.21*h,v=z+dz*.21*h,yy=y+h*(.65+.10*noise(seed+i))
    beam(b,[x+lean,y+.58*h,z],[u,yy+.1*h,v],.042*h,'#6e6549')
    const tint=['#438264','#6b9a5f','#94aa60','#4b8d77'][(seed+i)%4]
    if(i===1&&h>1.10){
      const tail=[u+.19*h,yy+.12*h,v+.035*h]
      beam(b,tail,[tail[0]-.028*h,yy-.23*h,tail[2]+.018*h],.011*h,'#667b49')
      leaf(b,tail[0]-.02*h,yy-.12*h,tail[2],turn,.15*h,.044*h,'#a3ab5a')
    }
    rings(b,u,yy,v,[[.14*h,0,.16*h],[.34*h,.08*h,.27*h],[.40*h,.20*h,.30*h],[.25*h,.33*h,.24*h,.036*h],[.08*h,.39*h,.10*h]],7,tint,a,.19,seed+i)
  }
}
function fern(b,x,y,z,size,seed){
  for(let i=0;i<6;i++)leaf(b,x,y+.04,z,seed+i*1.05,size*(.6+.4*noise(i+seed)),size*.14,i%2?'#829c57':'#5d905f')
  if(seed%3===0)rings(b,x,y+.03,z,[[.029,0],[.04,.13],[.014,.20]],5,'#d28959',seed)
}
function landingDeck(b,x,y,z,postHeight=()=>.56){
  for(const dx of [-.40,.40])for(const dz of [-.30,.04])beam(b,[x+dx,y-.34,z+dz],[x+dx,y+postHeight(dx,dz),z+dz],.031,'#785c46')
  for(let i=0;i<8;i++){const u=x-.49+i*.124;b.quad([u,y,z-.37],[u+.12,y,z-.37],[u+.12,y,z+.39],[u,y,z+.39],i%2?'#b58d63':'#aa835b')}
}

// Private outer-ferry boats load beside the drying yard on its open eastern bank.
export function sedgeFerryBerth(){
  return {x:sedge.x+2.92,y:-.036,z:sedge.z+.22}
}
export function bendBerth(){
  const {x,z}=regionalPosition(rainward.nodes.bend)
  // Outside the flared toe of the western sandbank; a canoe lies lengthwise to shore.
  return {x:x-2.48,y:-.036,z:z+.16}
}
// A split-cane hood shelters the relay crew. Leave the front of the deck clear for boats.
function bendLanding(b,x,z){
  const y=.42
  landingDeck(b,x,y,z,(dx,dz)=>(dx<0 ? .65 : .83)-(dz>0 ? .15 : .115))
  const berth=bendBerth(),end=berth.x+.18,head=x-.48
  for(const side of [-.112,.112]){
    beam(b,[head,y-.055,berth.z+side],[end,.105,berth.z+side],.029,'#795a43')
    beam(b,[end+.06,-.09,berth.z+side],[end+.06,.17,berth.z+side],.033,'#776049')
  }
  for(let i=0;i<13;i++){
    const plank=(t,side)=>[head+(end-head)*t,y+(.15-y)*t,berth.z+side]
    const a=i/13,c=(i+.94)/13
    b.quad(plank(a,-.145),plank(c,-.145),plank(c,.145),plank(a,.145),i%3?'#b4986c':'#a7875c')
  }
  beam(b,[end+.04,-.10,berth.z+.23],[end+.04,.37,berth.z+.23],.035,'#76563e')
  const ribs=[[-.52,.15,.71],[-.39,.24,.65],[-.15,.25,.62],[.12,.25,.64],[.34,.23,.76],[.53,.14,.96]]
  const cover=([u,width,rise],side,edge)=>[
    x+u,y+rise-(edge ? .16 : 0),z-.15+(edge ? side*width : 0)
  ]
  for(let i=1;i<ribs.length;i++){
    const left=ribs[i-1],right=ribs[i]
    for(const side of [-1,1]){
      const a=cover(left,side,true),b1=cover(right,side,true)
      const c=cover(right,side,false),d=cover(left,side,false)
      b.quad(a,b1,c,d,side===1?(i%2?'#468879':'#508f7f'):'#6b9e81')
      b.quad(a,[a[0],a[1]-.045,a[2]], [b1[0],b1[1]-.045,b1[2]],b1,'#c39861')
    }
    beam(b,cover(left,0,false),cover(right,0,false),.023,'#c49d63')
  }
  // Two stored paddles on the back rail. These are fittings, independent of cargo or river level.
  beam(b,[x-.40,y+.31,z-.075],[x+.40,y+.31,z-.075],.024,'#886044')
  for(const [u,h] of [[-.20,.46],[.07,.51]]){
    const blade=(side,lift)=>[x+u+side+.31*lift,y+.035+lift,z-.04-.045*lift]
    beam(b,blade(0,.16),blade(0,h),.017,'#cdab77')
    b.quad(blade(-.067,.09),blade(0,.0),blade(.067,.09),blade(.044,.22),'#cc9151')
    b.tri(blade(-.067,.09),blade(.044,.22),blade(-.035,.23),'#e4ba77')
  }
  // The upturned river end rests on a fork above its original post.
  beam(b,[x+.40,y+.46,z+.04],[x+.49,y+.81,z-.12],.029,'#916a45')
}
function loomPlatform(b,x,y,z){
  landingDeck(b,x,y,z)
  // A dark wooden beater makes the pale warp readable from overhead.
  b.quad([x-.30,y+.05,z+.12],[x+.30,y+.05,z+.12],[x+.30,y+.34,z+.27],[x-.30,y+.34,z+.27],'#654a41')
  for(const dx of [-.33,.33])beam(b,[x+dx,y+.03,z+.25],[x+dx,y+.39,z+.28],.026,'#6d4c3f')
  beam(b,[x-.33,y+.37,z+.28],[x+.33,y+.37,z+.28],.023,'#b38e5e')
}
function coil(b,x,y,z,size){
  for(let j=0;j<3;j++)for(let i=0;i<10;i++){
    const a=i*Math.PI/5,c=(i+1)*Math.PI/5
    beam(b,[x+Math.cos(a)*size,y+.02+j*.03,z+Math.sin(a)*size*.77],[x+Math.cos(c)*size,y+.02+j*.03,z+Math.sin(c)*size*.77],.022,'#d49a53')
  }
}
// Crownleaf is an open ropewalk: workers, bast and the trail share the front edge.
function fanPalm(b,x,y,z,h,turn){
  const crown=[x-.10*h,y+.56*h,z+.045*h]
  beam(b,[x,y-.08,z],crown,.053*h,'#817251')
  rings(b,x-.04*h,y+.07*h,z+.03*h,[[.083*h,0,.065*h],[.059*h,.26*h,.048*h,-.024*h]],6,'#9a8a5e',turn)
  for(let j=0;j<7;j++){
    const a=turn+j*.90,len=h*(.58+.105*(j%3)),dx=Math.cos(a),dz=Math.sin(a)
    const pt=(r,up,side)=>[crown[0]+(r*dx-side*dz)*len,crown[1]+up*len,crown[2]+(r*dz+side*dx)*len]
    const stem=pt(0,0,0),fold=pt(.52,.33,0),tip=pt(1,-.11-.045*(j%2),0)
    const tint=['#477e5c','#729455','#669b68','#8ba35a'][j%4]
    for(const side of [-1,1]){
      const shoulder=pt(.36,.22,side*.205),lobe=pt(.77,.13,side*.17)
      b.tri(stem,shoulder,fold,tint);b.tri(shoulder,fold,lobe,color(tint,.92))
      b.tri(fold,tip,lobe,j%3?tint:'#83a262')
    }
  }
}
function riverFig(b,x,y,z,h,seed){
  // Buttresses meet the bank and fork below a broad, stepped crown.
  for(let j=0;j<5;j++){
    const a=seed*.17+j*1.257,dx=Math.cos(a),dz=Math.sin(a)
    const tip=[x+.36*h*dx,y-.052,z+.36*h*dz]
    b.tri(tip,[x+.10*h*dz,y+.42*h,z-.10*h*dx],[x-.10*h*dz,y-.04,z+.10*h*dx],'#8c7650')
    beam(b,[x,y+.33*h,z],tip,.033*h,'#a08d62')
  }
  rings(b,x,y-.035,z,[[.15*h,0,.13*h],[.085*h,.35*h,.08*h],[.062*h,.74*h,.063*h,.065*h]],7,'#917857')
  for(const [j,a] of [.24,2.39,4.42].entries()){
    const u=x+Math.cos(a)*.25*h,v=z+Math.sin(a)*.23*h,base=y+h*(.68+j*.056)
    beam(b,[x+.04*h,y+.52*h,z],[u,base+.07*h,v],.058*h,'#927c57')
    const tint=['#477e65','#638d58','#8ca45c'][j]
    rings(b,u,base,v,[[.24*h,0,.17*h],[.43*h,.06*h,.32*h],[.39*h,.15*h,.30*h],[.19*h,.22*h,.15*h]],8,tint,a,.14,seed+j)
    if(j===0){
      const end=[u+.12*h,base-.22*h,v+.12*h]
      beam(b,[u+.24*h,base+.06*h,v],end,.017*h,'#668350')
      leaf(b,...end,.7,.19*h,.045*h,'#82a251')
    }
  }
}
// Sample the same raised triangles used by the rendered bank, once during mesh construction.
function bankHeight(faces,x,z,fallback){
  for(const [a,b,c] of faces){
    const ux=b[0]-a[0],uz=b[2]-a[2],vx=c[0]-a[0],vz=c[2]-a[2],det=ux*vz-uz*vx
    const s=((x-a[0])*vz-(z-a[2])*vx)/det,t=(ux*(z-a[2])-uz*(x-a[0]))/det
    if(s>=-.001&&t>=-.001&&s+t<=1.001)return a[1]+s*(b[1]-a[1])+t*(c[1]-a[1])
  }
  return fallback
}
function fallenLimb(b,x,y,z,turn){
  const tip=[x+.39*Math.cos(turn),y+.09,z+.39*Math.sin(turn)]
  beam(b,[x-.08,y+.035,z],tip,.06,'#6b6045')
  for(let j=0;j<3;j++){
    const u=x+(tip[0]-x)*j/4,v=z+(tip[2]-z)*j/4
    rings(b,u,y+.08+j*.01,v,[[.039,0,.054],[.057,.018,.064],[.031,.031,.039]],6,'#bb9568',j)
  }
  leaf(b,x+.05,y+.075,z,turn+1.6,.23,.052,'#759454')
}
function ropewalk(b,x,z){
  const deck=.69,wood='#805840',bamboo='#d2a86a'
  for(let i=0;i<9;i++){
    const u=x-.57+i*.123
    b.quad([u,deck,z-.37],[u,deck,z+.42],[u+.119,deck,z+.42],[u+.119,deck,z-.37],i%2?'#bd9569':'#b18b5f')
  }
  for(const dx of [-.44,.34]){
    for(const dz of [-.28,.24])beam(b,[x+dx,.21,z+dz],[x+dx,deck+.15,z+dz],.046,wood)
    beam(b,[x+dx,deck,z-.24],[x+dx-.055,1.48,z-.08],.044,wood)
    beam(b,[x+dx,deck+.04,z+.26],[x+dx-.055,1.48,z-.08],.038,bamboo)
  }
  // A shallow peaked canopy curves up at each end. The warp faces the river.
  for(let j=0;j<8;j++){
    const u=-.62+j*.15
    const roof=(dx,v)=>[x+dx,1.39+.14*Math.pow(Math.abs(dx)/.62,2)-(v+.12)*(v+.12)*1.6,z+v]
    const tint=['#c5ae78','#ddc78d','#c3ab70','#d2bb80'][j%4]
    for(const [l,r] of [[-.48,-.16],[-.16,.12]])b.quad(roof(u,l),roof(u,r),roof(u+.153,r),roof(u+.153,l),tint)
    b.tri(roof(u,.12),roof(u+.15,.12),[x+u+.075,roof(u,.12)[1]-.082,z+.17],j%3?'#548776':'#b68d59')
  }
  beam(b,[x-.54,1.48,z-.14],[x+.52,1.48,z-.14],.026,'#ad8b55')
  for(const dx of [-.48,.29]){
    beam(b,[x+dx,deck,z+.17],[x+dx,1.15,z+.21],.042,wood)
    rings(b,x+dx,1.12,z+.21,[[.064,0],[.064,.058]],7,'#c9955e')
  }
  beam(b,[x-.49,1.10,z+.18],[x+.31,1.10,z+.18],.04,wood)
  beam(b,[x-.47,.79,z+.33],[x+.30,.79,z+.33],.052,'#a37950')
  for(const dx of [-.36,-.22,-.08,.06,.20]){
    beam(b,[x+dx,.80,z+.31],[x+dx,1.08,z+.20],.014,'#d2bd83')
  }
}
// The loaded porter steps from the same landing and sloping treads that are drawn.
function crownleafStair(){
  const p=regionalPosition(rainward.nodes.loom)
  return Array.from({length:8},(_,j)=>[p.x+.38+j*.09,.68-j*.067,p.z+.28+j*.007])
}
function landingStair(b){
  const pts=crownleafStair(),first=pts[0],last=pts.at(-1)
  for(const dz of [-.14,.14]){
    beam(b,[first[0],first[1]-.065,first[2]+dz],[last[0]+.06,last[1]-.065,last[2]+dz],.039,'#73583e')
    for(const j of [1,5,7]){
      const [x,y,z]=pts[j];beam(b,[x,-.015,z+dz],[x,y+.045,z+dz],.031,'#856b49')
    }
  }
  for(const [i,[x,y,z]] of pts.entries())beam(b,[x,y,z-.16],[x,y,z+.16],.058,i%2?'#bc945f':'#c8a36e')
}
// A band of shell limestone leaves Sedge's work terrace, crosses the western
// shoal at (-2,8), and rejoins the existing landing at the Heron Sill.
export function shellStairWalk(){
  const yard=regionalPosition(rainward.nodes.plait),bar=regionalPosition({col:-2,row:8})
  return [[yard.x+.10,.50,yard.z-.56],[yard.x+.02,.46,yard.z-.96],
    [bar.x+.29,.38,bar.z+.67],[bar.x+.40,.31,bar.z+.15],[bar.x+.17,.27,bar.z-.44],...sillWalk().slice(-3)]
}
export function shellStair(dry){
  const b=new Surface(),path=shellStairWalk()
  b.id='plait'
  for(let seg=0;seg<5;seg++){
    const [x,y,z]=path[seg],[ex,ey,ez]=path[seg+1]
    const dx=ex-x,dz=ez-z,length=Math.hypot(dx,dz),ux=dx/length,uz=dz/length
    const count=Math.ceil(length/.50)
    // A shallow runnel skirts the rock spine. At flood the stone tips disappear
    // beneath a single surface. At ebb a narrow thread remains beside them.
    let bank
    for(let i=0;i<=count;i++){
      const t=i/count,offset=.08*Math.sin((seg+t)*2.4)
      const width=Math.sin(Math.PI*(seg+t)/5)*(.40+.10*Math.sin((seg+t)*5.7))
      const waterY=y+(ey-y)*t+(dry?-.078:.033)
      const edge=side=>[x+dx*t-uz*side,waterY,z+dz*t+ux*side]
      const left=offset+(dry?.21:-width*.85),right=offset+width*(dry?.89:1.28)
      const pair=[edge(left),edge(Math.max(left+.018,right))]
      if(bank)b.quad(bank[0],pair[0],pair[1],bank[1],dry?'#73968b':'#659b96')
      bank=pair
    }
    for(let i=0;i<count;i++){
      const seed=seg*27+i,t=(i+.5)/count,offset=(noise(seed+9)-.5)*.15
      const px=x+dx*t-uz*offset,pz=z+dz*t+ux*offset
      const top=y+(ey-y)*t,half=.20+.10*noise(seed),reach=length/count*(.38+.10*noise(seed+2))
      const ring=[[-.91,-.51],[-.45,-1],[.63,-.88],[1,-.24],[.80,.62],[-.26,1],[-1,.46]]
      const points=(h,scale)=>ring.map(([a,c])=>[px+scale*(ux*a*reach-uz*c*half),h,pz+scale*(uz*a*reach+ux*c*half)])
      const crown=points(top,.87),lip=points(top-.045,1),foot=points(top-.15,1.09)
      for(let j=0;j<ring.length;j++){
        const k=(j+1)%ring.length
        b.tri([px,top+.014,pz],crown[k],crown[j],color(dry?'#d5c395':'#8da6a1',.94+.08*noise(seed)))
        b.quad(crown[j],crown[k],lip[k],lip[j],'#b2a785')
        b.quad(lip[j],lip[k],foot[k],foot[j],'#81795e')
      }
      if(seg>=2&&i%3===0){
        const side=.38+.11*noise(seed+5)
        rings(b,px+uz*side,top-.14,pz-ux*side,[[.15,0,.11],[.14,.09,.10],[.10,.14,.08]],6,'#a69c7c',seed,.23,seed)
      }
    }
  }
  const mesh=b.mesh();mesh.userData.regionNode='plait';return mesh
}
export function crownleafPortage(){return [...crownleafStair(),...sillWalk()]}
function boundHank(b,x,y,z,r){
  // A tied skein stays recognizable on the loading rail and the carrier's back.
  for(const depth of [-.027,0,.027]){
    let last
    for(let i=0;i<=10;i++){
      const a=i*Math.PI/5,point=[x+Math.sin(a)*r*(.86-.18*Math.cos(a)),y+r*(1.25+Math.cos(a)*1.15),z+depth]
      if(last)beam(b,last,point,.023,'#d9a04d')
      last=point
    }
  }
  beam(b,[x-.074,y+1.9*r,z+.031],[x+.071,y+2.03*r,z+.031],.026,'#96604a')
}
export function crownleafGear(){
  const p=regionalPosition(rainward.nodes.loom),tool=new Surface(),rope=new Surface()
  // A boat-shaped scarlet shuttle carries a pale bobbin through the warp.
  rings(tool,0,0,0,[[.12,0,.034],[.15,.043,.049],[.12,.064,.035]],6,'#ae5339')
  beam(tool,[-.055,.071,0],[.055,.071,0],.030,'#ecca84')
  boundHank(rope,0,0,0,.112)
  const shuttle=tool.mesh(),hanks=[rope.mesh(),null]
  hanks[1]=hanks[0].clone()
  for(const m of [shuttle,...hanks])m.userData.regionNode='loom'
  function pose(stage,t,count){
    const pass=stage==='weaving'?Math.sin(t*Math.PI*3.5):0
    shuttle.position.set(p.x-.08+.25*pass,.94+.017*Math.abs(pass),p.z+.29)
    for(const [i,m] of hanks.entries()){
      m.visible=stage==='coiled'&&i<count
      if(m.visible)m.position.set(p.x+.08+i*.23,.71+Math.sin(t*Math.PI)*.07,p.z+.14+t*.23)
    }
  }
  pose('empty',1,0)
  return {shuttle,hanks,pose}
}
const sedge=regionalPosition(rainward.nodes.plait)
const clamp01=n=>Math.max(0,Math.min(1,n))
function sedgeWash([x,y,z],base){
  const u=x-sedge.x,v=z-sedge.z
  const reach=clamp01((3.35-Math.hypot(u,v))/.85)
  if(!reach)return base
  const stroke=.5*Math.sin(4*u+1.5*v)+.28*Math.sin(6*v-2*u)+.16*Math.sin(11*u+5*v)
  const wash=color('#87955f',1).lerp(color('#bac18a',1),clamp01(.48+.5*stroke))
  const silt=clamp01((.27-y)*7+.11*stroke)
  wash.lerp(color('#b1a179',1),silt)
  const path=Math.abs(u+.46+.48*Math.sin(1.9*v))
  wash.lerp(color('#cfb789',1),clamp01((.5-path)*3)*clamp01(1.5-Math.abs(v)))
  // Grounded contact shade below the raised workshop, fading into its worn approach.
  const shade=clamp01(1-(u-.1)**2/.62-(v+.05)**2/.40)
  return base.clone().lerp(wash.multiplyScalar(1-.25*shade),reach)
}
function sedgeReeds(b,x,y,z,seed,size){
  const count=5+Math.floor(noise(seed+3)*4)
  for(let i=0;i<count;i++){
    const a=seed+i*2.40,dx=Math.cos(a),dz=Math.sin(a)
    const u=x+.045*dx,v=z+.045*dz,len=size*(.66+.62*noise(seed+i)),w=size*.080
    const blade=(d,h,side)=>[u+dx*d*len-dz*w*side,y+h*len,v+dz*d*len+dx*w*side]
    const tint=['#5e875a','#83a36a','#728e53','#a3a45e'][i%4]
    const base=blade(0,-.04,0),fold=blade(.32,.58,0)
    for(const side of [-1,1]){
      const edge=blade(.26,.50,side),tip=blade(.72,.60+.30*noise(i+seed),0)
      b.tri(base,edge,fold,tint);b.tri(fold,edge,tip,color(tint,.92))
    }
    if(i===2&&noise(seed+11)>.24){
      const end=blade(.27,1.09,0)
      beam(b,[u,y-.01,v],end,.007,'#849457')
      rings(b,end[0],end[1]-.038,end[2],[[.013,0],[.019,.038],[.010,.071]],6,'#a66a43',a)
    }
  }
}
// The dyer's apron is occupied only while this captain's paid braid is on the frame.
function sedgeSpinner(b,x,z){
  const y=.69
  for(const d of [-.054,.053]){
    beam(b,[x+d,y+.22,z],[x+d,y+.06,z+.027],.034,'#575d52')
    rings(b,x+d,y+.012,z+.047,[[.052,0,.069],[.05,.043,.061]],6,'#805945')
  }
  rings(b,x,y+.16,z,[[.112,0,.085],[.103,.12,.079],[.126,.208,.064],[.060,.253,.05]],8,'#98715b',.2)
  b.quad([x-.07,y+.175,z+.077],[x+.078,y+.175,z+.077],[x+.069,y+.34,z+.078],[x-.065,y+.34,z+.078],'#637d79')
  rings(b,x+.025,y+.40,z-.016,[[.048,0],[.073,.046,.062],[.069,.11,.061],[.046,.133]],8,'#ba8765',.1)
  rings(b,x+.016,y+.49,z-.017,[[.085,0,.073],[.084,.035,.072],[.055,.072,.053]],8,'#c5b696',.1)
  for(const [d,reach] of [[-.096,.14],[.096,.20]]){
    const elbow=[x+d+.01,y+.27,z+.085],hand=[x+reach,y+.29+d*.25,z-.059]
    beam(b,[x+d,y+.36,z],elbow,.039,'#9e7965');beam(b,elbow,hand,.024,'#b88161')
    beam(b,hand,[x+.19,.96,z-.14],.008,'#ecce86')
  }
}
function sedgeHouse(b,x,z){
  loomPlatform(b,x,.69,z)
  // Overlapping palm mats follow a shallow camber and rise clear of the working side.
  for(let j=0;j<4;j++)for(let i=0;i<6;i++){
    const u=-.56+i*.186,v=-.53+j*.158
    const mat=(du,dv)=>{
      const a=u+du,c=v+dv
      return [x+a,1.44-.66*(c+.20)**2-.11*a*a+.012*(3-j),z+c]
    }
    const tone=['#6e8974','#687e6b','#84937a','#768875'][(j*7+i*3)%4]
    b.quad(mat(0,0),mat(0,.173),mat(.185,.173),mat(.185,0),tone)
    const end=mat(.185,.173),start=mat(0,.173)
    b.quad(start,end,[end[0],end[1]-.021,end[2]],[start[0],start[1]-.021,start[2]],'#506952')
  }
  // A reed-plaster back wall, recessed dye niche and a scalloped waxed-cloth sunshade.
  const wall=(x0,x1,y0,y1,tone)=>b.quad([x+x0,y0,z-.25],[x+x1,y0,z-.25],[x+x1,y1,z-.25],[x+x0,y1,z-.25],tone)
  wall(-.40,-.18,.70,1.21,'#d7b98b');wall(.13,.40,.70,1.21,'#ddc69a')
  wall(-.18,.13,.70,.85,'#bc976c');wall(-.18,.13,1.07,1.21,'#d4b587')
  beam(b,[x-.21,.85,z-.23],[x+.16,.85,z-.23],.032,'#815640')
  for(let i=0;i<7;i++){
    const edge=(u,d)=>[x+u,1.245-.11*d+.095*d*d+.07*(u/.51)**2,z+.045+d*.32]
    const u=-.52+i*.15,v=u+.15,tone=i===1||i===5?'#a2ab80':i%2?'#528e82':'#60978a'
    b.quad(edge(u,0),edge(u,.55),edge(v,.55),edge(v,0),tone)
    b.quad(edge(u,.55),edge(u,1),edge(v,1),edge(v,.55),tone)
    const lip=edge((u+v)/2,1);lip[1]-=.055
    b.tri(edge(u,1),lip,edge(v,1),tone)
  }
  for(const dx of [-.50,.48])beam(b,[x+dx,.70,z+.33],[x+dx,1.29,z+.35],.021,'#b78a5d')
  for(const [dx,dz,h,tone] of [[-.51,.30,.24,'#af6950'],[-.60,.17,.17,'#658a80']]){
    const u=x+dx,v=z+dz
    rings(b,u,.49,v,[[.056,0],[.088,h*.32],[.083,h*.72],[.052,h*.90],[.057,h]],9,tone,.31,.06,3)
    rings(b,u,.49+h+.001,v,[[.037,0]],9,'#594538')
  }
}
const combOffset={x:-.02,z:.66}
export function buildRainward(){
  let combGround
  const b=new Surface(),points=[],cells=new Set(),rimHeights=new Map(),sites=Object.entries(rainward.nodes).filter(([,n])=>n.col!=null)
  const rimKey=p=>[Math.round(p[0]*1000),Math.round(p[1]*1000)].join()
  for(const r of rainward.rows)for(let i=0;i<r.shape.length;i++){
    cells.add([r.col+i,r.row].join());const p=regionalPosition({col:r.col+i,row:r.row})
    for(let j=0;j<6;j++){const key=rimKey(corner(p,j)),a=rimHeights.get(key)??[0,0]
      a[0]+=r.shape[i]==='s' ? .15 : .33;a[1]++;rimHeights.set(key,a)}
  }
  const rim=p=>{const [sum,n]=rimHeights.get(rimKey(p));return sum/n}
  for(const r of rainward.rows)for(let i=0;i<r.shape.length;i++){
    const col=r.col+i,p=regionalPosition({col,row:r.row}),{x,z}=p,kind=r.shape[i],seed=177+col*6+r.row*13
    const nearest=sites.map(([id,n])=>[id,Math.hypot(col-n.col,r.row-n.row)]).sort((a,d)=>a[1]-d[1])[0]
    const named=nearest[1]===0;b.id=nearest[0];points.push(p)
    const terraceBank=Math.hypot(x-sedge.x,z-sedge.z)<3.8*hexRadius
    const grove=Math.abs(col+4)<=2&&Math.abs(r.row-6)<=2,faces=[]
    const y=kind==='H' ? .76+noise(seed)*.34:kind==='s' ? .17:kind==='u' ? .47:.38+noise(seed)*.13
    for(let j=0;j<6;j++){
      const a=corner(p,j),c=corner(p,j+1)
      const aa=[a[0],rim(a),a[1]],cc=[c[0],rim(c),c[1]]
      const tint=kind==='s'?'#a19765':kind==='H'?'#869361':kind==='u'?'#c1a875':'#9aa373'
      if(terraceBank){
        const u=[x,y,z],tone=color(tint,1)
        faces.push([u,aa,cc]);paintedFace(b,u,aa,cc,tone,5,sedgeWash)
      }else if(grove){
        const terrace=d=>[x+(d[0]-x)*.53,y+(d[1]-y)*.24,z+(d[2]-z)*.53]
        const u=terrace(aa),v=terrace(cc)
        const loam=kind==='u'?'#c0a779':kind==='H'?'#758b63':'#859765'
        faces.push([[x,y,z],u,v],[u,aa,cc],[u,cc,v])
        b.tri([x,y,z],u,v,color(loam,.97+.04*noise(seed+j)))
        b.quad(u,aa,cc,v,color(loam,.91+.07*noise(seed+j+3)))
      }else b.tri([x,y,z],cc,aa,color(tint,.96+.046*noise(seed+j)))
      const mx=a[0]+c[0]-x,mz=a[1]+c[1]-z,{row,col:column}=gridCell(mx,mz)
      if(!cells.has([column,row].join())){
        const ledge=(d,f,h)=>[x+(d[0]-x)*f,h,z+(d[2]-z)*f]
        const footA=ledge(aa,1.09,-.03),footC=ledge(cc,1.09,-.03)
        if(terraceBank){
          const side=d=>ledge(d,1.14,.068),toe=d=>ledge(d,1.24,-.033)
          const mid=[(aa[0]+cc[0])*.5,(aa[1]+cc[1])*.5,(aa[2]+cc[2])*.5]
          const lip=d=>ledge(d,1.035,d[1]-.055)
          const bulge=1.19+.075*noise(seed+j)
          const m=ledge(mid,bulge,.092),f=ledge(mid,bulge+.14,-.035)
          for(const [a,c,h,k,l,n] of [[aa,mid,side(aa),m,toe(aa),f],[mid,cc,m,side(cc),f,toe(cc)]]){
            b.quad(a,c,lip(c),lip(a),'#99a26b')
            b.quad(lip(a),lip(c),k,h,'#b09a71');b.quad(h,k,n,l,'#998c71')
          }
          if(noise(seed+j*8)>.20){
            const drift=(noise(seed+j)-.5)*.32
            sedgeReeds(b,m[0]+drift,m[1],m[2],seed+j,.25+.22*noise(seed+j*3))
            for(let i=0;i<3;i++){
              const d=.12+i*.21+noise(seed+i)*.09,u=m[0]+(cc[0]-mid[0])*d,v=m[2]+(cc[2]-mid[2])*d+.055*Math.sin(seed+i*2)
              const size=.68+.70*noise(seed+i+j)
              rings(b,u,.046,v,[[.08*size,0,.055*size],[.10*size,.035*size,.071*size],[.06*size,.078*size,.046*size]],7,i%2?'#9c9780':'#858979',i,.18,seed+i)
            }
          }
        }else if(grove){
          const capA=ledge(aa,1.025,aa[1]-.058),capC=ledge(cc,1.025,cc[1]-.058)
          const mudA=ledge(aa,1.065,.077),mudC=ledge(cc,1.065,.077)
          b.quad(aa,cc,capC,capA,'#9b9e68');b.quad(capA,capC,mudC,mudA,'#ab7955')
          b.quad(mudA,mudC,footC,footA,'#816748')
          if(!named&&(seed+j)%3===0){
            const u=(mudA[0]+mudC[0])*.5,v=(mudA[2]+mudC[2])*.5
            fern(b,u,.06,v,.245,seed+j)
          }
        }else b.quad(aa,cc,footC,footA,kind==='s'?'#877e58':'#ad8860')
      }
    }
    const floor=(dx,dz)=>bankHeight(faces,x+dx,z+dz,y)
    if(named){
      const id=b.id
      if(id==='loom'){
        ropewalk(b,x,z);landingStair(b)
        riverFig(b,x-.62,floor(-.62,-.46),z-.46,1.33,seed)
        fanPalm(b,x+.37,floor(.37,-.61),z-.61,.60,.4)
        for(let j=0;j<3;j++)fern(b,x-.74+.12*j,floor(-.74+.12*j,.16-j*.08),z+.16-j*.08,.22+j*.02,seed+j)
      }else if(id==='plait'){
        combGround=floor(combOffset.x,combOffset.z)-.018
        sedgeHouse(b,x,z)
        const berth=sedgeFerryBerth(),end=berth.x-.18
        // Follow the terrace to its lip before stepping down over the drying bank.
        const deck=[[x+.82,floor(.82,.22)+.065],[x+1.76,floor(1.63,.22)+.084],[end,.123]]
        for(let span=1;span<deck.length;span++){
          const [x0,y0]=deck[span-1],[x1,y1]=deck[span]
          const plank=(t,side)=>[x0+(x1-x0)*t,y0+(y1-y0)*t,berth.z+side]
          for(const side of [-.12,.12])beam(b,[x0,y0-.036,berth.z+side],[x1,y1-.036,berth.z+side],.028,'#795c49')
          for(let i=0;i<6;i++){
            const a=i/6,c=(i+.93)/6
            b.quad(plank(a,.145),plank(c,.145),plank(c,-.145),plank(a,-.145),i%3?'#aa895f':'#927556')
          }
        }
        beam(b,[end-.02,-.08,berth.z-.21],[end-.02,.32,berth.z-.21],.032,'#796249')
        for(let j=0;j<5;j++){
          const v=.09+j*.11,u=-.46-.18*Math.sin(1.9*v)+.035*Math.sin(j*4)
          rings(b,x+u,floor(u,v)-.012,z+v,[[.13,0,.066],[.121,.032,.06],[.099,.041,.052]],7,j%2?'#a39878':'#ae9e7d',.42+j*.28,.18,seed+j)
        }
        const angle=-2.08,dx=Math.cos(angle),dz=Math.sin(angle)
        for(let j=0;j<7;j++){
          const d=.28+j*.12,u=x+dx*d,v=z+dz*d,h=.68-j*.071
          const board=(along,side)=>[u+dx*along-dz*side,h,v+dz*along+dx*side]
          b.quad(board(0,-.14),board(.117,-.14),board(.117,.14),board(0,.14),j%2?'#b99868':'#a68053')
        }
        riverFig(b,x-.66,floor(-.66,-.49),z-.49,.98,seed)
        sedgeReeds(b,x-.58,floor(-.58,.43),z+.43,seed,.25)
        fanPalm(b,x+.39,floor(.39,-.59),z-.59,.55,.6)
        for(let j=0;j<4;j++)beam(b,[x+.56+j*.04,y,z-.29],[x+.55+j*.045,y+.39,z-.27],.018,'#c9aa68')
      }else if(id==='bend'){bendLanding(b,x,z);fern(b,x-.56,y,z+.16,.31,seed)}
    }else if(terraceBank){
      if(kind==='f'||kind==='H')riverFig(b,x-.39,floor(-.39,-.39),z-.39,.75+.46*noise(seed),seed)
      if(kind!=='s')fanPalm(b,x+.23,floor(.23,-.16),z-.16,.49+.22*noise(seed+1),seed)
      const dx=.48*Math.sin(seed),dz=.37*Math.cos(seed*.73)
      sedgeReeds(b,x+dx,floor(dx,dz),z+dz,seed,.32+.12*noise(seed))
      if(kind==='s'&&noise(seed)>.49)fallenLimb(b,x-.28,floor(-.28,.14),z+.14,seed)
    }else if(grove&&kind==='H'){
      riverFig(b,x-.12,floor(-.12,-.14),z-.14,1.16+.38*noise(seed),seed)
      fanPalm(b,x+.40,floor(.4,.27),z+.27,.47,seed)
    }else if(grove&&kind==='f'){
      const h=r.row>6?.57:.77
      fanPalm(b,x-.24,floor(-.24,-.22),z-.22,h+.21*noise(seed),seed)
      fern(b,x-.52,floor(-.52,.03),z+.03,.23,seed+2)
      if(seed%3===0)fallenLimb(b,x-.48,floor(-.48,.09),z+.09,seed*.38)
    }else if(grove){
      fern(b,x-.36,floor(-.36,-.08),z-.08,.36,seed)
      fallenLimb(b,x-.26,floor(-.26,-.11),z-.11,seed*.24)
    }else if(kind==='H'||kind==='f'&&noise(seed)>.28){
      canopy(b,x-.17,y,z-.12,kind==='H'?1.12+.76*noise(seed):.69+.4*noise(seed),seed)
      if(noise(seed+8)>.54)fern(b,x+.43,y,z+.21,.30,seed)
    }else{fern(b,x-.26,y,z-.19,.44,seed);fern(b,x+.24,y,z+.19,.31,seed+1)}
  }
  const p=regionalPosition(rainward.nodes.winch);b.id='winch'
  for(const dx of [-.35,.37])for(const dz of [-.21,.21])beam(b,[p.x+dx,-.07,p.z+dz],[p.x+dx,.22,p.z+dz],.040,'#7c6650')
  for(let i=0;i<8;i++){const u=p.x-.43+.106*i;b.quad([u,p.y,p.z-.27],[u+.103,p.y,p.z-.27],[u+.103,p.y,p.z+.30],[u,p.y,p.z+.30],'#ac936d')}
  rings(b,p.x+.20,p.y,p.z,[[.14,0],[.11,.09],[.09,.27],[.15,.30]],8,'#775946')
  beam(b,[p.x-.06,p.y+.28,p.z],[p.x+.46,p.y+.28,p.z],.021,'#c39a60')
  const mesh=b.mesh();mesh.userData.march=true;return {mesh,points,combGround}
}
// Coordinates shared by the gravel steps, the porter, and the two mooring piles.
export function sillWalk(){
  const l=regionalPosition(rainward.nodes.loom),g=regionalPosition(rainward.nodes.sill)
  return [[l.x+1.01,.16,l.z+.27],[l.x+1.28,.14,l.z+.32],[g.x-.85,.13,g.z-.82],[g.x-.66,.145,g.z-.45],
    [g.x-.30,.155,g.z-.21],[g.x+.07,.17,g.z-.10],[g.x+.39,.14,g.z+.03],[g.x+.60,.094,g.z+.14]]
}
// The dry causeway ends at a landing that slides on two fixed guide piles.
// The gear hung above it announces the next boarding, independently of the waterline.
function boardingGear(x,z){
  const b=new Surface();b.id='sill'
  const y=.76
  beam(b,[x-.38,y-.025,z],[x,y+.055,z],.038,'#b78048')
  beam(b,[x,y+.055,z],[x+.38,y-.025,z],.038,'#b78048')
  for(const side of [-1,1]){
    const u=x+side*.31
    beam(b,[u,y,z],[u-side*.065,y-.21,z],.021,'#f0cf8d')
    beam(b,[u-side*.065,y-.21,z],[u+side*.07,y-.21,z],.024,'#be8d4b')
    beam(b,[u+side*.07,y-.21,z],[u,y,z],.021,'#f0cf8d')
  }
  const split=b.positions.length/3
  // A broad carved paddle with a raised spine makes a different outline to the two slings.
  beam(b,[x-.25,.43,z],[x+.15,.96,z],.034,'#d9b477')
  const neck=[x+.11,.90,z],left=[x+.09,1.07,z],tip=[x+.37,1.22,z],right=[x+.32,.99,z],rib=[x+.24,1.07,z+.047]
  b.tri(neck,left,rib,'#efe0aa');b.tri(left,tip,rib,'#e7c58b')
  b.tri(tip,right,rib,'#bc7a46');b.tri(right,neck,rib,'#c9955b')
  const mesh=b.mesh();mesh.userData.march=true
  return {mesh,split,end:b.positions.length/3}
}
export function floodSill(waterMaterial){
  const b=new Surface(),flood=new Surface(),foam=new Surface(),collar=new Surface();b.id=flood.id=foam.id=collar.id='sill'
  const g=regionalPosition(rainward.nodes.sill),walk=sillWalk(),sx=g.x+.13,sz=g.z-.53
  // A continuous lens of gravel rests between the two banks. Coarser pale
  // stones form a walkable crown; the wet shingle darkens toward the water.
  let last
  for(const [i,[x,h,z]] of walk.entries()){
    const taper=i===0 ? .40 : i===walk.length-1 ? .45 : 1,w=(.32+.055*Math.sin(i*2.2))*taper
    const rib=[[-1,-.018],[-.74,.037],[-.37,h-.032],[.20,h-.013],[.68,.067],[1,-.018]].map(([d,y])=>[x-w*.57*d,y,z+w*d])
    if(last)for(let j=0;j<5;j++)b.quad(last[j],rib[j],rib[j+1],last[j+1],['#726e58','#a88b62','#c7a273','#ba996e','#837657'][j])
    last=rib
    rings(b,x+.035,h-.044,z,[[.18,0,.115],[.14,.057,.090],[.066,.077,.053]],6,i%3?'#d5bb90':'#a59e7a',.39*i,.12,7+i)
    for(let j=0;j<3;j++){
      const dx=.27*Math.sin(i+j*2),dz=(j%2?-.27:.21)
      rings(b,x+dx,.016,z+dz,[[.098,0,.068],[.073,.06,.047],[.023,.075,.028]],5,j%2?'#7b7561':'#b7a17e',j+i)
    }
  }
  // The local tongue of river water tapers into the surrounding river at its edges.
  // Only its height changes: the stones and timber keep their physical positions.
  const sweep=[[-1.67,-1.27,.15],[-1.23,-.87,.53],[-.73,-.47,.72],[-.19,-.23,.81],[.38,-.03,.73],[.95,.20,.58],[1.43,.33,.19]]
  let prev
  for(const [i,[u,v,w]] of sweep.entries()){
    const h=i===0||i===sweep.length-1 ? .015 : .25
    const cross=[[-1,.005],[-.58,h*.83],[.04,h],[.55,h*.88],[1,.005]].map(([k,y])=>[g.x+u-.37*w*k,y,g.z+v+w*k])
    if(prev)for(let j=0;j<4;j++)flood.quad(prev[j],prev[j+1],cross[j+1],cross[j],'#ffffff')
    prev=cross
  }
  for(const [i,u] of [-1.01,-.43,.22,.69].entries()){
    const x=g.x+u,z=g.z+u*.44-.17
    beam(foam,[x,.253,z],[x+.20,.251,z+.035],.011,'#d0dbc0')
    beam(foam,[x+.20,.251,z+.035],[x+.30,.245,z+.007],.009,'#c0d6bb')
  }
  // The white heron weathercock can be read against the canopy in silhouette.
  rings(b,sx,-.03,sz,[[.115,0],[.12,.20],[.073,.25],[.068,.90],[.088,.95]],6,'#71513d')
  for(let i=1;i<=4;i++)beam(b,[sx-.09,.14*i+.04,sz],[sx+.09,.14*i+.04,sz],.024,i%2?'#f1c976':'#b86b50')
  beam(b,[sx,.91,sz],[sx,.998,sz],.027,'#705f48')
  rings(b,sx,1,sz,[[.10,0,.066],[.175,.074,.089],[.13,.128,.052]],6,'#e6dec3',.12)
  beam(b,[sx+.09,1.075,sz],[sx+.185,1.21,sz],.047,'#e3dfc6')
  rings(b,sx+.18,1.17,sz,[[.078,0,.058],[.083,.059,.064],[.042,.091,.047]],6,'#e5ddc1')
  b.tri([sx+.23,1.235,sz+.016],[sx+.45,1.205,sz],[sx+.23,1.185,sz-.017],'#bf8842')
  b.tri([sx-.22,1.16,sz],[sx+.025,1.095,sz+.08],[sx-.09,1.018,sz+.07],'#66817b')
  rings(collar,sx,.067,sz,[[.15,0],[.17,.038],[.15,.10],[.106,.12]],8,'#dfa64e')
  const [endX,,endZ]=walk.at(-1)
  for(const dz of [-.18,.18]){
    beam(b,[endX+.15,-.02,endZ+dz],[endX+.15,.32,endZ+dz],.044,'#705641')
    rings(b,endX+.15,.235,endZ+dz,[[.056,0],[.055,.062]],6,'#dbc497')
  }
  const landing=new Surface();landing.id='sill'
  for(let i=0;i<4;i++){
    const x=endX-.55+i*.14,y=.185-i*.026,z=endZ-.12+i*.024
    b.quad([x,y,z-.14],[x+.13,y,z-.14],[x+.13,y,z+.14],[x,y,z+.14],i%2?'#b68b59':'#d2aa77')
    b.quad([x+.13,y,z-.14],[x+.13,y-.055,z-.14],[x+.13,y-.055,z+.14],[x+.13,y,z+.14],'#886441')
  }
  for(const dz of [-.13,.13])beam(landing,[endX-.02,.047,endZ+dz],[endX+.51,.047,endZ+dz],.05,'#8c784b')
  for(let i=0;i<6;i++){
    const x=endX-.035+i*.09,y=.095
    landing.quad([x,y,endZ-.164],[x+.081,y,endZ-.164],[x+.081,y,endZ+.164],[x,y,endZ+.164],i%2?'#dec18a':'#c49f6d')
  }
  const markerX=endX+.15,markerZ=endZ+.18
  beam(b,[markerX,.29,markerZ],[markerX,.79,markerZ],.038,'#68543e')
  const gear=boardingGear(markerX,markerZ),pontoon=landing.mesh();pontoon.userData.march=true
  const mesh=b.mesh(),water=flood.mesh(),float=collar.mesh()
  const flecks=foam.mesh();flecks.castShadow=false;water.add(flecks)
  for(const part of [mesh,water,float,flecks])part.userData.march=true
  water.material.dispose();water.material=waterMaterial
  water.castShadow=false;mesh.add(water,float,pontoon,gear.mesh);mesh.userData.gauge={water,float,pontoon,gear}
  return mesh
}
export function setSillBoarding(mesh,canoe){
  const {mesh:sign,split,end}=mesh.userData.gauge.gear
  sign.geometry.setDrawRange(canoe?split:0,canoe?end-split:split)
}
export function setSillHeight(mesh,level){
  const {water,float,pontoon}=mesh.userData.gauge
  pontoon.position.y=level*.198
  water.visible=level>.025;water.scale.y=Math.max(.02,level);float.position.y=level*.42
}
export function coilCarrier(){
  const b=new Surface()
  rings(b,0,.19,0,[[.105,0,.096],[.128,.17,.108],[.073,.26,.063]],6,'#548375')
  rings(b,.02,.43,0,[[.067,0],[.087,.055],[.063,.13]],7,'#b67e58')
  rings(b,.02,.53,0,[[.15,0],[.102,.033],[.032,.088]],7,'#d4ad69')
  beam(b,[-.14,.39,0],[.21,.41,0],.022,'#8b683f')
  boundHank(b,-.15,.18,.073,.091)
  for(const dz of [-.075,.075])beam(b,[-.21,.16,dz],[-.18,.44,dz],.016,'#9b7853')
  beam(b,[-.20,.43,-.09],[-.20,.43,.09],.022,'#b08d5b')
  beam(b,[-.095,.45,.066],[.08,.23,.084],.024,'#e0be78')
  const mesh=b.mesh(),legs=[]
  for(const [x,z] of [[-.063,.083],[.063,-.069]]){
    const leg=new Surface()
    beam(leg,[0,0,0],[.016,-.094,0],.041,'#705742')
    beam(leg,[.016,-.094,0],[-.052,-.17,0],.035,'#956c4d')
    rings(leg,-.025,-.20,0,[[.083,0,.042],[.081,.046,.044]],5,'#674a34')
    const limb=leg.mesh();limb.position.set(x,.22,z);mesh.add(limb);legs.push(limb)
  }
  mesh.userData.stride=legs
  return mesh
}
// The two public fits share the same pile footings on the work side of Sedge House.
function sedgeAnnex(b,fit){
  const p=regionalPosition(rainward.nodes.plait),x=p.x+.63,z=p.z+.25
  b.id='plait'
  const post=(u,y,v,h,r=.037)=>beam(b,[x+u,y,z+v],[x+u,h,z+v],r,'#77553d')
  for(const u of [-.20,.24])for(const v of [-.19,.23])post(u,-.045,v,.67,.046)
  for(let i=0;i<6;i++){
    const u=x-.26+i*.099
    b.quad([u,.68,z-.23],[u+.096,.68,z-.23],[u+.096,.68,z+.28],[u,.68,z+.28],i%2?'#c3a270':'#aa8553')
  }
  if(fit==='wheel'){
    const h=1.03,r=.36
    for(const d of [-.12,.09]){
      beam(b,[x-.24,.68,z+d],[x,h,z+d],.044,'#79563e')
      beam(b,[x+.24,.68,z+d],[x,h,z+d],.044,'#79563e')
    }
    beam(b,[x,h,z-.21],[x,h,z+.23],.050,'#e3b568')
    const wheel=new Surface(),ring=(a,d,radius)=>[Math.cos(a)*radius,Math.sin(a)*radius,d]
    // Bevelled bentwood rim and a pale quadrant that can be followed through a turn.
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8,c=(i+1)*Math.PI/8,tint=i<4?'#e6bd77':'#a97649'
      for(const [d,e,s,t] of [[-.043,-.052,r-.053,r-.012],[-.052,0,r-.012,r],[0,.049,r,r-.013],[.049,.037,r-.013,r-.058],[.037,-.043,r-.058,r-.053]])
        wheel.quad(ring(a,d,s),ring(c,d,s),ring(c,e,t),ring(a,e,t),tint)
      if(i%2===0)beam(wheel,[0,0,0],ring(a,0,r-.027),.024,'#9b653d')
    }
    beam(wheel,[0,0,-.075],[0,0,.077],.068,'#cf965f')
    beam(wheel,[0,0,.070],[.16,.03,.070],.025,'#dbbb74')
    beam(wheel,[.16,.03,.070],[.16,.03,.145],.039,'#764f38')
    beam(b,[x-r,h,z+.15],[p.x+.18,.97,p.z+.17],.014,'#e5cc90')
    const rotor=wheel.mesh()
    rotor.position.set(x,h,z+.15);rotor.userData.regionNode='plait'
    return rotor
  }else{
    for(const u of [-.22,.24])for(const v of [-.21,.21])post(u,.66,v,1.26)
    for(const h of [.81,.97])for(const v of [-.19,.18])
      beam(b,[x-.22,h,z+v],[x+.24,h,z+v],.026,'#c89d5d')
    for(let i=0;i<6;i++){
      const u=x-.22+.087*i
      beam(b,[u,.82,z-.20],[u,.82,z+.235],.022,'#dcc296')
      beam(b,[u,1.13,z+.18],[u,1.06,z+.23],.013,'#b78956')
    }
    // Steep folded palm thatch sheds the flood rain beyond the raised rack.
    for(let i=0;i<6;i++){
      const u=x-.33+i*.115
      for(const edge of [-1,1])b.quad([u,1.48,z-.02],[u+.12,1.48,z-.02],
        [u+.14,1.20,z+edge*.34],[u-.012,1.19,z+edge*.34],i%2?'#c29752':'#d8b875')
    }
    beam(b,[x-.36,1.49,z-.02],[x+.39,1.49,z-.02],.030,'#92643f')
  }
}
export function reedWorks(m,job,tide,combGround){
  const b=new Surface(),p=regionalPosition(rainward.nodes.winch);b.id='winch'
  const loads=publicRackLoads(m.rack)
  let horse
  if(loads!==null){
    const firstFace=b.tiles.length
    // The old capstan keeps the back of the quay. Hang the actual public coils
    // on its front flaking rail, with both trestles grounded on the dock boards.
    const at=([x,y,z])=>[p.x-.045+.57*x,p.y+.57*y,p.z+.175+.57*z]
    drawFlakingHorse((a,c,d,ink)=>b.tri(at(a),at(c),at(d),ink),loads)
    horse={firstFace,endFace:b.tiles.length,loads}
  }
  if(m.used)beam(b,[p.x+.18,p.y+.18,p.z],[p.x+.56,p.y+.17,p.z-.32],.018,'#d49a53')
  // Public unworked bast sits under its own drying rail, away from private freight.
  const loom=regionalPosition(rainward.nodes.loom);b.id='loom'
  for(let i=0;i<m.fiber.loom;i++){
    const u=loom.x-.56+i*.078
    for(let j=0;j<3;j++)beam(b,[u+j*.017,.70,loom.z+.28],[u-.044+j*.018,1.06,loom.z+.255],.019,j%2?'#d7ba74':'#b99759')
    beam(b,[u-.027,.86,loom.z+.286],[u+.052,.86,loom.z+.286],.018,'#767953')
  }
  const bundles=publicBastBundles(m.fiber.plait)
  let comb
  if(bundles!==null&&Number.isFinite(combGround)){
    const yard=regionalPosition(rainward.nodes.plait),firstFace=b.tiles.length
    b.id='plait'
    const at=([x,y,z])=>[yard.x+combOffset.x+.90*x,combGround+.90*y,yard.z+combOffset.z+.90*z]
    drawBastComb((a,c,d,ink)=>b.tri(at(a),at(c),at(d),ink),bundles)
    comb={firstFace,endFace:b.tiles.length,loads:bundles}
  }
  const fitted=m.sedgeFit==='wheel'||m.sedgeFit==='loft'
  const rotor=fitted?sedgeAnnex(b,m.sedgeFit):null
  if(job&&job.site!=='loom'){
    const n=regionalPosition(rainward.nodes[job.site]);b.id=job.site
    if(tide<job.ready){
      if(job.site==='plait')sedgeSpinner(b,n.x-.20,n.z+.32)
      const total=job.coils===1?6:10
      for(let i=0;i<total;i++){
        const x=n.x-.25+i*(.50/(total-1))
        beam(b,[x,.74,n.z+.143],[x+.015,1.043,n.z+.289],.017,i%2?'#eab961':'#ecd29b')
      }
      beam(b,[n.x-.21,.89,n.z+.225],[n.x+.12,.97,n.z+.27],.026,'#9b5343')
    }else if(fitted&&job.site==='plait'){
      // The wheel delivers its hanks to the apron; the loft stores them under the eaves.
      const loft=m.sedgeFit==='loft'
      const x=loft ? .50 : .23, y=loft ? .81 : .69, z=loft ? .48 : .46
      for(let i=0;i<job.coils;i++)boundHank(b,n.x+x+i*.23,y,n.z+z,.132)
    }else for(let i=0;i<job.coils;i++)coil(b,n.x-.12+i*.24,.69,n.z+.26,.13)
  }
  const mesh=b.mesh();mesh.userData.march=true
  if(horse)mesh.userData.flakingHorse=horse
  if(comb)mesh.userData.bastComb=comb
  if(rotor){mesh.add(rotor);mesh.userData.rotor=rotor}
  return mesh
}
export function reedCanoe(count,league=false){
  const b=new Surface()
  if(league){
    rings(b,0,.022,0,[[.36,0,.048],[.53,.085,.12],[.56,.126,.12],[.48,.141,.079]],8,'#854f3d',0)
    for(const end of [-1,1])beam(b,[end*.43,.10,0],[end*.60,.23,0],.027,'#d2a15f')
  }else drawCordCradle(b)
  for(let i=0;i<count;i++)coil(b,i*.22-.04,.136,0,.091)
  rings(b,-.22,.13,0,[[.067,0],[.070,.11],[.042,.16]],7,'#57747b')
  rings(b,-.22,.28,0,[[.061,0],[.058,.065]],7,'#cb9d6d')
  if(league){
    // Heather's forked plum pennant and a bronze ferrule mark the hired reed boat.
    beam(b,[.31,.13,-.03],[.31,.65,-.03],.017,'#b89158')
    const point=(x,h)=>[x,h,-.036+.04*Math.sin(8*x)]
    b.quad(point(.31,.64),point(.08,.63),point(.08,.49),point(.31,.49),'#805273')
    b.tri(point(.08,.63),point(-.04,.61),point(.08,.55),'#b97f96')
    b.tri(point(.08,.55),point(-.04,.46),point(.08,.49),'#b97f96')
    b.quad(point(.21,.613),point(.14,.572),point(.21,.527),point(.265,.572),'#ead7a3')
  }
  const oar=new Surface()
  beam(oar,[0,.08,.04],[.17,-.19,-.22],.016,'#cfab75')
  oar.quad([.13,-.13,-.15],[.18,-.12,-.16],[.25,-.23,-.26],[.19,-.25,-.25],'#ae835a')
  const mesh=b.mesh(),paddle=oar.mesh();paddle.position.set(-.24,.24,-.03);mesh.add(paddle);mesh.userData.paddle=paddle
  return mesh
}

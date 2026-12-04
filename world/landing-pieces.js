// Original packet service miniatures. Both the board and the editable GLB exporter use these faces.
const pigment={wood:'#996543',edge:'#d9ab75',deep:'#376663',teal:'#58908a',canvas:'#f0d6a1',clay:'#af6149',iron:'#505455'}
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const minus=(a,b)=>a.map((v,i)=>v-b[i])
const unit=a=>a.map(v=>v/Math.hypot(...a))
function loft(b,rows,colors){
  const points=rows.flat(),c=[0,1,2].map(i=>points.reduce((n,p)=>n+p[i],0)/points.length)
  function face(a,d,e,tint){
    const n=cross(minus(d,a),minus(e,a)),v=minus(a,c)
    if(n.reduce((sum,x,i)=>sum+x*v[i],0)<0)b.tri(a,e,d,tint)
    else b.tri(a,d,e,tint)
  }
  for(let i=1;i<rows.length;i++)for(let j=0;j<rows[i].length;j++){
    const k=(j+1)%rows[i].length,a=rows[i-1],d=rows[i],t=colors[j%colors.length]
    face(a[j],d[j],d[k],t);face(a[j],d[k],a[k],t)
  }
  for(const row of [rows[0],rows.at(-1)])for(let j=1;j<row.length-1;j++)face(row[0],row[j],row[j+1],colors[0])
}
function timber(b,a,d,r,tint,sides=6,end=r){
  const axis=unit(minus(d,a)),u=unit(cross(axis,Math.abs(axis[1])>.9?[1,0,0]:[0,1,0])),v=cross(axis,u)
  loft(b,[a,d].map((p,k)=>Array.from({length:sides},(_,i)=>p.map((x,j)=>x+(k?end:r)*(u[j]*Math.cos(2*Math.PI*i/sides)+v[j]*Math.sin(2*Math.PI*i/sides))))),[tint])
}
function plank(b,x,y,z,w,h,d,tint){
  loft(b,[y,y+h].map(v=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,c])=>[x+w*a/2,v,z+d*c/2])),[tint])
}
export function packetBox(b,x,y,z){
  plank(b,x,y,z,.31,.16,.215,pigment.edge)
  for(const a of [-.09,.09])plank(b,x+a,y-.001,z,.024,.165,.221,pigment.teal)
}
export function drawShoalScow(b,laden=true,ink=pigment.clay){
  const sections=[[-.54,.09,.19],[-.40,.205,.15],[.25,.215,.15],[.46,.145,.20],[.55,.07,.26]]
  // Open forward hold between two golden gunwales; the raised stern carries a split awning.
  loft(b,sections.map(([x,w,h])=>[[x,.007,-w*.68],[x,.007,w*.68],[x,h*.75,w],[x,h*.75,-w]]),[pigment.wood,pigment.deep,pigment.edge,pigment.deep])
  for(const s of [-1,1])for(let i=1;i<sections.length;i++){
    const [x,w,h]=sections[i-1],[u,v,t]=sections[i]
    loft(b,[[x,w,h],[u,v,t]].map(([a,c,d])=>[[a,d*.73,s*c],[a,d*1.12,s*(c+.012)],[a,d*1.12,s*(c-.008)],[a,d*.73,s*(c-.022)]]),[pigment.teal,pigment.edge,pigment.wood])
  }
  for(const z of [-.14,.14]){
    timber(b,[-.36,.12,z],[-.36,.38,z],.014,pigment.wood)
    timber(b,[-.11,.12,z],[-.08,.39,z],.014,pigment.wood)
  }
  for(let i=0;i<4;i++){
    const points=t=>[[-.40,.38+.072*Math.sin(t*Math.PI),-.17+.34*t],[-.065,.39+.072*Math.sin(t*Math.PI),-.17+.34*t]]
    const [a,d]=points(i/4),[e,f]=points((i+1)/4)
    loft(b,[[a,d,f,e],[a,d,f,e].map(([x,y,z])=>[x,y+.014,z])],[i===1?ink:pigment.canvas])
  }
  timber(b,[.29,.12,-.13],[.38,.58,-.11],.015,pigment.wood)
  loft(b,[[[.37,.53,-.11],[.21,.51,-.09],[.23,.59,-.09],[.38,.58,-.11]],[[.37,.53,-.105],[.21,.51,-.085],[.23,.59,-.085],[.38,.58,-.105]]],[ink])
  timber(b,[-.49,.15,.10],[-.58,.30,.14],.022,pigment.wood)
  if(laden)packetBox(b,.118,.121,0)
}
export function drawQuayBarrow(b,laden=true,ink=pigment.clay){
  const axle=-.08,r=.134
  for(const side of [-1,1]){
    const z=side*.163
    timber(b,[axle,r+.013,z-.014],[axle,r+.013,z+.014],r,pigment.iron,12)
    timber(b,[axle,r+.013,z-.017],[axle,r+.013,z+.017],r*.76,pigment.edge,10)
    timber(b,[axle,r+.013,z-.022],[axle,r+.013,z+.022],.037,pigment.deep)
    timber(b,[-.26,.15,side*.106],[.39,.26,side*.11],.021,pigment.wood)
    timber(b,[.11,.171,side*.103],[.16,.01,side*.13],.021,pigment.deep)
    timber(b,[-.25,.17,side*.117],[-.30,.41,side*.125],.018,pigment.wood)
  }
  plank(b,-.055,.166,0,.41,.041,.252,pigment.edge)
  for(const side of [-1,1])plank(b,-.055,.197,side*.126,.41,.042,.022,pigment.deep)
  for(const y of [.265,.345])plank(b,-.27,y,0,.032,.045,.267,ink)
  if(laden)packetBox(b,-.05,.207,0)
}

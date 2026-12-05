// One authored civic exhibit at Alder Roads. No client prediction of a charter,
// its holder or its private offer. Older coast editions may have no station.
export const articlesTile=68
export function publicArticles(view){
  const d=view.diplomacy
  if(!d||!Array.isArray(d.public)||!Number.isInteger(view.tide))return null
  const sites=[...(d.stations??[]),...(d.camps??[])]
  const p=sites.find(site=>site.tile===articlesTile)
  if(!p||typeof p.open!=='boolean')return null
  const ratified=d.public.some(a=>a.tile===p.tile&&a.sponsor===p.sponsor&&
    (a.port==null?!p.primary:a.port===p.port)&&a.until>view.tide)
  return ratified?(p.open?'open':'suspended'):'unsigned'
}

// Local +Y is up; the stepped desk faces +Z. Only a ratified, usable station
// flies the double tail. A retained but suspended agreement lies bound on the desk.
export function drawArticlesPennant(tri,open=false,suspended=false){
  const quad=(a,b,c,d,ink)=>{tri(a,b,c,ink);tri(a,c,d,ink)}
  function slab(x,z,y,rx,rz,h,ink,cap=ink){
    const cut=Math.min(rx,rz)*.28
    const rim=[[-rx+cut,-rz],[-rx,-rz+cut],[-rx,rz-cut],[-rx+cut,rz],[rx-cut,rz],[rx,rz-cut],[rx,-rz+cut],[rx-cut,-rz]]
    for(let i=0;i<rim.length;i++){
      const a=rim[i],b=rim[(i+1)%rim.length],p=[x+a[0],y,z+a[1]],q=[x+b[0],y,z+b[1]]
      const r=[q[0],y+h,q[2]],s=[p[0],y+h,p[2]]
      quad(p,q,r,s,ink);tri(s,r,[x,y+h,z],cap)
    }
  }
  // A voussoir arch cut from two sweeps, with daylight under the soffit.
  const arch=(a,r,z)=>[Math.cos(a)*r,.67+Math.sin(a)*r,z]
  for(let i=0;i<7;i++){
    const a=i*Math.PI/7,b=(i+1)*Math.PI/7
    const stone=i===3?'#ddb479':i%2?'#c8bba0':'#b5b5a3'
    for(const z of [-.13,.09])quad(arch(a,.31,z),arch(a,.45,z),arch(b,.45,z),arch(b,.31,z),stone)
    quad(arch(a,.45,-.13),arch(a,.45,.09),arch(b,.45,.09),arch(b,.45,-.13),'#939989')
    quad(arch(a,.31,.09),arch(a,.31,-.13),arch(b,.31,-.13),arch(b,.31,.09),'#918979')
  }
  for(const x of [-.38,.38]){
    slab(x,-.02,0,.13,.16,.12,'#878d80','#c0b8a0')
    slab(x,-.02,.12,.077,.10,.51,'#acaa94','#bcb7a0')
    slab(x,-.02,.59,.096,.126,.08,'#b6ad94','#d3c6a7')
  }
  slab(0,.18,0,.32,.29,.09,'#898c79','#c8b692')
  slab(0,.13,.09,.24,.22,.10,'#a1967e','#d1bf99')
  slab(0,.12,.19,.17,.16,.18,'#806247')
  slab(0,.13,.37,.23,.19,.052,'#755942','#bd9769')
  if(open||suspended){
    slab(0,.125,.422,.165,.12,.032,'#bda579','#f1dab1')
    slab(-.06,.125,.454,.025,.12,.014,'#925746')
  }
  slab(.38,-.02,.67,.021,.022,.70,'#7c5d40')
  if(open){
    const a=[.38,1.34,-.019],b=[.60,1.31,-.045],c=[.60,1.14,-.045],d=[.38,1.15,-.019]
    // The exported miniature culls back faces. Both faces of this thin textile are visible.
    const cloth=(u,v,w,ink)=>{tri(u,v,w,ink);tri(w,v,u,ink)}
    cloth(a,b,c,'#f7e5ba');cloth(a,c,d,'#f7e5ba')
    cloth(b,[.85,1.32,.023],[.67,1.225,.01],'#ffedc9')
    cloth(b,[.67,1.225,.01],c,'#f3dcae')
    cloth(c,[.67,1.225,.01],[.82,1.11,.023],'#e8cd95')
  }else if(suspended){
    slab(.38,-.02,.74,.058,.050,.17,'#ab9777','#dbc9a3')
    slab(.38,-.02,.80,.060,.052,.031,'#745641')
  }
}

// Rose Steps' shallow sling lighter. Same Y-up triangles on the board and in the Register.
// The throat of the lifting frame and the open front well frame the actual transfer point.
export function drawSaltSling(surface,laden){
  const tri=(a,b,c,t)=>surface.tri(a,b,c,t)
  const quad=(a,b,c,d,t)=>{tri(a,b,c,t);tri(a,c,d,t)}
  const ring=(x,y,z,rx,rz)=>Array.from({length:8},(_,i)=>{
    const angle=(i+.5)*Math.PI/4
    return [x+rx*Math.cos(angle),y,z+rz*Math.sin(angle)]
  })
  function join(lower,upper,tint){
    for(let i=0;i<lower.length;i++){
      const k=(i+1)%lower.length
      quad(lower[i],upper[i],upper[k],lower[k],tint)
    }
  }
  function cap(row,middle,tint){
    for(let i=0;i<row.length;i++)tri(row[(i+1)%row.length],row[i],middle,tint)
  }
  function post(a,b,r,paint){
    // Square pegs with broad chamfered faces; all these members rise between the stations.
    const run=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],h=Math.hypot(...run)
    const u=run.map(v=>v/h),q=Math.hypot(u[0],u[1])
    const n=q>.001?[u[1]/q,-u[0]/q,0]:[1,0,0]
    const m=[u[1]*n[2]-u[2]*n[1],u[2]*n[0]-u[0]*n[2],u[0]*n[1]-u[1]*n[0]]
    const end=p=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([s,t])=>p.map((v,i)=>v+r*(s*n[i]+t*m[i])))
    const lo=end(a),hi=end(b)
    join(lo,hi,paint);quad(...hi,paint)
  }
  const stations=[[-.61,.045,.18],[-.45,.178,.173],[-.24,.210,.151],[.25,.213,.15],[.46,.139,.18],[.604,.024,.238]]
  for(let i=1;i<stations.length;i++){
    const prev=stations[i-1],next=stations[i]
    const pos=([x,w,h],y,z)=>[x,y*h,z*w]
    for(const side of [-1,1]){
      for(const [low,high,a,b,ink] of [[0,.45,.54,.85,'#3d5555'],[.45,.86,.85,.98,'#558881'],[.86,1,.98,1,'#e4b97d']]){
        const p=[pos(prev,low,side*a),pos(prev,high,side*b),pos(next,high,side*b),pos(next,low,side*a)]
        if(side===1)p.reverse()
        quad(...p,ink)
      }
    }
    quad(pos(prev,1,-1),pos(prev,1,1),pos(next,1,1),pos(next,1,-1),'#b48b60')
    quad(pos(prev,0,1*.54),pos(prev,0,-.54),pos(next,0,-.54),pos(next,0,.54),'#4d544b')
  }
  for(const end of [stations[0],stations.at(-1)]){
    const [x,w,h]=end
    const p=[[x,0,-w*.54],[x,h,-w],[x,h,w],[x,0,w*.54]]
    if(x>0)p.reverse()
    quad(...p,'#987754')
  }
  // Recessed-looking dark coaming protects the salt, immediately forward of the work frame.
  quad([-.016,.155,-.142],[-.016,.155,.142],[.329,.163,.142],[.329,.163,-.142],'#6a594a')
  for(const z of [-.149,.149])post([-.036,.174,z],[.337,.181,z],.017,'#d4a477')
  post([.339,.177,-.15],[.339,.177,.15],.017,'#d4a477')
  // Raked, paired cheeks, a crown saddle and lashed boom form the permanent lifting rig.
  for(const z of [-.173,.173]){
    post([-.31,.155,z],[-.188,.533,z*.64],.025,'#ac7251')
    post([.004,.157,z],[-.188,.533,z*.64],.021,'#c08d60')
    post([-.247,.346,z*.77],[-.107,.341,z*.77],.011,'#d4ac78')
  }
  post([-.19,.533,-.143],[-.19,.533,.143],.024,'#764f3d')
  post([-.226,.506,0],[.167,.492,0],.022,'#ccaa71')
  post([-.17,.506,0],[.167,.509,0],.008,'#5e5545')
  post([.13,.5,0],[.13,.365,0],.006,'#5e5545')
  post([.107,.365,0],[.152,.365,0],.01,'#956d47')
  // Same forked green relay flag as the pack train. It remains with an empty boat.
  post([-.456,.175,0],[-.445,.72,0],.012,'#795c43')
  const flag=(x,h)=>[-.445+x,h,x*.50]
  const stripe=(p,q,r,s,t)=>{quad(p,q,r,s,t);quad(s,r,q,p,t)}
  stripe(flag(0,.718),flag(-.187,.689),flag(-.139,.642),flag(0,.648),'#427b72')
  stripe(flag(0,.648),flag(-.139,.642),flag(-.207,.599),flag(0,.592),'#3f766d')
  for(const sign of [-1,1]){
    const p=(x,h)=>{const pt=flag(x,h);pt[2]+=sign*.002;return pt}
    stripe(p(-.044,.709),p(-.072,.704),p(-.104,.650),p(-.077,.653),'#f5d18a')
    stripe(p(-.077,.653),p(-.104,.650),p(-.075,.596),p(-.047,.595),'#f5d18a')
  }
  if(!laden)return
  for(const x of [.048,.216]){
    const rows=[[.161,.081,.101],[.239,.09,.108],[.32,.064,.074],[.336,.028,.034]].map(([y,a,b])=>ring(x,y,.008,a,b))
    join(rows[0],rows[1],'#d1b590');join(rows[1],rows[2],'#e6d0a6')
    join(rows[2],rows[3],'#efdfbd');cap(rows[3],[x,.336,.008],'#d5a389')
    const band=(y,z)=>[[x-.013,y,z],[x+.013,y,z]]
    const [a,b]=band(.323,.074),[c,d]=band(.241,.112)
    quad(a,b,d,c,'#44746c')
    quad(...band(.338,-.018),b,a,'#467269')
  }
}

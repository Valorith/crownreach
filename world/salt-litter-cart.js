// A single suspended salt pack, pulled between the existing Fennec wheel ruts.
export function drawSaltLitterCart(tri){
  const wood='#99704c', cut='#ddb982', iron='#514d49', web='#446e69', clay='#b56e51'
  const quad=(a,b,c,d,color)=>{tri(a,b,c,color);tri(a,c,d,color)}
  // Cross-sections run counterclockwise when seen from above. Keep the pack round
  // at the belly and pinched under the tied mouth. Bottoms are closed for parcel viewing.
  function turned(x,z,profile,color,n=8){
    const row=([y,rx,rz,shift=0])=>Array.from({length:n},(_,i)=>{
      const a=-2*Math.PI*i/n
      return [x+shift+rx*Math.cos(a),y,z+rz*Math.sin(a)]
    })
    let last=row(profile[0])
    for(let i=1;i<n-1;i++)tri(last[0],last[i+1],last[i],color)
    for(const level of profile.slice(1)){
      const next=row(level)
      for(let i=0;i<n;i++){const j=(i+1)%n;quad(last[i],last[j],next[j],next[i],color)}
      last=next
    }
    for(let i=1;i<n-1;i++)tri(last[0],last[i],last[i+1],color)
  }
  function board(x1,y1,x2,y2,z,w,h,color){
    const corners=[[x1,y1],[x2,y2],[x2,y2+h],[x1,y1+h]]
    const row=d=>corners.map(([x,y])=>[x,y,z+d])
    const a=row(-w/2),b=row(w/2)
    quad(...b,color);quad(...a.slice().reverse(),color)
    for(let i=0;i<4;i++){const j=(i+1)%4;quad(a[i],a[j],b[j],b[i],color)}
  }
  for(const side of [-1,1]){
    const z=side*.18
    const ring=(i,r,d)=>[.04+r*Math.cos(i*Math.PI/6),.16+r*Math.sin(i*Math.PI/6),z+d]
    for(let i=0;i<12;i++){
      quad(ring(i,.16,-.022),ring(i+1,.16,-.022),ring(i+1,.16,.022),ring(i,.16,.022),iron)
      quad(ring(i,.126,.022),ring(i,.16,.022),ring(i+1,.16,.022),ring(i+1,.126,.022),cut)
      quad(ring(i+1,.126,-.022),ring(i+1,.16,-.022),ring(i,.16,-.022),ring(i,.126,-.022),cut)
      quad(ring(i,.126,.022),ring(i+1,.126,.022),ring(i+1,.126,-.022),ring(i,.126,-.022),wood)
      if(i%2===0)quad(ring(i-.5,.026,side*.012),ring(i-.16,.133,side*.012),ring(i+.16,.133,side*.012),ring(i+.5,.026,side*.012),cut)
    }
    // Continuous forks spring up around the salt bag, leaving the forward drawbars low.
    board(-.44,.145,.22,.19,side*.111,.033,.031,wood)
    board(-.14,.168,-.088,.397,side*.113,.028,.028,web)
    board(.17,.194,.128,.397,side*.113,.028,.028,web)
  }
  board(-.114,.191,.16,.205,0,.215,.032,wood)
  turned(.02,0,[[.217,.092,.074],[.25,.134,.108],[.332,.14,.112],[.39,.107,.086],[.414,.054,.046],[.437,.065,.053]],'#e6d3a7')
  turned(.02,0,[[.40,.071,.059],[.415,.066,.054]],web)
  // One ochre cloth over the carter's shoulders, dark shoes straddling the drawbar.
  for(const [x,z] of [[-.48,-.047],[-.54,.047]]){
    turned(x,z,[[0,.035,.024],[.045,.032,.023],[.148,.027,.02,.016]],iron,6)
  }
  turned(-.49,0,[[.125,.069,.060],[.204,.077,.064,-.012],[.268,.045,.045,-.03]],clay)
  turned(-.526,0,[[.256,.036,.034],[.28,.050,.046],[.338,.044,.042]],'#b7805b')
  turned(-.533,0,[[.329,.085,.079],[.344,.080,.075],[.377,.046,.044]],cut)
  for(const side of [-1,1])board(-.51,.216,-.434,.154,side*.065,.028,.027,clay)
}

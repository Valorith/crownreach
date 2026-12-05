// Rose Steps' sample counter. One pale mound represents one available producer lot.
// The two dark dishes and their common stand are fixtures. Missing stock leaves both empty.
export function drawSaltCounter(triangle,stock){
  const quad=(a,b,c,d,ink)=>{triangle(a,b,c,ink);triangle(a,c,d,ink)}
  const ring=(x,y,z,w,d)=>[[-w,-d],[-w,d],[w,d],[w,-d]].map(([u,v])=>[x+u,y,z+v])
  const skin=(bottom,top,inks)=>{
    for(let i=0;i<bottom.length;i++){
      const j=(i+1)%bottom.length
      quad(bottom[i],bottom[j],top[j],top[i],inks[i%inks.length])
    }
  }
  function block(x,y,z,w,h,d,ink){
    const lo=ring(x,y,z,w/2,d/2),hi=ring(x,y+h,z,w/2,d/2)
    skin(lo,hi,[ink]);quad(...hi,ink);quad(...lo.reverse(),ink)
  }
  // Shaped trestle ends give the sampling board visible feet and clear space underneath.
  for(const side of [-1,1]){
    const x=side*.285
    block(x,0,0,.105,.048,.405,'#866649')
    skin(ring(x,.047,0,.036,.153),ring(x,.301,0,.033,.100),['#b58b62','#987352'])
    block(x,.295,0,.082,.045,.377,'#b18b5d')
  }
  block(0,.116,0,.615,.046,.052,'#9e7850')
  block(0,.331,0,.82,.052,.48,'#d2ab72')
  block(0,.335,.242,.772,.033,.012,'#517b72')
  block(0,.384,-.219,.776,.069,.028,'#a97d50')
  function octagon(x,y,z,r,h){
    return Array.from({length:8},(_,i)=>{
      const a=-i*Math.PI/4+Math.PI/8
      return [x+Math.cos(a)*r,y,z+Math.sin(a)*h]
    })
  }
  function basin(x){
    const base=octagon(x,.385,0,.125,.111),lip=octagon(x,.425,0,.157,.138)
    skin(base,lip,['#6b6c66'])
    const rim=octagon(x,.425,0,.143,.123),well=octagon(x,.395,0,.103,.091)
    for(let i=0;i<8;i++){
      const j=(i+1)%8
      quad(lip[i],lip[j],rim[j],rim[i],'#d1ad76')
      quad(rim[i],rim[j],well[j],well[i],'#586666')
      triangle(well[i],well[j],[x,.395,0],'#526163')
    }
  }
  function sample(x,offset){
    const foot=octagon(x,.397,0,.122,.102)
    const shoulder=octagon(x,.451,.005,.089,.077)
    const top=[x+offset,.541,-.014]
    skin(foot,shoulder,['#e6b696','#e5bea4','#eccbad','#e3ac91'])
    for(let i=0;i<8;i++)triangle(shoulder[i],shoulder[(i+1)%8],top,['#f5d8b8','#f6ddc4','#e5baa5','#eed0b0'][i%4])
    const nugget=octagon(x-.069,.405,.048,.042,.036)
    for(let i=0;i<8;i++)triangle(nugget[i],nugget[(i+1)%8],[x-.077,.464,.045],'#f0c6a9')
  }
  const available=Number.isInteger(stock)?Math.max(0,Math.min(2,stock)):0
  for(const [i,x] of [-.186,.18].entries()){
    basin(x)
    if(i<available)sample(x,i===0?-.018:.014)
  }
}

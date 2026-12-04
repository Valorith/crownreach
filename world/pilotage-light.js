// The same lens, storm shutters and painted tower are used for the catalogue miniature and board.
export function drawSectorLight(surface,x=0,y=0,z=0,scale=1){
  const sides=10
  const point=(i,r,h)=>{
    const angle=(i+.5)*2*Math.PI/sides
    return [x+scale*r*Math.cos(angle),y+scale*h,z+scale*r*Math.sin(angle)]
  }
  function wall(lo,hi,base,top,paint){
    for(let i=0;i<sides;i++){
      const a=point(i,base,lo),b=point(i,top,hi),c=point(i+1,top,hi),d=point(i+1,base,lo)
      const ink=Array.isArray(paint)?paint[i]:paint
      surface.tri(a,b,c,ink);surface.tri(a,c,d,ink)
    }
  }
  function lid(r,h,ink){
    const middle=[x,y+h*scale,z]
    for(let i=0;i<sides;i++)surface.tri(middle,point(i+1,r,h),point(i,r,h),ink)
  }
  wall(0,.065,.310,.310,'#596976')
  wall(.065,.092,.310,.280,'#89958c');lid(.280,.092,'#94a299')
  wall(.092,.125,.246,.24,'#d6b999')
  wall(.125,.350,.24,.215,'#edd6b0')
  wall(.35,.452,.215,.201,'#bd7356')
  wall(.452,.630,.201,.170,'#e8d3af')
  wall(.630,.661,.218,.229,'#375e60');lid(.229,.661,'#3f615c')
  const panes=['#e3ad54','#f3cc7a','#f6d78b','#e6b768','#cfa058','#39716b','#39716b','#2e5958','#41766b','#d5a354']
  wall(.661,.845,.168,.171,panes)
  for(let i=0;i<sides;i++){
    const a=point(i-.064,.173,.662),b=point(i-.064,.176,.844),c=point(i+.064,.176,.844),d=point(i+.064,.173,.662)
    surface.tri(a,b,c,'#475752');surface.tri(a,c,d,'#475752')
  }
  wall(.844,.875,.218,.220,'#355b57');wall(.875,.978,.220,.058,'#588a79')
  wall(.978,1.003,.058,.032,'#77a18d');wall(1.003,1.042,.027,.015,'#c8974e');lid(.015,1.042,'#d8b678')
  // The door sits against the flat south-facing tower segment.
  const inset=(u,h,v)=>[x+u*scale,y+h*scale,z+v*scale]
  const a=inset(-.046,.093,.249),b=inset(.046,.093,.249),c=inset(.045,.246,.233),d=inset(-.045,.246,.233)
  surface.tri(a,b,c,'#74533e');surface.tri(a,c,d,'#74533e')
}

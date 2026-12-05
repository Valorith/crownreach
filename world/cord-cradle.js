// X points downstream. The open frames are permanent fittings. The voyage adds the actual coils.
export function drawCordCradle(b){
  const quad=(a,c,d,e,paint)=>{b.tri(a,c,d,paint);b.tri(a,d,e,paint)}
  const frames=[[-.57,.009,.216],[-.41,.104,.146],[-.17,.137,.122],[.18,.143,.119],[.42,.09,.147],[.58,.009,.208]]
  const surfaces=frames.map(([x,w,h])=>[[x,.018,-w*.48],[x,h-.027,-w],[x,h,-w],
    [x,h,w],[x,h-.027,w],[x,.018,w*.48]])
  const shades=['#986446','#d7b47c','#b78b58','#d7b47c','#83553f','#584c44']
  for(let k=1;k<surfaces.length;k++)for(let i=0;i<6;i++){
    const j=(i+1)%6;quad(surfaces[k-1][i],surfaces[k-1][j],surfaces[k][j],surfaces[k][i],shades[i])
  }
  for(const [k,reverse] of [[0,true],[5,false]])for(let i=1;i<5;i++){
    const r=surfaces[k];b.tri(r[0],r[reverse?i+1:i],r[reverse?i:i+1],shades[0])
  }
  // Two low U-shaped cargo saddles flank the coils without enclosing the paddler.
  for(const x of [-.135,.292]){
    const path=[[-.14,.253],[-.11,.153],[-.082,.129],[.082,.129],[.11,.153],[.14,.253]]
    for(let j=1;j<path.length;j++){
      const [za,ya]=path[j-1],[zc,yc]=path[j]
      const section=(z,y)=>[[x-.014,y,z-.012],[x+.014,y,z-.012],[x+.014,y,z+.012],[x-.014,y,z+.012]]
      const a=section(za,ya),c=section(zc,yc)
      for(let n=0;n<4;n++)quad(a[n],a[(n+1)%4],c[(n+1)%4],c[n],j===1||j===5?'#537c75':'#73543d')
      if(j===1)quad(...a,'#cab387')
      if(j===5)quad(...c,'#cab387')
    }
  }
}

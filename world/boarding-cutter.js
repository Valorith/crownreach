// Harbour cutter at its existing mooring. Bow +X. The boarding platform is on the port side.
export function drawBoardingCutter(surface, pennant='#aa5347'){
  const tri=(a,b,c,paint)=>surface.tri(a,b,c,paint)
  const quad=(a,b,c,d,paint)=>{tri(a,b,c,paint);tri(a,c,d,paint)}
  function shell(rows,paints){
    const n=rows[0].length
    for(let k=1;k<rows.length;k++)for(let i=0;i<n;i++){
      const j=(i+1)%n
      quad(rows[k-1][i],rows[k-1][j],rows[k][j],rows[k][i],paints[i%paints.length])
    }
    for(let i=1;i<n-1;i++){
      tri(rows[0][0],rows[0][i+1],rows[0][i],paints[0])
      tri(rows.at(-1)[0],rows.at(-1)[i],rows.at(-1)[i+1],paints[0])
    }
  }
  const frames=[[-.50,.065,.148],[-.37,.147,.139],[-.14,.177,.119],[.13,.167,.120],[.33,.115,.151],[.50,.012,.216]]
  shell(frames.map(([x,w,h])=>[[x,.008,-w*.49],[x,h*.74,-w],[x,h,-w],[x,h,w],[x,h*.74,w],[x,.008,w*.49]]),
    ['#486966','#edd19e','#b18b62','#edd19e','#486966','#434c49'])
  function board(x,y,z,l,h,w,paint){
    shell([x-l/2,x+l/2].map(a=>[[a,y,z-w/2],[a,y+h,z-w/2],[a,y+h,z+w/2],[a,y,z+w/2]]),[paint])
  }
  function post(x,z,y,h,r,paint){
    shell([x-r,x+r].map(a=>[[a,y,z-r],[a,h,z-r],[a,h,z+r],[a,y,z+r]]),[paint])
  }
  // Broad offset landing steps and paired uprights break the sheer on the boarding side.
  for(let i=0;i<3;i++)board(-.095,.058+i*.022,.215-i*.023,.27,.018,.042,'#c39b69')
  for(const x of [-.246,.05])post(x,.18,.11,.255,.011,'#d6b47c')
  board(-.31,.141,0,.20,.087,.19,'#496d67')
  board(-.31,.228,0,.225,.022,.208,'#d8bd89')
  post(.115,0,.12,.62,.010,'#73573f')
  const sail=[[.10,.57,0],[-.17,.425,.025],[-.245,.241,.004],[.107,.253,0]]
  const belly=[-.042,.365,.062]
  for(let i=0;i<4;i++)tri(sail[i],sail[(i+1)%4],belly,i<2?'#d6b47e':'#eedbb0')
  tri([.115,.62,0],[.115,.557,0],[.24,.59,.012],pennant)
  board(.30,.156,0,.065,.036,.13,'#bb9365')
}

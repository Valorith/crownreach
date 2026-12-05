// Original coopered receiving hopper. Local Y is up and the bagging chute faces +Z.
// No grain pile or bag is baked in: the mechanism does not assert a quantity in storage.
export function drawGristHopper(triangle){
  const quad=(a,b,c,d,ink)=>{triangle(a,b,c,ink);triangle(a,c,d,ink)}
  const rim=(y,rx,rz)=>[[-rx,y,-rz],[-rx,y,rz],[rx,y,rz],[rx,y,-rz]]
  function sides(lower,upper,paints,inside=false){
    for(let i=0;i<4;i++){
      const j=(i+1)%4,ink=paints[i]
      if(inside)quad(lower[j],lower[i],upper[i],upper[j],ink)
      else quad(lower[i],lower[j],upper[j],upper[i],ink)
    }
  }
  function board(x,y,z,width,height,depth,ink,tilt=0){
    const pos=(a,b,c)=>[x+a,y+b*Math.cos(tilt)-c*Math.sin(tilt),z+b*Math.sin(tilt)+c*Math.cos(tilt)]
    const corners=h=>rim(h,width/2,depth/2).map(p=>pos(...p))
    const lo=corners(-height/2),hi=corners(height/2)
    sides(lo,hi,Array(4).fill(ink));quad(...hi,ink);quad(...lo.reverse(),ink)
  }
  // The open tapered mouth and a thick dovetailed rim remain legible from the isometric camera.
  const throat=rim(.365,.082,.071),mouth=rim(.80,.342,.268)
  const insideLow=rim(.373,.064,.055),insideTop=rim(.80,.307,.235)
  sides(throat,mouth,['#a16d49','#bf8961','#b37d55','#a87850'])
  sides(insideLow,insideTop,['#745941','#825b43','#8a6348','#74523d'],true)
  for(let i=0;i<4;i++){const j=(i+1)%4;quad(mouth[i],mouth[j],insideTop[j],insideTop[i],'#edd09b')}
  quad(...insideLow,'#514c40')
  for(const [y,rx,rz,hi] of [[.60,.228,.183,.020],[.749,.318,.250,.026]]){
    const lo=rim(y,rx+.004,rz+.004),top=rim(y+hi,rx+.004+hi*.61,rz+.004+hi*.46)
    sides(lo,top,Array(4).fill('#5a7971'))
  }
  for(const side of [-1,1]){
    for(const z of [-.146,.146]){
      board(side*.222,.29,z,.058,.58,.058,'#735441')
      board(side*.222,.042,z,.090,.084,.090,'#938b76')
    }
    board(side*.222,.548,0,.078,.072,.416,'#b69565')
    board(side*.222,.173,0,.046,.047,.332,'#9b7754')
  }
  board(0,.197,-.148,.48,.055,.05,'#9d7c53')
  // A contrasting slide gate and open-ended trough distinguish the discharge end from the legs.
  board(0,.335,.024,.19,.056,.176,'#617b71')
  board(.123,.335,.028,.097,.028,.039,'#c49a5c')
  board(.177,.352,.028,.026,.071,.032,'#77573f')
  board(0,.262,.172,.144,.021,.315,'#ba925e',.43)
  for(const side of [-1,1])board(side*.08,.277,.172,.02,.044,.315,'#895d44',.43)
}

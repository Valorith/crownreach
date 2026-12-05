import {BufferGeometry,Float32BufferAttribute} from 'three'
import {drawFlakingHorse} from '../../world/alder-flaking-horse.js'

function workpiece(bench){
  const groups=new Map()
  drawFlakingHorse((a,b,c,ink)=>{
    if(!groups.has(ink))groups.set(ink,[])
    groups.get(ink).push(...a,...b,...c)
  },2)
  for(const [ink,positions] of groups){
    const geometry=new BufferGeometry()
    geometry.setAttribute('position',new Float32BufferAttribute(positions,3))
    geometry.computeVertexNormals()
    bench.add(geometry,ink)
  }
}
export const workpieceRecipe=['alder-flaking-horse','Tern March','structure','pearl-coast alder public hawser rope flaking repair workshop receiving trestle',workpiece]

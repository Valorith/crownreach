import {BufferGeometry,Float32BufferAttribute} from 'three'
import {drawSaltHods} from '../../world/fennec-salt-hods.js'

function workpiece(bench){
  const groups=new Map()
  drawSaltHods((a,b,c,ink)=>{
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
export const workpieceRecipe=['fennec-salt-hods','Ochre March','prop','fennec salt extraction pan basket harvest stock',workpiece]

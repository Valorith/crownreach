import {BufferGeometry,Float32BufferAttribute} from 'three'
import {drawCooperLodging} from '../../world/cooper-lodging.js'

function lodging(bench){
  const faces=new Map()
  drawCooperLodging((a,b,c,ink)=>{
    if(!faces.has(ink))faces.set(ink,[])
    faces.get(ink).push(...a,...b,...c)
  })
  for(const [ink,positions] of faces){
    const geo=new BufferGeometry()
    geo.setAttribute('position',new Float32BufferAttribute(positions,3))
    geo.computeVertexNormals()
    bench.add(geo,ink)
  }
}
export const cooperRecipe=['cooper-yard-lodging','Tern March','structure','reedbank cooper live-work dormer yard loft housing',lodging]

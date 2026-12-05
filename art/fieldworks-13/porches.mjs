import {BufferGeometry,Float32BufferAttribute} from 'three'
import {drawWardPorch} from '../../world/reedbank-porch.js'

function porch(bench,stage){
  const faces=new Map()
  drawWardPorch((a,b,c,ink)=>{
    if(!faces.has(ink))faces.set(ink,[])
    faces.get(ink).push(...a,...b,...c)
  },stage)
  for(const [ink,positions] of faces){
    const geo=new BufferGeometry()
    geo.setAttribute('position',new Float32BufferAttribute(positions,3))
    geo.computeVertexNormals()
    bench.add(geo,ink)
  }
}
export const wardRecipes=[
  ['ward-doorstone','Tern March','prop','threshold rowan reedbank public floor steps',b=>porch(b,1)],
  ['ward-street-gallery','Tern March','structure','stoop gallery covered street bench reedbank loft',b=>porch(b,2)]
]

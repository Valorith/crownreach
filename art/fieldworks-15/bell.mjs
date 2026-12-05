import {BufferGeometry,Float32BufferAttribute} from 'three'
import {drawTowpathBell} from '../../world/towpath-bell.js'

function bell(bench){
  const faces=new Map()
  drawTowpathBell((a,b,c,ink)=>{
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
export const bellRecipe=['towpath-call-bell','Tern March','structure','reedbank towpath relief call bell public request',bell]

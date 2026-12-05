import {BufferGeometry,Float32BufferAttribute} from 'three'
import {drawArticlesPennant} from '../../world/articles-pennant.js'

function pennant(bench){
  const faces=new Map()
  drawArticlesPennant((a,b,c,ink)=>{
    if(!faces.has(ink))faces.set(ink,[])
    faces.get(ink).push(...a,...b,...c)
  },true)
  for(const [ink,positions] of faces){
    const geo=new BufferGeometry()
    geo.setAttribute('position',new Float32BufferAttribute(positions,3))
    geo.computeVertexNormals()
    bench.add(geo,ink)
  }
}
export const pennantRecipe=['articles-pennant','Tern March','structure','roadstead articles warrant passage public relief',pennant]

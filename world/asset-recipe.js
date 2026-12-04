// Portable data only. Fixed inks, integer coordinates, no URLs, markup or shader code.
export const inks=['#355f59','#8ca991','#e9d6a1','#cc975d','#a56549','#657b8a','#a6cbd1','#55493f']
const record=x=>x&&typeof x==='object'&&!Array.isArray(x)
const keys=(x,allowed)=>record(x)&&Object.keys(x).length===allowed.length&&allowed.every(k=>Object.hasOwn(x,k))
const number=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b
const list=(x,min,max)=>Array.isArray(x)&&x.length>=min&&x.length<=max
export function checkRecipe(x){
  if(!record(x)||!['icon','model'].includes(x.kind))throw Error('Choose an icon or a miniature JSON file.')
  if(!keys(x,x.kind==='icon'?['kind','name','layers']:['kind','name','vertices','faces']))throw Error('Unexpected asset fields.')
  if(typeof x.name!=='string'||x.name!==x.name.trim()||x.name.length<2||x.name.length>42||/[<>\u0000-\u001f]/.test(x.name))throw Error('Give the asset a printable name of 2–42 characters.')
  if(x.kind==='icon'){
    if(!list(x.layers,1,8))throw Error('An icon needs 1–8 pigment layers.')
    for(const p of x.layers){
      if(!keys(p,['ink','points'])||!number(p.ink,0,7)||!list(p.points,3,24)||!p.points.every(v=>list(v,2,2)&&v.every(n=>number(n,1,23))))throw Error('Use 3–24 points inside the 24-unit die and a registered ink.')
      const area=p.points.reduce((sum,[a,b],i)=>{const [c,d]=p.points[(i+1)%p.points.length];return sum+a*d-b*c},0)
      if(!area)throw Error('A pigment layer must cover visible area.')
    }
  }else{
    if(!list(x.vertices,3,96)||!x.vertices.every(v=>list(v,3,3)&&v.every(n=>number(n,-32,32))))throw Error('Use 3–96 integer vertices within the 64-unit model box.')
    if(!list(x.faces,1,128))throw Error('A model needs 1–128 triangular faces.')
    for(const f of x.faces){
      if(!list(f,4,4)||!number(f[0],0,7)||!f.slice(1).every(i=>number(i,0,x.vertices.length-1)))throw Error('A triangle refers to an unknown ink or vertex.')
      const [a,b,c]=f.slice(1).map(i=>x.vertices[i]),u=b.map((v,i)=>v-a[i]),v=c.map((n,i)=>n-a[i])
      if(![0,1,2].some(i=>u[i]*v[(i+1)%3]!==v[i]*u[(i+1)%3]))throw Error('A triangle has no visible surface.')
    }
  }
  return x
}
export function stampArt(recipe){
  checkRecipe(recipe)
  return recipe.layers.map(p=>'<polygon fill="'+inks[p.ink]+'" points="'+p.points.map(pair=>pair.join(',')).join(' ')+'"/>').join('')
}
export function importedMark(key,recipe){
  if(!/^custom-[a-z][a-z0-9-]{0,30}-v[1-9][0-9]*$/.test(key)||recipe?.kind!=='icon')throw Error('Invalid versioned mark.')
  return {name:recipe.name,group:'Workshop imports',art:stampArt(recipe)}
}
export function miniature(canvas,recipe){
  checkRecipe(recipe)
  const ctx=canvas.getContext('2d'), project=([x,y,z])=>[(x-z)*.707,(x+z)*.30-y*.86],vs=recipe.vertices.map(project)
  const xs=vs.map(p=>p[0]),ys=vs.map(p=>p[1]),lo=[Math.min(...xs),Math.min(...ys)],hi=[Math.max(...xs),Math.max(...ys)]
  const scale=Math.min(canvas.width*.8/Math.max(1,hi[0]-lo[0]),canvas.height*.8/Math.max(1,hi[1]-lo[1]))
  ctx.clearRect(0,0,canvas.width,canvas.height)
  const depth=f=>f.slice(1).reduce((d,i)=>d+recipe.vertices[i].reduce((a,b)=>a+b),0)
  for(const [ink,...ids] of [...recipe.faces].sort((a,b)=>depth(a)-depth(b))){
    ctx.beginPath()
    for(const [i,id] of ids.entries()){const [x,y]=vs[id];ctx[i?'lineTo':'moveTo']((x-(lo[0]+hi[0])/2)*scale+canvas.width/2,(y-(lo[1]+hi[1])/2)*scale+canvas.height/2)}
    ctx.closePath();ctx.fillStyle=inks[ink];ctx.fill()
  }
}

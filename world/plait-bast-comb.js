// A raw bast bundle hangs in a separate fork. Fibrous ends flare below the tie.
export function publicBastBundles(value){
  return Number.isInteger(value)&&value>=0&&value<=3?value:null
}
export function drawBastComb(triangle,count){
  const cane='#936e46',cut='#c9a86a',leaf='#627455',bark='#b9985a',fiber='#e6d59a'
  function stave(x,z,bottom,top,r,lean,ink,cap=ink){
    const ring=(y,dx,scale)=>Array.from({length:5},(_,i)=>{
      const a=2*Math.PI*i/5
      return [x+dx+r*scale*Math.cos(a),y,z+r*scale*Math.sin(a)]
    })
    const low=ring(bottom,0,1),high=ring(top,lean,.8)
    for(let i=0;i<5;i++){
      const j=(i+1)%5
      triangle(low[i],high[i],low[j],ink);triangle(low[j],high[i],high[j],ink)
      triangle(high[j],high[i],[x+lean,top,z],cap)
    }
  }
  for(const x of [-.40,.40]){
    stave(x,-.045,0,.46,.032,-.025,cane,cut)
    stave(x,.11,0,.44,.028,-.023,cane,cut)
  }
  const a=[-.46,.39,-.065],b=[.46,.39,-.065],c=[.46,.44,.035],d=[-.46,.44,.035]
  triangle(a,d,b,cane);triangle(b,d,c,cut)
  triangle(d,[-.46,.39,.035],c,cut);triangle(c,[-.46,.39,.035],[.46,.39,.035],cane)
  for(let i=0;i<count;i++){
    const x=(i-1)*.232
    for(let j=0;j<5;j++){
      const dx=(j-2)*.023,z=.058+(j%2)*.021
      // Bundles bulge at their dry ends and pinch at the binding.
      stave(x+dx*1.52,z,.045+.019*(j%3),.239,.033,-dx*.7,j%2?bark:fiber)
      stave(x+dx*.82,z,.235,.475+.014*(j%3),.031,dx*.43,j%2?fiber:bark)
    }
    stave(x,.076,.225,.257,.088,0,leaf)
    stave(x,.077,.265,.28,.078,0,cane)
  }
}

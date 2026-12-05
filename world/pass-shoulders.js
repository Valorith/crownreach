// Parcel coordinates. The inner faces stay apart all the way to ground level.
export function passShoulders(triangle){
  const outline=[[1,0],[.70,-.74],[-.12,-1],[-.87,-.64],[-1,.18],[-.46,.91],[.49,.77]]
  for(const side of [-1,1]){
    const higher=side===-1,h=higher?.49:.34
    // Rock beds dip toward the channel. The eastern shoulder has a long,
    // broken bluff top while the western one climbs to a narrower crest.
    const layers=[[0,1,0],[h*.34,.88,.009],[h*.39,.89,.009],[h*.68,.67,.021],[h,higher?.46:.60,.028]]
    const rings=layers.map(([y,r,shift],k)=>outline.map(([u,v])=>[
      side*.245+u*.205*r+side*shift,y+(k?(.035*v+.022*u*side)*(k/2):0),
      v*(higher?.36:.32)*(k?(r*.56+.44):1)+.058*u+(higher?-.025:.04)]))
    const inks=['#7d8170','#b5ab8e','#948e7c','#b6af97']
    for(let k=1;k<rings.length;k++)for(let i=0;i<outline.length;i++){
      const j=(i+1)%outline.length,a=rings[k-1],b=rings[k]
      triangle(a[i],a[j],b[j],inks[k-1]);triangle(a[i],b[j],b[i],inks[k-1])
    }
    const cap=rings.at(-1)
    for(let i=1;i<cap.length-1;i++)triangle(cap[0],cap[i],cap[i+1],higher?'#d8d0b6':'#aeb498')
  }
}

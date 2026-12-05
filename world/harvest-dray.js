// The same painted boards and sack silhouettes are baked once into the mill's existing mesh.
export function drawHarvestDray(triangle, loaded) {
  function quad(a,b,c,d,ink) { triangle(a,b,c,ink); triangle(a,c,d,ink) }
  function plank(x,y,z,l,h,w,ink) {
    const ring=level=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([i,j])=>[x+i*l/2,level,z+j*w/2])
    const bottom=ring(y-h/2),top=ring(y+h/2)
    quad(...top,ink); quad(...bottom.reverse(),ink); bottom.reverse()
    for(let i=0;i<4;i++){const j=(i+1)%4;quad(bottom[j],top[j],top[i],bottom[i],ink)}
  }
  // A flared grain bed, open at the shafts. Slat gaps read at district zoom.
  plank(-.045,.29,0,.61,.054,.36,'#92643f')
  for(const z of [-.157,.157]){
    plank(.12,.26,z,.95,.045,.04,'#bc8d5d')
    for(const x of [-.31,.18])plank(x,.38,z,.045,.23,.045,'#75533e')
    for(const y of [.35,.45])plank(-.063,y,z,.59,.049,.032,'#cf9e63')
  }
  plank(-.33,.38,0,.036,.20,.35,'#70866c')
  for(const side of [-1,1]){
    const z=side*.233, center=[-.04,.206,z], count=10
    const rim=(i,r,d)=>[center[0]+r*Math.cos(i*2*Math.PI/count),center[1]+r*Math.sin(i*2*Math.PI/count),z+d]
    for(let i=0;i<count;i++){
      quad(rim(i,.205,-.022),rim(i+1,.205,-.022),rim(i+1,.205,.022),rim(i,.205,.022),'#635748')
      for(const d of [-.022,.022])quad(rim(i,.167,d),rim(i,.205,d),rim(i+1,.205,d),rim(i+1,.167,d),'#bd945f')
      if(i%2===0)quad(rim(i-.19,.045,0),rim(i-.09,.172,0),rim(i+.09,.172,0),rim(i+.19,.045,0),'#ac7a4f')
      triangle(center,rim(i,.054,.02*side),rim(i+1,.054,.02*side),'#d5ab65')
    }
  }
  if(!loaded)return
  // Two lashed sacks signify one settled issue, never the amount in private storage.
  for(const [x,z,h] of [[-.18,-.025,.23],[.07,.013,.19]]){
    const profiles=[[.05,0],[.108,.04],[.12,h*.65],[.058,h],[.037,h+.012],[.054,h+.045],[0,h+.052]]
    const point=(i,[r,y])=>[x+r*Math.cos(i*Math.PI/4),.318+y,z+r*.88*Math.sin(i*Math.PI/4)]
    for(let j=1;j<profiles.length;j++)for(let i=0;i<8;i++)
      quad(point(i,profiles[j-1]),point(i,profiles[j]),point(i+1,profiles[j]),point(i+1,profiles[j-1]),j===4?'#6a7961':'#e1bd80')
  }
}

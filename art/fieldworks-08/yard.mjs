import {hull,splitHull,plank,spar,canvas,hut} from '../fieldworks-07/shipyard.mjs'
export {splitHull,plank,spar,canvas,hut}
export function keel(b,l,w,h,ink,form='round'){
  const frames={
    sharp:[[-.5,.16,1.15],[-.34,.84,1],[-.06,1,.93],[.27,.78,.96],[.5,.025,1.36]],
    round:[[-.5,.48,1.16],[-.37,.90,1],[-.06,1,.96],[.27,.86,.98],[.5,.07,1.25]],
    flat:[[-.5,.83,1.05],[-.34,1,1],[.22,1,1],[.40,.9,1],[.5,.56,1.13]],
    crescent:[[-.5,.04,1.75],[-.38,.66,1.10],[0,1,.94],[.32,.74,1.08],[.5,.04,1.72]]
  }
  hull(b,frames[form].map(([x,z,y])=>[x*l,z*w,y*h]),ink,'sand','end')
}
export function square(b,x,base,h,width,tiers=1,ink='flax'){
  spar(b,[x,base,0],[x,base+h,0],.012,'rind')
  for(let i=0;i<tiers;i++){
    const y=base+h*(1-i*.32),w=width*(tiers===1?1:.75+i*.24)
    // Brace the yard across the prevailing wind so the canvas reads at the board camera's azimuth.
    const brace=-.98
    spar(b,[x-w*brace,y,-w],[x+w*brace,y,w],.012,'wood')
    // Canvas bellies towards the bow. A scalloped foot leaves light under each yard.
    b.hull([[-w*.87,-.018,-.16],[0,.063,-.19],[w*.87,-.018,-.16]].map(([z,bow,drop])=>[
      [x+z*brace,y,z],[x+z*brace+.015,y,z],[x+z*brace+.038+bow,y+drop,z],[x+z*brace+.022+bow,y+drop,z]]),ink)
  }
}
export function sprit(b,x,y,h,l,ink){
  spar(b,[x,y,0],[x,y+h,0],.014,'wood')
  canvas(b,[[x,y+h-.018,0],[x+l*.50,y+h*.75,.018],[x+l,y+.055,.035],[x,y+.03,0]],ink)
}
export function arch(b,x,y,span,h,ink){
  let prev=[x,y,-span]
  for(let i=1;i<=6;i++){const t=Math.PI*i/6,p=[x,y+Math.sin(t)*h,-Math.cos(t)*span];spar(b,prev,p,.018,ink);prev=p}
}
export function crock(b,x,y,z,r,h,ink){
  b.pot([x,y,z],[[.006,0],[r*.65,.012],[r,h*.35],[r*.88,h*.72],[r*.50,h*.91],[r*.62,h],[.001,h]],ink,9)
}
export function rack(b,x,y,z,l,h,w){
  for(const dx of [-l/2,l/2])for(const dz of [-w/2,w/2])spar(b,[x+dx,y,z+dz],[x+dx,y+h,z+dz],.014,'rind')
  plank(b,x,y+h,z,l+.04,.03,w+.04,'end')
}

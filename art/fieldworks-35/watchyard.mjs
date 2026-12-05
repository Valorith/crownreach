// Original tabletop sculptures. Dimensions are hundredths of one parcel.
const coast='Tern March', desert='Ochre March', marsh='Rainward Weald', snow='White Reach'
const s=p=>p.map(v=>v/100)
const box=(b,p,size,paint,rot)=>b.box(s(p),s(size),paint,rot)
const egg=(b,p,r,paint,rot)=>b.orb(s(p),s(r),paint,rot)
const post=(b,a,c,r,paint,tip=r)=>b.rod(s(a),s(c),r/100,paint,tip/100)
const vase=(b,p,profile,paint,n=10)=>b.pot(s(p),profile.map(s),paint,n)
const hoop=(b,p,r,t,paint)=>b.hoop(s(p),r/100,t/100,paint)
const feet=(b,d,paint)=>{for(const k of [-1,1])egg(b,[k*d,3,2],[5,4,7],paint)}
export const pieces=[
 ['shell-crown-turret',coast,'structure','castle scenery crown scallop',b=>{
   vase(b,[0,0,0],[[0,0],[20,0],[20,5],[16,8],[14,29],[20,31],[21,35],[0,35]],'mint',8)
   for(let i=0;i<8;i++){const a=i*Math.PI/4;egg(b,[16*Math.sin(a),37,16*Math.cos(a)],[5,7,3],'flax',[0,a,0])}
   box(b,[0,12,15],[7,13,2],'deep');egg(b,[0,18,15],[3.5,3,1.2],'deep')
 }],
 ['gull-lantern-warden',coast,'unit','sentinel unarmed hand lantern',b=>{
   feet(b,6,'wood');vase(b,[0,6,0],[[0,0],[13,1],[11,18],[7,23],[0,23]],'sea')
   egg(b,[0,33,1],[9,9,8],'skin');egg(b,[0,39,0],[13,4,10],'flax')
   egg(b,[-4,44,0],[3,7,2],'snow',[0,0,.55]);post(b,[7,24,2],[16,24,6],3,'sea')
   hoop(b,[18,22,6],3,1,'brass');box(b,[18,15,6],[8,10,8],'ochre');box(b,[18,20,6],[9,2,9],'deep')
 }],
 ['tabard-folding-chest',coast,'prop','camp uniform linen kit open chest',b=>{
   box(b,[0,8,0],[41,16,23],'wood');box(b,[0,22,-10],[41,18,4],'sea',[-.16,0,0])
   for(let i=0;i<3;i++)box(b,[-9,16+i*2,1],[16,3,14],i===1?'sea':'flax')
   box(b,[9,17,6],[10,3,17],'brick');box(b,[9,12,13],[10,10,2],'brick')
   box(b,[-14,8,12],[3,12,2],'brass')
 }],
 ['castle-curve-return',coast,'structure','scalloped wall curved masonry corner',b=>{
   const profile=[[0,0],[9,0],[9,3],[7,5],[7,23],[8,24],[8,26],[0,26]]
   for(let i=0;i<5;i++){const a=i*Math.PI/8,x=-15+24*Math.sin(a),z=-12+24*Math.cos(a)
     vase(b,[x,0,z],profile,i%2?'slate':'mint',8)
     if(i%2===0)box(b,[x,28,z],[9,8,9],'flax',[0,a,0])
   }
 }],
 ['muster-boot-scraper',coast,'prop','yard threshold brush boots',b=>{
   box(b,[0,2,0],[42,4,20],'slate')
   for(const x of [-15,15]){post(b,[x,3,-3],[x,18,-3],2.3,'deep');egg(b,[x,19,-3],[3,3,3],'brass')}
   box(b,[0,10,-3],[30,4,5],'deep');for(let i=0;i<6;i++)box(b,[-10+i*4,6,4],[2.8,5,10],'end')
   egg(b,[18,5,7],[4,4,6],'wood');post(b,[18,6,4],[18,13,4],4,'wood')
 }],
 ['sunstep-yard-gate',desert,'structure','sandstone arch entry stepped gate',b=>{
   for(const k of [-1,1]){
     box(b,[k*21,16,0],[15,32,21],'clay');box(b,[k*19,34,0],[18,6,21],'sand')
     box(b,[k*14,39,0],[15,5,19],'sand');box(b,[k*10,43,0],[13,5,17],'clay')
   }
   box(b,[0,47,0],[17,6,18],'ochre');egg(b,[0,48,10],[5,5,1.7],'flax')
 }],
 ['sun-mask-rollkeeper',desert,'unit','ceremonial clerk tablet sun mask',b=>{
   feet(b,6,'rind');box(b,[0,16,0],[18,24,13],'brick');egg(b,[0,31,0],[8,9,7],'skin')
   vase(b,[0,36,0],[[0,0],[14,0],[12,3],[5,7],[0,7]],'ochre')
   egg(b,[0,32,6],[8,7,2],'brass');box(b,[0,32,8],[8,2,1],'rind')
   box(b,[-9,18,9],[12,15,3],'sand',[.1,0,-.28]);box(b,[-9,20,11],[6,1.5,1],'rind')
 }],
 ['shade-jar-arcade',desert,'structure','camp water jars shade scallop',b=>{
   for(const x of [-20,20])post(b,[x,0,-7],[x,33,-7],2,'wood')
   box(b,[0,32,0],[48,4,28],'flax',[.13,0,0]);for(const x of [-15,-5,5,15])egg(b,[x,29,13],[5.4,4,1.6],'ochre')
   for(const x of [-12,10])vase(b,[x,0,1],[[0,0],[5,0],[9,7],[8,13],[4,16],[5,18],[2.5,18]],'clay')
 }],
 ['bobbin-practice-doll',desert,'prop','padded practice doll rounded bobbin',b=>{
   egg(b,[0,8,0],[13,9,13],'brick');post(b,[0,11,0],[0,22,0],4,'wood')
   egg(b,[0,29,0],[11,12,8],'flax');egg(b,[0,43,0],[7,7,6],'sand')
   box(b,[0,31,0],[34,7,7],'ochre',[0,0,.13]);box(b,[0,26,7],[11,3,2],'brick')
 }],
 ['crescent-kit-corral',desert,'prop','yard leather saddle cloth camp rack',b=>{
   for(const k of [-1,1]){post(b,[k*17,0,8],[k*14,19,0],2.5,'wood');post(b,[k*17,0,-8],[k*14,19,0],2.5,'wood')}
   post(b,[-20,18,0],[20,18,0],3,'end');egg(b,[0,19,0],[12,5,10],'rind')
   for(const k of [-1,1])box(b,[k*7,14,8],[6,13,3],'clay',[.15,0,0])
   egg(b,[-11,25,0],[3,8,9],'ochre',[0,0,.3]);egg(b,[12,24,0],[3,6,8],'ochre',[0,0,-.35])
 }],
 ['frog-eave-watchbox',marsh,'structure','watch kiosk frog eye eaves',b=>{
   box(b,[0,3,0],[32,6,27],'wood');for(const x of [-12,12])for(const z of [-9,9])post(b,[x,5,z],[x,31,z],2,'wood')
   box(b,[0,17,-10],[25,20,3],'kelp');box(b,[0,11,8],[18,3,7],'end')
   egg(b,[0,32,0],[22,6,18],'leaf');for(const k of [-1,1]){egg(b,[k*11,37,8],[5,6,5],'kelp');egg(b,[k*11,38,12],[2.4,2.4,1.5],'flax')}
 }],
 ['turtle-mantle-page',marsh,'unit','fantasy page cloak turtle mantle unarmed',b=>{
   feet(b,6,'wood');egg(b,[0,17,0],[11,15,8],'flax');egg(b,[0,22,-5],[15,17,8],'kelp')
   box(b,[0,21,7],[12,12,3],'sea');egg(b,[0,34,2],[8,8,8],'skin')
   egg(b,[0,40,0],[12,5,10],'leaf');egg(b,[0,44,-1],[4,5,4],'kelp')
   for(const k of [-1,1])egg(b,[k*12,19,0],[3.5,7,4],'mint',[0,0,k*.19])
 }],
 ['sling-cot-bay',marsh,'structure','camp sling cot hammock dry rest',b=>{
   for(const k of [-1,1]){box(b,[k*20,2,0],[7,4,23],'wood');post(b,[k*20,3,0],[k*21,29,0],2.6,'end')}
   for(const z of [-6,6]){post(b,[-21,26,0],[-12,15,z],1.2,'flax');post(b,[12,15,z],[21,26,0],1.2,'flax')}
   box(b,[0,11,0],[16,3,15],'sea');for(const k of [-1,1])box(b,[k*11,14,0],[10,3,15],'sea',[0,0,k*.47])
   egg(b,[9,16,0],[4,3,6],'mint')
 }],
 ['reed-pace-hoops',marsh,'prop','parade green exercise hoops',b=>{
   for(let i=0;i<3;i++){const x=-14+i*14,z=-8+i*8,r=6+i*2
     box(b,[x,2,z],[13,4,10],'wood');hoop(b,[x,4+r,z],r,2,i===1?'flax':'end')
   }
 }],
 ['cloak-drying-heron',marsh,'prop','camp tabard drying stand heron carving',b=>{
   box(b,[0,2,0],[22,4,19],'wood');post(b,[0,3,0],[0,37,0],3.2,'end')
   post(b,[-15,26,0],[12,31,0],2.2,'wood');box(b,[-9,18,0],[11,18,4],'sea',[0,0,.12])
   box(b,[8,24,0],[9,14,5],'flax');egg(b,[1,40,0],[5,5,4],'mint')
   post(b,[4,40,0],[16,38,0],3,'ochre',.8)
 }],
 ['snowhood-wall-elbow',snow,'structure','castle scenery elbow snow stepped parapet',b=>{
   box(b,[0,10,-9],[37,20,12],'slate');box(b,[-13,10,3],[12,20,27],'slate')
   box(b,[0,21,-9],[39,4,14],'snow');box(b,[-13,21,4],[14,4,26],'snow')
   for(const [x,z] of [[13,-9],[-13,-9],[-13,12]]){box(b,[x,25,z],[9,9,10],'ice');egg(b,[x,30,z],[6,3,6],'snow')}
 }],
 ['owl-gate-finial',snow,'scenery','owl gate carving plinth',b=>{
   box(b,[0,3,0],[26,6,23],'slate');box(b,[0,12,0],[16,14,15],'ice')
   egg(b,[0,28,0],[11,15,9],'snow');egg(b,[0,39,1],[13,10,9],'snow')
   for(const k of [-1,1]){egg(b,[k*9,46,0],[3.4,6,3.4],'slate',[0,0,-k*.3]);egg(b,[k*5,40,8],[4,4,1.8],'slate')}
   egg(b,[0,36,9],[2,3,2],'ochre')
 }],
 ['felt-muster-bear',snow,'unit','unarmed mascot bear felt cap sash',b=>{
   feet(b,8,'slate');egg(b,[0,18,0],[15,16,12],'snow');egg(b,[0,36,1],[11,10,9],'snow')
   for(const k of [-1,1]){egg(b,[k*9,42,0],[4,4,3],'snow');egg(b,[k*14,18,2],[5,9,5],'snow')}
   egg(b,[0,35,9],[5,4,3],'ice');egg(b,[0,36,12],[2,1.5,1],'ink')
   box(b,[1,20,11],[5,24,2],'brick',[0,0,-.55]);box(b,[0,45,0],[12,6,11],'slate')
 }],
 ['winter-rollcall-board',snow,'prop','yard attendance pegs folding board',b=>{
   for(const k of [-1,1]){post(b,[k*15,0,9],[k*14,33,0],2.5,'wood');post(b,[k*15,0,-10],[k*14,33,0],2,'end')}
   box(b,[0,23,1],[33,21,4],'deep');box(b,[0,35,0],[39,4,8],'snow')
   for(const x of [-10,0,10]){post(b,[x,16,4],[x,28,4],1,'flax');egg(b,[x,x===0?19:25,5],[2.8,3,2],'ochre')}
 }],
 ['mitten-warming-wheel',snow,'prop','camp quartermaster mitten rack',b=>{
   vase(b,[0,0,0],[[0,0],[12,1],[12,4],[6,6],[0,6]],'slate')
   post(b,[0,4,0],[0,32,0],2.6,'wood')
   for(let i=0;i<5;i++){const a=i*2*Math.PI/5,x=15*Math.sin(a),z=15*Math.cos(a)
     post(b,[0,27,0],[x,33,z],1.6,'end');egg(b,[x,27,z],[4,6,3.5],i%2?'brick':'ice')
     egg(b,[x+3,27,z+1],[2,3,2],i%2?'brick':'ice')
   }egg(b,[0,35,0],[4,4,4],'flax')
 }]
]

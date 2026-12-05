// Sculpt on a hundred-division parcel. All offsets and dimensions are local art units.
const coast='Tern March', ochre='Ochre March', rain='Rainward Weald', ice='White Reach'
const scale=p=>p.map(v=>v/100)
const brick=(b,p,size,m,rot)=>b.box(scale(p),scale(size),m,rot)
const oval=(b,p,r,m,rot)=>b.orb(scale(p),scale(r),m,rot)
const spar=(b,a,c,r,m,tip=r)=>b.rod(scale(a),scale(c),r/100,m,tip/100)
const pot=(b,p,profile,m,n=12)=>b.pot(scale(p),profile.map(scale),m,n)
const ring=(b,p,r,t,m,rot)=>b.hoop(scale(p),r/100,t/100,m,rot)
const flat=[Math.PI/2,0,0]
const base=(b,w,d,m)=>brick(b,[0,2,0],[w,4,d],m)
const zig=(b,points,r,m)=>points.slice(1).forEach((p,i)=>spar(b,points[i],p,r,m))
const pairs=[-1,1]

export const pieces=[
 ['shoal-roundabout',coast,'structure','community game carousel fish',b=>{
   pot(b,[0,0,0],[[0,0],[24,1],[26,4],[24,6],[0,6]],'sea')
   spar(b,[0,5,0],[0,42,0],3,'wood')
   for(let i=0;i<3;i++){
     const a=i*2*Math.PI/3,x=18*Math.cos(a),z=18*Math.sin(a)
     spar(b,[0,37,0],[x,32,z],1.6,'end');spar(b,[x,32,z],[x,16,z],1,'brass')
     oval(b,[x,15,z],[9,4,3.8],i===1?'brick':'mint',[0,-a,0])
     oval(b,[x+8*Math.cos(a),16,z+8*Math.sin(a)],[3,5,1.8],'ochre',[0,-a,0])
   }
   oval(b,[0,42,0],[4,4,4],'brass')
 }],
 ['quayside-concertina',coast,'prop','music bellows shanty',b=>{
   base(b,42,19,'wood')
   for(let i=0;i<7;i++)brick(b,[(i-3)*4.3,15,0],[4.5,i%2?19:24,i%2?13:17],i%2?'rind':'sea')
   for(const s of pairs){
     brick(b,[s*17,16,0],[6,28,21],'end')
     for(const y of [11,18,24])oval(b,[s*17,y,11],[1.6,1.6,1],'flax')
   }
 }],
 ['gull-kite-reel',coast,'prop','game kite flight',b=>{
   base(b,32,20,'sand')
   spar(b,[-9,5,0],[4,34,0],1.8,'wood')
   for(const s of pairs){
     oval(b,[4+s*11,37,0],[14,3,5],'flax',[0,0,s*.33])
     spar(b,[4+s*19,39,0],[4+s*26,38,-4],1.4,'ink',.6)
   }
   oval(b,[4,34,0],[3,4,8],'snow');zig(b,[[4,32,-5],[-1,27,-9],[0,18,-12]],1,'brick')
   spar(b,[-15,6,5],[-5,6,5],4.6,'sea')
 }],
 ['ninepin-lane',coast,'prop','community game skittles',b=>{
   base(b,30,58,'end')
   for(const [x,z] of [[0,0],[-5,-6],[5,-6],[-10,-12],[0,-12],[10,-12],[-5,-18],[5,-18],[0,-24]])
     pot(b,[x,4,z],[[0,0],[2.7,0],[3,4],[1.4,8],[2.3,10],[1.5,12],[0,12]],'flax',8)
   oval(b,[2,8,17],[4.5,4.5,4.5],'deep')
 }],
 ['shell-spiral-pavement',coast,'scenery','commemoration mosaic shells',b=>{
   pot(b,[0,0,0],[[0,0],[27,0],[29,3],[26,5],[0,5]],'slate',16)
   for(let i=0;i<24;i++){
     const a=i*.43,r=2+i*.88
     oval(b,[r*Math.cos(a),5.5,r*Math.sin(a)],[2.6,1.2,1.7],i%4===0?'clay':'flax',[0,-a,0])
   }
 }],
 ['absent-pair-bench',coast,'prop','remembrance bench shoes',b=>{
   for(const x of [-19,19])brick(b,[x,8,0],[6,16,20],'slate')
   brick(b,[0,17,0],[51,5,23],'wood');brick(b,[0,28,-9],[49,17,4],'end')
   for(const x of [-11,0]){
     oval(b,[x,21,2],[4.5,3,7],'tar');brick(b,[x,25,-1],[8,9,7],'rind')
   }
   brick(b,[16,20,3],[7,2,9],'mint',[0,.23,0])
 }],
 ['spoke-ribbon-wheel',coast,'prop','procession wheel ribbons',b=>{
   base(b,27,23,'wood');spar(b,[0,3,0],[0,28,0],2.4,'end')
   ring(b,[0,30,1],16,2.3,'brick')
   for(let i=0;i<8;i++){
     const a=i*Math.PI/4,x=16*Math.cos(a),y=30+16*Math.sin(a)
     spar(b,[0,30,1],[x,y,1],.9,'flax')
     if(i>3)brick(b,[x,y-5,1],[3.8,10,1.4],i%2?'sea':'ochre')
   }
 }],
 ['mariners-partbook',coast,'prop','singing book lectern',b=>{
   base(b,26,21,'rind');spar(b,[0,3,0],[0,26,0],3.4,'wood')
   brick(b,[0,26,0],[37,4,24],'wood',[-.30,0,0])
   for(const s of pairs){
     brick(b,[s*8.5,30,0],[17,4,22],'flax',[-.30,0,-s*.10])
     for(let i=0;i<3;i++)brick(b,[s*8.5,32+(i-1)*1.2,(i-1)*4],[10,1.3,1.3],'rind',[-.30,0,-s*.1])
   }
 }],
 ['shadow-disc-theatre',ochre,'structure','theatre shadow screen',b=>{
   for(const x of [-23,23]){brick(b,[x,2,0],[11,4,19],'clay');spar(b,[x,3,0],[x,42,0],2.1,'wood')}
   brick(b,[0,25,-1],[43,29,2],'flax')
   oval(b,[-6,27,1],[8,8,1.2],'ochre');oval(b,[7,20,1],[6,3,1.2],'rind')
   for(const x of [4,10])spar(b,[x,19,1],[x-1,14,1],.9,'rind')
   spar(b,[-26,41,0],[26,41,0],2.2,'brick')
 }],
 ['date-palm-rattle',ochre,'prop','music percussion seeds',b=>{
   base(b,35,19,'clay')
   for(const [x,tip,h] of [[-10,-15,28],[8,14,35]]){
     spar(b,[x,4,0],[tip,h,0],1.5,'rind');oval(b,[tip,h,0],[6.5,10,6],'ochre',[0,0,-tip*.009])
     ring(b,[tip,h,0],6.2,.9,'brick',flat)
   }
 }],
 ['mirage-top-arena',ochre,'prop','game spinning tops',b=>{
   pot(b,[0,0,0],[[0,0],[16,0],[26,7],[27,10],[24,10],[16,5],[0,5]],'clay',16)
   for(const [x,z,m] of [[-8,0,'sea'],[7,3,'ochre']]){
     pot(b,[x,5,z],[[0,0],[6,6],[5,8],[1,9],[1,12],[0,12]],m)
   }
 }],
 ['crescent-bread-table',ochre,'prop','feast bread crescent',b=>{
   for(const x of [-17,17])brick(b,[x,8,0],[8,16,22],'clay')
   brick(b,[0,17,0],[49,5,26],'sand')
   for(const x of [-14,1,15])zig(b,[[x-4,21,-3],[x-5,22,2],[x,23,5],[x+5,22,2],[x+4,21,-3]],2.2,'ochre')
   pot(b,[-6,20,-6],[[0,0],[3,1],[4,5],[3,5],[0,1]],'sea')
 }],
 ['seven-name-stele',ochre,'scenery','commemoration pebble names stone',b=>{
   base(b,33,22,'clay')
   brick(b,[-5,22,0],[17,39,12],'sand',[0,0,-.09])
   oval(b,[-3,40,0],[8,6,6],'sand')
   for(let i=0;i<7;i++)oval(b,[-7+(i%2)*5,10+i*4,6.3],[1.8,1.7,1],'brick')
   for(const [x,z] of [[10,0],[15,4],[11,-5]])oval(b,[x,6,z],[4,3,4],'slate')
 }],
 ['feast-water-ewer',ochre,'prop','hospitality ewer ceramics',b=>{
   pot(b,[0,0,0],[[0,0],[8,1],[9,4],[16,10],[15,20],[8,27],[7,33],[10,35],[7,35],[5,32]],'clay')
   zig(b,[[-11,22,0],[-20,26,0],[-22,16,0],[-13,12,0]],2,'end')
   spar(b,[9,21,0],[18,31,0],4,'clay',2)
   ring(b,[0,23,0],11.5,1,'ochre',flat)
 }],
 ['dune-string-duet',ochre,'prop','music dulcimer hammered strings',b=>{
   for(const s of pairs)brick(b,[s*17,6,0],[6,12,19],'wood')
   brick(b,[0,14,0],[48,6,26],'rind')
   for(let i=0;i<6;i++)spar(b,[-19,18,-9+i*3.6],[18-i,18,-9+i*3.6],.55,'flax')
   for(const s of pairs)spar(b,[s*5,19,10],[s*19,20,-8],1.1,'brass',1.8)
 }],
 ['rainfrog-scraper',rain,'prop','music frog rasp',b=>{
   oval(b,[0,8,0],[17,8,11],'leaf');oval(b,[11,13,0],[9,8,9],'kelp')
   for(const s of pairs){oval(b,[15,19,s*5],[3.3,3.1,2.4],'flax');oval(b,[-11,4,s*9],[8,3,5],'kelp')}
   for(let i=0;i<5;i++)spar(b,[-13+i*4,14+i%2,-6],[-13+i*4,14+i%2,6],1.2,'end')
   spar(b,[-18,2,15],[12,2,14],1.5,'wood')
 }],
 ['stilt-dancer',rain,'unit','procession dancer stilts',b=>{
   for(const s of pairs){brick(b,[s*6,2,0],[6,4,12],'rind');spar(b,[s*6,3,0],[s*6,29,0],1.7,'end');brick(b,[s*6,22,1],[6,3,8],'wood')}
   pot(b,[0,23,0],[[0,0],[11,0],[8,7],[5,14],[0,15]],'sea')
   oval(b,[0,42,0],[5.4,6,5],'skin');oval(b,[0,47,0],[8,2.4,7],'leaf')
   for(const s of pairs)spar(b,[s*4,36,0],[s*16,39,0],2,'flax',1.6)
 }],
 ['woven-fish-procession',rain,'prop','procession woven effigy fish',b=>{
   base(b,43,18,'wood');for(const x of [-13,12])spar(b,[x,3,0],[x,23,0],1.7,'end')
   oval(b,[0,25,0],[18,10,7],'flax');oval(b,[-20,26,0],[5,10,3],'leaf',[0,0,-.13])
   for(const s of pairs)oval(b,[12,28,s*5],[2,2,1.6],'ink')
   for(const x of [-7,0,7])spar(b,[x-3,30,5],[x+3,20,6],.85,'ochre')
 }],
 ['palm-leaf-crown-braid',rain,'prop','textile ceremonial headdress',b=>{
   pot(b,[0,0,0],[[0,0],[10,0],[11,4],[7,9],[7,15],[0,16]],'wood')
   ring(b,[0,16,0],10,2,'ochre',flat)
   for(let i=0;i<9;i++){
     const a=i*2*Math.PI/9
     spar(b,[9*Math.cos(a),16,9*Math.sin(a)],[14*Math.cos(a),30+(i%3)*3,14*Math.sin(a)],2.9,i%3?'kelp':'leaf',.45)
   }
 }],
 ['rain-chain-xylophone',rain,'prop','music suspended bars mallet',b=>{
   for(const x of [-21,21])for(const z of [-9,9])spar(b,[x,0,z],[x,14,z],1.7,'wood')
   for(const z of [-8,8])spar(b,[-23,14,z],[23,14,z],2,'wood')
   for(let i=0;i<7;i++)brick(b,[-18+i*6,17,0],[4.8,3.2,28-i*2.3],i%2?'end':'clay')
   spar(b,[12,20,9],[-2,21,-8],1,'wood');oval(b,[-2,21,-8],[2,2,2],'tar')
 }],
 ['reed-race-start',rain,'prop','community game reed boats',b=>{
   brick(b,[0,3,0],[50,6,29],'wood')
   brick(b,[0,6,0],[45,2,24],'sea')
   for(const [x,z,m] of [[-10,-4,'flax'],[7,5,'leaf']]){
     oval(b,[x,8,z],[9,2,3.5],m);spar(b,[x,9,z],[x,21,z],.8,'wood')
     oval(b,[x+2,15,z],[3,5,1],m,[0,0,.24])
   }
   for(const z of [-12,12])spar(b,[-21,5,z],[-21,16,z],1.1,'brick')
 }],
 ['reed-dance-fan',rain,'prop','dance folding fan',b=>{
   base(b,27,16,'wood')
   for(let i=-4;i<=4;i++){
     const a=i*.25,x=Math.sin(a),y=Math.cos(a)
     oval(b,[x*14,6+y*14,0],[3.6,14,1.7],i%2?'leaf':'mint',[0,0,-a])
     spar(b,[0,4,1],[x*22,6+y*22,1],.7,'end')
   }
 }],
 ['driftwood-story-circle',rain,'structure','storytelling gathering seats',b=>{
   for(let i=0;i<5;i++){
     const a=(i*.34+.24)*Math.PI,x=20*Math.cos(a),z=20*Math.sin(a)
     spar(b,[x-5*Math.sin(a),4,z+5*Math.cos(a)],[x+5*Math.sin(a),4,z-5*Math.cos(a)],4,'wood')
   }
   oval(b,[0,3,0],[8,3,7],'slate')
   zig(b,[[-3,5,1],[0,17,0],[-3,24,0]],2.4,'end');spar(b,[0,15,0],[6,21,1],1.5,'end')
 }],
 ['aurora-ribbon-cairn',ice,'scenery','remembrance cairn ribbons',b=>{
   for(const [x,y,w,h] of [[0,4,18,5],[-2,12,14,5],[2,20,10,4],[0,27,7,4]])
     oval(b,[x,y,0],[w,h,w*.72],'slate')
   spar(b,[0,29,0],[0,43,0],1.5,'wood')
   zig(b,[[0,42,0],[8,40,0],[13,35,0],[18,36,0]],1.7,'sea')
 }],
 ['snow-horn-cradle',ice,'prop','music horn signal instrument',b=>{
   for(const x of [-9,12])brick(b,[x,4,0],[7,8,14],'wood')
   const nodes=[[-19,12,0],[-9,9,0],[3,12,0],[13,20,0],[18,30,0]]
   for(let i=0;i<4;i++)spar(b,nodes[i],nodes[i+1],1.4+i*1.45,'flax',2.5+i*1.6)
   oval(b,[18.3,31,0],[6.1,1,5.6],'rind',[0,0,-.42])
 }],
 ['ice-dice-tower',ice,'prop','game dice tower',b=>{
   brick(b,[0,2,4],[27,4,37],'slate')
   for(const x of [-8,8])brick(b,[x,17,-5],[4,30,16],'ice')
   brick(b,[0,18,-12],[15,31,3],'snow')
   for(const [x,y,r] of [[-3,24,-.30],[3,16,.3],[-1,9,-.24]])
     brick(b,[x,y,-4],[12,2.8,13],'end',[0,0,r])
   for(const [x,z] of [[-4,12],[4,16]]){brick(b,[x,6,z],[5,5,5],'flax',[0,x*.15,0]);oval(b,[x,8.6,z],[.8,.3,.8],'ink')}
 }],
 ['polar-star-quilt',ice,'prop','textile quilt star',b=>{
   for(const x of [-20,20]){brick(b,[x,2,0],[9,4,19],'wood');spar(b,[x,3,0],[x,42,0],1.7,'end')}
   spar(b,[-23,42,0],[23,42,0],1.8,'wood');brick(b,[0,25,0],[37,31,2.5],'deep')
   for(let i=0;i<4;i++)brick(b,[0,25,1.7],[3,21,1],'ice',[0,0,i*Math.PI/4])
   brick(b,[0,25,2.4],[6,6,1],'ochre',[0,0,.78])
 }],
 ['sled-bell-collar',ice,'prop','procession bells harness',b=>{
   base(b,29,17,'wood');spar(b,[0,4,0],[0,33,0],1.7,'end')
   ring(b,[0,21,0],12,2.1,'rind')
   for(let i=0;i<5;i++){
     const a=(i+1)*Math.PI/6,x=12*Math.cos(a),y=21-12*Math.sin(a)
     oval(b,[x,y-1,2],[2.6,3.1,2.2],'brass')
   }
 }],
 ['midnight-lantern-house',ice,'structure','tradition lantern shelter',b=>{
   base(b,38,29,'slate')
   for(const x of [-14,14])for(const z of [-10,10])spar(b,[x,3,z],[x,25,z],1.9,'rind')
   for(const s of pairs)brick(b,[s*8,30,0],[23,3.2,31],'snow',[0,0,-s*.47])
   brick(b,[0,9,0],[14,11,10],'ice');oval(b,[0,16,0],[3.5,5,3.5],'ochre')
 }],
 ['snowshoe-step-maze',ice,'scenery','community dance step game',b=>{
   brick(b,[0,2,0],[42,4,44],'ice')
   for(const [x,z,a] of [[-11,13,.2],[4,6,-.3],[-5,-3,.6],[10,-12,-.4]]){
     oval(b,[x,4.5,z],[3.7,.9,6.4],'slate',[0,a,0])
     oval(b,[x,5.5,z],[2.2,.55,4.2],'snow',[0,a,0])
   }
 }]
]

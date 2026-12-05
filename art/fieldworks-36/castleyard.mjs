// Original fictional parade and camp miniatures, in hundredths of a parcel.
const coast='Tern March', dune='Ochre March', reed='Rainward Weald', ice='White Reach'
const u=p=>p.map(v=>v/100)
const box=(b,p,d,m,rot)=>b.box(u(p),u(d),m,rot)
const egg=(b,p,d,m,rot)=>b.orb(u(p),u(d),m,rot)
const bar=(b,p,q,r,m,t=r)=>b.rod(u(p),u(q),r/100,m,t/100)
const pot=(b,p,profile,m,n=10)=>b.pot(u(p),profile.map(u),m,n)
const ring=(b,p,r,t,m,rot)=>b.hoop(u(p),r/100,t/100,m,rot)
const sides=[-1,1]
function boots(b){for(const k of sides)egg(b,[k*5,3,2],[4,3,6],'wood')}
function bench(b,x,z,w,d,y){for(const k of sides)box(b,[x+k*(w/2-4),y/2,z],[5,y,d-2],'wood');box(b,[x,y,z],[w,4,d],'end')}
export const pieces=[
 ['whale-tail-belfry',coast,'structure','castle yard bell whale flukes',b=>{
   for(const k of sides){box(b,[k*14,4,0],[11,8,17],'mint');bar(b,[k*14,7,0],[k*13,33,0],3,'wood')
     egg(b,[k*9,39,0],[13,4,4],'sea',[0,0,k*.45])}
   box(b,[0,32,0],[33,4,6],'end');bar(b,[0,32,0],[0,25,0],1.5,'brass')
   pot(b,[0,15,0],[[0,0],[8,0],[8,2],[5,5],[4,10],[0,11]],'brass');egg(b,[0,15,0],[2,3,2],'rind')
 }],
 ['pennon-pattern-master',coast,'unit','pageant tailor pennon cloth sample',b=>{
   boots(b);egg(b,[0,16,0],[9,13,7],'sea');egg(b,[0,31,0],[7,8,6],'skin');egg(b,[0,37,-1],[9,4,7],'brick')
   bar(b,[-6,22,0],[-14,24,5],2.8,'sea');bar(b,[7,21,0],[14,27,5],3,'sea')
   box(b,[0,21,7],[29,12,2],'flax',[0,0,.12]);box(b,[6,17,8],[7,9,2],'brick',[0,0,.12])
 }],
 ['bootjack-goose',coast,'prop','quartermaster fork footboard goose',b=>{
   box(b,[0,3,1],[15,6,25],'wood',[.14,0,0]);for(const k of sides)bar(b,[k*4,5,-6],[k*11,9,-16],3,'end')
   bar(b,[0,6,10],[0,15,12],3,'mint');egg(b,[0,16,12],[4,4,4],'snow');bar(b,[0,15,14],[0,15,22],2.5,'ochre',1)
 }],
 ['canvas-bell-pavilion',coast,'structure','camp bell tent striped entry',b=>{
   pot(b,[0,0,0],[[0,0],[25,0],[24,10],[15,23],[4,40],[0,41]],'flax',10)
   box(b,[0,7,23],[13,14,7],'deep');box(b,[0,15,23],[17,3,11],'brick',[-.12,0,0])
   for(const k of sides)bar(b,[k*7,0,27],[k*7,15,27],1.5,'end')
   egg(b,[0,43,0],[3,4,3],'sea')
 }],
 ['muster-hourglass',coast,'prop','watch change sandglass hourglass',b=>{
   for(const y of [3,35])box(b,[0,y,0],[25,5,19],'wood')
   for(const k of sides)bar(b,[k*10,4,-5],[k*10,34,-5],1.6,'brass')
   pot(b,[0,5,0],[[0,0],[8,1],[9,5],[2,13],[2,16],[9,23],[9,28],[0,28]],'ice')
   pot(b,[0,5,0],[[0,0],[9,1],[8,5],[3,9],[0,9]],'sand')
 }],
 ['wardrobe-of-crests',coast,'structure','livery cabinet folded cloth tall carved crest',b=>{
   box(b,[0,18,-2],[25,36,12],'wood');box(b,[0,19,5],[19,27,2],'deep')
   for(const y of [10,18,26])box(b,[0,y,7],[18,2,8],'end')
   for(const [x,y,m] of [[-3,12,'flax'],[3,20,'brick'],[-3,28,'sea']])box(b,[x,y,8],[11,3,7],m)
   egg(b,[0,39,-1],[9,7,4],'brass');box(b,[-15,18,7],[8,33,3],'sea',[0,-.35,0])
 }],
 ['saltwind-sock',coast,'prop','yard pennant windsock fabric',b=>{
   box(b,[-9,2,0],[18,4,14],'slate');bar(b,[-9,3,0],[-9,36,0],2,'end')
   bar(b,[-9,35,0],[-4,35,0],1.4,'brass');bar(b,[-4,35,0],[6,34,0],7,'sea',5)
   bar(b,[6,34,0],[13,32,0],5,'flax',4);bar(b,[13,32,0],[23,28,1],4,'brick',2)
 }],
 ['sandstone-lion-seat',dune,'structure','parade reviewing seat carved paws',b=>{
   box(b,[0,5,0],[33,10,24],'clay');box(b,[0,12,0],[30,6,21],'sand')
   box(b,[0,22,-8],[26,20,7],'ochre');egg(b,[0,32,-8],[11,8,4],'sand')
   for(const k of sides){egg(b,[k*13,16,2],[5,6,10],'clay');egg(b,[k*13,18,8],[5,5,5],'sand')}
 }],
 ['canvas-moon-litter',dune,'prop','camp rest crescent canopy cushions',b=>{
   bench(b,0,0,37,17,8);egg(b,[0,11,2],[15,3,7],'brick')
   for(const k of sides)bar(b,[k*16,9,-5],[k*16,27,-5],2,'wood')
   for(const k of sides)box(b,[k*9,27,-3],[21,3,15],'flax',[0,0,k*.26])
   egg(b,[11,14,2],[4,4,6],'ochre')
 }],
 ['sun-disc-page',dune,'unit','unarmed parade sun disc bearer',b=>{
   boots(b);pot(b,[1,5,0],[[0,0],[12,0],[7,19],[0,21]],'clay')
   egg(b,[1,32,0],[7,8,6],'skin');box(b,[1,37,0],[16,5,13],'flax')
   bar(b,[-6,18,0],[-14,26,4],3,'clay');bar(b,[-15,14,3],[-15,40,3],1.6,'wood')
   ring(b,[-15,41,3],8,2.6,'brass');egg(b,[-15,41,3],[4,4,2],'ochre')
 }],
 ['mosaic-parade-compass',dune,'scenery','muster paving stepped compass rose',b=>{
   pot(b,[0,0,0],[[0,0],[23,0],[23,3],[21,5],[0,5]],'clay',8)
   for(let i=0;i<4;i++){const a=i*Math.PI/2;egg(b,[8*Math.sin(a),5.6,8*Math.cos(a)],[3,1.4,10],i%2?'flax':'sea',[0,a,0])}
   pot(b,[0,6,0],[[0,0],[4,0],[3,2],[0,3]],'brass')
 }],
 ['canteen-gourd-tree',dune,'prop','camp drinking gourds branched rack',b=>{
   box(b,[0,2,0],[21,4,17],'clay');bar(b,[0,3,0],[0,36,0],3,'wood')
   for(const [x,y,z] of [[-13,30,2],[12,24,-2],[1,38,7]]){
     bar(b,[0,y-6,0],[x,y,z],2,'end');bar(b,[x,y,z],[x,y-6,z],1,'flax')
     egg(b,[x,y-11,z],[4.5,6,4],'ochre');egg(b,[x,y-6,z],[2.8,3,2.8],'sand')
   }
 }],
 ['folded-carpet-pyramid',dune,'prop','camp rolled carpet pyramid fringe',b=>{
   box(b,[0,2,0],[36,4,23],'wood')
   for(const [x,y,m] of [[-10,9,'clay'],[0,9,'flax'],[10,9,'clay'],[-5,17,'ochre'],[5,17,'sea'],[0,25,'brick']]){
     bar(b,[x,y,-12],[x,y,12],5.3,m);egg(b,[x,y,12],[2.6,2.6,1],'sand')
   }
 }],
 ['moth-wing-awning',reed,'structure','camp stitching canopy moth wings',b=>{
   for(const k of sides){box(b,[0,2,k*12],[14,4,8],'wood');bar(b,[0,3,k*12],[0,33,k*12],2.5,'wood')
     egg(b,[k*12,31,0],[16,3,17],'mint',[0,0,k*.25]);egg(b,[k*18,34,7],[4,1.5,5],'deep')}
   bench(b,0,0,21,10,9)
 }],
 ['mushroom-cap-doorkeeper',reed,'unit','fantasy sentinel mushroom cap stool',b=>{
   boots(b);egg(b,[0,16,0],[10,13,8],'deep');egg(b,[0,31,0],[7,8,6],'skin')
   pot(b,[0,35,0],[[0,0],[16,0],[16,2],[10,7],[3,9],[0,9]],'brick')
   for(const x of [-7,5])egg(b,[x,39,6],[3,1.3,2],'flax')
   box(b,[-10,17,5],[8,12,5],'ochre',[.1,0,-.2])
 }],
 ['reed-knot-boot-rack',reed,'prop','camp footwear suspended sandals ladder',b=>{
   for(const k of sides)bar(b,[k*13,0,5],[k*12,34,-4],2.5,'wood')
   for(const y of [9,19,29])bar(b,[-13,y,3-y/5],[13,y,3-y/5],1.8,'end')
   for(const [x,y] of [[-5,23],[5,16]]){egg(b,[x,y,3],[4,8,2],'sand');bar(b,[x-3,y+1,5],[x+3,y+3,5],1,'sea')}
 }],
 ['lotus-court-screen',reed,'structure','folding screen padded changing bay',b=>{
   for(const k of [-1,0,1]){const a=k*.5,z=Math.abs(k)*4
     box(b,[k*15,15,z],[16,28,3],'wood',[0,a,0]);box(b,[k*15,16,z+1.5],[13,23,2],'sea',[0,a,0])
     egg(b,[k*15,28,z],[7,6,2],'leaf',[0,a,0]);box(b,[k*16,2,z],[8,4,9],'wood')
   }
 }],
 ['firefly-lamp-yoke',reed,'prop','camp two reed basket lanterns shoulder yoke',b=>{
   box(b,[0,2,0],[18,4,13],'wood');bar(b,[0,3,0],[0,32,0],2.5,'end')
   for(const k of sides){bar(b,[0,28,0],[k*18,34,0],2.2,'wood');bar(b,[k*16,33,0],[k*16,23,0],1,'flax')
     egg(b,[k*16,18,0],[5,7,5],'ochre');ring(b,[k*16,18,0],5,1,'rind',[Math.PI/2,0,0])}
 }],
 ['rain-cape-pannier',reed,'prop','camp wicker pannier rolled rain capes',b=>{
   pot(b,[0,0,0],[[0,0],[9,0],[13,5],[16,17],[16,20],[13,20],[12,17]],'end')
   for(const [x,y,z] of [[-6,23,0],[4,25,-5],[6,22,6]])bar(b,[x,y-8,z],[x+3,y+6,z],4,'kelp',3.5)
   ring(b,[0,24,-4],10,1.7,'wood')
 }],
 ['turtle-shell-tent',reed,'structure','camp domed tent scalloped porch',b=>{
   pot(b,[0,0,-1],[[0,0],[22,0],[23,4],[20,12],[15,18],[8,21],[0,22]],'kelp',12);box(b,[0,7,20],[13,14,5],'deep')
   for(const k of sides)bar(b,[k*8,0,24],[k*8,13,24],1.6,'end')
   egg(b,[0,14,19],[12,3,9],'leaf');box(b,[0,21,0],[5,3,16],'mint')
 }],
 ['aurora-pennon-arch',ice,'structure','parade cascading cloth arch',b=>{
   for(const k of sides){box(b,[k*20,3,0],[11,6,12],'ice');bar(b,[k*20,5,0],[k*20,34,0],2.3,'slate')
     bar(b,[k*20,33,0],[0,28,0],1.6,'flax')}
   for(let i=-2;i<=2;i++){const x=i*7,y=27+Math.abs(i)*2,h=9+(2-Math.abs(i))*4;box(b,[x,y-h/2,0],[6,h,2],i%2?'sea':'mint')}
 }],
 ['puffin-camp-cook',ice,'unit','fictional quartermaster cook ladle pot',b=>{
   for(const k of sides)egg(b,[k*4,2,2],[4,2,6],'ochre')
   egg(b,[0,15,0],[11,14,9],'slate');egg(b,[0,15,6],[8,10,4],'flax');egg(b,[0,30,1],[8,8,7],'slate')
   egg(b,[0,29,8],[4,3,5],'clay');egg(b,[0,37,0],[8,5,7],'snow')
   bar(b,[8,17,2],[17,27,2],1.3,'end');egg(b,[18,29,2],[3,4,2],'end')
 }],
 ['braided-mat-rollway',ice,'prop','camp threshold mat boot snow fringe',b=>{
   box(b,[0,2,0],[27,3,33],'slate');bar(b,[-14,7,-13],[14,7,-13],5,'ice')
   for(const z of [-5,2,9])box(b,[0,4,z],[24,2,2],'flax')
   for(const x of [-10,-5,0,5,10])bar(b,[x,2,15],[x,1,20],1,'end')
 }],
 ['snow-parade-dais',ice,'structure','stepped platform drum pedestal stone',b=>{
   for(const [y,w,d,m] of [[3,45,32,'slate'],[9,35,26,'ice'],[15,26,20,'slate']])box(b,[0,y,-(y-3)/3],[w,6,d],m)
   box(b,[0,19,-4],[28,3,22],'snow')
   for(const k of sides){bar(b,[k*12,20,-11],[k*12,32,-11],1.5,'brass');egg(b,[k*12,33,-11],[3,3,3],'ice')}
 }],
 ['felt-crest-block',ice,'prop','quartermaster felt cap shaping block plume',b=>{
   bench(b,0,0,28,17,8);bar(b,[0,10,0],[0,20,0],3,'wood');egg(b,[0,23,0],[10,9,8],'end')
   pot(b,[0,23,0],[[0,0],[12,0],[12,2],[8,3],[7,10],[0,10]],'deep')
   egg(b,[4,37,0],[3,8,2],'ice',[0,0,-.55]);egg(b,[7,38,0],[2,6,2],'snow',[0,0,-.72])
 }],
 ['sleeping-seal-doorstop',ice,'scenery','castle entrance carved seal doorstop',b=>{
   box(b,[0,2,0],[33,4,16],'slate');egg(b,[-2,9,0],[14,8,8],'ice')
   egg(b,[10,13,0],[7,6,6],'snow');egg(b,[16,13,2],[3,3,3],'slate')
   for(const k of sides)egg(b,[-15,7,k*4],[6,2.6,4],'ice',[0,k*.4,0]);egg(b,[1,5,7],[6,3,3],'slate')
 }]
]

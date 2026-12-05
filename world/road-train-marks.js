// Side and three-quarter studies of the models. Main masses stay legible at 24 px.
const flax='#ebd5a2',wood='#aa7853',sea='#54817a',iron='#545557',red='#c47e5e',snow='#d5e6dc',green='#82905c'
const p=(fill,d)=>'<path fill="'+fill+'" d="'+d+'"/>'
const line=d=>p('none',d)
const tire=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+wood+'"/>'+line('M'+(x-r*.66)+' '+y+'h'+(r*1.32)+'m-'+r*.66+' -'+r*.65+'v'+r*1.3)
const signs=[
 ['salt-litter-cart','Fennec sling cart',p(wood,'m2 13 18-2 1 2-17 2z')+p(flax,'m11 5 2-1-1-2 4 1-1 2 3 1 1 5-3 3-6-1-1-4z')+line('m8 8 2 5m10-5-2 6')+tire(15,17,4)],
 ['jar-train-camel','Jar train camel',p(wood,'m1 6 1-3 4 1 2 7 3-1 2-4 3 1 2 3 4 1-1 3-1 7h-2l-1-7-6 1-2 6H7l1-8-3-2-2-5z')+p(red,'m11 10 4-1-.5 2 2 2-1 4-4 1-2-3 2-3z')],
 ['caravan-water-bowser','Caravan water bowser',p(sea,'M4 7q0-2 3-2h10q4 0 4 5t-4 5H7q-4 0-3-8z')+line('m8 5-1 10m9-10v10m4-3h2v4M2 17l18-2')+tire(7,18,2.5)+tire(17,17,2.5)],
 ['saddle-rest','Caravan saddle rest',p(wood,'m4 21 4-13h2l1 4 4-5h2l4 13h-3l-3-8-5 3-3 6z')+p(red,'m5 6 3-3 2 4 5-1 2-4 3 2-1 8-8 4-5-3z')+line('m14 12-1 5q-3 5 1 4l2-5')],
 ['windcatcher-relay','Windcatcher relay',p(flax,'M2 21V8l4-1V3l7-2 1 2-1 4-2 1v12z')+p(iron,'m8 4 3-.5v2L8 6z')+p(red,'m11 10 11 4-2 2-9-3z')+line('m20 16-.5 5m-8-4 4 1')],
 ['post-chaise','Hearth post chaise',p(sea,'m7 7 4-4 5 1 4 4 1 6-5 1-1-6-4-2z')+p(red,'m5 13 14-1 1 4-12 2z')+line('M2 17l7-2')+tire(14,17,4.1)],
 ['cask-roll-cradle','Cask roll cradle',p(wood,'m2 19 16-9 4 1v6l-2 1v-4L4 22z')+p(flax,'m7 8 5-4 5 1 3 4-1 4-6 3-5-2z')+line('m10 7 4 2 2 5m-3-9 4 2 2 5')],
 ['milepost-messenger','Milepost messenger',p(wood,'M16 22V4l4-1v2h2l-1 3-3 1v13z')+p(flax,'m2 6 5-3 4 3-1 3-5 1z')+p(sea,'m4 10 5-1 4 8-3 4-3-4-3 5-3-2z')+p(red,'m5 13 6-2 2 4-6 2z')],
 ['roll-on-pontoon-ramp','Roll-on quay ramp',p(wood,'m2 17 14-11 7 3-14 12z')+line('m5 16 6 2m-2-5 6 2m-2-5 6 2m-6-3V5l7-4v6m0 7v4')],
 ['parcel-locker-arcade','Parcel locker arcade',p(red,'M1 9 8 2l14 4 1 3-15-3-5 5z')+p(sea,'m4 10 5-3 11 3v11L4 19z')+line('m5 14 14 2m-10-8v11m5-10v11')],
 ['hammock-litter','Forest hammock litter',line('M1 11 21 6M3 14l19-5m-16 3-1 7m13-10 2 7')+p(sea,'m4 11 6 3 5-2 4-5-1 7-5 4-6-1z')+p(flax,'m14 10 3-2 1 2-2 3z')],
 ['tumpline-letter-porter','Tumpline letter porter',p(flax,'m3 7 4-4 5 2 1 3-7 2z')+p(green,'m6 10 5-1 4 7-5 2-3 4-3-1 3-6-3-1z')+p(wood,'m12 6 5-2 3 12-5 2z')+line('m13 8-4 .5m-4 4L2 21')],
 ['gorge-transfer-chair','Gorge transfer chair',line('m2 9 1-5 19-2-1 6M11 4l-1 3 2 2 2-3-1-2m-1 5-5 6m5-6 5 5')+p(wood,'m4 15 13-3 3 2-2 5-8 3-5-3z')+line('m7 16 9-2m-8 4 7-2')],
 ['forest-pack-ass','Forest pack ass',p(iron,'m1 8 3-3V1l2 2 1 3 2-1 4 4 7 1 2 4-2 7h-2l-1-6H9l-3 6H4l2-8-1-4-3 2z')+p(red,'m10 9 7 1 1 7-7-1z')+p(flax,'m9 9 8 1 1 2-8-1z')],
 ['dry-foot-staging-halt','Dry-foot staging halt',p(green,'M1 10 8 2l13 3 2 6-14-3-6 4z')+line('m5 11v8m14-9v10M6 15l14-1m-12 2-4 6m8-6-4 6m-3-3 4 1')],
 ['snow-post-skier','Snow post skier',p(red,'m9 11 4-4 3 3-2 7-5 3-2-2 4-4z')+p(flax,'m10 5 2-3 4 1 1 3-4 2z')+line('m2 20 16-1 3-3M3 23l15-2m-8-11L3 17m14-7 3 6')],
 ['dog-team-mail-sled','Dog-team mail sled',p(wood,'m1 12 2-4 1-5 3 3 1 3 4 1 1 4-2 4-2-.5 1-4-4-.5-2 4-2-1 2-5z')+p(sea,'m15 14 2-3 4 1v5h-6z')+line('m11 13 5 4 6-1V9m-9 8 1 3 9-1')],
 ['winter-road-roller','Winter road roller',p(sea,'m9 7 7-4 5 3 1 7-7 6-5-2-2-6z')+p(iron,'m9 8 4-1 4 4-1 6-4 2-4-3-1-4z')+line('m15 5 5 3m-3 1 4-2m-3 6 3-2M2 18l9-6m-9 9 10-4')],
 ['stove-cabin-sleigh','Stove cabin sleigh',p(sea,'m5 10 6-5 9 3v9l-14 2z')+p(snow,'m3 10 7-7 5 1V1l3 1v4l4 2 1 3-12-4-6 5z')+p(flax,'m12 10 5 1v4h-5z')+line('m1 18 3 4 17-3')],
 ['bear-cache-tower','Trail cache tower',p(snow,'m1 8 7-6 12 2 3 4-14-2-6 4z')+p(wood,'m4 10 5-3 10 2v6L5 14z')+line('m7 15-1 7m11-7 1 6m-3-7-5 8m8-7-5 7m-2-3 3 1')]
]
export const roadTrainMarks=Object.fromEntries(signs.map(([id,name,art])=>[id,{name,art,group:'Overland Logistics'}]))

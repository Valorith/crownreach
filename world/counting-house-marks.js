// Hand-drawn Crownreach market signs. One distinctive working feature survives at 24 px.
const wood='#b6895e',clay='#c77c5c',cream='#edd6ac',brass='#d5a951',green='#648e80',iron='#68777b',rose='#efbe9e'
const face=(fill,d)=>'<path fill="'+fill+'" d="'+d+'"/>'
const line=d=>face('none',d)
const coin=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>'
const rows=[
  ['salt-sample-counter','Rose salt sample counter',
    face(wood,'M3 12 15 8l7 3-1 3-3 1 1 5-2 1-2-5-7 2v4H5l1-6-4-1z')+
    face(iron,'m3 11 3-3 5 1 1 2-3 3-5-1z')+face(rose,'m4 10 3-6 3 5-1 2z')+
    face(iron,'m12 8 3-3 5 1 2 2-4 3-5-1z')+face(rose,'m14 7 3-5 3 5-3 2z')],
  ['counting-runnel','Teller’s counting board',
    face(wood,'m2 14 9-7 11 4-1 6-10 5-9-4z')+face(cream,'m3 14 9-6 9 4-10 6z')+
    line('m6 16 10-6m-5 7 9-5M4 12V6l11-4v5')+
    coin(8,6,1.5,clay)+coin(11,5,1.5,green)+coin(10,13,2,brass)+coin(16,13,1.6,iron)],
  ['nested-peck-measures','Graduated peck measures',
    face(clay,'M2 7q5-4 10-2l1 2-1 9q-5 4-8 1z')+face(wood,'M2 7q3-4 9-2l1 2q-4 3-9 1z')+
    face(brass,'m12 10 6-2 2 2-1 8-5 1z')+line('m13 10 5 1m1 1 3-1v4l-3 1')+
    face(green,'m6 15 7-2 2 2-1 6-6 1z')+line('m8 16 5-1M3 12l3-1')],
  ['platform-weigher','Freight platform weigher',
    face(iron,'m1 15 11-6 11 4-1 5-12 4-8-3z')+face(wood,'m2 15 11-5 9 3-12 6z')+
    line('m5 15 8-4m-4 5 8-4')+face(green,'m16 14 1-10 3 1v9z')+
    coin(17,6,4.4,cream)+line('m17 6-2-2')+coin(17,6,.6,clay)],
  ['tap-cask-stillage','Tap cask and stillage',
    face(wood,'m2 18 2-5 11-5 4 4-2 5-2-2-9 4-3 3z')+
    face(clay,'M3 12q-2-7 3-9l7-2q6-1 7 5 1 5-4 8l-6 3q-5 1-7-5z')+
    face(wood,'M2 10q0-4 4-5 5-1 6 4 1 5-3 7-5 1-7-6z')+
    line('m13 3 3 3 1 5M7 12v3H5v2')+face(green,'m1 19 7-2 4 1-2 3-6 1z')],
  ['spice-carousel','Six-bin spice carousel',
    face(wood,'m3 13 7-5 10 2 2 4-4 4-6 3-8-2z')+
    face(brass,'m3 13 8-5 8 2 3 3-9 6-8-2z')+face(clay,'m4 13 6-3 3 3-6 3z')+
    face(green,'m13 13 5-3 3 3-5 3z')+line('m12 13 1-7')+
    face(iron,'m10 6 2-3 3-1 2 3-3 3z')],
  ['ice-fish-slab','Fishmonger’s ice slab',
    face(iron,'m2 14 12-7 9 3-1 7-12 5-8-3z')+face('#bad3cf','m2 14 12-7 8 3-12 7z')+
    face(green,'M3 12q3-5 9-6l3 1-2 3-6 2-2-1-3 3z')+
    face(iron,'m9 14 3-3 4-1 3 1-1 2-5 2-1-1-3 3z')+line('m15 17 5-2m-4 5 4-2')],
  ['seal-lever','Merchant’s seal press',
    face(wood,'m3 18 11-4 6 2-1 4-10 2-6-2z')+
    face(green,'M4 18V9Q4 3 9 2l5 1q3 1 3 5v3l-4 1V8l-3-1-2 2 1 9z')+
    face(brass,'m12 11 5-1v4l-4 2z')+line('m14 7 5-5')+coin(20,2.3,1.5,clay)+coin(13,18,1.3,clay)],
  ['parcel-roller-bed','Parcel roller bed',
    face(green,'m1 12 12-8 9 3-1 7-12 6-6-2v-4z')+
    face(wood,'m2 11 11-6 8 3-12 8z')+line('m4 10 7 4m-4-6 7 4m-3-6 6 4M5 18l-1 4m14-8v5')+
    face(cream,'m5 8 5-4 4 2v4l-5 3-4-2z')+line('m8 6 4 2 2-1')],
  ['bonded-bale-cage','Bonded bale cage',
    face(wood,'m3 6 10-4 8 3v14l-10 3-8-3z')+face(cream,'m5 11 7-3 6 2v6l-7 3-6-3z')+
    line('m3 7 8 3 10-4M6 8v11m4-10v12m5-12v10m3-11v9')+
    face(brass,'m14 13 5-2v5l-5 1z')+line('m15 13v-2q0-3 2-2l1 2')]
]
export const countingHouseMarks=Object.fromEntries(rows.map(([id,name,art])=>[id,{name,group:'Commerce',art}]))

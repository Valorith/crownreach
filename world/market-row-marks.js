// Original 24-unit Crownreach market signs. Each foreground shape follows its own miniature.
const wood='#af7b54',sand='#eddbb4',sea='#5c8b83',clay='#bf7c59',gold='#d5a75d',ink='#53626a',leaf='#8c9b6b'
const shape=(fill,d)=>'<path fill="'+fill+'" d="'+d+'"/>'
const line=d=>shape('none',d)
const disc=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>'
const entries=[
  ['reed-parasol-teahouse','Reed parasol tea stall',
    shape(sand,'M1 10 10 3l3-1 10 5-2 3-8 3-10-1z')+line('m10 4-4 6m6-6 2 7m-4 2v6')+
    shape(wood,'m3 18 10-4 8 1 1 2-10 4-9-1z')+shape(sea,'m5 15 2-2 3 1 1 3-4 1-3-1z')],
  ['indigo-dyers-alcove','Indigo dyer’s alcove',
    shape(clay,'M2 19V9Q5 1 13 2q9-.3 9 7v9l-4 2V9q-3-6-8-2l-4 5v9z')+
    shape(sea,'m6 10 5-2v7l-5 3z')+shape('#777390','m12 8 4-2 1 7-4 2z')+
    shape(ink,'m12 18 8-2 2 1-2 4-5 1z')],
  ['ice-boot-fitter','Winter boot fitter',
    shape(sand,'M2 9Q1 3 7 2q6 0 6 6l-3 3-6 1z')+disc(7.8,7,2.4,wood)+
    shape(sea,'m2 20 1-9 5-2 5 4-2 6-4-2-2 4z')+
    shape(wood,'m12 10 6-2 1 7 3 1q2 4-4 4l-7-1 3-4z')+shape(sand,'m11 10 7-3 1 3-6 3z')],
  ['rush-mat-weaver','Rush mat weaver',
    shape(gold,'m1 7 5-5 4-1 5 4-7 4z')+disc(8,8.5,2.4,wood)+
    shape(leaf,'m2 16 2-5 6-3 3 4 2 1-2 3-5-2-1 4z')+
    shape(sand,'m3 19 11-7 8 2-10 8z')+line('m8 17 6 3m-2-6 6 3m1-4 3 1-2 3')],
  ['fish-auction-caller','Fish auction caller',
    shape(sea,'m9 9 2-4 3-1 3 4-4 2z')+disc(13.6,10.2,2.4,wood)+
    shape(clay,'m7 21 2-9-4-3 1-3 5 5 5-1 2 3 3-.5.5 3-5 1-1 4z')+
    shape('#99b7a1','m1 3 3 1q3-3 8-1-2 4-7 4L2 9z')+line('m6 6 2 5')],
  ['folding-scribe-desk','Letter writer’s folding desk',
    shape(sea,'m2 5 12-4 3 6-13 5z')+shape(wood,'m2 12 13-5 7 4-13 6-7-1z')+
    shape(sand,'m5 12 5-3 2 1 4-2 3 2-7 4-2-1-3 1z')+line('m5 16 9 5m-2-6-6 7m12-12 3-8')],
  ['market-barber-chair','Market barber’s chair',
    shape(clay,'m2 8 6-3 3 7 5-2 2 3-9 4-4-2z')+line('m8 17-2 5m3-5 5 4m1-6 4 2')+
    shape(gold,'m17 19 .6-11 2-.4L20 19z')+disc(18,5.5,3.8,'#a4c2bc')],
  ['treadle-grinder','Itinerant grinder’s wheel',
    shape(wood,'m1 21 5-15 4-.7 9 14-3 1-8-11-5 13z')+disc(10,11,7,ink)+disc(10,11,1.7,gold)+
    line('m10 11 4 3 3 4')+shape(wood,'m14 19 7-3 1 2-7 4z')+shape(sea,'m16 2 5-.5-1 4-3 2z')],
  ['twin-market-arcade','Twin market arcade',
    shape(wood,'m2 10 1-2 1 2 3-4 4 3 4-6 6 3v10l-3 2v-7l-2-3-3 3v9l-3 1v-7l-2-3-3 4v7l-3 1z')+
    shape(sea,'m1 10 5-6 4-1 3 2 4-4 5 3-2 3-4-2-3 4-4-2-5 5z')],
  ['flatbread-oven-cart','Flatbread oven cart',
    shape(wood,'m2 15 13-5 7 3-2 3-10 4-8-2z')+shape(clay,'M3 14q-1-6 4-9 7-3 9 5l-1 3-8 3z')+
    shape(ink,'m6 13q0-5 4-5 3 0 4 3l-6 3z')+shape(clay,'m4 7V2l3-1 1 5z')+
    disc(8,18,3.8,gold)+line('m8 16 .3 4m-2-1 3.8-2m7-1 2 4')]
]
export const marketRowMarks=Object.fromEntries(entries.map(([id,name,art])=>[id,{name,group:'Commerce',art}]))

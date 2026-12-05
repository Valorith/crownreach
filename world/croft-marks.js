// Original 24-unit silhouettes. The principal cavity, tool or crop matches the parcel model.
const clay='#c7845d',wood='#b68a61',straw='#e0bc79',cream='#efdcaf',sea='#73958b',leaf='#8d9c6d',dark='#626e70'
const shape=(fill,d)=>'<path fill="'+fill+'" d="'+d+'"/>'
const line=d=>shape('none',d)
const berry=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>'
const signs=[
  ['grist-hopper','Mill grist hopper',
    line('M5 21V9m13 10V8m-2 8 4 3')+
    shape(wood,'M2 5 12 2l10 3-7 10-4 1z')+shape(dark,'M3 5l9-2 8 2-8 3z')+
    shape(sea,'m6 10 6 2 6-2-1 2-5 2-5-2z')+shape(straw,'m10 15 5-1 4 4-5 3-5-4z')],
  ['peg-quern','Turning-peg quern',
    shape(wood,'m3 16 15-2 3 2-2 2-1 4h-2v-3l-8 1v2H5v-4z')+
    shape(dark,'M3 12q1-4 9-5 7-1 8 3v4q-1 4-9 4-7 1-8-3z')+
    shape(cream,'M3 12q1-5 8-6 7-1 9 4-4 6-12 5z')+berry(11,10,1.35,dark)+shape(wood,'m16 10-1-6 2-2 1 1v7z')],
  ['cowl-oast','Turning-cowl hop oast',
    shape(clay,'m5 12 13-1 1 9q-8 4-15 0z')+shape(wood,'M2 13 9 5l4-1 8 7-2 2-7 2z')+
    shape(cream,'M8 6 9 2l5-1 2 2-1 3-3 2z')+shape(dark,'m14 2 2 1-1 3-2 1z')+
    shape(dark,'M8 20v-4l3-1 1 6z')+line('M9 3 5 2')],
  ['flax-ripple','Flax rippling comb',
    shape(wood,'m2 14 15-4 5 3-14 5-5-1z')+line('M5 17v5m13-7v4')+
    shape(dark,'m10 12-1-7 2 5V4l2 6V3l2 6V2l2 8 1-5 1 6-6 3z')+
    shape(straw,'M1 9 4 7l9 6-2 2-7-3z')],
  ['saffron-bed','Saffron crocus bed',
    shape(wood,'M2 18q7-6 14-4l6 3-5 4-9 1z')+
    shape(leaf,'m6 18-3-7 5 3 2 3 3-8v9l6-5-3 6z')+
    shape('#aa89ad','M5 7q2-2 5 1l1-6q4 1 3 6l5-3q2 6-5 10h-3q-6-3-6-8z')+
    line('m11 12 1-4m1 4 2-4')],
  ['cranberry-boom','Floating cranberry boom',
    shape(sea,'M1 14 14 4l9 5-3 6-9 7-9-4z')+
    shape('#b26553','m5 14 4-5 3 1 3-3 3 2-1 4-6 4z')+
    berry(10,12,1.4,'#d98064')+berry(14,10,1.2,'#cd765c')+
    shape(straw,'m3 12 1-1 4 5 4 1 8-5 1 2-9 6-6-2z')],
  ['sap-yoke-maple','Maple sap buckets',
    shape(wood,'m4 21 3-8-1-8 2-2 2 6 6-7 2 1-5 9 1 8z')+
    shape(straw,'M2 7 4 3l3 1 1-3 4 3-3 4-4 2z')+
    shape(dark,'m9 13 1-3 4 1 1 3-2 1-2-1z')+
    shape('#a3bbb5','m7 14 8-1-1 7-5 1z')+shape('#94aaa8','m16 11 5-1-1 6-3 1z')],
  ['earth-root-cellar','Turf-bank root cellar',
    shape(leaf,'M1 17q2-10 9-12 8-3 12 8l-3 5-13 2z')+shape(clay,'m14 7 1-5 3-1v5z')+
    shape(dark,'M3 20v-8l5-4 6 2 2 3-1 7z')+shape(wood,'m6 19 1-6 3-2 3 1 1 7z')+
    line('m9 12 1 7m-3-4 6-1')+shape(cream,'m3 21 13-3 2 2-12 3z')],
  ['husk-braid','Hanging maize braids',
    shape(wood,'M2 4 20 2l2 2-2 2-1 15-2 1V6L5 8v13l-2-1z')+
    shape(straw,'m7 8 3-1 1 3-2 3 1 3-2 4-2-3 1-4-2-1z')+
    shape(clay,'m13 6 3 1-1 4 1 2-2 4-2-1 1-4-2-2z')+line('m7 12 2-1m3 0 2-1')],
  ['millet-pockets','Dryland millet pockets',
    shape(wood,'m1 16 12-8 10 4v3l-12 7-10-3z')+
    line('m4 15 10 4m-6-7 9 4m-1-7-11 9m15-7-10 9')+
    shape(leaf,'m6 15 1-6-2-2 1-1 3 2-1 7zm7 0V6l2-1v9z')+
    shape(straw,'M13 6q0-5 4-4l2 2-1 4-2-1V4z')],
  ['clay-seed-bank','Sealed seed-jar bank',
    shape(wood,'M3 9 19 7v12l-15 3z')+shape(dark,'m5 11 12-2v9l-12 2z')+
    shape(straw,'m1 9 4-5 13-2 5 4-4 3-16 3z')+
    shape(sea,'m6 14 1-2 2 1v2l1 1-1 3H6l-1-3z')+
    shape(clay,'m12 12 1-2 2 1v2l1 1-1 3-3 1-1-3z')],
  ['taro-ridge','Taro leaf ridge',
    shape(wood,'m2 19 9-5 10 1-5 6-9 1z')+line('m9 18 1-9m2 9 5-8')+
    shape(leaf,'M10 8 5 3 3 4l-1 4 6 7 3-4 5-8-2-2z')+
    shape(sea,'m15 10-1-5 6-2 3 1-1 6-7 5-3-3z')+line('M9 12 5 6m10 7 5-7')],
  ['cassava-grater','Cassava rasp and basin',
    line('M4 7v12m8-6v8')+shape(wood,'m3 6 7-4 10 13-7 5z')+
    shape(dark,'m6 7 4-2 7 10-4 3z')+line('m8 8 3-1m-1 4 3-2m0 5 3-2')+
    shape(clay,'m12 19 5-4 6 1q-2 8-9 6z')+
    shape(wood,'m2 10 2-2 5 3 1 3-2 1z')]
]
export const croftMarks=Object.fromEntries(signs.map(([id,name,art])=>[id,{name,group:'Farming',art}]))

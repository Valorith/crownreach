// Small carved profiles of the actual Fieldworks 10 pasture and orchard miniatures.
const wool='#eeddb5', wood='#b17b50', gold='#d5a65b', rust='#b86f52', pink='#cf947f', leaf='#799366', slate='#718280', grape='#85687d'
const shape=(ink,d)=>'<path fill="'+ink+'" d="'+d+'"/>'
const line=d=>shape('none',d)
const dot=(x,y,r,ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+ink+'"/>'
export const pastureMarks=Object.fromEntries([
  ['fell-ram','Fell wool ram',
    shape(wool,'M2 13q-2-5 3-7 3-4 7-2 6-1 7 4l2 5-4 2-1 6-3-1v-4H8l-2 5-3-1 1-5z')+
    shape(wood,'m15 10 4-4 4 4-1 4-5-1z')+shape(gold,'M18 11q-7 1-5-5 2-5 7-2 3 3-1 5l-2-1 1-2q-4 0 0 5z')],
  ['reedbed-sow','Reedbed sow and piglet',
    shape(pink,'M2 12q1-7 10-7l4 1 2-4 2 5 3 3-1 3-6 1-1 3h-3v-3l-5 1-2 2-2-1 1-4z')+
    shape('#e3af92','m4 18 2-2 5 1 2-2 1 3 2 1-2 2-3-1-1 2H8v-2l-3-1z')+line('m1 8 2 2m16-1 .4 .1')],
  ['bell-donkey','Long-ear bell donkey',
    shape(slate,'m3 11 6-3 5 2 2-4 1-5 2 1v4l2-4 1 1-1 6 2 2-1 3-4-1-2 3-1 5-2-1v-5H9l-2 6-3-1 1-8-3 5-1-1z')+
    shape(wool,'m18 10 4 1-1 3-4-1z')+shape(gold,'m16 13 2 1 .4 3-4-.4z')],
  ['fold-collie','Fold collie',
    shape(wood,'M2 12q4 1 6-3l6 1 2-6 2 2 2-3 1 5 2 2-2 2-3-1-1 3 2 4 2 1-1 2-4-1-2-5-4 1-3 5-3-1 4-7q-4 2-6 0z')+
    shape(wool,'m13 10 3-2 2 3-2 4-2-2z')+line('m2 12 3-1')],
  ['broody-hen','Broody nest hen',
    shape(gold,'M2 15q9-3 20-1-2 8-14 7-5 0-6-6z')+
    shape(rust,'m2 7 5 3q4-5 8-2 0-6 4-4l1 4 3 2-4 1q-3 7-10 7-7-1-7-11z')+
    line('m7 12 6 1-4 3')+dot(17.5,17,2.4,wool)],
  ['shearing-bench','Fleece shearing bench',
    shape(wood,'m2 12 12-5 8 4-12 6-1 5-3-1v-4l-4-1z')+
    shape(wool,'M3 13q-2-4 2-5 1-4 5-2 5-1 5 4l-5 4v4l-5-1z')+line('m15 10 5-6m-4 7 6-4')+dot(14.8,11.7,1.5,slate)],
  ['pasture-trough','Stone pasture trough',
    shape(slate,'m2 13 12-6 8 4-2 7-12 4-5-3z')+
    shape('#99b7a2','m5 13 9-4 5 2-10 4z')+
    shape(wood,'m3 12 1-9 2-1 5 2-1 2-4-1-1 7z')],
  ['windbreak-byre','Open windbreak byre',
    shape(wood,'m3 9 14-4 4 2v13l-3 1V11l-9 2-1 9-3-1v-8l-2 1z')+
    shape(leaf,'m1 8 14-6 8 4-2 5-13 4z')+shape(gold,'m10 18 4-3 4 1-2 3-6 2z')],
  ['goblet-vine','Goblet vineyard vine',
    shape(wood,'m6 21 3-4 1-4-4-4 2-1 4 3 4-4 1 1-4 6-1 4 4 2z')+
    shape(leaf,'M1 8q2-6 6-4l4 3q-1-6 5-5l-1 4q6-4 8 1l-5 4-5-1-5 2-3-2z')+
    shape(grape,'M2 10q2-2 4 0 3-2 4 1l-4 6-3-2zm13 2q1-4 4-2l2-1 1 3-4 5z')],
  ['grape-hod','Vintage grape hod',
    shape(gold,'m4 7 10-3 7 3-5 13-5 2-7-10z')+
    shape(grape,'M5 7q0-4 4-4 2-3 5-1 3-2 4 2l3 2-8 4z')+line('m7 11 5 9m6-12-5 12M4 9q-5 4-1 8l4 2')],
  ['orchard-tripod-ladder','Orchard tripod ladder',
    shape(wood,'m2 21 8-18 3-1 4 18-3 1-3-15-6 16z')+line('m8 10 4-1m-6 5 7-2m-8 6 9-3m-1-12 9 16')+
    shape(gold,'m15 13 7-2-1 6-5 1z')],
  ['grafting-bench','Rootstock grafting bench',
    shape(wood,'m2 15 12-5 8 2-1 3-2 1v4l-2 1-1-4-9 3-1 2-3-1v-5z')+
    shape(rust,'m4 11 5-2 1 4-4 2zm8-2 5-2v4l-4 2z')+
    line('M6 10 5 3m1 4 3-3m5 4 2-6m-2 4-3-2')],
  ['citrus-cloche','Sheltered dwarf citrus',
    shape(gold,'M4 16V7q4-7 15-5l2 3-1 12-3-1V6q-6-1-10 4v7z')+
    shape(rust,'m6 16 11-2-1 6-4 2-5-1z')+shape(leaf,'M3 13q0-4 4-4 0-5 5-4 4 1 3 4 6 0 4 4l-6 2-4-1-3 2z')+
    dot(6,12,1.8,'#dfa052')+dot(14,12,2,'#dfa052')],
  ['nut-windrower','Orchard nut gatherer',
    shape(wood,'m2 4 1-2 12 11-2 2z')+
    shape(slate,'M7 17q1-5 8-6t7 5q-1 5-8 6-7 0-7-5z')+
    line('m11 13 4 7m0-8 4 6m-7-7 0 3')+dot(11,18,1.8,gold)]
].map(([id,name,art])=>[id,{name,group:'Farming',art}]))

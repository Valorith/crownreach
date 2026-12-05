// Original marks for the Crownreach civic stores and common yards.
const pale='#ebd7ad',wood='#ab8056',clay='#c37e58',slate='#819091'
const sea='#518479',dark='#455f5a',leaf='#97aa69',brass='#d4a75e',mint='#a8bfaa'
const fill=(c,d)=>'<path fill="'+c+'" d="'+d+'"/>'
const line=d=>fill('none',d)
const rows=[
  ['brigade-pump-wagon','Brigade pump wagon',
    fill(clay,'m2 11 11-4 5 3v5L8 19l-6-3z')+
    fill(brass,'m4 10 1-5 2-1 2 2v3z')+line('m11 10 1-5M4 4l16 3m-4 7 7 4')+
    '<circle cx="8" cy="17" r="4.6" fill="none" stroke="#71533c" stroke-width="2.1"/>'+
    line('m4 18 8-2m-6-3 4 8m-2-4 2-4')],
  ['salvage-claim-cage','Salvage claim cage',
    fill(slate,'m2 11 14-5 6 3v9L9 23l-7-3z')+fill(sea,'m4 8 12-5 5 3v12l-12 4-5-3z')+
    fill(clay,'m8 14 5-2 3 2v4l-6 2-2-2z')+fill(mint,'m15 12 2-2 2 1v4l-3 1z')+
    fill(wood,'m1 7 14-6 7 3v3L8 13l-7-3z')+line('m4 10v9m4-7v8m4-10v8m4-10v9m4-11v10m-12 1 12-5')],
  ['tidebath-lowering-chair','Tidebath lowering chair',
    fill(slate,'m11 18 6-3 2 1v-2l2-1 2 2v4l-9 4-5-2z')+
    fill(wood,'m13 18 .3-10-9 2-1-3L18 3l1 13-3 2z')+line('m8 8 8 4M6 9l-3 6m4-6 4 5')+
    fill(sea,'m2 14 3 1v3l5-2v-3l2-1v6l-6 3-4-3z')],
  ['tern-reunion-post','Tern reunion post',
    fill(sea,'m7 11 4-2 1 10-4 2z')+fill(slate,'m4 20 6-2 4 2-6 3-5-1z')+
    fill(pale,'M1 5l6 3 4-2 5-4 3 1-5 5q-1 4-4 4L4 9 1 10l2-3z')+
    fill(slate,'m7 8-4-5 6 2 3 3-3 2z')+fill(clay,'m16 4 6 1-6 1z')+
    fill(wood,'m12 16 8-4 3 2-8 5-3-1z')+line('m14 18v3m7-6v3')],
  ['play-yard-rocking-dory','Play-yard rocking dory',
    fill(wood,'M1 17q7 7 21-2l-1 3q-12 9-20 2z')+line('m6 14 1 5m9-7v5')+
    fill(sea,'M1 10q8 4 21-5l-2 6q-4 6-14 6z')+
    fill(clay,'m6 10 5-3 4 2-5 4z')+line('m16 9-1-5m-2 1 6-2')],
  ['flood-refuge-platform','Flood refuge platform',
    line('m3 11v10m9-12v7m7-6v6m-15-2 4 5m6-6 2 3')+
    fill(wood,'m1 12 13-5 8 3-14 6z')+fill(brass,'m2 12V8l8-4v6z')+
    fill(leaf,'m1 7 9-6 6 2-9 7z')+
    fill(wood,'m11 15 5-2 6 5v2l-6 3z')+line('m12 16 5-2m-3 5 5-3m-3 5 4-2')],
  ['street-grit-grille','Street grit grille',
    fill(slate,'m1 19 7-14 8-4 7 3-1 10-4 3-3-8-9 12-4 1z')+
    fill(dark,'m8 14 6-8 5 3-6 9-8 3z')+line('m7 18 7-10m-4 9 6-8m-3 7 5-7')+
    fill(brass,'m10 10 4-6 3 1v3l-2 1V7l-3 4z')+
    fill(wood,'m5 19 9-4 2 1-9 5z')],
  ['palm-leaf-register-desk','Palm-leaf register desk',
    fill(wood,'m2 15 16-7 5 4v3L9 22l-7-3z')+fill(brass,'m3 12 11-5 3 1v5L6 17l-3-2z')+
    line('m7 11 3 3m1-5 3 3')+fill(pale,'m4 16 6-2 3 1-6 3z')+
    fill(sea,'m16 8 4-1 2 1-1 4-4 1z')+line('m18 8-1-5m2 4 1-6m0 6 3-4')],
  ['relief-quilt-frame','Relief quilt frame',
    line('M3 22 5 8m13 12 2-16m-2 9 3 7m-18-6 5 7')+
    fill(wood,'m2 8 17-6 4 9-17 7z')+fill(sea,'m4 9 14-5 3 7-14 5z')+
    fill(clay,'m5 9 4-2 2 3-5 2zm7 1 4-2 2 3-5 2z')+
    fill(pale,'m10 7 4-2 2 3-5 2zm-3 6 4-2 2 2-5 2z')+
    fill(brass,'m15 14 6-3-1 7-3 1z')],
  ['foot-treadle-washstand','Foot-treadle washstand',
    line('M2 20 3 6l14-4 2 15m-11-12 1 4m4-5v4m0 7 3 4')+
    fill(mint,'m6 9 2-2 4-1 2 2 1 1 3-1-1 3-3 1q-1 4-5 3-3-1-3-6z')+
    fill(sea,'m3 18 6-3 6 2-1 3-5 2-4-1z')+fill(wood,'m15 18 5-2 3 2-5 3z')]
]
export const watersideAssemblyMarks=Object.fromEntries(rows.map(([id,name,art])=>[id,{name,group:'Civic services',art}]))

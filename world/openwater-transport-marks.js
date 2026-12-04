// 24-unit inventory marks for the eight original transport hulls. The load or rig identifies each craft.
const ink={wood:'#b78961',deep:'#426764',copper:'#c68156',straw:'#e5c994',ice:'#d2e7df',iron:'#666f73',red:'#ba6552',brass:'#d5aa61',green:'#84986a'}
const face=(paint,d)=>'<path fill="'+(ink[paint]??paint)+'" d="'+d+'"/>'
const line=d=>face('none',d)
const dot=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+ink[fill]+'"/>'
export const transportMarks=Object.fromEntries([
  ['salt-sling-lighter','Salt-sling lighter',
    face('deep','M2 14q8 3 15 0l5-4-2 7-6 4-9-2z')+
    face('straw','m12 15 1-4 3-1 2 3-1 3z')+
    line('m4 14 3-9 4 9M6 5l11 1m-2 1v3')+face('brass','M2 4v7l4-2-1-2 2-1z')],
  ['horse-flat','Horse-deck landing flat',
    face('green','m2 16 15-1 4-2 1 3-4 4-14 1z')+face('straw','m17 16 4-2 2 2-5 3z')+
    face('copper','M4 11 6 8l6 1 2-5 1-2 1 3 3 2-1 2-3-1-1 5-1 3h-2v-3l-4-1-1 5-2-1z')+line('M2 17V9m0 3 9 2')],
  ['jar-runner','Clay-jar runner',
    face('iron','m1 15 13 1 8-5-2 7-7 4-9-2z')+
    face('copper','M4 10q1-2 3-2V6h3v2q3 2 2 5-1 4-4 4-4-1-4-7z')+
    face('copper','M12 10q0-3 2-4V4h3v2q4 2 3 5-1 4-4 4-3 0-4-5z')+line('m5 6 5-1m3-2h5')],
  ['timber-crib','Sweep-steered timber crib',
    face('wood','m2 15 13-9 7 4v4L9 21 2 19z')+line('m5 16 12-8m-8 9 11-7M7 10l9 6')+
    dot(4,17,1.7,'straw')+dot(7,19,1.7,'straw')+line('M8 12V8m7 2V6')+
    face('green','m5 7 7-4 6 2-7 4z')+line('m13 12 9-10')],
  ['ice-schooner','Twin-gaff ice schooner',
    face('deep','M2 17q8 3 14-1l7-8-2 9-7 5-9-2z')+
    face('ice','m12 14 1-10 5-2-1 12z')+face('straw','M3 15 5 8l5-2-1 10z')+
    face('ice','m18 13 1-7 3 4z')+line('M10 16 11 5m6 10 2-14')],
  ['wool-bawley','Corded-wool bawley',
    face('wood','M2 15q9 3 15 0l6-5-3 8-6 4-10-2z')+
    face('red','m15 12 1-8 4-3v9z')+
    face('straw','m2 11 6-1 2 2-1 5-6-1zm7 0 5-1 2 2-1 4-5 1z')+
    face('straw','m6 7 5-1 2 1-1 4-6 1z')+line('m6 11-1 5m7-4v4m-3-9-1 4')],
  ['lamp-oil-tanker','Copper lamp-oil tanker',
    face('iron','m1 15 17-1 5-4-2 7-6 4-11-2z')+
    face('copper','M3 11q0-3 4-3l10-2q4 0 3 4-1 4-5 5l-9 1q-4-1-3-5z')+
    line('m7 9 2 6m5-8 2 6')+face('brass','M6 8V5l4-1v3zm8-2V3l4-1v3z')],
  ['flower-bier','Crowned flower bier',
    face('deep','M1 15q7 3 15 1l7-5-2 7-7 4-9-2z')+
    face('red','m6 12 9-2 3 2v4l-11 1z')+face('green','m4 12 3-4 7-2 5 3-3 3-10 2z')+
    face('straw','m9 7 5-1 2 1-1 2-5 1z')+face('deep','m7 7 3-4 4-1 4 3-4 2z')+
    dot(12,2,1.2,'brass')+dot(3,14,1.6,'red')+dot(20,11,1.5,'straw')]
].map(([id,name,art])=>[id,{name,group:'Naval',art}]))

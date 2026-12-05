// Each guild mark follows the gesture of the local artisan or the silhouette of the workpiece.
const bone='#e9dbb8',wood='#b28658',clay='#c4815a',slate='#78878b',sea='#5a8b7e'
const dark='#4e5b56',brass='#d5a764',leaf='#94a775',skin='#b88562'
const fill=(c,d)=>'<path fill="'+c+'" d="'+d+'"/>'
const line=d=>fill('none',d)
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
const rows=[
  ['shell-button-borer','Shell-button borer',
    fill(wood,'m4 17 9-4 5 2v5l-9 3-6-3z')+fill(bone,'m5 16 8-3 3 2-6 4-5-1z')+
    line('M11 15V1L3 9m8-8 9 7')+fill(brass,'m2 8 16-3 3 2-17 4z')+
    fill(slate,'m7 13 7-2 2 1-1 2-7 2-2-1z')+dot(20,20,1.8,bone)],
  ['cork-float-netter','Cork-float netter',
    line('M2 15V4l16-3m0 10V1M3 5l6 7 8-9M5 5l6 5 4 2m-7-8 6 6m-8 4 8-10')+
    fill(brass,'m4 4 2-2 2 1-2 3zm7-2 2-1 2 1-2 2z')+
    fill(clay,'M2 19v-6l4-3 4 1 2 2 3-2 1 2-5 4-3-1-1 3z')+
    fill(skin,'m3 9 1-3 3-1 3 2-1 4-3 1z')+fill(slate,'m2 8 1-3 4-1 3 1 1 2-6 2z')+
    fill(dark,'m3 18 6-2 3 2-1 3-3 1-1-3-4 2z')],
  ['pewter-spoon-mould','Pewter spoon mould',
    fill(wood,'m1 16 11-5 9 3v5l-13 4-7-3z')+
    fill(slate,'m2 15-1-8 13-6 3 2 1 8 4 3-14 6z')+
    fill(dark,'M3 11q0-2 2-3l2 1 5-3 1 1-6 4-1 2-2 1zm4 5q0-2 3-3 3-1 3 1l5-2 1 1-6 3-3 2z')+
    line('m3 15 14-6')],
  ['wheelwright-dishing-bed','Wheelwright’s dishing bed',
    fill(wood,'m5 16 9-3 4 1-1 5-6 3-6-2z')+
    '<path d="M20 14q-3 5-10 5-7 0-8-4Q1 8 9 5t13 2l-2 2q-4-4-10-2-5 1-6 5t5 4q7 1 10-4z" fill="#bf9061"/>'+
    line('m5 9 12 5m-9-8 4 10m3-11-5 12m10-9-16 7')+dot(11,12,2.1,brass)+
    fill(wood,'m17 17 4-3 2-4 1 2-2 5-4 3z')],
  ['hide-scraping-beam','Hide-scraping beam',
    line('m4 15 1 6m9-10 2 7m2-9 3 5')+
    fill(wood,'m2 15 10-10 7-3 3 2-6 10-9 6-6-1z')+
    fill(bone,'m2 14 3-4 1-3 4 1 4-5 3 1 4-2-1 5 2 2-4 2-3 5-3-1-5 6-2-2-3 1z')+
    line('m7 9-1 2 7 4 2-1m-7-5 5 3')],
  ['lacquer-curing-cupboard','Lacquer curing cupboard',
    fill(wood,'m6 6 10-5 6 3v14l-12 5-4-2z')+fill(dark,'m8 7 11-4v13l-10 5z')+
    fill(clay,'m10 8 6-2-1 3-3 1zm1 8 6-2-1 3-4 1z')+
    fill(sea,'m11 12 6-2-1 3-4 1z')+line('m8 11 10-4m-9 8 9-4m-8 9 8-4')+
    fill(wood,'m1 5 5 1 1 14-6-2z')+line('m2 8 3 1m-3 2 3 1m-3 2 3 1')],
  ['parasol-rib-stringer','Parasol rib stringer',
    line('M11 5v15l-3 2 6-1m-3-16 5 4 5 5m-10-9 1 5 3 9m-4-14-2 8-3 6m6-6 4-4m-4 5 7-2')+
    fill(leaf,'M1 14q3-9 10-12 7 1 11 6l-6 1-5-4-5 9-1 3z')+
    line('m2 13 4-2 5-8m0 1 8 2')+fill(wood,'m8 21 6-2 3 2-5 2z')],
  ['calabash-engraver','Calabash engraver',
    fill(slate,'m2 16 5-4 6 4-1 5-4 2-1-4-5 1z')+fill(sea,'M2 13q0-6 3-7l5 2 1 4-3 3-5 2z')+
    fill(skin,'m4 6 1-4 3-1 4 2-1 4-3 1z')+fill(brass,'m2 4 3-3h5l3 2-3 2-5 1z')+
    fill(brass,'M11 16q0-4 4-5-2-3 1-4l3 1 1 3-1 2q5 3 2 7-3 4-8 1z')+
    line('m12 16 2 2 2-2 2 2 3-2m-13-3 6 3')],
  ['silk-reeling-basin','Silk reeling basin',
    fill(sea,'M1 17q1-5 7-6 5-1 8 2v5l-4 4-6 1-4-2z')+
    fill(bone,'m3 16 3-2 2 1-2 2zm5-2 3-2 2 1-1 2-3 1z')+
    line('m11 14 2-6M9 12V6l10-4 3 3v9m-8-3 7-3')+
    fill(wood,'m8 7 1-4 8-2 4 2 1 4-9 5z')+fill(bone,'m11 5 5-2 3 6-5 2z')+
    line('m9 8 5 5-5 2')],
  ['bead-winders-firepit','Glass bead-winder’s hearth',
    fill(clay,'M1 10q0-4 6-6 6-1 8 3v7q-2 5-7 5-5 0-6-3z')+
    fill(dark,'M3 9q1-4 6-4l4 2q-1 4-6 5z')+fill(clay,'m6 8 2-1 2 1-2 2z')+
    fill(wood,'m13 10 4-3 5 1 1 3-2 3-7 1-3-2z')+
    line('m2 20 15-5m-11 8 15-5')+dot(8,18,1.7,sea)+dot(12,17,1.5,bone)+dot(11,21,1.6,clay)+dot(16,19,1.6,sea)]
]
export const watersideGuildMarks=Object.fromEntries(rows.map(([id,name,art])=>[id,{name,group:'Crafting and industry',art}]))

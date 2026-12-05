// Original maker marks with enough separation between tool, workpiece and operator for a 24px stamp.
const linen='#ebd8ab', wood='#ad8053', clay='#be8059', slate='#6c7c83'
const sea='#54867c', dark='#475f58', ochre='#d4a557', reed='#92a373', skin='#b78360'
const fill=(c,d)=>'<path fill="'+c+'" d="'+d+'"/>'
const line=d=>fill('none',d)
const rows=[
  ['sail-seam-clamp','Sailmaker’s seam clamp',
    fill(wood,'m1 14 8-4 5 2-1 3-9 4-3-2z')+
    line('M2 17v5m8-7v3m4 3 5-2-2-12')+
    fill(dark,'m12 18 1-10 3-4 4-2 1 3-5 3-1 12z')+
    fill(linen,'m6 11 11-5-1 10-3 5-10-2q3-3 3-8z')+
    line('m10 12-1 2m0 1-1 2m4-8 5-2')],
  ['oarblade-shaving-hand','Oarblade shaver',
    fill(wood,'m1 16 14-6 6 2-1 2-15 6-4-2z')+line('m3 18v4m10-7v4')+
    fill(slate,'m3 12 4-2 3 4-1 5-3-1v-3l-3 1z')+fill(sea,'M3 8q0-3 4-3l3 2 1 3 4 1-1 2-6-1-2 2-4-1z')+
    fill(skin,'m4 5 1-3 4-1 2 3-2 4-4-1z')+fill(linen,'m3 4 1-3 5-1 3 2-2 2-5 1z')+
    fill(ochre,'m9 14 7-4 3-5 4-2v4l-4 5-9 4z')],
  ['block-sheave-lathe','Block-sheave pole lathe',
    fill(wood,'m1 16 15-6 6 2-1 3-15 6-5-2z')+line('M4 18v5m14-9v5M3 13V9l13-6 4 1 1 9')+
    fill(ochre,'m7 10 5-3 4 2 1 4-4 3-4 1-3-3z')+
    line('m9 10 2 3 1 3m1-8 2 4m-9 7 2-11-1-2m-3 17 6-2')],
  ['candle-dipping-yoke','Chandler’s dipping yoke',
    fill(slate,'M2 17q1-5 9-6 8-1 10 2v5q-5 5-13 4l-5-2z')+
    fill(ochre,'M4 16q4-4 12-3l2 1-3 3-8 2z')+
    line('M1 16 2 6l17-5 2 12m-12-8 1 3-5 2m5-2 6-2')+
    fill(linen,'m5 10 2-1v5l-2 1zm5-2 2-1v5l-2 1zm5-2 2-1v4l-2 2z')],
  ['papermakers-deckle-vat','Papermaker’s deckle vat',
    fill(wood,'m1 13 14-7 7 3v8L9 23l-7-3z')+fill(reed,'m3 13 12-5 5 2-12 6z')+
    fill(wood,'m3 14 5-10 13-3-5 11-11 5z')+fill(dark,'m6 13 3-8 10-2-4 8z')+
    line('m10 5-1 4m4-5-1 4m4-5-1 4')+
    fill(linen,'m6 12 3-3 3 1 3-2-1 3-9 4z')],
  ['resist-block-print-table','Resist block printer’s table',
    line('m3 13v8m15-10v7m-9-1v5')+fill(wood,'m1 10 13-6 9 5-1 3-13 7-8-4z')+
    fill(linen,'m2 10 11-5 5 3-12 6v4l-3-2z')+
    fill(ochre,'m4 10 2-2 2 1-2 2zm4-2 2-2 2 1-2 2zm0 4 2-2 2 1-2 1z')+
    fill(sea,'m2 12 4 2v5l-4-3z')+
    fill(clay,'m12 7 4-2 4 2v3l-5 2-3-2z')+fill(wood,'m14 6 1-3 2-1 2 2-1 2-2 1z')],
  ['bast-scutching-drum','Bast scutching drum',
    fill(wood,'m2 18 2-10 4-2 2 11-4 4z')+
    fill(ochre,'m4 10 10-6 5 1 2 4-1 4-10 5-5-2z')+
    fill(sea,'m14 5 3-2 4 2 2 4-2 4-4 2-3-3z')+
    line('m5 10 9-5m-7 8 7-4m-5 7 6-3m4-4 2 3 2-1')+
    fill(reed,'m2 19 4-6 6-2-4 5-4 4 2-5-3 6z')],
  ['basket-splint-braider','Basket splint braider',
    fill(slate,'m2 16 5-4 5 4-1 3-6 2-4-1z')+
    fill(clay,'M4 14q-1-6 3-8l4 1 1 5 4-1 1 2-6 3-2-1-2 2z')+
    fill(skin,'m5 5 2-3h4l2 2-1 4-4 1-3-2z')+fill(wood,'m4 5-1-2 4-3 5 1 1 2-4 1-2 2z')+
    fill(ochre,'M8 16q5 1 12-3l1 1-1 6-6 3-5-2z')+
    line('m9 18 9-3m-7 5 8-3m-9-1-2-3m4 3-1-5m4 4v-5m3 4 2-6m-1 6 3-4')]
]
export const watersideWorkshopMarks=Object.fromEntries(rows.map(([id,name,art])=>[id,{name,group:'Crafting and industry',art}]))

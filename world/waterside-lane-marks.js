// Original Crownreach housing marks. Each image singles out one architectural feature.
const linen='#e8cf9e', wood='#ac8055', clay='#c47e58', slate='#697982'
const teal='#56867b', dark='#4b5c56', leaf='#98a466', moss='#667e59', brass='#d3ac68', stone='#939d8b'
const fill=(c,d)=>'<path fill="'+c+'" d="'+d+'"/>'
const line=d=>fill('none',d)
const entries=[
  ['cooper-yard-lodging','Cooper’s yard lodging',
    fill(linen,'m2 11 12-6 6 4v10l-11 4-7-4z')+
    fill(moss,'m1 11 6-6 6-2 5 2 5 6-4 2-5-5-6 6z')+
    fill(linen,'m9 8 3-5 4 3v4l-7 2z')+line('m8 8 4-6 5 4')+
    fill(dark,'m7 14 8-3v8l-7 3z')+
    '<ellipse cx="11" cy="16" rx="3.1" ry="3.7" fill="none" stroke="#d9aa69" stroke-width="1.8"/>'+
    fill(wood,'m16 13 4-2 3 3-5 3z')],
  ['tide-arch-tenement','Tide-arch tenement',
    fill(linen,'M2 12 17 6l5 3v10l-4 2v-6q-2-4-4-1l-1 7-5 2-6-3z')+
    fill(clay,'m2 10 15-6 5 3v4L8 17l-6-3z')+
    fill(slate,'m1 11 4-6 11-4 7 5-15 7z')+
    line('m6 12 1 2m3-3v2m5-4v2m4-3v2m-8 11v-4q0-4 4-5')],
  ['lantern-top-lodgings','Lantern-top lodgings',
    fill(linen,'M5 11q5 3 13-2l1 10q-6 5-14 1z')+
    fill(teal,'m3 10 6-3 9-1 3 3-5 3-8 1z')+
    line('M6 9V6m6 4V5m6 3V4')+
    fill(teal,'m3 6 6-3 3-3 3 2 6 1-3 3-8 2z')+
    fill(wood,'m9 16 3-1v6l-3 1z')+line('m15 14 2-1')],
  ['oriel-merchant-home','Oriel merchant home',
    fill(clay,'m4 11 11-5 4 4v9l-9 4-6-3z')+
    fill(linen,'m2 8 12-5 7 4v7l-12 5-7-4z')+
    fill(clay,'m1 8 6-5 9-2 7 5-14 5z')+
    fill(wood,'m7 13 7-4 5 2v5l-7 4-5-2z')+fill(slate,'m6 13 4-4 5-2 5 3-9 5z')+
    fill(teal,'m12 15 4-2v3l-4 2z')],
  ['stair-entry-flat','Stair-entry flat',
    fill(clay,'m2 7 13-4 5 2v12L7 22l-5-3z')+fill(slate,'m1 7 2-3 14-3 4 3-14 5z')+
    fill(dark,'m5 13 3-1v7l-3 1zm9-6 3-1v5l-3 1z')+
    fill(wood,'m9 19 2-1v-2l3-1v-2l4-2V9l4-1v3l-3 2v3l-3 1v3l-6 3z')+
    line('m11 18 9-10m-8 9v-2m8-6V7')],
  ['bake-oven-close','Bake-oven close',
    fill(wood,'m1 14 13-5 6 4v7l-12 3-7-4z')+
    fill(clay,'M2 15Q1 6 8 4l1-3 3 1v2q5 0 7 7l-7 5-5 2z')+
    fill(dark,'m6 16 1-5q2-3 4-1l2 3-1 2-4 2z')+
    fill(moss,'m13 12 7-3 3 3-7 3z')+line('m17 15v6m4-7v5')],
  ['boot-scrape-threshold','Boot-scrape threshold',
    fill(slate,'m1 18 15-6 7 3-1 4-13 4-8-3z')+line('M3 17V5l15-4m0 13V2')+
    fill(wood,'m5 5 3-1v6l3 1v2l-6 1zm6-2 3-1v5l3 1v2l-6 2z')+
    fill(dark,'m8 18 10-4v2l-10 4z')+line('m9 19v2m8-5v2')],
  ['raft-court-dwelling','Raft-court dwelling',
    fill(brass,'m1 15 12-6 10 5v4l-13 5-9-4z')+line('m4 17 7 4m-3-5 7 3m-3-5 6 3')+
    fill(linen,'m3 10 9-5 6 4v5l-10 4-5-3z')+
    fill(leaf,'M2 11q0-6 6-8l6-2q5 1 6 8l-11 5z')+fill(dark,'m10 13 3-1v4l-3 1z')+
    line('m18 17v-3l4-1v3')],
  ['bamboo-screen-duplex','Bamboo-screen duplex',
    fill(linen,'m2 8 16-4 4 3v11l-15 5-5-4z')+fill(moss,'m1 3 8 5 13-7 1 5-14 8-8-6z')+
    fill(brass,'m3 13 5 2v6l-5-2zm12 0 6-4v7l-6 4z')+
    line('m5 15v4m12-6v4m-6-3v4')],
  ['fig-crutch-tree-lodge','Fig-crutch tree lodge',
    fill(wood,'m1 22 5-5 2-7-3-5 3-2 4 6 5-6 2 2-6 10-2 6 4 1-5 1-3-2z')+
    fill(moss,'M1 8Q1 3 5 3q1-3 6-1l1 4-5 3z')+fill(leaf,'M13 3q6-5 10 1l-1 4-7 1-3-3z')+
    fill(linen,'m7 11 9-3 4 3v5l-9 4-4-3z')+fill(moss,'m6 12 5-5 6-2 5 5-11 4z')+
    line('m8 16-4 6m6-5-4 6m1-4 2 1')],
  ['two-hearth-cook-court','Two-hearth cook court',
    fill(slate,'m1 17 13-6 8 4v5L9 23l-8-3z')+
    fill(clay,'m1 11 4-5V3l2-1v4l4 4-4 3zM11 9l4-5V2l3-1v3l4 3-6 4z')+
    fill(dark,'M3 15q4-3 7-1l-1 4-4 1zm10-2q3-3 6-1l-1 3-3 1z')+
    line('M2 16V9m18 8V8')],
  ['matmakers-roof-yard','Matmakers’ roof yard',
    fill(linen,'m2 10 14-5 6 3v10L8 23l-6-3z')+fill(wood,'m1 10 14-6 8 3v3L8 16z')+
    fill(brass,'m4 10 9-4 3 1-8 5zm8 1 6-3 3 1-6 4z')+line('M3 8V5l12-4v4m2 15 4-9m-2 10 4-10m-4 6 2 1')+
    fill(dark,'m6 16 3-1v6l-3 1z')],
  ['sling-cradle-nook','Sling-cradle nook',
    fill(slate,'m1 20 7-3 6 2-1 2-7 2z')+line('m6 19 1-14 11 2m-11-1L3 9m0 1 3 5m12-7-2 5')+
    fill(linen,'m1 8 9-6 13 3-4 4L9 7l-5 4z')+
    fill(teal,'M4 13q5 5 14-2l-1 5q-4 4-8 3-3-1-5-6z')+
    fill(linen,'m7 15 3-1 3 1-2 2z')],
  ['stairwell-pot-garden','Stairwell pot garden',
    fill(stone,'m1 14 5-2v3l5-2v3l5-2v2l6-2v4L9 23l-8-3z')+
    fill(clay,'m2 10 6-2 1 3-1 3-4 2z')+fill(brass,'m10 12 5-2 1 3-4 3z')+
    fill(teal,'m16 13 5-2 1 3-4 3z')+fill(leaf,'M5 10Q2 9 2 6l3 1 1-6 3 2-2 6zm7 2-2-5 3 1 2-4 1 3-2 4zm6 0-1-4 2 1 2-3 1 3z')]
]
export const watersideLaneMarks=Object.fromEntries(entries.map(([id,name,art])=>[id,{name,group:'Housing',art}]))

// Crownreach receiving-yard marks. Deliberately simplified versions of the physical equipment.
const wood='#ae8054',clay='#c7815d',brass='#d5ad66',cream='#eddeba',teal='#608b80',iron='#647477'
const fill=(c,d)=>'<path fill="'+c+'" d="'+d+'"/>'
const line=d=>fill('none',d)
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
const entries=[
  ['quay-bid-fan','Galehaven bid fan',
    fill(clay,'M11 14 2 10l-1-3 4 1 7 6-6-9 1-3 3 2 3 10-1-11 2-2 2 3-2 10 5-9 3-1v3l-8 8 8-4 1 2-2 2-8 2z')+
    fill(teal,'m8 15 9-2v3l-3 1 1 3 4 1v1H6v-2l4-1 1-3z')],
  ['lot-number-drum','Receiving lot drum',
    fill(wood,'m2 18 14-4 6 2v4l-13 3-7-2z')+fill(teal,'m4 18-1-8 3-1 1 8zm12-3V6l3-1v10z')+
    fill(brass,'m5 9 3-5 8-2 3 3v5l-3 3-8 2-3-2z')+fill(cream,'m6 9 9-3v5l-8 3z')+line('m9 9 1 2m1-3 2 2m6-2 2 1v3h2')],
  ['invoice-pigeonholes','Invoice pigeonholes',
    fill(wood,'m2 9 15-6 5 3-1 12-14 4-5-4z')+fill(teal,'m4 10 13-5 2 2-1 6-11 5z')+
    fill(cream,'m6 12-1-6 4-1 2 6zm7-2-1-6 5-2 1 6z')+line('m5 15 14-5M8 12l2 8m3-9 2 7')],
  ['cleft-tally-bundle','Cleft receipt tallies',
    fill(wood,'m2 19 13-5 7 3-1 3-13 3-6-2z')+line('M9 17V5l9-3')+
    fill(cream,'m4 6 3-1 1 13-3 2zm5-2 3-1 2 11-3 3zm6-1 3-1 2 9-2 3z')+
    line('m5 12 2-1m4-2 2-1m4-2 2-1')],
  ['assay-streak-case','Assayer’s touchstone case',
    fill(wood,'m2 13 2-9 12-3 3 2-1 8 4 3-1 4-13 4-6-4z')+
    fill(teal,'m5 6 10-3 1 1-1 6-10 3z')+line('m7 10 6-4m-6 4 7-2')+
    fill(iron,'m5 15 10-3 4 2-1 2-10 3z')+fill(brass,'m8 15 3-1 3 2-2 1z')],
  ['egg-candling-lamp','Egg candling lamp',
    fill(teal,'m5 20 1-4 3-2-2-4 1-5 3-2h4l2 3-1 5-2 2 1 3 3 1v3l-9 2z')+
    fill(iron,'m9 4 1-3 5 1 1 2z')+fill(brass,'m11 12 4-5 5 3-4 6z')+
    fill(cream,'M15 9q1-5 4-5 4 1 2 5-2 4-5 3z')+line('M7 8q-5-3-4 2 0 3 4 3')],
  ['fleece-staple-rule','Fleece staple gauge',
    fill(wood,'m1 15 16-9 6 2-1 6L6 22l-5-3z')+fill(cream,'m2 15 15-8 4 2-15 9z')+
    fill(teal,'m3 13 2-2 2 4-2 1z')+fill(brass,'m15 6 2-1 2 6-3 2z')+
    fill('#f1e6c8','M5 13q0-4 3-3 0-3 4-3l4-1-3 4-5 4z')+line('m9 17 1 1m3-3 1 1')],
  ['sack-mouth-collar','Packing sack collar',
    line('m4 21 2-13m10-1 4 13m-8-14 1 12')+fill(cream,'m6 7 11-2-1 7 1 4-3 3-6 1-3-3 2-6z')+
    fill(teal,'M4 7q0-5 8-5 7-1 7 3t-8 5q-6 1-7-3z')+fill(iron,'M7 6q1-2 6-2h3l1 2-6 2z')+
    line('m7 11 2 2m6-3-1 3')],
  ['crate-skid-tongs','Skid lifting tongs',
    fill(wood,'m2 14 10-4 8 3v7l-9 3-9-4z')+line('m3 15 8 3 8-4m-8 4v4')+
    line('m3 18-1-4 12-9m5 11 1-3L7 7l4-4 4 2')+dot(11,3,1.5,brass)+dot(11,10,1.3,teal)],
  ['grain-proof-sieve','Grain proof sieve',
    fill(wood,'m2 8 7-5 13 9v3l-7 5-12-9z')+fill(brass,'m4 8 5-3 11 8-5 4z')+
    line('m7 9 5-2m-2 4 5-2m-2 5 5-2M6 7l9 7m-6-8 9 7m-14-2v9m12-2v4')+
    fill(cream,'m5 17 5-2 5 3-5 3z')],
  ['carpet-saddle-rack','Carpet saddle rack',
    line('m2 21 5-15 4 15m3-3 3-16 5 16')+fill(clay,'m7 5 5-1-2 14-6 2z')+
    fill(teal,'m13 4 5-2-1 13-6 2z')+line('m5 15 5-2m2 0 4-2m-11 8-1 3m3-4-1 3m8-6v3')],
  ['jar-divider-crate','Partitioned bottle crate',
    fill(wood,'m2 11 12-6 8 3v11l-11 4-9-4z')+fill(cream,'m3 11 11-5 7 3-11 5z')+
    line('m5 10 8 3m-4-5 8 3m0-4-10 5')+
    fill(teal,'m4 9 1-2V4l2-1v3l2 1v3l-4 1z')+fill(clay,'m12 8 1-3V2l2-1v3l2 2-1 3-3 1z')],
  ['pay-window-shuttle','Pay-window shuttle',
    fill(wood,'m2 20 1-15 15-3 3 2v14l-3 1V6L6 8v11l-2 2z')+
    line('m8 7v7m4-8v7m4-8v7M5 12l13-3')+
    fill(brass,'m4 17 11-4 7 3-1 3-11 4-7-3z')+fill(teal,'m7 17 8-2 4 1-8 4z')]
]
export const receivingMarks=Object.fromEntries(entries.map(([id,name,art])=>[id,{name,group:'Commerce',art}]))

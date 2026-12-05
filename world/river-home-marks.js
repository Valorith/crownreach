// Crownreach original household marks; outlines resolve to the same major forms as the parcel art.
const wood='#ae8056', linen='#e3cfa3', copper='#bc7757', sea='#52847c'
const stone='#8e9b92', slate='#677783', palm='#90a163', shade='#556f55', shadow='#4b5958'
const fill=(ink,d)=>'<path fill="'+ink+'" d="'+d+'"/>'
const line=d=>fill('none',d)
const entries=[
  ['bedroll-windbreak','Bedroll windbreak',
    fill(stone,'m1 13 1-5 4-3 5-2 7 1 4 3 1 4-3 2-2-5-5-1-6 2-2 5-3 2z')+
    line('m5 6 1 4m5-6 1 3m5-3-1 3m4 0-2 2')+
    fill(sea,'m6 14 7-5 7 6-6 6-9-4z')+
    fill(linen,'m6 12 6-4 3 2-7 5-3-1z')],
  ['keel-roof-bothy','Keel-roof bothy',
    fill(wood,'m4 10 12-2 4 2v8l-10 4-6-3z')+
    fill(sea,'M1 10q4 0 7-5 4-3 9-3l6-1-1 6-3 5-9 3-7-1z')+
    line('M4 11q6-2 10-6l7-2M8 13q4-4 8-5l5-3')+
    fill(shadow,'m10 17 3-1v4l-3 1z')],
  ['catslide-saltbox','Catslide saltbox',
    fill(linen,'m2 11 8-6 11 8v5l-13 4-6-3z')+
    fill(copper,'m1 11 5-5 6-3 11 9-5 3-9-8-5 6z')+
    fill(wood,'m5 8-1-5 3-1 2 1v4L7 9z')+
    fill(sea,'m7 15 3-1v6l-3 1z')+fill(shadow,'m14 15 3-1v3l-3 1z')],
  ['netters-bunk-row','Netters’ bunk row',
    fill(linen,'m1 13 17-7 5 2v10L5 23l-4-2z')+
    fill(slate,'m1 13 3-6 4 3 3-6 4 3 3-6 5 5-3 3-2-2-3 6-4-3-3 6-4-2-2 2z')+
    fill(wood,'m4 17 3-1v5l-3 1zm7-3 3-1v5l-3 1zm7-4 3-1v6l-3 1z')],
  ['pulley-clothes-green','Pulley clothes green',
    line('M2 21V4m19 13V2M1 6q8 4 20-2')+
    fill(linen,'m4 7 7 1-1 8-6 1z')+
    fill(copper,'m13 7 6-1-1 7-5 1z')+
    fill(wood,'m14 18 6-2 3 1-1 4-6 1z')+line('m15 18 6 1')],
  ['palm-bend-bivouac','Palm-bend bivouac',
    fill(shade,'m2 17 4-7 9-5 7 5v6l-3 1v-5l-6 1-7 6z')+
    fill(palm,'M1 18q1-7 6-12 4-4 9-4l7 5-1 3-8 1-7 5-3 4z')+
    line('M4 13q6-7 13-8m-7 4 3 2')+
    fill(linen,'m9 17 8-3 4 2-8 5-5-2z')],
  ['floodstep-stilt-home','Floodstep stilt home',
    line('m5 14-.2 7m12-9v6m-9-4 5 4')+
    fill(linen,'m4 10 9-5 6 2v7l-10 4-5-2z')+
    fill(palm,'m1 11 6-8 8-2 7 6-4 3-5-4-5 7z')+
    fill(shadow,'m10 12 3-1v4l-3 2z')+
    fill(wood,'m10 17 5-2 4 5-5 3z')+line('m12 18 3-1m-2 3 3-1')],
  ['raised-mat-longhouse','Raised-mat longhouse',
    fill(wood,'m2 13 14-7 6 3v8L7 23l-5-3z')+
    fill(linen,'m3 12 17-6 2 3-14 7z')+
    fill(shade,'M1 5q4 5 11 1 7-2 9-5l1 8 1 2-15 7-6-4 2-2z')+
    line('M4 9q9 2 16-5m-9 12v4m6-7v4')+
    fill(linen,'m12 15 3-1v3l-3 1z')],
  ['sisters-gallery','Sisters’ gallery',
    fill(sea,'m1 9 6-4 4 2v12l-6 3-4-2z')+
    fill(wood,'m1 9 4-7 3-1 5 6-4 3-3-3-3 4z')+
    fill(copper,'m15 13 5-3 3 2v7l-5 3-3-2z')+
    fill(wood,'m14 12 3-6 3-1 4 5-3 3-3-3-2 4z')+
    fill(linen,'m9 15 7-3v2l-7 4z')+line('m9 13 6-2m-4 2v2m3-3v2')],
  ['rainchain-wash-court','Rainchain wash court',
    line('m5 19-.4-12 10-3m1 3 2 2-2 2 2 2')+
    fill(palm,'M1 7q1-5 6-5 7-1 14 3l-3 2q-6 4-14 2z')+
    line('m4 6 13-1')+fill(sea,'m10 15 7-3 6 2-1 6-5 3-6-3z')+
    fill(shadow,'m11 15 6-2 5 1-5 3z')+fill(stone,'m1 18 5-2 4 2v3l-6 2-3-2z')]
]
export const riverHomeMarks=Object.fromEntries(entries.map(([id,name,art])=>[id,{name,group:'Housing',art}]))

// Original civic-service marks. The bell, books, slates, stretcher and spouts match the parcel art.
const pale='#e8d6ac', wood='#ae8257', clay='#bd805a', bronze='#cf9e5c'
const sea='#57867c', deep='#395f59', slate='#75828a', mint='#a6bd9e', leaf='#91a767'
const fill=(c,d)=>'<path fill="'+c+'" d="'+d+'"/>'
const line=d=>fill('none',d)
const rows=[
  ['towpath-call-bell','Towpath call bell',
    fill(wood,'m3 8 3-1 1 13-3 2zm14-3 3-1 1 13-3 2z')+
    fill(bronze,'M7 16q3-3 2-7 0-3 3-4 3 0 4 4l1 3 2 1v2l-10 4-2-1z')+
    fill(wood,'m12 17 2-1 1 2-2 2-2-1z')+
    fill(sea,'m1 8 5-5 11-2 6 4-17 6z')+line('m5 7 12-3m-7 4 9-3')],
  ['breakwater-rescue-locker','Breakwater rescue locker',
    fill(sea,'m4 10 10-5 5 2v12l-9 4-6-3z')+
    fill(slate,'m2 10 5-5 10-3 5 4-12 5z')+line('m3 20-1-9L1 6l2-2 1 4m16 7 1-8 1-5')+
    '<ellipse cx="12" cy="14" rx="4" ry="4.5" fill="none" stroke="#e9cfa3" stroke-width="2.6"/>'+
    line('m9 12 1 1m4 2 1 1')],
  ['lamplighters-depot','Lamplighters’ depot',
    fill(pale,'m6 10 11-6 5 3v10l-11 5-5-3z')+fill(clay,'m5 10 4-6 8-3 6 5-13 6z')+
    fill(mint,'m9 15 3-2 1 1v3l-3 1zm6-3 3-2 1 1v3l-3 1z')+
    line('M1 22 6 3m-2 19L9 3M2 18l3 1m-2-5 3 1m-2-5 3 1m-2-5 3 1')],
  ['quayside-reading-room','Quayside reading room',
    fill(clay,'m2 10 3-1V7l3-1V4l3-1V1l3 1v2l3-1 1 3 4 1v10l-13 5-7-4z')+
    fill(deep,'m7 11 9-4v6l-9 4z')+line('m11 10v4m-4 0 8-4')+
    fill(pale,'m5 16 4-1 3 1 3-3 4-1 2 4-8 5-6-1z')+line('m12 16 1 4')],
  ['harbour-hearing-lodge','Harbour hearing lodge',
    fill(wood,'m1 14 1-5 4-4 7-3 7 1 3 4-2 3-2-3-5-1-7 3-3 5 1 5-3 1z')+
    fill(sea,'m1 12V9l4-4 7-4 7 1 4 4-2 2-3-3-5-1-6 3-3 4v3z')+
    line('m3 12 1 6 4 3m10-15 1 6m-13-3 1 5m2-7 1 5')+
    fill(pale,'m8 16 6-3 4 2-5 3z')+line('m12 18v4m-1 0 4-1')],
  ['reed-slate-school','Reed-slate school',
    line('M2 19V9m12 6V4m7 13V8')+
    fill(leaf,'m1 8 12-6 10 2-2 3-12 5z')+
    fill(deep,'m4 11 9-4v7l-9 4z')+
    '<path d="m6 12 .3 2m2-3 .3 2m2-3 .3 2" fill="none" stroke="#ecd9aa" stroke-width="1.2"/>'+
    fill(wood,'m9 17 7-3 3 1-7 4zm4 3 7-4 3 1-7 5z')],
  ['canebrake-aid-post','Canebrake aid post',
    fill(mint,'m2 10 12-5 6 2v8l-13 5-5-2z')+
    fill(pale,'m1 9 5-5 6 1 4-4 7 4-6 5-4-2-5 4z')+
    line('M3 11v10m17-12v9m-12-3v6m2 0 8-4')+
    fill('#eedfba','m5 17 10-5 5 2-11 5z')+line('m5 18-2 2m15-5 3-2m-10 5v3')],
  ['spring-spout-kiosk','Spring-spout kiosk',
    line('M1 17Q2 5 8 3 16-1 20 8l2 7')+
    fill(slate,'M2 17q2-4 10-5 8-2 10 2v5q-4 3-11 4-8 1-9-6z')+
    fill(sea,'M5 16q5-4 12-3l2 2q-4 3-11 3z')+
    fill(bronze,'m6 14-1-8 3-1v2l4 3-2 1-2-1v4zm8-3-1-5 3-1v2l4 2-2 2-2-1v2z')],
  ['screened-privy-block','Screened privy block',
    fill(pale,'m2 11 13-6 7 3v11l-14 4-6-3z')+fill(leaf,'m1 10 14-6 8 3-15 6z')+
    fill(clay,'m6 9-1-7 2-1 2 2v5zm9-4V2l3-1 1 2-1 2z')+
    fill(wood,'m14 13 5-2v7l-5 2z')+fill(bronze,'m2 14 7 1 4-2v7l-5 3-6-2z')+
    line('m4 16v4m3-4v5')],
  ['ward-letter-dovecote','Ward letter dovecote',
    fill(clay,'M5 20q5-3 3-7L6 9l2-5 8-2 4 3-1 6-3 3q-2 5 2 5l1 2-10 2-5-1z')+
    fill(leaf,'m4 8 5-5 3-3 4 1 6 5-12 5z')+
    fill(deep,'m8 12 3-1v2l-3 1zm6-2 3-1v2l-3 1zm-2 4 3-1v2l-3 1z')+
    fill(pale,'m13 19 6-3 4 2-6 3z')+line('m16 21v2m6-5v3')]
]
export const watersideCivicMarks=Object.fromEntries(rows.map(([id,name,art])=>[id,{name,group:'Civic services',art}]))

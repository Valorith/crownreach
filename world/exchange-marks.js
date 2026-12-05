// Original 24-unit enamel signs for Crownreach exchange venues and buyers.
const wood='#a56f4d',shell='#e8c6af',linen='#eadbb5',cool='#648c89',dark='#536772',clay='#be7958',gold='#d8ab59',green='#849b68',ice='#a6bec6'
const path=(c,d)=>'<path fill="'+c+'" d="'+d+'"/>'
const line=d=>path('none',d)
const dot=(c,x,y,r)=>'<circle fill="'+c+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>'
const entries=[
  ['shell-button-buyer','Shell-button buyer',
    path(cool,'m12 22 1-8 3-4 4 .5 2 4-.5 5-4-.2-2 2.7z')+dot(wood,17.7,8.9,2.5)+path(dark,'m14 7 1-3 3-.8 2.7 1.6.6 2-4 .8z')+
    path(shell,'M3 15Q0 12 2 8l3-2 2-1 4 .3 3 2.7.7 3L9 19l-3 1z')+line('m5 8 2 6m3-7-1 6')+dot(linen,8.1,15.7,1.6)],
  ['upland-wool-stapler','Upland wool stapler',
    path(gold,'m13 7 2-4 4-.5 1 2.5 3 1-.5 1.1-7 1.5z')+dot(wood,17.8,10,2.6)+path(clay,'m13 11 5 1 3-1 1 7-2 1-1 3-4-1-1-5z')+
    path(linen,'M2 10Q2 6 6 7q2-5 6-2 4-1 5 3l-1 6-3 1q0 5-3 5l-2-1-2 2-3-2z')+line('M4.8 10q2-2 3 0m2-2q2-2 3 0m-7 6q2-2 3 0')],
  ['wax-comb-factor','Wax-comb factor',
    path(gold,'m2.5 7 2-4 3.8-1 4 1 1.8 2.4 1.8 1.4L5 9z')+path(dark,'m4.5 8 8-1v6l-2.7 2-4.4-1z')+line('m5 12 7-1')+path(linen,'m2 21 1.6-6 4-2 5 2 2 6z')+
    path(gold,'m12 21-1-7 3-4 5-1.5 3.3 3-1.5 7.5z')+line('m12 15 3-2 2 1 2-2 2 1m-5 1 1 3-2 2m2-2 4 .4')],
  ['sapling-commissioner','Sapling commissioner',
    path(gold,'m2 8 3.4-4 3-.5 4 3-1 1-6 1z')+dot(wood,7.5,10.1,2.5)+path(green,'m1 20 1-5 4-3 4 .8 2.6 2.8-2 2.6-3-1.5-2.3 3z')+
    path(wood,'m12 19 1.8-4 3.8-1 3.5 2.8-.3 3.8-5.2 1.6z')+line('m16 15 .4-8 1-4m-1.1 7-2-2m2-1 2-3')+
    path(green,'M16 10q-5 .4-4.8-4 4.4-.1 4.8 4zm1-4q-.7-4.4 4-4.2.1 3.6-4 4.2z')],
  ['crescent-bid-steps','Crescent bidding steps',
    path(clay,'M2 8Q9 1 17 3q5 1 5.5 5v7l-4.2 3.4-1.8-1.4-1.8 2-2-1.2-2.6 2L7 19l-3 2-2-1z')+
    path(linen,'M2 8Q10 1 18 4q5 2 4.5 5.2L20 12q0-5-5-5Q8 7 4 12l-2-1z')+
    path(gold,'M4.5 12Q10 5 16 7.4q4.6 1.7 4 5.5l-2.2 2.6Q18 11 14.7 11q-5-1-8.6 4.5z')+
    path(linen,'M7 15.2q4.2-5.4 8-3.2 2.7 1 2.6 4l-2.3 2q.2-2.7-2.4-3-2.8-.5-4.8 2.7z')],
  ['drovers-parley-ring','Drovers’ parley ring',
    line('M20 15q-9 6-17 0v-4q5-7 17-4l1 2M4 12q6-7 15-3.7M3 15q9 4 14 .5')+
    path(wood,'m2 10 2-.9v6.7l-1.8.9zm6-4 1.7-.6v5L8 11zm8.2 9 1.8-.7v5l-2 .7z')+
    path(gold,'m18 9-1.6-5.8 2.5 1 1 2.1 1.3-4 1.4-.4-.5 7.2-2.1 1.3v3l-2 1z')],
  ['shade-sail-bourse','Shade-sail bourse',
    path(clay,'m2 10 2-3 2 11-2 2zm7.6 5.2 2.8-1.4.8 7.4-2.5 1zm9.8-6.4 1.8-2 1 8-2.2 2z')+
    path(linen,'M2 5q7.6 3.2 19 .6l-9 11z')+path(gold,'m2 5 12 6.4-2 5.2z')+
    path(wood,'m5 17 3.2-2.1 2 .7-3.2 2.8-2 .1zm10.4-.9 3-2.2 2.1.7-3.5 2.9-1.8-.1z')],
  ['trumpet-rostrum','Speaking-trumpet rostrum',
    path(wood,'m1 19 6-3v-2l5-2v-2l6-2 4 2v4L9 22z')+line('m3 18 6 2 12-6M8 15l6 2m-1.8-5 5.8 2')+
    path(dark,'m14 11-.3-5.6 1.6-.5.6 5.5z')+path(gold,'m15.8 7-5.2 1.2-5.3 2.2-3.4-.8-.8-5.4 2.5-2.8 5.8 3.2L15 5z')+
    path(wood,'M3.9 3.2q2.6 2.7 1.1 5.6-2.1-1.3-1.1-5.6z')],
  ['descending-bid-clock','Descending bid clock',
    path(cool,'m7 22 .7-12 2.1-.9L9 19l7-1 .2-9 2-.7.4 12z')+dot(cool,11.8,7.6,6.5)+dot(linen,11.8,7.6,5.1)+
    path(clay,'m10.1 9.4 1-2.7 4.5-2.5-2.9 4.6z')+line('m12.2 14.2.9 2.7')+dot(gold,13.6,17.2,1.55)+path(wood,'m5 21 10-2.5 5 1-1.6 2-10.6 1z')],
  ['caravan-carpet-exchange','Caravan carpet exchange',
    path(clay,'m1 15 12-8 10 4-11 10z')+line('m3.7 17-.7 2m4.3-.4-.8 2.1m4.1-.7-.7 2m5.8-11 3 1.4')+
    path(cool,'m3 12 1.4-5.5 1.9 1.8 3.5-1 2.5 2.3-1.1 3.8-2 .2-.6-1.8-3 .9-.6 1.4z')+
    path(gold,'m11 16 1.8-4.8 2.3 1.4 3.3-1.1 2 2.6-1 3.1-2.2.8-.4-1.5-3 .8-.9 1.7z')],
  ['runner-bourse','Winter runners’ bourse',
    path(dark,'M1 18q2.2 2 5 .9L20 13l2-2 .4 2.6-2.7 2.1L6.5 22Q2 23 1 18z')+
    path(wood,'m2 15 14.2-7.4 2.7 1.7-15 7.5zm5 2.8 13-6.9 2.2 1.6L9 19.7z')+
    path(cool,'m15.4 8.2-.9-4.3 3.1-1 4.6 3 .2 4.2-3 .8z')+
    path(dark,'m7.2 12 6-1.8 2.2 1.2-1 3.4-3.7.8z')+dot(clay,10.9,11.9,1.2)],
  ['orchard-tryst-tree','Orchard tryst tree',
    path(wood,'m8 21 2-8-4-3 1.4-1.4 3.5 2 .7-3h2l-.5 3.8 4.3-3 1 1.3-5 4.4-.2 5.8z')+
    path(green,'M2 9Q.5 4 6 4 8 .8 12 2.3q4.3-2.7 6.9 1.3 4.5.3 4 4.6-2.5 4-8.3 1.2-3.5 2.2-6 .3Q4 11.7 2 9z')+
    path(clay,'m5 9 2-.3-1 5.8-1.8.7z')+path(linen,'m18.2 10 1.7-.5-.5 4.5-1.7 1z')+line('m4 19 4 2 8-1.3 3-2.5')],
  ['lot-sandglass','Lot sandglass',
    path(ice,'m6 5 12-.7q1.1 3.9-4.1 7.4l-.1 1.6q5.3 2.7 4.6 6.3l-12.4.6q-.4-3.8 4.5-7.3l-.2-1.1Q5.3 8.9 6 5z')+
    path(gold,'m8 7.5 8-.6-4 4.6zm-.5 11.6 4.6-3.4 4.6 2.8z')+
    line('m3.9 5.3.5 15m15.9-16 .3 15')+path(wood,'m2 3.5 14.7-2.2 4.4 1.4.1 2L6 6.6 2 5.4zm.9 16 14.4-2 4.9 1.7-.3 2.1-14.4 1.7-4.6-1.5z')]
]
export const exchangeMarks=Object.fromEntries(entries.map(([id,name,art])=>[id,{name,group:'Commerce',art}]))

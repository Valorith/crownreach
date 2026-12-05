// Marks follow the same side profiles as the parcel models. Keep silhouettes open at 24 px.
const wood='#b58457',slate='#71838a',teal='#54847e',reed='#e1bf7c',rain='#819866',rust='#bf7554',ice='#ccded6'
const shape=(fill,d)=>'<path fill="'+fill+'" d="'+d+'"/>'
const stroke=d=>shape('none',d)
const entries=[
  ['bale-howdah-elephant','Bale-howdah elephant',
    shape(slate,'M2 13q0-6 5-7l3 1q7-3 11 1l1 4-1 8h-3l-.5-6-5 1-.5 5H9l-1-7-2-1-1 4q-1 4-4 1l1-2q1 2 2-3z')+
    shape(reed,'m10 5 1-3h6l2 2v4l-9 1z')+stroke('m9 10 1-3m8 .5 2-3M5 8q4-2 3 3')],
  ['parasol-wheelbarrow','Monsoon parcel barrow',
    shape(rust,'M2 9q1-5 8-7l8 5 2 2-7-1-4 2-4-1z')+stroke('m10 4 2 11m-9 3 18-4')+
    shape(teal,'m4 13 12-2 2 4-13 3z')+shape(wood,'M10 17q0-2 3-2 3 0 3 3t-3 4q-4 0-3-5z')],
  ['portage-yoke-team','Canoe portage team',
    shape(reed,'m1 8 3-4q8-5 16 0l3 4-5 .5q-6-2-12 0z')+
    shape(teal,'m4 12 2-3 3 1 .5 2-1.5 2 2 4-2 3-2-4-1 5-3-.5 2-7z')+
    shape(rust,'m14 12 2-3 3 1v3l-1 1 3 5-2 2-3-4-1 5-3-1 3-7z')+stroke('m8 13 2-6m8 6 2-5')],
  ['yoked-marsh-buffalo','Marsh buffalo team',
    shape(wood,'m2 11 1-6 2 3 4 1 2-2 1-4 2 4-2 5-2 1-1 5-4-1-1-4z')+
    shape(slate,'m10 14 1-5 2-5 1 5 5 1 2-3 1-4 1 5-2 6-2 1-.5 4-5 1-2-5z')+
    stroke('m2 11 9 1 1 2 10-.5m-10 .5 4 8')+shape(reed,'m4 12 5 .5-.5 2-4-.5z')],
  ['corduroy-mat-reel','Corduroy mat reel',
    shape(wood,'m11 6 6-3q5-1 6 5l-.5 3-6 4-6-3z')+
    shape(reed,'M10 7q4-4 7 0t-1 7l-5 1-7 6-3-3 9-6z')+
    stroke('m12 9 1.5-1 1.5 2-1 2-2 .5m5-5 4-2m-3 6 4-2M7 14l4 3m-7 0 4 2')],
  ['folding-ladder-guide','Folding ladder guide',
    shape(wood,'m10 21 4-18 3-1 6 18-3 1-4-14-3 15z')+
    stroke('m13 8 5-.5M12.5 12l6.5-.5M12 16l8-1')+
    shape(rust,'m1 12 3-3 4 1 2 3 2-1v2l-4 2v4l-2 2-2-4-2 4-2-1 3-7z')+shape(reed,'m1 8 3-4 3 1 2 3-5 1z')],
  ['wagon-axle-jack','Wagon axle jack',
    shape(wood,'m2 21 1-3 2-1 1-9 4-1 2 10 3 1v3z')+
    shape(teal,'M4 3 6 2l1 2 3-.5 1-2 2 1-1 4-7 1z')+stroke('m8 6 .5 4m-3 2 6-.5m-3 2 13-5 1 1-13 6')+
    shape(reed,'m16 20 5-4 1 4z')],
  ['antler-pannier-deer','Pannier reindeer',
    stroke('m6 8-3-5 2 1-1-3m2 6 4-4-1-2m-.5 4 4-1')+
    shape(wood,'m1 9 4-2 3 1 2 3 9-1 3 2-1 8-2 1-1-7-6 2-4 5-2-1 3-7-2-3-4 1z')+
    shape(teal,'m11 10 6-.5 1 2-1 4-5 1-2-4z')],
  ['ice-sail-freighter','Freight ice yacht',
    shape(ice,'M7 2 22 14l-15 1z')+shape(teal,'m8 9 8 2.7 3 2-11 .5z')+
    stroke('M7 2v16m-5 1 17-3m-16 3 1 3 5-1m4-3 3 3 6-1')+shape(rust,'m15 16 5-1 1 3-5 1z')],
  ['hide-pole-travois','Hide pole travois',
    stroke('m2 5 18 15m-16-17 9 19m-8-14 4 .5')+
    shape(rust,'m9 10 3-.5 8 7-6 3-4-5z')+
    shape(reed,'m10 12 2-2 4 1 1 3-3 2-3-1z')+stroke('m12 10 3 5M4 8l-2 6')],
  ['drift-door-depot','Drift-door depot',
    shape(ice,'M1 20q2-10 7-12 8-5 14 9l1 4z')+
    shape(slate,'m5 20 .5-6 3-4 6-.5 3 4V20z')+
    shape(teal,'m8 20 .5-5.5 2-2h3l2 2.5v5z')+stroke('M3 13V3l5 1-5 3m17 7V2l3 2-3 2')],
  ['ice-haul-windlass','Ice haul windlass',
    shape(wood,'m2 20 9-14 2 1 7 12-2 1-6-10-7 11z')+
    shape(reed,'m6 9 8-5 4 2 1 4-8 6-4-2z')+
    stroke('m7.5 8 4 2 1.5 4m0-9 3 2 1.5 4M17 5l3-2 2 2m-12 7-8 6m1 3 18-2')],
  ['blizzard-handline-guide','Blizzard handline guide',
    stroke('M2 21V4m19 15V3M2 9q10 5 19-1')+
    shape(reed,'m1 5 1-3 2 1 1 3zm18-1 2-3 2 2-.5 2z')+
    shape(teal,'m8 15 2-4 3-1 4 5-2 2v4l-2 1-2-5-1 4-3 1z')+
    shape(ice,'M9 9q-1-4 2-5 3 0 4 3l-1 3-3 1z')+stroke('m9 14-4-3')]
]
export const wetRoadMarks=Object.fromEntries(entries.map(([id,name,art])=>[id,{name,art,group:'Overland Logistics'}]))

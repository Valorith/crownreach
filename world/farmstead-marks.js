// Original 24-unit carved signs. Each foreground profile follows the corresponding model.
const clay='#c78358',leaf='#849967',cream='#ebd7a0',straw='#d4ad62',water='#799b94',wood='#af8058'
const path=(fill,d)=>'<path fill="'+fill+'" d="'+d+'"/>'
const line=d=>path('none',d)
const disc=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>'
const entries=[
  ['threshing-ring','Stone threshing ring',path(straw,'M2 14q2-6 11-6t9 6q-1 6-10 7T2 14z')+line('m5 14 5 2m-3-6 6 3m6-9-5 9 5 2')],
  ['winnowing-team','Winnowing crew',disc(6,6,2.6,straw)+disc(18,5,2.6,cream)+path(water,'m2 11 5-2 3 4 5-1 2-4 5 2-1 11-5-1-1-5-5 1-2 6-6-1z')+path(straw,'m4 12 8 2 8-4-2 6-7 3-7-3z')],
  ['grain-sidecart','Mill grain dray',path(cream,'m6 10 1-5 3-2 3 2-1 5 3-5 3 1 1 6z')+path(wood,'m2 9 15 2-2 6-10-1z')+line('m15 15 7-2')+disc(8,17,4,straw)+line('m7 15 2 4m-3-2h4')],
  ['bean-tripod','Climbing bean tripod',line('m4 21 8-18 8 18m-8-18 1 18')+path(leaf,'M6 16q-6-8 2-5l2 2q0-9 6-6 0 5-5 7 7-4 7 1-3 6-9 2z')],
  ['step-paddy','Stepped rice beds',path(wood,'m2 15 9-7 10 2v4l-4 2v3l-6 3-9-2z')+path(water,'m3 15 9-6 8 2-6 4-4 3z')+line('m7 14-1-5m2 4 2-6m4 3 1-5m1 5 3-4m-9 12 8-4')],
  ['thaw-frame','Snowmelt cold frame',path('#a8c2be','m3 12 2-8 15-2-2 9z')+line('m8 11 2-7m4 6 2-7')+path(wood,'m3 14 14-2 4-1v7l-16 4z')+path(leaf,'m7 14-1-4 4 1 1 3 3-5 3 1-2 4z')],
  ['croft-pear','Croft pear tree',path(wood,'m7 21 3-9 3-1 1 10z')+path(leaf,'M4 14Q0 9 6 8q-1-6 5-5 4-4 7 2 6 0 3 6 1 5-5 5l-5-3q-3 4-7 1z')+path(straw,'m14 10 2-2 1 3q3 3 0 5-5 0-3-6z')],
  ['sickle-reaper','Terrace reaper',disc(8,7,3,straw)+path(leaf,'m3 21 2-10 4-2 5 4-1 3-4-2 2 7z')+path(cream,'m13 16 4-5q5-2 1-8 7 3 4 9l-7 6z')],
  ['crook-herder','High croft herder',line('M16 22V6q0-5 4-4 4 2 0 5')+disc(8,7,3,water)+path(clay,'m2 20 3-9 4-2 4 4 3-1 1 3-5 2-2-3 1 7z')],
  ['yoked-ox','Ochre yoke ox',path(clay,'m3 10 6-3 7 1 2-3 4 2-1 6-4 1-1 6-3 1-1-6-4 1-1 5-3-1v-6z')+path(cream,'m15 8-1-5 4 3 3-2 1-2v6l-4 2z')+line('m13 7-1 7')],
  ['crag-goat','Crag milk goat',path(cream,'m2 11 3 2 5-3 4 1 1-5 4-1 3 4-2 3-1 4-2-2-2 1-2 7-2-1v-5l-4 1-3 5-1-2 2-6z')+path(straw,'m16 7 1-3q-3-3-5 0 1-6 6-3l2 5z')],
  ['paddy-geese','Paddy goose and gosling',path(cream,'M2 14q5 3 8 0l1-7q0-5 5-4l3 3 3 1-5 2-1 6q-1 5-7 5-5 0-7-6z')+path(straw,'M15 19q3 0 3-3 1-3 4 0l1 1-2 3q-3 4-6-1z')],
  ['staddle-bin','Raised grain bin',path(wood,'m5 10 14-1-1 9-3 1v3l-2-1v-2l-5-1-1 3-2-1z')+path(straw,'M2 11 10 3l4-1 8 7-2 3-10 2z')+line('m10 17v-3h4v3')],
  ['dasher-churn','Butter dasher',path(wood,'m5 11 11-1 3 10q-6 4-15 0z')+line('m5 15 12-1m-7-3 1-8M7 4l9-1')],
  ['screw-fruitpress','Orchard screw press',path(wood,'M3 20V5l17-2v17h-3V7L6 8v12z')+path(clay,'m6 14 11-1-1 6-8 1z')+line('m12 4-1 10m-3-3 7-2m-6 4 6-2')],
  ['crossbuck-manger','Crossbuck fodder rack',path(straw,'m3 12 3-7 2 3 3-6 2 4 5-3 2 8-8 4z')+path(wood,'m2 11 18-2 2 3-6 3 4 5-3 1-4-5-6 6-2-1 5-7-7 1z')],
  ['wattle-foldgate','Wattle fold gate',path(wood,'m2 4 3-1 1 4 12-1V3l3-1v19h-3v-5L6 18v4H3z')+line('m6 14 12-6M8 7l1 8m4-9 1 6')],
  ['field-coat','Crowkeeper coat',path(straw,'m7 7 2-4 5-1 2 4 3 1-5 2-6 1-4-1z')+path(water,'m2 11 7-2 4 1 8-3 1 4-6 2 1 5-8 2-1-6-5 1z')+line('m12 19 1 4')],
  ['stilt-duckhouse','Floodplain duck house',path(wood,'m4 11 14-1-1 8-3 1v3l-2-1-1-3-5-1v3H4z')+path(leaf,'m2 11 6-8 7-1 7 7-5 3-7-5-4 6z')+path(cream,'m8 14 4-1 5 8-5 1z')],
]
export const farmsteadMarks=Object.fromEntries(entries.map(([id,name,art])=>[id,{name,group:'Farming',art}]))

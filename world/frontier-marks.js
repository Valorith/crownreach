// Original 24-unit cuts. Each keeps a large negative space or the working edge.
const hues={wood:'#b18458',sea:'#64968d',brass:'#dbaf5b',cloth:'#e8d7a5',clay:'#c17c58',ice:'#9fc2cc',leaf:'#90a777',slate:'#818e96'}
const path=(color,d)=>'<path fill="'+color+'" d="'+d+'"/>'
const stamp=(color,body,accent,detail,line)=>path(hues[color],body)+path(hues[accent],detail)+(line?path('none',line):'')
export const frontierMarks=Object.fromEntries([
 ['harbour-diopter','Harbour diopter',stamp('wood','m5 22 4-11h5l6 10-3 1-5-8-4 8z','brass','M5 8a7 7 0 1 1 14 0A7 7 0 1 1 5 8zm3 0a4 4 0 1 0 8 0 4 4 0 1 0-8 0z','m5 15 13-4')],
 ['tide-chart-drafter','Tide chart drafter',stamp('sea','m2 7 2-4h5l2 4-2 2 2 4-3 8H3l1-8-2-2z','cloth','m10 12 10-4 3 4-10 5z','m13 16-1 5m8-8 1 6')],
 ['parley-fly','Parley fly',stamp('sea','m1 10 10-7 12 5-4 4-9-4-6 5z','wood','M4 11h2v10H4zm14 0h2v10h-2zM7 16h4v3H7zm6-2h3v3h-3z')],
 ['leadline-field-case','Leadline field case',stamp('wood','M2 5l16-3 3 7-2 3 3 2-2 6-16 2-3-7 3-3z','cloth','m4 13 6-2 3 2-1 3-7 1-2-2zm11 0 2-5 3 5-2 3z','m6 14 3-1m-5 6 13-2')],
 ['horizon-armillary','Horizon armillary',stamp('wood','m4 22 3-10 3 1-1 5h7l-1-5 3-1 3 10z','brass','M3 9a9 8 0 1 1 18 0A9 8 0 1 1 3 9zm3 0a6 5 0 1 0 12 0A6 5 0 1 0 6 9z','M13 3q-7 6-2 12m-6-5 13-5')],
 ['shadow-fan-dial','Shadow fan dial',stamp('cloth','M2 14q4-5 13-5l7 4v4q-8 7-19 3z','clay','m5 14 12-12v13z','m6 18 1-2m4 3v-2m5 1-1-2')],
 ['wadi-flash-mirror','Wadi flash mirror',stamp('wood','m3 22 6-13h4l8 12-3 1-6-9-1 8-3 1 1-8-3 8z','ice','m6 3 9-2 4 5-3 6-6 1-5-5z','m8 8 5-5')],
 ['guest-water-carpet','Guest water carpet',stamp('clay','m1 14 13-5 9 6-12 7-9-3z','sea','m8 6 2-2 5-1 1 3-2 2 3 3-1 4-4 2-5-3 1-4 2-2z','m3 16 7 3m8-5 2 1')],
 ['shale-ledge-bivouac','Shale ledge bivouac',stamp('clay','m1 18 2-10 4-5 5 1-1 9-5 6z','cloth','m8 7 5-2 9 10-6 3z','m15 17-7-6-2 8m14-3v4')],
 ['window-cairn','Window cairn',stamp('clay','m2 19 2-4 4-2 1-4 9 1 2 5 2 3-1 3H3z','cloth','m6 3 12-1 1 3-1 6-3-1V6h-4v5l-4 1z','m6 16 10-1')],
 ['canopy-listening-hide','Canopy listening hide',stamp('leaf','m2 8 5-5 5 2 5-3 5 5-1 4-18 2z','wood','m4 12 16-2v10l-4 1v-6l-8 1v5H4z','m6 8 3-2m4 1 3-2')],
 ['botanist-field-press','Botanist field press',stamp('wood','M2 21V4l19-1v17l-3 1V7L6 8v12z','cloth','m5 16 12-3 3 3-13 4z','m8 12 6-1m-3-7 1 9m5 2 4-5')],
 ['river-knot-chart','River knot chart',stamp('wood','M2 4l19-2v19l-3 1V6L6 7v14H3z','sea','m4 13 5-5 4 4 4-5 4 3-1 3-3-2-4 5-4-4-4 5z')],
 ['rainfly-hammock','Rainfly hammock',stamp('leaf','m1 6 14-4 8 5-12 3z','sea','M2 10q10 10 20-2-3 11-9 12Q6 20 2 10z','m2 5 1 15m18-14 1 12')],
 ['shell-token-envoy','Shell-token envoy',stamp('clay','m7 7 3-4 6 1 1 4-3 2 4 8-2 4-8-1-2-4 3-6z','cloth','m2 4 2-1 2 17-3 1zm3 3 4-1 1 3-4 2zm1 5 3-1 1 3-3 1z')],
 ['crescent-snow-bivvy','Crescent snow bivvy',stamp('ice','m2 9 4-5 9-2 6 3 1 6-4 2-1-5-9 2-2 5-4 1z','slate','m6 16 10-5 5 4-11 7-5-3z','m2 11 5-3m6-4 1 4')],
 ['ice-core-cradle','Ice-core cradle',stamp('wood','m3 13 3-1 3 5 7-3 1-5 3-1v11l-4 2v-4l-7 3v2l-4-1z','ice','m1 10 15-7 3 2-15 8zm4 4 15-7 3 2-15 8z')],
 ['polar-sky-fan','Polar sky fan',stamp('slate','m6 21 4-6 3-1 4 6-2 1-3-2-3 3z','sea','M1 15Q3-1 14 3q7 2 9 10l-4 2q-2-8-7-9-6 0-7 10z','m4 15 8 1 8-3m-8 3L9 6m3 10 5-9')],
 ['paired-fog-pennons','Paired fog pennons',stamp('clay','M2 2h3l11 3-6 3 3 3-8-1v11H2z','brass','M19 9h3v13h-3v-6l-7 1 3-4-4-1z')],
 ['snow-profile-trench','Snow profile trench',stamp('ice','M1 8l10-6 10 3v9l-10 6-10-4z','wood','m7 21 7-13 2 1-7 13zm6 0 7-13 2 1-7 13z','m12 14 5 1m-7 2 5 1M2 12l6 2')],
].map(([id,name,art])=>[id,{name,group:'Frontiers',art}]))

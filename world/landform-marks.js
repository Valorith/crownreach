// Cut-paper profiles of the corresponding parcel models, drawn on a 24-unit grid.
const entries=[
 ['kingshollow-saddle','Kingshollow saddle','m1 20 2-9 3-7 4-1 1 7-1 9zm13-1 1-6 3-5 3 1 2 11z','m3 13 3-7 3-1-2 7zm13 1 3-4 2 1-2 3z'],
 ['chalk-eye','Chalk eye','M1 20Q3 3 12 3q9 0 11 17h-6q-1-10-5-10t-5 10z','m3 14 4-8 5-2 6 2 2 4-7-3-5 2z'],
 ['organ-headland','Organ headland','m2 18 1-8 4-1V6l4-1 1-3 5 1v4l4 1 1 11-11 3z','M4 11h3v8H4zm5-4h2v12H9zm5-3h2v13h-2zm5 6h2v7h-2z'],
 ['shingle-crook','Shingle crook','M2 5q15-4 20 5 4 9-7 11-7 0-9-5 8 6 12-1Q20 9 2 9z','m3 5 8 1 6 2-8-1-6 1z'],
 ['intertidal-bench','Intertidal bench','m1 11 10-6 12 1-3 4-9 2-6 3zm2 7 9-4 10-1-3 4-12 4z','m4 10 7-4 9 1-8 2zm6 7 10-3-3 2z'],
 ['wind-table','Wind table','m2 5 7-2 11 1 3 4-3 3-5 1-1 5 6 3-2 2H4l1-3 5-3-1-5-6-1z','m3 6 7-2 9 1 2 2-11 2-6-1z'],
 ['crescent-slipface','Crescent slipface','M1 19Q4 7 11 5q6-2 12 14-7-7-11-6-5 0-11 6z','M3 17q4-9 9-11l-2 5z'],
 ['amber-slot','Amber slot','m1 18 2-12 7-3 1 6-4 5 2 5-7 3zm11 4 1-7-2-3 5-7 5-2 2 13z','m3 9 6-4-1 4-5 4zm11 6 4-6 3-2-1 5z'],
 ['fluted-badlands','Fluted badlands','m1 18 4-10 2 4 3-8 2 5 4-7 1 8 3-3 3 11-11 4z','m4 17 2-6 1 4zm5 1 2-10 1 6zm6-2 1-10 1 7z'],
 ['desert-rose','Desert rose','m2 17 6-1-5-8 6 2 1-8 4 6 5-5-1 8 5-1-3 6-8 6z','m7 16 5-4-1-5 4 5-2 6zm8 1 5-5-3 6z'],
 ['buttress-islet','Buttress islet','m2 20 6-7 2-10 6-1-1 12 7 6-8-2-3 4-3-3z','m5 18 6-6 1-7 1 9-2 5z'],
 ['oxbow-mudscroll','Oxbow mudscroll','M2 18Q-1 5 10 3q10-2 12 8 2 10-9 10l-2-4q8 0 7-6-1-5-7-4-8 2-5 11z','M3 14Q2 5 11 4q7-1 9 5-5-5-11-2zm4 1q1-5 6-5l2 2-4 3z'],
 ['karst-needles','Karst needles','m1 21 3-14 2-4 3 1 2 14 3-10 3-2 2 8 2-1 2 7z','m5 6 2-2 2 3-3 3zm10 3 2-2 1 3-3 2z'],
 ['banded-cutbank','Banded cutbank','m2 6 15-2 5 4-2 10-13 4-5-4z','m3 8 12-2 6 2-13 4zm1 6 5 2 11-4-1 3-11 4-4-2z'],
 ['braided-gravel-bars','Braided gravel bars','m1 17 4-10 4-3-2 8zm6 5 3-9 4-5 2-6 2 6-3 7zm9-1 2-8 5-5-2 8z','m4 14 3-7-1 5zm6 5 4-8-2 6z'],
 ['windlip-cornice','Windlip cornice','M2 20 4 8l5-5 8 1 4 5-2 3-8-1-3 9z','m5 9 7-5 7 1 3 4-9-1-4 3z'],
 ['blue-serac','Blue serac','m1 19 1-11 4-2 3 10-2-13 5-1 1 16 3-11 5-2-2 12 4-2-1 5-13 2z','m2 9 3-2 2 5zm6-5 3-1 1 5zm9 4 3-2-2 5z'],
 ['cirque-amphitheatre','Cirque amphitheatre','M1 17 3 8l6-5 7 1 5 4 1 9-4-3-3-6-5-1-5 4-2 8z','m3 12 2-4 5-4 6 1 4 4-5-2-6 1z'],
 ['perched-erratic','Perched erratic','m1 20 3-5 5-2-2-5 4-5 8 1 3 5-4 5-4 1 5 5z','M8 8l4-4 6 1 2 3-7 2zm-3 9 4-2 4 2-6 1z'],
 ['ribbon-glacier','Ribbon glacier','M2 21q7-5 5-9Q3 6 14 2l7 2q-9 4-6 8 4 6-6 10z','M5 20q8-6 4-10 1-4 7-6-5 4-4 7 4 4-7 9z']
]
const palettes=[['#869488','#e5dab6'],['#c88d61','#f4d5a5'],['#808b67','#c1c79a'],['#8faebc','#e6f0ea']]
export const landformMarks=Object.fromEntries(entries.map(([id,name,outline,detail],i)=>{
  const [base,light]=palettes[Math.floor(i/5)]
  return [id,{name,group:'Terrain and landmarks',art:`<path fill="${base}" d="${outline}"/><path stroke-width=".8" fill="${light}" d="${detail}"/>`}]
}))

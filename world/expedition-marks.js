// Original 24-unit cuts matched to the working profile of each parcel model.
const pigments={timber:'#ae8256',ochre:'#d9ab62',paper:'#ebddb6',water:'#76a69c',stone:'#939d9f',reed:'#94a775',ice:'#b2cdd2',earth:'#ba7958'}
const cut=(ink,path)=>'<path fill="'+(pigments[ink]??'none')+'" d="'+path+'"/>'
const entries=[
 ['coast-mapping-wheel','Coast mapping wheel','water','M2 15a7 7 0 1 1 14 0 7 7 0 1 1-14 0zm3 0a4 4 0 1 0 8 0 4 4 0 1 0-8 0z','timber','m8 15 11-13 3 2-2 2-1-1-9 12z','m6 12 6 6m-7-2 7-2'],
 ['sealed-letter-tree','Sealed letter tree','timber','m5 22 5-3V8h3v7l5-4 1 2-6 5v1l5 3z','paper','m2 9 3-3 6 5-3 4zm12-5 3-2 5 6-4 3zm-5 0 3-3 4 4-3 3z','m4 9 3 2m11-6 2 2'],
 ['headland-observation-chair','Headland observation chair','water','M5 3h12v6l3 2-2 3H7l-4-3 2-2z','timber','m6 14 3 1-3 7H3zm8 0h3l4 8h-3z','m8 17 9-1m-10 4 11-1'],
 ['folding-quadrant','Folding quadrant','ochre','M2 4h20l-1 5q-3 10-17 11z','stone','M4 5h2v10l2 2-3 3-2-3 2-2z','m9 16 1 2m3-5 2 2m2-5 2 1'],
 ['parley-circle','Parley circle','stone','m2 10 3-4 4 1-1 4-4 2zm9-7 6-1 2 3-5 3-4-2zm7 8 4-2 1 5-4 2zm-6 7 5-2 3 3-6 3zm-10-3 5-1 3 4-5 2z','ochre','m9 11 5-1 2 2-2 3-5-1z'],
 ['sealed-chart-quiver','Sealed chart quiver','water','M2 9l5-2 4 12-5 3zm6-6 5-2 4 15-5 3zm8 3 5-1 2 12-5 2z','timber','m2 8 5-2 2 2-6 3zm6-5 6-2 1 3-6 2zm8 3 6-2 1 3-6 2z','m5 15 4-1m2-4 4-1m4 4 3-1'],
 ['flotsam-drift-study','Flotsam drift study','timber','m1 16 17-5 5 4-17 6-4-2zm4 4 2 1v2H5zm13-3 2-1v4h-2z','ochre','M4 14l1-3 3-1 2 3-2 3-3 1zm7-2 1-3 3-1 2 3-2 3-3 1z','M6 11V5l4 1-4 2m7 2V2l5 2-5 2'],
 ['sworn-witness-desk','Sworn witness desk','timber','m6 9 12-4 5 4-4 3v7l-3 1v-7l-6 2v5l-3 1v-7l-3-2zm-5 7 4-2 3 2-4 3-3-1z','paper','m7 10 6-2 3 2-6 2z','m16-3 4-1m-2 0V2'],
 ['dune-gradient-frame','Dune gradient frame','timber','m2 21 8-19 3-1 9 20-3 1-3-7H8l-3 7zm7-9h6l-3-8z','ochre','M11 5h1v8l2 3-2 2-2-2 1-3z'],
 ['salt-pan-scale-map','Salt pan scale map','timber','m1 12 12-6 10 5-1 5-12 6-9-5z','ochre','m4 13 3-6 2-3 3 2 1 6-5 3zm10-2 3-4 3 2 1 2-4 3zm-3 5 2-3 3 1 1 2-3 2z','m2 15 8 4 11-5'],
 ['caravan-guest-arch','Caravan guest arch','earth','m2 19 2-2V6h3v11l2 2v3H2zm13 0 2-2V6h3v11l2 2v3h-7z','ochre','m1 6 11-5 11 5-2 4-4-2-5 2-5-2-4 2z','m6 10 1 3m11-3-1 3'],
 ['wadi-tracing-sledge','Wadi tracing sledge','timber','m1 18 14-4 5 1 2-4 1 4-3 4-14 4-2-1 13-5-3-1-11 4z','ochre','m5 15 6-12 3-1 6 13-3 1-5-9-4 9z','m13 5 1 7 5 2'],
 ['echo-bowl-station','Echo bowl station','earth','M2 6q9-7 20 0l-2 5-5 4-3 1-5-2-3-4z','timber','m9 15 3 1-4 6H5zm4 1 3-1 4 7h-3z','M4 6q7 5 16 0'],
 ['desert-interpreter','Desert interpreter','ochre','m5 5 2-3 5 1 2 4-2 3 1 3-2 8H4l2-8-4-3V6l3 3 2-1z','earth','m12 11 7-4 3 10-8 4z','m15 13 4-2m-3 5 3-2'],
 ['star-sleeping-platform','Star sleeping platform','timber','m1 14 12-5 9 2-1 7-13 4-7-4z','paper','m2 13 10-4 4 2 1-7 4-1 1 8-15 6z','m3 18 4 2 13-4'],
 ['oasis-depth-bobbin','Oasis depth bobbin','timber','m2 20 2-4V6h2v11l2 3zm13 0 2-4V5h2v12l3 3z','paper','m4 7 2-4 3 1 8-1 2-1 3 3-2 4-3-1-8 2-2 2-3-2z','m12 9 1 7-2 3 2 2 2-2-2-3'],
 ['rain-story-screen','Rain story screen','paper','m1 6 7-4 8 3 6-3v16l-6 4-8-3-7 3z','water','m3 12 3-5 1 5-2 4zm7-4 4 2v4l-4-1zm7 4 3-5v6l-3 3z','m8 4v14m8-12v14'],
 ['reed-moth-sheet','Reed moth sheet','paper','m3 3 8 2 10-2-2 13-14 2z','ochre','m8 20 2-4 1-4 3 1 1 4 2 3-3 2h-4z','M3 2v19M21 2v18'],
 ['mangrove-sample-coracle','Mangrove sample coracle','timber','M1 12q1-6 10-7 9-1 12 6 0 7-10 10Q3 21 1 15z','water','m4 12 14-5 2 3-14 6z','m7 11-1-4 2-1 2 4m2-1-1-4 2-1 2 4'],
 ['forest-distance-chain','Forest distance chain','reed','m3 6 3-4 4 1 2 4-2 3 3 2-2 2-2-2 1 8-4 2-3-1 2-9-3-2z','ochre','m13 10 3 1 1 4-2 2-3-2-1-3zm4 5 3 1 2 4-2 2-3-1-2-4z','m14 12 1 2m3 3 1 2'],
 ['backwater-letter-float','Backwater letter float','reed','m1 17 13-4 9 3-13 6-8-2z','earth','m5 9 1-3 7-2 4 2-1 8-7 3-4-3z','m6 8 4 2 6-3m3 7V2l4 1-4 3'],
 ['canopy-height-gauge','Canopy height gauge','timber','m3 22 5-12 1-9 3 1-1 16 3 4-4-1-2-3-2 4z','paper','M11 4h10v2H11zm0 5h6v2h-6zm0 5h8v2h-8z'],
 ['envoy-gong-tree','Envoy gong tree','reed','M2 3l19-1v3l-2 1v15h-3V6L7 7v15H4V7H2z','timber','m5 12 11-3 4 2v5l-13 4-3-3z','m7 15 10-3m-8-1V7m6 3V6'],
 ['snow-blind-hood','Snow blind hood','ice','m2 19 1-9 4-6 5-3h10l-2 4-8 1-4 5v8l5 1-2 2H3z','timber','m9 15 8-2 4 2-3 2v4h-2v-3l-4 1v3h-2z','m5 16 1-6 5-6'],
 ['ice-lead-sampling-net','Ice lead sampling net','stone','m1 22 9-20 3-1 10 20-3 1-8-16-8 16z','water','m6 10 6-2 6 2-5 9v2h-3v-3z','m8 11 7 1m-6 1 4 3'],
 ['winter-treaty-pair','Winter treaty pair','stone','m2 21 1-11 2-6 5-1 1 6h4v3H9v8z','ice','m11 22 1-7h5V7h-5V3l4-2 4 2 2 17z','m4 16 3-1m8 3 4-1'],
 ['spindrift-vane','Spindrift vane','stone','m2 22 6-9V5l2-2 2 2-1 10 3 6-3 1-2-5-4 5z','water','m7 4 3-3 7 3 3 5 3 2-2 3-4-3-4-2-5-1z','m14 4-2 4m6-2-2 4'],
 ['glacier-rubbing-station','Glacier rubbing station','stone','m1 16 3-7 5-4 10 2 4 7-3 6-13 2-5-3z','paper','m4 12 12-5 5 5-13 6z','m8 13 3-4m1 5 3-4'],
 ['field-compass-sledge','Field compass sledge','timber','m1 18 15-6 5 1 2-2-1 4-15 7-4-1 14-6-2-1-12 5z','paper','M3 12q1-6 9-7 7-1 9 4 0 5-9 8-6 1-9-3z','m7 14 8-7-2 5zM8 6q2-6 8-3l3 4'],
 ['firn-rope-surveyor','Firn rope surveyor','stone','m8 6 2-4 5 1 1 4-2 3 3 3-4 3 1 6H7l1-9-4 2-1-2 4-4z','paper','M13 16a4 5 0 1 1 8 0 4 5 0 1 1-8 0zm2 0a2 3 0 1 0 4 0 2 3 0 1 0-4 0z','M2 22 6 8']
]
export const expeditionMarks=Object.fromEntries(entries.map(([id,name,base,body,accent,detail,edge])=>
  [id,{name,group:'Frontiers',art:cut(base,body)+cut(accent,detail)+(edge?cut('',edge):'')}]))

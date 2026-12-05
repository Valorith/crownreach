// Hand-cut profiles for a 24-unit maker's stamp. Negative space carries the opening
// of each channel even when the mark is printed in one ink.
const sand='#e3bd82',clay='#bf7955',wood='#ad8055',reed='#88935f',sea='#619993',slate='#788992',ice='#bdd3cf'
const shape=(fill,d)=>'<path fill="'+fill+'" d="'+d+'"/>'
const score=d=>shape('none',d)
export const watercourseMarks=Object.fromEntries([
 ['tide-flap-outfall','Tide flap outfall',shape(sand,'M2 5l12-2 3 3v10l-9 3-6-2z')+shape(wood,'m4 8 10-2-1 9-9 2z')+shape(slate,'m2 12 3 4 8 3 9-5v4l-9 4-11-5z')+score('m7 9-1 6m5-7-1 6')],
 ['oak-stoplog-gate','Oak stoplog gate',shape(wood,'M2 6h20v3h-2v12h-3v-3H7v3H4V9H2z')+shape(clay,'M7 10h10v7H7z')+score('M8 13h8m-4-3V3h5v2')],
 ['turf-dike-section','Turf dike',shape(reed,'m1 17 5-8 4-2 9 2 4 10-6 2L1 19z')+shape(slate,'m2 18 3-4 4 1 2-2 3 2 4-1 3 4-5 2z')+score('M7 9V4m0 2 10 1m0 3V5')],
 ['wrack-interceptor','Wrack interceptor',shape(slate,'m2 17 8-13 12 2-8 15z')+shape(sand,'m3 16 8-11 2 1-8 12zm5 2 8-12 2 1-8 12z')+score('m3 17 11 3')],
 ['pivot-walk','Pivot walk',shape(slate,'M6 14q4-3 8-1v6q-4 3-8 1z')+shape(wood,'m1 12 17-6 5 3-18 7z')+score('M3 12V8l16-6v5m-9 3 3 2')],
 ['siphon-saddle','Siphon saddle',shape(clay,'M2 5h5v16H2zm15-2h5v17h-5z')+shape(sea,'M4 6h4l2 9h3l3-10h4v3h-2l-3 10H8L5 9H4z')],
 ['stair-spillway','Stair spillway',shape(sand,'M2 3h6v4h5v4h5v4h4v6H2z')+shape(sea,'M3 5h4v4h5v4h5v4h4v2h-6v-4h-5v-4H5z')],
 ['qanat-airshaft','Qanat airshaft',shape(clay,'m3 18 2-3 2-7 10-1 2 8 3 3-2 3H5z')+shape(sand,'m6 8 5-3 7 2-2 3-7 1z')+score('M9 8V3l7-1v6m-7 6 6 1')],
 ['three-way-water-divider','Three-way water divider',shape(sand,'m10 3 4-1 1 7 3 2 5 5-3 3-7-5-2 1-6 6-4-4 7-7 2-1z')+shape(sea,'m10 9 4-1 3 4-5 3-5-3z')],
 ['forked-brine-float','Forked brine float',shape(clay,'m5 3 3 2 2 9-3 2-3-10zm13-1 2 2-4 12-3-2 3-9z')+shape(sand,'m2 16 6-4 8-1 6 4-.5 4-6 3-9-1-4-3z')+shape(sea,'m7 16 4-2 5 .3 1.5 1.4-5 2z')],
 ['split-log-flume','Split-log flume',shape(wood,'m1 8 17-5 5 3-2 4-5 1 2 8-3 1-2-9-6 2-2 8H2l2-9z')+score('m3 9 16-5m-9 5 2 2')],
 ['chevron-brush-weir','Chevron brush weir',shape(wood,'m1 5 3 1 1 3 12 4-11 1-2 4-3-1 3-6z')+shape(reed,'m7 3 2 1 1 5 10 3 1-3 2 1-1 6-11 4-1 2-2-1 1-5 9-2-10-4z')],
 ['rope-saddle-crossing','Rope saddle crossing',shape(wood,'M2 3h3v8q7 7 14 0V3h3v17h-3v-5q-8 7-14 0v5H2z')+score('M5 5q7 8 14 0m-9 5v4m5-5v5')],
 ['reed-soakaway','Reed soakaway',shape(reed,'m5 15-3-9 5 3 1 5 2 1-2-12 3-2 2 13 4-9 3-1-3 12z')+shape(slate,'m2 17 4-3 5 1 3-2 6 1 3 5-5 3-12-1z')+score('m6 17 4 2 3-3 5 1')],
 ['canopy-rainhead','Canopy rainhead',shape(sea,'m1 4 11-2 11 3-8 5-2 5-3-1-1-5z')+shape(clay,'m5 16 5 1 8-2-1 5-5 2-6-2z')+score('m4 5 8 2 8-2m-9 5-5 7')],
 ['drift-comb','Drift comb',shape(wood,'m1 16 3-9 2 1-2 7 2 .3 3-11 2 1-2 9 2 .3 3-12 2 1-2 11 2 .3 3-9 2 1-3 12-3 2z')+score('m3 12 16 2')],
 ['snowmelt-butterfly','Butterfly melt collector',shape(ice,'m1 5 6-2 5 8 6-9 5 2-8 11-6 1z')+shape(slate,'m1 6 8 10 6-1 7-9v4l-6 8-4 1-1 3-3-1 1-4z')],
 ['splayed-ice-trestle','Splayed ice trestle',shape(wood,'m2 7 18-3 3 3-2 2-2 1 3 9-3 1-3-9-3 7-3 1 3-9-5 1-3 10-3-1 3-9-3 1z')+shape(ice,'m2 6 17-4 3 2-17 5z')],
 ['cutwater-nose','Cutwater nose',shape(slate,'m1 17 14-13 7 5-1 9-7 4z')+shape(ice,'m3 16 12-11 4 4-5 8z')+score('m3 18 11 2 6-5m-6 5v-3')],
 ['frost-drain-bellmouth','Frost drain bellmouth',shape(slate,'m3 14 7-4 10 1 3 5-4 5-11 1-6-3z')+shape(sea,'M8 13V8L4 7V3l5-1 5 5v7z')+shape(ice,'m2 2 4 1v6L1 8z')+score('m5 16 5 3 8-2')],
].map(([id,name,art])=>[id,{name,group:'Waterworks',art}]))

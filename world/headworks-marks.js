// Hand-cut 24-unit stamps. Each mark keeps the working opening or moving part visible.
const ink={timber:'#bb8858',brass:'#d6ac60',clay:'#c2815c',stone:'#839097',snow:'#dae5df',water:'#6b9d96',reed:'#90a672',sand:'#dfbb85'}
const path=(fill,d)=>'<path fill="'+fill+'" d="'+d+'"/>'
const mark=(base,outline,accent,detail,score)=>path(ink[base],outline)+path(ink[accent],detail)+(score?path('none',score):'')
export const headworksMarks=Object.fromEntries([
 ['balance-beam-footbridge','Balance-beam footbridge',mark('timber','M3 19h3V6l3-1v12l11-8 2 3-14 10H2z','stone','M2 3l17 2 1 2L6 6v3L2 8z','m18 4 2 5')],
 ['mitre-lock-leaves','Mitre lock leaves',mark('timber','M2 5l10 6 10-8v13l-10 7-10-6z','brass','M2 3l10 6 9-8 2 2-11 10L1 6z','m4 8 5 3m4 1 6-5m-8 1v8')],
 ['ballasted-sea-crib','Ballasted sea crib',mark('timber','m2 8 11-3 9 4v9l-12 4-8-5z','stone','m3 9 2-5 4-1 3 3 3-4 5 2 1 5-11 4z','m3 14 7 3 11-4m-11 0v7')],
 ['baffle-fish-pass','Baffle fish pass',mark('water','m2 16 11-14 9 5-10 15z','sand','m3 14 6 1-2 3-5-1zm7-2 3-3 5 1-2 3zm0-4 3-3 5 1-2 3z')],
 ['estuary-drainage-screw','Estuary drainage screw',mark('timber','m2 16 15-12 4 2L6 20l-4 1z','clay','M3 15q4-3 7 2l-3 3q-1-4-5-2zm5-5q4-3 7 3l-3 2q-1-4-5-2zm6-5q4-3 7 2l-3 3q-1-4-5-2z','m20 5 2-2')],
 ['sheet-pile-cofferdam','Sheet-pile cofferdam',mark('timber','M2 6l10-3 10 3v12l-4 2V9l-6-2-6 2v13l-4-3z','sand','M5 11l14 2v3L5 14z','M3 8v9m18-9v8')],
 ['stilling-tube-gauge','Stilling tube gauge',mark('water','M5 7l9-1 2 2-1 11 2 2-13 1 2-4z','brass','M9 7V2h5v2h-2v3zm5 7h3V9h3v8h-6z','M7 11h4m-4 4h3')],
 ['dew-mesh-trap','Dew mesh trap',mark('reed','M2 3l19 1-2 10-15 2z','clay','m2 17 18-4 1 3-18 4z','M3 2v20M21 2v18M8 5l1 8m5-8-1 7M5 9l13-2')],
 ['twin-arch-watercourse','Twin-arch watercourse',mark('clay','M1 8l21-4v14l-3 1v-5q-1-4-4-1l-1 7-4 1v-6q-2-4-5 0l-1 6-3 1z','water','M1 6l19-4 3 2-21 5z')],
 ['jug-rim-noria','Jug-rim noria',mark('timber','M4 12a8 8 0 1 1 16 0 8 8 0 1 1-16 0zm4 0a4 4 0 1 0 8 0 4 4 0 1 0-8 0z','clay','M3 6l4-2 2 3-4 2zm11-5 4 2-2 4-4-2zm4 11 4-1v4l-4 1zM5 16l3 2-2 3-3-2z','m8 22 4-10 4 10')],
 ['collared-tile-main','Collared tile main',mark('clay','M1 12 16 3l6 4v5L7 22l-5-3z','sand','m5 10 3-2 6 5v4l-3 2v-5zm6-4 3-2 6 5v4l-3 2v-5z','m2 14 3-1 2 3-2 3-2-1z')],
 ['crescent-runoff-bund','Crescent runoff bund',mark('sand','M2 6q0 9 7 10l3-2 4 1q4-3 5-10l2 7q-2 6-6 8l-5-2-4 3Q1 18 1 12z','stone','m7 16 4-3 4 1-1 3-4 2z')],
 ['wadi-corbel-walk','Wadi corbel walk',mark('clay','M1 15h3v-3h3V9h10v3h3v3h3v6h-5v-4h-3v-4H9v4H6v4H1z','sand','m2 10 5-4 15-1v4L7 10l-5 3z')],
 ['silt-decant-bowl','Silt decant bowl',mark('clay','M1 10q7-6 15-2l3 3-3 8q-6 5-12 0z','sand','m8 10 4-2 11 5-1 3-11-4z','M3 11q2 3 7 3')],
 ['tipping-flush-bamboo','Tipping flush bamboo',mark('reed','M2 5l3-2 17 11-2 4-17-9z','timber','m7 20 2-9 3 1 2 9-3 1-1-6-1 5z','m4 6 2-2m12 12 2-3')],
 ['lashed-twin-main','Lashed twin main',mark('reed','M1 11 17 3l3 1v3l-6 3 1 2 6-3 2 3-8 5-3-4-9 4-2-2 9-5-8 4z','sand','m4 12 2-2 3 4-2 2zm10-6 2-2 3 4-2 2z','m5 17-2 4m13-7 3 5')],
 ['twin-float-boardwalk','Twin-float boardwalk',mark('water','M2 13q1-3 6-3l3 2-1 5-5 3-3-2zm11-6q5-3 8-1l2 3-2 4-5 2-3-2z','timber','M1 12l16-9 5 3L7 17z','m5-2 4 3m1-6 4 3m0-6 4 2')],
 ['living-fascine-mat','Living fascine mat',mark('timber','m1 15 15-7 7 5-1 3-15 6-6-3z','reed','m5 15-2-6 4 2 1-8 3 3-1 7 6-4 1 3-7 4z','m12 12 4 5m-13 0 5 3')],
 ['high-water-refuge-step','High-water refuge step',mark('timber','m2 21 7-12 3 1-2 4 4-1 3-5 3 1-8 13-2-1 3-5-5 1-3 5z','reed','m6 8 9-6 8 4-11 6z','m18 10 2 7')],
 ['woven-sack-breach-plug','Woven sack breach plug',mark('sand','M1 19q-1-5 3-6-1-4 3-5 0-4 4-4l6 1 1 4q4 0 3 5 3 1 2 5l-4 2H4z','reed','m7 7 3-5 8 2-2 4z','m4 13 16 1M8 9l9 1m-8 4-1 5m7-5 1 5')],
 ['bank-dipping-sweep','Bank dipping sweep',mark('timber','M7 22V8h3v5l6-6 3 2-9 9v4zm-5-5 4-5 4 3-4 6z','water','m12 5 4-3 7 1-2 6-5 2-3-2z')],
 ['snow-shed-crossing','Snow-shed crossing',mark('timber','m2 9 3-1v9l6 1V9l3-1v10l5-2V6l3-1v14l-10 4-10-3z','snow','m1 9 13-7 9 2-8 7-4 2z','m6 8 6-4m-2 5 7-5')],
 ['raised-thaw-tank','Raised thaw tank',mark('water','m4 7 1-3 7-3 7 3 1 3-1 7-7 3-7-3z','stone','M6 14l3 1-1 7H5zm8 2 3-1 3 6-3 1z','m5 8 7 2 7-3m-13 4 6 2 6-2')],
 ['insulated-intake-hatch','Insulated intake hatch',mark('stone','m1 15 12-6 10 4-1 4-12 6-9-4zm6 1 3 2 8-4-5-1z','water','M2 14l1-9 9-4 2 10-11 5z','m5 9 3-2')],
 ['snow-load-deflector','Snow-load deflector',mark('timber','M2 8l16-6 3 3-2 3L5 13l-1 2 13-5 2 3-15 6-3-3z','snow','M1 7l17-6 4 2-18 7z','m16 10 5 11m-16-5 2 6')],
 ['moraine-paver-ford','Moraine paver ford',mark('stone','m1 17 4-3 5 2v4l-6 2-3-2zm7-6 4-3 5 2v4l-5 2-4-2zm7-7 4-2 4 2v4l-5 2-3-2z','snow','m1 16 5-3 5 2-5 3zm7-6 5-3 5 2-5 3zm7-6 4-3 4 2-4 3z')],
 ['winter-ford-tripod','Winter ford tripod',mark('timber','m2 21 8-13 3-1 9 14-4 1-6-11 1 10-3 1-1-7-4 7z','brass','m4 6 8-5 8 5-8 5z','m9 6 6-1')],
 ['slotted-thaw-gutter','Slotted thaw gutter',mark('stone','m1 13 15-10 7 2v5L8 22l-7-4z','snow','m2 13 3-2 6 3-3 2zm5-3 3-2 6 3-3 2zm5-3 3-2 6 3-3 2z')],
].map(([id,name,art])=>[id,{name,group:'Waterworks',art}]))

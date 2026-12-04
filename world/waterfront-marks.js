// Fieldworks 03. The engraved marks share the outline inherited from markSvg.
const ink = (fill, d) => '<path fill="'+fill+'" d="'+d+'"/>'
const wood='#b58156', brass='#e3ad56', teal='#447d79', clay='#c57250', cloth='#efddb6', green='#8da262'
const drawings = [
  ['watch-horn','Watch horn caller','Military',ink(cloth,'M3 16q6 2 11-9l-1-4q5-2 8 3l-4 2q-3 14-13 12z')+ink(brass,'m12 4 3-2 7 4-2 3z')+ink(teal,'m4 16 5-1 1 4-5 2z')],
  ['ferry-steerer','Ferry steerer','Naval',ink(wood,'m2 21 15-17 2 1L5 22z')+ink(teal,'m12 12 4-7 4-3 2 2-2 5-6 5z')+ink(cloth,'m2 10 3-6 5-1 3 4-4 2-1 5z')+ink(brass,'m3 12 6-2 1 3-6 2z')],
  ['fruit-picker','Fruit picker','Farming',ink(wood,'m4 21 11-16 2 1L6 22z')+ink(green,'M3 9q1-7 7-6 1 5-7 6z')+ink(clay,'M12 6q-1-4 3-4 2-2 4 0 5 3 0 7l-4 1z')+ink(brass,'m12 12 9-2-1 8-6 2z')+ink('none','m13 14 7-2')],
  ['jar-hawker','Jar hawker','Commerce',ink(wood,'m2 8 18-5 1 2L3 10z')+ink(clay,'M3 13h5l-1 2q5 5-1 7-6-1-4-6z')+ink(teal,'M15 10h4l-1 2q6 5 0 7-6 0-4-5z')+ink('none','m5 8-1 5m13-8v5')],
  ['muster-drum','Muster drum','Military',ink(clay,'M4 8q8-5 16 0v10q-7 6-16 0z')+ink(cloth,'M4 8q7-6 16 0-7 5-16 0z')+ink('none','m5 11 3 7 4-7 4 7 3-8M5 3l11 4')],
  ['hill-standard','Hill standard','Military',ink(wood,'m6 3 2-1 1 19H6z')+ink(teal,'M8 4q6-3 12 1l-3 3 3 4q-5-3-12 0z')+ink(brass,'m11 7 2-2 2 2-2 2z')+ink(clay,'m3 21 3-5 4 1 2 4z')],
  ['picket-shelter','Picket shelter','Military',ink(cloth,'m2 17 7-13 8 2 6 13-13-1z')+ink(teal,'m9 4 1 14-7-1z')+ink(wood,'m7 16 2-6 1 7z')+ink('none','m17 8 3 8M2 20l2-4')],
  ['reed-coracle','Reed coracle','Naval',ink(wood,'M2 12q7-10 20-2 0 11-11 11-7-1-9-9z')+ink(teal,'M4 12q5-7 15-2-6 7-15 2z')+ink(brass,'m7 16 9-11 2-1 2 1-1 3-3 1-7 9z')],
  ['spar-buoy','Spar buoy','Naval',ink(teal,'m4 17 3-6 9 1 3 6q-7 4-15-1z')+ink(cloth,'m8 12 2-7 2 1-1 7z')+ink(clay,'m9 6 1-4 8 3-5 3z')+ink('none','m2 21 4-1 4 1 5-1 5 1')],
  ['quay-capstan','Quay capstan','Naval',ink(wood,'m4 18 3-3 1-8 8-1 1 9 3 3-9 3z')+ink(brass,'m4 8 13-5 3 2L7 10z')+ink(cloth,'m7 12 10-2v3L7 15z')+ink('none','m15 16 6-1')],
  ['straw-skep','Straw skep','Farming',ink(brass,'M4 19C5 8 7 3 12 3s8 7 9 16q-8 5-17 0z')+ink('none','M7 9q5 3 11 0M5 14q7 3 15-1')+ink('#584639','M10 20v-3q2-5 4 0v3z')],
  ['orchard-espalier','Orchard espalier','Farming',ink(wood,'M4 4h2v17H4zm14-2h2v18h-2z')+ink(green,'M3 8q4-7 9-3 4-6 9-1l-3 6-5 1-2 4-6-2z')+ink('none','m7 12 5 2v7m0-9 6-5')+ink(clay,'M6 8a2 2 0 1 0 4 0 2 2 0 1 0-4 0m8 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0')],
  ['grain-stook','Grain stook','Farming',ink(brass,'m3 20 5-10-3-6 4 2 1-5 3 5 4-4-1 6 4-2-4 6 5 9-9-2z')+ink(teal,'m8 11 8-1 1 3-10 1z')+ink('none','m7 19 3-4m6 3-2-4')],
  ['beam-scales','Beam scales','Commerce',ink(wood,'m9 21 2-15 2-1 1 15 3 1z')+ink(brass,'m2 7 17-4 2 2L3 9z')+ink('none','m5 8-3 7h7L5 8m13-3-3 7h7l-4-7')+ink(clay,'M2 15h7q-3 6-7 0zm13-3h7q-3 6-7 0z')],
  ['cloth-bolt-stall','Cloth bolt stall','Commerce',ink(wood,'m2 14 11-4 9 4v3l-11 4-9-4zm3 4v4m13-5v4')+ink(teal,'m5 7 9-4q5-1 5 4l-10 5z')+ink(clay,'m7 11 9-4q4 0 4 4l-10 5z')+ink(cloth,'m3 10 5-2 4 6-5 2z')],
  ['toll-chest','Toll chest','Commerce',ink(wood,'m3 10 12-4 6 4v8L9 22l-6-4z')+ink(teal,'M3 10q-1-5 4-6l8-2q5 0 6 8l-12 5z')+ink(brass,'m11 11 4-1v6l-4 1z')+ink('none','m6 6 4 5')],
]
export const waterfrontMarks=Object.fromEntries(drawings.map(([id,name,group,art])=>[id,{name,group,art}]))

// Hand-cut two- and three-ink marks, drawn on the shared 24-unit inventory grid.
const wood='#b78858',reed='#d6ad68',iron='#677d82',leaf='#819c70',clay='#c48060',pale='#eadac0',water='#88b6ad'
const path=(fill,d)=>'<path fill="'+fill+'" d="'+d+'"/>'
const line=d=>path('none',d)
const signs=[
 ['fennec-salt-hods','Fennec salt hods',path(wood,'M2 12q4-3 9-.3l-.5 6q-3 3-6.5 0zm11-1q5-3 9 0l-2 6q-3 3-6 .4z')+path(pale,'m2.6 11 3.6-5 4.4 4.8-3.5 2zm11-.7 3.7-6 4.3 5.7-4 2z')+line('M10.5 11V5q1.6-3 3-.4v5M4 15l5 1m6-2 5-1')],
 ['pollard-stool','Willow pollard stool',path(wood,'m4 21 4-5 .6-5-4-3 1-2 5 3 2-7 2 .4-.8 7 5-4 1.5 1.6-5 6-.6 4 3.7 3-5-.2-2 1.6-2-2z')+path(leaf,'M4 7Q1 7 2 3q4 0 4 4m10-3q1-4 5-3-1 5-5 5')],
 ['shingle-bank','Tidal shingle bank',path(reed,'M1 17 5 11l9-4 7 3 2 6-12 5z')+path(iron,'M3 14q-.8-4 4-5 4 0 4 3l-4 2zm9-4q-1-4 4-5 4 0 4 3l-3 3zm0 6q.3-3 4-4 3 0 3 3l-4 2z')],
 ['timber-measuring-dogs','Timber measuring dogs',path(wood,'M3 13 15 7q5-.7 6 4l-12 8Q4 21 3 16z')+path(pale,'M3 13q4-2 6 2 1 4-2 4-4 0-4-6z')+path(iron,'M7 6 20 2l.5 2-2 .8.2 6-2 1-.6-6.6-5 1.5.8 7.2-2 .4-1.4-6.9-2 .6z')],
 ['quarry-whim','Quarry winding whim',path(wood,'M4 18q4-4 10-1v4q-6 2-10-1zM7 7l3-.5v10L7 18z')+path(reed,'M3 8V5l7-2 11 5-1 2-11-4z')+path(clay,'M5 10q4-2 8-.5v5q-4 2-8 1z')+line('m6 12 6-.6m7-2 .2 5m-2 .5 5-.7')],
 ['quarry-team-manger','Quarry team manger',path(wood,'M2 12 18 8l4 2-3 7-12 4-4-4z')+path(reed,'m3 12 1-5 3 3 2-5 3 2 4-4 1 4 3-1 1 4-14 5z')+line('m5 17-1 5m14-6 2 4M6 16l12-3')],
 ['rattan-gatherer','Rattan gatherer',path(leaf,'M15 19 14 3l2-.8 1.4 16L18 4l2-1 1 17z')+path(water,'M3 20 5 11l4-2 5 2-1 3-4-1 1 8z')+path(reed,'M3 7q2-6 6-4l3 4-4 3z')+line('m10 12 6 2m.2-7 4-1m-4 5 4-1')],
 ['river-clay-cut','River clay cut',path(clay,'M2 12 4 6l10-3 7 3v4l-4 1v3l-5 2v3l-8 3-3-3z')+line('m3 8 6 2 12-4M2 13l6 2 9-3M3 18l6 1 3-1')],
 ['buttress-cutting-deck','Buttress cutting deck',path(wood,'M2 20 6 13 7 2h5l.2 11 4 5-5-.5-2 3-2-3z')+path(reed,'m7 13 9-4 6 3-10 5-6-2z')+line('m16 15 1 7m4-9 1 7m-5-2 4-2M8 6l1 4')],
 ['suspended-forest-litter','Suspended forest litter',path(wood,'m2 9 16-6 2 1-16 7zm3 6 16-7 1 2-15 7z')+path(reed,'m5 12 9-4 5 3-2 6-7 3-4-3z')+line('m6 8 1 6m9-9-.2 5m-7 5 2 3 6-3 1-3')],
 ['forked-resin-tap','Forked resin tap',path(wood,'m6 21 1-8-2-9 3-1 3 7 6-8 2 1-6 11 .4 6z')+path(clay,'m9 14 9-2-1 6-4 2-3-2z')+line('m7 7 3 1m-2 2 3 1m1 1 2 3')],
 ['slate-leaf-face','Slate leaf face',path(iron,'M1 20 6 6l4-2-3 11 5-13 4 1-4 13 6-10 4-.3-5 15-11 1z')+path(pale,'m5 7 1-3 5-2-1 3zm7-4 1-2 4 .2-.8 2zm6 4 1-2 4-.6-.8 2z')],
 ['driftwood-haul-sledge','Driftwood haul sledge',path(wood,'m3 14 7-4 1-7 2 1 1 5 4-2 3 1-12 10-4-1z')+path(water,'m2 18 4 1 14-7 1-3 1 1v4L7 22l-5-1z')+line('m7 12 4 4m1-6 3 3')],
 ['frost-vein-adit','Frost-vein adit',path(iron,'m2 20 1-9 5-6 9-1 5 8-.5 8-6 1V11l-6 1v8z')+path(pale,'m2 12 2-6 6-3 8-1 4 6-3 1-3-3-6 1-3 4z')+line('M7 19v-9l10-2 1 12')],
 ['ice-core-auger','Ice-core auger',path(wood,'m3 6 15-5 2 2-15 6z')+path(iron,'m10 7 2-1 3 12-2 3z')+path(water,'m8 12 7-3 1 2-7 3zm2 4 7-3 1 2-7 3zm1 4 7-3-.5 2-5 3z')],
 ['scree-shelter','Turf scree shelter',path(iron,'M3 13 12 7l8 3v9l-7 2-.4-7-4 1v6l-6-1z')+path(leaf,'M1 13q2-4 9-10l5 1 8 7-10 4-3-4-6 4z')+path(pale,'m4 10 6-7 4 .8 3 3-4 .6-2-1-3 4z')],
 ['ochre-survey-alidade','Ochre survey alidade',path(wood,'m11 11 2-.5 8 10-2 .5-6-7.5v8l-2 .4v-8l-6 7-2-1z')+path(reed,'M2 9 15 4l6 4-13 5z')+path(iron,'m5 6 2-.8.3 2.5 8-3V2l2-.7.7 5L6 11z')],
 ['gypsum-rose-seam','Gypsum rose seam',path(clay,'M2 17 7 10l8-3 6 5 1 6-13 3z')+path(pale,'m10 17-6-8 2-1 5 3-2-8 3-1 3 8 4-5 2 2-5 8 5-1-2 4-7 1z')+line('m11 11 2 6m2-7-1 5')],
 ['quarry-tip-skip','Quarry tip skip',path(clay,'M2 7 15 3l7 5-5 8-8 3z')+path(iron,'m2 7 13-4 7 5-13 4z')+path(wood,'m5 18 13-5 2 2-13 5z')+path(iron,'M6 20q0-3 3-3 2 1 .5 4-3 2-3.5-1zm10-4q1-3 3-2 2 1 0 4-3 1-3-2z')],
 ['shade-screen-grader','Shade-screen grader',path(clay,'m3 21 2-10 6-2 3 5-2 7z')+path(reed,'M3 8 5 3l5-1 4 4-3 4z')+path(wood,'M9 14q6-5 13-2-1 7-7 7-5 .4-6-5z')+line('m10 14 5 1 6-3m-7 .2 1-.3m2-1 1-.2')]
]
export const extractionMarks=Object.fromEntries(signs.map(([id,name,art])=>[id,{name,group:'Mining, quarrying and forestry',art}]))

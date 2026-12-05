// Inventory marks share the model's identifying cut, fibre, tool or working posture.
const timber='#ae8054',reed='#d8bd79',stone='#829199',ice='#a8cdd0',leaf='#819459',earth='#c48660',ink='#615250'
const path=(fill,d)=>'<path fill="'+fill+'" d="'+d+'"/>'
const detail=d=>path('none',d)
const signs=[
 ['plait-bast-comb','Plait bast comb',path(timber,'M2 5h20v2H2zm1 2h2v13H3zm16 0h2v13h-2z')+path(reed,'m6 8 2-2 1 6 1 6-5 2 2-8zm6-1 2-1 .8 5 2 8-5 1 1-7z')+detail('m6 12 3 1m3-1 3 .3')],
 ['laterite-pillar','Laterite pillar',path(earth,'m2 20 4-4 1-7-3-2 2-3 12-1 3 3-2 3-4 1 2 5 4 3-1 3z')+path(ink,'m5 7 14-2-1 3-11 2z')+detail('m9 13 3-1m-4 4 3-1')],
 ['liana-haul-loop','Liana haul loop',path(timber,'M3 21 6 6l13-4 2 2L9 9 7 21z')+detail('M14 6q-7 18 1 14 7-4 4-15m-3 2q-5 9-1 10 3-1 2-10')],
 ['reedbed-mud-shoes','Reedbed mud shoes',path(reed,'M3 19Q0 14 6 4q4-5 6 1 0 6-5 13-3 4-4 1zm7 1q1-10 8-15 4-2 4 4-2 8-8 12-4 2-4-1z')+detail('m4 13 4 1m-2-5 4 1m3 6 4 1m-1-6 4 1')],
 ['bamboo-cutting-clump','Bamboo cutting clump',path(leaf,'m6 21-4-13 3-1 4 12-1-16 3-1 2 16 5-14 4 1-6 16z')+detail('m4 11 2-1m3-3 3-.5m-2 6 3-.4m5-3 3 1')],
 ['forest-log-chute','Forest log chute',path(timber,'m2 18 12-16 8 3-11 17z')+path(reed,'m5 18 10-13 4 1-10 13z')+detail('m6 16 5 2m-2-6 5 2m-1-6 4 2')],
 ['bark-peeler','Bark peeler',path(leaf,'m2 20 2-9 5-2 3 4-4 8z')+path(reed,'m2 7 5-5 4 3-1 5-5 1z')+path(timber,'m14 21-1-16 6-1 2 17z')+path(earth,'m15 8 3-1q-2 7 4 8-4 5-7-2z')],
 ['stream-gravel-cradle','Stream gravel cradle',path(timber,'m2 12 15-5 4 2-3 9-12 3z')+path(stone,'m4 12 12-4 3 2-12 4z')+detail('m4 21q7 4 15-2m-1-10 2-6')],
 ['peat-bank','Peat bank',path(earth,'m2 8 12-5 8 4v8l-7 3-2-3-7 3-4-2z')+path(leaf,'m2 8 12-5 8 4-12 5z')+path(ink,'m8 18 5-2 3 2-5 3-4-1zm9-2 4-2 2 2-4 3z')],
 ['osier-cutter','Osier cutter',path(earth,'m11 21 1-8 5-4 3 5 2 7z')+path(reed,'m12 7 4-5 5 3-1 4-5 2z')+detail('m8 20-6-16m6 15L6 2m3 16 1-14m-5 9 5-1m2 2-4-2')],
 ['chalk-overhang','Flint chalk overhang',path(reed,'m2 21 1-16 14-3 5 4-1 4-9 2-1 4 7 1 3 3z')+path(stone,'m5 11 3-2 1 2-3 2zm7-5 3-1 1 1-3 2z')],
 ['timber-rafting-boom','Timber rafting boom',path(timber,'m2 4 3-1 2 8 11 4 2-3 2 1-1 6-16-6z')+path(reed,'m8 5 2-1 6 7-2 2zm4-2 2-.5 6 7-2 1z')+detail('m2 18 6 3 7-1')],
 ['stone-lewis-key','Lewis lifting key',path(stone,'m2 15 11-4 9 4-1 6-12 1-7-3z')+path(ink,'m9 15 2-7 3-1 2 7-3 2z')+path(reed,'M9 7q-2-6 4-6 6 1 3 5l-2 2-1-2q3-3 0-3-3 0-2 3z')],
 ['quarry-face-ladder','Quarry face ladder',path(stone,'m1 19 2-10 6-3 4 2-1 10-7 4z')+path(timber,'m8 21 8-18 3-1 1 2-2 1-8 17zm6 1 7-16 2-1-1 4-6 13z')+detail('m12 16 5 1m-3-5 5 1m-3-5 4 1')],
 ['split-log-arch','Split-log arch',path(timber,'m3 16 5-10 4-2 5 3 5 6-2 1-7-7-3 1-4 9z')+path(earth,'m1 17 14-6 6 3-11 7-7-1z')+path(ink,'M8 16q3-4 5 0 1 5-3 6-3-1-2-6z')],
 ['ochre-stripe-bank','Ochre stripe bank',path(earth,'m1 19 3-9 9-6 8 4 2 7-6 6z')+path(reed,'m3 13 11-3 8 1 .5 3-9-.2-12 4z')],
 ['wadi-bucket-run','Wadi counterpoise',path(timber,'m7 20 2-13 3-1 1 15zM2 10l18-8 1 2L3 12z')+path(stone,'m1 9 4-3 3 3-2 4-4-1z')+detail('m20 4-1 10')+path(earth,'m15 14 7-1-1 6-4 1z')],
 ['silica-sand-cone','Silica sand cone',path(reed,'m1 18 5-5 6-10 2 1 4 9 5 4-4 4H5z')+path('#eee3c8','m9 12 3-7 2 3-1 6z')+detail('m17 16 4-12m-3 6 2 .5')],
 ['stone-splitter','Stone splitter',path(reed,'m2 11 4-5 5 3 3 9-3 3-8-1z')+path(earth,'m1 6 5-4 4 3-2 3-5 1z')+path(stone,'m9 18 8-4 6 2-1 5-11 1z')+detail('m8 11 6-3 4-6m-4 0 7 3m-6 12 1-4')],
 ['winze-collar','Winze collar',path(timber,'m1 12 11-6 11 4-2 8-11 5-9-5z')+path(ink,'m5 12 7-3 7 2-9 5z')+detail('m9 14 6-12m-2 13 6-12m-4 2 3 1m-5 3 3 1')],
 ['drywash-sample-fan','Drywash sample fan',path(reed,'m1 9 5-4 6 9-2 5zm6-6 6-1 3 13-5 2zm8 2 6 1 1 13-5 2z')+detail('m4 10 1-1m3 5 1-1m2-7 1-.5m6 5 2-.5m-1 4 1 1')],
 ['alabaster-window','Alabaster window',path(reed,'m1 21 3-13 6-6 6 1 6 8 1 9-5 1-3-11-3-2-3 3-2 10z')+detail('m4 16 3-8m8-3 5 7')],
 ['moraine-boulder-train','Moraine boulder train',path(stone,'m1 10 3-7 6-1 4 6-2 5-7 1zm9 6 2-4 5-1 3 4-4 4zm8 4 2-3 3 1v3l-4 1z')+path('#dfe8dc','m3 7 2-3 5-1 2 3-5 2z')],
 ['ice-block-tongs','Ice-block tongs',path(ice,'m3 15 10-4 9 4-3 6H8l-5-3z')+detail('M6 17 5 13 15 6q3-5-2-5-4 0-3 4l9 9-2 4m-7-9 3-3')],
 ['outcrop-survey-beacon','Outcrop survey beacon',path(timber,'m3 21 8-13 2-1 8 13-3 1-5-10 1 10h-3l.5-9-6 10z')+path(ink,'m6 3 2-2 11 6-1 2z')+path(reed,'m6 7 11-6 2 2-11 6z')],
 ['drift-core-sampler','Drift-core sampler',path(stone,'m3 21 2-11 5-2 4 6-2 7z')+path(reed,'m3 7 5-5 5 3-1 4-7 1z')+path(ice,'m16 2 3 1-1 18-3 1z')+detail('m9 13 7-.5m0-6 3 .4m-3 9 2 .3')],
 ['mica-fan-cut','Mica fan cut',path(ice,'m4 20-3-11 4-3 4 8-2-11 5-2 2 11 3-9 4 2-3 10 4-3 1 5-8 5z')+detail('m5 11 4 7m2-12 2 12m5-10-3 11')],
 ['ice-saw-pit','Ice saw pit',path(ice,'m1 16 7-5 5 2-7 8-5-2zm9 5 7-9 6 3-4 7z')+path(stone,'m8 15 4-10 6-1-2 11-2-1-2 3-1-1z')+path(timber,'m8 5 9-4 3 2-10 4z')],
 ['stone-boat-sledge','Stone boat sledge',path(timber,'m1 15 17-4 4-3-1 7-13 7-5-1z')+path(stone,'m4 13 1-6 10-3 4 4-2 5-9 4z')+detail('m4 18 5 2 10-5')],
 ['spruce-bough-drag','Spruce bough drag',path(leaf,'m1 15 5-4-3-1 6-5 2-3 4 4-2 1 6 3-3 1 5 3-10 4z')+path(timber,'m2 18 14-3 6-4-1 4-12 7-6-1z')+detail('m6 14 9-5m-3 8 4-5')]
]
export const headwaterMarks=Object.fromEntries(signs.map(([id,name,art])=>[id,{name,art,group:'Mining, quarrying and forestry'}]))

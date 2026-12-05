// Original pocket marks for the second festival shelf.
const wood='#b68460', reed='#dfbc79', clay='#c67b59', leaf='#8ba674', cloth='#eadcb8', sea='#649790', ice='#acd0d6', rock='#788997'
const form=(d,color)=>'<path d="'+d+'" fill="'+color+'"/>'
const trace=d=>'<path d="'+d+'"/>'
const mark=(name,...art)=>({name,group:'Culture, faith and festivals',art:art.join('')})
export const traditionMarks={
 'shoal-roundabout':mark('Shoal roundabout',form('M2 18q9-5 20-1v3q-11 5-20 0z',sea),trace('M12 19V3m-8 5 8-5 8 4m-15 1v5m14-6v4'),form('m2 12 2 1q3-4 6 0-2 3-6 2l-2 1zm12-2 2 1q3-4 6 0-3 3-6 2l-2 1z',reed)),
 'quayside-concertina':mark('Quayside concertina',form('M2 6 5 5l3 2 2-2 3 2 3-3 4-1 2 2v12l-4 2-3-1-2 2-3-2-3 2-5-1z',sea),trace('M5 6v11m3-9v8m3-9v9m3-9v9m4-11v12m2-9v1')),
 'gull-kite-reel':mark('Gull kite and reel',form('M1 5q5-1 10 4l1-3 2 2 8-6-3 7-5 4-3-1-7-2z',cloth),trace('m12 12-2 4 2 2-2 2m-5 0 5-2'),form('m2 19 5-2 2 4-6 2z',sea)),
 'ninepin-lane':mark('Ninepin lane',form('m2 18 9-13 11 3-8 14z',wood),trace('m11 9 1-5m2 6 1-5m2 6 1-5m-8 7 1-4m3 5 1-4'),form('M6 17q-1-4 3-4 4 1 2 5-3 2-5-1z',sea)),
 'shell-spiral-pavement':mark('Shell spiral pavement',form('M2 13Q2 5 13 4q10 0 9 9-1 8-11 8-9 0-9-8z',rock),trace('M6 16q-5-7 4-9 9-3 9 5-1 6-8 5-6-1-3-5 3-4 7-1 1 3-3 3')),
 'absent-pair-bench':mark('Bench of the absent pair',form('M3 5 21 3v7L4 13z',wood),form('m2 15 16-4 4 3-16 4z',reed),trace('m4 17-1 4m16-6v5'),form('m6 10 3-1v3l2 1-5 2zm6-1 3-1v3l2 1-5 2z',rock)),
 'spoke-ribbon-wheel':mark('Spoke ribbon wheel',form('M4 9a8 8 0 1 1 16 0 8 8 0 1 1-16 0zm3 0a5 5 0 1 0 10 0A5 5 0 1 0 7 9z',clay),trace('m7 4 10 10M5 9h14M12 2v20m-6-8-2 6m13-5 2 5m-10 1h6')),
 'mariners-partbook':mark('Mariners’ partbook',form('M2 5q6-2 10 1 5-4 10-3l-1 12q-5-1-9 2-5-2-10 0z',cloth),trace('M12 6v11m-7-8 4-1m6-1 4-1m-7 11v4m-6 1 12-1')),
 'shadow-disc-theatre':mark('Shadow-disc theatre',form('m2 4 20-1v14L2 19z',cloth),form('M5 10a3 3 0 1 1 6 0 3 3 0 1 1-6 0z',reed),trace('m13 13 2-3 3 1 1-3m-5 4-1 3m4-4 1 3M3 3v18m18-19v18')),
 'date-palm-rattle':mark('Date-palm rattles',form('M3 4q5-4 7 3 1 4-2 7-4 0-5-4zm11-1q6-3 7 3 1 6-6 7-4-5-1-10z',reed),trace('m7 13 2 8m8-9-3 9M4 7l5 2m5-4 6 2')),
 'mirage-top-arena':mark('Mirage top arena',form('M1 13q9-8 21-3 2 8-8 11-11 2-13-8z',clay),form('m4 12 7-2-3 6zm9-3 7-1-3 6z',sea),trace('m7 11-1-4m10 2V5')),
 'crescent-bread-table':mark('Crescent bread table',form('m1 13 13-6 9 4-13 7z',wood),trace('m4 15 1 6m14-8v6'),form('M4 10q-2 6 5 3l-2-1zm6-3q-2 6 5 3l-2-1zm6-2q-1 6 5 3l-2-1z',reed)),
 'seven-name-stele':mark('Seven-name stele',form('m3 20 2-15q1-4 8-3l2 17 6 1-1 2H3z',reed),trace('m8 6 1 0m2 2h1m-5 2h1m3 2h1m-5 2h1m3 2h1m-6 2h1'),form('m16 17 2-3 3 1 1 3z',rock)),
 'feast-water-ewer':mark('Feast water ewer',form('M7 4h8l-2 4 2 3 6-5-2 8-3 2q0 6-6 6-8 0-7-7l2-3q-6-4-3-7 1-2 5 0zm0 4q-4-3-3 0l2 2z',clay),trace('m5 14 9-1m-8 6 7-1')),
 'dune-string-duet':mark('Dune string duet',form('m1 12 13-8 9 8-15 7z',wood),trace('m5 12 10-6m-7 8 10-6m-7 8 9-6M4 15v5m14-5v4m-8-8 10 5')),
 'rainfrog-scraper':mark('Rainfrog scraper',form('m2 15 1-5 6-2 4 1q4-7 7-3l2 4-2 5-5 1-3 2-3-1-5 2z',leaf),trace('m6 10 2 3m2-4 2 3m6-4h1M3 22l17-5')),
 'stilt-dancer':mark('Stilt dancer',form('M7 5q5-6 10-1l2 2-13 1z',leaf),form('M9 7h5l1 3 3 4-12 1 3-5z',sea),trace('m9 10-6-2m12 2 6-4M8 15 7 22m7-8 2 8m-10-5h4m4-1h4')),
 'woven-fish-procession':mark('Woven fish procession effigy',form('m2 5 6 5q6-8 14 1-5 9-14 3l-6 4z',reed),trace('m10 9 4 6m0-7 3 6m1-4h1M8 15v7m8-6v5')),
 'palm-leaf-crown-braid':mark('Palm-leaf crown braid',form('M4 16 1 5l5 5 1-8 4 8 2-9 2 9 5-7-1 9 4-4-4 9z',leaf),form('m4 15 15-1v4L5 20z',reed),trace('m7 16 3 2m2-3 3 2')),
 'rain-chain-xylophone':mark('Rain-chain xylophone',form('m2 12 13-8 7 5-15 11z',wood),trace('m4 10 5 9m-2-11 5 9m-2-11 5 8m-2-10 4 8m-1-9 4 6m-3 10-7-6'),form('M8 12q3-3 5 1-1 4-4 2z',clay)),
 'reed-race-start':mark('Reed-race starting trough',form('m2 12 14-6 7 6-14 8z',sea),trace('M3 13V7m4 7V5'),form('m8 14 5-2-3 4zm6-3 5-1-3 3z',reed),trace('m10 13 1-5 2 3m4-1 1-5 2 3')),
 'reed-dance-fan':mark('Reed dance fan',form('M11 21 1 9l3-3 3 1 1-4 3 1 2-3 3 3 3-1 1 4 3 1-9 13z',leaf),trace('M4 9l8 10m-5-12 5 11m1-14v13m6-12-5 12')),
 'driftwood-story-circle':mark('Driftwood story circle',form('m2 13 4-5 3 2-4 5zm6-8 6-2 1 3-6 2zm9 1 4 3-2 3-4-4zm2 9 3 2-4 4-3-2zM4 18l6 2-1 3-6-2z',wood),trace('m11 16 1-6-2-2m2 5 4-3')),
 'aurora-ribbon-cairn':mark('Aurora ribbon cairn',form('M2 19q1-4 6-4-3-3 1-5-2-3 4-4 6 2 2 5 5 2 2 4 6 0 5 5-10 4-20 0z',rock),trace('m6 16 11-1m-9-4 7 0m-3-5V2'),form('m12 2 5 1 5 3-6-1-4-1z',sea)),
 'snow-horn-cradle':mark('Snow horn cradle',form('M2 13q6 6 11-1 3-4 3-10l7 3q-2 11-10 14-8 2-11-4z',cloth),trace('m4 17-1 4m12-4 3 4m-2-18 5 2')),
 'ice-dice-tower':mark('Ice dice tower',form('M3 4 15 2l3 3v11l4 1-9 5-10-3z',ice),trace('M6 6v11l7 2V5m-6 2 5 2-4 3 4 1'),form('m15 16 3-2 3 2-3 3z',cloth)),
 'polar-star-quilt':mark('Polar star quilt',form('m3 4 17-2 1 15-17 3z',sea),form('m11 5 2 4 4-2-2 4 3 1-5 1-2 4-1-4-4 1 3-3-3-1 4-1z',cloth),trace('M2 3v19m19-21v20')),
 'sled-bell-collar':mark('Sled bell collar',form('M4 10a8 8 0 1 1 16 0q0 9-8 10-8-2-8-10zm3 0q0 5 5 7 5-2 5-8-1-7-6-6-5 0-4 7z',wood),form('m4 11 3 1v4H4zm5 5 4 1-1 5-4-1zm7-3 3-2 2 4-4 2z',reed)),
 'midnight-lantern-house':mark('Midnight lantern house',form('m1 10 10-9 12 7-3 2-9-5-7 7z',ice),trace('M4 11v9m15-11v11m-17 1 19-1'),form('M8 19v-6l3-2 4 2v6z',reed)),
 'snowshoe-step-maze':mark('Snowshoe step maze',form('m2 7 13-5 8 13-14 7z',ice),trace('m7 10 2-3m2 6 2-4m3 5 2-3m-7 7 2-3'))
}

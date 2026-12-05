// Hand-drawn companion marks for the final camp and castle-yard shelf.
const teal='#568d88',mint='#9fb6a5',linen='#e7d6af',clay='#c78261',gold='#d0a65b',wood='#a67c57',leaf='#8da774',ice='#abccd0',slate='#87919b',snow='#e7ece5'
const f=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>'
const l=d=>'<path d="'+d+'"/>'
const m=(name,...paths)=>({name,group:'Land military and fortifications',art:paths.join('')})
export const castleyardMarks={
 'whale-tail-belfry':m('Whale-tail belfry',f('M2 3q7 0 10 5 3-6 10-6-1 6-9 9h-2Q4 9 2 3z',teal),l('M5 9v12m14-13v13M3 22h5m9 0h5'),f('M8 17q2-1 2-5l3-1q1 5 3 6z',gold)),
 'pennon-pattern-master':m('Pennon pattern master',f('M7 21l1-10 7-1 3 11z',teal),f('M8 8q-1-4 4-5 6 0 5 4l-2 4h-5z',clay),f('M7 5q2-5 8-3l2 3z',wood),f('m2 12 18-3 1 6-4 1v4l-5 1v-5l-9 2z',linen)),
 'bootjack-goose':m('Goose bootjack',f('m2 8 3-2 4 4 2-7 3 1-2 9 6 3-3 5-9-7z',wood),f('M14 17q-2-7 3-8 4-1 4 2l2 2-4 1-1 5z',snow)),
 'canvas-bell-pavilion':m('Canvas bell pavilion',f('M2 20 6 12l5-9h2l6 10 3 7-9 2z',linen),f('m8 20 4-9 5 10z',teal),l('m12 5-1 5m4 1 4 7')),
 'muster-hourglass':m('Muster hourglass',f('M5 4h14q0 5-6 8 6 3 6 8H5q0-6 6-8-6-3-6-8z',ice),f('m7 19 5-5 5 5z',gold),f('M3 2h18v3H3zm0 17h18v3H3z',wood)),
 'wardrobe-of-crests':m('Wardrobe of crests',f('M6 7h3q0-7 6-5 3 1 3 4h3v15H6z',wood),f('m2 9 6-2v13l-6 2z',teal),l('M10 11h8m-8 4h8m-8 4h8')),
 'saltwind-sock':m('Saltwind sock',l('M5 22V3m-3 19h7'),f('M7 3q7-1 10 4l5 3-1 3-8-4-6 1z',teal),f('m12 3 3 1-1 6-3-1z',linen)),
 'sandstone-lion-seat':m('Sandstone lion seat',f('m3 19 1-9 4 1V6q4-8 10-2v7l3-1 1 9-8 3z',clay),f('m4 14 5 1 1-4h6l1 3 4-1v5l-9 2-8-2z',gold),l('m10 7 4-2')),
 'canvas-moon-litter':m('Canvas moon litter',l('M4 18V4m15 12V4'),f('M2 3q8 5 19-1v4q-10 5-19 1z',linen),f('m2 16 16-3 4 3-17 4z',clay),l('m5 19-1 3m15-5v4')),
 'sun-disc-page':m('Sun-disc page',l('M5 21V9'),f('M1 6a5 5 0 1 1 10 0A5 5 0 1 1 1 6zm3 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0z',gold),f('m10 21 3-10 6-1 3 11z',clay),f('m12 5 7-1 1 4-2 4h-5z',linen)),
 'mosaic-parade-compass':m('Parade compass mosaic',f('m2 11 5-6 11-1 5 8-6 7-12 1z',clay),f('m12 6 2 4 6 1-6 3-2 4-2-4-5-1 5-3z',linen)),
 'canteen-gourd-tree':m('Canteen gourd tree',l('M12 21V3m0 7-8-4m8 8 8-5m-12 13h9'),f('M3 7h3v3q5 5 0 7-7 1-4-5l2-3zm14 4 3-1v3q5 6 0 7-5 1-5-3l3-4z',gold)),
 'folded-carpet-pyramid':m('Carpet-roll pyramid',f('M2 18q0-4 3-5-1-6 4-6 0-7 6-5 3 1 3 5 4 1 3 6 3 2 1 7l-18 2z',clay),l('M8 14q-5-3-5 2t5 2m3-7q-3-3-4 0t4 2m3-8q-3-2-3 1t3 1m4 9q-3-3-4 0t4 1')),
 'moth-wing-awning':m('Moth-wing awning',l('m11 8 1 13m-6-2 12-1'),f('M1 4q7-1 11 5 4-7 10-7 2 9-8 11l-2-1-3 2Q2 13 1 4z',mint),f('m4 6 3 1-1 3zm12 1 4-3-1 5z',teal)),
 'mushroom-cap-doorkeeper':m('Mushroom-cap doorkeeper',f('M5 21q0-7 4-10h6l4 10z',teal),f('m8 9 9-1-1 5-6 1z',wood),f('M1 9q4-7 11-8 6 0 11 8L12 11z',clay),l('m7 6 1-1m6-1 1 0'),f('m2 15 5-2 2 7-6 1z',gold)),
 'reed-knot-boot-rack':m('Reed-knot boot rack',l('m3 22 2-19m13 18 2-19M5 7l14-2M4 14l14-2m-14 7 14-2'),f('M7 8q4-3 4 2v5q-2 3-4 0zm6 5q4-4 4 0v5q-1 4-4 1z',linen)),
 'lotus-court-screen':m('Lotus court screen',f('M2 6q2-6 5-2l2 3q2-9 6-4l1 3q4-6 6-1v13l-5 3-8-2-7 2z',teal),l('m8 7 1 12m7-13 1 15'),f('m10 10 3-3 2 3-2 4z',leaf)),
 'firefly-lamp-yoke':m('Firefly lamp yoke',l('M12 21V7M3 4l9 4 9-6m-13 20h9M4 5v6m15-7v6'),f('M2 12q3-4 5 0l-1 5H3zm15-2q3-3 5 1l-1 5-4-1z',gold)),
 'rain-cape-pannier':m('Rain-cape pannier',f('m4 12 3-6 2 1 1-6 4 1-1 6 4-4 3 2-3 8z',leaf),f('m2 12 19-2-2 9-6 3-8-2z',wood),l('m6 15 11-1m-9 4 7-1')),
 'turtle-shell-tent':m('Turtle-shell tent',f('M1 17Q2 3 13 3q9 1 9 14l-11 3z',leaf),f('m8 13 8-3 4 3-10 4z',mint),l('m10 16 0 5m9-8 0 6m-14-6 3-6m3-2 5 1')),
 'aurora-pennon-arch':m('Aurora pennon arch',l('M3 22V2m18 19V2M3 4l9 3 9-4'),f('m4 5 4 1v7l-4-2zm5 2h5v12l-3-2-2-2zm6-1 4-2v8l-4 3z',mint)),
 'puffin-camp-cook':m('Puffin camp cook',f('M4 20q-2-6 2-11l2-5 7 1 2 5-3 2q6 8 1 10z',slate),f('m14 7 6 3-5 2z',clay),f('M6 6q-2-2 1-3 1-4 4-2 4-2 5 2l-1 2z',snow),l('m16 20 5-6m-1-1q2-4 3-1l-1 3z')),
 'braided-mat-rollway':m('Braided boot mat',f('m2 10 12-6 8 7-13 9z',mint),f('M2 10q-3-3 1-5l10-4q5-1 4 3L6 12z',slate),l('m7 12 9-5m-6 8 9-6m-8 11 2 2m2-5 2 2m2-5 2 2')),
 'snow-parade-dais':m('Snow parade dais',f('m2 16 4-1v-3l3-1V8l8-2 4 3v3l1 2v4L9 22l-7-3z',ice),f('m8 8 9-3 4 3-10 3z',snow),l('m2 16 7 3 12-4M6 12l5 3 10-3M9 8V4m10 3V2')),
 'felt-crest-block':m('Felt crest block',f('M6 12q0-5 3-7l6 1 2 5 3 1-8 3-9-1z',teal),f('M12 7q0-6 8-6-1 5-6 7z',ice),f('m8 14 7-1-1 4 6 1-1 3H4v-2l6-2z',wood)),
 'sleeping-seal-doorstop':m('Sleeping seal doorstop',f('m2 17 3-4-4-3 5 1q5-7 11-4 4-6 6-1l-1 5-4 2q-5 6-16 4z',ice),f('m2 18 14-3 5 2-4 3-13 2z',slate),l('m17 8 2-1m-9 6 4 1'))
}

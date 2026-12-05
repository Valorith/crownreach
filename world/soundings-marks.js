// Broad cut-paper shapes echo each boat's rig or working deck at inventory size.
const keels={
 line:'M1 12l5 1 1 2 9 1 7-4-2 6-6 3-11-2z',
 long:'M1 16q8 2 14 0l8-5-4 7-7 2-8-1z',
 tub:'m2 14 11 2 9-2-3 6-11 1-5-3z',
 twin:'m1 13 10 2 10-3-2 4-9 3-8-3zm3 5 7 2 12-5-2 4-9 4-6-2z',
 up:'M1 10q5 7 11 6t11-7q-2 11-11 12Q4 21 1 10z'
}
const straw='#e7cb94',leaf='#88a89a',rust='#c98460',blue='#97b6c0'
const rows=[
 ['three-crowns-line','Three Crowns ship of the line','line',leaf,'M3 8h5l1 3H3zm0 4h6v3H4zM9 2h5v3H9zm-1 4h7v3H8zm0 4h8v4H8zm9-5h4v3h-4zm-1 4h6v4h-6z','M4 16l10 2 6-2'],
 ['needle-bow-frigate','Needle-bow frigate','long',blue,'m3 7 6-2 1 6-6 2zm10-4 4 1v6h-5zm4 10 4-5 1 3z','m6 12 1 4m7-6 1 5'],
 ['wren-sloop','Wren sloop','long',leaf,'m7 5 6 3 4 5-10 1z','M7 4v12'],
 ['twin-yard-brig','Twin-yard brig','tub',rust,'M3 3h6v4H3zm-1 5h8v5H2zm12-5h6v4h-6zm-1 5h8v5h-8z','M6 13v3m11-3v2'],
 ['leafblade-corvette','Leafblade corvette','up',leaf,'m3 7 4 6-5 1zm6-4 6 9-8 2zm7 2 6 5-6 2z',''],
 ['sandbar-oar-galley','Sandbar oar galley','long',rust,'M2 12V7q2-3 4 0v5z','m7 11-4 8m8-8-4 9m8-9-4 9m8-10-4 9'],
 ['looking-glass-tender','Looking-glass tender','twin',blue,'M2 8a5 5 0 1 1 10 0 5 5 0 1 1-10 0zm12 3a3 3 0 1 1 6 0 3 3 0 1 1-6 0z','m5 8 3-3m8 6 2-1'],
 ['moonhorn-vigil','Moonhorn vigil boat','up',blue,'M2 16Q0 6 7 3q-4 5 1 11zm13-3q6-4 2-11 9 5 4 12z',''],
 ['relay-house-packet','Relay-house packet','long',rust,'m2 11 3-3 4 3v4H2zm8-2 4-5 4 4v6h-8z','m19 12 1-10 3 2'],
 ['cairn-standard-float','Cairn standard float','tub',blue,'M5 14v-3h2V8h2V5h2V2h4v3h2v3h2v3h2v3z','M9 8h8m-10 3h12'],
 ['basket-creel-coble','Basket creel coble','tub',rust,'m3 8 2-2h4l2 6-2 3H4zm9 0 2-3h4l3 6-2 3h-6z','m5 9 4-1m6 0 3-1'],
 ['glass-well-gatherer','Glass-well gatherer','twin',leaf,'m4 11 9-7 7 3-9 7zm4 0 5-4 3 1-5 4z','M4 13V6q2-5 5-2'],
 ['tubline-banker','Tubline banker','long',blue,'M2 10q4-4 8 0l-1 4H3zm7-3q4-4 8 0l-1 4h-6zm6 4q3-4 7-1l-1 4h-5z','m16 7 3-5'],
 ['stockfish-rack-smack','Stockfish rack smack','long',leaf,'m4 7 2-4 2 4-2 5zm5 0 2-4 2 4-2 5zm5-1 2-4 2 4-2 5z','M2 14V4l18-2v11'],
 ['scallop-grading-punt','Scallop grading punt','tub',rust,'m2 13 13-9 4 2-11 9z','m6 10 4 2m0-5 4 2m0-5 3 2'],
 ['pollen-wing-skiff','Pollen-wing skiff','up',leaf,'m2 3 9 9-4 3-5-5zm20 0-2 8-7 4 1-6z',''],
 ['cord-cradle-canoe','Cord-cradle canoe','up',leaf,'M4 7h2l1 5h3l2-7h2l-2 10H6zm9 3 2 2h2l2-7h2l-2 9-5 1z',''],
 ['drovers-stock-flat','Drovers’ stock flat','tub',leaf,'M3 6h2v8H3zm6-2h2v10H9zm7-1h2v10h-2z','m4 7 13-3M4 11l13-3'],
 ['roof-tile-gabbard','Roof-tile gabbard','tub',rust,'m2 11 6-3 5 2-6 3zm6-5 6-3 6 2-6 4zm3 7 6-4 5 2-6 4z','m3 13 4 2 5-3m3-2 5-3'],
 ['lantern-sleeper','Lantern sleeper ferry','long',blue,'m2 10 3-4 13-1 3 3-2 5-15 2z','m6 9 1 2m4-3 1 2m4-3 1 2'],
 ['vellum-post-yawl','Vellum post yawl','long',rust,'M15 3l6 7-8 2zm-13 9 8-5 2 3-9 5z','m5 10 3 3m8-11-3 13'],
 ['amphora-wherry','Amphora wherry','up',rust,'M3 8h5q-2 2 1 4 1 5-4 4-5-2-1-5zm8-5h6q-2 3 1 6 2 5-3 6-7 0-3-7z',''],
 ['glaziers-twin-float','Glaziers’ twin float','twin',blue,'m4 13 5-10 11 1-5 10z','m7 11 4-6m0 6 4-6'],
 ['wayside-pilgrim-boat','Wayside pilgrim boat','long',leaf,'M2 10q2-9 6-6l7 1q-3 1-4 6z','M3 10v5m7-5v5m4-2q2-11 6-7v7'],
 ['bolt-spindle-lighter','Bolt-spindle lighter','tub',rust,'M3 4h7v2H9v7h2v2H2v-2h2V6H3zm10 3h7v2h-1v4h2v2h-9v-2h2V9h-1z','m5 8 3-1m7 4 3-1'],
 ['sapling-nursery-boat','Sapling nursery boat','tub',leaf,'M2 8q6 0 6 5-6 0-6-5zm5 1q0-5 5-6 1 6-5 6zm5-3q5 0 6 4-6 0-6-4zm5 0q0-5 4-5 1 5-4 5z','M7 15V8m10 6V5']
]
export const soundingsMarks=Object.fromEntries(rows.map(([id,name,keel,ink,device,detail])=>[id,{
  name,group:'Soundings fleet',art:'<path fill="'+straw+'" fill-rule="evenodd" d="'+device+'"/><path fill="'+ink+'" d="'+keels[keel]+'"/>'+(detail?'<path fill="none" d="'+detail+'"/>':'')
}]))

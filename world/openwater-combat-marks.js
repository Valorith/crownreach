// Original fleet portraits, drawn for Crownreach's 24-unit icon grid.
const sea='#578781', dark='#515e66', brick='#b2694e', flax='#efdbb3', gold='#d8a85f', timber='#a97954', sage='#90ab8a'
const shape=(ink,d)=>'<path fill="'+ink+'" d="'+d+'"/>'
const line=d=>shape('none',d)
const disc=(cx,cy,r,ink)=>'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+ink+'"/>'

export const combatMarks=Object.fromEntries([
  ['astrolabe-command-barge','Astrolabe command barge',
    shape(sea,'m1.5 15 8 1 12-5-1 6-9 5-8-3z')+
    shape(timber,'m3 11 5-4 6 1 1 6-7 3-5-2z')+
    shape(sea,'M2 12q0-6 5-7 5-2 8 3l-6 4z')+
    line('M7 5Q5 2 8 1q3 0 2 3')+
    shape(flax,'m14 13 4-3 3 1-4 3z')],
  ['skerry-patrol-smack','Skerry patrol smack',
    shape(brick,'m2 15 8 1 12-6-3 8-10 4-6-3z')+
    shape(gold,'M12 5 5 2 3 13l8 1z')+
    shape(brick,'m3 11 9 1-1 2-8-1z')+
    shape(flax,'m14 5 1 8 6-3z')+line('m11 16 2-13')],
  ['rimeguard-deckboat','Rimeguard deckboat',
    shape(dark,'m2 13 7 2 14-6-3 9-11 3-6-3z')+
    shape(sea,'M3 13q0-7 6-8 6-1 10 5l-8 5z')+
    line('M7 7q3 1 4 7m0-9q3 1 5 7')+
    shape(gold,'m8 6 .1-4 4-1 2 2-1 3z')],
  ['twinlight-picket','Twinlight picket',
    shape(sea,'m1 15 11-5-2 5-7 4zm6 4 15-9-2 6-10 6z')+
    shape(timber,'m3 14 4-3 7 3-4 3z')+
    line('m6 12 4-8 5 9m-10-7 14-4')+
    shape(gold,'M2 7 6 5l1 4-2 3-3-2zm14-4 4-1 2 4-2 3-3-1z')],
  ['muster-drum-galley','Muster drum galley',
    shape(gold,'M1.5 10 5 15l9-1 8-8q1 8-5 12l-8 3q-6 0-7.5-11z')+
    shape(brick,'m5 9 5-2 4 1-1 6-5 2-3-3z')+
    shape(flax,'m5 9 4-3 5 2-5 3z')+
    shape(brick,'m14 7 4-1 1 4-4 3z')+line('m5 16 4 6m5-8 6 6')],
  ['fanwing-coastguard','Fanwing coastguard',
    shape(sea,'m2 13 7 2 14-5-4 8-10 4-6-4z')+
    shape(sage,'m13 14-10-3 1-5 5-4 6-1 2 4z')+
    line('m4 7 9 7M8 3l5 11m2-12-2 12')+
    shape(brick,'m4 13 4-1 2 3-5 1z')],
  ['swiftwater-courier','Swiftwater fleet courier',
    shape(dark,'M1 16q8 1 22-7-2 7-10 10l-9 2z')+
    shape(flax,'m2 13 6-9 1 9zm7-1 6-11 2 10z')+
    shape(brick,'m17 4 5 4-4 3z')+line('m8 4 1 12m6-14 2 11')],
  ['gatehouse-watchfloat','Gatehouse watchfloat',
    shape(dark,'m2 16 11-6 9 3-1 5-11 4-8-3z')+
    shape(gold,'m2 15 12-6 8 4-12 6z')+
    shape(brick,'M4 14V8l2-1 1 2 2-1V6l3-1v8l-4 2zm10-4V5l2-1 1 2 2-1V3l2-1v8l-4 2z')+
    line('m10 8 5-2')]
].map(([id,name,art])=>[id,{name,group:'Naval',art}]))

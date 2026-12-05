// Cut-paper profiles: the identifying working gear stays above the gunwale at 24px.
const ink='#51493c', straw='#e3c589', sea='#69958a', clay='#bf795b', ice='#a7c4c8'
const shape=(d,fill)=>'<path d="'+d+'" fill="'+fill+'"/>'
const line=d=>'<path d="'+d+'" fill="none" stroke="'+ink+'"/>'
const ring=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>'
const keels={
  cutter:'M2 15q5 2 10 1l10-4-3 7-11 2-4-2z',
  punt:'m2 15 9 1 11-2-2 6-13 1-5-3z',
  twin:'m1 13 9 2 11-4-2 4-8 3-8-2zm2 5 8 1 12-5-2 5-10 4-6-2z',
  surf:'M1 11q4 5 10 5 6 0 12-7-1 10-9 12-9 0-13-10z'
}
const marks=[
  ['boarding-cutter','Boarding cutter','cutter',sea,shape('m14 3-8 7-2 4 10-3z',straw)+line('M15 2v13m-8 2 3 3 5-1')],
  ['messenger-line-boat','Messenger line boat','punt',sea,ring(9,11,6,straw)+ring(9,11,3,clay)+line('M10 11q3 2 5 1l5-2')],
  ['bridle-tow-cat','Bridle tow catamaran','twin',clay,shape('m4 14 4-1 5-8 4 1-2-3-4 1z',straw)+ring(15,8,2,sea)],
  ['surf-rescue-doubleender','Surf rescue double-ender','surf',clay,line('m6 4 11 11M5 6l3 2m10-5L8 16')+ring(8,13,3.4,straw)],
  ['awning-litter-launch','Awning litter launch','punt',ice,shape('M3 10q1-6 6-6h4q4 1 5 6l-5 1-6-2z',straw)+line('M5 10v4m11-3v4m-9-1 12-1')],
  ['leadline-surveyor','Leadline survey boat','cutter',sea,line('m5 14 5-11 3 11M10 4l8-1v7')+shape('m18 10-2 4h4z',clay)],
  ['shoal-lightship','Shoal lightship','punt',clay,shape('m9 15 2-8h5l2 8z',straw)+shape('m9 6 4-4 5 4-2 2h-5z',sea)+line('M12 8v3m3-3v3')],
  ['seam-caulk-punt','Seam caulking punt','punt',sea,shape('m2 12 5-5 5 4v4H3z',clay)+shape('M12 10h8l-1 4-3 1-3-2z',straw)+line('m13 9 3-5 3 5')],
  ['wreck-sheer-float','Wreck recovery sheer float','twin',sea,line('M4 14V4l13-2v11M8 5v5m6-6v5')+shape('m6 10 10-1-1 3-7 1z',straw)],
  ['bilge-pump-float','Bilge pump float','punt',sea,shape('M5 14V8q0-4 4-4t4 4v6z',clay)+line('m11 10 6-4 2 1m-6 5q5-4 8 1v4')],
  ['mist-veil-scout','Mist veil scout','cutter',ice,shape('m2 14 6-8 9 7z',sea)+line('M18 11V3l-3 2 3 1')],
  ['rookery-dispatch-boat','Rookery dispatch boat','cutter',sea,shape('m2 7 5-4 5 4z',clay)+line('M4 8v7m6-7v7m7-2V9')+shape('m13 6 4 1 2-4 3 2-2 1q1 5-4 4z',ink)],
  ['twin-pennon-screen','Twin pennon screen','twin',ice,shape('m5 2 4 10-7 1z',straw)+shape('m16 1 3 10-9 2z',clay)],
  ['bronze-bell-watch','Bronze bell watch','punt',clay,line('M5 15V3h14v11')+shape('M8 11q2-1 2-5h4q0 4 3 5v1H8z',straw)+ring(12,13,1.1,ink)],
  ['baldachin-muster-ark','Baldachin muster ark','surf',sea,shape('m2 9 9-6 10 5-1 3-3-1-3 2-3-1-4 2-2-2z',clay)+line('M5 11v5m12-5v3')],
  ['funnel-trap-skiff','Funnel trap skiff','cutter',clay,shape('m3 8 9-4 3 2-1 4-10 3z',straw)+shape('m5 13 9-4 4 2-2 3-10 2z',straw)+line('m11 5 2 4m1 1 1 3')],
  ['ribbonweed-rake','Ribbonweed rake boat','twin',sea,line('m5 15 12-9m-4-3 8 6m-8-6-3 4m6-2-3 4m6-2-3 4m5-2-3 4')],
  ['corkline-net-drifter','Corkline net drifter','cutter',sea,shape('m3 4 13 3-2 7-9-1z',ice)+line('m4 5 8 8m-4-8 6 6M6 12l6-6')+ring(4,4,1.5,straw)+ring(15,6.5,1.5,straw)],
  ['high-quay-stair-ferry','High-quay stair ferry','twin',sea,shape('M2 15h3v-3h4V9h4V6h7v4h-5l-8 7z',straw)+line('m4 10 12-8 4 1')],
  ['orchard-hive-ferry','Orchard hive ferry','cutter',clay,shape('M3 14q0-8 4-8 4 1 4 8z',straw)+shape('M10 14q0-10 4-10 5 0 5 10z',straw)+line('m4 11 5-1m3-2 4-1m-5 5 7-1')]
]
export const roadsteadMarks=Object.fromEntries(marks.map(([id,name,keel,paint,device])=>
  [id,{name,group:'Roadstead flotilla',art:device+shape(keels[keel],paint)}]))

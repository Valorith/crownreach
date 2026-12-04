// Each 24-unit drawing follows the profile or working face of its own model.
const wood='#b5835b',sand='#efdcb2',sea='#548780',rust='#bb7058',gold='#dbac5e'
const path=(color,d)=>'<path fill="'+color+'" d="'+d+'"/>'
const groups={naval:'Naval',road:'Overland Logistics',water:'Waterworks'}
const rows=[
 ['shoal-scow','Shoal freight scow','naval',path(sea,'m2 15 7 1 13-5-3 8-13 2z')+path(sand,'m2 11 1-6 6-1 5 6-7 3z')+path(wood,'m5 12 1 5m6-7 1 4m1-3 5-2 2 4-6 2z')],
 ['outrigger-ferry','Outrigger ferry','naval',path(sea,'M2 16Q9 9 21 8q-3 8-16 11z')+path(wood,'m7 12 6 6m0-9 6 6m-8 6q5-6 11-7-3 6-11 7z')+path(sand,'m7 12 3-10 6 7z')],
 ['shell-dredge','Shell dredge basket','naval',path(wood,'m3 10 11-7 7 5-12 8z')+path(sea,'m4 11 5 10 10-6 2-7-12 7z')+path('none','m8 10 7-4m-3 10 2 3m2-5 2 3')],
 ['creel-pot','Lobster creel','naval',path(gold,'M2 16q1-8 6-10l6-2q6 1 8 11l-9 5z')+path('none','M6 9q5 0 8 10m-4-14q6 2 8 12M3 14l7 3m4-5 6-3')+path(sea,'M4 15q0-6 3-5l3 6z')],
 ['sounding-reel','Sounding reel','naval',path(wood,'m3 19 2-13 3 1-1 13zm11-1 1-12 3 1 .5 12z')+path(sea,'m6 8 9-2 1 7-9 2z')+path('none','m16 8 4-2v10')+path(gold,'m20 15 2 5-5 1z')],
 ['fog-bell','Harbour fog bell','naval',path(wood,'m2 21 3-18h14l3 18h-3L16 6H8L5 21z')+path(gold,'M8 15q2-2 2-6 3-5 5 0l2 6zm3 2h4l-2 2z')],
 ['slipway-cradle','Slipway cradle','naval',path(wood,'m2 18 11-14 2 1L5 21zm6 2L19 6l2 1-10 15z')+path(rust,'m5 14 4-1 4 3-4 1zm6-7 4-1 3 3-4 1z')+path('none','m3 11 2 4m12-5 3-3')],
 ['tide-staff','Graduated tide staff','naval',path(sand,'m9 2 6-1-1 20-5 1z')+path(rust,'m9 6 6-1v3l-6 1zm0 7 6-1v3l-6 1z')+path(sea,'m2 20 4-1 4 1 6-2 6 1-2 3H3z')],
 ['sail-loft-frame','Sail drying frame','naval',path(wood,'M2 21 4 4l16-2 2 18-3 1-2-16L7 7 5 22z')+path(sand,'m7 8 10-2q0 7 2 10l-6-1-5 3z')+path('none','m10 8 3 7')],
 ['stern-lantern','Stern lantern','naval',path(wood,'m6 8 4-4 6-1 3 4-6 3z')+path(gold,'m6 8 7 2 6-3-2 11-6 3-4-3z')+path('none','m13 10-2 11m-3-6 4 2 5-2m-7-9q-1-6 4-4l1 2')],
 ['sweep-rack','Sweep oar rack','naval',path(wood,'m3 21 5-16 3 1-6 16zm6-1L16 3l2 1-6 17z')+path(sea,'m6 9 1-7 4 1-1 7zm8-2 2-6 4 1-3 6z')+path(rust,'m2 14 19-3v3L3 17z')],
 ['float-stage','Pontoon landing stage','naval',path(sea,'m2 16 11-6 8 4-10 8z')+path(wood,'m2 12 12-6 8 4-12 7z')+path('none','m6 11 8 4m-4-7 8 4M4 13V7m15 4V5')],
 ['mooring-dolphin','Tripod mooring dolphin','naval',path(wood,'m3 21 7-18 2 1-5 17zm8-1 1-18 3 1v17zm7-1L14 4l2-1 6 15z')+path(gold,'m7 10 10-2 1 4-12 2z')+path('none','m4 22 5-1 4 1 7-2')],
 ['sheer-legs','Quayside sheer legs','naval',path(wood,'m2 20 10-18 2 1-8 18zm16 0-6-16 3-2 7 18z')+path('none','M13 4v10')+path(gold,'m11 14 4-1 1 5-3 3-3-2z')],
 ['quay-barrow','Two-wheel quay barrow','road',path(wood,'m2 8 2-4 3 1 1 7 14-3-1 3-14 5z')+path(sea,'M4 16a4 4 0 1 0 8 0 4 4 0 1 0-8 0z')+path(gold,'m8 8 6-2 3 4-7 2z')],
 ['hamper-yoke','Twin-hamper yoke','road',path(wood,'m2 7 9-4 10 2v3l-10-2-8 4z')+path(gold,'m2 13 7-2 1 8-6 2zm13-2 7-2-1 9-6 1z')+path('none','m4 9 1 4m13-6 1 4')],
 ['runner-sledge','Freight runner sledge','road',path(wood,'m2 13 12-6 7 4-12 6z')+path(sea,'m3 16 6 3 13-7q1 5-4 6l-9 4-7-3z')+path('none','m7 14 1 4m8-6v3')+path(sand,'m6 10 4-6 6 3 1 4-8 2z')],
 ['parcel-sling','Parcel sling frame','road',path(wood,'m2 21 8-18 3-1-7 19zm17-1L12 5l2-2 8 16z')+path(sea,'m6 15 6-6 7 5-6 6z')+path('none','m12 4-1 6m-2 6 4 3')],
 ['brick-culvert','Brick arch culvert','water',path(rust,'M2 19V9q7-10 19-2v11l-5 3q1-14-6-8-3 2-3 8z')+path(sea,'m5 21 8-5 4 2-5 5z')+path('none','m3 11 5 2m-2-7 4 4m3-7v5m4-4-2 5')],
 ['chain-lift','Bucket chain lift','water',path(wood,'m3 20 4-2 11-16 4 2-13 17z')+path(sea,'m3 15 5 1-1 4-4-1zm5-6 5 1-2 4-4-1zm5-6 5 1-2 4-4-1z')+path('none','m16 12 4 8m-1-15 3 3')]
]
export const landingMarks=Object.fromEntries(rows.map(([id,name,pack,art])=>[id,{name,group:groups[pack],art}]))

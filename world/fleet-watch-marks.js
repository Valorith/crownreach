// Small-scale fleet portraits share the ship palette and the characteristic profile of their model.
const plank='#ae7b51', canvas='#efdcb6', sea='#518780', rust='#b46b50', gold='#d6aa61', dark='#53636a'
const path=(color,d)=>'<path fill="'+color+'" d="'+d+'"/>'
const disk=(x,y,r,ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+ink+'"/>'
export const watchMarks=Object.fromEntries([
  ['tideward-escort','Tideward shield escort',
    path(sea,'M2 14 9 15 22 9q-1 9-13 12l-5-2z')+path(rust,'m2 12 2-6 6-2 4 5-5 4z')+path(canvas,'m5 7 2-1 4 5-2 1z')+
    disk(9,16.5,2,rust)+disk(14,15,2,rust)+disk(18,12.6,1.8,rust)+path(gold,'M15 11V3l5 1-5 3z')],
  ['tern-scout','Tern pennant scout',
    path(sea,'m2 17 14-6-4 5-8 4zm5 2 16-10-3 6-10 7z')+path(plank,'m3 14 12-5-4 4-7 3z')+
    path(canvas,'m16 2-2 10-7 3 3-4-5 1z')+path(sea,'m11 9 4-6-1 4z')+path(rust,'m15 3 5-2-2 3z')],
  ['council-flagship','Council fleet flagship',
    path(dark,'m1 14 6 2 15-6-3 8-10 4-7-2z')+path(sea,'m2 10 6-3 4 2-2 6-7 2z')+path(gold,'m2 10 5-4 5 2-4 3z')+
    path('none','M13 13V2')+path(canvas,'m9 4 10-1-1 7-5 2-3-1z')+path(sea,'m15 4 3-1-1 6-3 2z')],
  ['lift-net-catamaran','Lift-net catamaran',
    path(sea,'m1 15 12-6-2 5-8 4zm6 4 15-10-2 7-11 6z')+path(plank,'m4 13 6 3-1 2-7-3z')+
    path('none','m4 13 11-11 5 12m-5-12-1 6')+path('#a6b8a0','m8 10 6-4 5 4-2 4-4 1z')+path('none','m11 9 5 4m0-5-5 5')],
  ['pot-hauler','Coldwater pot hauler',
    path(rust,'m2 15 7 1 13-6-3 8-10 4-6-3z')+path(canvas,'m10 9 7-3 3 2-1 5-8 3z')+
    path(sea,'m9 9 7-5 5 2-4 3z')+path(dark,'m13 10 4-1v2l-4 2z')+
    path(gold,'m2 12 3-2 4 1 1 4-4 1-4-1z')+path('none','M5 10V5l5-2')]
].map(([id,name,art])=>[id,{name,group:'Naval',art}]))

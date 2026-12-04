// Matching 24-unit marks for working fleet models. Keep the canopy, hatch, sail, floats and wheel legible at inventory size.
const timber='#b68258', clay='#b8664e', green='#54877f', straw='#e8ca89', dark='#53575a', pale='#efdfba'
const face=(fill,d)=>'<path fill="'+fill+'" d="'+d+'"/>'
const stroke=d=>face('none',d)
const c=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>'

export const tradeMarks=Object.fromEntries([
  ['awning-ferry','Awning passenger ferry',
    face(green,'M2 16 17 15l5-3-2 5-5 4-10-1z')+
    stroke('M5 16V9m5 7V9m7 6V7')+
    face(pale,'M2 9 5 5l11-2 5 3 1 2-15 4z')+
    face(clay,'m8 5 3-1 5 5-3 1z')+stroke('M3 18 1 20') ],
  ['grain-coaster','Hatchback grain coaster',
    face(clay,'M1 13q8 4 15 1l7-6-2 8q-4 6-13 6-4-1-7-9z')+
    face(straw,'m4 13 2-4 8-1 4 5-4 3-9-1z')+
    stroke('m9 9 2 6m2-7 2 6M18 11l-1-9m0 2-7 3') ],
  ['dispatch-canoe','Lateen dispatch canoe',
    face(timber,'M1 16q7 3 14 1l8-6-3 7-6 3-9-1z')+
    face(pale,'M3 13 18 2l-4 14-7-1z')+
    face(green,'m8 15 10-13-5 14z')+stroke('m3 13 15-12') ],
  ['line-fisher','Spread-boom line fisher',
    face(straw,'m2 15 12 1 8-5-2 7-6 4-9-2z')+
    face(clay,'m9 14 1-5 6-2 3 5-6 4z')+face(green,'m9 9 1-3 6-1 3 2-7 3z')+
    stroke('M8 15 3 4v6m4 5 13-12v5')+c(3,11,1.2,'#deb05f')+c(20,9,1.2,'#deb05f') ],
  ['paddle-tug','Sidewheel tow tug',
    face(straw,'M2 13 15 13l7-4-1 7-6 4-11-2z')+
    face(green,'M11 13V7l5-2 3 2v6l-5 2z')+face(pale,'m10 7 2-3 6-1 3 3-7 3z')+
    c(8,16,4.5,clay)+c(8,16,1.3,pale)+stroke('m8 12v2m0 4v2m-4-4h2m4 0h2M3 12V8m-1 1h3') ]
].map(([id,name,art])=>[id,{name,group:'Naval',art}]))

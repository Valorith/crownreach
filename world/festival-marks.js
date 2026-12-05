// The engraved detail follows the identifying form of each parcel miniature.
const timber='#bd9063', clay='#ca7e58', linen='#ecdeb7', teal='#5c9386', amber='#deb55c', leaf='#9aa869', ice='#aacdd5', slate='#788896'
const shape=(d,fill)=>'<path d="'+d+'" fill="'+fill+'"/>'
const line=d=>'<path d="'+d+'"/>'
const mark=(name,...parts)=>({name,group:'Culture, faith and festivals',art:parts.join('')})
export const festivalMarks={
 'harbour-lyre':mark('Harbour lyre',shape('M3 3h18l-2 9q-1 8-7 10-7-1-8-10zm3 3 1 7 5 3 5-3 1-7z',timber),line('M8 5l1 10m3-10v11m4-11-1 10')),
 'tide-ring-quoits':mark('Tide-ring quoits',shape('M2 15q10-7 20-2v5Q12 24 2 20z',amber),shape('M4 16q3-4 8-1 2 4-5 5-5 0-3-4zm10-3q2-4 6-2 2 3-2 5-4 1-4-3z',teal),line('M8 17V8m9 5V3')),
 'homecoming-keel-arch':mark('Homecoming keel arch',shape('M2 21v-7Q4 7 10 3h4q7 5 8 12v6h-4v-7l-6-7-6 7v7z',timber),shape('M10 2h5v5h-5z',teal),line('M12 7v4m0 0q5 3 0 5-5-2 0-5')),
 'shell-light-litter':mark('Shell-light litter',shape('M7 17 5 10l4-5h6l4 5-2 7z',linen),line('M10 5q-1-5 3-4l1 4m-4 2-1 5 2 5m3-10 2 5-2 5'),shape('M2 18l13-2 7 2-13 3z',teal),line('m2 21 5-2m9 2 5-2')),
 'sailcloth-puppet-booth':mark('Sailcloth puppet booth',shape('M3 4h18l-1 4h-2v7H6V8H4z',clay),shape('M3 15h18v6H3z',teal),shape('M7 15v-3q-2-3 1-4 4 0 2 4l2 3zm6 0 2-4q-2-3 1-4 3 0 2 3v5z',linen)),
 'ochre-jar-drums':mark('Ochre jar drums',shape('M2 11h7l1 4-2 6H4l-2-6zm6-6q4-3 8-1l2 9-4 6h-4L8 9zm8 8q4-2 6 0l-1 7h-4l-2-4z',clay),line('m3 12 5 1m1-6 7-1m1 9 4-1')),
 'six-pit-seed-court':mark('Six-pit seed court',shape('m2 8 16-5 4 12-17 6z',timber),...[[6,10],[11,8.5],[16,7],[8,15.6],[13,14],[18,12.5]].map(([x,y])=>shape('M'+x+' '+y+'c-2 0-2 3 0 3s2-3 0-3z',amber))),
 'first-shade-crown':mark('First-shade crown',shape('M2 9q3-4 10-7 8 3 10 7v2H2z',amber),line('M12 10v12m-5 0h10'),shape('M3 11h3l-1 6-2 1zm15 0h3l-1 5-2 1z',teal),line('M9 12v3m6-3v5')),
 'feast-carpet-trestle':mark('Feast carpet trestle',shape('m2 8 12-5 8 4-13 5z',timber),shape('m5 7 9-3 5 4-9 4v7l-5-3z',clay),line('m8 6 5 4m-3-5 6 4m-9 4 2 1m-3 3v3m3-2v3m9-12v8m-15-7v6')),
 'split-sun-door':mark('Split sun door',shape('M2 20 3 9l7-7 1 5-4 5 1 8zm14 0 1-8-4-5 1-5 7 7 1 11z',amber),shape('m3 20 9-3 9 3-9 2z',clay)),
 'reedwing-pipes':mark('Reedwing pipes',shape('M2 13h3v-2h3V9h3V7h3V4h3V2h4l-2 18-15 2z',timber),line('m6 13 1 5m3-7 1 6m3-8v7m3-10-1 9'),shape('m3 17 17-4v3L4 20z',teal)),
 'fan-mask-rest':mark('Fan-mask rest',shape('M8 13 2 8l4-1-2-5 6 3 2-4 3 5 6-4-1 6 3 1-6 5z',leaf),shape('M6 11q6-4 12 0 0 7-6 11-6-4-6-11z',clay),line('m8 13 2 1m4 0 2-1m-5 4 1-3')),
 'leaf-light-steps':mark('Leaf-light steps',shape('M2 16h5v-5h6V6h7v12L6 22H2z',timber),line('m8 15 10-3m-4-2 5-2'),shape('M9 11q-5-2 0-7 4 5 0 7zm7-5q-3-2 0-5 4 3 0 5z',linen)),
 'vine-swing-portal':mark('Vine-swing portal',shape('M2 21 4 3l16-1 2 18-3 1-2-16L7 6 5 21z',timber),line('m9 6 1 10m5-10v9'),shape('m8 16 8-2 2 2-8 3z',clay)),
 'four-rains-bowl-tree':mark('Four Rains bowl tree',line('m12 22-1-9 2-8m-2 12-6-4m7 0 6-3m-6-1L7 7'),shape('M1 11h8q-2 7-8 0zm13-3h8q-2 7-8 0zM3 4h7Q8 10 3 4zm7-3h6q-2 6-6 0z',teal)),
 'fork-scroll-fiddle':mark('Fork-scroll fiddle',shape('M5 13q-2-6 3-5l3 2 2-4-1-4 3 2 3-1-2 4-4 6q5 9-3 9-9-1-4-9z',timber),line('m7 18 7-12m2 14 6-13q1-4-1-5')),
 'pebble-slide-end':mark('Pebble slide end',shape('M2 16q2-5 9-3l2 4q-3 4-10 3zm10-7q2-4 8-2l2 4q-3 3-9 1z',slate),line('m5 14 1-4 4 1m5-3 1-4 4 1m-9 17 7-6'),shape('m16 17 2-6 4 3-3 5z',linen)),
 'ice-light-window':mark('Ice-light window',shape('M2 20V8l10-7 10 7v13H2zm4-2h12V9l-6-4-6 4z',slate),shape('m7 17 1-7 2-2 1 9zm5 0 1-11 2 2 1 9z',ice)),
 'story-cloak-keeper':mark('Story-cloak keeper',shape('M7 10q-2-9 5-9 7 0 6 9l-3 3H9z',linen),shape('M8 9q4 2 7 0 5 6 5 12-9 3-17-1z',teal),line('M6 17q6 3 12 1M9 5q3-3 6 0l-1 3h-3zm12 5-1 12')),
 'midwinter-spoon-chime':mark('Midwinter spoon chime',shape('M2 21V4l19-2v19h-3V6L5 7v14z',timber),line('M8 7v7m4-8v5m4-6v4'),shape('M6 15q2-4 4 0 1 6-3 4zm4-3q2-4 4 0 0 6-3 4zm4-2q2-4 4 0 0 5-3 4z',amber))
}

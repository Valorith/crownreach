// Hand-drawn pocket marks, in the same order as the regional model shelf.
const mint='#97b2a4', linen='#eddcb2', sea='#55928b', clay='#c77e59', gold='#d8ad61',
  wood='#a67a55', leaf='#8da971', ice='#a1c6cf', slate='#85929a', snow='#e6ece3'
const shape=(d,fill)=>'<path d="'+d+'" fill="'+fill+'"/>'
const line=d=>'<path d="'+d+'"/>'
const mark=(name,...art)=>({name,group:'Land military and fortifications',art:art.join('')})
export const watchyardMarks={
 'shell-crown-turret':mark('Shell-crown turret',shape('M5 21l2-12 10-1 2 13z',mint),shape('M4 9V5q0-4 3-2l1 4 2-1V3q2-3 4 0v3l2 1 1-4q3-2 3 2v5l-8 2z',linen),shape('M10 21v-5q2-4 4 0v5z',sea)),
 'gull-lantern-warden':mark('Gull lantern warden',shape('M2 21l3-10 7-1 3 11z',sea),shape('M5 9q-1-6 6-5l3 4-2 4H7z',clay),shape('M2 7l4-2-2-4 5 3q4-2 7 3z',linen),line('m13 13 4-1q2-4 3 1'),shape('M16 13h6l-1 7h-4z',gold)),
 'tabard-folding-chest':mark('Tabard folding chest',shape('M2 11V4l17-2 2 7-15 5z',sea),shape('M2 12l15-3 5 3v7L6 22l-4-3z',wood),shape('m9 12 5-1 3 2v5l-4 1v-5z',clay),line('m4 13 3 2 5-1')),
 'castle-curve-return':mark('Curved shell-wall return',shape('M2 9l5-1v3l3-1V6l4-2 1 4 2-2V2h4v11q-4 7-18 9z',mint),line('M3 14q11 0 17-7m-9 7 1 5m4-8 1 5')),
 'muster-boot-scraper':mark('Muster boot scraper',shape('m2 17 14-4 6 4-14 5z',slate),line('M4 17V7m0 5 12-2m0 4V5'),shape('M16 12h4v4l2 1v2l-7-1v-3z',wood),line('m7 17 1-3m2 2 1-3')),
 'sunstep-yard-gate':mark('Sunstep yard gate',shape('M2 21V9h3V6h4V3h6v3h4v3h3v12h-6v-8l-2-2h-4l-2 2v8z',clay),shape('M3 11V8h4V5h10v3h4v3h-5l-2-3h-4l-2 3z',gold),line('M4 17h3m10-2h3')),
 'sun-mask-rollkeeper':mark('Sun-mask rollkeeper',shape('M5 21l1-9 8-3 5 12z',clay),shape('M5 7l3-2 3-4 4 2 4 4-2 5-5 2-5-3z',gold),line('m8 8 7-1'),shape('m2 14 7-2 2 7-7 2z',linen),line('m5 16 3-1')),
 'shade-jar-arcade':mark('Shade-jar arcade',line('M4 20V6m15 14V6'),shape('M2 5l16-3 4 4q0 4-4 2-2 3-5 1-3 3-5 1-4 2-6-1z',linen),shape('M6 13h4l-1 2q5 4 0 6H6q-4-3 1-6zm8-1h4l-1 3q4 4 0 5h-3q-3-3 1-5z',clay)),
 'bobbin-practice-doll':mark('Bobbin practice doll',shape('M9 6q-1-5 4-5 5 1 2 6l-1 2 6-1 1 3-7 2 1 4H9l1-4-7 1-1-3 9-2z',linen),shape('M5 19q1-5 7-4 7-1 8 4-1 4-8 3-6 1-7-3z',clay),line('m9 12 6-1')),
 'crescent-kit-corral':mark('Crescent saddle corral',line('m3 21 4-12 4 12m5-1 3-13 3 12'),shape('M3 5q3-2 5 3 6 4 10-4l2 1q2 11-8 11Q5 16 3 5z',wood),shape('m10 12 6 1-1 7-5-1z',clay)),
 'frog-eave-watchbox':mark('Frog-eave watchbox',shape('M5 12h14v8l-14 1z',wood),shape('M8 13h7v6H8z',linen),shape('M2 12q1-6 4-6-1-5 3-4 2 0 2 3h3q2-5 5-2 1 1 0 4l3 4-8 2z',leaf),line('m7 5 1 0m8-1 1 0')),
 'turtle-mantle-page':mark('Turtle-mantle page',shape('M3 17Q1 8 9 7q8-2 11 8l-4 6-9-1z',leaf),shape('M8 9q-1-5 4-5 5 0 5 4l-2 4H9z',clay),shape('M5 7q2-2 4-3 2-5 5-2l1 2 4 3z',mint),shape('m9 13 7-1-2 7-5-1z',sea)),
 'sling-cot-bay':mark('Sling-cot bay',line('M3 20V4m18 16V3M1 20h5m12 0h5'),shape('M3 6q8 12 18-1-3 14-11 11-4-1-7-10z',sea),shape('m13 10 4-3 1 3-4 3z',mint)),
 'reed-pace-hoops':mark('Reed pace hoops',shape('M2 14q0-6 4-6 4-1 4 5 0 6-4 6-4 0-4-5zm2 0q0 3 2 3t2-4q0-3-2-3t-2 4z',gold),shape('M10 11q0-8 6-9 6-1 6 8t-7 10q-5 0-5-9zm3 0q0 6 3 6 4-1 4-7 0-5-4-5-3 0-3 6z',wood),line('M2 21h8m3 0 8-1')),
 'cloak-drying-heron':mark('Heron cloak stand',line('M11 21V5m-5 16h11M3 13l16-4'),shape('m4 12 6-1-1 8-6 1zm9-3 5-1 2 6-5 1z',sea),shape('M9 7Q8 1 12 2q3-1 3 2l7 1-8 2z',mint)),
 'snowhood-wall-elbow':mark('Snowhood wall elbow',shape('m2 11 8-7 12 3v9l-10-2-6 7-4-2z',slate),shape('m2 10 3-3 1-4 3 1 1-3 4 1v3l4 1 1-2 3 1v4L11 7l-6 7z',snow),line('m6 15 4-5m4 1 4 1')),
 'owl-gate-finial':mark('Owl gate finial',shape('M6 16 4 3l5 2q3-2 6 0l5-3-1 12q-2 5-7 5z',snow),shape('M4 21v-3h15l2 4z',slate),line('M6 8q3-2 5 2m2 0q2-4 5-3m-7 4 1 3 2-3')),
 'felt-muster-bear':mark('Felt muster bear',shape('M4 21q-2-7 2-9-4-2-2-6 1-3 4-2l2-1h5l2 1q4-1 4 3 0 3-3 4 4 4 3 10z',snow),shape('M8 4V2h7l1 3z',slate),shape('m5 15 2-3 11 7-2 3z',clay),line('m10 9 3 0-1 2z')),
 'winter-rollcall-board':mark('Winter rollcall board',line('m3 21 4-13m11 13 2-14'),shape('m4 6 16-2v11L4 18z',sea),shape('M2 5l18-3 2 3L3 8z',snow),line('m8 10 0 5m4-6v5m4-6v5m-9-2h2m2 1h2m2-3h2')),
 'mitten-warming-wheel':mark('Mitten warming wheel',line('M12 21V4m-6 17h12M3 6l9 3 8-5'),shape('M2 7l4 1v3l2-1q2 5-3 6-4 0-3-4zm15-1 4-1 1 4q0 5-4 5-4-1-3-5l2 1z',ice),shape('M10 10h4v3l2-1q1 5-3 6-4 0-3-5z',clay))
}

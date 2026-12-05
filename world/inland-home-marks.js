// Original single-cell enamel signs based on the silhouettes of the matching dwellings.
const snow='#e2ebe5',ice='#acbdc9',moss='#85947c',clay='#cb896b',sand='#e2bb8e',wood='#a77d5b',shadow='#5b6264',teal='#678782'
const p=(fill,d)=>'<path fill="'+fill+'" d="'+d+'"/>'
const stroke=d=>p('none',d)
const entries=[
  ['turf-door-dugout','Turf-door dugout',
    p(moss,'M1 17 4 12 8 8 16 7l5 3 2 6-7 2-9 3z')+p(snow,'m3 13 3-5 5-3 7 .2 4 3-5 3-4-1-5 1z')+
    p(wood,'m6 14 5-2 4 .8v5.5l-3.7 2.2L6 19z')+p(shadow,'m8 16 2.4-1.5 1.8.5v4l-3 1z')+
    p(ice,'m4.8 14 5.7-3 5.2.8.7 2-5.7-.8-5.4 2.3z')+p(shadow,'m15.5 7-.3-3 1.8-.4.6 3z')],
  ['high-gable-loft','High-gable loft',
    p(wood,'m3 12 7-9 10 6v9l-9 3-7-2z')+p(teal,'m1 14 8-12 4-1 9 10-6 3-6-8-6 10z')+
    p(snow,'m9 2 4-1 8.7 9-5 2.1-6-7-3.8 5z')+
    p(shadow,'m5.5 15 2.4-.8 1.5.8v4l-3.2-.4z')+p(sand,'m11 11.8 1.8 2.1-3.7.3z')+
    stroke('m4.9 18-1.6 4m4.2-3.6-1.3 4M15 20v2m4-3.7v2')],
  ['whaleback-hearth-hall','Whaleback hearth hall',
    p(wood,'M1 15q1-7 10-11 5-1 8.6 4l3 5v4.4L9 22l-7-2z')+
    p(snow,'M1 15Q2 8 11.5 3.7q6.8-1 10.9 9l-13 5.1Q7.6 11.5 4.8 12L2 16z')+
    stroke('M7.7 6.7q5 .2 7.3 8.7m-1.7-11q4.9 1.3 6.2 9.1')+
    p(teal,'m9 5.9 1.8-3.4 5.7-1.4 2.4 1.5-1 1.7-4.9 1.9z')+p(shadow,'m3.2 17 2.2-1.6 1.7 1.3v3.6l-3.9-1z')],
  ['snowbridge-tenements','Snowbridge tenements',
    p(ice,'m2 12 5-5 4 2.5v9.7l-5 2.1-3.8-1.8z')+p(snow,'m1 12 4-6 4-1.3 4 5-4 2.4-3.4-2.8-2.1 4z')+
    p(wood,'m14 8 4-4 4 3v10.6l-5.5 2.1-2.8-1.3z')+p(snow,'m12.8 8.6 3.9-6.3 3.9-.9 3 4.6-3.6 2.4-2.6-2.8-2.6 4z')+
    p(teal,'m9.1 14.2 6.7-2.7v3.3L9.1 18z')+stroke('m11 14.3 2.9 1.2M5 15v1.6m12.7-6.2v1.8')],
  ['snowshoe-porch','Snowshoe porch',
    p(wood,'m2 11 3-1v9l15-3.5V8.7l1.8-1.2.6 10.4L5 22l-2.7-1z')+
    p(snow,'m1 9 6.1-4L19 3.3l4 2.8-.6 2-15.3 3.8-5.8-.9z')+p(teal,'m5 16.1 11-3.3 3 .9-11 3.8z')+
    p(sand,'M7 21 5 16q-2-4.8 1.4-5.3 2.8.3 2.4 4.5zm5.6-1.8-1-4.7q-1.3-4.8 2.1-5.4 3.1.7 1.2 5.4z')+stroke('m5.7 13.2 2.3 2.1m4.4-3.7 2.1 2')],
  ['sunclay-cone-home','Sunclay cone home',
    p(clay,'M1.5 17q3.1-3.6 5.5-10L10.9 2h2.1l3.3 5.7q2.8 6 5.7 8.1l-1.3 3.1L9 21l-6-1z')+
    p(sand,'m7.8 7.2 3.1-5.3 2.3.2 2.3 4.4-2.1-.5-2.5 1z')+
    p(sand,'m9 16 4.2-2.7 6.4.9-.4 4.5-6 2.9-4.6-1.4z')+p(shadow,'m11.3 17.3 2.4-1.3 1.7.6-.2 3.4-3 1z')],
  ['split-windcatcher-house','Split-windcatcher house',
    p(sand,'m2 13.4 6.1-3.6 13.8 1.8-.3 6.8-9.8 3.2-9.8-2.1z')+p(clay,'m1.5 13 7-3.9 13.7 1.8-.2 1.7L12 16z')+
    p(sand,'m5.4 4.6 4.5-2 5 .8-.1 9.1-5.4 2.4-4.1-1.8z')+p(shadow,'m6.7 5.8 2.5-.8 3.8.2-.4 3.4-5.7 1.4z')+stroke('m10 5-.3 4.5')+
    p(clay,'m4.5 4 5.1-2.5 6.2 1-1.3 1.7-5 1.5z')+p(shadow,'m4 16.6 3.2-.8 1.1 1.1v2.8l-4.4-1z')],
  ['shaded-family-court','Shaded family court',
    p(clay,'m1.4 12.3 5.5-7.1 14-2.3 2.1 10.9-4.3 2.6-2.1-1.1-.6-5.3-4.4-.1-4.2 2 1.1 5.2-3.7 3.2-3.2-1.4z')+
    p(sand,'m1.3 12 5.3-7.3 4.2-.7-5.4 7.9zm5.4-7.2 12.9-2.3 2.2 2.4-13.1 2.5zm9.3 2.8 4.3-1.7 1.7 5.9-3.4 1.7z')+
    p(teal,'m7 11.2 9.5-2.9 1.3 1.9-9.9 3.1z')+stroke('m8.5 13.1.3 2.6m4.2-4.2.2 2.8')+p(teal,'m9.4 17.3 3.8-1.7 2.4 1.1-1.6 1.4-3.4.6z')],
  ['stairlane-terrace','Stairlane terrace',
    p(clay,'m1.4 14 6.6-3.6 10.4.9.3 6.8-8.8 3.8-8.1-1.8z')+p(sand,'m3.3 9.2 6.4-3.4 7.2.8.2 6.3-6.9 2.8-6.8-1z')+
    p(clay,'m4.3 5.2 4.5-2.8 3.8.6-.1 4.2-4.4 2.1-3.8-.7z')+p(shadow,'m4.8 16.8 2.6-.8 1.2.8.1 3.5-3.8-1.1z')+
    p(sand,'m12.5 19.9 2.2-1 .1-2 2.1-.8.1-1.7 1.9-.7v-1.8l2.5-.8.2 5.4-8.8 5z')],
  ['lattice-lane-seat','Lattice lane seat',
    p(clay,'m2.2 9 2.5-.8.2 10.2 13.7-3.2-.1-10 2.5-.7.1 12.8L5 21.7l-2.8-.9z')+
    p(sand,'m1 7.6 7-3.3 12.4-1.8L23 4.6l-.6 1.4L6 10l-4.8-.8z')+stroke('m5 12.7 4.8-4.2m-2.1 7 8.1-8.7m-1.7 7.7 4.9-5.8m-13.9 1.8 6.6 3.8m-.9-5.5 5.6 3.4')+
    p(teal,'m2.5 17.5 14.3-3.9 4 1.4-14.7 4.8-3.7-.6z')]
]
export const inlandHomeMarks=Object.fromEntries(entries.map(([id,name,art])=>[id,{name,group:'Housing',art}]))

// Hand-drawn side or three-quarter views of the matching land models.
const flax='#ebd8a7', wood='#b07b52', red='#ba714f', sea='#588981', sand='#e0b783', iron='#565c60'
const path=(fill,d)=>'<path fill="'+fill+'" d="'+d+'"/>'
const line=d=>path('none',d)
const disk=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>'
const entries=[
  ['pass-slab-lowboy','Pass slab lowboy',
    path(sand,'m5 7 2-3 10 1 2 3-1 7H6z')+line('m8 5 1 10m6-9 1 9')+
    path(red,'M2 14h4l2 2h9l1-2h4v3l-4 2H7l-2-2H2z')+disk(5,19,2.4,wood)+disk(19,19,2.4,wood)],
  ['dune-sail-trike','Dune sail trike',
    path(flax,'M7 2q4 4 6 5l7 7-13-2z')+path(red,'m8 4 3 3 6 6-4-1z')+
    line('m6 2 1 14 10 1 3-3m-1 4L4 19')+disk(4,19,2,iron)+disk(17,19,3,wood)],
  ['dispatch-rhea','Dispatch rhea',
    path(iron,'m1 6 3-3 3 1 2 7 4-2 5 1 4-3-1 6-4 3-7-1-4-4-1-5z')+
    path(red,'m13 11 6 1-1 4-6-1z')+line('m11 15 3 3-4 3H7m10-5 .7 3 3 2')],
  ['amphora-shipping-crate','Amphora shipping crate',
    path(red,'M4 5h4v3l2 3-1 5-3 2-3-3v-4l2-3zM14 3h4l-.3 4 2.5 3-.8 5-3 2-3-2-1-5L15 7z')+
    path(wood,'m2 12 3-.5.5 5L19 15l.5-5 2.5-.5-.5 9L3 22z')+line('m5 14 14-2')],
  ['star-road-bivouac','Star-road bivouac',
    path(red,'m2 19 4-11 4-5 1 3-4 12z')+path(sand,'m12 4 4-1 4 8 2 6-7 1-2-8-2 7-3 1z')+
    line('M1 22 5 12m15-1 3 9M10 4l6-2')+path(sea,'m9 19 5-1 2 2-6 2z')],
  ['caravan-mounting-steps','Caravan mounting steps',
    path(sand,'m2 17 5-1v-4l4-1V7l8-1 3 3v10L5 22l-3-2z')+path(sea,'m11 7 8-2 3 3-8 2z')+
    line('m3 17 3 2 4-1m-2-6 3 2 4-1m5-7V4q-1-3-3-1v4')],
  ['nosebag-tender','Relay nosebag tender',
    path(flax,'m5 5 2-3 4 1 2 3-1 3-5 1z')+path(red,'m6 10 5-1 2 3 4 1-.5 2-5-1 .2 5-2 3-2-1-.2-5-4 5-1-2z')+
    path(sea,'M1 10q1-3 3-2l2 2v5l-4 .5z')+path(sand,'m15 15 6-1 1 7-7 1z')+line('m18 16-3-6')],
  ['mast-pole-jinker','Mast pole jinker',
    path(wood,'m1 10 19-6 2 2-1 2-20 5z')+path(flax,'m2 14 19-6 1 3L3 17z')+line('m5 16-1 5m8-8 3 4 4-7')+
    disk(16,17,4.3,iron)+line('m14 18 4-2m-2-1v4')],
  ['cliff-incline-truck','Cliff incline truck',
    line('M1 21 22 13v7')+disk(6,17.5,2,iron)+disk(17,13.5,2,iron)+path(sea,'m3 10 16-1 1 3-16 5z')+
    path(sand,'m7 6 6-2 3 3v3l-9 1z')+line('M3 10V6m16 3V5m0 6 4-3')],
  ['parcel-turnstile','Parcel turnstile',
    path(sea,'m15 7 5-2 2 2v6l-2 1v6l-3 1V14l-2-1z')+line('m17 9 3-1')+path(wood,'m7 6 3-1 1 3-1 12-3 1z')+
    line('m9 11 6 3m-6-3-7 3m7-3 3-3')],
  ['coast-postilion','Coast postilion',
    path(wood,'M1 11 4 7l3 1 2 4 7-1 4 2 2 4-1 2-3-4 1 6-2 1-2-6-6 1-2 5-2-1 2-8-2-3-2 3z')+
    path(red,'m9 7 3-2 4 2v6l-5 2-1-2-2-1-2-2z')+path(iron,'m9 5 2-3h3l2 2 1 2-7 1z')+path(flax,'m15 11 4 .5-.5 3-4-1z')],
  ['sailcloth-removal-van','Sailcloth removal van',
    path(flax,'m4 11 1-5 3-3h9l3 2 2 5v4l-19 1z')+path(iron,'m15 13 .2-4 1.5-3 2 .3 2 3 .3 3z')+
    line('m9 4-2 4v5')+path(sea,'m4 14 17-2v4L4 18z')+line('m1 18 4-2')+disk(7,19,2.3,wood)+disk(18,17.5,3,wood)],
  ['lane-loading-gauge','Covered lane loading gauge',
    path(wood,'M2 20V5l3-1 .3 16zm16-1V4l3-1v16z')+path(sea,'M1 4 20 2l2 2-1 2L2 8z')+
    line('m6 7v3m10-4v3')+path(flax,'m5 10 13-1v2l-2 3-1-3-2 4-1-3-2 3-1-3-2 3z')+line('m1 22 5-1m10 0 6-2')]
]
export const dryRoadMarks=Object.fromEntries(entries.map(([id,name,art])=>[id,{name,art,group:'Overland Logistics'}]))

import {watchMarks} from './fleet-watch-marks.js'
import {tradeMarks} from './fleet-trade-marks.js'

// Original 24-unit maker's marks. The large shapes repeat each miniature's working profile.
const sand='#eddbb7', sea='#588983', wood='#ac7953', coal='#53565a', gold='#dcad60', rust='#bb6951'
const fill=(ink,d)=>'<path fill="'+ink+'" d="'+d+'"/>'
const line=d=>fill('none',d)

const yardMarks=Object.fromEntries([
  ['sector-light','Shuttered sector light',
    fill(sand,'M7 20 9 11h6l3 9-5 2z')+fill(rust,'m8 15 8-1 1 3-10 1z')+
    fill(gold,'M8 10V6l5-2 4 2v4l-4 2z')+fill(sea,'m6 6 6-5 7 4-6 3z')+line('m13 8 .2 3')],
  ['pilot-gig','Harbour pilot gig',
    fill(sea,'M2 15q9 0 20-10-1 10-11 14-6 3-9-4z')+fill(sand,'M3 14q10-8 18-9-6 7-16 10z')+
    line('m6 14 7 6M9 11l7 6m-3-9 7 5')],
  ['compass-binnacle','Wheelhouse compass binnacle',
    fill(wood,'m7 21 1-9 8-2 2 9-5 3z')+fill(sea,'M4 12 5 7q2-6 8-5 5 0 7 8l-8 5z')+
    fill(gold,'m7 9 6-4 4 4-6 3z')+line('m9 10 5-3')],
  ['chart-house','Pilot chart house',
    fill(sand,'m3 12 10 3 8-5-1 9-7 3-10-4z')+fill(sea,'m2 11 4-7 12-2 4 7-10 5z')+
    fill(coal,'m5 13 5 2v3l-5-1zm9 2 5-3v4l-5 3z')],
  ['channel-buoy','Caged fairway buoy',
    fill(rust,'M3 16q7-5 16-5l3 5-9 5-8-1z')+fill(sand,'m6 11 1-5 5-4 5 2 1 7-6 3z')+
    line('m7 6 5 4 5-6m-5-2v11')+fill(coal,'m3 18 10 1 8-4-1 3-7 4-8-2z')],
  ['yard-capstan','Shipyard walking capstan',
    fill(sea,'m5 18 6-4 9 1 1 3-8 4-8-2z')+fill(wood,'m8 8 6-3 3 2-2 9-5 2z')+
    fill(sand,'m2 11 17-8 2 1-16 9z')+line('M7 5 20 13')],
  ['caulk-kettle','Caulker’s pitch kettle',
    fill(wood,'M2 20 11 2l3 1 8 16-3 1-7-15-7 16z')+line('m12 4-.5 5')+
    fill(coal,'M6 12q0-2 6-3 6 0 6 2l-2 6-5 2-4-2z')+fill(rust,'m7 21 4-3 3 1 3-1 1 2-6 2z')],
  ['steam-chest','Plank bender’s steam chest',
    fill(wood,'m3 12 13-8 5 2v5l-14 8-4-3z')+fill(gold,'m3 12 4 2v5l-4-3z')+
    line('m8 16 12-7M9 17l-1 4m10-10 1 4')+fill(coal,'m13 7 1-6 2 1-1 5z')],
  ['frame-loft','Shipwright’s rib mould',
    fill(wood,'m2 19 8-4 11 2-8 5z')+fill(rust,'M3 8 6 5q-1 9 5 12 6-2 7-12l3-2q1 14-10 17Q3 17 3 8z')+
    line('m7 10 9-2M6 6l-1-3m13 1 3-2')],
  ['bow-fender','Woven bow fender',
    fill(gold,'M2 6q1 8 10 8t10-9l-1 9q-2 5-9 7Q2 18 2 11z')+
    line('m5 10-2 3m5-1-2 5m6-3-1 6m5-7 1 5m2-7 1 3M2 6l3-3m16 3-2-4')],
  ['rescue-station','Landing rescue station',
    fill(wood,'m10 22 1-17 3-1 1 17z')+fill(sea,'m4 8 3-5 10-2 4 4-7 3z')+
    '<circle cx="12" cy="13" r="6" fill="'+rust+'"/><circle cx="12" cy="13" r="2.7" fill="'+sand+'"/>'+line('m7 10 2 1m5 5 2 2m-7-2-1 2m7-8 2-1')],
  ['boatswain-chair','Suspended rigging chair',
    line('m3 16 8-13 2 1 8 9-5 7z')+fill(sand,'m3 15 5-5 5 3 5-5 3 5-5 7-7 2z')+
    fill(wood,'m3 16 6 3 11-6 1 3-12 6-6-3z')+line('m12 4 1 9')]
].map(([id,name,art])=>[id,{name,group:'Naval',art}]))

export const pilotageMarks={...yardMarks,...watchMarks,...tradeMarks}

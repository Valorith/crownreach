// Each pen drawing repeats its vessel's working gear and hull profile at inventory scale.
const teal='#578681', reed='#77905c', straw='#e6c98e', wood='#a87652', ochre='#e3ab56', red='#bd6b50', dark='#526169'
const fill=(ink,d)=>'<path fill="'+ink+'" d="'+d+'"/>'
const line=d=>fill('none',d)
export const fishMarks=Object.fromEntries([
  ['reed-fishwheel','Reed scoop-wheel boat',
    fill(teal,'M2 15q4 2 9 1l10-3-2 5-8 3-8-2z')+
    fill(wood,'M4 10a7 7 0 1 1 14 0 7 7 0 1 1-14 0z')+
    fill(straw,'m6 7 5 2-1-5 4 1-2 5 5-1-1 4-5-2 1 5-4-2 2-4-5 1z')],
  ['kelp-lighter','Kelp drying lighter',
    fill(ochre,'m2 13 8 2 11-6-2 8-8 4-8-2z')+
    fill(wood,'m3 9 8-4 8 3-7 7-9-2z')+
    fill(reed,'M5 9q2-5 4-4l1 5-2 5-1-3-2 1zm5-1q1-5 4-5l1 3-2 7-1-2-2 2z')+
    line('m4 17 6 1 7-4')],
  ['squid-lamper','Squid lantern boat',
    fill(dark,'M2 16q8 2 20-4l-3 6-8 3-7-2z')+
    line('M6 17 8 7m8 9 1-12M3 8l18-5')+
    fill(ochre,'m3 8 4-1 1 4-2 2-3-1zm7-2 4-1 1 4-2 2-3-1zm7-2 4-1 1 4-2 2-3-1z')],
  ['pearl-dive-float','Pearl diver’s bell float',
    fill(wood,'m2 15 7-4 12 2 1 4-9 5-10-3zm4 1 6 2 5-3-7-1z')+
    line('m4 16 6-13 3-1 6 12m-8-11 1 5')+
    fill(ochre,'M7 15q1-7 4-7 4-1 5 6l1 2-6 2-5-1z')+
    fill(teal,'m10 12 3-1 1 2-3 2z')],
  ['shrimp-push-skiff','Estuary shrimp push-skiff',
    fill(red,'M2 14q4 0 10-4l3 2-5 7-6 2-2-3z')+
    fill(teal,'m9 12 10-9 3 11-6 1z')+
    line('m10 12 10-8m-8 9 8-5m-9 5 9-1m-4-6 2 8')],
  ['eel-well-smack','Live-well eel smack',
    fill(teal,'M2 16q8 2 20-4l-3 6-9 3-6-2z')+
    fill(straw,'m11 5 10-3-2 8-7 2z')+
    line('m17 15 1-12')+
    fill(wood,'m3 12 6-4 5 3-7 5z')+
    line('m5 11 4 3m-1-5 4 3')],
  ['oyster-tong-dory','Oyster tong dory',
    fill(straw,'M2 13q5 5 19-3-2 7-10 10-7 2-9-7z')+
    line('m6 17 12-13m-9 12 2-12M8 4l5 1m3-2 5 3m-13 0 1-4m2 4 1-4m4 3 2-3m0 4 3-3')+
    fill(red,'m4 15 5 2 8-4-2 3-6 3-4-2z')],
  ['herring-drifter','Herring net-drum drifter',
    fill(teal,'M2 14q9 2 20-4l-3 7-8 4-8-2z')+
    fill(straw,'m13 13-1-6 6-2 3 2-2 5z')+
    fill(red,'m11 7 2-3 6-1 3 3-9 3z')+
    fill(reed,'M2 11q0-3 3-4l4-1q3 1 3 4 0 3-4 5l-3 1q-3 0-3-5z')+
    line('m4 8 3 5m0-6 3 5')]
].map(([id,name,art])=>[id,{name,group:'Naval',art}]))

// Each mark traces the identifying feature of its field miniature in a 24-unit square.
const wood='#aa815b', reed='#d5b46b', cloth='#e7d8b1', green='#649886', stone='#748493', snow='#c5dcd8', clay='#c47e59'
const fill=(outline,paint)=>'<path d="'+outline+'" fill="'+paint+'"/>'
const line=path=>'<path d="'+path+'"/>'
const mark=(name,...parts)=>({name,group:'Weather, disasters and recovery',art:parts.join('')})
export const recoveryMarks={
 'shutter-cradle':mark('Storm shutter cradle',fill('M4 17 6 3l15 1-3 15z',green),line('m7 15 11-9M6 17l-3 5m13-4 2 4M10 5l-1 7m5-6-1 4')),
 'quayside-bailing-wheel':mark('Quayside bailing wheel',fill('M2 18 9 4l10 3-2 11-11 3z',wood),fill('m6 15 4-7 5 2-1 5-5 2z',green),line('m11 12 8 5 2-4m-9 0-3 8')),
 'storm-glass-drying-cabinet':mark('Storm-glass drying cabinet',fill('M3 6 18 3l4 3-2 2v12L5 22V9z',green),fill('m8 10 9-2v6l-9 1z',snow),line('m8 18 9-2m-8 4 7-2')),
 'reef-line-dryer':mark('Reef-line dryer',fill('m3 10 8-7 10 6-1 6-8 4-9-4z',reed),line('m3 11 9 4 9-5m-9 5v6m-5 1 10-1M12 5v6')),
 'beach-scour-fascine':mark('Beach scour fascine',fill('m2 17 3-9 2 4 3-9 2 6 2-3 1 4 5-5-2 9-9 6z',green),line('m2 20 19-8m-16 3-2 7m16-13 1 8')),
 'breakwater-sandbag-step':mark('Breakwater sandbag step',fill('m2 19 1-6 5-1 1-6 8-1 2 3-2 3 4 1 1 7-11 2z',cloth),line('m4 14 8 1 7-2m-8 3-1 4m-2-8 8-1')),
 'saltwash-rinsing-sink':mark('Saltwash rinsing sink',fill('M3 12q7 4 18-2-1 9-8 9l-1 3-6-1 1-4z',snow),line('M4 12V5q0-4 7-2l1 4')),
 'sailcloth-roof-patch':mark('Sailcloth roof patch',fill('m2 11 15-7 5 10-17 7z',wood),fill('m5 12 10-5 4 7-11 4z',cloth),line('m6 11 3 7m6-12 4 8')),
 'dune-sand-ladder':mark('Dune sand ladder',fill('m2 18 14-9 2-7 4 2-3 9-14 9z',reed),line('m4 17 3 3m1-6 3 3m1-6 3 3m0-7 4 3')),
 'clay-drip-tree':mark('Clay drip tree',line('M2 21 12 2l10 19M12 3v10'),fill('M8 10q6 0 3 6l-3 3-2-4q-1-3 2-5z',clay),fill('M16 9q5 1 3 5l-3 3-2-4q-1-3 2-4z',reed)),
 'salt-crust-broadfork':mark('Salt-crust broadfork',fill('m5 2 3 1 1 10 7-1V2h3v12l-3 2-1 6h-2v-7l-3 1-1 6H7l1-7-3 1-2 5H2l2-8 2-1z',wood)),
 'wind-sanded-door-scoop':mark('Sand-clearance scoop',fill('m2 16 9-6 5 5q-4 7-11 7z',reed),fill('m11 12 6-7q0-5 5-3l-1 5-7 7z',wood)),
 'shade-clay-cooler':mark('Shade-clay cooler',fill('M4 8q0-4 8-6 6 1 8 5l1 3-3 1-1 9-10 1-2-10-3-1z',clay),fill('m3 9 9-4 8 3-8 4z',cloth),line('m8 16 1 2m5-4 1 2')),
 'well-mouth-shoring':mark('Well-mouth shoring crib',fill('m2 9 12-6 8 5v9l-12 5-8-5z',wood),fill('m6 9 8-3 4 2-8 3z',stone),line('m3 12 7 4 11-5M3 15l7 4 10-5')),
 'fodder-drop-cage':mark('Drought fodder cage',fill('m2 7 17-3 3 3-6 10-9 2z',reed),line('m3 8 5 14m12-17-6 16M8 9l2 7m3-9v8m4-9-3 9')),
 'flood-loft-ladder':mark('Flood-loft landing',fill('m2 9 9-5 11 3-9 6z',wood),line('M3 10v10m16-11v7m-7-4-6 10m10-11-6 11m0-7 4-1m-6 5 4-1m-8-10V5l9-4 7 2v4')),
 'mudbrick-airing-fan':mark('Mudbrick airing fan',fill('m2 11 3-5 4 3-2 5zm6-6 5-2 1 6-4 1zm8-1 5 2-3 5-3-2zm1 9 5-3v6l-5 2zm-7 0 4-2 2 4-4 3z',clay),fill('m2 18 6-3 2 4-6 3z',wood)),
 'rain-blanket-mangle':mark('Rain blanket mangle',fill('m3 8 13-3 2 2-1 3-13 3z',reed),fill('m4 14 12-3-1 9-10 2z',green),line('M3 7v14m14-17 1 13m0-9 3-1V4h2')),
 'headspring-silt-box':mark('Headspring silt box',fill('m2 10 15-7 5 4-1 9-15 6-4-4z',green),fill('m4 10 12-5 4 2-14 6z',cloth),line('m8 9 3 3m2-6 3 3m4 6 3-1')),
 'mud-sample-auger':mark('Mud-sample auger',fill('m4 4 15-2 1 3-6 1-1 8h-3l1-8-7 1z',wood),fill('m9 12 6 1-1 3-6 1 5 1-1 3-5 1-2-3 4-2-2-2z',reed)),
 'banana-stem-litter':mark('Plantain-stem litter',fill('m3 13 13-8 5 5-14 9z',cloth),line('m1 13 17-11M5 22l18-13m-13 1 5 5m-2-8 5 5'),fill('m4 13 3-2 3 3-3 2z',green)),
 'rain-barrel-first-flush':mark('First-flush rain barrel',fill('m9 10 11-2 2 3-1 10-11 1-2-3z',green),fill('M2 3h9L8 7v6H5V7z',clay),line('m7 8 9-2v4m-5 5 8-1m-8 5 8-1')),
 'bank-slip-gabion':mark('Bankslip stone hamper',fill('m2 11 4-6 4 1 3-3 5 2 4 5-2 9-9 3-8-4z',stone),line('m3 11 8 3 10-4m-18 5 8 3 9-4M6 12l1 7m5-5v8m5-10-1 8')),
 'drift-block-mould':mark('Drift-block mould',fill('m2 10 13-6 7 4-1 8-13 6-6-5z',wood),fill('m6 10 9-4 4 3-9 4z',snow),line('m2 13 3 1m14-2 3-1')),
 'ice-rescue-reel':mark('Ice rescue reel',fill('M3 17Q1 6 7 5l10-2q5 1 4 8l-10 6q-4 5-8 0z',green),fill('m7 8 9-3 1 7-9 4z',cloth),line('m10 16 4 4 7-2m-17 3 2-4')),
 'thaw-drain-steamer':mark('Thaw-drain steamer',fill('M2 20v-9q0-4 5-5-1-6 4-4l2 5q3 1 3 5v7z',stone),line('m5 8 6-1m4 5q4-4 5 2t3 4')),
 'snow-load-roof-prop':mark('Snow-load roof prop',fill('M3 5 20 2l1 4-6 1-1 11 5 1v3H4v-3l5-1 1-10-7 1z',wood),line('m6 18 5-5m2 0 3 5')),
 'snow-slip-beacon-basket':mark('Whiteout basket beacon',fill('m3 3 17-1-4 9-5 3-5-4z',clay),line('m7 4 3 6m4-7-1 7m-2 3-8 9m8-9 1 9m1-10 7 8')),
 'felt-thaw-boot':mark('Felt standpipe boot',fill('m5 20 2-6V8l8-1 2 8 3 4-2 3H6z',cloth),line('m8 11 7-1m-8 5 9-1M10 8V3l8-1v4')),
 'snowblind-refuge-porch':mark('Whiteout refuge porch',fill('m2 10 9-6 11 3-2 3-1 10-13 2-3-3z',snow),fill('m7 12 6-2v10l-6 1z',stone),fill('m1 9 10-6 11 3-10 6z',wood))
}

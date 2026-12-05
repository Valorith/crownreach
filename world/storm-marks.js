// Hand-drawn profiles for the regional response cabinet, shared by SVG export and UI.
const red='#c57658', ochre='#d4a758', wood='#a48361', rope='#e9d7ac', tide='#64978a', slate='#748897', ice='#c5dcd7', earth='#7f664f'
const shape=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>'
const detail=d=>'<path d="'+d+'"/>'
const mark=(name,...layers)=>({name,group:'Weather, disasters and recovery',art:layers.join('')})
export const stormMarks={
 'double-cone-hoist':mark('Double-cone storm hoist',shape('M3 22 6 3h13v2H8v17z',wood),shape('m16 5 4 6h-8z',slate),shape('m16 12 5 8H11z',red)),
 'wrack-tooth-drag':mark('Wrack-tooth drag',shape('m3 2 11 11-2 3L2 4z',wood),shape('m7 19 11-10 3 2-3 4-1-2-2 3 1 2-3 3-1-3-3 3z',slate)),
 'quay-breach-quilt':mark('Quay breach quilt',shape('m4 7 14-3 4 11-14 5z',tide),shape('M3 7q1-3 4-1l4 13q0 3-4 3z',rope),detail('m10 7 4 11m1-12 4 10m-9-3 10-2')),
 'gale-boot-tree':mark('Gale boot tree',shape('m10 20 1-17h2l1 17 5 2H5z',wood),shape('m2 7 5-2 2 5-2 4-5-2 1-2 1 1z',tide),shape('m16 10 4-2 1 7 2 1-1 3-6-1z',tide)),
 'surge-witness-stones':mark('Surge witness stones',shape('m2 21 1-7 4-1 1 8zm6 0 1-12 5-1 1 13zm7 0 1-18 5-1 1 19z',slate),detail('m17 7 3-1m-3 5h3m-3 4h3m-10-2h3')),
 'evaporation-witness':mark('Evaporation witness pans',shape('m2 7 6-4 6 3-2 2H2z',rope),detail('m4 8 1 6m7-6-1 5'),shape('m2 13 10-1-2 5H5z',ochre),shape('m10 17 12-3-2 6-6 2z',red),detail('m18 16 1-6')),
 'folding-hide-trough':mark('Folding hide trough',shape('m2 9 14-3 6 2-4 8-11 3z',wood),shape('m3 9 12-2 5 1-13 5z',earth),detail('m3 7 5 14m-1-8-4 8m13-16 4 13m1-12-6 12')),
 'root-water-olla':mark('Root-water olla',shape('M9 9h8v3q6 4 2 9H8q-5-6 2-9z',red),shape('m8 9 3-3h4l4 3z',rope),shape('M5 16Q1 10 3 5q5 0 4 7 1-10 6-10 0 6-6 11z',tide)),
 'sirocco-veil-bench':mark('Sirocco veil bench',shape('m2 20 2-11q2-8 12-7l6 3-1 3-9-1q-5 1-5 8l-1 5z',ochre),shape('m7 16 12-3 3 2-13 4z',wood),detail('m9 19v3m10-6v4m-9-15 8 1')),
 'waterskin-yoke':mark('Waterskin relief yoke',detail('M3 21V4m17 17V3M2 5l20-2'),shape('m6 7 3-1 3 9q-1 6-6 4-3-2-1-6z',red),shape('m15 6 2-1 3 8q1 4-4 5-5-1-3-5z',ochre)),
 'slide-thread-witness':mark('Slide-thread witness',shape('m2 21 1-16h2v16zm16-2 1-13h2v14z',wood),detail('m4 6 8 4 8-3'),shape('m7 10 9-1 1 7-10 1z',rope),detail('m10 14 4-3')),
 'brush-toe-wattle':mark('Brush-toe wattle',shape('m2 13 15-7 4 2-15 8zm1 6 15-7 4 2-16 8z',wood),detail('m6 8 2 11m6-15 3 11m-8-3 2-5m5 9 4-6')),
 'raft-seed-vault':mark('Raft seed vault',shape('m2 18 16-3 4 3-14 4z',wood),shape('m6 9 12-1-1 8-5 2-6-3z',ochre),shape('m4 10 7-8 10 6-9 4z',tide),detail('m7 13 5 2 5-2')),
 'reed-mud-pattens':mark('Reed mud pattens',shape('M3 15Q2 9 8 4q4-2 4 3-1 7-6 11z',ochre),shape('M11 18q0-7 7-14 5-2 3 5-2 8-7 12z',wood),detail('m4 12 4 2m-3-6 5 2m3 5 5 2m-4-6 5 2')),
 'debris-wing-boom':mark('Debris wing boom',shape('m1 9 2-3 9 7 8-9 3 3-11 12z',wood),detail('m5 8 1-5m2 8 2-5m6 5-1-5m4 2-1-5'),shape('m12 17 3 3-3 3-3-3z',tide)),
 'probe-fan-stand':mark('Snow probe fan',detail('m10 19-7-13m8 13-5-17m6 17V2m1 17 5-16m-4 16 8-12'),shape('m8 17 8-1 2 6H6z',slate),detail('m3 6-1-2m16 0 1-2m2 6 1-3')),
 'snow-crust-roller':mark('Snow-crust roller',shape('m2 10 9-4q4 0 5 5t-1 5l-9 5q-7-1-4-11z',wood),detail('m5 9q5 3 4 10m0-12q4 3 4 10m2-6 5-8h2l-5 10')),
 'ice-edge-spreader':mark('Ice-edge spreader',shape('m3 20 6-18h3L7 21zm10 1L16 3h3l-2 18z',wood),detail('m8 7 9 1m-10 3 9 1m-10 3 10 1'),shape('m2 18 7 1-1 4-7-1zm10 1 8 1-1 3-8-1z',tide)),
 'cornice-crossbuck':mark('Cornice crossbuck',shape('m4 4 3-1 13 17-3 2z',wood),shape('m17 3 3 2L6 22l-3-2z',wood),shape('m1 8 21-2 1 6-21 2z',red),detail('m6 8 3 4m5-5 3 4')),
 'hotstone-hod':mark('Hotstone hod',detail('M4 13q0-12 8-12t8 12'),shape('m2 12 7-4 5 2 4-2 4 5-4 7-9 2-6-5z',earth),shape('m4 13 6-3 5 3 4-2 2 2-10 4z',red),detail('m6 18 4 2 8-3'))
}

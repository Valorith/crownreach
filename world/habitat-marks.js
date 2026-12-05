// Small, hand-drawn field-guide profiles. The same paths are used by the item picker and the SVG exports.
const ink='#495261',fog='#b4c4bc',white='#eee7d4',ochre='#d4a452',sand='#c59871',rust='#be7056'
const plum='#ae7487',teal='#598d82',leaf='#96a56b',wood='#896951',water='#739ba9'
const cut=(d,fill)=>'<path d="'+d+'" fill="'+fill+'"/>'
const line=d=>'<path d="'+d+'"/>'
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
const mark=(name,...layers)=>({name,group:'Flora and wildlife',art:layers.join('')})
export const habitatMarks={
 'harbour-seal':mark('Harbour seal',cut('m2 18 3-5 3 1q0-5 6-5l1-4q3-4 6-1 2 2 0 5l-3 2q-1 6-6 7H7l-5 2z',fog),cut('m10 14 4-1-2 5-5 2z',ink),dot(18,6,1,ink)),
 'spearbill-heron':mark('Spearbill heron',cut('m2 15 4-6q2-2 6-1l3 1-2-3q-2-4 3-4l6 2-6 1 2 4q0 4-5 5z',fog),cut('m3 15 5-6 4 1-1 3z',water),line('m8 15-1 6h3m3-7v6h3')),
 'ribbed-mussel-bed':mark('Ribbed mussel bed',cut('M2 16q-2-6 2-8 4-1 5 8 0 4-3 5z',ink),cut('M7 17q-2-9 3-14 5-2 5 3 0 7-5 14z',water),cut('m11 18 4-8q4-5 7-3 3 5-7 13z',ink),line('m10 15 2-8m3 10 4-6')),
 'sunstar-pool':mark('Rockpool sunstar',cut('m12 2 2 6 6-4-3 6 6 2-6 2 3 6-6-4-2 6-2-6-6 4 3-6-6-2 6-2-3-6 6 4z',rust),dot(12,12,2,ochre)),
 'beadlet-anemone':mark('Beadlet anemone',cut('M4 21q4-4 2-8L2 7l1-3 5 6-1-7 2-1 2 8 2-8 2 1-1 7 6-7 1 2-4 8 5-4-1 4-4 3 2 5z',rust),cut('M7 12q5-3 10 0-5 4-10 0z',plum)),
 'marsh-glasswort':mark('Marsh glasswort',cut('m11 22-1-6-4-1-2-4 2-2 3 3-2-7 2-2 3 5V3l2-2 2 3-1 7 3-3 2 1-1 4-5 3v6z',teal),line('m10 11 3-1m-1 5 3-1m-3 5h2')),
 'ribbon-eelgrass':mark('Ribbon eelgrass',cut('M5 22q3-7-1-12-3-5 1-9-1 5 3 9 3 4 1 12zm6 0q3-7-1-13-2-4 3-7-2 4 2 8 3 4 0 12zm6 0q3-4 0-9-2-4 4-8-2 5 0 8 2 4-1 9z',teal)),
 'saltwind-pine':mark('Saltwind pine',cut('m5 22 2-6-2-6 3-1 2 5 4-5 2 1-5 8-1 4z',wood),cut('M1 11q1-6 6-6l4 1q4-6 9-3l3 3-8 3 6 1-3 3-8-1-6 1z',teal)),
 'dusk-fennec':mark('Dusk fennec',cut('M2 18q2-5 6-3l3-5-2-8 5 3 1 4 4-7 2 1-1 8 3 3-5 2-3 5H8q-5 2-6-3z',sand),cut('m10 3 4 4-1 2z',rust),line('m17 12 1 .4')),
 'scimitar-oryx':mark('Scimitar oryx',cut('m3 14 1-4 6-1 3 1 2-5 4 1 3 3-5 1-1 5v6h-2l-1-6-5 1-2 5H4l1-7z',white),line('M16 6Q13 1 4 2m14 4q-5-7-11-5')),
 'frillneck-lizard':mark('Frillneck lizard',cut('M1 18q4 0 7-4l5-2 4 2-5 3-4 1-5 2z',leaf),cut('m13 13-2-4 4-3 4-1 3 4-1 5-5 3z',rust),cut('m16 10 3-2 4 3-3 2-4-1z',sand),line('m8 16-1 4m5-5 3 4')),
 'dung-roller':mark('Dung roller',dot(16,8,6,wood),cut('M3 17q1-6 5-5 5 1 3 6-2 4-6 3z',teal),line('m5 13-2-2m4 2 1-4m2 5 3-3m-2 7 4-1m-9 3-2 2m5-3 1 3')),
 'prickly-pear-clump':mark('Prickly pear clump',cut('M9 22q-3-3-2-7-6 0-5-6 1-4 5-2l3 6 1-6q0-6 4-5 4 1 2 7l-2 4q5-3 6 0 1 4-5 5l-2 4z',teal),dot(16,3,2,plum),line('m4 10 2 2m6 3 1 2')),
 'sand-morels':mark('Sand morels',cut('m5 21 1-7h5l1 7zm11-2 .2-5h4v6z',white),cut('M3 14q-1-7 4-12 4-2 6 8l-1 5zm12 0q0-5 3-8 3-1 4 6l-2 3z',ochre),line('m7 5 2 2-2 2-1-2zm2 6 1 2m8-3 1 2')),
 'tumbleweed-snare':mark('Tumbleweed snare',cut('m3 17-1-6 3-7 7-2 7 3 3 7-3 7-8 3-6-2z',sand),cut('m5 11 2-5 3 2-1 5zm7-5 5 1 2 4-4 2-4-3zm-7 9 5-1 3 4-5 1zm10 0 4-2-2 5z',white)),
 'oasis-date-palm':mark('Oasis date palm',cut('m9 22 2-10 2-6 2 1-1 14z',wood),cut('M2 11q1-8 9-6-1-5 4-4l1 4q5-5 7 2l-6-1q6 3 4 8l-6-6-2 7-1-8-7 7 3-7z',teal),dot(16,12,2,rust)),
 'armoured-pangolin':mark('Armoured pangolin',cut('M1 19q5 0 6-7 2-7 9-7 4 0 4 5l3 4-4-1-3 3-1 4h-2v-4l-3 1-2 3H6z',sand),line('m7 12 2 2 3-3m-2-2 3 2 3-3m-3-1 3 1 2-2m-9 9 4-2')),
 'saddleback-tapir':mark('Saddleback tapir',cut('M2 14q0-7 6-8l6 1 2-3 3 1 1 4 3 3-1 4-3-1-1-3-2 3-1 6h-3v-5H8l-1 5H4v-6z',ink),cut('M7 7q4-2 7 1l-2 7H8z',white)),
 'glasswing-morpho':mark('Glasswing morpho',cut('M11 13Q5 2 2 3 0 8 5 13q-6 5 0 7 4 1 6-5v6h2v-6q3 7 7 4 3-3-2-6 6-6 4-10-4-1-10 10z',water),line('m3 6 7 7m11-7-7 7m-3-2-2-6m4 6 2-6')),
 'stiltroot-mangrove':mark('Stiltroot mangrove',cut('m2 22 4-7 4-3v-4h4v4l6 4 2 6h-2l-4-6-2-1 2 7h-2l-3-7-2 7H7l2-7-4 5z',wood),cut('M2 10q-2-6 4-6l2 1q1-6 7-3l2 2q6-1 6 4l-3 3-6-1-5 2z',teal)),
 'nest-cup-fern':mark('Nest-cup fern',cut('m11 22-3-4L1 8q6-1 9 6L5 3q6 1 7 9 0-8 5-11l-2 11q4-7 8-8-1 9-6 13l-3 5z',leaf),line('m6 11 5 7m5-5-3 6')),
 'lagoon-lily':mark('Lagoon lily',cut('M2 16q0-5 7-6l5 1-3 5 7-3q5 5 0 7-11 4-16-1z',teal),cut('m9 9-2-4 5 2 2-6 3 5 4-2-1 5 3 1-6 3-5-1z',white),dot(15,9,1.7,ochre)),
 'rainband-land-snail':mark('Rainband land snail',cut('M2 19q2-2 4-2l7-2 4-3 3 1 2 4-4 3-10 1z',leaf),dot(9,11,6.5,sand),line('M5 12q-2-6 4-6 5 0 4 5-1 4-4 3-3-1-1-4l2 1m8 2 1-5m2 6 2-4')),
 'ice-edge-walrus':mark('Ice-edge walrus',cut('M1 19q0-4 5-5 1-7 7-7l2-3q5-3 7 3l-2 5-2 3-6 3-5-1-4 3z',wood),cut('m16 10 2-1-1 8-2 1zm4-1 2-1-1 7-2 2z',white),dot(18,6,1,ink)),
 'snowy-owl':mark('Snowy owl',cut('M4 19q0-5 2-8-3-7 3-9 3-1 5 0 7 0 6 7l-2 4 1 7-7 2-7-2z',white),dot(10,8,2.1,ochre),dot(16,8,2.1,ochre),cut('m11 11 4-1-2 4z',ink),line('m6 14 4 5m5-4 2-2')),
 'lichenland-caribou':mark('Lichenland caribou',cut('m2 14 3-5 7 1 3-3 4 1 3 4-5-1-2 4v6h-2l-1-6-4 1-2 5H4l1-7z',wood),line('m16 8-2-4-6-1-2-2m7 3 1-3m3 6-1-4 3-2m-9 2V1')),
 'gravel-redd-char':mark('Gravel-redd char',cut('m2 6 5 4 4-2 2-5 3 5q5 0 7 5-4 5-11 4l-4-2-6 4 1-7z',teal),line('m9 13 4 2m4-6-1 6'),dot(19,11,1,ink)),
 'prostrate-willow':mark('Prostrate willow',line('m2 20 8-4 6-6 5-6m-11 12-5-3m8 1 7 1'),cut('M5 14q-5-1-3-6 5 0 5 5zm5 1q-4-4-1-8 4 1 3 6zm4-4q-3-5 0-8 4 1 2 6zm1 4q3-4 7-1-1 4-7 3z',leaf),dot(20,5,2.7,fog)),
 'antler-lichen':mark('Antler lichen',cut('m10 22-1-6-5-3-2-5 2-1 2 4 3 1-2-6 2-3 1 5 2 2 1-7 3-2-1 7 4-3 2 1-5 6-2 3 4-1 3-4 2 2-3 5-6 2-1 4z',fog)),
 'polar-poppy':mark('Polar poppy',line('m5 22 3-11m3 11 5-13m0 13 4-8'),cut('M2 7q0-3 3-2 1-3 4-1 4-1 4 2l-3 5-4 1z',ochre),cut('M12 5q1-4 4-3 4-2 5 1l2 2-4 5-4-1z',ochre),dot(7,8,1.2,wood),dot(18,6,1.2,wood),dot(20,15,2,teal))
}

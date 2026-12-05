// Original cut-paper profiles, drawn on the same 24-unit grid as the item marks.
const field=(name,art)=>({name,group:'Flora and wildlife',art})
const shape=(d,fill)=>'<path d="'+d+'" fill="'+fill+'"/>'
const ink='#46505a',ivory='#eee5cb',amber='#dea54e',clay='#c57852',leaf='#819962',green='#538678',rose='#cc8293',earth='#906b50'
export const wildlifeMarks={
  'cliff-puffin':field('Cliff puffin',shape('M6 20q-3-5 0-10 0-7 6-7 5 0 5 6l-1 8-4 4z',ink)+shape('M11 19q-2-3 0-7-4-5 1-7 4-1 5 4l-2 8z',ivory)+shape('M16 7q4 0 6 4l-6 1z',clay)+'<circle cx="14" cy="8" r=".8"/><path d="m7 21 4-1m2 1 4-1"/>'),
  'tidepool-crab':field('Tidepool crab',shape('M6 12q6-6 12 0l-2 5-4 2-5-2z',clay)+shape('M7 12Q1 12 2 4l3 3 2-4q3 4-1 7m11 2q6 0 5-8l-3 3-2-4q-3 4 1 7',amber)+'<path d="m7 14-4 1-2 3m6-1-3 2-1 2m14-7 4 1 2 3m-6-1 3 2 1 2"/>'),
  'cliff-thrift':field('Cliff thrift',shape('M3 21q2-7 6-3l3-4 3 4q4-4 6 3z',leaf)+'<path d="M7 18 5 9m7 7 1-11m3 14 3-8"/><g fill="'+rose+'"><circle cx="5" cy="8" r="3"/><circle cx="13" cy="5" r="3.4"/><circle cx="19" cy="11" r="2.7"/></g>'),
  'blue-sea-holly':field('Blue sea holly',shape('m12 22-1-8-7-1 4-3-5-4 7 1 2-5 2 5 7-2-4 5 4 3-7 1z',green)+shape('M9 9q0-6 3-6t4 6q0 4-4 4t-3-4z','#8795ae')+'<path d="m8 19-4-3m9 2 5-3"/>'),
  'bladderwrack-fan':field('Bladderwrack fan',shape('m9 22 1-6-5-4-3-7 4 2 2 5 3 1-1-7 2-4 2 4-1 6 2-2 3-7 3-1-1 6-4 6-3 8z',leaf)+'<g fill="'+amber+'"><ellipse cx="7" cy="13" rx="2" ry="2.5"/><ellipse cx="14.5" cy="9" rx="2" ry="2.6"/></g>'),
  'dune-jerboa':field('Dune jerboa',shape('M7 16q-5 3-5-3l1-4 2-1v4q-1 3 2 2z',earth)+shape('M6 18q-1-6 6-8l2-6 2-1 1 6 2-5 2 1-2 6 3 3-5 2-3 3 3 2H9l2-3z',amber)+'<path d="M18 12h.4"/>'),
  'sunplate-tortoise':field('Sunplate tortoise',shape('m2 17 2-6q5-10 13-3l2 5 3-1 1 3-3 2-3 1-1 3h-3v-3H8l-2 3H3l1-4z',leaf)+shape('M3 15q0-9 8-10 6 0 8 10z',earth)+shape('m7 10 3-3 4 1 1 4-4 2z',amber)),
  'ochre-aloe':field('Ochre aloe',shape('m3 14 6 3-4-8 6 5 1-9 2 9 5-5-2 7 5-2-4 6-6 2-6-3z',green)+'<path d="m12 17 3-13"/>'+shape('m14 9-2-3 3-1V2l4 2-1 4z',clay)),
  'redwand-ocotillo':field('Redwand ocotillo','<path d="m3 7 3 8 5 6-1-11-2-6m3 17 4-8 1-10m-5 18 7-6 3-5" stroke="'+earth+'" stroke-width="2.4"/><path d="m3 7-1-3m6 0L7 2m9 2 1-2m4 8 1-3" stroke="'+clay+'" stroke-width="3.2"/>'),
  'fancrest-hoopoe':field('Fancrest hoopoe',shape('M5 21 2 20l4-5q0-5 7-7l-5-4 1-2 3 3V2l3 3 1-3 2 2-1 5 5 3-6-1q0 7-7 8z',amber)+shape('m6 16 5-5 2 2-5 5z',ink)+'<path d="m7 13 3 3" stroke="'+ivory+'"/>'),
  'canopy-hornbill':field('Canopy hornbill',shape('m2 22 3-7q0-6 5-8l1-3 4-1 2 4-1 6q-2 4-6 4l-4 5z',ink)+shape('M10 9q0-5 5-5l2 3-1 5-4 1z',ivory)+shape('M15 6q1-6 4-3l1 3 2 2-1 5-3-3-4-1z',amber)+'<path d="M13 7h.3"/>'),
  'raincup-tree-frog':field('Raincup tree frog',shape('m3 18 3-5 4 1 2-6q0-5 4-4 2-2 4 1l1 5-3 4-3 1-1 4 5 1-1 2-7-2-1-3-3 3-5 1z',leaf)+'<circle cx="17.5" cy="6.5" r="1.6" fill="'+amber+'"/><path d="m12 15 6 1 3-2m-2 2 3 1"/>'),
  'copper-fiddleheads':field('Copper fiddleheads','<path d="M7 21q1-6-2-10Q1 4 6 4q4 0 3 4M11 21q3-7 1-12-2-8 4-7 6 1 3 6-2 2-3-1m-2 15q1-4 3-7 5-6 5-1" fill="none" stroke="'+green+'" stroke-width="2.8"/>'),
  'rainbell-pitchers':field('Rainbell pitchers',shape('M3 11h7l-1 8q-2 5-4 0zm9-3 8-2-1 8q0 6-3 7-3-2-2-7z','#a56879')+shape('m2 8 1-3 5 1 2 3zm10-4 2-3 5 1 2 2z',leaf)+'<path d="M3 11h7m2-3 8-2" stroke="'+ivory+'"/>'),
  'amber-bracket-log':field('Amber bracket log',shape('m3 20 3-14 4-4 7 1-2 17-7 2z',earth)+shape('M5 9q7-4 11 1-3 4-11 2zm5 6q7-6 12-1-3 5-12 4z',clay)+'<path d="M6 12q5 1 8-1m-3 7q6 0 9-3" stroke="'+ivory+'"/>'),
  'snowshoe-hare':field('Snowshoe hare',shape('M3 18q-1-7 6-7l3-1-2-6 1-2 3 2 2 5V3l2-2 1 2-1 7 3 3v3l-5 1-2 3h5v2H5l-1-2-2-1z',ivory)+'<path d="m10.8 3 1.2 2m6-3 .2 2M17 13h.4" stroke="'+ink+'"/>'),
  'tundra-muskox':field('Tundra muskox',shape('m2 14 2-7q3-4 8-3l6 2 3 5-1 7-3-1-1 4h-3v-4l-3 2-1-2-1 4H5l-1-5z',earth)+shape('m12 7 4-1 2 2 3-1-1 5-2 1-1-4-3 3-2-1z',ivory)+'<path d="m5 11-1 4m4-4-1 5m4-4-1 4"/>'),
  'winter-ptarmigan':field('Winter ptarmigan',shape('m2 17 4-1q0-7 7-8 1-5 5-4 3 1 2 5l3 2-4 1q-1 7-7 7H6z',ivory)+shape('m2 18 4-5 2 3-2 3z',ink)+'<path d="m8 15 6-3m-6 9 3-2m2 2 2-2m2-14 2-.5"/>'),
  'wind-combed-cottongrass':field('Wind-combed cottongrass',shape('m4 22 3-8 2 4 1-8 2 9 4-6-1 6 6-3-5 6z',leaf)+'<path d="m8 18-2-9m5 7 2-11m3 12 3-8"/><g fill="'+ivory+'"><ellipse cx="5.5" cy="8" rx="3.5" ry="2.7"/><ellipse cx="13" cy="4.5" rx="4" ry="3"/><ellipse cx="19" cy="10" rx="3.7" ry="2.5"/></g>'),
  'purple-cushion-saxifrage':field('Purple cushion saxifrage',shape('M2 18q0-5 4-6 1-7 7-5 3-3 6 1l2 5q4 6-4 7H7z',green)+shape('m5 11 2-3 1 2 2-1 1 2-2 2 1 2-3-1-2 1v-2l-2-1zm8 3 2-3 1 2 2-1 1 2-2 2 1 2-3-1-2 1v-2l-2-1z',rose))
}
